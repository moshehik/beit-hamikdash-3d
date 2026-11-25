// node tools/levpick-test.cjs – a camera drifting/jittering past two rows of Levites: how often does a Levite switch between simple and detailed figure? (old rule: 8 nearest within 26; new: LEVPICK from src/people.js)
const fs = require('fs'), path = require('path');
const m = fs.readFileSync(path.join(__dirname, '..', 'src', 'people.js'), 'utf8').match(/\/\* LEVPICK-START[\s\S]*?\/\* LEVPICK-END \*\//);
const LEVPICK = new Function(m[0] + ';return LEVPICK')();
const pts = []; for (let r = 0; r < 2; r++) for (let z = -118 + r * 2.1; z < 4; z += 4.2) pts.push([-1.5 - r, z]);
const run = (pick) => { let on = new Set(), sw = 0; for (let f = 0; f < 3600; f++) { const t = f / 60, cx = 12 + 6 * Math.sin(t * 0.7) + 0.4 * Math.sin(t * 9), cz = -57 + 30 * Math.sin(t * 0.21) + 0.4 * Math.cos(t * 7.3);
  const cand = pts.map((p, i) => ({ i, d: (p[0] - cx) ** 2 + 4 + (p[1] - cz) ** 2, on: on.has(i) })); const w = new Set(pick(cand).map((c) => c.i));
  w.forEach((i) => { if (!on.has(i)) sw++; }); on.forEach((i) => { if (!w.has(i)) sw++; }); on = w; } return sw; };
console.log('switches in 60 s  old:', run((c) => c.filter((x) => x.d < 26 * 26).sort((a, b) => a.d - b.d).slice(0, 8)), ' new:', run((c) => LEVPICK(c, 8)));
