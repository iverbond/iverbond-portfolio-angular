import nodemailer from 'nodemailer';
import { config } from './config.js';
import { log } from './log.js';

const { smtp } = config;
export const mailEnabled = !!smtp.host;

const transport = mailEnabled
  ? nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.user ? { user: smtp.user, pass: smtp.password } : undefined,
    })
  : null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Gabarit HTML sobre, aux couleurs du portfolio. */
function layout(title, bodyHtml) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f3f7fb;font-family:Inter,Arial,sans-serif;color:#102540">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="height:4px;border-radius:4px;background:linear-gradient(90deg,#203a5f,#1e7fcb,#14a89b)"></div>
    <div style="background:#fff;border-radius:16px;padding:28px;margin-top:16px">
      <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:24px">${esc(title)}</h1>
      ${bodyHtml}
    </div>
    <p style="font-size:12px;color:#5b6b80;text-align:center;margin-top:16px">${esc(config.appName)} · ${esc(config.frontendUrl)}</p>
  </div></body></html>`;
}

/**
 * Envoie un email. Sans SMTP configuré (développement), l'email est écrit dans les journaux.
 * Ne lève jamais d'erreur : renvoie true/false.
 */
export async function sendMail({ to, subject, text, html, replyTo }) {
  if (!to) return false;
  if (!transport) {
    log.info(`[email non envoyé : SMTP_HOST vide] À : ${to} · Sujet : ${subject}\n${text}`);
    return false;
  }
  try {
    await transport.sendMail({ from: { name: smtp.fromName, address: smtp.from }, to, subject, text, html, replyTo });
    return true;
  } catch (e) {
    log.error(`Échec d'envoi d'email à ${to} :`, e.message);
    return false;
  }
}

export async function verifySmtp() {
  if (!transport) throw new Error('SMTP_HOST n’est pas configuré');
  await transport.verify();
}

// ───────── Emails de l'application ─────────

export function mailContactMessage({ name, email, body }) {
  return sendMail({
    to: config.notifyEmail,
    replyTo: { name, address: email },
    subject: `Nouveau message de ${name} via ton portfolio`,
    text: `${name} <${email}> t'a écrit :\n\n${body}\n\nRéponds directement à cet email.`,
    html: layout(`Nouveau message de ${name}`, `
      <p style="margin:0 0 8px;color:#5b6b80;font-size:14px">${esc(email)}</p>
      <p style="white-space:pre-wrap;line-height:1.6;margin:0 0 20px">${esc(body)}</p>
      <p style="font-size:13px;color:#5b6b80;margin:0">Réponds directement à cet email, ou retrouve-le dans le back office › Messages.</p>`),
  });
}

export function mailPasswordReset(to, link) {
  const mins = config.passwordResetTtlMinutes;
  return sendMail({
    to,
    subject: 'Réinitialiser ton mot de passe',
    text: `Pour choisir un nouveau mot de passe, ouvre ce lien (valable ${mins} minutes) :\n${link}\n\nSi tu n'as rien demandé, ignore cet email.`,
    html: layout('Réinitialiser ton mot de passe', `
      <p style="line-height:1.6;margin:0 0 20px">Clique sur le bouton pour choisir un nouveau mot de passe. Le lien est valable ${mins} minutes.</p>
      <p style="margin:0 0 20px"><a href="${esc(link)}" style="display:inline-block;background:#1e7fcb;color:#fff;text-decoration:none;padding:12px 22px;border-radius:99px;font-weight:600">Choisir un nouveau mot de passe</a></p>
      <p style="font-size:13px;color:#5b6b80;margin:0">Si tu n'as rien demandé, ignore cet email : ton mot de passe ne change pas.</p>`),
  });
}

export function mailAlert(subject, details) {
  return sendMail({
    to: config.notifyEmail,
    subject: `[Alerte] ${subject}`,
    text: details,
    html: layout(subject, `<pre style="white-space:pre-wrap;font-size:13px;background:#f3f7fb;padding:12px;border-radius:8px">${esc(details)}</pre>`),
  });
}

export function mailTest(to) {
  return sendMail({
    to,
    subject: 'Email de test du portfolio',
    text: 'Si tu lis ceci, l’envoi d’emails fonctionne.',
    html: layout('Ça marche ✓', '<p style="margin:0">Si tu lis ceci, la configuration SMTP de ton portfolio fonctionne.</p>'),
  });
}
