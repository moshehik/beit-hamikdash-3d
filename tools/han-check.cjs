/* בדיקות לסיורי חנוכה בלי דפדפן, בלי ציור ובלי הדגם.
   node tools/han-check.cjs [שם_קובץ_חלקי]   (למשל: node tools/han-check.cjs 2-gzera) ; --docs <תיקיית docs/chanukah>
   1. נתונים: תחנות, מקורות, התאמת הקריינות לתסריט.  2. הסורג (הקוד האמיתי).
   3. המנוע והסצנות: lib/three.min.js משמשת כאן כספריית חשבון בלבד (אין WebGL, אין renderer, הדגם לא נטען): בונים את הסצנות בזיכרון,
      מריצים כל שלב בזמנים שונים ובודקים שגיאות, מספרים לא תקינים, חזרה/דילוג, יציאה, תקציב ציור, ושהמצלמה רואה משהו.
   4. בסצנות על הדגם (temple / בלי scene): terrH האמיתי מ-jerusalem.js, גובה חצרות משוער וגופים מ-src/han_jer.js –
      אזהרות (בקירוב) על מצלמה מתחת לקרקע / בתוך מבנה / מוסתרת, ועל דמויות באוויר / קבורות / בתוך מבנה או בית.
      node tools/han-check.cjs --nogeo מדלג על האזהרות האלה.
   מה שאי אפשר לבדוק כך: איך זה נראה בפועל, וביצועים. */
const fs=require('fs'),p=require('path'),vm=require('vm'),cp=require('child_process');
const root=p.join(__dirname,'..'),read=f=>fs.readFileSync(p.join(root,f),'utf8');
const {loadTours,files}=require('./han-load.cjs');
let fails=0,checks=0,warns=0;const ok=(c,msg)=>{checks++;if(!c){fails++;if(fails<80)console.log('✗ '+msg)}};const warn=(c,msg)=>{if(!c){warns++;console.log('! '+msg)}};
const args=process.argv.slice(2),argD=args.indexOf('--docs'),NOGEO=args.includes('--nogeo');
let docs=argD>=0?args[argD+1]:p.join(root,'docs','chanukah');
const only=args.filter((a,i)=>!a.startsWith('--')&&!(argD>=0&&i==argD+1))[0];
if(!fs.existsSync(p.join(docs,'script.md')))try{const common=cp.execFileSync('git',['-C',root,'rev-parse','--path-format=absolute','--git-common-dir'],{encoding:'utf8'}).trim();docs=p.join(p.dirname(common),'docs','chanukah')}catch(e){}

