// node publish.mjs [--no-build] [--out <dir>] [--pwa]  -> (--pwa adds the installable-app files: manifest, service worker, icons, install/full-screen buttons) builds the model as cacheable JS chunks (j/*.js) + tiny index.html + narration clips (a/*.mp3), gzips, uploads to Neon (or writes to <dir> for a local test).
// No git, no Vercel build, no deploy: the live site picks it up within ~60s (edge cache).
// Needs DATABASE_URL in site/.env (gitignored) or in the environment.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { Client } = require('pg');

if (!process.env.DATABASE_URL) {
  const envFile = path.join(here, '.env');
  if (fs.existsSync(envFile)) for (const l of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^DATABASE_URL=(.*)$/); if (m) process.env.DATABASE_URL = m[1].replace(/^["']|["']$/g, '');
  }
}
if (!process.env.DATABASE_URL && !process.argv.includes('--out')) { console.error('DATABASE_URL missing (site/.env)'); process.exit(1); }

// Build as separate cacheable JS chunks (vendor / img / data / app): the browser caches each by content hash (immutable),
// so repeat visits and small updates download almost nothing. index.html stays tiny and shows the loader at once.
const si = process.argv.indexOf('--stage');
const STAGE = process.argv.includes('--safe') ? 0 : (si > 0 ? +process.argv[si + 1] : 3);   // 0 = like before 20.11 PM, 1 = + clicker, 2 = + zoom-out/route, 3 = + voice
const tmp = process.env.BH_CHUNKS || path.join(os.tmpdir(), 'bh-chunks.json');   // BH_CHUNKS: build/publish a branch without touching the shared 'last build' file
if (!process.argv.includes('--no-build')) {
  execFileSync(process.execPath, [path.join(here, '..', 'build.js')], { env: { ...process.env, CHUNKS_OUT: tmp, STAGE: String(STAGE) }, stdio: 'inherit' });
}
const built = JSON.parse(fs.readFileSync(tmp, 'utf8'));

const files = new Map(); // path -> {type, gzip, body}
const etag = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 20);
const CHUNKED = process.argv.includes('--chunks');   // external <script src> chunks: OFF by default (see below)
const INLINE = process.argv.includes('--inline');     // old behaviour: everything inline in index.html (also written as full.html, the boot loader's fallback)
const BOOT = !INLINE && !CHUNKED;                      // default: tiny index.html + site/boot.js fetching opaque gzip payloads (p/*.bin)
// --preview <name>: publish this build as a PRIVATE test copy at /x/<name>-<code>.html (and .full.html) WITHOUT touching the live index.html/full.html:
// no visit tracker, noindex, no cleanup of old files. The hashed p/*.bin payloads are shared and immutable, so uploading them changes nothing live.
const pvI = process.argv.indexOf('--preview'), PREVIEW = pvI > 0 ? process.argv[pvI + 1] : null;
if (PREVIEW && !/^[a-z0-9][a-z0-9-]{0,40}$/.test(PREVIEW)) { console.error('--preview needs a name like fixes-1 (lowercase, digits, dashes)'); process.exit(1); }
const pvCode = PREVIEW ? crypto.createHmac('sha256', process.env.DATABASE_URL || '').update('x-page:' + PREVIEW).digest('base64url').replace(/[^a-z0-9]/gi, '').slice(0, 12).toLowerCase() : '';
const pvBase = PREVIEW ? `x/${PREVIEW}-${pvCode}` : '';
const NL = String.fromCharCode(10), SEP = NL + '/*@@BHPART@@*/' + NL;
const codes = {}, inlineTags = [], extTags = [];   // extTags: on-demand data pointers (ERETZ), injected in every mode
const tags = [], lazy = [];   // lazy chunks (map images) are fetched in the background after the page has loaded
for (const ch of built.chunks) {
  if (STAGE < 2 && ch.name === 'app') ch.code = ch.code.split('{pos:[18500,27500,27500],tgt:[18500,0,3500],fixed:true,dur:5.5}').join("C('parva',20,12,5)").split('{pos:[1750,1350,1500],tgt:[1750,60,-57]}').join('view(AZ.booths[0].fx,AZ.booths[0].fz,terrH(AZ.booths[0].fx,AZ.booths[0].fz)+3,40,16,250)').split('   /* זום־אאוט קולנועי: ירושלים ← פלוסין (מצרים) והנדווין (הודו) – src/world3d.js */').join('');
  let code = ch.code.replace(/data:audio\/mpeg;base64,([A-Za-z0-9+\/=]+)/g,(_, b64) => {
    const buf = Buffer.from(b64, 'base64');
    const name = `a/${crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16)}.mp3`;
    files.set(name, { type: 'audio/mpeg', gzip: false, body: buf });
    return '/' + name;
  });
  if (!code) continue;
  if (ch.ext) {   // on-demand data (ERETZ terrain: permanent horizon backdrop + the explicit land view), fetched in the background after the model is ready.
    // Shipped like the other heavy payloads (Netfree/Etrog protocol): opaque gzip bytes, application/octet-stream, NO external .js/.json/image file.
    // Container (before gzip): [uint32 LE header length][header JSON {box,tbox,hw,hh,hl,tl}][height PNG bytes (hl)][texture WebP bytes (tl)]; src/eretz.js fetchData() decodes it with DecompressionStream.
    // Any failure on the client = no backdrop / no land view, never a broken site.
    // Two such payloads with the same container: 'eretz' (ERETZ_DATA / ERETZ_URL) and 'world3d' (the surrounding ancient world, src/world_terrain.js: WORLD3D_DATA / WORLD3D_URL).
    const key = ch.name === 'world3d' ? 'WORLD3D' : 'ERETZ';
    const win = {}; new Function('window', code)(win); const d = win[key + '_DATA'];
    if (!d || !d.h || !d.tex) { console.error(ch.name + ' data malformed'); process.exit(1); }
    const hb = Buffer.from(d.h, 'base64'), tb = Buffer.from(d.tex, 'base64'), head = Buffer.from(JSON.stringify({ box: d.box, tbox: d.tbox, hw: d.hw, hh: d.hh, hl: hb.length, tl: tb.length })), len = Buffer.alloc(4);
    len.writeUInt32LE(head.length);
    const eb = Buffer.concat([len, head, hb, tb]), ez = zlib.gzipSync(eb, { level: 9 }), en = `p/${ch.name}.${crypto.createHash('sha1').update(ez).digest('hex').slice(0, 12)}.bin`;
    files.set(en, { type: 'application/octet-stream', gzip: false, body: ez }); extTags.push('<script>window.' + key + '_URL="/' + en + '"</script>');
    console.log(`  terrain data (${ch.name})${en}: ${(code.length / 1e6).toFixed(2)}MB source -> ${(eb.length / 1e6).toFixed(2)}MB raw -> ${(ez.length / 1e6).toFixed(2)}MB gzip (opaque .bin, background fetch)`); continue;
  }
  codes[ch.name] = code; inlineTags.push('<script>' + code + '</script>');
  if (!CHUNKED) { tags.push('<script>' + code + '</script>'); console.log(`  inline ${ch.name}: ${(code.length / 1e6).toFixed(2)}MB`); continue; }   // default: scripts inline in index.html (Moshe's network filter broke external /j/*.js on 20.11.2026)
  const buf = Buffer.from(code);
  const name = `j/${ch.name}.${crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12)}.js`;
  const gzc = zlib.gzipSync(buf, { level: 9 });
  files.set(name, { type: 'text/javascript; charset=utf-8', gzip: true, body: gzc });
  if (ch.lazy) lazy.push(name); else tags.push('<script src="/' + name + '"></script>');
  console.log(`  chunk ${ch.name}: ${(buf.length / 1e6).toFixed(2)}MB -> ${(gzc.length / 1e6).toFixed(2)}MB gzip`);
}
// external narration clips (tools/narration.cjs, source ext:true -> audio/ext/<key>-<hash>.mp3): served as a/<name>.mp3, only the ones referenced by the built code
{
  const extDir = path.join(here, '..', 'audio', 'ext');
  if (fs.existsSync(extDir)) {
    const all = built.chunks.map((c) => c.code).join('\n');
    let n = 0;
    for (const f of fs.readdirSync(extDir)) {
      if (!f.endsWith('.mp3') || !all.includes('"a/' + f + '"')) continue;
      files.set('a/' + f, { type: 'audio/mpeg', gzip: false, body: fs.readFileSync(path.join(extDir, f)) }); n++;
    }
    console.log('  external narration clips: ' + n);
  }
}
// every narration clip also as n/<name>.json = {mimeType, base64}: the delivery that passes content filters (Netfree), like the kohen's spoken answers
// (JSON -> Blob in the page). src/audio.js asks for the JSON first and keeps the direct a/<name>.mp3 only as a second try.
{
  let n = 0;
  for (const [p, f] of [...files]) {
    const m = p.match(/^a\/(.+)\.mp3$/); if (!m) continue;
    files.set(`n/${m[1]}.json`, { type: 'application/json; charset=utf-8', gzip: true, body: zlib.gzipSync(Buffer.from(JSON.stringify({ mimeType: 'audio/mpeg', base64: f.body.toString('base64') })), { level: 9 }) }); n++;
  }
  console.log('  narration clips as json: ' + n);
}
// real-people atlases (assets/people/people.json, made by tools/pack-people.py): a SEPARATE lazily-fetched file (not in the initial bundle).
// src/real_people.js fetches window.REAL_PEOPLE_URL only when the user turns the 'אנשים אמיתיים' switch on; any failure falls back to the normal figures.
const peopleFile = path.join(here, '..', 'assets', 'people', 'people.json');
if (fs.existsSync(peopleFile) && !process.argv.includes('--no-people')) {
  // opaque gzip bytes (application/octet-stream, like the boot payloads): content filters (Netfree/Etrog) rewrite/scan text + image responses, so the atlases must not travel as a .json or image file
  const pb = fs.readFileSync(peopleFile), pz = zlib.gzipSync(pb, { level: 9 }), pn = `p/people.${crypto.createHash('sha1').update(pz).digest('hex').slice(0, 12)}.bin`;
  files.set(pn, { type: 'application/octet-stream', gzip: false, body: pz });
  extTags.push('<script>window.REAL_PEOPLE_URL="/' + pn + '";window.REAL_PEOPLE_GZ=1</script>');
  console.log(`  real-people atlas ${pn}: ${(pb.length / 1e3).toFixed(0)}KB -> ${(pz.length / 1e3).toFixed(0)}KB gzip (lazy, fetched on demand)`);
}
let html = built.shell;
// visit tracker (only in the published site, not in the offline/local build)
const tracker = fs.readFileSync(path.join(here, 'tracker.js'), 'utf8');
if (!html.includes('</head>') || !html.includes('<!--@CHUNKS@-->')) { console.error('no </head> or chunk marker in built html'); process.exit(1); }
// SEO tags for Google (22.11.2026, the site is indexable now). A one-time patch of the live row used the same text (site/seo-head.html).
const seoHead = fs.readFileSync(path.join(here, 'seo-head.html'), 'utf8');
// 2.12.2026: '/' is now a light landing page (site/landing.html, carries seoHead = the only page in Google); the model itself is published as /model and is noindex.
html = html.replace('</title>', () => '</title>' + (PREVIEW ? '<meta name="robots" content="noindex,nofollow">' : '<meta name="robots" content="noindex,follow">'));
// 1.12.2026: readable Hebrew text for visitors/crawlers without JavaScript (no visual change otherwise); the loader's "loading..." text stays out of search snippets.
if (!PREVIEW) { const seoBody = fs.readFileSync(path.join(here, 'seo-body.html'), 'utf8').trim(); html = html.replace(/<body[^>]*>/, (m) => m + seoBody); }
html = html.replace('<div id="load">', '<div id="load" data-nosnippet>');
html = html.replace('</head>', () => (PREVIEW ? '' : '<script>' + tracker + '</script>') + extTags.join('') + '</head>');
// installable app (opt-in: --pwa): manifest + service worker + icons + install/full-screen buttons. Hashed file names, because serve.js
// gives every non-HTML file a 1-year immutable cache (also at the Vercel edge), so a fixed /sw.js could never be updated.
if (process.argv.includes('--pwa')) {
  const pdir = path.join(here, 'pwa'), h8 = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 10);
  const add = (name, type, body) => { files.set(name, { type, gzip: false, body: Buffer.isBuffer(body) ? body : Buffer.from(body) }); return '/' + name; };
  const icon = (f) => { const b = fs.readFileSync(path.join(pdir, f)); return add(`pwa/${f.replace('.png', '')}.${h8(b)}.png`, 'image/png', b); };
  const man = fs.readFileSync(path.join(pdir, 'manifest.webmanifest'), 'utf8')
    .replace('@ICON192@', () => icon('icon-192.png')).replace('@ICON512@', () => icon('icon-512.png')).replace('@ICONM@', () => icon('icon-maskable-512.png'));
  const manUrl = add(`pwa/manifest.${h8(man)}.webmanifest`, 'application/manifest+json', man);
  const sw = fs.readFileSync(path.join(pdir, 'sw.js'));
  const swUrl = add(`sw.${h8(sw)}.js`, 'text/javascript; charset=utf-8', sw);
  const glue = fs.readFileSync(path.join(pdir, 'pwa.js'), 'utf8').replace('@SW@', () => swUrl);
  html = html.replace('</head>', () => `<link rel="manifest" href="${manUrl}"><meta name="theme-color" content="#120f2a"><script>${glue}</script></head>`);
  console.log('  pwa: manifest, service worker', swUrl, '+ 3 icons');
}
if (lazy.length) tags.push('<script>addEventListener("load",function(){setTimeout(function(){' + lazy.map((n) => 'var s=document.createElement("script");s.src="/' + n + '";document.head.appendChild(s);').join('') + '},300)})</script>');
let fullHtml = null;
if (BOOT) {
  // tiny index.html + opaque gzip payloads. base = vendor+img+data (rarely changes -> stays cached), app = our code, mapimg = lazy.
  fullHtml = html.replace('<!--@BOOT@-->', '').replace('<!--@CHUNKS@-->', () => inlineTags.join(NL));   // fallback: the old single document
  const pack = (name, text) => {
    const b = zlib.gzipSync(Buffer.from(text), { level: 9 });
    const u = `/p/${name}.${crypto.createHash('sha1').update(b).digest('hex').slice(0, 12)}.bin`;
    files.set(u.slice(1), { type: 'application/octet-stream', gzip: false, body: b });
    console.log(`  payload ${name}: ${(text.length / 1e6).toFixed(2)}MB -> ${(b.length / 1e6).toFixed(2)}MB gzip`);
    return { u, n: b.length };
  };
  const J = (names) => names.filter((n) => codes[n]).map((n) => codes[n]).join(SEP);
  const manifest = { sep: SEP, crit: [pack('base', J(['vendor', 'img', 'data'])), pack('app', J(['app']) + NL + ';window.__bhOK=1;')], lazy: ['icons2', 'mapimg'].filter((n) => codes[n]).map((n) => pack(n, codes[n])) };
  const boot = fs.readFileSync(path.join(here, 'boot.js'), 'utf8').replace('__MANIFEST__', () => JSON.stringify(manifest)).replace("var FB = '/full.html'", () => PREVIEW ? `var FB = '/${pvBase}.full.html'` : "var FB = '/full.html'");
  html = html.replace('<!--@BOOT@-->', () => '<script>' + boot + '</script>').replace('<!--@CHUNKS@-->', '');
} else {
  html = html.replace('<!--@BOOT@-->', '').replace('<!--@CHUNKS@-->', () => tags.join(NL));
}
const gz = zlib.gzipSync(Buffer.from(html), { level: 9 });
files.set(PREVIEW ? pvBase + '.html' : 'model', { type: 'text/html; charset=utf-8', gzip: true, body: gz });
if (!PREVIEW) {   // the landing page at '/': plain HTML + CSS, no model code
  const landing = fs.readFileSync(path.join(here, 'landing.html'), 'utf8').replace('<!--@SEOHEAD@-->', () => seoHead);
  files.set('index.html', { type: 'text/html; charset=utf-8', gzip: true, body: zlib.gzipSync(Buffer.from(landing), { level: 9 }) });
}
if (fullHtml) files.set(PREVIEW ? pvBase + '.full.html' : 'full.html', { type: 'text/html; charset=utf-8', gzip: true, body: zlib.gzipSync(Buffer.from(fullHtml), { level: 9 }) });

