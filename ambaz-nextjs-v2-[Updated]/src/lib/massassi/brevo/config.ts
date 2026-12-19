/*
  Configuration de Brevo (e-mails transactionnels, CRM, marketing) — SERVEUR UNIQUEMENT. PRÉPARATION : NON ACTIVÉ.
  Aucune clé, aucun identifiant de gabarit, aucune règle n'est inventé : tout vient de l'environnement du serveur
  (Vercel : variables du projet), jamais du dépôt, jamais avec le préfixe NEXT_PUBLIC_.
  Garde-fous identiques à WordPress : BREVO_ENABLED=1 requis ; en production Vercel, BREVO_PRODUCTION_GO=1 en plus.
*/

export type BrevoConfig = { apiKey: string; senderEmail: string; senderName: string; internalTo: string[]; templates: Record<string, number> };
export type BrevoResult = { ok: true; config: BrevoConfig } | { ok: false; issue: 'disabled' | 'production_not_approved' | 'missing'; fields: string[] };
type Env = Record<string, string | undefined>;

/* Noms de gabarits attendus (un identifiant numérique Brevo par variable BREVO_TEMPLATE_<NOM>). Aucun identifiant fourni. */
export const TEMPLATE_KEYS = [
  'ORDER_RECEIVED_INTERNAL', 'ORDER_RECEIVED_CUSTOMER',
  'QUOTE_REQUESTED_INTERNAL', 'QUOTE_REQUESTED_CUSTOMER',
  'ORDER_STATUS_CHANGED_CUSTOMER', 'QUOTE_STATUS_CHANGED_CUSTOMER',
  'CONTACT_SUBMITTED_INTERNAL', 'CONTACT_SUBMITTED_CUSTOMER',
  'CLIENT_REQUESTED_INTERNAL', 'CLIENT_REQUESTED_CUSTOMER',
  'NEWSLETTER_DOUBLE_OPT_IN', 'ACCOUNT_CREATED_CUSTOMER',
] as const;
export type TemplateKey = (typeof TEMPLATE_KEYS)[number];

export function readBrevoConfig(env: Env = process.env): BrevoResult {
  if (env.BREVO_ENABLED !== '1') return { ok: false, issue: 'disabled', fields: ['BREVO_ENABLED'] };
  if (env.VERCEL_ENV === 'production' && env.BREVO_PRODUCTION_GO !== '1') return { ok: false, issue: 'production_not_approved', fields: ['BREVO_PRODUCTION_GO'] };
  const need = ['BREVO_API_KEY', 'BREVO_SENDER_EMAIL', 'BREVO_INTERNAL_TO'] as const;
  const missing = need.filter((k) => !env[k]?.trim());
  if (missing.length) return { ok: false, issue: 'missing', fields: [...missing] };
  const templates: Record<string, number> = {};
  for (const k of TEMPLATE_KEYS) {
    const n = Number(env[`BREVO_TEMPLATE_${k}`]);
    if (Number.isInteger(n) && n > 0) templates[k] = n;
  }
  return {
    ok: true,
    config: {
      apiKey: env.BREVO_API_KEY!.trim(),
      senderEmail: env.BREVO_SENDER_EMAIL!.trim(),
      senderName: env.BREVO_SENDER_NAME?.trim() || 'MASSASSI-AGRO',
      internalTo: env.BREVO_INTERNAL_TO!.split(',').map((s) => s.trim()).filter(Boolean),
      templates,
    },
  };
}

/* Description sans secret. */
export const describeBrevo = (r: BrevoResult): string =>
  r.ok === false ? `brevo: inactif (${r.issue}: ${r.fields.join(', ')})` : `brevo: prêt (${Object.keys(r.config.templates).length}/${TEMPLATE_KEYS.length} gabarits)`;
