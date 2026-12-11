import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { pool } from '../db/pool.js';
import { clearSession, requireAuth, setSession } from '../auth.js';
import { pick } from '../validate.js';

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
