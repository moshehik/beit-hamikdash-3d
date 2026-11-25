// node tools/crowd-node.cjs <crowd.js> <real_people.js> [scenario=time|pan|far|all] [seconds=60]
// PURE NODE crowd simulation (no browser, no GPU, no 3D model): runs src/crowd.js on a flat synthetic world with a real THREE camera, the day clock running,
// and measures what a viewer would notice:
//   frameHz   stride/together image switches per second of a visible walker           viewSw    front/back/side image changes per visible person per minute
//   jumps     a visible person moving further than possible in one frame              popOut/In visible person vanishing / appearing (on screen)
//   swapSeen  (pan) people that changed while the camera looked away for 2.5 s         farPop    spawn/vanish of people that are on screen but "far"
// The image selection is read from real_people.js: the RPANIM block if present (new), else the shader rules of the older version.
const fs = require('fs'), path = require('path'), vm = require('vm');
const crowdSrc = fs.readFileSync(path.resolve(process.argv[2]), 'utf8'), rpSrc = fs.readFileSync(path.resolve(process.argv[3]), 'utf8');
const scen = process.argv[4] || 'all', SECS = +(process.argv[5] || 60), DT = 0.05, RATE = +(process.env.RATE || 0.1);
const THREE = require(path.join(__dirname, '..', 'lib', 'three.min.js'));
const m = rpSrc.match(/\/\* RP-ANIM-START[\s\S]*?\/\* RP-ANIM-END \*\//);
const RPANIM = m ? new Function(m[0] + ';return RPANIM')() : null;

function world() {
  const els = { tm: { value: '11' }, dayType: { value: 'erev-pesach' }, crowdQ: { value: '0.35' }, autoDay: { checked: true }, dayRate: { value: String(RATE) }, ambChip: { innerHTML: '' } };
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1.6, 0.3, 8000);
  const g = {
    THREE, T: THREE, console, Math, performance, Float32Array, Uint8Array, Uint16Array, Map, Set, Array, Object, JSON, Date, setTimeout, clearTimeout,
    document: { getElementById: (id) => els[id] || null }, scene, camera,
    ZC: -57.5, YN: 0, YI: 0, YA: 0, YH: 0,   // flat world: every court on one level, no walls – tests the crowd logic, not the building
    COL: process.env.OBST ? [[900, 901, 900, 901, 0, 1], ...[[14, -59.4], [27, -56.2], [36, -59.8], [-40, -6.2], [-47.4, -30], [-9.6, -45]].map(([x, z]) => [x, x + 1.2, z, z + 0.8, 0, 3])] : [[900, 901, 900, 901, 0, 1]],   /* OBST=1: posts beside walking routes (as at walls/gates) */ ZN: [], floorY: () => 0, terrH: () => 0,
    gA: new THREE.Group(), gN: new THREE.Group(), gM: new THREE.Group(), gC: new THREE.Group(), mkPriest: () => new THREE.Group(), lampLights: [], setTime: () => {},
  };
  vm.createContext(g);
  vm.runInContext(crowdSrc + '\n;this.CROWD=CROWD;', g);
  return { g, els, camera, C: g.CROWD };
}

