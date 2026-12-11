/** Petite validation maison : garde uniquement les champs attendus, du bon type. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function pick(body, spec, { partial = false } = {}) {
  const out = {};
  for (const [key, rule] of Object.entries(spec)) {
    const v = body?.[key];
    if (v === undefined) {
      if (!partial && rule.required) throw new HttpError(400, `Champ manquant : ${key}`);
      continue;
    }
    switch (rule.type) {
      case 'string': {
        if (v === null && rule.nullable) { out[key] = null; break; }
        if (typeof v !== 'string') throw new HttpError(400, `${key} doit être un texte`);
        const s = v.trim();
        if (rule.required && !s) throw new HttpError(400, `${key} ne peut pas être vide`);
        if (rule.max && s.length > rule.max) throw new HttpError(400, `${key} : ${rule.max} caractères maximum`);
        if (rule.enum && !rule.enum.includes(s)) throw new HttpError(400, `${key} invalide`);
        if (rule.pattern && s && !rule.pattern.test(s)) throw new HttpError(400, `${key} invalide`);
        out[key] = s;
        break;
      }
      case 'bool':
        out[key] = v ? 1 : 0;
        break;
      case 'strings':
        if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) throw new HttpError(400, `${key} doit être une liste de textes`);
        out[key] = JSON.stringify(v.map((x) => x.trim()).filter(Boolean).slice(0, 30));
        break;
      default:
        throw new Error(`Règle inconnue pour ${key}`);
    }
  }
  if (partial && Object.keys(out).length === 0) throw new HttpError(400, 'Rien à mettre à jour');
  return out;
}

export const URL_RE = /^https?:\/\/[^\s]+$/i;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const COLOR_RE = /^#[0-9a-f]{6}$/i;
