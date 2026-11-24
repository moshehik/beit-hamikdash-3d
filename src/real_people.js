/* ---------- אנשים "אמיתיים" (22.11.2026) – תמונות אנשים צילומיות מ-Gemini (אורקל) במקום הדמויות הסגנוניות בקהל ----------
 איך זה עובד: ההמון (crowd.js) נבנה ממופעים (InstancedMesh: robe+head) לכל אוכלוסייה (man/woman/kohen/levi/sage/sit). כשהמתג "אנשים אמיתיים" דולק,
 לכל בריכה מתווסף InstancedMesh של מרובעים מוטי־מצלמה (בילבורד גלילי, ציר Y) שחולק את אותה instanceMatrix – כלומר אותו מיקום/כיוון/קנה מידה של כל דמות, בלי לגעת
 בלוגיקת התנועה. הצללן בוחר לכל דמות תא מתוך אטלס (קדמי/אחורי לפי הכיוון שבו הדמות פונה ביחס למצלמה), היפוך שמאל־ימין ושונות צבע קלה כדי שלא ייראו שכפולים.
 הנתונים (אטלסי WebP, base64 גולמי – בלי data: בגלל נטפרי) נטענים עצל רק בלחיצה על המתג: window.REAL_PEOPLE (מוטמע בבנייה עם REAL=1) או fetch של window.REAL_PEOPLE_URL (באתר החי).
 כל כשל (רשת/פענוח/מסנן) => חוזרים בשקט לדמויות הסגנוניות. ברירת מחדל: דלוק (22.11, ביקשה משה; הכיבוי נזכר ב-localStorage realPplOff2, ר' ui()). כלי הפקה: tools/gen-people.mjs → tools/pack-people.py → assets/people/people.json. תיעוד: docs/real-people.md */