/* ---------- 1. נתונים ---------- */
const D=vm.runInContext(read('src/han_data.js')+';({HAN_ERAS,HAN_DEFAULT,HAN_VALUES,HAN_BREACH,hanState,hanPeriod})',vm.createContext({}));
const {tours,scenes}=loadTours(only);
/* סיורי הסיפורים (ו, ז): הטקסטים בקבצים נפרדים stories-f.md / stories-g.md, באותו מבנה טבלה כמו בתסריט */
const TOURS={'chan-a-before':{head:'## סיור א',n:15},'chan-b-gzera':{head:'## סיור ב',n:8},'chan-c-gvura':{head:'## סיור ג',n:9},'chanukah-taharah':{head:'## סיור ד',n:13},'chan-e-after':{head:'## סיור ה',n:9},'chan-f-mesirut':{head:'## סיור ו',file:'stories-f.md'},'chan-g-sippurim':{head:'## סיור ז',file:'stories-g.md'}};
const BAD=[/חזיר/,/צלם|צלמים/,/אליל/,/פסל/,/זאוס/,/גופה|גופות/,/ארון הברית/,/(^|\s)[והבלמש]?דם([\s.,:]|$)/,/יהוה/];
if(!only){ok(tours.length>=5,'לפחות חמישה סיורים, נמצאו '+tours.length);Object.keys(TOURS).forEach(id=>ok(tours.some(t=>t.id===id),'חסר סיור '+id))}
const hasDocs=fs.existsSync(p.join(docs,'sources.md'));if(!hasDocs)console.log('! לא נמצא '+docs+' – דילוג על בדיקת המקורות והתסריט');
const src=hasDocs?fs.readFileSync(p.join(docs,'sources.md'),'utf8'):'',codes=new Set([...src.matchAll(/^\| *([חימש]\d+) *\|/gm)].map(m=>m[1]));
const script=hasDocs?fs.readFileSync(p.join(docs,'script.md'),'utf8'):'';
for(const T0 of tours){const spec=TOURS[T0.id];ok(spec,T0.file+': מזהה סיור לא מוכר '+T0.id);if(!spec)continue;
 ok(T0.name&&T0.src,T0.id+': חסר name או src');ok(!spec.n||T0.steps.length===spec.n,T0.id+': '+spec.n+' תחנות, נמצאו '+T0.steps.length);
 const rows={},order=[];if(hasDocs){const doc=spec.file?(fs.existsSync(p.join(docs,spec.file))?fs.readFileSync(p.join(docs,spec.file),'utf8'):''):script;if(!doc)ok(false,T0.id+': חסר '+spec.file);const a=doc.indexOf(spec.head),b=doc.indexOf('\n## ',a+5);doc.slice(a,b<0?undefined:b).split(/\r?\n/).filter(l=>l.startsWith('|')).forEach(l=>{const c=l.split('|').map(x=>x.trim()),n=(c[1]||'').split(' ')[0];if(/^\d/.test(n)&&n!=='22ב'){rows[n]=c[5];order.push(n)}});
   ok(T0.steps.map(s=>s.n).join()===order.join(),T0.id+': סדר התחנות '+T0.steps.map(s=>s.n).join()+' מול התסריט '+order.join())}
 for(const s of T0.steps){const id=T0.id+' תחנה '+s.n;
  ok(s.n!=='22ב','תחנה 22ב אסורה בבנייה');ok(s.title&&s.src&&s.tag,id+': חסר title / src / tag');ok(s.text&&s.text.length>20,id+': חסר טקסט');
  ok(D.HAN_ERAS[s.era],id+': era לא מוכר '+s.era);ok(s.dur>=8&&s.dur<=26,id+': dur בין 8 ל-26 שניות');
  ok(Array.isArray(s.card)&&s.card.length>=1&&s.card.length<=4,id+': כרטיס של 1–4 שורות');
  ok(Array.isArray(s.codes)&&s.codes.length,id+': חסרים קודי מקור');
  [s.title,s.tag,...(s.card||[])].forEach(t=>BAD.forEach(re=>ok(!re.test(t||''),id+': מילה אסורה '+re+' ב"'+t+'"')));
  if(D.HAN_ERAS[s.era])Object.entries(D.hanState(s)).forEach(([k,v])=>{ok(k in D.HAN_DEFAULT,id+': מפתח state לא מוכר '+k);if(k!=='hour')ok(D.HAN_VALUES[k]&&D.HAN_VALUES[k].includes(v),id+': ערך לא מוכר '+k+'='+v)});
  if(s.count)ok(s.count.to>0&&s.count.label,id+': מונה לא תקין');
  if(s.scene)ok(scenes[s.scene],id+': סצנה לא רשומה '+s.scene);
  ok(s.cam||(s.scene&&scenes[s.scene]),id+': חסרה מצלמה (cam)');
  if(hasDocs){(s.codes||[]).forEach(c=>{const m=c.match(/^ב(\d+)$/);if(m)ok(+m[1]>=1&&+m[1]<=184,id+': עמוד חוברת לא קיים '+c);else if(!/^(קדמוניות|מלחמות) /.test(c))ok(codes.has(c),id+': קוד לא נמצא ב-sources.md: '+c)});
   ok(rows[s.n]===s.text,id+': הקריינות שונה מהתסריט\n    תסריט: '+rows[s.n]+'\n    קוד:   '+s.text)}}
 const nj=p.join(root,'tools/narr-sources',T0.id+'.json');
 if(fs.existsSync(nj)){const J=JSON.parse(fs.readFileSync(nj,'utf8'));warn(J.steps.length===T0.steps.length&&J.steps.every((x,i)=>x.text===T0.steps[i].text),T0.id+': מקור ההקראה לא מעודכן – node tools/gen-han.cjs');ok(J.hold===true&&J.ext===true,T0.id+': מקור ההקראה צריך hold ו-ext')}
 else warn(false,T0.id+': אין מקור הקראה – node tools/gen-han.cjs')}

