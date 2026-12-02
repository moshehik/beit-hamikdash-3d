// One-time patch of the LIVE rows (2.12.2026), the same end state publish.mjs now produces:
//   index.html  = the light landing page (site/landing.html + site/seo-head.html)  -> the only page that is in Google
//   model       = the 3D model page = the old live index.html, now noindex, with the crawler text-page button pointing at /model?go=1
//   sw.<hash>.js, pwa/manifest.<hash>.webmanifest = new hashed copies (the installed app opens /model; the service worker caches / and /model)
// Touches 4 small rows only (about 100 KB), no payload / audio upload.
// node patch-landing.mjs            -> dry run: reads the live rows, writes landing.html / model.html / model.before.html to $PATCH_OUT, prints checks
// node patch-landing.mjs --apply    -> writes the rows in one transaction (only if index.html did not change meanwhile)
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
const h8 = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 10);
const etag = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 20);
const gz = (s) => zlib.gzipSync(Buffer.from(s), { level: 9 });
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await c.connect();
try {
  const get = async (p) => { const r = await c.query('select content_type, gzip, body, etag from temple_site_files where path=$1', [p]); if (!r.rows[0]) throw new Error('no row ' + p); const x = r.rows[0]; return { ...x, text: (x.gzip ? zlib.gunzipSync(x.body) : x.body).toString('utf8') }; };
  const idx = await get('index.html');
  fs.writeFileSync(path.join(OUT, 'model.before.html'), idx.text);
  if (!idx.text.includes('id="seo"')) throw new Error('live index.html is not the patched model page (no #seo) - already converted or unexpected state');
  if (idx.text.includes('class="emblem"')) { console.log('live index.html already is the landing page, nothing to do'); process.exit(0); }
  let model = idx.text;

  // 1) model head: drop the Google-facing SEO block (description/robots/canonical/og/JSON-LD), add noindex
  const reHead = /(<\/title>)([\s\S]*?)(<meta name="bh-version")/;
  const mh = model.match(reHead); if (!mh) throw new Error('head block not found');
  if (!mh[2].startsWith('<meta name="description"') || !mh[2].includes('application/ld+json') || mh[2].length > 4000) throw new Error('unexpected head block: ' + mh[2].slice(0, 200));
  model = model.replace(reHead, (_, a, __, b) => a + '<meta name="robots" content="noindex,follow">' + b);
  // 2) crawler text page: its button opens the model page
  if (model.split("location.href='/?go=1'").length !== 2) throw new Error('go=1 link not found exactly once');
  model = model.replace("location.href='/?go=1'", () => "location.href='/model?go=1'");

  // 3) PWA files: new hashed manifest (start_url /model) and service worker (caches / and /model)
  const mUrl = (model.match(/\/pwa\/manifest\.[0-9a-f]{10}\.webmanifest/) || [])[0];
  const sUrl = (model.match(/\/sw\.[0-9a-f]{10}\.js/) || [])[0];
  if (!mUrl || !sUrl) throw new Error('pwa urls not found in html');
  const man = (await get(mUrl.slice(1))).text;
  if (!/"start_url": "\/"/.test(man)) throw new Error('manifest start_url not as expected');
  const man2 = man.replace('"start_url": "/"', '"start_url": "/model"');
  const mNew = `pwa/manifest.${h8(Buffer.from(man2))}.webmanifest`;
  const sw2 = fs.readFileSync(path.join(here, 'pwa', 'sw.js'));
  const sNew = `sw.${h8(sw2)}.js`;
  model = model.split(mUrl).join('/' + mNew).split(sUrl).join('/' + sNew);

  // 4) landing page
  const seoHead = fs.readFileSync(path.join(here, 'seo-head.html'), 'utf8');
  const landing = fs.readFileSync(path.join(here, 'landing.html'), 'utf8').replace('<!--@SEOHEAD@-->', () => seoHead);
  fs.writeFileSync(path.join(OUT, 'landing.html'), landing);
  fs.writeFileSync(path.join(OUT, 'model.html'), model);

  // ---- checks (no browser, the model is never started) ----
  for (const [name, h] of [['landing', landing], ['model', model]]) for (const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { new vm.Script(m[1]); } catch (e) { throw new Error(name + ' script syntax error: ' + e.message); } }
  try { new vm.Script(sw2.toString('utf8')); JSON.parse(man2); } catch (e) { throw new Error('sw/manifest invalid: ' + e.message); }
  const must = [
    ['landing has canonical /', landing.includes('<link rel="canonical" href="https://beit-hamikdash-model.vercel.app/">')],
    ['landing has JSON-LD', landing.includes('application/ld+json')],
    ['landing links to /model', landing.includes('href="/model"')],
    ['landing has no model code', !landing.includes('__MANIFEST__') && !landing.includes('/p/app.') && landing.length < 12000],
    ['model is noindex', model.includes('<meta name="robots" content="noindex,follow">') && !model.includes('index,follow,max-image-preview')],
    ['model has no canonical', !model.includes('rel="canonical"')],
    ['model still boots (var M = {)', model.includes('var M = {')],
    ['model crawler guard kept', model.includes('if (window.__bhBot) return;')],
    ['model button -> /model?go=1', model.includes("location.href='/model?go=1'")],
    ['model uses new sw + manifest', model.includes(sNew) && model.includes(mNew) && !model.includes(sUrl)],
  ];
  let bad = 0; for (const [n, ok] of must) { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n); }
  if (bad) throw new Error(bad + ' checks failed');
  console.log('sizes: landing', landing.length, 'model', model.length, '| new files', mNew, sNew);

  if (!apply) { console.log('dry run only. Re-run with --apply.'); process.exit(0); }
  const up = (p, type, gzip, body) => c.query(
    `insert into temple_site_files (path, content_type, gzip, body, etag) values ($1,$2,$3,$4,$5)
     on conflict (path) do update set content_type=excluded.content_type, gzip=excluded.gzip, body=excluded.body, etag=excluded.etag, updated_at=now()`,
    [p, type, gzip, body, etag(body)]);
  await c.query('begin');
  const still = await c.query("select 1 from temple_site_files where path='index.html' and etag=$1", [idx.etag]);
  if (!still.rowCount) { await c.query('rollback'); throw new Error('index.html changed meanwhile, nothing written'); }
  await up(mNew, 'application/manifest+json', false, Buffer.from(man2));
  await up(sNew, 'text/javascript; charset=utf-8', false, sw2);
  await up('model', 'text/html; charset=utf-8', true, gz(model));
  await up('index.html', 'text/html; charset=utf-8', true, gz(landing));
  await c.query('commit');
  console.log('applied: model, index.html (landing), ' + mNew + ', ' + sNew);
} finally { await c.end(); }
