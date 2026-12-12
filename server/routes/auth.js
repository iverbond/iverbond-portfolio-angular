import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { pool } from '../db/pool.js';
import { clearSession, requireAuth, setSession } from '../auth.js';
import { pick, EMAIL_RE } from '../validate.js';
import { config } from '../config.js';
import { mailPasswordReset } from '../mail.js';
import { log } from '../log.js';

export const authRouter = Router();

// 5 essais ratés par IP → bloqué 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives. Réessaie dans 15 minutes.' },
});

authRouter.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = pick(req.body, {
    email: { type: 'string', required: true, max: 190 },
    password: { type: 'string', required: true, max: 200 },
  });
  const [[user]] = await pool.query('SELECT id, email, password_hash FROM users WHERE email = ?', [email.toLowerCase()]);
  // Comparaison toujours effectuée pour ne pas révéler si l'email existe
  const ok = await bcrypt.compare(password, user?.password_hash ?? '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv');
  if (!user || !ok) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  setSession(res, user);
  res.json({ email: user.email });
});

authRouter.post('/logout', (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ email: req.user.email });
});

authRouter.put('/password', requireAuth, async (req, res) => {
  const { current, next } = pick(req.body, {
    current: { type: 'string', required: true, max: 200 },
    next: { type: 'string', required: true, max: 200 },
  });
  if (next.length < 10) return res.status(400).json({ error: 'Le nouveau mot de passe doit faire au moins 10 caractères' });
  const [[user]] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.sub]);
  if (!user || !(await bcrypt.compare(current, user.password_hash))) {
    return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
  }
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(next, 12), req.user.sub]);
  res.json({ ok: true });
});

// ───────── Mot de passe oublié ─────────
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de demandes. Réessaie dans 15 minutes.' },
});
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

authRouter.post('/forgot', resetLimiter, async (req, res) => {
  const { email } = pick(req.body, { email: { type: 'string', required: true, max: 190, pattern: EMAIL_RE } });
  const [[user]] = await pool.query('SELECT id, email FROM users WHERE email = ?', [email.toLowerCase()]);
  if (user) {
    const token = crypto.randomBytes(32).toString('base64url');
    const expires = new Date(Date.now() + config.passwordResetTtlMinutes * 60_000);
    await pool.query('DELETE FROM password_resets WHERE user_id = ? OR expires_at < NOW()', [user.id]);
    await pool.query('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)', [user.id, sha256(token), expires]);
    const link = `${config.frontendUrl.replace(/\/$/, '')}/admin/reset?token=${token}`;
    const sent = await mailPasswordReset(user.email, link);
    if (!sent) log.warn('Lien de réinitialisation non envoyé par email (SMTP absent ou en erreur).');
  }
  // Réponse identique que l'email existe ou non : on ne révèle pas les comptes.
  res.json({ ok: true });
});

authRouter.post('/reset', resetLimiter, async (req, res) => {
  const { token, password } = pick(req.body, {
    token: { type: 'string', required: true, max: 200 },
    password: { type: 'string', required: true, max: 200 },
  });
  if (password.length < 10) return res.status(400).json({ error: 'Le mot de passe doit faire au moins 10 caractères' });
  const [[row]] = await pool.query(
    'SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()',
    [sha256(token)],
  );
  if (!row) return res.status(400).json({ error: 'Lien invalide ou expiré. Refais une demande.' });
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(password, 12), row.user_id]);
  await pool.query('UPDATE password_resets SET used_at = NOW() WHERE id = ?', [row.id]);
  res.json({ ok: true });
});
