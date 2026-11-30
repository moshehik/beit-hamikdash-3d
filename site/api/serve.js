// Serves files stored in Neon (table temple_site_files). Deploy once; update via `node publish.mjs` (no deploy).
// /            -> index.html (gzip stored, <4.5MB Vercel limit)
// /a/<hash>.mp3 -> narration clips (immutable, content-hashed)
const zlib = require('zlib');
const { pool } = require('../lib/db');
const getPool = pool;

module.exports = async (req, res) => {
  try {
    let p = new URL(req.url, 'http://x').searchParams.get('p') || '';
    p = decodeURIComponent(p).replace(/^\/+/, '');
    if (p === '' || p === 'index.html') p = 'index.html';
    if (!/^[A-Za-z0-9._\/-]{1,120}$/.test(p) || p.includes('..')) return notFound(res);
    const r = await getPool().query('select content_type, gzip, body, etag from temple_site_files where path = $1', [p]);
    if (!r.rows.length) return notFound(res);
    const f = r.rows[0];
    const isHtml = f.content_type.startsWith('text/html');
    if (req.headers['if-none-match'] === `"${f.etag}"`) { res.statusCode = 304; return res.end(); }
    let body = f.body;
    res.setHeader('Content-Type', f.content_type);
    res.setHeader('ETag', `"${f.etag}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // 22.11.2026: the main page is indexable now (Moshe asked); audio clips/assets stay noindex.
    if (!isHtml || p.startsWith('x/')) res.setHeader('X-Robots-Tag', 'noindex, nofollow');   // x/ = private preview pages
    res.setHeader('Vary', 'Accept-Encoding');
    // 1.12.2026: every non-HTML file has a content hash in its name, so Vercel's edge may keep it too (s-maxage). Without s-maxage the edge did not
    // cache function responses and every new visitor pulled ~5MB out of the database that also runs another production system.
    res.setHeader('Cache-Control', isHtml ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=3600' : 'public, max-age=31536000, s-maxage=31536000, immutable');
    if (f.gzip) {
      if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) res.setHeader('Content-Encoding', 'gzip');
      else body = zlib.gunzipSync(body);
    }
    res.setHeader('Content-Length', body.length);
    res.statusCode = 200;
    res.end(body);
  } catch (e) {
    console.error('serve error', e && e.message);
    res.statusCode = 500;
    res.setHeader('Cache-Control', 'no-store');
    res.end('Server error');
  }
};

function notFound(res) {
  res.statusCode = 404;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Not found');
}
