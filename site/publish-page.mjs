// External sketch / layout pages for the temple site - NO git, NO Vercel deploy, NO rebuild of the model.
//   node publish-page.mjs <file.html> [--name layout]   upload (or replace) one self-contained HTML page, prints its private URL
//   node publish-page.mjs --list                         list the pages + URLs
//   node publish-page.mjs --delete <name>                remove a page
// The page is stored in Neon (temple_site_files, path x/<name>-<code>.html) and served by the existing api/serve.js, live within ~60s
// (edge cache; add ?v=2 to the URL to see a new version at once). Same mechanism as the main site, so serve.js/vercel.json are untouched.
// Privacy: the URL carries a 12-char code derived from DATABASE_URL (stable, so re-publishing keeps the same link; unguessable without the DB secret),
// and a <meta name="robots" content="noindex,nofollow"> is injected so Google does not list it. Anyone WITH the link can open it.
// publish.mjs never deletes x/* (see its cleanup query). One file per page (inline CSS/JS/images as data: URIs), up to 3.5 MB.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const { Client } = createRequire(import.meta.url)('pg');
const SITE = 'https://beit-hamikdash-model.vercel.app';

if (!process.env.DATABASE_URL) {
  const envFile = path.join(here, '.env');
  if (fs.existsSync(envFile)) for (const l of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^DATABASE_URL=(.*)$/); if (m) process.env.DATABASE_URL = m[1].replace(/^["']|["']$/g, '');
  }
}
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL missing (site/.env)'); process.exit(1); }

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,40}$/;
const code = (name) => crypto.createHmac('sha256', process.env.DATABASE_URL).update('x-page:' + name).digest('base64url').replace(/[^a-z0-9]/gi, '').slice(0, 12).toLowerCase();
const pathOf = (name) => `x/${name}-${code(name)}.html`;
const checkName = (n) => { if (!n || !NAME_RE.test(n)) { console.error('name must match ' + NAME_RE + ' (lowercase letters, digits, dashes)'); process.exit(1); } return n; };

async function connect() {
  let err;
  for (let i = 0; i < 3; i++) {   // the Neon endpoint sometimes resets the first connection (cold start)
    const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
    try { await c.connect(); return c; } catch (e) { err = e; await c.end().catch(() => {}); await new Promise((r) => setTimeout(r, 1500)); }
  }
  throw err;
}

const c = await connect();
try {
  await c.query(`create table if not exists temple_site_files (path text primary key, content_type text not null, gzip boolean not null default false, body bytea not null, etag text not null, updated_at timestamptz not null default now())`);
  if (args.includes('--list')) {
    const r = await c.query("select path, length(body) n, updated_at from temple_site_files where path like 'x/%' order by updated_at desc");
    if (!r.rows.length) console.log('no pages yet');
    for (const x of r.rows) console.log(`${SITE}/${x.path}   ${(x.n / 1e3).toFixed(0)}KB gzip   ${new Date(x.updated_at).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' })}`);
  } else if (opt('--delete')) {
    const r = await c.query('delete from temple_site_files where path = $1', [pathOf(checkName(opt('--delete')))]);
    console.log(r.rowCount ? 'deleted' : 'no such page');
  } else {
    const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--name');
    if (!file || !fs.existsSync(file)) { console.error('usage: node publish-page.mjs <file.html> [--name <slug>] | --list | --delete <name>'); process.exit(1); }
    const name = checkName(opt('--name') || path.basename(file).replace(/\.html?$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40));
    let html = fs.readFileSync(file, 'utf8');
    if (!/<html/i.test(html)) { console.error('not a full HTML document (needs <html>)'); process.exit(1); }
    if (!/name=["']robots["']/i.test(html)) html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + '<meta name="robots" content="noindex,nofollow">') : html.replace(/<html[^>]*>/i, (m) => m + '<head><meta name="robots" content="noindex,nofollow"></head>');
    const gz = zlib.gzipSync(Buffer.from(html), { level: 9 });
    if (gz.length > 3.5e6) { console.error(`too big: ${(gz.length / 1e6).toFixed(1)}MB gzip (limit 3.5MB) - shrink images`); process.exit(1); }
    const p = pathOf(name), etag = crypto.createHash('sha1').update(gz).digest('hex').slice(0, 20);
    const r = await c.query(
      `insert into temple_site_files (path, content_type, gzip, body, etag) values ($1,'text/html; charset=utf-8',true,$2,$3)
       on conflict (path) do update set content_type=excluded.content_type, gzip=true, body=excluded.body, etag=excluded.etag, updated_at=now()
       where temple_site_files.etag is distinct from excluded.etag`, [p, gz, etag]);
    console.log(r.rowCount ? 'published' : 'unchanged (same content already live)', `${(html.length / 1e3).toFixed(0)}KB -> ${(gz.length / 1e3).toFixed(0)}KB gzip`);
    console.log(`${SITE}/${p}`);
    console.log('live within ~60s; to see a new version at once open it with ?v=<any number>');
  }
} finally {
  await c.end();
}
