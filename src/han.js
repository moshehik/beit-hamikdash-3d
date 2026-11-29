/* ===== מנוע סיורי חנוכה: מצבי המקדש, סצנות נפרדות, מצלמה חיה, כרטיסים =====
   הקורא: services.js → HAN.hook(step) בתחילת כל שלב, HAN.hook(null) בסגירה; ui.js → HAN.tick() בכל פריים.
   כל סיור בקובץ אחד src/svc/chanukah-*.js, ובו רק קריאות HAN.tour / HAN.scene (בלי לגשת ל-T או ל-DOM בזמן הטעינה – רק בתוך build/update/run).
   מה שרואים בכל שלב נקבע מנתוני השלב ומהזמן שחלף בו בלבד (דילוג, חזרה והשהיה עובדים). ביציאה הדגם חוזר כפי שהיה.

   ── HAN.tour({id,name,src,steps:[שלב]}) ── השלב:
     n:'19' (מספר התחנה בתסריט)  title  text (הקריינות, מהתסריט, בלי שינוי)  src (מקור לתצוגה)  codes:['ח9','ב38','י10']
     card:['שורה',...]  tag:'🕎 תווית קצרה' (סמל ומילה)  dur:שניות (אורך השלב; 10–22)  count:{label:'יום',to:8,from:0}
     era:'T0'..'T8' (מצב המקדש, התקופה בבורר)  state:{...שינויים ל-HAN_DEFAULT}  hour:שעה (0–24)
     scene:'מפתח' (סצנה שנרשמה ב-HAN.scene; בלי scene רואים את הדגם עצמו)
     cam: צילום אחד {pos:[x,y,z],tgt:[x,y,z],to:{pos,tgt}} (תנועה מ-pos ל-to)  או {orbit:{at:[x,y,z],r,h,from,to}} (מעלות: 0=מדרום, 90=ממזרח)
          או מערך צילומים [{t:0,...},{t:7,...}] (חיתוך בזמן t). בסצנה נפרדת – קואורדינטות מקומיות של הסצנה; בלי scene או בסצנת temple – קואורדינטות הדגם.
     run(c) (לא חובה): אפקטים בדגם עצמו בכל פריים; c.set(obj,'visible'|'y'|...,value) משנה ומשוחזר אוטומטית.
     run(c)/update(c): גם c.once(key, fn) – fn רץ פעם אחת בכניסה לשלב ומחזיר פונקציית שחזור. כלים לדגם: JER (src/han_jer.js).
   ── HAN.scene(key, build(K) → update?(c) , {temple:true, ground:true}) ──
     build נקרא פעם אחת, בכניסה הראשונה. K = ערכת src/han_kit.js. בסצנה רגילה בונים סביב (0,0,0), ו-K.sky() חובה.
     {temple:true} – התוספות בתוך הדגם (דמויות וחפצים), בקואורדינטות הדגם, בלי sky.
     {temple:true,ground:true} – מי שנוצר בלי y (דמות, בהמה, צבא, אוהל, עץ, בית, אש...) עומד על פני הדגם (JER.floor) ועולה ויורד איתו בהליכה.
     update(c) בכל פריים: c.t שניות מתחילת השלב, c.p = 0..1, c.n מספר התחנה, c.enter (פריים ראשון של שלב), c.step, c.cam({pos,tgt}) לעקוף את המצלמה (מצלמה עוקבת). */
