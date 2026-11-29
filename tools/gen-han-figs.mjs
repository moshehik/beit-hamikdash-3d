// Generates the Chanukah figure sheets and icon sheets with the SAME engine as tools/gen-people.mjs (Oracle gemini-engine /generate; the token stays on the server).
//   node tools/gen-han-figs.mjs <id> [<id> ...] | figs | icons      env: PAR=2, FORCE=1, REQ=temple-han-figs (limit 20 images/hour per name)
// Prompts: tools/han-figs-prompts.cjs. Output: assets/han-figs/raw/<id>.jpg (+ .json with the key order for icon sheets). Existing outputs are skipped.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const { sheets, FIGS, ICONS } = createRequire(import.meta.url)('./han-figs-prompts.cjs');
const OUT = path.join(root, 'assets', 'han-figs', 'raw'), REQ = process.env.REQ || 'temple-han-figs', PAR = +(process.env.PAR || 2);
mkdirSync(OUT, { recursive: true });
const ids = process.argv.slice(2).flatMap((a) => (a === 'figs' ? Object.keys(FIGS) : a === 'icons' ? Object.keys(ICONS) : [a]));
if (!ids.length) { console.error('ids:', Object.keys(sheets).join(' ')); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function once(id) {
  return new Promise((resolve) => {
    const s = sheets[id];
    const refs = (s.refs || []).map((p) => ({ mimeType: 'image/jpeg', base64: readFileSync(path.join(root, p)).toString('base64') }));
    const body = JSON.stringify({ prompt: s.common + (s.icons ? '' : '\n\n') + s.prompt, images: refs, format: 'jpeg' });
    const remote = `T=$(cat /opt/gemini-engine/token.txt 2>/dev/null || cat /opt/gemini-engine/token); curl -s --max-time 240 -X POST http://127.0.0.1:5725/generate -H "Authorization: Bearer $T" -H "Content-Type: application/json" -H "X-Requester: ${REQ}" --data-binary @-`;
    const p = spawn('ssh', ['-i', 'C:/Users/moshe/.ssh/oracle_new_ed25519', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=20', 'opc@92.5.172.95', remote], { stdio: ['pipe', 'pipe', 'ignore'] });
    let data = ''; p.stdout.on('data', (d) => (data += d)); p.stdin.end(body);
    p.on('close', (code) => {
      let j; try { j = JSON.parse(data); } catch { return resolve({ err: 'bad response (exit ' + code + '): ' + data.slice(0, 160) }); }
      if (!j.ok || !j.base64) return resolve({ err: JSON.stringify(j).slice(0, 220) });
      writeFileSync(path.join(OUT, id + '.jpg'), Buffer.from(j.base64, 'base64'));
      if (s.icons) writeFileSync(path.join(OUT, id + '.json'), JSON.stringify({ cols: s.cols, rows: s.rows, keys: s.keys }));
      resolve({});
    });
  });
}
async function gen(id) {
  if (!sheets[id]) { console.error('unknown id', id); return false; }
  if (existsSync(path.join(OUT, id + '.jpg')) && !process.env.FORCE) { console.log('skip (exists)', id); return true; }
  const TRIES = +(process.env.TRIES || 6);
  for (let a = 1; a <= TRIES; a++) {
    const r = await once(id);
    if (!r.err) { console.log(new Date().toISOString().slice(11, 19), 'saved', id); return true; }
    console.log(new Date().toISOString().slice(11, 19), id, 'try', a, r.err);
    if (a < TRIES) await sleep(/rate_limited|all_accounts/.test(r.err) ? 300000 : 30000);   // the hourly limit is waited out, never worked around
  }
  return false;
}
const queue = [...ids]; let ok = 0, bad = 0;
await Promise.all(Array.from({ length: Math.min(PAR, queue.length) }, async () => { while (queue.length) { const id = queue.shift(); (await gen(id)) ? ok++ : bad++; } }));
console.log('done ok', ok, 'failed', bad);