/* ---------- 2. הסורג: הקוד האמיתי מ-app.js עם תחליפים ---------- */
{const app=read('src/app.js'),a=app.indexOf('{const PH=2.4'),b=app.indexOf('   if(br.length){',a);
 ok(a>0&&b>a,'לא נמצא קוד הסורג ב-app.js');
 const R=vm.runInContext(read('src/han_data.js')+';const ZC=-57.5;const add=()=>{},bx=()=>{};let OUT;'+app.slice(a,b)+'OUT=br.map(q=>({side:q.side,m:q.m}))};OUT',vm.createContext({}));
 ok(R.length===13,'נוצרו '+R.length+' פרצות בסורג במקום 13')}

/* ---------- 3. המנוע והסצנות (three כספריית חשבון בלבד) ---------- */
const THREE=require(p.join(root,'lib/three.min.js'));
/* ראש jerusalem.js (עד scatter) הוא מספרים בלבד: terrH, אזורים תפוסים, רחובות, שערים. משמש כאן כמו שהוא. */
const JSRC=read('src/jerusalem.js'),APPSRC=read('src/app.js');
const JHEAD=(()=>{const a=JSRC.indexOf('const smth='),b=JSRC.indexOf('function scatter('),s0=JSRC.indexOf('/* ---------- שטח ---------- */'),s1=JSRC.indexOf('/* ---------- עזרים ---------- */');
 ok(a>=0&&b>a&&s0>a&&s1>s0&&s1<b,'jerusalem.js: לא נמצא קטע terrH (המבנה השתנה – עדכנו את han-check)');
 return 'const {terrH,EX,STREETS,GATES,PILGRIM}=(()=>{'+JSRC.slice(a,s0)+JSRC.slice(s1,b)+';return{terrH,EX,STREETS,GATES,PILGRIM}})();\n'})();