let REALP_FREEZE=null;
const REALP=(()=>{
 const T=THREE,$=id=>document.getElementById(id);
 const LIST=[];let on=false,data=null,loading=false,failed=false,texs={},loop=0,chip=null;
 const B64=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a};
 function say(t,ms){if(!chip){chip=document.createElement('div');chip.style.cssText='position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:60;background:rgba(0,0,0,.78);color:#fff;border-radius:12px;padding:7px 14px;font:14px system-ui,sans-serif;direction:rtl;transition:opacity .3s;pointer-events:none';document.body.appendChild(chip)}
  chip.textContent=t;chip.style.opacity=1;clearTimeout(say.t);if(ms)say.t=setTimeout(()=>{chip.style.opacity=0},ms)}
 /* ---- טעינה ---- */
 function decode(d){   // d = {cellH, kinds:{kind:{view:{w,h,cells,b64}}}} -> טקסטורות
  const jobs=[];
  for(const k in d.kinds)for(const v in d.kinds[k]){const e=d.kinds[k][v];
   jobs.push(new Promise((ok,no)=>{const url=URL.createObjectURL(new Blob([B64(e.b64)],{type:'image/webp'})),im=new Image();
    im.onload=()=>{if(im.naturalWidth<8)return no(new Error('blocked image '+k+v));const t=new T.Texture(im);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;(texs[k]=texs[k]||{})[v]=t;URL.revokeObjectURL(url);ok()};
    im.onerror=()=>no(new Error('decode '+k+v));im.src=url}))}
  return Promise.all(jobs)}
 function load(){
  if(data)return Promise.resolve();if(loading)return loading;
  loading=Promise.resolve().then(()=>{
   if(window.REAL_PEOPLE)return window.REAL_PEOPLE;
   if(window.REAL_PEOPLE_URL)return fetch(window.REAL_PEOPLE_URL,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error('http '+r.status);
    if(!window.REAL_PEOPLE_GZ)return r.json();   /* אתר חי: בייטים אטומים (gzip, octet-stream) – מסנני נטפרי/אתרוג לא נוגעים בהם */
    if(typeof DecompressionStream=='undefined')throw new Error('no DecompressionStream');
    return r.arrayBuffer().then(b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()).then(t=>JSON.parse(t))});
   throw new Error('no data source')}).then(d=>decode(d).then(()=>{data=d})).catch(e=>{failed=true;console.warn('REALP load failed',e&&e.message);loading=false;throw e});
  return loading}
 /* ---- חומר ---- */
 const VS=`attribute vec2 corner;
  #ifdef SINGLE
  uniform vec4 aF,aB,aS,aV;uniform vec2 aM;   // דמות בודדת (Group): התא והגוון כ-uniform; המטריצה = modelMatrix (כולל הטיית הגוף בכריעה/השתחוויה)
  #else
  attribute vec4 aF;attribute vec4 aB;attribute vec4 aS;attribute vec4 aV;attribute vec2 aM;   // aF/aB/aS: מלבן התא באטלס (קדמי/אחורי/פרופיל); aV: x=היפוך(±1) yzw=גוון
  #endif
  uniform vec2 sF,sB,sS;uniform float uH,uCellH,uSide,uScale;uniform vec3 uAn;varying vec3 vTint;varying float vBk;varying vec2 vM;varying vec2 vT;varying vec4 vRect;varying float vMir;varying float vAsp;varying float vA;
  #include <fog_pars_vertex>
  void main(){
   #ifdef SINGLE
   mat4 M=modelMatrix;vec3 upv=normalize(M[1].xyz);float sy=uScale;
   #else
   mat4 M=instanceMatrix;vec3 upv=vec3(0.,1.,0.);float sy=length(M[1].xyz);
   #endif
   vec3 c=M[3].xyz;
   if(sy<1e-4){gl_Position=vec4(2.,2.,2.,1.);vT=vec2(0.);vTint=vec3(1.);vBk=0.;vM=vec2(0.);vRect=vec4(0.);vMir=0.;vAsp=1.;vA=.5;return;}
   vec2 f=normalize(M[2].xz+vec2(1e-6));vec2 v=normalize(cameraPosition.xz-c.xz+vec2(1e-5));
   vec3 right=vec3(v.y,0.,-v.x);float d=dot(f,v),sd=dot(f,right.xz);   // d>0: הדמות פונה למצלמה; sd>0: פונה לימין המסך
   float bk=d<-.5?1.:0.;if(uSide>.5&&abs(d)<=.5)bk=2.;else if(d<0.)bk=1.;   // 0 קדמי, 1 אחורי, 2 פרופיל (פונה ימינה בתמונה)
   vec4 r=bk>1.5?aS:(bk>.5?aB:aF);vec2 sz=bk>1.5?sS:(bk>.5?sB:sF);
   float h=uH*sy*(r.w/uCellH),w=h*(r.z/r.w);
   float raw=bk>1.5?uAn.z:(bk>.5?uAn.y:uAn.x),an=raw;float mir=bk>1.5?(sd>0.?0.:1.):(aV.x>0.?0.:1.);if(mir>.5)an=1.-an;
   float wk=aM.y,ph=aM.x;   // aM: x=שלב הצעד (מצטבר לפי המרחק, 2π לזוג צעדים), y=הולך (0..1)
   float pad=(bk>1.5?.3:.09)*wk,pb=.05*wk;   // ריפוד המרובע כשהולכים – הרגליים/שולי הגלימה זזים אל מחוץ לתא
   vec2 vt=vec2(mix(-pad,1.+pad,corner.x),mix(-pb,1.,corner.y));
   float sgn=mir>.5?-1.:1.;   // כיוון ההליכה על המסך (פרופיל)
   float lat=(bk>1.5?sgn*(.04+.012*cos(2.*ph)):sin(ph)*.03)*h*vt.y*wk;   // פרופיל: גוף נוטה קדימה; קדמי/אחורי: משקל הגוף עובר מרגל לרגל (הראש מתנדנד לצדדים)
   vec3 pos=c+right*((vt.x-an)*w+lat)+upv*(vt.y*h)+vec3(0.,abs(sin(ph))*.032*h*wk,0.);   // קפיצת מרכז הכובד: הכי גבוה כשהרגליים נפגשות
   vT=vt;vTint=aV.yzw;vBk=bk;vM=aM;vMir=mir;vAsp=r.z/r.w;vA=raw;vRect=vec4(r.x/sz.x,1.-(r.y+r.w)/sz.y,(r.x+r.z)/sz.x,1.-r.y/sz.y);
   vec4 mvPosition=viewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`;
 const FS=`uniform sampler2D tF,tB,tS;uniform vec3 uLight;varying vec3 vTint;varying float vBk;varying vec2 vM;varying vec2 vT;varying vec4 vRect;varying float vMir;varying float vAsp;varying float vA;
  #include <common>
  #include <fog_pars_fragment>
  void main(){
   vec2 t=vec2(vMir>.5?1.-vT.x:vT.x,vT.y);   // קואורדינטות בתא (במרחב התמונה, 0..1; מחוץ לטווח = ריפוד)
   float wk=vM.y;
   if(wk>.01){float cs=abs(cos(vM.x)),sn=sin(vM.x),gz=pow(clamp((.5-t.y)/.5,0.,1.),2.4),zn=1.-smoothstep(0.,.4,t.y);   // gz: 0 במותניים .. 1 בקרקע; cs: פתיחת הצעד (מקסימום במגע, 0 כשהרגליים נפגשות)
    float dd=t.x-vA,sd=clamp(dd*3.5,-1.,1.);
    if(vBk>1.5){   // פרופיל: הרגליים (והשוליים) נפתחות ונסגרות סביב ציר הירך; הרווח בין הרגליים נמתח; הרגל המתנדנדת (שמאל/ימין לסירוגין) מורמת
     float sh=(.03-.36*(1.-cs))*gz*wk/vAsp;   // המקור = צעד רחב (מגע); כשהרגליים נפגשות (cs=0) הן נסגרות פנימהt.x=vA+sign(dd)*max(0.,abs(dd)-sh);
     t.y-=.07*max(0.,sn*sd)*wk*zn;}
    else{   // קדמי/אחורי: רגל מורמת וסמוכה – הרגל הקרובה למצלמה נמוכה והרחוקה גבוהה; שולי הבגד מתרחבים מעט בצעד
     t.x=vA+dd/(1.+.07*cs*gz*wk);
     t.y+=.085*sn*sd*wk*zn;}}
   if(t.x<0.||t.x>1.||t.y<0.||t.y>1.)discard;
   vec2 sz=vRect.zw-vRect.xy,uv=vRect.xy+t*sz;
   vec4 c=vBk>1.5?texture2D(tS,uv):(vBk>.5?texture2D(tB,uv):texture2D(tF,uv));if(c.a<.42)discard;
   vec3 rgb=pow(c.rgb,vec3(2.2))*vTint*uLight;gl_FragColor=vec4(rgb,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
   #include <fog_fragment>
  }`;
 const quad=(()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('corner',new T.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);return g})();
 const mats={};
 function material(kind){if(mats[kind])return mats[kind];const t=texs[kind],d=data.kinds[kind];
  const u=T.UniformsUtils.merge([T.UniformsLib.fog]);   // merge() CLONES texture uniforms (clone => version 0 => never uploaded), so the textures are assigned after it
  Object.assign(u,{tF:{value:t.front},tB:{value:(t.back||t.front)},tS:{value:(t.side||t.front)},uSide:{value:t.side?1:0},sS:{value:new T.Vector2((d.side||d.front).w,(d.side||d.front).h)},sF:{value:new T.Vector2(d.front.w,d.front.h)},sB:{value:new T.Vector2((d.back||d.front).w,(d.back||d.front).h)},uH:{value:1.8},uScale:{value:1},uAn:{value:new T.Vector3(.5,.5,.5)},uCellH:{value:d.front.cellH||data.cellH},uLight:{value:new T.Vector3(1,1,1)}});
  return mats[kind]=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,fog:true,side:T.DoubleSide})}
 const H0={kgg:3.45,kgw:3.4,kbasket:3.75,krake:3.4,kwave:3.45,ktrumpet:3.4};   // כהן גדול (תא אחד לכל כיוון, גובה מצנפת ≈ גובה הדגם התלת־ממדי)
 const heightOf=kind=>{if(H0[kind])return H0[kind];try{const g=CROWD.buildCrowdGeometry(kind);let m=0;[g.robe,g.head].forEach(x=>{x.computeBoundingBox();m=Math.max(m,x.boundingBox.max.y)});return m||1.8}catch(e){return 1.8}};
 let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 function build(P){
  if(P.real||!data||!data.kinds[P.kind]||!texs[P.kind])return;
  const d=data.kinds[P.kind],F=d.front,K=d.back||d.front,SD=d.side||d.front,cap=P.cap;
  const aF=new Float32Array(cap*4),aB=new Float32Array(cap*4),aS=new Float32Array(cap*4),aV=new Float32Array(cap*4);seed=cap*31+P.kind.length*7;
  for(let i=0;i<cap;i++){const f=F.cells[(rnd()*F.cells.length)|0],b=K.cells[(rnd()*K.cells.length)|0];
   const sd=SD.cells[(rnd()*SD.cells.length)|0];aF.set(f.slice(0,4),i*4);aB.set(b.slice(0,4),i*4);aS.set(sd.slice(0,4),i*4);const s=.9+rnd()*.2;aV.set([rnd()<.5?1:-1,s*(.96+rnd()*.08),s*(.96+rnd()*.08),s*(.96+rnd()*.08)],i*4)}
  const g=quad.clone();g.setAttribute('aF',new T.InstancedBufferAttribute(aF,4));g.setAttribute('aB',new T.InstancedBufferAttribute(aB,4));g.setAttribute('aS',new T.InstancedBufferAttribute(aS,4));g.setAttribute('aV',new T.InstancedBufferAttribute(aV,4));const aM=new T.InstancedBufferAttribute(new Float32Array(cap*2),2);aM.setUsage(T.DynamicDrawUsage);g.setAttribute('aM',aM);P.rpM=aM;P.rpPrev=new Float32Array(cap*3);
  const mat=material(P.kind);mat.uniforms.uH.value=heightOf(P.kind)*1.03;
  const m=new T.InstancedMesh(g,mat,cap);m.instanceMatrix=P.robe.instanceMatrix;m.frustumCulled=false;m.castShadow=false;m.count=P.robe.count;
  (P.robe.parent||scene).add(m);P.real=m}

 /* ---- דמויות בודדות (Group של כהן/כהן גדול – עובדי עזרה ושחקני סדרי העבודה): בילבורד ילד של ה-Group; גוף הדגם התלת־ממדי מוסתר (נשאר ל-raycast/בחירה), אביזרים שסומנו userData.keep וילדים שנוספו אחרי skin() נשארים.
    skin(g,kind,{seed}) – kind = kohen | kgg (כהן גדול בבגדי זהב) | kgw (כהן גדול ביום הכיפורים, לבן). כשאין נתונים/כבוי/כשל – הדמות התלת־ממדית הרגילה. ---- */
 const OBJS=[],qs=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('corner',new T.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);return g})();
 const _v=new T.Vector3();
 function matSingle(kind){const t=texs[kind],d=data.kinds[kind],base=material(kind),u=T.UniformsUtils.merge([T.UniformsLib.fog]);
  Object.assign(u,{tF:{value:t.front},tB:{value:(t.back||t.front)},tS:{value:(t.side||t.front)},uSide:{value:t.side?1:0},sS:{value:base.uniforms.sS.value},sF:{value:base.uniforms.sF.value},sB:{value:base.uniforms.sB.value},uH:{value:heightOf(kind)*(H0[kind]?1:1.03)},uScale:{value:1},uAn:{value:new T.Vector3(.5,.5,.5)},uCellH:{value:d.front.cellH||data.cellH},uLight:{value:base.uniforms.uLight.value},
   aF:{value:new T.Vector4()},aB:{value:new T.Vector4()},aS:{value:new T.Vector4()},aV:{value:new T.Vector4(1,1,1,1)},aM:{value:new T.Vector2()}});
  return new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,fog:true,side:T.DoubleSide,defines:{SINGLE:1}})}
 function buildObj(S){if(S.mesh||!data||!data.kinds[S.kind]||!texs[S.kind])return;
  const d=data.kinds[S.kind],F=d.front,K=d.back||d.front,SD=d.side||d.front,m=matSingle(S.kind),u=m.uniforms,i=S.seed;
  u.aF.value.fromArray(F.cells[i%F.cells.length]);u.aB.value.fromArray(K.cells[i%K.cells.length]);u.aS.value.fromArray(SD.cells[i%SD.cells.length]);u.uAn.value.set(F.cells[i%F.cells.length][5]||.5,K.cells[i%K.cells.length][5]||.5,SD.cells[i%SD.cells.length][5]||.5);
  const mesh=new T.Mesh(qs,m);mesh.frustumCulled=false;mesh.castShadow=false;mesh.userData.realp=1;S.g.add(mesh);
  const bx=new T.Box3(),c0=new T.Vector3(),sz=new T.Vector3(),hp=new T.Vector3();
  mesh.raycast=(rc,out)=>{S.g.getWorldPosition(c0);const h=u.uH.value*(S.o.hit||1);sz.set(h*.16,h*.5,h*.16);c0.y+=h*.5;bx.min.copy(c0).sub(sz);bx.max.copy(c0).add(sz);if(rc.ray.intersectBox(bx,hp))out.push({distance:rc.ray.origin.distanceTo(hp),point:hp.clone(),object:mesh})};   // הגוף התלת־ממדי מוסתר ולכן NPCS (npcs.js) לא היה מוצא אותו בלחיצה: תיבת פגיעה סביב התמונה
  S.mesh=mesh;S.u=u;S.pv=new T.Vector3();S.pvOk=0;if(S.o.h)u.uH.value=S.o.h}
 function showObj(S,v){if(v){buildObj(S);if(!S.mesh)return}if(!S.mesh)return;S.mesh.visible=v;S.body.forEach(b=>{b.visible=!v})}
 function objVis(g){for(let o=g;o;o=o.parent)if(o.visible===false)return false;return true}
 function skin(g,kind,o){const S={g,kind,o:o||{},seed:((o&&o.seed)|0)||(OBJS.length*5+2),body:[],mesh:null};g.traverse(m=>{if(m.isMesh&&!(m.userData.keep&&!S.o.all)&&!m.userData.realp)S.body.push(m)});OBJS.push(S);if(on&&data)showObj(S,true);return S}
 function unskin(S){const i=OBJS.indexOf(S);if(i>=0)OBJS.splice(i,1);if(S.mesh){S.g.remove(S.mesh);S.mesh=null}S.body.forEach(b=>{b.visible=true})}
 function tickObj(dt){for(const S of OBJS){const m=S.mesh;if(!m||!m.visible||!objVis(S.g))continue;S.g.getWorldPosition(_v);const am=S.u.aM.value;
   if(!S.pvOk){S.pv.copy(_v);S.pvOk=1;continue}
   let d=Math.hypot(_v.x-S.pv.x,_v.z-S.pv.z);S.pv.copy(_v);if(d>8*dt)d=0;am.y+=((d/dt>.25?1:0)-am.y)*Math.min(1,dt*6);am.x+=d*4.19}}
 function light(){let r=1,g=1,b=1;try{const hi=hemi.intensity,hc=hemi.color,si=sun.intensity,sc=sun.color;r=hc.r*hi*.9+sc.r*si*.42;g=hc.g*hi*.9+sc.g*si*.42;b=hc.b*hi*.9+sc.b*si*.42}catch(e){}
  const k=1.55;for(const kind in mats)mats[kind].uniforms.uLight.value.set(Math.max(.27,r*k),Math.max(.27,g*k),Math.max(.29,b*k))}
 function apply(){for(const S of OBJS)showObj(S,on);for(const P of LIST){if(on){build(P);if(P.real){P.real.visible=true;P.robe.visible=P.head.visible=false}}else{if(P.real)P.real.visible=false;P.robe.visible=P.head.visible=true}}}
 let last=0;
 function walkAnim(P,dt){const a=P.real.instanceMatrix.array,n=P.real.count,pv=P.rpPrev,am=P.rpM.array,k=Math.min(1,dt*6);   // מהירות כל דמות מתוך השינוי במיקום (instanceMatrix משותף עם ההמון) -> שלב צעד + 'הולך'
  for(let i=0;i<n;i++){const o=i*16,e=a[o+4]*a[o+4]+a[o+5]*a[o+5]+a[o+6]*a[o+6];if(e<1e-8){am[i*2+1]=0;pv[i*3+2]=0;continue}
   const x=a[o+12],z=a[o+14],q=i*3;if(!pv[q+2]){pv[q]=x;pv[q+1]=z;pv[q+2]=1;continue}
   let d=Math.hypot(x-pv[q],z-pv[q+1]);pv[q]=x;pv[q+1]=z;if(d>8*dt)d=0;   // קפיצה (התחדשות) – לא צעד
   am[i*2+1]+=((d/dt>.25?1:0)-am[i*2+1])*k;am[i*2]+=d*4.19}   // 2π / אורך צעד זוגי 1.5 מ'
  if(REALP_FREEZE!=null){for(let i=0;i<n;i++){am[i*2]=REALP_FREEZE+i*.7;am[i*2+1]=1}}   // בדיקות: שלב הליכה קפוא (REALP.freeze(שלב))
  P.rpM.needsUpdate=true}
 function tick(){if(!on){loop=0;return}loop=requestAnimationFrame(tick);const now=performance.now(),dt=Math.min(.1,Math.max(.001,(now-last)/1000));last=now;for(const P of LIST){if(P.real&&P.real.visible){P.real.count=P.robe.count;walkAnim(P,dt)}}tickObj(dt);light()}
 /* ---- ממשק ---- */
 function set(v){
  if(v){say('טוען אנשים אמיתיים…');
   return load().then(()=>{on=true;apply();say('אנשים אמיתיים',1500);if(!loop)loop=requestAnimationFrame(tick);return true}).catch(()=>{on=false;const cb=$('realPpl');if(cb)cb.checked=false;say('לא הצלחתי לטעון את תמונות האנשים – נשארים הדמויות הרגילות',4000);return false})}
  else{on=false;apply();say('דמויות רגילות',1200);return Promise.resolve(false)}}
 /* 24.11: (1) הפעלה אוטומטית לא תלויה יותר בשורה שבפאנל הישן (בממשק הילדים הפאנל מוסתר – אי אפשר היה לראות/לשנות את המתג); (2) מפתח הכיבוי הישן realPplOff הוא שריד מלפני שהברירה הפכה ל"דלוק" ואין דרך
    לבטל אותו מהממשק – מתעלמים ממנו; מפתח חדש realPplOff2 נכתב רק מהמתג או מ-?realpeople=0 (חזרה: ?realpeople=1); (3) כשל טעינה (רשת/נטפרי) – ניסיון חוזר אחד אחרי 8 שניות, ורק אז נשארים עם הדמויות הרגילות (גם הכהנים). */
 let uiDone=0;
 function ui(){if(uiDone||!(window.REAL_PEOPLE||window.REAL_PEOPLE_URL)||(typeof LITE!='undefined'&&LITE))return;uiDone=1;
  let off=0;try{const m=/[?&]realpeople=([01])/.exec(location.search);if(m)localStorage.setItem('realPplOff2',m[1]=='1'?'0':'1');off=localStorage.getItem('realPplOff2')=='1'}catch(e){}
  let cb=$('realPpl');const row=$('dayType')&&$('dayType').closest('.row');
  if(row&&!cb){const d=document.createElement('div');d.className='row';d.innerHTML='<label style="cursor:pointer"><input type="checkbox" id="realPpl"> אנשים "אמיתיים" (תמונות)</label><div style="font-size:11px;color:var(--mut)">תמונות אנשים צילומיות מ-AI במקום הדמויות המצוירות</div>';row.after(d);cb=$('realPpl');
   cb.onchange=e=>{cb.dataset.touched=1;set(e.target.checked);try{localStorage.setItem('realPplOff2',e.target.checked?'0':'1')}catch(x){}}}
  if(off)return;if(cb)cb.checked=true;
  const go=()=>setTimeout(()=>{if(on||(cb&&!cb.checked&&cb.dataset.touched))return;set(true).then(ok=>{if(!ok)setTimeout(()=>{if(!on){failed=false;if(cb)cb.checked=true;set(true)}},8000)})},2500);
  if(document.readyState=='complete')go();else addEventListener('load',go)}   /* 22.11: דלוק כברירת מחדל (ביקשה משה) */
 if(document.readyState!='loading')setTimeout(ui,0);else addEventListener('DOMContentLoaded',()=>setTimeout(ui,0));
 return{freeze(v){REALP_FREEZE=v},attach(P,kind){P.kind=kind;LIST.push(P);if(on&&data){build(P);if(P.real){P.real.visible=true;P.robe.visible=P.head.visible=false}}},set,get on(){return on},get ready(){return !!data},get failed(){return failed},list:LIST,objs:OBJS,skin,unskin,load,ui}
})();
