// בדיקת סנכרון: האם האתר החי של בית המקדש זהה למה שבמחשב? (27.11.2026)
//   node site/sync-check.mjs                 בודק את התיקייה שבה הסקריפט נמצא
//   node site/sync-check.mjs --src <תיקייה>  בודק תיקיית עבודה (worktree) אחרת
//   --hold "סיבה"   מסמן שההבדל הנוכחי מכוון (בדיקות וכו'). הסימון פג מעצמו כשהמחשב או האתר משתנים.   --release מבטל.
//   --fix           מראה מה יפורסם כדי לתקן;  --fix --yes  מפרסם בפועל (רק אחרי בדיקה בטלפון ואישור משה)
//   --report <קובץ> כותב את הדוח גם לקובץ;  --live-file <קובץ>  משווה מול עותק שמור של דף הבית במקום לפנות לאתר
// איך זה עובד: בונה מקומית בדיוק כמו בפרסום (publish.mjs --pwa --out, בלי מסד נתונים) ומשווה לדף הבית החי (פנייה אחת). שמות החבילות בדף הם טביעות תוכן.
// קוד יציאה: 0 מסונכרן · 2 שונה בכוונה · 1 לא מסונכרן · 3 הבדיקה נכשלה
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LIVE = 'https://beit-hamikdash-model.vercel.app/';
const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const src = path.resolve(val('--src') || path.join(here, '..'));
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const done = (code) => { const f = val('--report'); if (f) fs.writeFileSync(f, '﻿' + lines.join('\r\n') + '\r\n'); process.exit(code); };