const HAN=(()=>{
 let on=false,cur=null,step=null,saved=null,card=null,root=null,lastCard='';
 const P={},SC={},BUILD={},TOURS={},STAGE_Y=3000;
 const DUR={build:11,filling:10,building:8,lighting:9,fixing:14,breaking:14};
 const clamp01=v=>v<0?0:v>1?1:v;
 let clock=0,last=0,entered=true,undo=[],undoF=[],done=new Set(),shotKey='',camOverride=null,snapCam=true;
 const prog=d=>clamp01(clock/d);
 /* ---------- רישום ---------- */
 function regScene(key,build,opt){BUILD[key]={build,opt:opt||{}}}
 function tour(def){TOURS[def.id]=def;
  SERVICES.push({id:def.id,name:def.name,cat:'חנוכה',hidden:false,   /* גלוי לכולם: החלטת משה, 29.11.2026 */src:def.src,actors:{},start:{},
   steps:def.steps.map(s=>{s.tour=def.id;return{title:s.title,text:s.text,src:s.src,era:s.era,han:s,cam:null,actions:[{wait:(s.dur||11)+(s.hop?3.8:0)}]}})})}
 /* ---------- עזרים לאביזרים בדגם ---------- */
 let _q=11;const rnd=()=>(_q=_q*16807%2147483647)/2147483647;
 const _m={};const mat=(c,o)=>{const k=c+JSON.stringify(o||{});return _m[k]||(_m[k]=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.85,metalness:0},o||{})))};
 const basic=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear()},o||{}));
 let _g=null;const geo=()=>_g||(_g={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,12,8),cyl:new T.CylinderGeometry(1,1,1,12),cone:new T.ConeGeometry(1,1,6)});
 const put=(g,gk,m,x,y,z,sx,sy,sz,ry)=>{const o=new T.Mesh(geo()[gk]||gk,m);o.position.set(x,y,z);o.scale.set(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz);if(ry)o.rotation.y=ry;g.add(o);return o};
 const bx=(g,m,cx,y0,cz,w,h,d,ry)=>put(g,'box',m,cx,y0+h/2,cz,w,h,d,ry);
 const group=(parent)=>{const g=new T.Group();(parent||root).add(g);return g};
 const instanced=(g,gk,m,list)=>{const im=new T.InstancedMesh(geo()[gk],m,list.length),o=new T.Object3D();list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.set(a[6]||0,a[7]||0,a[8]||0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;g.add(im);return im};

 /* ---------- אביזרים בתוך הדגם (לפי state) ---------- */
 const AX=()=>SVL.AX,AZ=()=>SVL.AZ;
 function buildCover(){const g=group(),c=mat(0x77726a,{roughness:1}),x=AX(),z=AZ();   // כיסוי אפור על ראש המזבח (בלי צלם ובלי בהמה)
  bx(g,c,x,YA+9.36,z,27.2,.22,27.2);[-1,1].forEach(s=>{bx(g,c,x,YA+6.6,z+s*14.12,28.4,2.85,.16);bx(g,c,x+s*14.12,YA+6.6,z,.16,2.85,28.4)});
  return g}
 /* מזבח נבנה: שכבות אבן וסיד זו על זו, ואחריהן הכבש; בסוף מוחלף במזבח המסויד של הדגם */
 function buildRising(){const g=group(),st=mat(0xbdb49e,{roughness:1}),lime=mat(0xe9e4d6,{roughness:1}),x=AX(),z=AZ(),layers=[];
  const layer=f=>{const l=group(g);f(l);layers.push(l)};
  layer(l=>bx(l,st,x,YA,z,31,1,31));
  for(let i=1;i<6;i++)layer(l=>{bx(l,i%2?st:lime,x,YA+i,z,30,.82,30);bx(l,lime,x,YA+i+.82,z,29.9,.18,29.9)});
  for(let i=0;i<3;i++)layer(l=>{bx(l,i%2?st:lime,x,YA+6+i,z,28,.82,28);bx(l,lime,x,YA+6+i+.82,z,27.9,.18,27.9)});
  layer(l=>[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>bx(l,lime,x+a*13.5,YA+9,z+b*13.5,1,.83,1)));
  const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(30.7,0);sh.lineTo(0,9);
  const ramp=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:16,bevelEnabled:false}),st);ramp.rotation.y=-Math.PI/2;ramp.position.set(x+8,YA,z+15);g.add(ramp);
  const side=[];for(let i=0;i<60;i++)side.push([x-24+rnd()*5,YA+.35,z-8+rnd()*20,.6+rnd()*.9,.5+rnd()*.4,.6+rnd()*.9,0,rnd()*3]);
  instanced(g,'box',st,side);put(g,'sph',lime,x-21,YA,z+16,3.2,1.5,3.2);put(g,'sph',lime,x-23,YA,z-14,2.4,1.1,2.4);
  g.userData={layers,ramp};return g}
 function setRising(g,p){const u=g.userData,n=Math.floor(p*(u.layers.length+2));u.layers.forEach((l,i)=>l.visible=i<n);const r=clamp01((p-.45)/.5);u.ramp.visible=r>0;u.ramp.scale.y=Math.max(.02,r)}
 /* עשבים בעזרה ובעזרת נשים, ומפולות אבנים ליד הלשכות */
 function buildRuin(){const g=group(),tufts=[];
  const inAltar=(x,z)=>x>AX()-18&&x<AX()+18&&z>AZ()-18&&z<AZ()+48;
  const scatter=(x0,x1,z0,z1,n)=>{for(let i=0,t=0;i<n&&t<n*4;t++){const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0);if(inAltar(x,z))continue;i++;const y=floorY(x,z);
    for(let k=0;k<3;k++){const h=.5+rnd()*1.2;tufts.push([x+(rnd()-.5)*.9,y+h*.45,z+(rnd()-.5)*.9,.12+rnd()*.12,h,.12+rnd()*.12,(rnd()-.5)*.6,rnd()*6,(rnd()-.5)*.6])}}};
  scatter(-62,0,-122,7,260);scatter(20,150,-120,5,200);
  instanced(g,'cone',mat(0x5f6b2e,{roughness:1}),tufts);
  const rub=[];[[-120,-107],[-150,-2],[-97,-2],[-129,-2],[30,-112],[138,-3],[-50,5],[4,-108]].forEach(([cx,cz])=>{for(let i=0;i<34;i++){const x=cx+(rnd()-.5)*10,z=cz+(rnd()-.5)*6,s=.4+rnd()*1.6;rub.push([x,floorY(x,z)+s*.3+(rnd()<.25?rnd()*1.2:0),z,s,s*.7,s*(.6+rnd()),rnd(),rnd()*6,rnd()])}});
  instanced(g,'box',mat(0xa89c85,{roughness:1}),rub);return g}
 /* אבנים גנוזות: תא נמוך בפינה המזרחית־צפונית של בית המוקד (מקומו בדגם משוער) */
 function buildStored(){const g=group(),w=mat(0xcdbf9f),s=mat(0xe4ddcc,{roughness:.6});
  bx(g,w,-61.2,YA,-136.9,6.6,3.2,.5);bx(g,w,-61.2,YA,-129.6,6.6,3.2,.5);bx(g,w,-64.4,YA,-135.4,.5,3.2,2.8);bx(g,w,-64.4,YA,-131,.5,3.2,2.8);
  const stones=[];for(let lv=0;lv<3;lv++)for(let i=0;i<5-lv;i++)for(let j=0;j<2;j++)stones.push(bx(g,s,-61.3+j*1.35,YA+lv*.82,-135.6+lv*.6+i*1.2,1.15,.8,1.02,(rnd()-.5)*.12));
  g.userData={stones};return g}
 /* מנורת שבעה שפודי ברזל מצופים בדיל, במקום מנורת הזהב; מעלות האבן של הדגם נשארות */
 function buildSpits(){const g=group(),L=SVL.L.menorah,tin=mat(0xaeb2b6,{metalness:.6,roughness:.42,emissive:new T.Color(0x1c1e20).convertSRGBToLinear()}),iron=mat(0x4a4c50,{metalness:.5,roughness:.6}),fm=basic(0xffa63a),spits=[],flames=[];
  g.position.set(L.x,YH,L.z);
  bx(g,iron,0,0,0,.7,.16,2.2);bx(g,iron,0,1.35,0,.1,.08,2.15);
  for(let i=0;i<7;i++){const z=(i-3)*.30556,s=group(g);put(s,'cyl',tin,0,1.56,z,.038,2.86,.038);put(s,'cone',tin,0,.12,z,.038,.16,.038).rotation.x=Math.PI;put(s,'sph',tin,0,3.03,z,.095,.04,.065);bx(s,tin,-.105,3.02,z,.06,.025,.03);spits.push(s);
   const f=put(g,'sph',fm,0,3.13,z,.045,.08,.045);f.visible=false;flames.push(f)}
  g.userData={spits,flames};return g}
 /* פך חתום */
 function buildFlask(){const g=group(),clay=mat(0xa8663a,{roughness:.55}),seal=mat(0x7a1f14,{roughness:.5}),cord=mat(0xe8dfc8);
  g.position.set(-110,YH,-52);bx(g,mat(0xd9cfb8),0,0,0,1,.45,1);
  const body=new T.Mesh(new T.LatheGeometry([[0,0],[.14,0],[.26,.1],[.28,.3],[.2,.46],[.09,.54],[.08,.66],[.12,.69]].map(p=>new T.Vector2(p[0],p[1])),16),clay);body.position.y=.45;g.add(body);
  put(g,'sph',seal,0,1.15,0,.13,.07,.13);const r=new T.Mesh(new T.TorusGeometry(.095,.018,6,14),cord);r.rotation.x=Math.PI/2;r.position.y=1.07;g.add(r);bx(g,seal,.11,.9,0,.04,.14,.09);
  return g}

 /* ---------- הסורג: הלוחות בפרצות (HANP.soreg, נבנה ב-app.js) ---------- */
 let _soreg='';
 function setSoreg(closed){   // closed = כמה פרצות סגורות (0..13)
  const R=HANP.soreg;if(!R||!R.inst.length||_soreg===closed)return;_soreg=closed;const zero=new T.Matrix4().makeScale(0,0,0);
  R.inst.forEach((im,j)=>{R.items.forEach((it,k)=>im.setMatrixAt(k,k<closed?it.m[j]:zero));im.instanceMatrix.needsUpdate=true});
  R.items.forEach((it,k)=>it.debris.visible=k>=closed);
  try{renderer.shadowMap.needsUpdate=true}catch(e){}}
 /* ---------- דלתות שרופות ---------- */
 let _burnt=null;
 const BURN_RE=/^(nicanor|nashim|azarah-|shushan|huldah-|tadi|moked)/;
 function setDoors(burnt){
  if(!!_burnt===burnt)return;
  if(burnt){_burnt=[];const char=mat(0x17110d,{roughness:1}),ember=mat(0x35241a,{roughness:1});
   DOORS.forEach((d,di)=>{if(!BURN_RE.test(d.name||''))return;const rec={d,open:d.open,parts:[]};
    d.leaves.forEach(l=>l.hg.children.forEach((m,i)=>{if(!m.isMesh)return;rec.parts.push({m,mat:m.material,sy:m.scale.y,y:m.position.y,v:m.visible});
      if(i==0){const k=.5+((di*37+rec.parts.length*11)%26)/100;m.material=char;m.scale.y=k;m.position.y=d.h*k/2}else{m.material=ember;if(m.position.y>d.h*.45)m.visible=false}}));
    d.open=[];doorSet(d,0);_burnt.push(rec)})}
  else{_burnt.forEach(r=>{r.parts.forEach(p=>{p.m.material=p.mat;p.m.scale.y=p.sy;p.m.position.y=p.y;p.m.visible=p.v});r.d.open=r.open});_burnt=null}
  try{renderer.shadowMap.needsUpdate=true}catch(e){}}

 /* ---------- סצנות ---------- */
 function getScene(key){if(SC[key])return SC[key];const def=BUILD[key];if(!def)throw new Error('סצנה לא רשומה: '+key);
  const g=group();if(!def.opt.temple)g.position.set(0,STAGE_Y,0);const K=HANKIT.make(g,def.opt.temple&&typeof JER!='undefined'?{floor:JER.floor,follow:!!def.opt.ground}:null);let u=null;try{u=def.build(K)}catch(e){console.error('HAN scene '+key,e)}
  return SC[key]={g,K,update:typeof u=='function'?u:null,temple:!!def.opt.temple}}

 /* ---------- כרטיס ---------- */
 function cardEl(){if(card)return card;const st=document.createElement('style');
  st.textContent='body.han #card{display:none!important}#hanCard{position:fixed;top:74px;left:10px;z-index:41;max-width:min(330px,78vw);background:rgba(40,28,10,.9);color:#f6e6bd;border:2px solid #e8c068;border-radius:14px;padding:8px 14px;font:15px/1.4 Heebo,Arial,sans-serif;direction:rtl;text-align:right;pointer-events:none;display:none}#hanCard b{display:block;font-size:17px;color:#ffe9a8;margin-bottom:3px}#hanCard div{margin:2px 0}#hanCard .hc{font-weight:800;color:#ffd45a;font-size:19px}@media(max-width:640px){#hanCard{top:62px;font-size:13px;max-width:64vw;padding:6px 10px}#hanCard b{font-size:15px}}';
  document.head.appendChild(st);card=document.createElement('div');card.id='hanCard';card.setAttribute('role','status');document.body.appendChild(card);return card}
 function drawCard(count){const s=step,key=s?s.tour+s.n+'|'+count:'';if(key===lastCard)return;lastCard=key;const c=cardEl();if(!s){c.style.display='none';return}
  c.textContent='';const add=(tag,txt,cls)=>{const e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;c.appendChild(e)};
  add('b',s.title);if(count!=null)add('div',s.count.label+' '+count.toLocaleString('he-IL')+(s.count.of===false?'':' מתוך '+s.count.to.toLocaleString('he-IL')),'hc');(s.card||[]).forEach(l=>add('div',l));c.style.display='block'}

 /* ---------- שינוי זמני בדגם (c.set) ---------- */
 const shadows=()=>{try{renderer.shadowMap.needsUpdate=true}catch(e){}};   /* הצללים לא מתעדכנים לבד */
 const set=(obj,prop,val)=>{if(!obj)return;if(!undo.some(u=>u[0]===obj&&u[1]===prop))undo.push([obj,prop,obj[prop]]);if(prop=='visible'&&obj[prop]!==val)shadows();obj[prop]=val};
 /* שינוי חד־פעמי בכניסה לשלב; fn מחזיר פונקציית שחזור */
 const once=(key,fn)=>{if(done.has(key))return;done.add(key);const back=fn();if(back)undoF.push(back)};
 const restore=()=>{for(let i=undoF.length-1;i>=0;i--)try{undoF[i]()}catch(e){console.error('HAN restore',e)}undoF=[];done.clear();
  if(undo.some(u=>u[1]=='visible'))shadows();for(let i=undo.length-1;i>=0;i--)undo[i][0][undo[i][1]]=undo[i][2];undo=[]};

 /* ---------- הפעלת מצב המקדש ---------- */
 const vis=(o,v)=>{if(o)o.visible=!!v};
 function enter(){
  on=true;if(!root){root=new T.Group();root.name='han';scene.add(root)}root.visible=true;
  saved={per:curPer,lbl:lblMode,ark:typeof ARKG!='undefined'&&ARKG.visible,hour:LIFE.hour};
  document.body.classList.add('han');lblMode='off';
  if(typeof ARKG!='undefined')ARKG.visible=false;   // בבית שני לא היה ארון בקודש הקודשים
  $('card').style.display='none';snapCam=true;last=performance.now()}
 const need=(key,make,wanted)=>{if(wanted&&!P[key])P[key]=make();vis(P[key],wanted)};
 function apply(st){
  cur=st;
  setSoreg(st.soreg=='whole'||st.soreg=='fixed'||st.soreg=='breaking'?HAN_BREACH.length:0);
  vis(HANP.altar,st.altar=='normal'||st.altar=='covered');
  vis(HANP.fire,st.fire);if(typeof tapuachM!='undefined')tapuachM.visible=!!st.ash;
  need('cover',buildCover,st.altar=='covered');
  need('rising',buildRising,st.altar=='build');
  vis(HANP.menorah,st.menorah=='gold');
  need('spits',buildSpits,st.menorah=='spits'||st.menorah=='building'||st.menorah=='lighting');
  if(P.spits){const u=P.spits.userData;u.spits.forEach(s=>s.visible=true);u.flames.forEach(f=>f.visible=false)}
  vis(HANP.table,st.table);vis(HANP.goldAlt,st.goldAlt);vis(HANP.parochet,st.parochet);vis(HANP.stands,st.parochet);
  setDoors(st.doors=='burnt');
  need('ruin',buildRuin,st.ruin);
  need('stored',buildStored,!!st.stones);if(P.stored&&st.stones===1)P.stored.userData.stones.forEach(s=>s.visible=true);
  need('flask',buildFlask,st.flask);
  try{renderer.shadowMap.needsUpdate=true}catch(e){}}
 function exit(){
  if(!on)return;step=null;restore();chip(false);setFade(0);
  apply(Object.assign({},HAN_DEFAULT));if(typeof tapuachM!='undefined')tapuachM.visible=true;for(const k in SC)SC[k].g.visible=false;if(root)root.visible=false;
  const s=saved;lblMode=s.lbl;if(typeof ARKG!='undefined')ARKG.visible=s.ark;
  setPeriod(s.per);$('card').style.display='none';LIFE.setHour(s.hour);
  document.body.classList.remove('han');lastCard='';if(card)card.style.display='none';on=false;cur=null;saved=null}
 function hook(st){
  const h=st&&st.han;
  if(!h){exit();return}
  try{if(!on)enter();restore();
   step=h;lblMode='off';$('card').style.display='none';
   const per=hanPeriod(h);if(curPer!=per){setPeriod(per);$('card').style.display='none'}
   const s=hanState(h);apply(s);LIFE.setHour(s.hour);lastCard='';
   for(const k in SC)SC[k].g.visible=false;if(h.scene)getScene(h.scene).g.visible=true;
   snapCam=true;   // כל שלב נפתח בחיתוך: טיסה בין שתי נקודות בדגם הייתה עוברת דרך קירות
   clock=0;hopT=0;entered=true;shotKey='';last=performance.now();userT=0;if(SV.S&&!SV.S.drag)SV.S.ut=0;chip(false);
   if(h.tag!=null){const T2=window.KTAG||(window.KTAG={}),def=TOURS[h.tour];if(def)T2[h.tour]=def.steps.map(x=>x.tag||'')}
   frame(0)}
  catch(e){console.error('HAN',e)}}

 /* ---------- מצלמה ---------- */
 const RET_MS=5000;let userT=0,retBtn=null,retOn=false;
 function chip(show){if(show===retOn)return;retOn=show;if(!retBtn){retBtn=document.createElement('button');retBtn.type='button';retBtn.id='hanRet';retBtn.textContent='🎯 חזרה לתחנה';retBtn.style.cssText='position:fixed;left:50%;bottom:calc(var(--kstrip,130px) + 74px);transform:translateX(-50%);z-index:45;background:#ffd45a;color:#2a1a04;border:2px solid #7a5a1a;border-radius:22px;padding:8px 20px;font:700 16px Heebo,Arial,sans-serif;direction:rtl;cursor:pointer;display:none';
   retBtn.onclick=()=>{const S=SV.S;if(S){S.ut=0;S.drag=false}snapCam=true;chip(false)};document.body.appendChild(retBtn)}retBtn.style.display=show?'block':'none'}
 const V=a=>new T.Vector3(a[0],a[1],a[2]);
 function shotAt(spec,t,dur){const list=Array.isArray(spec)?spec:[spec];let i=0;while(i+1<list.length&&t>=(list[i+1].t||0))i++;const s=list[i],t0=s.t||0,t1=i+1<list.length?list[i+1].t:Math.max(dur,t0+1),k=HANKIT.ease(clamp01((t-t0)/Math.max(.1,t1-t0)));
  if(s.orbit){const o=s.orbit,a=((o.from||0)+((o.to==null?o.from||0:o.to)-(o.from||0))*k)*Math.PI/180,r=o.r2!=null?o.r+(o.r2-o.r)*k:o.r,h=o.h2!=null?o.h+(o.h2-o.h)*k:o.h;
   return{i,pos:V([o.at[0]+Math.sin(a)*r,o.at[1]+h,o.at[2]+Math.cos(a)*r]),tgt:V(o.at)}}
  const p=V(s.pos),g=V(s.tgt);if(s.to){p.lerp(V(s.to.pos||s.pos),k);g.lerp(V(s.to.tgt||s.tgt),k)}return{i,pos:p,tgt:g}}
 /* ---------- מפה ממלאת את החלון, והגדלה אל תוך מקום ----------
    צילום "על מפה": היעד בתוך תיבת המפה, על פניה, והמצלמה מעליה. בצילום כזה המצלמה מותאמת כך שרק מפה נראית (בלי מסגרת ובלי שמיים).
    צילום מפה עם dive:[lon,lat]: בסופו מגדילים אל המקום, הבזק קצר, והצילום הבא יורד אליו. */
 const DIVE_IN=1.8,DIVE_OUT=1.5;
 let fade=null;
 const setFade=o=>{try{if(!fade){if(o<=0)return;fade=document.createElement('div');fade.id='hanFade';fade.style.cssText='position:fixed;inset:0;pointer-events:none;background:#efe4c6;opacity:0';
     const c=typeof renderer!='undefined'&&renderer.domElement;if(c&&c.insertAdjacentElement)c.insertAdjacentElement('afterend',fade);else document.body.appendChild(fade)}
   fade.style.opacity=o.toFixed(3);fade.style.display=o>.004?'block':'none'}catch(e){}};
 function mapsOf(sc){if(!sc)return[];if(sc.maps)return sc.maps;const L=[];const walk=(o,x,y,z)=>{const u=o.userData&&o.userData.hanMap;if(u){const mx=x-o.position.x,mz=z-o.position.z;
       L.push({mesh:o,cx:mx,cz:mz,y,W:u.W,H:u.H,x0:mx+u.x0,x1:mx+u.x1,z0:mz+u.z0,z1:mz+u.z1,at:u.at,ox:mx,oy:y,oz:mz})}
     (o.children||[]).forEach(c=>walk(c,x+c.position.x,y+c.position.y,z+c.position.z))};walk(sc.g,0,0,0);return sc.maps=L}
 const onMapShot=(p,maps)=>maps.find(m=>Math.abs(p.tgt.x-m.cx)<=m.W/2+2&&Math.abs(p.tgt.z-m.cz)<=m.H/2+2&&Math.abs(p.tgt.y-m.y)<1.2&&p.pos.y-p.tgt.y>18)||null;
 /* המפה מוצגת עכשיו (המשטח עצמו מוסתר אחרי טעינת התבליט, לכן בודקים את הקבוצות שמעליו) */
 const shown=(m,sc)=>{for(let p=m.mesh.parent;p&&p!==sc.g;p=p.parent)if(!p.visible)return false;return true};
 const aim=(p,az,pitch,d)=>{p.pos.set(p.tgt.x+Math.sin(az)*Math.cos(pitch)*d,p.tgt.y+Math.sin(pitch)*d,p.tgt.z+Math.cos(az)*Math.cos(pitch)*d);return p};
 function fitMap(p,m,asp){const dx=p.pos.x-p.tgt.x,dy=p.pos.y-p.tgt.y,dz=p.pos.z-p.tgt.z,az=Math.atan2(dx,dz),pitch=Math.max(1.01,Math.atan2(dy,Math.hypot(dx,dz)));let d=Math.hypot(dx,dy,dz);
  const tv=Math.tan((camera.fov||55)*Math.PI/360),th=tv*asp,sp=Math.sin(pitch),cp=Math.cos(pitch),ca=Math.cos(az),sa=Math.sin(az);
  /* טביעת הרגל של החלון על המפה, ביחס ליעד, למרחק 1 */
  let ax=1e9,bx=-1e9,az0=1e9,bz=-1e9;for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const down=sp-v*tv*cp,k=sp/Math.max(.05,down);
    const rx=ca*u*th,rz=-sa*u*th,hx=-sa*(cp+v*tv*sp),hz=-ca*(cp+v*tv*sp),x=sa*cp+(rx+hx)*k,z=ca*cp+(rz+hz)*k;ax=Math.min(ax,x);bx=Math.max(bx,x);az0=Math.min(az0,z);bz=Math.max(bz,z)}
  const W=(m.x1-m.x0)*.96,H=(m.z1-m.z0)*.96;d=Math.min(d,W/(bx-ax),H/(bz-az0));
  const tx=Math.min(Math.max(p.tgt.x,m.x0+W*.02-ax*d),m.x1-W*.02-bx*d),tz=Math.min(Math.max(p.tgt.z,m.z0+H*.02-az0*d),m.z1-H*.02-bz*d);
  p.tgt.set(tx,p.tgt.y,tz);return aim(p,az,pitch,d)}
 const ez=v=>{v=clamp01(v);return v*v*(3-2*v)};
 /* מחזיר את תנוחת המצלמה אחרי ההתאמה למפה / ההגדלה, ואת עוצמת ההבזק. קואורדינטות של הצילום (לפני STAGE_Y).
    כניסה: dive:[lon,lat] בצילום המפה. יציאה: rise:[lon,lat] בצילום המפה שאחרי המקום (מתרחקים מן המקום, והמפה נפתחת ממנו);
    leave:true בצילום של מקום שאחריו מקום בארץ אחרת. entry = הנקודה שממנה הגיעה התחנה (אחרי מעבר בין ארצות). */
 const zoomTo=(sh,P,e)=>{const dx=sh.pos.x-sh.tgt.x,dy=sh.pos.y-sh.tgt.y,dz=sh.pos.z-sh.tgt.z,d0=Math.hypot(dx,dy,dz)||1,d1=Math.max(3,d0*.05);
  sh.tgt.lerp(P,1-(1-e)*(1-e));aim(sh,Math.atan2(dx,dz),Math.max(1.01,Math.atan2(dy,Math.hypot(dx,dz))),d0*Math.pow(d1/d0,e))};
 const mapPoint=(m,ll)=>{const q=m.at(ll[0],ll[1]);return new THREE.Vector3(m.ox+q[0],m.oy+q[1],m.oz+q[2])};
 /* בתוך חדר (צילום קרוב) לא מזיזים את המצלמה – רק ההבזק */
 const pull=(sh,s,r)=>{const d=sh.pos.distanceTo(sh.tgt);if(d>18&&s.arrive!==false){sh.pos.sub(sh.tgt).multiplyScalar(1+1.4*r).add(sh.tgt);sh.pos.y+=d*r}};
 function mapCam(sc,spec,sh,t,dur,asp,entry){const list=Array.isArray(spec)?spec:[spec],i=sh.i,cur=list[i];if(!cur)return 0;
  const maps=mapsOf(sc),here=maps.length?onMapShot(sh,maps.filter(m=>shown(m,sc))):null;let flash=0;
  if(here)fitMap(sh,here,asp);
  const nx=list[i+1],T0=cur.t||0,T1=nx?nx.t||0:dur,len=Math.max(.5,T1-T0),D=Math.min(DIVE_IN,len*.55);
  /* סוף הצילום: הגדלה אל תוך מקום, או התרחקות ממנו */
  if(nx&&(cur.dive||nx.rise||cur.leave)){const k=clamp01((t-(T1-D))/D);
   if(k>0){const e=ez(k);
    if(cur.dive){const end=shotAt(spec,T1-.001,dur),from=here||onMapShot(end,maps.filter(m=>shown(m,sc)))||onMapShot(end,maps);
     if(from){if(!here)fitMap(sh,from,asp);zoomTo(sh,mapPoint(from,cur.dive),e);flash=ez((t-(T1-.5))/.5);sh.dive=true}}
    else{pull(sh,cur,e*e);flash=ez((t-(T1-.5))/.5);sh.dive=true}}}
  /* תחילת הצילום */
  const rise=cur.rise||(i==0&&entry&&here?entry:null);
  if(rise&&here){const k=clamp01((t-T0)/D);if(k<1){zoomTo(sh,mapPoint(here,rise),1-ez(k));flash=Math.max(flash,1-ez((t-T0)/.6));sh.dive=true}}
  else if(i>0?(list[i-1].dive||list[i-1].leave):!!entry){const k=clamp01((t-T0)/DIVE_OUT);
   if(k<1){const r=(1-ez(k))*(1-ez(k));pull(sh,cur,r);flash=Math.max(flash,1-ez((t-T0)/.7));sh.dive=true}}
  return flash}
 function driveCam(dt){
  if(!step)return;const S=SV.S;if(!S||S.camMode=='free'||(typeof walk!='undefined'&&walk))return;
  const now=performance.now(),user=S.drag||(S.ut&&now-S.ut<RET_MS);
  let sh=null;
  if(camOverride)sh={i:99,pos:V(camOverride.pos),tgt:V(camOverride.tgt)};else if(step.cam)sh=shotAt(step.cam,clock,step.dur||11);if(!sh)return;
  const sc=step.scene?SC[step.scene]:null;
  const asp=window.innerWidth/Math.max(1,window.innerHeight);if(asp<1){const f=Math.min(1.75,Math.pow(1/asp,.6));sh.pos.sub(sh.tgt).multiplyScalar(f).add(sh.tgt)}   /* טלפון לאורך: מתרחקים */
  const flash=!camOverride&&step.cam?mapCam(sc,step.cam,sh,clock,step.dur||11,asp,step.hop?step.hop.to:null):0;setFade(user?0:flash);
  if(sc&&!sc.temple){sh.pos.y+=STAGE_Y;sh.tgt.y+=STAGE_Y}
  if(user){userT=now;snapCam=false;chip(true);
   /* המשתמש מסתכל בעצמו – אבל לא מתרחקים מן התחנה: המבט נשאר קשור למרכז הסצנה */
   const off=controls.target.clone().sub(sh.tgt),max=Math.max(30,sh.pos.distanceTo(sh.tgt)*.8),L=off.length();if(L>max){off.multiplyScalar(1-max/L);controls.target.sub(off);camera.position.sub(off)}
   const d=camera.position.distanceTo(controls.target),dm=Math.max(90,sh.pos.distanceTo(sh.tgt)*2.2);if(d>dm)camera.position.sub(controls.target).multiplyScalar(dm/d).add(controls.target);
   if(sc&&!sc.temple&&camera.position.y<STAGE_Y+2)camera.position.y=STAGE_Y+2;camera.lookAt(controls.target);return}
  chip(false);
  const cut=shotKey!==''&&shotKey!==String(sh.i)&&!camOverride;shotKey=String(sh.i);
  if(snapCam||cut||sh.dive){camera.position.copy(sh.pos);controls.target.copy(sh.tgt);snapCam=false}
  else{const k=1-Math.exp(-dt*3.2);camera.position.lerp(sh.pos,k);controls.target.lerp(sh.tgt,k)}
  camera.lookAt(controls.target)}

 /* ---------- מעבר מארץ לארץ: לפני התחנה, על מפת העולם ----------
    step.hop={from:[lon,lat,'שם']|null,to:[lon,lat,'שם']}: מתרחקים מן המקום שממנו יוצאים, עוברים על המפה, ומגדילים אל היעד. */
 const HOP=3.8;let hopT=0;
 const hopKey=h=>'_hop_'+h.tour+'_'+h.n;
 function hopScene(h){const key=hopKey(h);if(!BUILD[key])regScene(key,K=>{K.sky({kind:'day',r:800,solid:true});const M=K.map({kind:'world'});const{from,to}=h.hop;
     M.dot(to[0],to[1],to[2],{s:1.1,col:'#c9a040'});
     if(from){M.dot(from[0],from[1],from[2],{s:.9});M.arrow([[from[0],from[1]],[(from[0]+to[0])/2,(from[1]+to[1])/2+Math.min(2.5,Math.abs(to[0]-from[0])*.12)],[to[0],to[1]]],{col:'#2f4a9a',w:.3,from:.7,to:HOP-1})}});
   return getScene(key)}
 function hopCam(h,sc,t){const m=mapsOf(sc)[0];if(!m)return;const{from,to}=h.hop,B=mapPoint(m,to),A=from?mapPoint(m,from):B.clone(),far=Math.max(34,Math.min(120,A.distanceTo(B)*1.5+14)),near=5,k=clamp01(t/HOP);
  const tgt=A.clone().lerp(B,ez((k-.2)/.55));let d;
  if(from&&k<.38)d=near*Math.pow(far/near,ez(k/.38));else if(k>.62)d=far*Math.pow(near/far,ez((k-.62)/.38));else d=far;
  const sh={pos:new THREE.Vector3(),tgt};aim(sh,0,1.08,d);
  const asp=window.innerWidth/Math.max(1,window.innerHeight);fitMap(sh,m,asp);
  camera.position.set(sh.pos.x,sh.pos.y+STAGE_Y,sh.pos.z);controls.target.set(sh.tgt.x,sh.tgt.y+STAGE_Y,sh.tgt.z);camera.lookAt(controls.target);snapCam=true;shotKey='';
  setFade(Math.max(from?1-ez(t/.5):0,ez((t-(HOP-.45))/.45)))}

 /* ---------- כל פריים ---------- */
 function frame(dt){
  const st=cur,h=step,S=SV.S;if(!st||!h)return;
  if(!st.fire&&typeof altarLight!='undefined')altarLight.intensity=0;
  if(st.soreg=='fixing')setSoreg(Math.floor(prog(DUR.fixing)*HAN_BREACH.length+1e-6));
  if(st.soreg=='breaking')setSoreg(HAN_BREACH.length-Math.floor(prog(DUR.breaking)*HAN_BREACH.length+1e-6));
  if(st.altar=='build'&&P.rising){const p=prog(DUR.build),done=p>=1;P.rising.visible=!done;vis(HANP.altar,done);if(!done)setRising(P.rising,p)}
  if(st.stones=='filling'&&P.stored){const a=P.stored.userData.stones,n=Math.round(prog(DUR.filling)*a.length);a.forEach((s,i)=>s.visible=i<n)}
  if(P.spits&&st.menorah=='building'){const a=P.spits.userData.spits,n=Math.ceil(prog(DUR.building)*7);a.forEach((s,i)=>s.visible=i<n)}
  if(P.spits&&st.menorah=='lighting'){const f=P.spits.userData.flames,n=Math.floor(prog(DUR.lighting)*7+1e-6);f.forEach((x,i)=>{x.visible=i<n;if(x.visible)x.scale.y=.08*(1+.2*Math.sin(clock*12+i*2))})}
  if(h.scene)getScene(h.scene).g.visible=true;
  if(h.hop){const on=hopT<HOP,hs=hopScene(h);hs.g.visible=on;
   if(on){if(h.scene)getScene(h.scene).g.visible=false;hs.K.run(hopT);drawCard(h.count?h.count.from||0:null);if(!(S.drag||S.camMode=='free'))hopCam(h,hs,hopT);else setFade(0);return}}
  const dur=h.dur||11,p=prog(dur*.85);
  camOverride=null;
  const c={t:clock,p,dt,n:h.n,step:h,enter:entered,set,once,cam:o=>{camOverride=o},state:st,K:null};
  if(h.scene){const sc=getScene(h.scene);c.K=sc.K;sc.K.run(clock);if(sc.update)sc.update(c)}
  if(h.run)h.run(c);
  entered=false;
  let count=null;if(h.count){const a=h.count.from||0;count=Math.round(a+(h.count.to-a)*p)}
  drawCard(count);driveCam(dt)}
 function tick(){
  if(!on)return;const S=SV.S,now=performance.now(),dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  if(S&&(S.playing||S.phase=='end')){const a=dt*(S.speed||1);if(step&&step.hop&&hopT<HOP)hopT+=a;else clock+=a}
  try{frame(dt)}catch(e){console.error('HAN',e);step=null}}
 return{scene:regScene,tour,hook,exit,tick,DUR,STAGE_Y,tours:TOURS,scenes:BUILD,shotAt,get override(){return camOverride},get on(){return on},get state(){return cur},get time(){return clock},set time(v){clock=v;hopT=HOP},HOP}})();
