// Vercel Cron (daily, see vercel.json): second, independent keep-alive for the
// Supabase Free project, in case GitHub's scheduler is delayed or disabled.
// Uses only the public, client-safe values from /auth-config.json (anon key).
export default async function handler(req, res) {
  try {
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const cfg = await (await fetch(`https://${host}/auth-config.json?t=${Date.now()}`, { cache: 'no-store' })).json();
    const url = String(cfg.supabaseUrl || '').replace(/\/+$/, '');
    const key = cfg.supabaseAnonKey;
    if (!url || !key) return res.status(200).json({ ok: true, skipped: 'not configured' });
    const h = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
    const read = await fetch(`${url}/rest/v1/health_ping?select=*`, { headers: h });
    const beat = await fetch(`${url}/rest/v1/rpc/keepalive_beat`, { method: 'POST', headers: h, body: JSON.stringify({ src: 'vercel-cron' }) });
    const out = { ok: read.ok, read: read.status, beat: beat.status, at: new Date().toISOString() };
    res.setHeader('Cache-Control', 'no-store');
    return res.status(read.ok ? 200 : 503).json(out);
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e) });
  }
}
