// The contact form's mailer. It runs on Cloudflare Pages at /api/contact; GitHub Pages ignores it,
// so both copies of the site send their messages here.
//
// Set in Cloudflare (Settings > Variables and Secrets), never in this file:
//   RESEND_API_KEY  a Resend key with sending access only (secret)
//   CONTACT_TO      the inbox that receives the messages
const ORIGINS = ['https://aks5686.github.io', 'https://aks5686.pages.dev', 'http://localhost:4320'];

const headers = (origin) => ({
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
  ...(ORIGINS.includes(origin) && { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }),
});
const reply = (origin, status, body) => new Response(JSON.stringify(body), { status, headers: headers(origin) });
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export function onRequestOptions({ request }) {
  const origin = request.headers.get('Origin');
  return new Response(null, { status: ORIGINS.includes(origin) ? 204 : 403, headers: headers(origin) });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (!ORIGINS.includes(origin)) return reply(origin, 403, { error: 'origin' });
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return reply(origin, 503, { error: 'not_configured' });

  let data;
  try {
    const raw = await request.text();
    if (raw.length > 20000) return reply(origin, 413, { error: 'too_long' });
    data = JSON.parse(raw);
  } catch { return reply(origin, 400, { error: 'invalid' }); }
  if (!data || typeof data !== 'object') return reply(origin, 400, { error: 'invalid' });

  // People never see the "website" field; bots fill it in. Say yes and drop the message.
  if (clean(data.website, 200)) return reply(origin, 200, { ok: true });

  const name = clean(data.name, 120).replace(/[\r\n]+/g, ' ');
  const email = clean(data.email, 200);
  const message = clean(data.message, 5000);
  if (!name || !message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply(origin, 400, { error: 'invalid' });

  let sent;
  try {
    sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [env.CONTACT_TO],
        reply_to: email, // pressing Reply in Gmail answers the visitor
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\n${name}\n${email}\nSent from ${origin}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch { return reply(origin, 502, { error: 'send_failed' }); }
  if (!sent.ok) { console.error('Resend answered', sent.status); return reply(origin, 502, { error: 'send_failed' }); }
  return reply(origin, 200, { ok: true });
}