const PERIOD_GROUPS={stoa:[5,99]};for(const m of JSRC.matchAll(/mkP\('(\w+)',(\d+)(?:,(\d+))?\)/g))PERIOD_GROUPS[m[1]]=[+m[2],m[3]?+m[3]:99];
const ENV=`
const T=THREE;
const ctx2d=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{},set:()=>true});
const cv=(w,h,f)=>{f(ctx2d,w,h);return new T.Texture()};
const el=()=>({style:{},children:[],textContent:'',appendChild(c){this.children.push(c)},setAttribute(){},classList:{add(){},remove(){}}});
const document={createElement:el,head:el(),body:el()},_card=el(),$=()=>_card,location={search:''};
let NOW=0;const performance={now:()=>NOW},window={innerWidth:1600,innerHeight:900};
const YA=16,YH=22,ZC=-57.5,YN=6,YI=13.5;
${JHEAD}
/* גובה החצרות (קירוב לאזורי ZN שב-app.js): מפלסים, כבשים ומדרגות עיקריות */
const floorY=(x,z)=>{let y=(x>250||x<-250||z>250||z<-250)?terrH(x,z):0;const k=(v,a,b)=>v>=a&&v<=b,l=(t,a,b)=>a+(b-a)*Math.min(1,Math.max(0,t));
 if(k(x,17,157)&&k(z,-130,15))y=YN;if(k(x,-180,-4)&&k(z,-130,15))y=YA;if(k(x,1,17)&&k(z,-130,15))y=YI;if(k(x,-4,1)&&k(z,-130,15))y=l((1-x)/4,YI+1,YA);
 if(k(x,157,163)&&k(z,-130,15))y=l((163-x)/6,0,YN);if(k(x,17,157)&&k(z,15,21))y=l((21-z)/6,0,YN);
 {const d=Math.hypot(x-17,z-ZC);if(x>=17&&d<=15)y=l((15-d)/11,YN,YI)}
 if([-116,-43,-27,-11].some(g=>k(x,g-8,g+8))&&k(z,15,39))y=l((39-z)/24,0,YA);if([-151,-121].some(g=>k(x,g-8,g+8))&&k(z,-154,-130))y=l((z+154)/24,0,YA);
 if(k(x,-64,-52)&&k(z,ZC-12,ZC+12))y=l((-52-x)/12,YA,YH);if(k(x,-164,-64)&&k(z,ZC-50,ZC+50))y=YH;
 if(k(x,-34,-18)&&k(z,-28,2.7))y=l((2.7-z)/30.7,YA,YA+9);if(k(x,-94.5,-57.5)&&k(z,-137.5,-129.9))y=YA;   /* בית המוקד החיצוני */
 return y};
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,16/9,.3,8000),controls={target:new T.Vector3()},renderer={shadowMap:{}};
const SVL={AX:-26,AZ:-43,L:{menorah:{x:-119,z:-51},table:{x:-119,z:-64.5},goldAlt:{x:-114.5,z:-57.5}},menorah:[-119,-51]},SV={S:null},SERVICES=[];
const G=()=>{const g=new T.Group();return g};
const leaf=()=>{const h=G();for(let i=0;i<4;i++){const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());m.position.y=[10,3,10,16][i];h.add(m)}return{hg:h}};
const DOORS=['nicanor','nashim','azarah--43','moked','hek-out'].map(name=>({name,h:20,open:[[5,19]],leaves:[leaf(),leaf()]})),doorSet=()=>{};
const HANP={altar:G(),fire:G(),menorah:G(),table:G(),goldAlt:G(),parochet:G(),soreg:{inst:[0,1,2].map(()=>new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),13)),items:Array.from({length:13},(_,i)=>({m:[0,1,2].map(()=>new T.Matrix4().makeTranslation(i,0,0)),debris:G(),x:i*20-150,z:i<7?-140:25,side:i<7?'n':i<12?'s':'e'}))}};
const PG=${JSON.stringify(PERIOD_GROUPS)},GRP={};for(const k in PG)GRP[k]=G();
const HOUSES=[];
const tapuachM=G(),altarLight={intensity:2},ARKG=G();
var curPer=5,lblMode='smart',walk=false;const setPeriod=i=>{curPer=i;for(const k in PG)GRP[k].visible=i>=PG[k][0]&&i<=PG[k][1]};setPeriod(5);
const LIFE={hour:11,setHour(h){this.hour=h}};
`;
/* הדמויות הריאליסטיות (src/han_figs.js), אם קיימות: תחליפים ל-DOM; ה"תמונה" נטענת מיד, כדי לבדוק גם את מסלול ההחלפה (בלי ציור) */
const FIGS=fs.existsSync(p.join(root,'src/han_figs.js'));
const FIGENV=`
const atob=()=>'',Blob=function(){},URL={createObjectURL:()=>'blob:x',revokeObjectURL(){}},Image=function(){this.naturalWidth=64;let u='';Object.defineProperty(this,'src',{set:v=>{u=v;this.onload&&this.onload()},get:()=>u})},UI_ICONS={};
`;
const TEST=`
/* כמו ציור פריים: לכל דמות גלויה מריצים את onBeforeRender (בחירת תצוגה ופריים הליכה) */
const figs=()=>{let n=0,bad=null;const r=scene.getObjectByName('han');if(!r)return{n,bad};camera.updateMatrixWorld();const w=o=>{if(!o.visible)return;if(o.name==='hanfig'){n++;o.updateWorldMatrix(true,false);o.onBeforeRender(null,null,camera);
    for(const k in o.material.uniforms){const v=o.material.uniforms[k].value,a=typeof v=='number'?[v]:v&&v.isVector4?[v.x,v.y,v.z,v.w]:v&&v.isVector3&&k!='fogColor'?[v.x,v.y,v.z]:[];if(!a.every(Number.isFinite))bad=bad||('ערך לא תקין בדמות: '+k)}}o.children.forEach(w)};w(r);return{n,bad}};
const frameStats=()=>{const F=figs();let draws=0,tris=0,bad=null;const r=scene.getObjectByName('han');const walkTree=o=>{if(!o.visible)return;
   const P=o.position,S=o.scale,R=o.rotation;if(![P.x,P.y,P.z,S.x,S.y,S.z,R.x,R.y,R.z].every(Number.isFinite))bad=bad||('מיקום לא תקין ב-'+o.type);
   if(o.isMesh||o.isSprite||o.isPoints){draws++;const g=o.geometry;if(g&&g.attributes&&g.attributes.position)tris+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)}
   o.children.forEach(walkTree)};if(r)walkTree(r);return{draws,tris:Math.round(tris),bad:bad||F.bad,figs:F.n}};
const snap=()=>{figs();const r=scene.getObjectByName('han');const out=[];const walkTree=o=>{if(!o.visible)return;if(o.isMesh||o.isSprite){o.updateWorldMatrix(true,false);const e=o.matrixWorld.elements;out.push((e[12]).toFixed(1)+','+(e[13]).toFixed(1)+','+(e[14]).toFixed(1))}o.children.forEach(walkTree)};if(r&&r.visible)walkTree(r);
  return JSON.stringify({p:['altar','fire','menorah','table','goldAlt','parochet'].map(k=>HANP[k].visible),grp:Object.keys(GRP).map(k=>GRP[k].visible?1:0).join(''),jer:JER.cleared.length+','+JER.opened.length,fov:camera.fov,ash:tapuachM.visible,ark:ARKG.visible,per:curPer,lbl:lblMode,hour:LIFE.hour,debris:HANP.soreg.items.map(i=>i.debris.visible),doors:DOORS.map(d=>d.open.length),out:out.sort().join(';')})};
/* כמה גופים של השלב נמצאים בתוך שדה הראייה */
const inView=(far=420)=>{camera.updateMatrixWorld();const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let n=0,tot=0;const r=scene.getObjectByName('han'),v=new T.Vector3();
  const walkTree=o=>{if(!o.visible)return;if(o.isMesh){o.updateWorldMatrix(true,false);const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(s.radius<30){tot++;if(f.intersectsSphere(s)&&camera.position.distanceTo(s.center)<far)n++}}o.children.forEach(walkTree)};if(r&&r.visible)walkTree(r);return[n,tot]};
/* ---------- על הדגם: בדיקות גאומטריה בקירוב ---------- */
const geoCam=(pos,tgt)=>{const out=[],x=pos.x,y=pos.y,z=pos.z;if(y>2000)return out;
 const f=JER.floor(x,z);if(y<f+1)out.push(['מצלמה מתחת לקרקע/לרצפה',Math.round(f-y)]);
 const so=JER.solidAt(x,y,z,.8);if(so)out.push(['מצלמה בתוך: '+so]);else{const h=JER.houseAt(x,y,z);if(h)out.push(['מצלמה אולי בתוך בית ('+h+')'])}
 for(let k=.04;k<.86;k+=.01){const X=x+(tgt.x-x)*k,Y=y+(tgt.y-y)*k,Z=z+(tgt.z-z)*k;
  if(JER.floor(X,Z)>Y+1.5){out.push(['הקרקע מסתירה את יעד המצלמה',Math.round(k*100)+'% מהדרך']);break}
  const s=JER.solidAt(X,Y,Z,0);if(s&&k<.75){out.push(['"'+s+'" מסתיר את יעד המצלמה']);break}}
 return out};
const geoPeople=()=>{const out=[],r=scene.getObjectByName('han'),v=new T.Vector3();if(!r)return out;
 const w=o=>{if(!o.visible)return;const kind=o.userData&&o.userData.hk;
  if(kind){o.updateWorldMatrix(true,false);v.setFromMatrixPosition(o.matrixWorld);const x=v.x,y=v.y,z=v.z;if(y<300){const f=JER.floor(x,z),d=y-f,name=kind=='person'?'דמות':kind=='tent'?'אוהל':'בהמה/רכב';
     const onTop=JER.solids().some(s=>x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1&&Math.abs(y-s.y1)<1.6&&JER.shown(s.g))||(x>-43&&x<-9&&z>-60&&z<-26&&Math.abs(y-25)<1.6);
     const at='('+Math.round(x)+','+Math.round(y)+','+Math.round(z)+'; רצפה '+Math.round(f)+')';
     const follows=o.userData.stand;   /* מי שעומד על הקרקע מעצמו (גם על K.ramp) אינו נבדק לגובה */
     if(!follows&&d>2.5&&!onTop)out.push([name+' באוויר',at,d]);else if(!follows&&d<-1.5&&!onTop)out.push([name+' קבור/ה',at,-d]);
     else{const so=JER.solidAt(x,y+1.6,z,0);if(so)out.push([name+' בתוך: '+so,at,0]);else{const h=JER.houseAt(x,y+1.6,z);if(h)out.push([name+' אולי בתוך בית ('+h+')',at,0])}}}
   return}
  o.children.forEach(w)};w(r);return out};
({JER,GRP,setPeriod,geoCam,geoPeople,HAN,SERVICES,HANFIG:typeof HANFIG!='undefined'?HANFIG:null,UI_ICONS:typeof UI_ICONS!='undefined'?UI_ICONS:null,snap,frameStats,inView,camera,controls,DOORS,
 enter(tourIdx,i){SV.S={phase:'run',t:0,playing:true,speed:1,camMode:'follow',drag:false,ut:0};NOW+=10000;HAN.hook(SERVICES[tourIdx].steps[i])},
 at(sec){HAN.time=sec;NOW+=100;SV.S.playing=false;SV.S.phase='run';HAN.tick()},
 exit(){HAN.hook(null)}})`;
