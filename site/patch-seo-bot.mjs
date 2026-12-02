// One-time patch of the LIVE index.html row (2.12.2026), the same change publish.mjs now makes at the next publish (site/seo-body.html + site/boot.js):
// crawlers get a readable text page and do not start the 3D model. Touches only the index.html row (no payload upload, no Neon transfer to speak of).
// node patch-seo-bot.mjs            -> dry run: reads the live row, writes <scratch>/index.patched.html + index.before.html, prints checks
// node patch-seo-bot.mjs --apply    -> writes the patched row (a copy of the old row is saved next to the patched file first)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.PATCH_OUT || here;
if (!process.env.DATABASE_URL) {
  for (const l of fs.readFileSync(path.join(here, '.env'), 'utf8').split(/\r?\n/)) { const m = l.match(/^DATABASE_URL=(.*)$/); if (m) process.env.DATABASE_URL = m[1].replace(/^["']|["']$/g, ''); }
}
const apply = process.argv.includes('--apply');
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await c.connect();
try {
  const r = await c.query("select content_type, gzip, body, etag from temple_site_files where path='index.html'");
  const row = r.rows[0]; if (!row) throw new Error('no index.html row');
  const before = (row.gzip ? zlib.gunzipSync(row.body) : row.body).toString('utf8');
  fs.writeFileSync(path.join(OUT, 'index.before.html'), before);
  if (before.includes('id="seo"')) { console.log('already patched, nothing to do'); process.exit(0); }
  const seoBody = fs.readFileSync(path.join(here, 'seo-body.html'), 'utf8').trim();
  // 1) replace the old no-script block that sits right after <body ...> with the new block (style + text page + crawler check + no-script block)
  const reNs = /(<body[^>]*>)<noscript>[\s\S]*?<\/noscript>/;
  if (!reNs.test(before)) throw new Error('old noscript block not found right after <body>');
  let html = before.replace(reNs, (_, b) => b + seoBody);
  // 2) boot.js: crawlers do not start the model
  const needle = '  var T0 = performance.now(), D = document;';
  if (html.split(needle).length !== 2) throw new Error('boot needle not found exactly once');
  html = html.replace(needle, () => '  if (window.__bhBot) return;   // crawlers (set in seo-body.html) get the text page and never start the 3D model' + String.fromCharCode(10) + needle);
  fs.writeFileSync(path.join(OUT, 'index.patched.html'), html);

  // ---- checks (no browser, the 3D model is never started) ----
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { new vm.Script(m[1]); } catch (e) { throw new Error('script syntax error: ' + e.message + ' in ' + m[1].slice(0, 80)); } }
  console.log('all inline scripts parse');
  const detect = html.match(/<script>(\/\* Crawlers[\s\S]*?)<\/script>/)[1];
  const uas = {
    'Googlebot smartphone': ['Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', '', true],
    'Google-InspectionTool': ['Mozilla/5.0 (compatible; Google-InspectionTool/1.0)', '', true],
    'Googlebot with go=1': ['Googlebot/2.1', '?go=1', false],
    'Chrome desktop': ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36', '', false],
    'Chrome phone': ['Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36', '', false],
    'Safari iPhone': ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', '', false],
    'Netfree/Etrog-like UA': ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0', '', false],
  };
  let bad = 0;
  for (const [name, [ua, search, want]] of Object.entries(uas)) {
    const w = { navigator: { userAgent: ua }, location: { search }, document: { documentElement: { className: '' } } }; w.window = w;
    vm.runInNewContext(detect, w);
    const got = !!w.__bhBot; if (got !== want) bad++;
    console.log((got === want ? 'ok  ' : 'FAIL'), name, '-> bot =', got, got ? '(class: ' + w.document.documentElement.className.trim() + ')' : '');
  }
  if (bad) throw new Error(bad + ' detection checks failed');
  console.log('size before', before.length, 'after', html.length);

  if (!apply) { console.log('dry run only. Re-run with --apply to write the live row.'); process.exit(0); }
  const body = zlib.gzipSync(Buffer.from(html), { level: 9 });
  const etag = crypto.createHash('sha1').update(body).digest('hex').slice(0, 20);
  const u = await c.query("update temple_site_files set body=$1, gzip=true, content_type='text/html; charset=utf-8', etag=$2, updated_at=now() where path='index.html' and etag=$3", [body, etag, row.etag]);
  console.log('updated rows:', u.rowCount, '(0 = the row changed meanwhile, nothing written)');
} finally { await c.end(); }