const outIdx = process.argv.indexOf('--out');   // local test: write the files to a directory instead of Neon
if (outIdx > 0) {
  const dir = process.argv[outIdx + 1];
  for (const [p, f] of files) { const fp = path.join(dir, p); fs.mkdirSync(path.dirname(fp), { recursive: true }); fs.writeFileSync(fp, f.gzip ? zlib.gunzipSync(f.body) : f.body); }
  console.log('written to', dir, files.size, 'files; index.html gzip', (gz.length / 1e3).toFixed(0) + 'KB');
  process.exit(0);
}

const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await c.connect();
try {
  await c.query('begin');
  await c.query(`create table if not exists temple_site_files (path text primary key, content_type text not null, gzip boolean not null default false, body bytea not null, etag text not null, updated_at timestamptz not null default now())`);
  for (const [p, f] of files) {
    await c.query(
      `insert into temple_site_files (path, content_type, gzip, body, etag) values ($1,$2,$3,$4,$5)
       on conflict (path) do update set content_type=excluded.content_type, gzip=excluded.gzip, body=excluded.body, etag=excluded.etag, updated_at=now()
       where temple_site_files.etag is distinct from excluded.etag`,
      [p, f.type, f.gzip, f.body, etag(f.body)]);
  }
  const keep = [...files.keys()];
  const del = PREVIEW ? { rowCount: 0 } : await c.query("delete from temple_site_files where path <> all($1::text[]) and path not like 'x/%' and updated_at < now() - interval '1 day'", [keep]);
  await c.query('commit');
  console.log(`published: index.html ${(gz.length / 1e3).toFixed(0)}KB gzip, ${[...files.keys()].filter((k) => k.startsWith('p/') || k.startsWith('j/')).length + tags.length} code parts, ${[...files.keys()].filter((k) => k.startsWith('a/')).length} audio clips, ${del.rowCount} old files removed (older than 1 day)`);
} catch (e) {
  await c.query('rollback').catch(() => {});
  throw e;
} finally {
  await c.end();
}