let errs=[];
const code=ENV+(FIGS?FIGENV+(fs.existsSync(p.join(root,'src/han_figs_data.js'))?read('src/han_figs_data.js'):'')+read('src/han_figs.js'):'')+read('src/han_data.js')+read('src/han_jer.js')+read('src/han_kit.js')+read('src/han.js')+files(only).map(f=>'{'+read('src/svc/'+f)+'\n}').join('\n')+TEST;
let E;
try{E=vm.runInContext(code,vm.createContext({THREE,console:{log:console.log,warn(){},error:(...a)=>errs.push(a.map(x=>x&&x.stack?x.stack.split('\n').slice(0,4).join(' | '):String(x)).join(' '))}}))}
catch(e){ok(false,'טעינת המנוע והסיורים נכשלה: '+(e.stack||e).toString().split('\n').slice(0,6).join('\n'))}
if(E){
 if(E.HANFIG&&E.HANFIG.guard)E.HANFIG.guard();   /* כמו בדפדפן (setTimeout): אחרי שהסצנות נרשמו */
 E.exit();const base=(()=>{E.enter(0,0);E.at(0);E.exit();return E.snap()})();
 E.SERVICES.forEach((sv,ti)=>{const n=sv.steps.length;ok(sv.hidden===false,sv.id+': צריך להיות גלוי');
  const seen=[];
  for(let i=0;i<n;i++){const st=sv.steps[i].han,id=sv.id+' תחנה '+st.n,dur=st.dur||11;errs=[];
   let maxD=0,maxT=0,viewMin=1e9,cams=[];
   try{E.enter(ti,i);
    for(const k of [0,.15,.4,.65,.9,1.3]){E.at(dur*k);const s=E.frameStats();ok(!s.bad,id+': '+s.bad);maxD=Math.max(maxD,s.draws);maxT=Math.max(maxT,s.tris);
     const c=E.camera.position,t=E.controls.target;ok([c.x,c.y,c.z,t.x,t.y,t.z].every(Number.isFinite),id+': מצלמה לא תקינה');cams.push([c.x,c.y,c.z]);
     if(st.scene){const v=E.inView(E.HAN.scenes[st.scene]&&E.HAN.scenes[st.scene].opt.temple?1500:420);   /* בסצנה על הדגם יש צילומים רחוקים */
if(v[1])viewMin=Math.min(viewMin,v[0])}
     if(st.scene&&E.HAN.scenes[st.scene]&&!E.HAN.scenes[st.scene].opt.temple)ok(c.y>3000.5,id+': המצלמה מתחת לקרקע הסצנה ('+(c.y-3000).toFixed(1)+')')}
    if(!NOGEO&&(!st.scene||(E.HAN.scenes[st.scene]&&E.HAN.scenes[st.scene].opt.temple))){
     const cam=new Map(),ppl=new Map(),add=(M,k,info,val)=>{const o=M.get(k)||{n:0,info,val:val||0};o.n++;if((val||0)>o.val){o.val=val;o.info=info}M.set(k,o)};
     const list=st.cam?(Array.isArray(st.cam)?st.cam:[st.cam]):[],times=[];
     list.forEach((c,j)=>{const t0=c.t||0,t1=j+1<list.length?list[j+1].t:dur;[0,.5,1].forEach(k=>times.push([t0+.02+(t1-t0-.04)*k,j]))});
     for(let k=0;k<=10;k++){const t=dur*k/10;let j=0;while(j+1<list.length&&t>=(list[j+1].t||0))j++;times.push([t,j])}
     times.sort((a,b)=>a[0]-b[0]);
     for(const [t,j] of times){E.at(t);const sh=E.HAN.override?{pos:new THREE.Vector3(...E.HAN.override.pos),tgt:new THREE.Vector3(...E.HAN.override.tgt)}:st.cam?E.HAN.shotAt(st.cam,t,dur):null;
      if(sh)E.geoCam(sh.pos,sh.tgt).forEach(([k,info])=>add(cam,'צילום '+(j+1)+': '+k,'t='+t.toFixed(1)+' pos '+[sh.pos.x,sh.pos.y,sh.pos.z].map(Math.round).join(',')+(info?' · '+info:'')));
      const seenNow={};E.geoPeople().forEach(([k,at,val])=>{seenNow[k]=seenNow[k]||{c:0,at,val};seenNow[k].c++;if(val>seenNow[k].val){seenNow[k].val=val;seenNow[k].at=at}});
      for(const k in seenNow){const o=ppl.get(k)||{n:0,max:0,info:seenNow[k].at,val:0};o.max=Math.max(o.max,seenNow[k].c);if(seenNow[k].val>o.val){o.val=seenNow[k].val;o.info=seenNow[k].at}ppl.set(k,o)}}
     cam.forEach((o,k)=>warn(false,id+' ['+(st.scene||'דגם')+'] '+k+' ('+o.info+')'));
     ppl.forEach((o,k)=>warn(false,id+' ['+(st.scene||'דגם')+'] '+k+' – עד '+o.max+' בו־זמנית, למשל '+o.info))}
    E.at(dur*.5);seen[i]=E.snap()}
   catch(e){ok(false,id+': שגיאה '+(e.stack||e).toString().split('\n').slice(0,5).join(' | '))}
   ok(!errs.length,id+': '+errs[0]);
   warn(maxD<=900,id+': '+maxD+' קריאות ציור (יעד עד 900)');warn(maxT<=450000,id+': '+maxT+' משולשים (יעד עד 450,000)');
   if(st.scene)warn(viewMin>8||viewMin===1e9,id+': המצלמה רואה רק '+viewMin+' גופים באחד הזמנים')}
  for(const i of [n-1,0,Math.floor(n/2),1%n,n-2,0]){if(i<0||!seen[i])continue;try{E.enter(ti,i);E.at((sv.steps[i].han.dur||11)*.5);ok(E.snap()===seen[i],sv.id+' תחנה '+sv.steps[i].han.n+': דילוג נותן מראה שונה מהרצף (התנועה חייבת להיות פונקציה של t בלבד; ב-update אתחלו לפי c.enter)')}catch(e){ok(false,sv.id+': '+e.message)}}
  E.exit();ok(E.snap()===base,sv.id+': יציאה לא מחזירה את הדגם כפי שהיה')})}

