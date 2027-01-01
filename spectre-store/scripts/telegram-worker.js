// Cloudflare Worker (безкоштовний): приймає текст замовлення з сайту і пересилає його в Telegram.
// Токен бота лежить у секретах Worker (BOT_TOKEN, CHAT_ID), а не в коді сайту.
// Необов'язково: ALLOWED_ORIGIN = https://ВАШ_ЛОГІН.github.io — щоб приймати запити тільки з вашого сайту.
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });
    if (env.ALLOWED_ORIGIN && req.headers.get('Origin') !== env.ALLOWED_ORIGIN) return new Response('Forbidden', { status: 403, headers: cors });
    let text;
    try { ({ text } = await req.json()); } catch { return new Response('Bad request', { status: 400, headers: cors }); }
    if (typeof text !== 'string' || !text.trim()) return new Response('Bad request', { status: 400, headers: cors });
    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text: text.slice(0, 3800) }),
    });
    return new Response(r.ok ? 'ok' : 'telegram error', { status: r.ok ? 200 : 502, headers: cors });
  },
};
