/* ===== מיזוג גופים קבועים לגופים גדולים (ביצועים, 24.11.2026) =====
   הדגם נבנה מאלפי תיבות/גלילים נפרדים (כל אחד = פקודת ציור אחת). אחרי שכל המודולים נבנו, וממש לפני שמתחילים לצייר,
   ממזגים בתוך כל קבוצה את הגופים הקבועים שחולקים אותו חומר, אותם דגלי צל ואותו אזור (משבצות של CELL אמות, כדי ש-culling של
   מה שמחוץ למסך ימשיך לעבוד). המראה זהה: אותם קודקודים אחרי הטמעת המטריצה, אותם חומרים.
   לא ממזגים: גגות (ROOFS, מתחלפים בכפתור), גופים שקופים, גופים עם חומר-מערך, גופים עם נתוני userData/ילדים/onBeforeRender,
   וגופים שנמצאים במאגר MERGE.keep (נרשמים ע"י מודולים שמזיזים גוף בודד בזמן ריצה).
   כיבוי לבדיקה: ?nomerge=1 */
const MERGE=(()=>{
 const CELL=70,MAXV=60000,keep=new Set(),stat={meshes:0,merged:0,groups:0,occ:0,split:0,cells:0,lod:0};
 /* מאגר מסתירים מהיר (תיבות קירות שמוזגו): פגיעת קרן בתיבה מכוונת (slab) במקום Raycaster על אלפי גופים. מחליף את "occ" בתוויות, בדמויות-הסיפור ובצ'אט.
    objects שנמצאים בו נשארים 'ישויות' להסתרה גם אחרי שהמיזוג הסיר את הגוף המקורי; owner = הקבוצה האם (לבדיקת visible). */
 const OCCB=[];let _c=null;
 function pushOcc(W,P,owner){const e=W.elements,r=.5*Math.hypot(P.width*Math.hypot(e[0],e[1],e[2]),P.height*Math.hypot(e[4],e[5],e[6]),P.depth*Math.hypot(e[8],e[9],e[10]));_c=_c||new T.Vector3();_c.setFromMatrixPosition(W);OCCB.push({e:W.clone().invert().elements,hx:P.width/2,hy:P.height/2,hz:P.depth/2,owner,cx:_c.x,cy:_c.y,cz:_c.z,r,r2:r*r})}
 function occHits(ray,far){const o=ray.origin,d=ray.direction,ox=o.x,oy=o.y,oz=o.z,dx=d.x,dy=d.y,dz=d.z,out=[];
  for(let i=0;i<OCCB.length;i++){const b=OCCB[i],e=b.e;{const wx=b.cx-ox,wy=b.cy-oy,wz=b.cz-oz,tc=wx*dx+wy*dy+wz*dz;if(tc<-b.r||tc>far+b.r)continue;if(wx*wx+wy*wy+wz*wz-tc*tc>b.r2)continue}
   const px=e[0]*ox+e[4]*oy+e[8]*oz+e[12],py=e[1]*ox+e[5]*oy+e[9]*oz+e[13],pz=e[2]*ox+e[6]*oy+e[10]*oz+e[14];
   const qx=e[0]*dx+e[4]*dy+e[8]*dz,qy=e[1]*dx+e[5]*dy+e[9]*dz,qz=e[2]*dx+e[6]*dy+e[10]*dz;
   let t0=0,t1=far,ok=true;
   for(let k=0;k<3&&ok;k++){const p=k==0?px:k==1?py:pz,q=k==0?qx:k==1?qy:qz,h=k==0?b.hx:k==1?b.hy:b.hz;
    if(q>-1e-12&&q<1e-12){if(p<-h||p>h)ok=false}
    else{let a=(-h-p)/q,c=(h-p)/q;if(a>c){const t=a;a=c;c=t}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)ok=false}}
   if(ok&&t0>0)out.push({distance:t0,object:b.owner})}
  return out}
 const sigOf=g=>{const n=[];for(const k in g.attributes){const a=g.attributes[k];n.push(k+a.itemSize+(a.normalized?'n':''))}return n.sort().join(',')};
 function candidate(o){
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible||keep.has(o))return false;
  const g=o.geometry,m=o.material;if(!g||!g.isBufferGeometry||!g.attributes.position||Array.isArray(m)||!m||m.transparent||m.wireframe)return false;
  if(g.morphAttributes&&Object.keys(g.morphAttributes).length)return false;
  if(g.drawRange.start!==0||g.drawRange.count!==Infinity)return false;
  for(const k in g.attributes){const a=g.attributes[k];if(a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array))return false}
  if(o.onBeforeRender&&o.onBeforeRender!==T.Object3D.prototype.onBeforeRender||o.renderOrder||o.customDepthMaterial||o.customDistanceMaterial||o.frustumCulled===false)return false;
  if(o.userData){for(const k in o.userData)if(k!='ns')return false}
  return true}
 function mergeGroup(G,named){
  const buckets=new Map(),take=[];G.updateWorldMatrix(true,false);
  G.children.forEach(o=>{if(candidate(o))take.push(o)});
  const mat=new T.Matrix4();
  for(const o of take){
   const g=o.geometry;if(!g.attributes.normal)g.computeVertexNormals();
   if(!g.boundingSphere)g.computeBoundingSphere();
   o.updateMatrix();const sc=g.boundingSphere.center.clone().applyMatrix4(o.matrix);
   const r=g.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);
   const cell=r>CELL?'big':Math.floor(sc.x/CELL)+','+Math.floor(sc.z/CELL);
   const isBox=g.type=='BoxGeometry';
   const key=o.material.uuid+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+(isBox?'B':'')+'|'+cell+'|'+sigOf(g)+'|'+(g.index?'i':'n');
   let b=buckets.get(key);if(!b){b={mat:o.material,cast:o.castShadow,recv:o.receiveShadow,box:isBox,items:[],nv:0};buckets.set(key,b)}
   b.items.push(o);
  }
  const removed=new Set();
  for(const b of buckets.values()){
   if(b.items.length<2)continue;
   let part=[],nv=0;
   const flush=()=>{if(part.length<2){part=[];nv=0;return}
    const names=Object.keys(part[0].geometry.attributes),out={};let tot=0,ti=0;
    for(const o of part){const g=o.geometry;tot+=g.attributes.position.count;ti+=g.index?g.index.count:g.attributes.position.count}
    for(const k of names){const a=part[0].geometry.attributes[k];out[k]=new Float32Array(tot*a.itemSize)}
    const idx=tot>65535?new Uint32Array(ti):new Uint16Array(ti);let vo=0,io=0;
    const v=new T.Vector3(),nm=new T.Matrix3();
    for(const o of part){
     const g=o.geometry,pos=g.attributes.position,n=pos.count;mat.copy(o.matrix);nm.getNormalMatrix(mat);const flip=mat.determinant()<0;
     for(const k of names){const a=g.attributes[k],dst=out[k],is=a.itemSize;
      if(k=='position'){for(let i=0;i<n;i++){v.fromBufferAttribute(a,i).applyMatrix4(mat);dst[(vo+i)*3]=v.x;dst[(vo+i)*3+1]=v.y;dst[(vo+i)*3+2]=v.z}}
      else if(k=='normal'){for(let i=0;i<n;i++){v.fromBufferAttribute(a,i).applyMatrix3(nm).normalize();dst[(vo+i)*3]=v.x;dst[(vo+i)*3+1]=v.y;dst[(vo+i)*3+2]=v.z}}
      else dst.set(a.array.subarray(0,n*is),vo*is)}
     const ic=g.index?g.index.count:n;
     for(let i=0;i<ic;i+=3){const a0=g.index?g.index.getX(i):i,a1=g.index?g.index.getX(i+1):i+1,a2=g.index?g.index.getX(i+2):i+2;
      idx[io++]=vo+a0;idx[io++]=vo+(flip?a2:a1);idx[io++]=vo+(flip?a1:a2)}
     if(o.geometry.type=='BoxGeometry'){const P=o.geometry.parameters,W=new T.Matrix4().multiplyMatrices(G.matrixWorld,o.matrix);if(Math.abs(W.determinant())>1e-9){pushOcc(W,P,G);stat.occ++}}
     vo+=n;removed.add(o)}
    const G2=new T.BufferGeometry();for(const k of names){const a=part[0].geometry.attributes[k];G2.setAttribute(k,new T.BufferAttribute(out[k],a.itemSize,a.normalized))}
    G2.setIndex(new T.BufferAttribute(idx,1));G2.computeBoundingSphere();G2.computeBoundingBox();
    const me=new T.Mesh(G2,b.mat);me.castShadow=b.cast;me.receiveShadow=b.recv;me.userData.merged=true;
    me.matrixAutoUpdate=false;me.matrixWorldNeedsUpdate=true;G.add(me);stat.merged++;part=[];nv=0};
   for(const o of b.items){const n=o.geometry.attributes.position.count;if(nv+n>MAXV)flush();part.push(o);nv+=n}
   flush()}
  if(removed.size){stat.meshes+=removed.size;G.children=G.children.filter(c=>!removed.has(c))}
  removed.forEach(o=>{o.parent=null});
  stat.groups++;
  for(const c of G.children.slice())if(named.has(c))mergeGroup(c,named)}   // רק קבוצות מבנה בעלות שם (GRP); קבוצות של דמויות, בעלי חיים ומנגנונים לא ממוזגות: הקוד שומר הפניות לאיבריהן
 function regInst(G){   // מופעי תיבה (בתים, חומות העיר): מועברים למאגר המסתירים המהיר; קטנים (אנשים, פרטים) נשארים בחוץ
  G.traverse(o=>{if(!o.isInstancedMesh||!o.userData.st||!o.geometry||o.geometry.type!='BoxGeometry'||o.userData.occFast)return;   // רק מופעים קבועים; מופעים זזים (אנשים, חמורים) נשארים ב-occ הרגיל
   const owner={parent:o.parent,get visible(){return o.visible}};   // לבדיקת visible גם אחרי שהגוף פוצל והוסר מהקבוצה
   o.updateWorldMatrix(true,false);const P=o.geometry.parameters,m=new T.Matrix4(),W=new T.Matrix4();let n=0;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);W.multiplyMatrices(o.matrixWorld,m);const sc=Math.max(P.width*Math.hypot(W.elements[0],W.elements[1],W.elements[2]),P.depth*Math.hypot(W.elements[8],W.elements[9],W.elements[10]),P.height*Math.hypot(W.elements[4],W.elements[5],W.elements[6]));
    if(sc<3||Math.abs(W.determinant())<1e-9)continue;pushOcc(W,P,owner);n++}
   o.userData.occFast=1;stat.occ+=n})}
 /* פיצול מופעים סטטיים (userData.st) למשבצות גדולות, כל אחת עם כדור תוחם אמיתי: מה שמחוץ למסך לא מצויר (בלי זה InstancedMesh תמיד מצויר כולו, גם מאחורי המצלמה) */
 const ICELL=320,IMIN=160,LOD_D=380,LODS=[];
 /* גרסה דלילה של גיאומטריה פרמטרית (כדור/גליל/חרוט) לשימוש במרחק: חצי מהמקטעים; ממורכזת כך שתתיישב בדיוק על המקורית */
 function lowGeo(geo){const P=geo.parameters,t=geo.type;let g=null;const h=n=>Math.max(5,(n*.5)|0);
  if(!P)return null;
  if(t=='SphereGeometry'&&P.widthSegments>=8)g=new T.SphereGeometry(P.radius,h(P.widthSegments),Math.max(3,(P.heightSegments*.5)|0),P.phiStart,P.phiLength,P.thetaStart,P.thetaLength);
  else if(t=='CylinderGeometry'&&P.radialSegments>=10)g=new T.CylinderGeometry(P.radiusTop,P.radiusBottom,P.height,h(P.radialSegments),P.heightSegments,P.openEnded,P.thetaStart,P.thetaLength);
  else if(t=='ConeGeometry'&&P.radialSegments>=10)g=new T.ConeGeometry(P.radius,P.height,h(P.radialSegments),P.heightSegments,P.openEnded,P.thetaStart,P.thetaLength);
  if(!g)return null;
  geo.computeBoundingBox();g.computeBoundingBox();const a=geo.boundingBox,b=g.boundingBox;
  g.translate((a.min.x+a.max.x-b.min.x-b.max.x)/2,(a.min.y+a.max.y-b.min.y-b.max.y)/2,(a.min.z+a.max.z-b.min.z-b.max.z)/2);return g}
 let _lc=null;
 function lodUpdate(cam){const p=cam.position;for(let i=0;i<LODS.length;i++){const L=LODS[i],dx=L.x-p.x,dy=L.y-p.y,dz=L.z-p.z,far=dx*dx+dy*dy+dz*dz>L.d2;if(far!==L.far){L.far=far;L.hi.visible=!far;L.lo.visible=far}}}
 function splitInst(G){
  for(const o of G.children.slice()){
   if(!o.isInstancedMesh||!o.visible||keep.has(o)||!o.userData.st||Array.isArray(o.material)||o.count<IMIN||!o.geometry.attributes.position)continue;
   const geo=o.geometry;if(!geo.boundingSphere)geo.computeBoundingSphere();const gr=geo.boundingSphere.radius,gc=geo.boundingSphere.center,m=new T.Matrix4(),ps=new T.Vector3(),cells=new Map(),lo=lowGeo(geo);
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);ps.setFromMatrixPosition(m);const k=Math.floor(ps.x/ICELL)+','+Math.floor(ps.z/ICELL);let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(i)}
   if(cells.size<2)continue;
   for(const idx of cells.values()){const n=idx.length,im=new T.InstancedMesh(geo,o.material,n);
    const sc=new Array(n),P=new Array(n);let cx=0,cy=0,cz=0;
    idx.forEach((src,j)=>{o.getMatrixAt(src,m);im.setMatrixAt(j,m);ps.setFromMatrixPosition(m);P[j]=ps.clone();
     const e=m.elements;sc[j]=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]));cx+=ps.x;cy+=ps.y;cz+=ps.z});
    cx/=n;cy/=n;cz/=n;let R=0;const gl=Math.hypot(gc.x,gc.y,gc.z);for(let j=0;j<n;j++)R=Math.max(R,Math.hypot(P[j].x-cx,P[j].y-cy,P[j].z-cz)+(gr+gl)*sc[j]);
    if(o.instanceColor){im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);const c=new T.Color();idx.forEach((src,j)=>{o.getColorAt(src,c);im.setColorAt(j,c)})}
    const g2=new T.BufferGeometry();g2.attributes=geo.attributes;g2.index=geo.index;g2.groups=geo.groups;g2.drawRange=geo.drawRange;g2.boundingSphere=new T.Sphere(new T.Vector3(cx,cy,cz),R);g2.boundingBox=geo.boundingBox;im.geometry=g2;
    im.position.copy(o.position);im.quaternion.copy(o.quaternion);im.scale.copy(o.scale);im.castShadow=o.castShadow;im.receiveShadow=o.receiveShadow;im.visible=o.visible;im.renderOrder=o.renderOrder;im.layers.mask=o.layers.mask;
    im.userData=Object.assign({},o.userData);im.frustumCulled=true;im.matrixAutoUpdate=false;im.updateMatrix();im.matrixAutoUpdate=false;
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;G.add(im);stat.cells++;
    if(lo){const im2=new T.InstancedMesh(lo,o.material,n);im2.instanceMatrix=im.instanceMatrix;if(im.instanceColor)im2.instanceColor=im.instanceColor;
     const g3=new T.BufferGeometry();g3.attributes=lo.attributes;g3.index=lo.index;g3.groups=lo.groups;g3.drawRange=lo.drawRange;g3.boundingSphere=g2.boundingSphere;g3.boundingBox=lo.boundingBox;im2.geometry=g3;
     im2.position.copy(im.position);im2.quaternion.copy(im.quaternion);im2.scale.copy(im.scale);im2.castShadow=im.castShadow;im2.receiveShadow=im.receiveShadow;im2.renderOrder=im.renderOrder;im2.layers.mask=im.layers.mask;im2.userData=Object.assign({},im.userData);
     im2.frustumCulled=true;im2.visible=false;im2.matrixAutoUpdate=false;im2.updateMatrix();im2.matrixAutoUpdate=false;G.add(im2);
     (_lc=_lc||new T.Vector3()).set(cx,cy,cz).applyMatrix4(im.matrix).applyMatrix4(G.matrixWorld);LODS.push({hi:im,lo:im2,x:_lc.x,y:_lc.y,z:_lc.z,d2:(LOD_D+R)*(LOD_D+R),far:false});stat.lod++}}
   G.remove(o);stat.split++}
  for(const c of G.children.slice())if(c.isGroup||c.type=='Object3D')splitInst(c)}
 function run(roots,named){const t0=performance.now();
  if(typeof ROOFS!='undefined')for(const r of ROOFS)keep.add(r);   // גגות: כפתור הגגות, מבטי החתך והמצלמה בסיורים מטפלים בהם אחד־אחד
  for(const G of roots)if(G){regInst(G);mergeGroup(G,named||new Set(roots));splitInst(G)}stat.ms=Math.round(performance.now()-t0);return stat}
 return{run,keep,stat,occHits,lodUpdate,get nocc(){return OCCB.length}}})();