if(E&&E.HANFIG){const H=E.HANFIG;H.icons();const tags=E.SERVICES.reduce((a,sv)=>a+sv.steps.length,0),got=Object.keys(E.UI_ICONS||{}).filter(k=>k.startsWith('tag_')).length;
 const kinds={};H.list.forEach(S=>kinds[S.kind]=(kinds[S.kind]||0)+1);ok(H.list.length>0,'han_figs: אף דמות לא קיבלה תמונה');
 console.log('דמויות עם תמונה: '+H.list.length+' ('+Object.entries(kinds).map(a=>a.join(' ')).join(', ')+') · איקוני שלבים: '+got+' מתוך '+tags+' · כרטיסים: '+E.SERVICES.filter(sv=>E.UI_ICONS[sv.id]).length+' מתוך '+E.SERVICES.length)}

/* ---------- 3ב. האטלס (src/han_jer.js) מול קובצי הדגם ---------- */
if(E&&E.JER){const J=E.JER,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 /* חומות: קריאות wallPath של הדגם (הקואורדינטות שם מוכפלות ב-2) */
 const got={},a=JSRC.indexOf("const cW1="),b=JSRC.indexOf('/* ---------- ארמון הורדוס',a);
 try{vm.runInContext(JSRC.slice(a,b),vm.createContext({T:THREE,gWN:'pWN',gW1:'pW1',gW2:'pW2',gW3:'pW3',gE:'env',wallPath:(pts,h,t,every,col,g)=>(got[g||'env']=got[g||'env']||[]).push({h,t,p:pts.map(q=>[q[0]*2,q[1]*2])})}))}catch(e){ok(false,'חומות jerusalem.js: '+e.message)}
 for(const k in J.walls){const w=J.walls[k],m=got[w.grp]||[];ok(same(m.map(q=>q.p),w.paths),'אטלס: תוואי '+k+' שונה מ-jerusalem.js');ok(m.every(q=>q.h===w.h&&q.t===w.t),'אטלס: מידות '+k+' שונות מ-jerusalem.js')}
 /* אזורי הבתים */
 const zg={pUp:'gUp',pLow:'gLow',pOph:'gOph',pNew:'gNew',pTyr:'gTyr'};
 for(const k in J.zones){const m=JSRC.match(new RegExp('(?:const h=scatter\\(([^;]*?)\\);inst\\('+zg[k]+',)|(?:inst\\('+zg[k]+',scatter\\(([^;]*?)\\))'));const v=m?(m[1]||m[2]).split(',').slice(0,4).map(Number):null;ok(v&&same(v,J.zones[k].slice(0,4)),'אטלס: אזור הבתים '+k+' שונה מ-jerusalem.js ('+v+')')}
 ok(/box\(gAkr,60,ay-6,420,130,50,70,/.test(JSRC)&&/box\(gAkr,60,ay\+44,420,100,24,40,/.test(JSRC),'אטלס: מידות החקרא ב-jerusalem.js השתנו');
 /* המרפסת סביב ההר */
 {const m=APPSRC.match(/pc\(-E,E,-E,-250\)[\s\S]*?pc\(250,E,-52,250\);/),L=[];
  if(m)vm.runInContext(m[0],vm.createContext({E:266,pc:(...a)=>L.push(a)}));ok(same(L,J.terrace),'אטלס: המרפסת שונה מ-app.js')}
 /* נקודות, דרכים וצילומים: בתקופה 3 (ימי חנוכה) */
 E.exit();E.setPeriod(3);
 for(const k in J.anchors){const q=J.anchors[k];if(!q.r)continue;const y=J.floor(q.x,q.z)+1.6,so=J.solidAt(q.x,y,q.z)||J.houseAt(q.x,y,q.z);warn(!so,'אטלס: הנקודה '+k+' אינה פנויה ('+so+')')}
 for(const k in J.shots){const c=J.shots[k];if(!c.pos)continue;const w=E.geoCam(new THREE.Vector3(...c.pos),new THREE.Vector3(...c.tgt));warn(!w.length,'אטלס: צילום '+k+': '+w.map(q=>q.join(' ')).join('; '))}
 E.setPeriod(5)}

/* ---------- 4. שילוב בקוד ---------- */
const build=read('build.js'),services=read('src/services.js');
ok((build.match(/'merge','han_data','app'/g)||[]).length===2,'build.js: han_data לפני app בשתי הרשימות');
ok((build.match(/'han_figs','han_jer','han_kit','han','services'/g)||[]).length===2,'build.js: han_figs,han_jer,han_kit,han לפני services בשתי הרשימות');
ok(/HAN\.hook\(null\)/.test(services)&&/HAN\.hook\(st\)/.test(services),'services.js: קריאות HAN.hook');
ok(/HAN\.tick\(\)/.test(read('src/ui.js')),'ui.js: HAN.tick');

console.log((fails?('נכשלו '+fails+' מתוך '+checks+' בדיקות'):('כל '+checks+' הבדיקות עברו'))+(warns?(' · '+warns+' אזהרות'):''));process.exit(fails?1:0);