const git = (dir, ...a) => { try { return execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const common = git(src, 'rev-parse', '--path-format=absolute', '--git-common-dir');
if (!common) { say('הבדיקה נכשלה: ' + src + ' אינה תיקיית git'); done(3); }
const mainRepo = path.dirname(common);
const holdFile = path.join(common, 'bh-sync-hold.json');   // משותף לכל תיקיות העבודה, לא נכנס ל-git
const SOURCES = ['src', 'lib', 'assets', 'audio', 'site', 'build.js'];
const dirtyFiles = (dir) => (git(dir, 'status', '--porcelain', '--', ...SOURCES) || '').split('\n').filter(Boolean);

if (has('--release')) { fs.rmSync(holdFile, { force: true }); say('הסימון "שונה בכוונה" בוטל.'); done(0); }

const stampOf = (html) => { const m = html.match(/<meta name="bh-version" content="([^"|]*)\|([^"|]*)\|([01])">/); return m ? { commit: m[1], date: m[2], dirty: m[3] === '1' } : null; };
const showStamp = (s) => (s ? `${s.commit} (${s.date})${s.dirty ? ' + שינויים לא שמורים' : ''}` : 'בלי חותמת גרסה (נבנתה לפני שנוספה החותמת, 27.11)');
const norm = (html) => html.replace(/<meta name="bh-version"[^>]*>/g, '').replace(/<div id="bhVer"[^>]*>[^<]*<\/div>/g, '').replace(/\r\n/g, '\n');
const finger = (html) => crypto.createHash('sha1').update(norm(html)).digest('hex').slice(0, 16);
const NAMES = { app: 'הקוד (המקדש, ירושלים, סיורים, ממשק)', base: 'תשתית ונתונים (כולל רשימת הקריינות)', eretz: 'נתוני ארץ ישראל', people: 'דמויות האנשים', mapimg: 'תמונות המפות', icons2: 'איקונים', sw: 'אפליקציית הטלפון (עבודה בלי רשת)', manifest: 'הגדרות האפליקציה' };
// רשימת החבילות נמצאת בתוך קוד הטעינה שבדף
const parts = (html) => {
  const o = {};
  for (const m of html.matchAll(/\/(?:p\/([a-z0-9]+)\.[0-9a-f]+\.bin|(sw)\.[0-9a-f]+\.js|pwa\/(manifest)\.[0-9a-f]+\.webmanifest)/g)) o[m[1] || m[2] || m[3]] = m[0];
  return o;
};

const env = { ...process.env, NODE_PATH: [path.join(src, 'site', 'node_modules'), path.join(mainRepo, 'site', 'node_modules')].join(path.delimiter) };

// 1. האתר החי
let live = '';
try {
  if (val('--live-file')) live = fs.readFileSync(val('--live-file'), 'utf8');
  else {
    const r = await fetch(LIVE + '?sync=' + Date.now(), { signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    live = await r.text();
  }
  if (!parts(live).app) throw new Error('הדף שהתקבל אינו דף האתר (אולי דף חסימה של הסינון)');
} catch (e) { say('הבדיקה נכשלה: לא הצלחתי לקרוא את האתר החי – ' + e.message); done(3); }

// 2. בנייה מקומית, כמו בפרסום
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bh-sync-'));
console.log('בונה את הגרסה שבמחשב להשוואה (עד כמה דקות)...');
const b = spawnSync(process.execPath, [path.join(src, 'site', 'publish.mjs'), '--pwa', '--out', path.join(tmp, 'out')], { env: { ...env, BH_CHUNKS: path.join(tmp, 'chunks.json') }, encoding: 'utf8', maxBuffer: 1 << 26 });
if (b.status !== 0) { say('הבדיקה נכשלה: הבנייה המקומית נכשלה'); say(String(b.stdout + b.stderr).slice(-1500)); fs.rmSync(tmp, { recursive: true, force: true }); done(3); }
const local = fs.readFileSync(path.join(tmp, 'out', 'index.html'), 'utf8');
fs.rmSync(tmp, { recursive: true, force: true });

const liveStamp = stampOf(live), same = finger(live) === finger(local);
const head = git(src, 'rev-parse', '--short', 'HEAD'), branch = git(src, 'rev-parse', '--abbrev-ref', 'HEAD');
const dirty = dirtyFiles(src);

say('בדיקת סנכרון – אתר בית המקדש   ' + new Date().toLocaleString('he-IL'));
say('התיקייה שנבדקה: ' + src);
say(`במחשב: ענף ${branch}, גרסה ${head}${dirty.length ? ` + ${dirty.length} קבצים לא שמורים` : ''}`);
say('באתר החי: ' + showStamp(liveStamp));
say();
let hold = null; try { hold = JSON.parse(fs.readFileSync(holdFile, 'utf8')); } catch {}
const holdOn = !same && !!hold && hold.local === finger(local) && hold.live === finger(live);
if (same) say('תוצאה: מסונכרן. האתר החי זהה למה שבתיקייה הזאת.');
else {
  say(holdOn ? `תוצאה: שונה בכוונה (סומן ${hold.at}: ${hold.reason})` : 'תוצאה: *** לא מסונכרן *** האתר החי שונה ממה שבתיקייה הזאת.');
  const L = parts(live), M = parts(local), diff = [...new Set([...Object.keys(L), ...Object.keys(M)])].filter((k) => L[k] !== M[k]);
  say('חלקים שונים: ' + (diff.length ? diff.map((k) => NAMES[k] || k).join(' · ') : 'רק דף הפתיחה עצמו'));
  if (hold && !holdOn) say(`(יש סימון ישן "${hold.reason}" מ-${hold.at}, אבל משהו השתנה מאז ולכן הוא כבר לא תקף)`);
}

// 3. עבודה בתיקיות עבודה אחרות שלא נמצאת באתר
const known = !!liveStamp && git(src, 'cat-file', '-t', liveStamp.commit) === 'commit';
const ref = known ? liveStamp.commit : 'main';
say();
say(`עבודה במחשב שאינה ${known ? 'בגרסה שבאתר' : 'בענף main (באתר אין חותמת, לכן משווים אליו)'}:`);
let any = false;
for (const block of (git(src, 'worktree', 'list', '--porcelain') || '').split(/\r?\n\r?\n/)) {
  const dir = (block.match(/^worktree (.*)$/m) || [])[1]; if (!dir || !fs.existsSync(dir)) continue;
  const br = (block.match(/^branch refs\/heads\/(.*)$/m) || [])[1] || '(ללא ענף)';
  const ahead = +(git(dir, 'rev-list', '--count', `${ref}..HEAD`, '--', ...SOURCES) || 0), d = dirtyFiles(dir).length;
  if (ahead || d) { any = true; say(`  ${br}  [${dir}]: קומיטים שלא באתר: ${ahead}${d ? `, קבצים לא שמורים: ${d}` : ''}`); }
}
if (!any) say('  אין.');

// 4. הקובץ שבהורדות (נבנה על ידי node build.js)
const dl = path.join(os.homedir(), 'Downloads', 'beit-hamikdash-3d.html');
if (fs.existsSync(dl)) { say(); say(`הקובץ בהורדות (מ-${fs.statSync(dl).mtime.toLocaleString('he-IL')}): ${showStamp(stampOf(fs.readFileSync(dl, 'utf8')))}`); }

if (has('--hold')) {
  const reason = val('--hold');
  say();
  if (same) say('אין הבדל, לא נדרש סימון.');
  else if (!reason || reason.startsWith('--')) { say('צריך לכתוב סיבה: --hold "בדיקות"'); done(3); }
  else { fs.writeFileSync(holdFile, JSON.stringify({ reason, at: new Date().toLocaleString('he-IL'), commit: head, local: finger(local), live: finger(live) }, null, 1)); say('ההבדל סומן כמכוון: ' + reason); done(2); }
}

if (has('--fix') && !same) {
  say();
  const base = known ? liveStamp.commit : 'main';
  const stop = holdOn ? 'ההבדל מסומן כמכוון (קודם --release)'
    : dirty.length ? 'יש בתיקייה קבצים לא שמורים (קודם קומיט)'
    : liveStamp && !known ? `גרסת האתר (${liveStamp.commit}) לא קיימת במחשב הזה`
    : git(src, 'merge-base', '--is-ancestor', base, 'HEAD') === null ? `בתיקייה הזאת חסרה עבודה שכבר באתר (${base}); פרסום ממנה היה מוחק אותה. קודם למזג.`
    : null;
  if (stop) say('לא מתקן: ' + stop);
  else if (!has('--yes')) say(`התיקון יפרסם לאתר החי את ${branch} ${head}. לפני כן: בדיקה בטלפון ואישור משה. לביצוע: --fix --yes`);
  else {
    if (!env.DATABASE_URL && !fs.existsSync(path.join(src, 'site', '.env'))) {
      const f = path.join(mainRepo, 'site', '.env');
      const m = fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^DATABASE_URL=(.*)$/m);
      if (m) env.DATABASE_URL = m[1].trim().replace(/^["']|["']$/g, '');
    }
    const p = spawnSync(process.execPath, [path.join(src, 'site', 'publish.mjs'), '--pwa'], { env, stdio: 'inherit' });
    say(p.status === 0 ? 'פורסם. בעוד כדקה להריץ שוב את הבדיקה.' : 'הפרסום נכשל.');
    done(p.status === 0 ? 0 : 3);
  }
}
done(same ? 0 : holdOn ? 2 : 1);
