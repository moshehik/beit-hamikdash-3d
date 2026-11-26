// node tools/merge-unit.cjs  -  pure-math unit test of src/merge.js on a small synthetic scene. No browser, no WebGL, does not load the model.
const fs = require('fs');
const path = require('path'), ROOT = path.join(__dirname, '..');
const T = require(path.join(ROOT, 'lib', 'three.min.js'));
const ROOFS = [];
const performance_ = require('perf_hooks').performance;
const MERGE = new Function('T', 'ROOFS', 'performance', fs.readFileSync(path.join(ROOT, 'src', 'merge.js'), 'utf8') + '\nreturn MERGE;')(T, ROOFS, performance_);

let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
let fails = 0; const check = (name, ok, extra = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };

const scene = new T.Scene(), main = new T.Group(), period = new T.Group(), rig = new T.Group();
scene.add(main); main.add(period, rig); period.position.set(5, 1, -3); period.rotation.y = .3;
const mats = [new T.MeshStandardMaterial(), new T.MeshStandardMaterial()];
const mk = (parent, geo) => { const m = new T.Mesh(geo, mats[R() * 2 | 0]); m.position.set(R() * 300 - 150, R() * 20, R() * 300 - 150); m.rotation.set(R(), R() * 6, R()); m.userData.ns = false; m.castShadow = true; parent.add(m); return m; };
for (let i = 0; i < 300; i++) mk(main, new T.BoxGeometry(1 + R() * 8, 1 + R() * 8, 1 + R() * 8));
for (let i = 0; i < 60; i++) mk(main, new T.CylinderGeometry(1, 1, 4, 8));
const mirrored = mk(main, new T.BoxGeometry(3, 3, 3)); mirrored.scale.set(-1, 2, 1);
for (let i = 0; i < 40; i++) mk(period, new T.BoxGeometry(2, 2, 2));
const rigMeshes = []; for (let i = 0; i < 10; i++) rigMeshes.push(mk(rig, new T.BoxGeometry(1, 1, 1)));
const roof = mk(main, new T.BoxGeometry(40, 1, 40)); ROOFS.push(roof);
const kept = mk(main, new T.BoxGeometry(1, 1, 1)); MERGE.keep.add(kept);
const hidden = mk(main, new T.BoxGeometry(1, 1, 1)); hidden.visible = false;
const tagged = mk(main, new T.BoxGeometry(1, 1, 1)); tagged.userData.k = 1;

// static instanced meshes spread over a wide area (split into cells), one of them a roof, one dynamic
const dummy = new T.Object3D();
const inst = (parent, geo, n, st) => { const im = new T.InstancedMesh(geo, mats[0], n); for (let i = 0; i < n; i++) { dummy.position.set(R() * 1400 - 700, R() * 10, R() * 1400 - 700); dummy.rotation.set(0, R() * 6, 0); dummy.scale.set(4 + R() * 6, 4 + R() * 6, 4 + R() * 6); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.setColorAt(i, new T.Color(R(), R(), R())); } if (st) im.userData.st = 1; im.frustumCulled = false; parent.add(im); return im; };
const houses = inst(main, new T.BoxGeometry(1, 1, 1), 400, true);
const treeGeo = new T.SphereGeometry(1, 12, 8); treeGeo.translate(0, .5, 0);
const trees = inst(period, treeGeo, 300, true);
const roofInst = inst(main, new T.BoxGeometry(1, .2, 1), 200, true); ROOFS.push(roofInst);
const moving = inst(main, new T.BoxGeometry(1, 1, 1), 200, false);

scene.updateMatrixWorld(true);
const triKeys = () => { const out = [], v = new T.Vector3(); scene.updateMatrixWorld(true); scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; const g = o.geometry, p = g.attributes.position, n = g.index ? g.index.count : p.count; const flip = o.matrixWorld.determinant() < 0; for (let i = 0; i < n; i += 3) { const t = []; for (let k = 0; k < 3; k++) { const j = g.index ? g.index.getX(i + k) : i + k; v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld); t.push([v.x, v.y, v.z].map(a => Math.round(a * 50)).join(',')); } if (flip) [t[1], t[2]] = [t[2], t[1]]; // front face as the renderer sees it
  const r = [0, 1, 2].map(a => [t[a], t[(a + 1) % 3], t[(a + 2) % 3]].join(';')).sort()[0]; out.push(o.material.uuid + '|' + r); } }); return out.sort(); };
const instKeys = (filter) => { const out = [], m = new T.Matrix4(), c = new T.Color(); scene.traverse(o => { if (!o.isInstancedMesh || !o.visible || !filter(o)) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); o.getColorAt(i, c); out.push(m.elements.map(a => a.toFixed(3)).join(',') + c.getHexString()); } }); return out.sort(); };

const beforeTri = triKeys(), beforeInst = instKeys(() => true);
// reference occlusion: three's own raycaster over every original box
const boxes = []; scene.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && o !== moving) boxes.push(o); });
const rays = []; for (let i = 0; i < 250; i++) { const o = new T.Vector3(R() * 1200 - 600, 30 + R() * 200, R() * 1200 - 600); const tgt = boxes[R() * boxes.length | 0]; const tp = new T.Vector3(); if (tgt.isInstancedMesh) { const m = new T.Matrix4(); tgt.getMatrixAt(R() * tgt.count | 0, m); tp.setFromMatrixPosition(m).applyMatrix4(tgt.matrixWorld); } else tp.setFromMatrixPosition(tgt.matrixWorld); rays.push([o, tp.sub(o).normalize()]); }
const rc = new T.Raycaster();
const refHits = rays.map(([o, d]) => { rc.set(o, d); rc.far = 2000; const h = rc.intersectObjects(boxes, false); return h.length ? h[0].distance : null; });