function run(kind) {
  const W = world(), { C, camera, els } = W;
  let H = 11, t = 0;
  const look = (px, py, pz, tx, ty, tz) => { camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); };
  const home = kind === 'far' ? [330, 130, 260, -20, 0, -55] : [20, 9, -45, -30, 1, -60];
  look(...home);
  let clock = 0;   // the day clock stands still during warm-up, then runs like the default 'time runs' setting
  const step = () => { t += DT; H = (H + DT * clock) % 24; els.tm.value = String(H); C.update(t, DT); };
  C.setBudget(1000, 4, 1000);
  for (let i = 0; i < 1200 && !C.ready; i++) step();
  for (let i = 0; i < 600; i++) step();   // let the crowd settle
  clock = RATE;
  const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), SPH = new THREE.Sphere(new THREE.Vector3(), 1.2);
  const onScreen = (x, y, z) => { PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); FR.setFromProjectionMatrix(PM); SPH.center.set(x, y + 1.7, z); return FR.intersectsSphere(SPH) && Math.hypot(x - camera.position.x, z - camera.position.z) < (kind === 'far' ? 600 : 140); };
  const agents = () => { const L = new Map(); for (const k in C.POOLS) { const P = C.POOLS[k]; P.agents.forEach((a) => { if (a && a.on) L.set(a.uid, { a, k }); }); } return L; };
  const prev = new Map();
  const gates = C.portals(), atGate = (x, z) => gates.some((g) => Math.hypot(g.x - x, g.z - z) < 14);
  const R = { walkerSec: 0, frameSw: 0, personSec: 0, viewSw: 0, jumps: 0, popOut: 0, popIn: 0, gateOut: 0, gateIn: 0, why: {}, flipBack: 0, speeds: [], swapSeen: 0, seenBefore: 0, jumpBy: {} };
  const N = Math.round(SECS / DT);
  let panSnap = null;
  for (let s = 0; s < N; s++) {
    if (kind === 'pan') {   // 4 s looking home, 2.5 s turned away, back
      const ph = (s * DT) % 6.5;
      if (ph < 4) look(...home); else look(home[0], home[1], home[2], 90, 1, 20);
      if (Math.abs(ph - 3.95) < DT / 2) { panSnap = new Set(); agents().forEach(({ a }, u) => { if (onScreen(a.x, a.y, a.z)) panSnap.add(u); }); }
    }
    step();
    const now = agents();
    if (kind === 'pan' && panSnap && Math.abs(((s * DT) % 6.5) - 0.02) < DT / 2 && s > 20) {
      const vis = new Set(); now.forEach(({ a }, u) => { if (onScreen(a.x, a.y, a.z)) vis.add(u); });
      panSnap.forEach((u) => { R.seenBefore++; if (!now.has(u)) R.swapSeen++; });
      vis.forEach((u) => { if (!prev.has(u)) R.swapSeen++; });
      panSnap = null;
    }
    prev.forEach((p, u) => { if (!now.has(u) && p.vis && kind !== 'pan') { if (atGate(p.x, p.z)) R.gateOut++; else R.popOut++; } });
    now.forEach(({ a }, u) => {
      let p = prev.get(u); const vis = onScreen(a.x, a.y, a.z);
      if (!p) { if (vis && s > 0 && kind !== 'pan') { if (atGate(a.x, a.z)) R.gateIn++; else R.popIn++; } p = { x: a.x, z: a.z, ph: 0, wk: 0, view: null, st: null, fr: null }; prev.set(u, p); }
      const d = Math.hypot(a.x - p.x, a.z - p.z), v = d / DT;
      if (vis && p.vis && d > 0.6) { R.jumps++; const key = (a.sp && a.sp.id || '?') + ':' + a.mode; R.jumpBy[key] = (R.jumpBy[key] || 0) + 1; }
      p.x = a.x; p.z = a.z; p.vis = vis;
      if (vis && d > 0.01 && d < 2) R.speeds.push(v);
      const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), vx0 = camera.position.x - a.x, vz0 = camera.position.z - a.z, L = Math.hypot(vx0, vz0) || 1, vx = vx0 / L, vz = vz0 / L, dd = fx * vx + fz * vz, sd = fx * vz - fz * vx;
      const dist = d > 8 * DT ? 0 : d;
      let view, frame, walking;
      if (RPANIM) {
        if (!p.st) p.st = RPANIM.state();
        const was = { w: p.st.walk, c: p.st.cat, m: p.st.mir, k: p.st.code, i: p.st.init };
        RPANIM.step(p.st, DT, dist, dd, sd, true, false);
        if (vis && was.i && p.st.code !== was.k) { const key = (p.st.walk ? 'walking' : 'standing') + (p.st.cat === was.c ? ':mirror' : ':view') + ':' + (a.mode === 'at' ? (a.sp.t + '/' + (a.sp.anim || '-')) : a.mode); R.why[key] = (R.why[key] || 0) + 1; }
        view = p.st.code; walking = p.st.walk === 1; frame = walking && Math.abs(Math.cos(p.st.ph)) >= 0.62 ? 1 : 0;
      } else {   // rules of the previous version: phase 4.19 rad per unit, walking amount smoothed, view = angle bands (dithered ±hw)
        p.wk += ((dist / DT > 0.25 ? 1 : 0) - p.wk) * Math.min(1, DT * 6); p.ph += dist * 4.19;
        const th = 0.5 + 0.37 * p.wk;
        let c = Math.abs(dd) <= th ? 2 : dd > 0 ? 0 : 1; if (c === 2 && sd < 0) c = 3;
        view = c; walking = p.wk >= 0.5; frame = walking && Math.abs(Math.cos(p.ph)) >= 0.62 ? 1 : 0;
      }
      if (vis) {
        R.personSec += DT; if (p.view !== null && view !== p.view) { R.viewSw++; const T = s * DT; if (p.last && p.last.from === view && T - p.last.t < 2) R.flipBack++; p.last = { from: p.view, t: T }; }
        if (walking && (view >= 2)) { R.walkerSec += DT; if (p.fr !== null && frame !== p.fr) R.frameSw++; }
      }
      p.view = view; p.fr = frame;
    });
    [...prev.keys()].forEach((u) => { if (!now.has(u)) prev.delete(u); });
  }
  R.speeds.sort((x, y) => x - y); const q = (f) => +(R.speeds[Math.floor((R.speeds.length - 1) * f)] || 0).toFixed(2);
  const top = Object.entries(R.jumpBy).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return { scenario: kind, people: agents().size, frameHz: +(R.frameSw / (R.walkerSec || 1)).toFixed(2), viewSwPerPersonMin: +(R.viewSw / (R.personSec || 1) * 60).toFixed(2), flipBackPct: +(100 * R.flipBack / (R.viewSw || 1)).toFixed(1),
    walkSpeed_p50_p95: [q(0.5), q(0.95)], jumps: R.jumps, jumpsTop: top, popOut: R.popOut, popIn: R.popIn, gateOut: R.gateOut, gateIn: R.gateIn, why: Object.entries(R.why).sort((a, b) => b[1] - a[1]).slice(0, 8), ...(kind === 'pan' ? { changedWhileAway: R.swapSeen, ofSeen: R.seenBefore } : {}) };
}
for (const k of scen === 'all' ? ['time', 'pan', 'far'] : [scen]) console.log(JSON.stringify(run(k)));
