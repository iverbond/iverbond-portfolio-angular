import jwt from 'jsonwebtoken';
import { config } from './config.js';

export const COOKIE = 'pf_session';
const MAX_AGE_S = 60 * 60 * 24 * config.sessionTtlDays;

export function setSession(res, user) {
  const token = jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, { expiresIn: MAX_AGE_S });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'strict',
    maxAge: MAX_AGE_S * 1000,
    path: '/',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

/** Middleware : refuse toute requête sans session admin valide. */
export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ error: 'Non connecté' });
  try {
    req.user = jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    clearSession(res);
    res.status(401).json({ error: 'Session expirée' });
  }
}