const named = new Set([main, period]);
const stat = MERGE.run([main], named);
console.log('stat', JSON.stringify(stat));
scene.updateMatrixWorld(true);

const afterTri = triKeys(), afterInst = instKeys(o => !(o.visible === false));
{const cnt=new Map();beforeTri.forEach(k=>cnt.set(k,(cnt.get(k)||0)+1));const extra=[];afterTri.forEach(k=>{const c=cnt.get(k);if(c)cnt.set(k,c-1);else extra.push(k)});const miss=[...cnt].filter(e=>e[1]>0).map(e=>e[0]);console.log('exact-key mismatches',extra.length,miss.length);
 const parse=k=>{const [m,r]=k.split('|');return [m,r.split(';').map(p=>p.split(',').map(Number))]};const left=miss.map(parse);let unmatched=0,maxD=0;for(const e of extra.map(parse)){let bi=-1,bd=1e9;left.forEach((f,i)=>{if(f[0]!==e[0])return;for(let rot=0;rot<3;rot++){let d=0;for(let v=0;v<3;v++)for(let c=0;c<3;c++)d=Math.max(d,Math.abs(e[1][v][c]-f[1][(v+rot)%3][c]));if(d<bd){bd=d;bi=i}}});if(bi<0||bd>1)unmatched++;else{maxD=Math.max(maxD,bd);left.splice(bi,1)}}
 check('same world triangles (position within 0.02 + winding + material)',beforeTri.length===afterTri.length&&unmatched===0&&left.length===0,'unmatched='+unmatched+' maxDiffSteps='+maxD)}
check('same instances and colors', beforeInst.length === afterInst.length && beforeInst.every((k, i) => k === afterInst[i]), beforeInst.length + ' vs ' + afterInst.length);
check('meshes merged', stat.merged > 0 && stat.meshes > 300, stat.meshes + ' -> ' + stat.merged);
check('roof stays separate', roof.parent === main); check('keep stays', kept.parent === main); check('hidden stays', hidden.parent === main); check('userData mesh stays', tagged.parent === main);
check('unnamed rig group untouched', rigMeshes.every(m => m.parent === rig));
check('instanced roof not split', roofInst.parent === main); check('dynamic instanced not split', moving.parent === main);
check('static instanced split', houses.parent === null && trees.parent === null, 'cells ' + stat.cells + ' lod ' + stat.lod);

// culling spheres must contain every transformed vertex of their instances (in both detail levels)
let outside = 0; scene.traverse(o => { if (!o.isInstancedMesh || !o.frustumCulled) return; const sp = o.geometry.boundingSphere, p = o.geometry.attributes.position, m = new T.Matrix4(), v = new T.Vector3(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(m); if (v.distanceTo(sp.center) > sp.radius + 1e-3) outside++; } } });
check('culling spheres enclose all vertices', outside === 0, 'outside=' + outside);

// occlusion: fast structure + remaining raycast objects must give the same nearest hit
const rest = []; scene.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && !o.userData.occFast && o !== moving) rest.push(o); });
let bad = 0, hitN = 0; rays.forEach(([o, d], i) => { rc.set(o, d); rc.far = 2000; const a = rc.intersectObjects(rest, false).map(h => h.distance).concat(MERGE.occHits(rc.ray, rc.far).map(h => h.distance)); const mine = a.length ? Math.min(...a) : null; if (refHits[i] != null) hitN++; if ((mine == null) !== (refHits[i] == null) || (mine != null && Math.abs(mine - refHits[i]) > .01)) bad++; });
check('occlusion matches three raycaster', bad === 0, 'mismatches=' + bad + ' of ' + rays.length + ' (with hit ' + hitN + ')');

// hidden group must stop occluding for visibility-aware callers
const chainVis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
period.visible = false; main.visible = false;
check('fast occluders report hidden when their group is hidden', rays.every(([o, d]) => { rc.set(o, d); return MERGE.occHits(rc.ray, 2000).every(h => !chainVis(h.object)); }));
period.visible = true; main.visible = true;

// level of detail toggling
const lodPairs = () => { let hi = 0, lo = 0; scene.traverse(o => { if (o.isInstancedMesh && o.visible && o.geometry.attributes.position && o.material === mats[0] && o.geometry.index) { const n = o.geometry.attributes.position.count; if (n === treeGeo.attributes.position.count) hi++; else if (n !== 24) lo++; } }); return [hi, lo]; };
if (stat.lod) { MERGE.lodUpdate({ position: new T.Vector3(1e5, 0, 0) }); const far = lodPairs(); MERGE.lodUpdate({ position: new T.Vector3(0, 0, 0) }); const near = lodPairs(); check('LOD: far shows only low detail', far[0] === 0 && far[1] === stat.lod, JSON.stringify(far)); check('LOD: near cells return to full detail', near[0] > 0 && near[0] + near[1] === stat.lod, JSON.stringify(near)); }
console.log(fails ? 'FAILED ' + fails : 'ALL PASSED');
process.exit(fails ? 1 : 0);
