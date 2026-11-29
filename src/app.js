'use strict';
/* ===== בית המקדש השני – בניה פרוצדורלית. יחידה אחת = אמה. x=מזרח, z=דרום, y=גובה ===== */
const T=THREE,$=id=>document.getElementById(id);
const ZC=-57.5,YN=6,YI=13.5,YA=16,YH=22;            // ציר המקדש; מפלסים: נשים, ישראל, כהנים, היכל
let _s=11;const rand=()=>(_s=_s*16807%2147483647)/2147483647;
const COL=[],ZN=[],LBL=[],ROOFS=[],GRP={},cols=[],PGS=[];
/* חלקים שמצב חנוכה (src/han.js) מסתיר ומחליף. hanWrap מעביר את מה שנוסף לקבוצה מאז from לתת־קבוצה משלו; רישום ב-GRP כדי שמיזוג הגופים יתבצע בתוכה (המראה לא משתנה) */
const HANP={soreg:{inst:[],items:[]}};
const hanWrap=(key,parent,from)=>{const g=new T.Group();parent.children.slice(from).forEach(o=>g.add(o));parent.add(g);GRP['han_'+key]=g;HANP[key]=g;return g};

/* ---------- renderer / scene ---------- */
/* גרסה קלה (20.11.2026): בלי ירושלים החיה (עוברי אורח, דוכנים, בתים מפורטים), רזולוציה 1 ובקשת מצב חסכוני מהכרטיס. נדלקת אוטומטית אחרי איבוד הקשר WebGL, מכפתור "גרסה קלה" בהודעת השגיאה, או בכתובת ‎?lite=1‎ (ביטול: ‎?lite=0‎). */
const LITE=(()=>{try{if(/[?&]lite=1/.test(location.search))localStorage.setItem('bh_lite','1');if(/[?&]lite=0/.test(location.search))localStorage.removeItem('bh_lite');return localStorage.getItem('bh_lite')==='1'}catch(e){return false}})();
/* יצירת ה-WebGL בעמידות: אם הדפדפן לא מצליח (חסרות הקשרי WebGL, כרטיס עמוס) – ניסיון בלי החלקה/במצב חסכוני, והודעה ברורה לילד + כפתור ניסיון חוזר;
   ואם ההקשר הולך לאיבוד באמצע (זיכרון כרטיס) – הודעה, והדף נטען מחדש אם לא התאושש. */
function glNote(txt,retry){let d=document.getElementById('glnote');if(!d){d=document.createElement('div');d.id='glnote';d.style.cssText='position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(20,18,50,.94);color:#ffe9a0;font:700 22px/1.5 inherit;text-align:center;padding:24px';document.body.appendChild(d)}
 d.innerHTML='<div style="font-size:54px">🕍</div><div></div>'+(retry?'<button style="font:inherit;font-size:20px;border:0;border-radius:26px;padding:12px 28px;background:linear-gradient(160deg,#ffd66b,#d9902a);color:#241a05;cursor:pointer">🔄 לנסות שוב</button>':'')+(retry&&!LITE?'<button id="glLite" style="font:inherit;font-size:17px;border:1px solid #d9a83a;border-radius:26px;padding:9px 22px;background:transparent;color:#ffe9a0;cursor:pointer">🪶 גרסה קלה (מתאימה למחשב חלש)</button>':'');
 d.children[1].textContent=txt;const b=d.querySelector('button');if(b)b.onclick=()=>location.reload();const lb=d.querySelector('#glLite');if(lb)lb.onclick=()=>{try{localStorage.setItem('bh_lite','1')}catch(e){}location.reload()};d.style.display='flex'}
const renderer=(()=>{let r=null,err=null;for(const o of (LITE?[{antialias:false,powerPreference:'low-power'}]:[{antialias:true},{antialias:false},{antialias:false,powerPreference:'low-power'}])){try{r=new T.WebGLRenderer(Object.assign({canvas:$('c')},o));break}catch(e){err=e}}
 if(!r){const ld=document.getElementById('load');if(ld)ld.style.display='none';glNote('התלת־ממד לא נפתח. סגרו לשוניות אחרות ונסו שוב',true);throw err}return r})();
renderer.setPixelRatio(LITE?1:Math.min(devicePixelRatio,1.5));
{let lostT=0;$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();glNote('רגע, התמונה מתאוששת…',false);clearTimeout(lostT);lostT=setTimeout(()=>{try{if(!LITE)localStorage.setItem('bh_lite','1')}catch(x){}glNote('התלת־ממד נעצר. לוחצים ונטען מחדש (בגרסה קלה)',true)},6000)});
 $('c').addEventListener('webglcontextrestored',()=>{clearTimeout(lostT);const d=document.getElementById('glnote');if(d)d.style.display='none'})}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.78;
const scene=new T.Scene();scene.fog=new T.Fog(0xbcd4ec,900,4200);scene.background=new T.Color(0xbcd4ec);
const camera=new T.PerspectiveCamera(55,innerWidth/innerHeight,.3,8000);
const hemi=new T.HemisphereLight(0xbfd8ff,0x8a7a5a,.7);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff0d0,1.2);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-420,right:420,top:420,bottom:-420,near:10,far:2200});sun.shadow.bias=-.0006;sun.shadow.normalBias=.6;
scene.add(sun,sun.target);sun.target.position.set(-40,0,-40);
const grp=n=>{const g=new T.Group();GRP[n]=g;scene.add(g);return g};

/* ---------- טקסטורות פרוצדורליות ---------- */
function cv(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=T.sRGBEncoding;return t}
function blocks(base,joint,rows,sh){return cv(256,256,(c,w,h)=>{c.fillStyle=joint;c.fillRect(0,0,w,h);const rh=h/rows;
 for(let r=0;r<rows;r++){let x=0;while(x<w){let bw=rand()<.5?64:128;if(x+bw>w)bw=w-x;const s=(rand()-.5)*sh;
  c.fillStyle=`rgb(${base[0]+s|0},${base[1]+s|0},${base[2]+s|0})`;c.fillRect(x+2,r*rh+2,bw-3,rh-3);x+=bw}}
 for(let i=0;i<900;i++){c.fillStyle=`rgba(${rand()<.5?'0,0,0':'255,255,255'},${rand()*.07})`;c.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*3)}})}
const tStone=blocks([221,205,170],'#a89878',4,26),tMarble=blocks([244,241,232],'#cfc9bb',2,10),
 tFloor=cv(256,256,(c,w,h)=>{c.fillStyle='#8f836c';c.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const s=(rand()-.5)*8+((i+j)%2?-16:6);c.fillStyle='rgb('+(208+s|0)+','+(192+s|0)+','+(160+s|0)+')';c.fillRect(i*64+1.5,j*64+1.5,61,61)}}),
 tWood=cv(128,128,(c,w,h)=>{c.fillStyle='#6b4a2b';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle=`rgba(${rand()<.5?'30,15,0':'160,110,60'},.25)`;c.fillRect(0,rand()*h,w,1+rand()*2)}}),
 tDirt=cv(256,256,(c,w,h)=>{c.fillStyle='#a99a76';c.fillRect(0,0,w,h);for(let i=0;i<2500;i++){const s=rand()*60-30;c.fillStyle=`rgba(${150+s|0},${135+s|0},${95+s|0},.5)`;c.fillRect(rand()*w,rand()*h,2+rand()*5,2+rand()*5)}}),
 tLat=cv(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#7a5a2a';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke();c.strokeRect(0,0,w,h)}),
 tCurt=cv(64,256,(c,w,h)=>{['#2b5aa8','#f1ead2','#b3262e','#6a2a86'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(0,i*64,w,64)});c.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<w;x+=8)c.fillRect(x,0,3,h)});
const mk=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));
const M={stone:mk(0xffffff,{map:tStone}),marble:mk(0xffffff,{map:tMarble,roughness:.55}),floor:mk(0xffffff,{map:tFloor}),wood:mk(0xffffff,{map:tWood}),
 dirt:mk(0xffffff,{map:tDirt}),gold:mk(0xf0c040,{metalness:.65,roughness:.3,emissive:0x3a2600}),bronze:mk(0x9a6a30,{metalness:.5,roughness:.4}),
 dark:mk(0x2a2118),ash:mk(0x55504a),coal:mk(0x16130f,{roughness:1}),dstone:mk(0x6b6156,{roughness:.9}),plaster:mk(0xf1ece0,{roughness:.9}),red:mk(0x9a3a2a),water:mk(0x3a7fb0,{roughness:.1,metalness:.2}),stoneRaw:mk(0xb9ab8c),
 flame:new T.MeshBasicMaterial({color:0xffa030}),fire2:new T.MeshBasicMaterial({color:0xffe070}),
 curt:mk(0xffffff,{map:tCurt,side:T.DoubleSide}),curt2:mk(0xa4636a,{side:T.DoubleSide,roughness:.95}),leaf:mk(0x6b7a3c),grass:mk(0x8a8a58)};
M.stone.userData.tile=8;M.marble.userData.tile=10;M.floor.userData.tile=16;M.wood.userData.tile=4;M.dirt.userData.tile=40;
/* ==== NZ-MAT-BEGIN: חומרים וטקסטורות לחיל/עזרת נשים/לשכות (נדגמו מהסרטון; RNG פרטי כדי לא לשנות את rand הגלובלי) ==== */
const NZR=(()=>{let s=4242;return()=>(s=s*16807%2147483647)/2147483647})();
{const r=NZR;
 // אבני גזית גדולות: צבע חום־זהוב (#cdba8c), פס אור בקצה עליון/שמאלי וצל תחתון/ימני
 const ashlar=(base,joint,rows,widths,sh)=>cv(256,256,(c,w,h)=>{c.fillStyle=joint;c.fillRect(0,0,w,h);const rh=h/rows;
  for(let k=0;k<rows;k++){let x=0;while(x<w){let bw=widths[r()*widths.length|0];if(x+bw>w-24)bw=w-x;const s=(r()-.5)*sh;
   c.fillStyle='rgb('+(base[0]+s|0)+','+(base[1]+s*.95|0)+','+(base[2]+s*.8|0)+')';c.fillRect(x+1.5,k*rh+1.5,bw-3,rh-3);
   c.fillStyle='rgba(255,246,220,.28)';c.fillRect(x+1.5,k*rh+1.5,bw-3,2);c.fillRect(x+1.5,k*rh+1.5,2,rh-3);
   c.fillStyle='rgba(60,40,10,.22)';c.fillRect(x+1.5,k*rh+rh-4.5,bw-3,3);c.fillRect(x+bw-4.5,k*rh+1.5,3,rh-3);x+=bw}}
  for(let i=0;i<1400;i++){c.fillStyle='rgba('+(r()<.5?'70,50,20':'255,250,230')+','+r()*.08+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}});
 const mkm=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.85,metalness:0},o||{}));   // r128: צבע hex נחשב ליניארי, לכן ממירים מ-sRGB (כדי להתאים לצבעי הסרטון)
 M.nStone=mkm(0xffffff,{map:ashlar([205,186,140],'#85704c',4,[96,128,160],30)});M.nStone.userData.tile=8;
 M.nStoneL=mkm(0xffffff,{map:ashlar([230,219,190],'#9a8a68',4,[96,128,160],16)});M.nStoneL.userData.tile=8;
 // שיש בהיר גדול (לוחות כ-5 אמות, ווריד דק)
 const veins=(c,x,y,s,n,a)=>{for(let k=0;k<n;k++){c.strokeStyle='rgba(150,138,118,'+(a*(.4+r()*.6))+')';c.lineWidth=.7+r()*1.6;c.beginPath();let px=x+r()*s,py=y+r()*s;c.moveTo(px,py);
   for(let j=0;j<4;j++){px+=(r()-.3)*s*.35;py+=(r()-.5)*s*.3;c.lineTo(px,py)}c.stroke()}};
 const marbleTex=cv(512,512,(c,w,h)=>{c.fillStyle='#b4a890';c.fillRect(0,0,w,h);const n=3,s=w/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=(r()-.5)*10;c.fillStyle='rgb('+(214+v|0)+','+(205+v|0)+','+(184+v|0)+')';c.fillRect(i*s+1.5,j*s+1.5,s-3,s-3);veins(c,i*s,j*s,s,6,.3)}});
 M.nFloor=mkm(0xffffff,{map:marbleTex,roughness:.5});M.nFloor.userData.tile=16;
 // רצפת לשכה: שיש + גבול פסיפס (כחול/חום/שמנת) כמו בסרטון
 const mosaic=cv(512,512,(c,w,h)=>{c.fillStyle='#d2c8b0';c.fillRect(0,0,w,h);for(let i=0;i<3;i++)for(let j=0;j<3;j++){c.fillStyle='rgba(0,0,0,'+r()*.05+')';c.fillRect(i*w/3,j*h/3,w/3,h/3);veins(c,i*w/3,j*h/3,w/3,5,.3)}
  c.strokeStyle='#bdb09a';c.lineWidth=2;for(let i=1;i<3;i++){c.beginPath();c.moveTo(i*w/3,0);c.lineTo(i*w/3,h);c.moveTo(0,i*h/3);c.lineTo(w,i*h/3);c.stroke()}
  const bw=34,cs=11,cols=['#c9b17a','#7a4d26','#efe4c8','#51677f'];
  c.fillStyle='#51677f';c.fillRect(0,0,w,bw);c.fillRect(0,h-bw,w,bw);c.fillRect(0,0,bw,h);c.fillRect(w-bw,0,bw,h);
  const cell=(x,y,k)=>{c.fillStyle=cols[k%4];c.fillRect(x,y,cs,cs)};
  for(let x=4;x<w-4;x+=cs){let k=(x/cs|0);cell(x,9,k);cell(x,h-9-cs,k+1);cell(x,9+cs,k+2);cell(x,h-9-2*cs,k+3)}for(let y=4;y<h-4;y+=cs){let k=(y/cs|0);cell(9,y,k);cell(w-9-cs,y,k+1);cell(9+cs,y,k+2);cell(w-9-2*cs,y,k+3)}
  c.strokeStyle='#2f3e52';c.lineWidth=3;c.strokeRect(3,3,w-6,h-6);c.strokeRect(bw,bw,w-2*bw,h-2*bw)});
 M.nMosaic=mkm(0xffffff,{map:mosaic,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 // דלתות זהב מעוטרות (גפנים/רוזטות, כמו בסרטון)
 const doorT=cv(128,256,(c,w,h)=>{c.fillStyle='#b98c34';c.fillRect(0,0,w,h);c.fillStyle='#e0b955';c.fillRect(5,5,w-10,h-10);c.fillStyle='#8f6a22';c.fillRect(9,9,w-18,h-18);c.fillStyle='#c9a24a';c.fillRect(12,12,w-24,h-24);
  c.strokeStyle='#f6e08e';c.lineWidth=3;for(let k=0;k<3;k++){const cy=55+k*70;c.beginPath();c.arc(64,cy,22,0,6.283);c.stroke();for(let p=0;p<8;p++){c.save();c.translate(64,cy);c.rotate(p*.785);c.beginPath();c.ellipse(0,-13,5,9,0,0,6.283);c.stroke();c.restore()}
   c.fillStyle='#8f6a22';c.beginPath();c.arc(64,cy,5,0,6.283);c.fill();c.beginPath();c.arc(30,cy+30,10,.4,4.4);c.stroke();c.beginPath();c.arc(98,cy+30,10,-1.2,2.7);c.stroke()}});
 M.nDoor=mkm(0xffffff,{map:doorT,metalness:.45,roughness:.4,emissive:0x2a1c00});M.nDoor.userData.tile=10;
 M.nGoldD=mkm(0xe6b93c,{metalness:.7,roughness:.28,emissive:0x3a2600,side:T.DoubleSide});
 // חזית לשכה: שלב קשת ("בֵּיי") – טיח שמנת, מסגרת זהב, חלון כחלחל
 M.nBay=mkm(0xffffff,{map:cv(128,256,(c,w,h)=>{c.fillStyle='#e6dcc0';c.fillRect(0,0,w,h);c.fillStyle='#d6caa8';c.fillRect(0,0,12,h);c.fillRect(w-12,0,12,h);c.fillStyle='rgba(120,95,50,.4)';c.fillRect(11,0,2,h);c.fillRect(w-13,0,2,h);
  c.fillStyle='#d3c5a2';c.beginPath();c.arc(64,66,46,Math.PI,0);c.lineTo(110,74);c.lineTo(18,74);c.fill();
  const arch=(R,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(64-R,236);c.lineTo(64-R,80);c.arc(64,80,R,Math.PI,0);c.lineTo(64+R,236);c.closePath();c.fill()};
  arch(40,'#c9a24a');arch(35,'#8e9aa5');const g=c.createLinearGradient(0,45,0,236);g.addColorStop(0,'#b3bfc9');g.addColorStop(1,'#66737f');c.fillStyle=g;c.beginPath();c.moveTo(30,236);c.lineTo(30,80);c.arc(64,80,34,Math.PI,0);c.lineTo(98,236);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.2)';c.fillRect(30,80,34,156);c.fillStyle='#c9a24a';c.fillRect(59,28,10,14);c.fillStyle='#cdbf9d';c.fillRect(20,236,88,10);
  c.strokeStyle='#e9dfc4';c.lineWidth=2;c.beginPath();c.moveTo(64,45);c.lineTo(64,236);c.stroke()}),roughness:.85});
 // גומחה פנימית עם מדפים (כדים / ארגזים)
 const niche=(boxes)=>cv(128,256,(c,w,h)=>{c.fillStyle='#b9b7b1';c.fillRect(0,0,w,h);c.fillStyle='#ece4d0';c.fillRect(3,20,16,h-20);c.fillRect(w-19,20,16,h-20);c.fillStyle='#d6cbb0';c.fillRect(0,14,22,9);c.fillRect(w-22,14,22,9);
  c.fillStyle='#4a3d33';c.beginPath();c.moveTo(24,244);c.lineTo(24,72);c.arc(64,72,40,Math.PI,0);c.lineTo(104,244);c.closePath();c.fill();
  const jar=(x,yb,s,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,yb-12*s,8*s,12*s,0,0,6.283);c.fill();c.fillRect(x-3*s,yb-31*s,6*s,10*s);c.fillRect(x-4.5*s,yb-33*s,9*s,3*s)};
  [92,132,172,212,244].forEach((y,i)=>{c.fillStyle='#eadfc6';c.fillRect(26,y,76,5);
   if(boxes){for(let x=28;x<100;x+=15){if(i==4)break;c.fillStyle=((x/15|0)%2)?'#cbb7a0':'#b69f86';c.fillRect(x,y-27,13,27);c.fillStyle='#7a5a3a';c.fillRect(x+2,y-17,9,3)}}
   else{for(let x=36;x<100;x+=17){if(i==4)break;jar(x,y,.9+r()*.25,r()<.5?'#b5683a':(r()<.5?'#e2d3b3':'#8f4f2c'))}}})});
 M.nNicheJ=mkm(0xffffff,{map:niche(false),roughness:.9});M.nNicheB=mkm(0xffffff,{map:niche(true),roughness:.9});
 // סבכת הסורג: עץ חום כהה בשיבוץ אלכסוני, מסגרת
 const latT=cv(256,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.lineWidth=6;c.strokeStyle='#4a3f2c';for(let i=-70;i<w+70;i+=30){c.beginPath();c.moveTo(i,0);c.lineTo(i+64,h);c.moveTo(i,h);c.lineTo(i+64,0);c.stroke()}
  c.strokeStyle='rgba(180,150,100,.35)';c.lineWidth=1.5;for(let i=-70;i<w+70;i+=30){c.beginPath();c.moveTo(i-1,0);c.lineTo(i+63,h);c.stroke()}c.fillStyle='#4a3f2c';c.fillRect(0,0,w,5);c.fillRect(0,h-5,w,5)});
 M.nLat=new T.MeshBasicMaterial({map:latT,alphaTest:.45,side:T.DoubleSide});   // (Basic: עם Standard + alphaTest הסבכה לא הוצגה)
 // רצועת עיטור (חום־זהב) בראש קירות הלשכות
 M.nBand=mkm(0xffffff,{map:cv(128,32,(c,w,h)=>{c.fillStyle='#7a4a2a';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){c.fillStyle='#d6a640';c.beginPath();c.moveTo(x+8,2);c.lineTo(x+15,16);c.lineTo(x+8,30);c.lineTo(x+1,16);c.fill();c.fillStyle='#3a2414';c.fillRect(x+6,13,4,6)}}),roughness:.8});M.nBand.userData.tile=1.6;
 // ערימות עץ מסוידות: פסים כתומים־חומים (עצי המערכה)
 M.nTimber=mkm(0xffffff,{map:cv(128,64,(c,w,h)=>{c.fillStyle='#8f5222';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=5){c.fillStyle=(y/5|0)%2?'#b87432':'#a8662a';c.fillRect(0,y,w,4)}for(let i=0;i<60;i++){c.fillStyle='rgba(60,30,10,.35)';c.fillRect(r()*w,r()*h,6+r()*14,1)}}),roughness:.9});M.nTimber.userData.tile=4;
 M.nBark=mkm(0x6b5237,{roughness:.95});M.nEnd=mkm(0xcfa56a,{roughness:.8});
 M.nDark=mkm(0x3f3a31,{roughness:.9});          // מעלות החיל (אפור־פחם כמו בסרטון)
 M.nPost=mkm(0xb7ac8d,{roughness:.9});M.nPostL=mkm(0xcfc4a5,{roughness:.9});M.nMerl=mkm(0xd2c096,{roughness:.9});M.nMarb=mkm(0xe6dcc6,{roughness:.55});
 M.nWoodD=mkm(0x5b4630,{roughness:.9});M.nWoodL=mkm(0xd9bf8e,{roughness:.9});M.nWoodBeam=mkm(0x6b4a2b,{roughness:.9});
 M.nFac=mkm(0xe4d9bc,{roughness:.85});M.nPlaster=mkm(0xb2aea8,{roughness:.95});M.nWarm=mkm(0xe9d3a0,{roughness:.9,emissive:0x3a2208});
 M.nMetal=mkm(0x0e0d0c,{metalness:.55,roughness:.45});M.nCoal=mkm(0x120f0c,{roughness:1});M.nRoof=mkm(0x4a4538,{roughness:.8});
 M.nFlame=new T.MeshBasicMaterial({color:new T.Color(0xff7a14).convertSRGBToLinear()});M.nJar=mkm(0xffffff,{roughness:.75});M.nBarrel=mkm(0xffffff,{roughness:.85});M.nRaw=mkm(0x6d6f64,{roughness:.95});
 M.nDome=mkm(0xe6d9b6,{roughness:.85,side:T.DoubleSide});M.nWater=mkm(0x4a93b8,{roughness:.1,metalness:.2});M.nCloth=mkm(0xd8d0bd,{roughness:.95});M.nBlack=mkm(0x1a1816,{roughness:.9});
}
/* ==== NZ-MAT-END ==== */

/* ---------- עזרי בנייה ---------- */
function scaleUV(g,w,h,d,t){const uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*D[f][0]/t,uv.getY(k)*D[f][1]/t)}}
function box(g,cx,y0,cz,w,h,d,m,o={}){if(w<=0||h<=0||d<=0)return;const geo=new T.BoxGeometry(w,h,d);if(m.map)scaleUV(geo,w,h,d,m.userData.tile||8);
 const me=new T.Mesh(geo,m);me.position.set(cx,y0+h/2,cz);me.castShadow=o.ns?false:true;me.receiveShadow=true;me.userData.ns=!!o.ns;g.add(me);
 if(o.c)COL.push([cx-w/2,cx+w/2,cz-d/2,cz+d/2,y0,y0+h]);return me}
// קיר לאורך x (ב-z=fix) או לאורך z (ב-x=fix), עם פתחים
function wall(g,ax,fix,a0,a1,y0,h,t,m,gates=[]){gates=[...gates].sort((p,q)=>p.c-q.c);
 const pc=(s,e,yb,hh,c)=>{if(e-s<.01||hh<=.01)return;const mid=(s+e)/2,L=e-s;ax=='x'?box(g,mid,yb,fix,L,hh,t,m,{c}):box(g,fix,yb,mid,t,hh,L,m,{c})};
 let cur=a0;for(const G of gates){const s=G.c-G.w/2,e=G.c+G.w/2,b=G.b||0;pc(cur,s,y0,h,1);pc(s,e,y0,b,0);pc(s,e,y0+b+G.h,h-b-G.h,0);cur=e;
  if(!G.nd&&h-b-G.h>1.5){ax=='x'?box(g,G.c,y0+b+G.h,fix,G.w+2,1,t+.6,M.gold,{ns:1}):box(g,fix,y0+b+G.h,G.c,t+.6,1,G.w+2,M.gold,{ns:1})}
  if(G.door)ax=='x'?box(g,G.c,y0+b,fix,G.w,G.h,t*.45,M.bronze,{c:1}):box(g,fix,y0+b,G.c,t*.45,G.h,G.w,M.bronze,{c:1})}
 pc(cur,a1,y0,h,1)}
function room(g,x0,x1,z0,z1,y0,h,m,o={}){const t=o.t||1.5,d=o.door,sd=s=>d&&d.side==s?[{c:d.c,w:d.w||6,h:d.h||10,nd:1}]:[];
 wall(g,'x',z0+t/2,x0+t,x1-t,y0,h,t,m,sd('n'));wall(g,'x',z1-t/2,x0+t,x1-t,y0,h,t,m,sd('s'));
 wall(g,'z',x0+t/2,z0,z1,y0,h,t,m,sd('w'));wall(g,'z',x1-t/2,z0,z1,y0,h,t,m,sd('e'));
 if(o.roof){const r=box(g,(x0+x1)/2,y0+h,(z0+z1)/2,x1-x0+.6,1.2,z1-z0+.6,o.rm||M.wood);ROOFS.push(r)}}
function plat(g,x0,x1,z0,z1,Y){box(g,(x0+x1)/2,0,(z0+z1)/2,x1-x0,Y-.3,z1-z0,M.stone);box(g,(x0+x1)/2,Y-.3,(z0+z1)/2,x1-x0,.3,z1-z0,M.floor)}
function stairs(g,sx,sz,dir,w,n,rise,tread,y0,m=M.stone){const dx=dir[0],dz=dir[1];
 for(let i=0;i<n;i++){const L=(n-i)*tread,al=i*tread+L/2,cx=sx+dx*al,cz=sz+dz*al,hh=(i+1)*rise;dx?box(g,cx,y0,cz,L,hh,w,m):box(g,cx,y0,cz,w,hh,L,m)}
 const ex=sx+dx*n*tread,ez=sz+dz*n*tread,r=dx?[Math.min(sx,ex),Math.max(sx,ex),sz-w/2,sz+w/2]:[sx-w/2,sx+w/2,Math.min(sz,ez),Math.max(sz,ez)];
 ZN.push({r,ax:dx?'x':'z',a:dx?sx:sz,ya:y0,b:dx?ex:ez,yb:y0+n*rise})}
function floorY(x,z,r){let y=(x>250||x<-250||z>250||z<-250)?terrH(x,z):0,U=null;for(const q of ZN){if(q.c){const dx=x-q.c[0],dz=z-q.c[1],rr=Math.hypot(dx,dz);if(dx>=0&&rr<=q.R)y=q.ya+(q.yb-q.ya)*Math.min(1,Math.max(0,(q.R-rr)/(q.R-q.rt)));continue}const k=q.r;if(x>=k[0]&&x<=k[1]&&z>=k[2]&&z<=k[3]){let v;if(q.ax){const p=q.ax=='x'?x:z,t=Math.min(1,Math.max(0,(p-q.a)/(q.b-q.a)));v=q.ya+(q.yb-q.ya)*t}else v=q.y;if(q.u){if(r!==undefined)(U||(U=[])).push(v)}else y=v}}
 if(U){let b=null,d=1e9;for(const c of [y].concat(U)){if(c<=r+3.6){const e=Math.abs(c-r);if(e<d){d=e;b=c}}}y=b===null?Math.min(y,...U):b}   // שכבות תת־קרקעיות (ZN עם u:1) נבחרות רק כשמעבירים את מפלס ההולך r; בלי r – רק פני השטח
 return y}
function lbl(t,x,y,z,g,r=250,big){if(!t)return;const el=document.createElement('div');el.className='lbl'+(big?' big':'');el.textContent=typeof nq=='function'?nq(t):t;document.body.appendChild(el);const e={el,x,y,z,g,r,big:big?1:0};LBL.push(e);return e}
const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)};
/* ================= דלתות על צירים: פתוחות/סגורות לפי שעה, נפתחות כשאדם הולך אליהן, וחוסמות את המטייל כשהן סגורות =================
   o: ax = כיוון הכותל ('x'/'z'), fix = מישור הדלת, c = אמצע הפתח, w,h,y, mat, in = לאן נפתחת (±1 בניצב לכותל), one = כנף אחת, swing = זווית (ברבעי מעגל/2), open = [[משעה,עד שעה],…] */
const DOORS=[];
function doorPair(g,o){const t=o.t||.35,leaves=[],sides=o.one?[-1]:[-1,1],lw=o.one?o.w:o.w/2;
 sides.forEach(s=>{const hg=new T.Group(),hinge=o.c+s*o.w/2;
  if(o.ax=='x')hg.position.set(hinge,o.y,o.fix);else hg.position.set(o.fix,o.y,hinge);
  const m=new T.Mesh(new T.BoxGeometry(o.ax=='x'?lw-.04:t,o.h,o.ax=='x'?t:lw-.04),o.mat);
  m.position.set(o.ax=='x'?-s*lw/2:0,o.h/2,o.ax=='x'?0:-s*lw/2);m.castShadow=false;m.receiveShadow=true;hg.add(m);
  [.16,.5,.84].forEach(k=>{const b=new T.Mesh(new T.BoxGeometry(o.ax=='x'?lw*.86:t+.08,.16,o.ax=='x'?t+.08:lw*.86),M.gold);b.position.set(m.position.x,o.h*k,m.position.z);hg.add(b)});
  g.add(hg);leaves.push({hg,th:(o.ax=='x'?1:-1)*o.in*s*Math.PI/2*(o.swing||1)})});
 const d=Object.assign({a:0,near:false,leaves,openNow:false},o);DOORS.push(d);return d}
function doorSet(d,a){d.a=a;d.leaves.forEach(l=>{l.hg.rotation.y=l.th*a})}
const doorOpenAt=(d,h)=>(d.open||[]).some(p=>h>=p[0]&&h<p[1]);
let _drT=0;
function doorsUpdate(dt,h){_drT-=dt;
 if(_drT<=0){_drT=.2;const who=[];
  try{if(typeof SV!='undefined'&&SV.isOpen&&SV.S)for(const k in SV.S.actors){const A=SV.S.actors[k];if(A.root.visible)who.push(A)}}catch(e){}
  try{if(typeof CROWD!='undefined'&&CROWD.walkers)for(const p of CROWD.walkers())if(p.on!==false&&p.sp&&(p.sp.t!='stand'||p.mode!='at'))who.push(p)}catch(e){}
  try{if(typeof walk!='undefined'&&walk)who.push({x:px,z:pz,y:pfl,usr:1})}catch(e){}   // המטייל ברגל: פותח רק דלתות שסומנו usr (שערי הר הבית)
  for(const d of DOORS){d.near=false;if(d.never)continue;
   for(const p of who){if(p.usr&&!d.usr)continue;const al=d.ax=='x'?p.x:p.z,ac=d.ax=='x'?p.z:p.x;if(Math.abs(al-d.c)<d.w/2+.8&&Math.abs(ac-d.fix)<(d.reach||5.5)&&(p.y==null||Math.abs(p.y-d.y)<7)){d.near=true;break}}}}
 for(const d of DOORS){const want=!d.never&&(d.near||doorOpenAt(d,h))?1:0;d.openNow=!!want;
  if(d.a!==want){const step=dt*(d.near?2.6:.7);doorSet(d,want>d.a?Math.min(want,d.a+step):Math.max(want,d.a-step))}}}
/* מטייל ברגל: דלת סגורה חוסמת */
function doorBlocks(x,z,f,r){for(const d of DOORS){if(d.a>.55)continue;const al=d.ax=='x'?x:z,ac=d.ax=='x'?z:x;if(Math.abs(al-d.c)<d.w/2&&Math.abs(ac-d.fix)<(r||1.1)+.2&&f+1<d.y+d.h&&f+4>d.y)return true}return false}
const cyl=(g,x,y,z,r,h,m,seg=16)=>{const me=new T.Mesh(new T.CylinderGeometry(r,r,h,seg),m);me.position.set(x,y+h/2,z);me.castShadow=me.receiveShadow=true;g.add(me);return me};
const sph=(g,x,y,z,r,m)=>{const me=new T.Mesh(new T.SphereGeometry(r,12,8),m);me.position.set(x,y,z);g.add(me);return me};

/* ================= הר הבית ================= */
const gM=grp('mount'),gE=grp('env'),gC=grp('chel'),gN=grp('nashim'),gA=grp('azarah'),gH=grp('hekhal');
/* --- חומרי הר הבית כפי שבסרטון: גזית זהובה (קירות), כותל הרודיאני עם שוליים מסותתים (חומת התמך), מרפסת אבן אפורה, גגות סטיו בהירים --- */
{const r2=(q=>()=>(q=q*16807%2147483647)/2147483647)(4242);
 const ash=(w,h,rows,ws,base,joint,sh,mar)=>cv(w,h,(c)=>{c.fillStyle=joint;c.fillRect(0,0,w,h);const rh=h/rows;
  for(let r=0;r<rows;r++){let x=-(ws[r%ws.length]*r2()|0);while(x<w){const bw=ws[r2()*ws.length|0],s=(r2()-.5)*sh;
   c.fillStyle='rgb('+(base[0]+s|0)+','+(base[1]+s*.92|0)+','+(base[2]+s*.8|0)+')';c.fillRect(x+1.5,r*rh+1.5,bw-3,rh-3);
   if(mar){c.fillStyle='rgba(255,248,225,.24)';c.fillRect(x+1.5,r*rh+1.5,bw-3,mar);c.fillRect(x+1.5,r*rh+1.5,mar,rh-3);
    c.fillStyle='rgba(60,40,10,.22)';c.fillRect(x+bw-1.5-mar,r*rh+1.5+mar,mar,rh-3-mar);c.fillRect(x+1.5+mar,r*rh+rh-1.5-mar,bw-3-mar,mar);
    c.fillStyle='rgba(90,70,35,.10)';c.fillRect(x+4+mar,r*rh+4+mar,bw-8-2*mar,rh-8-2*mar)}
   x+=bw}}
  for(let i=0;i<w*h/90;i++){c.fillStyle='rgba('+(r2()<.5?'40,25,5':'255,245,220')+','+r2()*.08+')';c.fillRect(r2()*w,r2()*h,1+r2()*3,1+r2()*2)}});
 M.herod=mk(0xffffff,{map:ash(512,512,8,[128,192,256],[214,196,156],'#8a7a58',22,7)});M.herod.userData.tile=16;     // כותל: נדבכים של 2 אמות, שוליים מסותתים
 M.wallG=mk(0xffffff,{map:ash(256,256,5,[64,96,128],[229,207,146],'#a3875a',16,0)});M.wallG.userData.tile=8;       // חומת ההר: גזית זהב־חולית (#e8d59d בסרטון)
 M.terr=mk(0xffffff,{map:ash(256,256,4,[96,128,160],[188,171,140],'#7a6c52',26,0),roughness:.95});M.terr.userData.tile=16;   // מרפסת אפורה־חומה סביב החומה
 M.sroof=mk(0xd8d1bf,{roughness:.9});M.merl=mk(0xdcc388)}
box(gM,0,-95,0,500,94.7,500,M.herod);box(gM,0,-.3,0,500,.3,500,M.floor);
wall(gM,'x',-246,-250,250,0,22,8,M.wallG,[{c:-102,w:8,h:15.5,nd:1}]);                       // שער טדי: פתח מחודד (הסרטון), נבנה ב-lishkhot.js; פתוח ליציאת המסיבה
wall(gM,'x',246,-250,250,0,22,8,M.wallG,[{c:10,w:12,h:14},{c:40,w:12,h:14}]);          // שערי חולדה
wall(gM,'z',-246,-242,242,0,22,8,M.wallG,[{c:-100,w:12,h:14},{c:213,w:12,h:14}]);        // שער קיפונוס + פתח אל הסטיו המלכותי מקשת רובינסון
wall(gM,'z',246,-242,242,0,22,8,M.wallG,[{c:ZC,w:12,h:14}]);                            // שער שושן
// מסגרות שערים (עמודי אבן, משקוף, כרכוב וזהב) – מבפנים ומבחוץ (sides: 1 = בחוץ, ‎-1 = בפנים); lv = כנפי זהב פתוחות בתוך המעבר. חזית חולדה בחוץ, שער שושן, שער טדי והדלתות: outer.js
function gateFr(ax,fix,c,w,h,lv,sides=[1,-1]){const o=Math.sign(fix);
 const P=(a,y0,ww,hh,dd,m,sd)=>{const q=fix+o*sd*4.8;ax=='x'?box(gM,a,y0,q,ww,hh,dd,m,{ns:1}):box(gM,q,y0,a,dd,hh,ww,m,{ns:1})};
 sides.forEach(sd=>{[-1,1].forEach(k=>P(c+k*(w/2+1),0,2,h+3,1.6,M.marble,sd));P(c,h+1,w+6,2.2,1.6,M.marble,sd);P(c,h+3.2,w+8,1,2.6,M.marble,sd);P(c,h+4.2,w+6,.4,1.6,M.gold,sd)});
 if(lv)[-1,1].forEach(k=>ax=='x'?box(gM,c+k*(w/2-.4),0,fix,.5,h-.4,5.6,M.gold,{ns:1}):box(gM,fix,0,c+k*(w/2-.4),5.6,h-.4,.5,M.gold,{ns:1}))}
gateFr('x',246,10,12,14,0,[-1]);gateFr('x',246,40,12,14,0,[-1]);gateFr('z',-246,-100,12,14,1);gateFr('z',-246,213,12,14,1);
// מרפסת חיצונית מרוצפת (כמו בסרטון: סרט אבן אפורה־חומה, 16 אמות, סביב החומה) עם שפת אבן נמוכה בהירה; פתוחה במקום הגשרים והמדרגות
{const E=266,pc=(x0,x1,z0,z1)=>{box(gM,(x0+x1)/2,-95,(z0+z1)/2,x1-x0,94.7,z1-z0,M.herod);box(gM,(x0+x1)/2,-.3,(z0+z1)/2,x1-x0,.3,z1-z0,M.terr);ZN.push({r:[x0,x1,z0,z1],y:0})},
 kb=(cx,cz,w,d)=>box(gM,cx,0,cz,w,1.3,d,M.marble,{c:1});
 pc(-E,E,-E,-250);pc(-250,-42,250,E);pc(92,E,250,E);pc(-E,-250,-250,-113);pc(-E,-250,-87,200);pc(250,E,-250,-63);pc(250,E,-52,250);
 kb(0,-E+.6,2*E,1.2);kb(-146,E-.6,208,1.2);kb(179,E-.6,174,1.2);kb(-E+.6,-189.5,1.2,153);kb(-E+.6,56.5,1.2,287);kb(E-.6,-164.5,1.2,203);kb(E-.6,107,1.2,318);
 // שיני חומה (מהסרטון: חומת ההר מוקפת מגדנות) – אינסטנסים על שפת החומה החיצונית והפנימית
 const mg=[];for(let t=-249;t<=249;t+=4.8)[1,-1].forEach(sd=>{const r=sd>0?248.9:243.1;mg.push([t,-r,0],[t,r,0],[-r,t,1],[r,t,1])});
 const im=new T.InstancedMesh(new T.BoxGeometry(2.4,2.3,1.8),M.merl,mg.length),o=new T.Object3D();
 mg.forEach((q,i)=>{o.position.set(q[0],23.15,q[1]);o.rotation.set(0,q[2]?Math.PI/2:0,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.castShadow=im.receiveShadow=true;gM.add(im)}
const gSt=new T.Group();gSt.userData={min:5,max:99};gM.add(gSt);GRP.stoa=gSt;PGS.push(gSt);
// סטווים (יוספוס): עמודים באינסטנסינג
const gap=(v,c)=>Math.abs(v-c)<9;
for(let z=-204;z<=170;z+=8)if(!gap(z,ZC)&&(z<-98||z>-70))[14,30].forEach(o=>cols.push([242-o,z,0,28,1.1,o==14]));   // השדה השישי: השורה הפנימית (הקרובה לחומה) – כותרת גוש פשוטה
for(let z=-204;z<=170;z+=8)if(!gap(z,-100))[14,30].forEach(o=>cols.push([-242+o,z,0,28,1.1,o==14]));
for(let x=-242;x<=242;x+=8)if(!gap(x,-100))[14,30].forEach(o=>cols.push([x,-242+o,0,28,1.1,o==14]));
ROOFS.push(box(gSt,227,28,-152.5,30,1.5,111,M.sroof),box(gSt,227,28,51.5,30,1.5,245,M.sroof),   // בסטיו המזרחי הפסקה ללשכת הסנהדרין הקטנה (outer.js)
box(gSt,-227,28,-17,30,1.5,382,M.sroof),box(gSt,0,28,-227,484,1.5,30,M.sroof));
box(gSt,212,26.4,-152.5,1.6,1.6,111,M.marble,{ns:1});box(gSt,212,26.4,51.5,1.6,1.6,245,M.marble,{ns:1});box(gSt,-212,26.4,-17,1.6,1.6,382,M.marble,{ns:1});box(gSt,0,26.4,-212,484,1.6,1.6,M.marble,{ns:1});   // אפריז לפני העמודים
// הסטיו המלכותי: 4 שורות, בית אמצעי גבוה
[[170,33,1.2],[190,67,1.6],[220,67,1.6],[240,33,1.2]].forEach(([z,h,r])=>{for(let x=-240;x<=240;x+=10)if(!(z>=220&&x>-4&&x<54))cols.push([x,z,0,h,r])});
ROOFS.push(box(gSt,0,33,180,484,1.5,20,M.sroof),box(gSt,0,67,205,484,1.5,30,M.sroof),box(gSt,0,33,231,484,1.5,22,M.sroof));
[[170,31.4],[190,65.4],[220,65.4],[240,31.4]].forEach(([z,y])=>{const sg=z>=220?[[-242,-4],[54,242]]:[[-242,242]];sg.forEach(([a,b])=>box(gSt,(a+b)/2,y,z,b-a,1.6,1.6,M.marble,{ns:1}))});   // אפריז הסטיו המלכותי
for(let x=-240;x<=240;x+=10)[190,220].forEach(z=>{if(!(z==220&&x>-4&&x<54))box(gSt,x,34,z,6,33,1.2,M.marble)});
// (ירושלים והסביבה נבנות ב-jerusalem.js)
// כוכבים
{const p=new Float32Array(1800);for(let i=0;i<600;i++){const a=rand()*6.283,b=Math.acos(rand()),r=5000;p.set([r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const sc=document.createElement('canvas');sc.width=sc.height=32;const sx=sc.getContext('2d'),sg=sx.createRadialGradient(16,16,0,16,16,16);   /* כוכבים: נקודה עגולה רכה (ולא ריבוע לבן) */
 sg.addColorStop(0,'rgba(255,255,255,1)');sg.addColorStop(.22,'rgba(255,255,240,.95)');sg.addColorStop(.55,'rgba(200,215,255,.28)');sg.addColorStop(1,'rgba(200,215,255,0)');sx.fillStyle=sg;sx.fillRect(0,0,32,32);
 var stars=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:9,sizeAttenuation:false,map:new T.CanvasTexture(sc),fog:false,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));scene.add(stars)}

/* ================= החיל והסורג, עזרת נשים, עזרה ================= */
// מפלסים (אזורי רצפה): ברירת מחדל 0
// ריצוף עזרת ישראל וכהנים: שיש שמנת בהיר, אריחי אמה על אמה (דגום מהסרטון)
{let _qf=5;const rf=()=>(_qf=_qf*16807%2147483647)/2147483647;const t=cv(256,256,(c,w,h)=>{c.fillStyle='#d7cab1';c.fillRect(0,0,w,h);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const s=(rf()-.5)*7;c.fillStyle='rgb('+(233+s|0)+','+(221+s|0)+','+(199+s|0)+')';c.fillRect(i*16+.5,j*16+.5,15,15)}
 c.strokeStyle='rgba(150,120,80,.07)';for(let k=0;k<26;k++){c.beginPath();const x=rf()*w,y=rf()*h;c.moveTo(x,y);c.lineTo(x+(rf()-.5)*60,y+(rf()-.5)*60);c.stroke()}});
 M.floorA=mk(0xffffff,{map:t,roughness:.45,metalness:.04});M.floorA.userData.tile=16}
const platA=(x0,x1,z0,z1,Y)=>{box(gA,(x0+x1)/2,0,(z0+z1)/2,x1-x0,Y-.3,z1-z0,M.stone);box(gA,(x0+x1)/2,Y-.3,(z0+z1)/2,x1-x0,.3,z1-z0,M.floorA)};
ZN.push({r:[17,157,-130,15],y:YN},{r:[-180,-4,-130,15],y:YA},{r:[1,17,-130,15],y:YI});
plat(gN,17,157,-130,15,YN);box(gN,87,YN-.01,-57.5,140,.04,145,M.nFloor,{ns:1});platA(-180,-4,-130,15,YA);platA(1,12,-130,15,YI);
const g20=(c,b)=>({c,w:10,h:20,b:b||0});
// חומות: עזרה (גבוהות 40), נשים (40; מזרחית נמוכה 24), חומת ניקנור
wall(gA,'x',-127.5,-180,1,YA,40,5,M.stone,[g20(-151),g20(-121),{c:-76,w:40,h:22,nd:1},{c:-25.5,w:27,h:24,nd:1}]);   // ניצוץ, קרבן (מערבית לבית המוקד), פתח רחב לחצי החיצוני של בית המוקד ופתח לאולם לשכת הגזית (בצפון־מזרח) (lishkhot.js)
wall(gA,'x',-127.5,1,12,YI,42.5,5,M.stone);
wall(gA,'x',12.5,-180,1,YA,40,5,M.stone,[g20(-116),g20(-43),g20(-27),g20(-11)]);      // שער העליון, הדלק, הבכורות והמים (ממערב למזרח)
wall(gA,'x',12.5,1,12,YI,42.5,5,M.stone);
wall(gA,'z',-177.5,-125,10,YA,40,5,M.stone);
wall(gA,'z',14.5,-130,15,0,40,5,M.stone,[{c:ZC-26,w:18,h:12,b:YI,nd:1},g20(ZC,YI),{c:ZC+26,w:18,h:12,b:YI,nd:1}]);   // שער ניקנור + גומחות לשכות פנחס המלביש ועושי החביתין (lishkhot.js)
wall(gN,'x',-127.5,17,157,YN,40,5,M.nStone,[g20(84.5)]);wall(gN,'x',12.5,17,157,YN,40,5,M.nStone,[g20(84.5)]);
wall(gN,'z',154.5,-125,10,YN,24,5,M.nStone,[g20(ZC)]);
// שיני חומה בראש כותלי העזרה (הסרט 04:30, 14:12) – שתי שורות על שפות הכותל
{const mg=[];[['x',-127.5,-180,1,YA+40],['x',12.5,-180,1,YA+40],['z',-177.5,-125,10,YA+40],['x',-127.5,1,12,YI+42.5],['x',12.5,1,12,YI+42.5]].forEach(([ax,fix,a0,a1,top])=>{for(let q=a0+1.2;q<a1-.8;q+=4.8)[-1.6,1.6].forEach(o=>mg.push(ax=='x'?[q,fix+o,0,top]:[fix+o,q,1,top]))});
 const im=new T.InstancedMesh(new T.BoxGeometry(2.4,2.3,1.8),M.stone,mg.length),o=new T.Object3D();
 mg.forEach((q,i)=>{o.position.set(q[0],q[3]+1.15,q[1]);o.rotation.set(0,q[2]?Math.PI/2:0,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.castShadow=im.receiveShadow=true;gA.add(im)}
// אצטבה עם עמודים לאורך הקיר המזרחי של העזרה משני צדי שער ניקנור, עם שני פתחי לשכות מזהב (כמו בהדמיה)
{const z0=-125+8,zs=[];for(let z=z0;z<=2;z+=12.6)if(Math.abs(z-ZC)>14)zs.push(z);
 zs.forEach(z=>{cyl(gA,6,YI,z,.85,12,M.marble,12);COL.push([4.9,7.1,z-1.1,z+1.1,YI,YI+12])});
 // פלינתה מרובעת עם פס זהב, טבעת בסיס, כותרת זהב מדורגת ופס זהב בשפת הגג (הסרט 14:36–14:54, 20:35, 49:24)
 {const o=new T.Object3D(),put=(geo,m,y,rx)=>{const im=new T.InstancedMesh(geo,m,zs.length);zs.forEach((z,i)=>{o.position.set(6,y,z);o.rotation.set(rx||0,0,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.receiveShadow=true;gA.add(im)};
  put(new T.BoxGeometry(2.2,1.5,2.2),M.marble,YI+.75);put(new T.BoxGeometry(2.3,.2,2.3),M.gold,YI+1.6);put(new T.TorusGeometry(.9,.14,6,16),M.gold,YI+1.84,Math.PI/2);
  put(new T.CylinderGeometry(1.15,.88,.9,14),M.gold,YI+11.55);put(new T.TorusGeometry(.92,.12,6,16),M.gold,YI+10.9,Math.PI/2);
  [[-125,ZC-14],[ZC+14,10]].forEach(([p,q])=>box(gA,5.76,YI+12.45,(p+q)/2,.12,.35,q-p,M.gold,{ns:1}))}
 ROOFS.push(box(gA,8.9,YI+12,(-125+ZC-14)/2,6.2,1.6,ZC-14+125,M.marble),box(gA,8.9,YI+12,(ZC+14+10)/2,6.2,1.6,10-ZC-14,M.marble),box(gA,5.8,YI+12,-121.9,12,1.6,6.2,M.marble),box(gA,5.8,YI+12,6.9,12,1.6,6.2,M.marble));
 lbl('לשכות פנחס המלביש ועושי החביתין',11,YI+13,ZC,'azarah',140)}
 // מעקה אדום בשפת גג האכסדרה, וחלונות קטנים במסגרת זהב בצד עזרת הנשים (הסרט 30:42–30:48)
{const red=mk(0x8c2b22,{roughness:.8}),ps=[];[[-125,ZC-14],[ZC+14,10]].forEach(([p,q])=>{box(gA,5.9,YI+14.9,(p+q)/2,.25,.22,q-p,red,{ns:1});for(let z=p+.6;z<q;z+=1.2)ps.push(z)});
 const im=new T.InstancedMesh(new T.BoxGeometry(.18,1.3,.18),red,ps.length),o=new T.Object3D();ps.forEach((z,i)=>{o.position.set(5.9,YI+14.25,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});gA.add(im);
 [-15,-10.5,10.5,15].forEach(d=>{box(gN,17.08,YN+9,ZC+d,.16,1.9,1.5,M.gold,{ns:1});box(gN,17.18,YN+9.2,ZC+d,.06,1.5,1.1,M.dark,{ns:1})})}
// שערי העזרה בצפון ובדרום: מעלות רחבות מן החיל, שער עם פרוכת אחת אסופה לצד וקשורה בטבעת זהב (הסרט 17:40–19:10); בצפון נאספת למערב ובדרום למזרח
{const cm=mk(0x6a2438,{side:T.DoubleSide,roughness:.92}),cg=new T.PlaneGeometry(10,19,20,16),cp=cg.attributes.position,rg=new T.TorusGeometry(.75,.14,6,14);
 for(let i=0;i<cp.count;i++){const u=(cp.getX(i)+5)/10,v=(cp.getY(i)+9.5)/19,w=v>.34?.2+.8*Math.pow((v-.34)/.66,.7):.2+.22*(1-v/.34);cp.setX(i,-5+u*10*w);cp.setZ(i,Math.sin(u*Math.PI*14)*.14)}
 cg.computeVertexNormals();
 [[-151,'n','שער הניצוץ'],[-121,'n','שער הקרבן'],[-116,'s','שער העליון'],[-43,'s','שער הדלק'],[-27,'s','שער הבכורות'],[-11,'s','שער המים']].forEach(([gx,sd,nm])=>{const n=sd=='n',sx=n?1:-1,z=n?-130.2:15.2;
  stairs(gC,gx,n?-154:39,[0,n?1:-1],16,32,.5,.75,0,M.nDark);
  const c=new T.Mesh(cg,cm);c.position.set(gx,YA+9.5,z);c.scale.x=sx;gA.add(c);
  const r=new T.Mesh(rg,M.gold);r.position.set(gx-sx*4,YA+6.5,z);gA.add(r);
  lbl(nm,gx,YA+24,n?-134:19,'azarah',150)})}
// פתחו של בית המוקד אל החיל (מידות א:ז; רמב״ם בית הבחירה ה:ט): גרם מן החיל אל הדלת שבפאה הצפונית של החצי החיצוני
stairs(gC,-76,-163,[0,1],8,32,.5,.75,0,M.nDark);
// מגדל הניצוץ, חדר עליון ומעלות מסתלסלות: lishkhot.js
// מעלות: י״ב בחיל אל עזרת נשים (חצי אמה רום ושלח, מידות ב:ג), ט״ו אל ניקנור. במזרח ובדרום – גרם רציף ובהיר לכל אורך הכותל בקצוות מדורגים (הסרטון 06:55, 08:10); בצפון – גרם צר עם מעקה
stairs(gC,84.5,-136,[0,1],16,12,.5,.5,0,M.nDark);
rep(12,i=>{const d=(12-i)*.5,h=(i+1)*.5;box(gC,157+d/2,0,-57.5,d,h,145-i,M.nStoneL);box(gC,87,0,15+d/2,140-i,h,d,M.nStoneL)});
ZN.push({r:[157,163,-130,15],ax:'x',a:163,ya:0,b:157,yb:YN},{r:[17,157,15,21],ax:'z',a:21,ya:0,b:15,yb:YN});
// ט״ו מעלות חצי־עגולות לפני שער ניקנור (כמו בהדמיה בסרטון): רדיוס 15 עד רחבה עליונה ברדיוס 4
{const cx=17,R0=15,Rt=4;rep(15,k=>{const r=R0-k*(R0-Rt)/14,h=(k+1)*.5;const m=new T.Mesh(new T.CylinderGeometry(r,r,h,40,1,false,0,Math.PI),M.marble);m.position.set(cx,YN+h/2,ZC);m.castShadow=m.receiveShadow=true;gN.add(m)});
 ZN.push({c:[cx,ZC],R:R0,rt:Rt,ya:YN,yb:YI});
 [-1,1].forEach(sg=>{const c=new T.Mesh(new T.PlaneGeometry(3.2,19),M.curt2);c.position.set(cx+.4,YI+9.5,ZC+sg*(sg<0?4.2:3.4));if(sg<0)c.scale.x=.55;c.rotation.y=Math.PI/2;gN.add(c)})   // הוילון הצפוני אסוף אל המזוזה
 // שני עמודי שיש עם כותרות זהב וקורה מעליהם, משני צדי שער ניקנור (הסרט 30:42)
 ;[-1,1].forEach(sg=>{const x=17.9,z=ZC+sg*6.5;cyl(gN,x,YN,z,1.3,YI-YN+.6,M.marble,14);cyl(gN,x,YN,z,.9,YI-YN+19,M.marble,14);cyl(gN,x,YI+19,z,1.35,1.2,M.gold,14);COL.push([x-.9,x+.9,z-.9,z+.9,YN,YI+19])});
 box(gN,17.7,YI+20.2,ZC,1.8,1.4,16,M.marble,{ns:1});
 // שני פשפשים לשער ניקנור, אחד מימינו ואחד משמאלו (מידות ב:ו)
 [-8.6,8.6].forEach(o=>[[11.88,gA]].forEach(([x,g])=>{box(g,x,YI,ZC+o,.18,5,2,M.nDoor,{ns:1});[-1.15,1.15].forEach(q=>box(g,x,YI,ZC+o+q,.3,5.2,.28,M.gold,{ns:1}));box(g,x,YI+5.1,ZC+o,.3,.35,2.6,M.gold,{ns:1})}));
 // שני עמודים על בסיסים מוזהבים צמודים לשער ניקנור מצד העזרה (הסרט 47:36–48:42)
 [-6.6,6.6].forEach(o=>{box(gA,11.2,YI,ZC+o,1.5,.7,1.5,M.gold);cyl(gA,11.2,YI+.7,ZC+o,.55,19,M.marble,12);cyl(gA,11.2,YI+19.7,ZC+o,.8,.8,M.gold,12);COL.push([10.45,11.95,ZC+o-.75,ZC+o+.75,YI,YI+20])})}
ZN.push({r:[12,17,-130,15],y:YI});
/* ==== NZ-MAIN-BEGIN: החיל, הסורג, מעלות, חומות ושערי עזרת נשים, ארבע לשכות הפינות, מנורות השמחה (לפי הסרטון) ==== */
const lampLights=[];
let simchaShow=()=>{};   // (sukkot, night): רצפת הגזוזטרה ומעקה בסוכות; להבות וסולמות המנורות רק בלילות שמחת בית השואבה (crowd.js)
{
 const gSim=new T.Group(),gLit=new T.Group();gSim.visible=gLit.visible=false;gN.add(gSim,gLit);
 simchaShow=(sukkot,night)=>{gSim.visible=!!sukkot;gLit.visible=!!night};
 /* ---------- רישום מופעים חוזרים (InstancedMesh) ---------- */
 const NZ={},uBox=new T.BoxGeometry(1,1,1);uBox.translate(0,.5,0);
 const reg=(k,geo,mat,sh)=>NZ[k]={geo,mat,list:[],sh:sh!==false};
 const add=(k,x,y,z,sx,sy,sz,rx,ry,rz,col)=>NZ[k].list.push([x,y,z,sx,sy,sz,rx||0,ry||0,rz||0,col]);
 const ens=mk=>{if(!NZ['b_'+mk])reg('b_'+mk,uBox,M[mk])};
 const bx=(mk,x,y,z,sx,sy,sz,ry,col)=>{ens(mk);add('b_'+mk,x,y,z,sx,sy,sz,0,ry||0,0,col)};   // תיבה: y=תחתית
 const lathe=(pts,seg)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg||14);
 reg('jar',lathe([[0,0],[.5,0],[.8,.4],[1,1],[.9,1.6],[.55,2.2],[.4,2.6],[.5,2.75],[.42,2.85]],12),M.nJar);
 reg('barrel',lathe([[0,-1.75],[1.2,-1.75],[1.42,-.9],[1.5,0],[1.42,.9],[1.2,1.75],[0,1.75]],14),M.nBarrel);
 reg('log',new T.CylinderGeometry(.72,.72,1,9),[M.nBark,M.nEnd,M.nEnd]);
 reg('cup',new T.CylinderGeometry(1.1,.32,1.7,12,1,true),M.nGoldD,false);
 reg('flame',new T.ConeGeometry(.5,1.6,6),M.nFlame,false);
 reg('mflame',NZ.flame.geo,M.nFlame,false).g=gLit;reg('mrung',uBox,M.nWoodBeam,false).g=gLit;   // להבות ושלבי הסולמות של מנורות השמחה (לילות סוכות בלבד)
 reg('ball',new T.SphereGeometry(.72,10,8),M.nPostL);
 reg('sdome',new T.SphereGeometry(1,10,6,0,6.2832,0,1.5708),M.nPostL);
 reg('scroll',new T.CylinderGeometry(1,1,1,12),M.nMarb);
 reg('lat',new T.PlaneGeometry(1,1),M.nLat,false);
 reg('bay',new T.PlaneGeometry(4.8,9),M.nBay,false);
 reg('nicheJ',new T.PlaneGeometry(8,11),M.nNicheJ,false);reg('nicheB',new T.PlaneGeometry(8,11),M.nNicheB,false);
 const qq=new T.Quaternion(),vv=new T.Vector3(),ss=new T.Vector3(),ee=new T.Euler(),mm=new T.Matrix4(),cc=new T.Color();
 const flush=()=>{for(const k in NZ){const o=NZ[k],n=o.list.length;if(!n)continue;const im=new T.InstancedMesh(o.geo,o.mat,n);let hc=false;
  o.list.forEach((a,i)=>{mm.compose(vv.set(a[0],a[1],a[2]),qq.setFromEuler(ee.set(a[6],a[7],a[8],'YXZ')),ss.set(a[3],a[4],a[5]));im.setMatrixAt(i,mm);if(a[9]!==undefined)hc=true});
  if(hc)o.list.forEach((a,i)=>im.setColorAt(i,cc.set(a[9]!==undefined?a[9]:0xffffff).convertSRGBToLinear()));
  im.frustumCulled=false;im.userData.st=1;im.castShadow=o.sh;im.receiveShadow=true;(o.g||gN).add(im)}};
 const MESH=(geo,mat,x,y,z,o)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=!(o&&o.ns);m.receiveShadow=true;if(o&&o.r)m.rotation.set(o.r[0],o.r[1],o.r[2]);if(o&&o.s)m.scale.set(o.s[0],o.s[1],o.s[2]);(o&&o.g||gN).add(m);return m};
 const metalD=new T.MeshStandardMaterial({color:0x0b0a09,metalness:.6,roughness:.4,side:T.DoubleSide});
 // סולם עץ: שני קורות + שלבים מופעים; נשען בכיוון ry בזווית tilt
 // rk = מפתח מופעים משלו (סולמות המנורות: גם הקורות במופעים, כדי להוסיף קריאת ציור אחת בלבד)
 const ladder=(x,z,L,tilt,ry,y0,rk)=>{ens('nWoodBeam');[-.65,.65].forEach(o=>{if(rk){add(rk,x+o*Math.cos(ry),y0,z-o*Math.sin(ry),.26,L,.26,tilt,ry,0);return}
   const m=new T.Mesh(new T.BoxGeometry(.26,L,.26),M.nWoodBeam);m.position.set(x+o*Math.cos(ry),y0,z-o*Math.sin(ry));m.rotation.set(tilt,ry,0,'YXZ');m.geometry.translate(0,L/2,0);m.castShadow=true;gN.add(m)});
  const n=Math.floor(L/1.1)-1;
  for(let k=0;k<n;k++){const s=1+k*1.1;add(rk||'b_nWoodBeam',x+Math.sin(tilt)*Math.sin(ry)*s,y0+Math.cos(tilt)*s-.09,z+Math.sin(tilt)*Math.cos(ry)*s,1.3,.18,.18,tilt,ry,0)}};

 /* ---------- רצפת החיל: שיש בהיר מרובע (פס רוחב 10 אמות סביב עזרת נשים והעזרה) ---------- */
 {const ring=(x0,x1,z0,z1)=>box(gC,(x0+x1)/2,0,(z0+z1)/2,x1-x0,.14,z1-z0,M.nFloor,{ns:1});ring(-190,167,-140,-130);ring(-190,167,15,25);ring(-190,-180,-130,15);ring(157,167,-130,15)}

 /* ---------- הסורג: עמודי אבן מרובעים עם כיפת כדור, לוחות סבכה עץ בין העמודים, פרצות מול המעלות ---------- */
 {const PH=2.4,LH=1.45,gp=(g,w=9.2)=>g.map(v=>[v-w,v+w]);   // מול שערי עזרת נשים הפתח צר (כלוח אחד; הסרטון 07:00, 08:15), מול מעלות שערי העזרה – ברוחב המעלות
  const sides=[['x',-140,-190,167,gp([-151,-121,-35.5,-15.5]).concat(gp([84.5],3.5),[[-171.4,-160.2],[-81.6,-70.4]])],['x',25,-190,167,gp([-116,-43,-27,-11]).concat(gp([84.5],3.5),[[-1.8,8.4]])],['z',-190,-140,25,[]],['z',167,-140,25,gp([ZC],3.5)]];
  const SEGS=[];sides.forEach(([ax,fix,a0,a1,gaps],si)=>{const free=[];let cur=a0;gaps.sort((p,q)=>p[0]-q[0]).forEach(g=>{if(g[0]>cur)free.push([cur,g[0]]);cur=g[1]});free.push([cur,a1]);
   free.forEach(([s,e])=>{const L=e-s,n=Math.max(1,Math.round(L/6)),st=L/n;
    for(let i=0;i<=n;i++){const a=s+i*st,x=ax=='x'?a:fix,z=ax=='x'?fix:a;
     bx('nPost',x,0,z,1.1,PH,1.1);bx('nPost',x,0,z,1.5,.45,1.5);bx('nPostL',x,PH,z,1.45,.25,1.45);add('sdome',x,PH+.24,z,.82,.56,.82)}
    for(let i=0;i<n;i++){const m=s+(i+.5)*st,len=st-1.1,x=ax=='x'?m:fix,z=ax=='x'?fix:m,ry=ax=='x'?0:Math.PI/2;
     SEGS.push({side:'nswe'[si],m,x,z,len,ry})}})});
   /* 13 הפרצות (חנוכה, HAN_BREACH): לכל אחת הקטע הרצוף הקרוב ביותר לפתח שמולו, לא צמוד לפרצה אחרת */
   const br=[];if(typeof HAN_BREACH!='undefined')HAN_BREACH.forEach(b=>{let best=null,bd=1e9;SEGS.forEach(q=>{if(q.side!=b.side||q.len<3.5||br.some(o=>o.side==q.side&&Math.abs(o.m-q.m)<9))return;const d=Math.abs(q.m-b.c);if(d<bd){bd=d;best=q}});if(best){best.br=br.length;br.push(best)}});
   SEGS.forEach(q=>{if(q.br!==undefined)return;add('lat',q.x,.45+LH/2,q.z,q.len,LH,1,0,q.ry,0);bx('nWoodD',q.x,LH+.4,q.z,q.len,.3,.42,q.ry);bx('nStoneL',q.x,0,q.z,q.len,.5,.45,q.ry)});
   if(br.length){const R=HANP.soreg,o=new T.Object3D(),im=[[NZ.lat.geo,M.nLat],[uBox,M.nWoodD],[uBox,M.nStoneL]].map(([geo,mat])=>{const x=new T.InstancedMesh(geo,mat,br.length);x.frustumCulled=false;x.castShadow=x.receiveShadow=true;gN.add(x);return x});R.inst=im;
    let hs=23;const hr2=()=>(hs=hs*16807%2147483647)/2147483647;   // מחולל מקומי: לא משנה את הרצף הגלובלי של rand
    br.forEach((q,k)=>{const mats=[[.45+LH/2,q.len,LH,1],[LH+.4,q.len,.3,.42],[0,q.len,.5,.45]].map(([y,sx,sy,sz],j)=>{o.position.set(q.x,y,q.z);o.rotation.set(0,q.ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();const mm2=o.matrix.clone();im[j].setMatrixAt(k,mm2);return mm2});
     const dg=new T.Group();dg.visible=false;dg.position.set(q.x,0,q.z);dg.rotation.y=q.ry;gN.add(dg);const out=q.side=='n'||q.side=='w'?-1:1,sg=out;   // שברים: לוח שנפל, אבנים ושברי מסד
     const fl=new T.Mesh(NZ.lat.geo,M.nLat);fl.scale.set(q.len*.7,LH,1);fl.rotation.set(-Math.PI/2+.12,0,.18);fl.position.set(-q.len*.08,.3,sg*1.4);dg.add(fl);
     for(let i=0;i<12;i++){const s=.35+hr2()*.8,b=new T.Mesh(uBox,i%3?M.nStoneL:M.nPost);b.scale.set(s*1.4,s*.8,s);b.position.set((hr2()-.5)*q.len,.05,(hr2()-.5)*3.4+sg*.4);b.rotation.set((hr2()-.5)*.5,hr2()*6.28,(hr2()-.5)*.5);dg.add(b)}
     const w=new T.Mesh(uBox,M.nWoodD);w.scale.set(q.len*.55,.3,.42);w.position.set(q.len*.14,.55,-sg*.9);w.rotation.set(0,.5,.16);dg.add(w);
     R.items.push({m:mats,debris:dg,x:q.x,z:q.z,side:q.side})})}}   // מתחת לסבכה מסד אבן נמוך ורציף

 /* ---------- מעלות החיל: מדרגות אפורות כהות, אבני־צד מעלות עם מעקה ועמודי־מעקה בעלי כדור ---------- */
 const bal=(sx0,sz0,dir,w,n,rise,tread)=>{const dx=dir[0],dz=dir[1],S=n*tread,H=n*rise,th=Math.atan2(-dz,dx),lx=-dz,lz=dx,D=1;
  [-1,1].forEach(sg=>{const lat=sg*(w/2+.5),sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(S,0);sh.lineTo(S,H+1.7);sh.lineTo(0,rise+1.7);sh.closePath();
   const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}),M.nPostL);m.rotation.y=th;m.position.set(sx0+lx*(lat-D/2),0,sz0+lz*(lat-D/2));m.castShadow=m.receiveShadow=true;gC.add(m);
   const p=(s,l)=>[sx0+dx*s+lx*l,sz0+dz*s+lz*l],a=p(0,lat-D/2),b=p(S,lat+D/2);COL.push([Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]),0,H+1.5]);
   [0,S].forEach(s=>{const q=p(s,lat),hh=s?H+1.7:rise+1.7;bx('nPostL',q[0],0,q[1],1.4,hh+1.1,1.4);add('ball',q[0],hh+1.55,q[1],1,1,1)})})};
 bal(84.5,-136,[0,1],16,12,.5,.5);
 bal(-76,-163,[0,1],8,32,.5,.75);   // גרם בית המוקד אל החיל
 [[-151,'n'],[-121,'n'],[-116,'s'],[-43,'s'],[-27,'s'],[-11,'s']].forEach(([gx,sd])=>bal(gx,sd=='n'?-154:39,[0,sd=='n'?1:-1],16,32,.5,.75));

 /* ---------- שערי עזרת נשים: מסגרת אבן, כותרת וזהב, דלתות זהב מעוטרות פתוחות ---------- */
 const gate=(ax,fix,c,w,h,y0,t)=>{const P=(a,wa,hh,yy,m,o)=>ax=='x'?box(gN,a,yy,fix,wa,hh,t+1.4,m,o):box(gN,fix,yy,a,t+1.4,hh,wa,m,o);
  P(c-w/2-.9,1.8,h+2,y0,M.nStoneL);P(c+w/2+.9,1.8,h+2,y0,M.nStoneL);P(c,w+3.6,2.2,y0+h,M.nStoneL);P(c,w+3.6,.5,y0+h+2.2,M.gold,{ns:1});
  {const inw=ax=='x'?(fix<ZC?1:-1):-1;doorPair(gN,{name:'nashim',ax,fix:fix-inw*2.3,c,w,h,y:y0,mat:M.nDoor,in:inw,open:[[4.5,19.5]]})}};
 gate('x',-127.5,84.5,10,20,YN,5);gate('x',12.5,84.5,10,20,YN,5);gate('z',154.5,ZC,10,20,YN,5);

 /* ---------- חומות: מרלונים בחוץ + כרכוב; גזוזטרת הנשים (קורות עץ בולטות + רצפה) ---------- */
 {[['x',-129.4,17,157,YN+40],['x',14.4,17,157,YN+40],['z',156.4,-125,10,YN+24]].forEach(([ax,fix,a0,a1,yt])=>{for(let a=a0+1.2;a<a1;a+=3.1){ax=='x'?bx('nMerl',a,yt,fix,1.7,1.5,1.3):bx('nMerl',fix,yt,a,1.3,1.5,1.7)}});
  box(gN,87,YN+39.3,-127.5,140,.7,5.9,M.nStoneL,{ns:1});box(gN,87,YN+39.3,12.5,140,.7,5.9,M.nStoneL,{ns:1});box(gN,154.5,YN+23.3,-57.5,5.9,.7,135,M.nStoneL,{ns:1});
  // הזיזים בולטים מן הכתלים כל השנה, והקרשים והמעקה מסודרים עליהם רק בסוכות (רש״י סוכה נא ע״ב; הסרט 08:10–10:40)
  for(let i=0;i<11;i++){const x=24+i*12.4;bx('nWoodBeam',x,YN+33.6,-122.4,1.1,1.1,5.4);bx('nWoodBeam',x,YN+33.6,7.4,1.1,1.1,5.4)}
  box(gSim,87,YN+34.7,-123.4,138,.45,3.6,M.nWoodL,{ns:1});box(gSim,87,YN+34.7,8.4,138,.45,3.6,M.nWoodL,{ns:1});box(gSim,87,YN+35.1,-121.7,138,.8,.25,M.nWoodBeam,{ns:1});box(gSim,87,YN+35.1,6.7,138,.8,.25,M.nWoodBeam,{ns:1});
  // גם בכותל המזרחי ("סביב סביב"): נמוך יותר, כי הכותל המזרחי נמוך (מידות ב:ד) – בגובה ראש השער, בלי לעלות מעל ראש הכותל; פער מול השער
  [-120,-108,-96,-84,-71,-65,-50,-44,-31,-19,-7,5].forEach(z=>bx('nWoodBeam',149.4,YN+21.8,z,5.4,1.1,1.1));
  [[-124.5,ZC-7.2],[ZC+7.2,9.5]].forEach(([a,b])=>{box(gSim,150.2,YN+22.9,(a+b)/2,3.6,.4,b-a,M.nWoodL,{ns:1});box(gSim,148.5,YN+23.3,(a+b)/2,.25,.7,b-a,M.nWoodBeam,{ns:1})})}

 /* ---------- מנורות שמחת בית השואבה: עמוד זהב דק, ארבע זרועות מעוקלות וארבעה ספלי שמן בראשה, ובלילות השמחה להבות וארבעה סולמות (סוכה ה:ב) ---------- */
 [[62,-79],[62,-36],[108,-79],[108,-36]].forEach(([x,z])=>{
  cyl(gN,x,YN,z,2.4,.45,M.nGoldD,16);cyl(gN,x,YN+.45,z,1.2,.7,M.nGoldD,12);cyl(gN,x,YN+1.1,z,.5,47.5,M.gold,10);sph(gN,x,YN+47.4,z,.95,M.gold);
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const cu=new T.QuadraticBezierCurve3(new T.Vector3(x,YN+47.2,z),new T.Vector3(x+a*3.2,YN+45.6,z+b*3.2),new T.Vector3(x+a*5,YN+49.3,z+b*5));
   MESH(new T.TubeGeometry(cu,10,.17,5),M.gold,0,0,0,{ns:1});add('cup',x+a*5,YN+49.9,z+b*5,1,1,1);add('mflame',x+a*5,YN+51.3,z+b*5,.9,.9,.9);
   ladder(x+a*8.6,z+b*8.6,49,.067,Math.atan2(-a,-b),YN,'mrung')});
  const l=new T.PointLight(0xffb060,1.2,110);l.position.set(x,YN+55,z);gN.add(l);lampLights.push(l)});

 /* ---------- ארבע הלשכות (40×40): חזיתות קשתות, פס עיטור, ריצוף פסיפס, תכולה ---------- */
 const jc=[0xb5683a,0xe2d3b3,0xa65a30,0xd9c9a3,0x8f4f2c];
 // עמודים צמודי קיר בין הקשתות, עם טבעות זהב (הסרט 08:45, 09:50); בטנה אפורה־כחלחלה בלשכת המצורעים; ריצוף שיש עם מעוין זהב בלשכת העצים (הסרט 21:24)
 {const g=new T.CylinderGeometry(1,1,1,10);g.translate(0,.5,0);reg('hcol',g,M.nMarb);reg('hring',g,M.nGoldD,false)}
 const hcol=(x,z)=>{add('hcol',x,YN+1.3,z,.45,11.4,.45);add('hring',x,YN+1.3,z,.6,.35,.6);add('hring',x,YN+12.7,z,.62,.5,.62)};
  const nzm=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.85,metalness:0},o));   // כמו mkm שבבלוק החומרים
 const mBlueG=nzm(0xa9b2b8,{roughness:.95});
 const mWoodFl=nzm(0xffffff,{roughness:.45,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:cv(128,128,(c,w,h)=>{c.fillStyle='#b9b6ae';c.fillRect(0,0,w,h);c.fillStyle='#dedbd2';c.fillRect(1,1,w-2,h-2);
  c.strokeStyle='rgba(110,112,116,.35)';c.lineWidth=1.5;[[8,20,60,48,118,40],[30,118,52,80,96,92],[70,6,82,34,122,60]].forEach(p=>{c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[2],p[3],p[4],p[5]);c.stroke()});
  c.fillStyle='#c79a34';[[0,0],[w,0],[0,h],[w,h]].forEach(([x,y])=>{c.beginPath();c.moveTo(x,y-15);c.lineTo(x+15,y);c.lineTo(x,y+15);c.lineTo(x-15,y);c.fill()})})});
 mWoodFl.map.repeat.set(9,9);
 const chamber=CF=>{const xo=CF.xo,sx=CF.sx,zo=CF.zo,sz=CF.sz,HC=14,X=a=>xo+sx*a,Z=b=>zo+sz*b;
  const cb=(a0,b0,y,wa,hb,hh,m,o)=>box(gN,X(a0+wa/2),YN+y,Z(b0+hb/2),wa,hh,hb,m,o);
  const ry1=sx>0?Math.PI/2:-Math.PI/2,ry2=sz>0?0:Math.PI;        // כיווני פנים (נורמל לכיוון מרכז העזרה)
  const lb=(t,a,y,b,r)=>lbl(t,X(a),YN+y,Z(b),'nashim',r||70);
  const jar=(a,y,b,s,i)=>add('jar',X(a),YN+y,Z(b),s,s,s,0,0,0,jc[i%jc.length]);
  const bench=(a,b,len,axis)=>{const al=axis=='a';cb(al?a-len/2:a-.8,al?b-.8:b-len/2,0,al?len:1.6,al?1.6:len,1.5,M.nMarb,{c:1});
   [-1,1].forEach(s=>add('scroll',al?X(a+s*(len/2+.15)):X(a),YN+1.5,al?Z(b):Z(b+s*(len/2+.15)),.62,1.9,.62,al?Math.PI/2:0,0,al?0:Math.PI/2))};
  MESH(new T.PlaneGeometry(38.5,38.5),CF.k=='wood'?mWoodFl:M.nMosaic,X(19.25),YN+.05,Z(19.25),{ns:1,r:[-Math.PI/2,0,0]});     // רצפת פסיפס (בלשכת העצים: שיש ומעוינים)
  // חזית A (מול מרכז העזרה, עם פתח) וחזית B; גובה 14 + כרכוב + פס עיטור + ביסוס
  wall(gN,'z',X(39.25),Math.min(Z(0),Z(40)),Math.max(Z(0),Z(40)),YN,HC,1.5,M.nFac,[{c:Z(19.2),w:8,h:9,nd:1}]);
  wall(gN,'x',Z(39.25),Math.min(X(0),X(38.5)),Math.max(X(0),X(38.5)),YN,HC,1.5,M.nFac);
  cb(37.9,0,HC,3.4,41.2,1,M.nStoneL,{ns:1});cb(0,37.9,HC,41.2,3.4,1,M.nStoneL,{ns:1});cb(38.3,0,HC+1,2.6,41,.25,M.nBand,{ns:1});cb(0,38.3,HC+1,41,2.6,.25,M.nBand,{ns:1});
  cb(40,0,0,.9,40,1.3,M.nStoneL,{ns:1});cb(0,40,0,41,.9,1.3,M.nStoneL,{ns:1});cb(37.9,0,HC-.6,3.1,41.2,.3,M.gold,{ns:1});cb(0,37.9,HC-.6,41.2,3.1,.3,M.gold,{ns:1});
  for(let i=0;i<8;i++){const p=2.4+4.8*i;if(Math.abs(p-19.2)>=4.8)add('bay',X(40.06),YN+6.3,Z(p),1,1,1,0,ry1,0);add('bay',X(p),YN+6.3,Z(40.06),1,1,1,0,ry2,0)}
  // מסגרת הפתח + דלתות זהב מעוטרות פתוחות
  cb(38,14.4,0,2.6,.8,HC,M.nStoneL);cb(38,23.2,0,2.6,.8,HC,M.nStoneL);cb(38,14.4,9,2.6,9.6,1.3,M.nStoneL);cb(38.3,15.2,9,2.2,8,.35,M.gold,{ns:1});
  [15.2,22.8].forEach(b=>cb(37.8,b,0,2.4,.4,8.9,M.nDoor,{ns:1}));   // הצוהר החצי־עגול שמעל הפתח נבנה ב-lishkhot.js (M.fan)
  for(let i=1;i<8;i++){const p=4.8*i;if(Math.abs(p-19.2)>5)hcol(X(40.1),Z(p));hcol(X(p),Z(40.1))}
  // בטנת טיח + גומחות בקירות החיצוניים (נזירים / שמן / מצורעים)
  if(CF.k!='wood'){const ml=CF.k=='lep'?mBlueG:M.nPlaster;cb(0,0,0,.35,38.5,HC,ml,{ns:1});cb(0,0,0,38.5,.35,HC,ml,{ns:1});cb(0,0,HC-.5,2.4,38.5,.5,M.nBand,{ns:1});cb(0,0,HC-.5,38.5,2.4,.5,M.nBand,{ns:1});
   if(CF.k=='naz'){[7.4,19.2,31].forEach((b,i)=>add(i%2?'nicheB':'nicheJ',X(.4),YN+6.3,Z(b),1,1,1,0,ry1,0));[10,29].forEach(a=>add('nicheJ',X(a),YN+6.3,Z(.4),1,1,1,0,ry2,0))}
   // מצורעים ושמנים: מבפנים רואים את חלונות החזית ועמודים צמודים (בשמנים: ארבע הגומחות שבקיר המערבי נבנות עם המדפים)
   if(CF.k=='lep'||CF.k=='oil'){for(let i=0;i<8;i++){const p=2.4+4.8*i;if(Math.abs(p-19.2)>=4.8)add('bay',X(38.45),YN+6.3,Z(p),1,1,1,0,ry1+Math.PI,0);add('bay',X(p),YN+6.3,Z(38.45),1,1,1,0,ry2+Math.PI,0)}
    for(let i=1;i<8;i++){const p=4.8*i;if(Math.abs(p-19.2)>5)hcol(X(38.1),Z(p));hcol(X(p),Z(38.1));if(CF.k=='lep'){hcol(X(.75),Z(p));hcol(X(p),Z(.75))}}}}
  return {X,Z,cb,ry1,ry2,lb,jar,bench}};

 /* ===== לשכת נזירים (דרום־מזרח): קדרת שלמים על האש, שער הנזיר, כירה שנייה, ספסלי שיש, כדים, מעמד גילוח ===== */
 {const c=chamber({k:'naz',xo:152,sx:-1,zo:10,sz:-1}),{X,Z,cb,lb,jar,bench}=c;
  cb(12,12,0,3.5,14,.35,M.nMarb);cb(22.5,12,0,3.5,14,.35,M.nMarb);cb(15.5,12,0,7,3,.35,M.nMarb);cb(15.5,23,0,7,3,.35,M.nMarb);    // שפת שיש מוגבהת סביב בור האש
  box(gN,X(19),YN+.06,Z(19),7,.05,8,M.nCoal,{ns:1});
  box(gN,X(21),YN+.1,Z(19),3.2,1.5,5,M.nRaw,{c:1});box(gN,X(17),YN+.1,Z(19),2.2,1.2,4,M.nRaw,{c:1});
  [[22.9,19,1.5],[22.7,17,1.2],[22.7,21,1.2],[16.2,18.5,1],[19,15.4,1.1],[19,22.6,1]].forEach(([a,b,s])=>add('flame',X(a),YN+.65,Z(b),s,s,s));box(gN,X(22.2),YN+.13,Z(19),1.6,.04,6,M.flame,{ns:1});
  MESH(new T.SphereGeometry(.8,8,6),M.nBlack,X(19),YN+.3,Z(18.2),{ns:1,s:[1,.4,1]});    // שער הנזיר הנשרף
  const cx=X(19),cz=Z(19),cy=YN+4.8;
  MESH(new T.SphereGeometry(3.3,20,10,0,6.2832,1.5708,1.5708),metalD,cx,cy,cz,{s:[1,.82,1]});
  MESH(new T.TorusGeometry(3.3,.25,6,24),M.nMetal,cx,cy,cz,{r:[Math.PI/2,0,0]});
  MESH(new T.CircleGeometry(3.05,20),new T.MeshLambertMaterial({color:new T.Color(0x5a6a70).convertSRGBToLinear()}),cx,cy-.5,cz,{ns:1,r:[-Math.PI/2,0,0]});
  [0,Math.PI/2].forEach(ry=>MESH(new T.TorusGeometry(3.3,.13,5,16,Math.PI),M.nMetal,cx,cy,cz,{ns:1,r:[0,ry,0]}));
  MESH(new T.TorusGeometry(.7,.14,6,12),M.nMetal,cx,cy+3.3,cz,{ns:1,r:[Math.PI/2,0,0]});
  COL.push([cx-3.4,cx+3.4,cz-3.4,cz+3.4,YN,YN+8]);
  {const a=8,b=31;box(gN,X(a),YN,Z(b),4.4,.9,4.4,M.nRaw,{c:1});box(gN,X(a),YN+.9,Z(b),3.2,.1,3.2,M.nCoal,{ns:1});add('flame',X(a),YN+1.7,Z(b),.7,.7,.7);
   MESH(new T.SphereGeometry(1.5,14,8,0,6.2832,1.5708,1.5708),metalD,X(a),YN+3.4,Z(b),{s:[1,.85,1]});MESH(new T.TorusGeometry(1.5,.12,5,16),M.nMetal,X(a),YN+3.4,Z(b),{r:[Math.PI/2,0,0]})}
  [8,20,32].forEach(b=>bench(3.2,b,8,'b'));[14,28].forEach(a=>bench(a,3.2,8,'a'));
  {const a=31,b=9;[[.5,0],[-.25,.43],[-.25,-.43]].forEach(([p,q])=>MESH(new T.CylinderGeometry(.08,.08,2.8,5),M.nMetal,X(a+p),YN+1.4,Z(b+q),{ns:1}));MESH(new T.SphereGeometry(1,12,6,0,6.2832,1.5708,1.5708),M.nBark,X(a),YN+2.8,Z(b),{ns:1,s:[1,.7,1]});bench(a,b+3.5,4,'a')}
  [[2.2,12.6,2],[2.2,26,1],[2.2,37.5,3],[6,2,4],[22,2,0],[34,2,2]].forEach(([a,b,i])=>jar(a,0,b,.55,i));
  lb('קדרת שלמי נזיר על האש',19,9.5,19,90);lb('שער הנזיר נשרף תחת הקדרה',19,3.6,16,55);lb('כירה שנייה (תבשיל)',8,5.5,31,50);lb('מקום הגילוח',31,4.4,9,50);lb('ספסלי הנזירים',3.2,3.4,20,50);lb('כלי חרס בגומחות',2.2,10,19.2,45)}

 /* ===== לשכת העצים (צפון־מזרח): ערימות גזעים, מתקני עץ מסוידים בשורות, שולחן בדיקת תולעים, בולי עץ נשענים ===== */
 {const c=chamber({k:'wood',xo:152,sx:-1,zo:-125,sz:1}),{X,Z,cb,lb}=c;
  const pile=(a0,b0,len,n)=>{for(let r=0;r<n;r++)for(let k=0;k<n-r;k++){const b=b0+.75+r*.75+k*1.5,y=YN+.75+r*1.3;add('log',X(a0+len/2),y,Z(b),1,len,1,0,0,Math.PI/2,[0xffffff,0xe8d8c0,0xcdb8a0][(r+k)%3])}
   [a0+.8,a0+len-.8].forEach(a=>{cb(a-.25,b0-.55,0,.5,.5,5,M.nMarb,{ns:1});cb(a-.25,b0+n*1.5+.55,0,.5,.5,5,M.nMarb,{ns:1})});COL.push([Math.min(X(a0),X(a0+len)),Math.max(X(a0),X(a0+len)),Math.min(Z(b0),Z(b0+n*1.5+.5)),Math.max(Z(b0),Z(b0+n*1.5+.5)),YN,YN+n*1.3+1])};
  pile(1.5,1.5,12.5,6);pile(1.5,29,12.5,6);
  const lean=(a,bBase,L,tilt)=>MESH(new T.CylinderGeometry(.7,.7,L,8),M.nBark,X(a),YN+L/2*Math.cos(tilt),Z(bBase)+L/2*Math.sin(tilt),{r:[tilt,0,0]});
  lean(6,26.4,11,.95);lean(9,12.6,11,-.95);
  [18,29].forEach(a=>{[3,7.6,12.2,27.8,32.4,37].forEach(b=>{bx('nTimber',X(a),YN+.3,Z(b),6.8,2,2.4);bx('nMarb',X(a-3.9),YN,Z(b),.5,3.2,.45);bx('nMarb',X(a+3.9),YN,Z(b),.5,3.2,.45);COL.push([X(a)-3.5,X(a)+3.5,Z(b)-1.3,Z(b)+1.3,YN,YN+2.4])})});
  box(gN,X(8),YN+2.1,Z(19.2),3.2,.35,6.5,M.nWoodL,{c:1});[[-1.2,-2.7],[1.2,-2.7],[-1.2,2.7],[1.2,2.7]].forEach(([p,q])=>box(gN,X(8+p),YN,Z(19.2+q),.4,2.1,.4,M.nWoodBeam,{ns:1}));
  bx('nTimber',X(8),YN+2.45,Z(18),2.4,.4,1.6,.2);bx('nTimber',X(8.2),YN+2.45,Z(21),2,.35,1.5,-.3);
  ladder(X(12.5),Z(13.4),9.4,.34,Math.PI,YN);ladder(X(12.5),Z(27.4),9.4,.34,0,YN);   // סולמות על ערימות הגזעים (הסרט 21:24–23:24)
  lb('ערימות גזעי עצי המערכה',7.5,6.5,8,90);lb('מתקני עץ מסוידים (נבדקו)',23,4.5,12,60);lb('שולחן בדיקת תולעים',8,4.8,19.2,50);lb('בולי עץ נשענים',9,6.5,24,45)}

 /* ===== לשכת המצורעים (צפון־מערב): בית "מקוה טהרה" מקומר, בריכת טבילה, ווי מגבות, כד ושולחן, תנור, ספסלים ===== */
 {const c=chamber({k:'lep',xo:17,sx:1,zo:-125,sz:1}),{X,Z,cb,lb,jar,bench}=c;
  const a0=13,a1=29,b0=10,b1=24,H=11.5,t=1.5,rY=sx=>sx>0?Math.PI/2:-Math.PI/2;
  const wx=(fix,aA,aB)=>wall(gN,'x',Z(fix),Math.min(X(aA),X(aB)),Math.max(X(aA),X(aB)),YN,H,t,M.nStoneL);
  wx(b0+t/2,a0,a1);wx(b1-t/2,a0,a1);
  wall(gN,'z',X(a0+t/2),Math.min(Z(b0),Z(b1)),Math.max(Z(b0),Z(b1)),YN,H,t,M.nStoneL);
  wall(gN,'z',X(a1-t/2),Math.min(Z(b0),Z(b1)),Math.max(Z(b0),Z(b1)),YN,H,t,M.nStoneL,[{c:Z(17),w:4.6,h:7.4,nd:1}]);
  // קמרון מצטלב: שני קמרונות חצי־גליליים ניצבים עם צלעות זהב (הסרט 08:10–09:25)
  {const half=new T.CylinderGeometry(1,1,1,18,1,false,0,Math.PI);half.rotateZ(Math.PI/2);const cross=half.clone();cross.rotateY(Math.PI/2);
   ROOFS.push(MESH(half,M.nDome,X(21),YN+H+.35,Z(17),{s:[16.6,4.4,5]}),MESH(cross,M.nDome,X(21),YN+H+.35,Z(17),{s:[5.5,4.4,14.6]}));
   [1,-1].forEach(sg=>{const pts=[];for(let i=0;i<=12;i++){const q=-1+i/6;pts.push(new T.Vector3(X(21)+q*5.5,YN+H+.45+4.4*Math.sqrt(Math.max(0,1-q*q)),Z(17)+sg*q*5))}ROOFS.push(MESH(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.16,5),M.gold,0,0,0,{ns:1}))});
   ROOFS.push(MESH(new T.SphereGeometry(.55,10,8),M.gold,X(21),YN+H+5.1,Z(17)))}
  box(gN,X(21),YN+H-.1,Z(17),17.4,.5,15.4,M.nStoneL,{ns:1});[0,1,2].forEach(i=>box(gN,X(a1+.5+i*.7),YN,Z(17),1,.34*(3-i),6.4,M.nStoneL,{ns:1}));
  // ראש קשתי מעל הפתח ושני פילסטרים
  MESH(new T.TorusGeometry(2.45,.32,8,20,Math.PI),M.nMarb,X(a1+.12),YN+7.4,Z(17),{r:[0,Math.PI/2,0]});[-2.6,2.6].forEach(o=>box(gN,X(a1+.15),YN,Z(17+o),.5,7.4,.5,M.nMarb,{ns:1}));
  const tx=cv(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#6a5a3a';g.font='bold 40px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('מקוה טהרה',w/2,h/2)});
  MESH(new T.PlaneGeometry(7,1.75),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}),X(a1+.05),YN+10.75,Z(17),{ns:1,r:[0,rY(1),0]});
  [-4.2,4.2].forEach(o=>{MESH(new T.TorusGeometry(1.05,.2,6,16),M.gold,X(a1+.1),YN+6.4,Z(17+o),{ns:1,r:[0,rY(1),0]});MESH(new T.CircleGeometry(.95,16),M.nDark,X(a1+.07),YN+6.4,Z(17+o),{ns:1,r:[0,rY(1),0]})});
  box(gN,X((a0+a1)/2),YN,Z(17),a1-a0-2*t,.12,b1-b0-2*t,M.nWarm,{ns:1});
  const pa=15.5,pb=15;   // בריכת טבילה 8×5 עם שפת שיש ומדרגות כניסה
  cb(pa-1,pb-1,0,10,1,1.5,M.nMarb);cb(pa-1,pb+5,0,10,1,1.5,M.nMarb);cb(pa-1,pb,0,1,5,1.5,M.nMarb);cb(pa+8,pb,0,1,5,1.5,M.nMarb);COL.push([X(pa+1),X(pa+7),Z(pb+.75),Z(pb+4.25),YN,YN+1.5]);   // התנגשות רק סביב המים (שפת השיש לא חוסמת – אחרת הלשכה הקטנה אטומה והפתח המזרחי לא מוביל לשום מקום)
  box(gN,X(pa+4),YN+1.1,Z(pb+2.5),8,.05,5,M.nWater,{ns:1});[0,1,2].forEach(i=>cb(pa+9+i*.7,pb+1,0,.7,3,.4*(3-i),M.nMarb,{ns:1}));
  [0,1,2,3,4,5].forEach(i=>bx('nCloth',X(a0+t+.25),YN+4.5,Z(12.4+i*1.5),.15,2.3,.8,0,[0xd8d0bd,0xbfb49a,0xe6dfce][i%3]));
  box(gN,X(a0+t+.1),YN+7,Z(17),.1,.3,10,M.gold,{ns:1});
  box(gN,X(26),YN,Z(12.6),1.4,2.2,1.4,M.nWoodBeam,{c:1});sph(gN,X(26),YN+2.45,Z(12.6),.28,M.nFlame);jar(27.2,0,12.4,.45,0);
  [[14.8,12.6],[14.8,21.4]].forEach(([a,b])=>{box(gN,X(a),YN+5.3,Z(b),.3,.5,.3,M.gold,{ns:1});add('flame',X(a+.5),YN+6.2,Z(b),.45,.45,.45)});
  box(gN,X(3.5),YN,Z(8),4,2.8,3.6,M.nStoneL,{c:1});box(gN,X(5.55),YN+.7,Z(8),.3,1.4,1.8,M.nBlack,{ns:1});sph(gN,X(3.5),YN+2.8,Z(8),1.7,M.nStoneL).scale.y=.7;
  bench(3.4,17,8,'b');bench(3.4,31,8,'b');bench(10,3.4,8,'a');bench(31,3.4,8,'a');
  [[3.2,2.5,0],[3.2,38,1]].forEach(([a,b,i])=>jar(a,0,b,.55,i));
  lb('מקוה טהרה · בית הטבילה',21,14,17,90);lb('בריכת טבילה',19.5,3.2,17.5,50);lb('ווי בגדים ומגבות',14.7,6.5,17,50);lb('תנור',3.5,5.4,8,40);lb('ספסלי המצורעים',3.4,3.5,17,50)}

 /* ===== לשכת שמן ויין (דרום־מערב): חביות מוערמות, מדפי כדים וארגזי מנחות, שולחן שיש ארוך, סולמות, מדרגות לפתח המערבי ===== */
 {const c=chamber({k:'oil',xo:17,sx:1,zo:10,sz:-1}),{X,Z,cb,lb,jar}=c;
  const bc=[0xa56a3a,0x8a5a30,0xb27a46,0x7a4d28];
  // חביות על מדפי עץ לאורך כל הכותל הדרומי (הסרט 09:50)
  for(let layer=0;layer<3;layer++){const n=10-layer;for(let k=0;k<n;k++){const a=6.2+layer*1.55+k*3.1;add('barrel',X(a),YN+1.5+layer*2.65,Z(1.9),1,1,1,Math.PI/2,0,0,bc[(k+layer)%4])}}
  [2.9,5.55].forEach(y=>cb(5,.5,y,30.5,3,.16,M.nWoodBeam,{ns:1}));for(let a=4.6;a<37;a+=6.2)bx('nWoodBeam',X(a),YN,Z(3.7),.3,8.2,.3);
  COL.push([Math.min(X(4.5),X(36)),Math.max(X(4.5),X(36)),Math.min(Z(0),Z(3.9)),Math.max(Z(0),Z(3.9)),YN,YN+8.4]);
  const shelf=(a,b0)=>{[0,3.2,6.4].forEach(y=>cb(a,b0,y+.1,1.3,6,.3,M.nMarb,{ns:1}));cb(a,b0-.2,0,.4,.4,9.6,M.nMarb,{ns:1});cb(a,b0+5.8,0,.4,.4,9.6,M.nMarb,{ns:1});
   for(let y=0;y<3;y++)for(let k=0;k<4;k++){if((y+k)%3==1)bx('nCloth',X(a+.65),YN+y*3.2+.4,Z(b0+.9+k*1.35),.9,1.6,.9,0,0xcbb7a0);else jar(a+.65,y*3.2+.4,b0+.9+k*1.35,.4,k+y)}
   COL.push([Math.min(X(a),X(a+1.3)),Math.max(X(a),X(a+1.3)),Math.min(Z(b0),Z(b0+6)),Math.max(Z(b0),Z(b0+6)),YN,YN+9.6])};
  // ארבע גומחות מדפים, שתיים מכל צד של הפתח המערבי, ובראש כל אחת קשת (הסרט 09:50)
  [4.4,11,22.2,28.8].forEach(b=>{shelf(.6,b);MESH(new T.TorusGeometry(3,.22,6,18,Math.PI),M.gold,X(1.25),YN+9.7,Z(b+3),{ns:1,r:[0,Math.PI/2,0]})});
  [8,26].forEach(b=>ladder(X(5),Z(b),10,.26,-Math.PI/2,YN));ladder(X(20),Z(6.6),9.2,.38,0,YN);
  // הפתח המערבי: מסגרת, כנפי זהב, ראש קשתי ושלוש מדרגות בפנים (הצוהר נבנה ב-lishkhot.js)
  [17.3,21.1].forEach(b=>cb(.35,b-.25,0,.9,.5,7.6,M.nStoneL,{ns:1}));cb(.35,17,7.6,1,4.4,.7,M.nStoneL,{ns:1});cb(.35,17.55,1.2,.2,3.3,6.4,M.nDoor,{ns:1});
  rep(3,i=>cb(.45+(2-i),17.2,0,1,4,.4*(i+1),M.nMarb,{c:1}));hcol(X(1),Z(17));hcol(X(1),Z(21.4));
  {const a=23,b=19.2;cb(a-1.6,b-9,2.1,3.2,18,.5,M.nMarb,{c:1});[-1,1].forEach(s=>{cb(a-1.4,b+s*8.4-.5,0,2.8,1.1,2.1,M.nMarb,{ns:1});add('scroll',X(a),YN+2.3,Z(b+s*9.4),.65,3.1,.65,0,0,Math.PI/2)});
   [-6,-1.5,2.8,6.6].forEach((o,i)=>jar(a+(i%2?.5:-.5),2.6,b+o,.38,i+1))}
  [[12,10,0],[14,4,1],[6,34,2],[30,6,3],[30,33,4],[19,36,1],[33,24,2]].forEach(([a,b,i])=>jar(a,0,b,.6,i));
  lb('חביות יין ושמן מוערמות',16,8.5,2,80);lb('מדפי כדים וארגזי מנחות (נסכים)',1.2,10.8,16,70);lb('שולחן שיש ארוך',23,5.2,19.2,60);lb('סולמות עץ',5,10.5,16.5,45);lb('פתח מערבי · מדרגות',3,11.5,19.2,60)}

 /* ===== מבנה בעל גג כהה ליד מעלות ניקנור: סנהדרין קטנה שבפתח העזרה (תווית בסרט 11:10; משנה סנהדרין יא:ב) ===== */
 {const x0=17,x1=38,z0=-85,z1=-79,H=9,cx=(x0+x1)/2,cz=(z0+z1)/2;box(gN,cx,YN,cz,x1-x0,H,z1-z0,M.nStoneL,{c:1});box(gN,cx,YN+H,cz,x1-x0+2,.7,z1-z0+2,M.nRoof);box(gN,cx,YN+H+.7,cz,x1-x0-.8,.5,z1-z0-.8,M.nRoof,{ns:1});
  [x0+3,x1-3].forEach(x=>add('bay',x,YN+H*.5+.2,z1+.06,.8,.65,1,0,0,0));
  box(gN,cx,YN,z1+.08,3,5.6,.16,M.nDoor,{ns:1});[-1.8,1.8].forEach(o=>box(gN,cx+o,YN,z1+.12,.5,5.8,.3,M.nMarb,{ns:1}));box(gN,cx,YN+5.6,z1+.12,4.3,.45,.35,M.gold,{ns:1});   // דלת כפולה (הצוהר ב-lishkhot.js)
  lbl('סנהדרין קטנה · עשרים ושלושה',cx,YN+H+4,cz,'nashim',90)}
 /* ===== לשכות כלי השיר תחת עזרת ישראל, פתוחות לעזרת הנשים משני צדי המעלות (מידות ב:ו; הסרט 11:35) ===== */
 [ZC-18,ZC+18].forEach(c=>{[-2.3,2.3].forEach(o=>box(gN,17.5,YN,c+o,1,6.6,.7,M.nStoneL));box(gN,17.7,YN+6.6,c,1.5,.65,5.9,M.nStoneL);box(gN,17.8,YN+7.25,c,1.7,.2,6.2,M.gold,{ns:1});
  box(gN,17.1,YN,c,.2,4.5,3.9,M.nDoor,{ns:1});box(gN,17.23,YN,c,.06,4.5,.12,M.gold,{ns:1});MESH(new T.TorusGeometry(1.75,.2,6,18,Math.PI),M.gold,17.35,YN+4.5,c,{ns:1,r:[0,Math.PI/2,0]});
  [-3,3].forEach(o=>{cyl(gN,18.3,YN,c+o,.28,6.2,M.nMarb,10);cyl(gN,18.3,YN+6.2,c+o,.42,.4,M.gold,10)});COL.push([17,18.7,c-3.4,c+3.4,YN,YN+7.4]);
  lbl('לשכות כלי השיר · תחת עזרת ישראל',19,YN+9,c,'nashim',80)});

 lbl('סורג · עמודי אבן וסבכת עץ',100,4,-140,'chel',140);lbl('מעלות עם מעקה וכדורי אבן',84.5,9,-136,'chel',90);lbl('שתים עשרה מעלות בחיל (מידות ב:ג)',162,8,ZC,'chel',90);lbl('גזוזטרת הנשים (קורות עץ)',87,YN+38,-122,'nashim',230);lbl('שער נשים צפוני · דלתות זהב',84.5,YN+25,-127.5,'nashim',120);lbl('שער נשים דרומי',84.5,YN+25,12.5,'nashim',120);lbl('שער נשים מזרחי',154.5,YN+25,ZC,'nashim',120);
 [[62,-79],[108,-79]].forEach(([x,z])=>lbl('מנורת שמחת בית השואבה · ארבעה גביעי שמן',x,YN+53,z,'nashim',110));
 flush();
}
/* ==== NZ-MAIN-END ==== */
// עזרת ישראל וכהנים – גדר/דוכן
{[1,1,1.5,2,2.5].forEach((h,i)=>box(gA,.5-i,0,-57.5,1,YI+h,145,M.nFloor));   // מעלה גבוהה אמה, ועליה הדוכן בשלוש מעלות של חצי אמה – סך שתי אמות ומחצה מעזרת ישראל (13.5) אל עזרת כהנים (16), לכל רוחב העזרה (מידות ב:ו, ר' אליעזר בן יעקב; הסרט 23:50); הלויים עומדים עליהן
 ZN.push({r:[1,1.8,-130,15],ax:'x',a:1.8,ya:YI,b:1,yb:YI+1},{r:[-.5,1,-130,15],y:YI+1},{r:[-3.5,-.5,-130,15],ax:'x',a:-.5,ya:YI+1,b:-3.5,yb:YA},{r:[-4,-3.5,-130,15],y:YA});lbl('מעלות הדוכן',-1.5,YA+4,ZC-30,'azarah',120)}
box(gA,-10,YA,ZC,.4,.3,125,M.stoneRaw,{ns:1});

/* ---- לשכות העזרה ---- */
// כל לשכות העזרה (בית המוקד, מלח, פרווה, מדיחין, העץ, הגולה, הגזית, אבטינס, בית טבילה, פנחס, חביתין) ושערי הצפון/דרום: src/lishkhot.js

/* ---- המזבח (32×32) והכבש, הכיור, בית המטבחיים – נאמן להדמיית הסרטון (אזור "מזבח וכהנים") ---- */
{const AX=-26,AZ=-43;   // מרכז המזבח (z=-43: מוסט דרומה מן הציר, לפי תרשים התפארת ישראל)
 const RX=[-39,-30,-21,-12],RZ=[-66,-71,-76,-81,-86,-91];   // בית המטבחיים: 4 שורות (מזרח־מערב) x 6 טבעות, צפונית למזבח
 let _qa=19;const rq=()=>(_qa=_qa*16807%2147483647)/2147483647;   // מחולל מקומי: לא משנה את הרצף הגלובלי של rand
 /* --- טקסטורות וחומרים (צבעים דגומים מהפריימים) --- */
 // פס הקישוט של חוט הסיקרא: רקמת צלב פרחונית אדומה־ורודה על סיד לבן
 const tBand=cv(256,64,(c,w,h)=>{c.fillStyle='#f7f0e8';c.fillRect(0,0,w,h);const mo=['..#.#..','.#.#.#.','#..#..#','.##.##.','#..#..#','.#.#.#.','..#.#..'];
  for(let u=0;u<8;u++){mo.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch=='#'){c.fillStyle=(i+j)%2?'#b8453f':'#d9746b';c.fillRect(u*32+i*4,(j+4)*4,4,4)}}));
   c.fillStyle='#c95d55';c.fillRect(u*32+14,22,4,4);for(let x=0;x<32;x+=8){c.fillRect(u*32+x,4,4,4);c.fillRect(u*32+x,56,4,4)}}});
 tBand.repeat.set(12.5,1);
 const tBark=cv(64,64,(c,w,h)=>{c.fillStyle='#2e231a';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.fillStyle=rq()<.5?'rgba(90,60,34,.55)':'rgba(12,8,5,.6)';c.fillRect(rq()*w,0,1+rq()*2,h)}});
 const tPlank=cv(128,128,(c,w,h)=>{c.fillStyle='#8f6d40';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){c.fillStyle='rgba(60,36,14,.55)';c.fillRect(0,y,w,1);c.fillStyle=`rgba(${rq()<.5?'200,160,100':'70,45,20'},${.12+rq()*.15})`;c.fillRect(0,y+1,w,3)}});
 const tRad=cv(128,128,(c,w,h)=>{c.fillStyle='#e0d2b2';c.fillRect(0,0,w,h);c.translate(64,64);for(let i=0;i<32;i++){c.rotate(Math.PI/16);c.fillStyle=i%2?'#cdbb92':'#e6dabc';c.fillRect(0,-1.5,64,3);c.strokeStyle='#b09a70';c.lineWidth=1;c.beginPath();c.moveTo(6,0);c.lineTo(64,0);c.stroke()}});
 const mAlt=mk(0xf4eee4,{roughness:.93}),mRedL=mk(0xb52a28,{roughness:.8}),mBandM=mk(0xffffff,{map:tBand,roughness:.9}),mBark=mk(0xffffff,{map:tBark,roughness:1}),mEnd=mk(0xa88050,{roughness:.9}),
  mAsh=mk(0x050505,{roughness:1}),mSil=mk(0xdde1e6,{metalness:.7,roughness:.28,emissive:0x23262a}),mCu=mk(0xb8782e,{metalness:.65,roughness:.3,emissive:0x2a1608}),
  mIron=mk(0x5b5e63,{metalness:.7,roughness:.45}),mMar=mk(0xe9e4da,{roughness:.5}),mTab=mk(0xdfe4e8,{roughness:.38,metalness:.1}),mWd=mk(0x6a4222,{roughness:.85}),mRope=mk(0xa88c5c,{roughness:1}),
  mFl1=new T.MeshBasicMaterial({color:0xff8a1c,transparent:true,opacity:.84,depthWrite:false}),mFl2=new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.92,depthWrite:false}),
  mEmb=new T.MeshBasicMaterial({color:0xff4a18}),mEmbD=mk(0x241a16),mGlow=new T.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.3,depthWrite:false}),
  mPlank=mk(0xffffff,{map:tPlank,roughness:.9}),mDisc=mk(0xffffff,{map:tRad,roughness:.7});
 mPlank.userData.tile=3;
 const m4=new T.Matrix4(),qq=new T.Quaternion(),ee=new T.Euler(),oo=new T.Object3D();
 /* --- המזבח: יסוד 32×32×1, גוף 30×30×5, סובב 28×28×3, קרנות; הכל סיד לבן --- */
 const _hanA0=gA.children.length;
 const MA=mAlt;box(gA,AX,YA,AZ,30,6,30,MA,{c:1});box(gA,AX,YA,AZ-15.5,32,1,1,MA,{c:1});box(gA,AX-15.5,YA,AZ+.5,1,1,31,MA,{c:1});box(gA,AX,YA+6,AZ,28,3,28,MA,{c:1});   // ליבה 30×30×6; יסוד רק בצפון ובמערב (כל האורך) ובדרום/מזרח אמה אחת בלבד (משנה, מידות ג:א); סובב 28×28×3   // יסוד (אמה), 30×30 (5 אמות), סובב 28×28 (3 אמות): גובה 9 + קרנות
 box(gA,AX,YA+4.93,AZ,30.06,.14,30.06,mRedL,{ns:1});                                                                  // חוט הסיקרא האדום – אמה אחת מתחת לסובב = חצי גובה המזבח (קונטרס כלי המקדש, יז), רחב קצת
 [[0,15.03,0],[0,-15.03,Math.PI],[15.03,0,Math.PI/2],[-15.03,0,-Math.PI/2]].forEach(([dx,dz,ry])=>{const m=new T.Mesh(new T.PlaneGeometry(30,.62),mBandM);m.position.set(AX+dx,YA+5.52,AZ+dz);m.rotation.y=ry;gA.add(m)});   // פס קישוט פרחוני מעל החוט (באמה העליונה; ציורים ופרחים לדעת רש"י ותפארת ישראל – המחבר נוטה שלא היו, נשאר מהסרטון)
 // שפה נמוכה סביב המערכה (ללא פתח הכבש) וקרנות חלולות בארבע הפינות
 box(gA,AX,YA+9,AZ-13.85,28,.35,.3,MA,{ns:1});box(gA,AX-11,YA+9,AZ+13.85,6,.35,.3,MA,{ns:1});box(gA,AX+11,YA+9,AZ+13.85,6,.35,.3,MA,{ns:1});box(gA,AX-13.85,YA+9,AZ,.3,.35,27.4,MA,{ns:1});box(gA,AX+13.85,YA+9,AZ,.3,.35,27.4,MA,{ns:1});
 [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{box(gA,AX+a*13.5,YA+9,AZ+b*13.5,1,.83,1,MA,{ns:1});box(gA,AX+a*13.5,YA+9.82,AZ+b*13.5,.56,.04,.56,M.dark,{ns:1})});   // קרנות: אמה על אמה, גובה 5 טפחים (רמב"ם, בית הבחירה ב:ו), חלולות
 /* --- ערימות גזעים (גזעים עגולים עם חתכי עץ בהירים בקצה), דשן ותפוח, גחלים --- */
 const logs=[];
 const stack=(cx,cz,w,L,n,top,win)=>rep(L,l=>{const m=top&&l==L-1?top:n;rep(m,k=>{const o=-w/2+k*w/(m-1)+(rq()-.5)*.08,len=w*(.93+rq()*.1),y=YA+9.25+l*.46,jt=(rq()-.5)*.25;
  if(win&&l<3){   // חלון בצד מזרח להצתה (תמיד ב:ד; הסרט 22:36): בשלוש השכבות התחתונות נשאר חלל
   if(l%2==0&&Math.abs(o)<1.4){logs.push([cx+jt-1.6,y,cz+o,len-3.2,'x']);return}
   if(l%2==1&&o>w/2-3.3){const h=len/2-1.4;[-1,1].forEach(s=>logs.push([cx+o,y,cz+s*(1.4+h/2),h,'z']));return}}
  logs.push(l%2?[cx+o,y,cz+jt,len,'z']:[cx+jt,y,cz+o,len,'x'])})});
 stack(AX+6.4,AZ+5.6,8.4,7,10,15,1);const nBig=logs.length;stack(AX-7.8,AZ+11.2,5,4,9);const nKet=logs.length;stack(AX-7.5,AZ-5.6,3.4,3,6);   // המערכה הגדולה והמערכה השנייה (קטורת)
 const woodSets=[logs.slice(0,nBig),logs.slice(nBig,nKet),logs.slice(nKet)].map(list=>{const mats=[mBark.clone(),mEnd.clone(),mEnd.clone()],lm=new T.InstancedMesh(new T.CylinderGeometry(.23,.23,1,8),mats,list.length);
  list.forEach((L,i)=>{qq.setFromEuler(ee.set(L[4]=='z'?Math.PI/2:0,0,L[4]=='x'?Math.PI/2:0));m4.compose(new T.Vector3(L[0],L[1],L[2]),qq,new T.Vector3(1,L[3],1));lm.setMatrixAt(i,m4)});
  lm.castShadow=true;lm.frustumCulled=false;gA.add(lm);return{lm,mats,base:mats.map(m=>m.color.clone()),n:list.length}})
 {const g=new T.SphereGeometry(1,40,28),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.1*Math.sin(v.x*5.1+v.z*3.7)+.08*Math.cos(v.y*6.3+v.x*4.1)+.06*Math.sin(v.z*9+v.y*5)+.04*Math.sin(v.x*17+v.y*13)+.03*Math.cos(v.z*23+v.x*19);p.setXYZ(i,v.x*k,v.y*k,v.z*k)}g.computeVertexNormals();
  const m=new T.Mesh(g,mAsh);var tapuachM=m;m.scale.set(4.3,2.7,3.9);m.position.set(AX-.5,YA+9.2,AZ+1.2);m.castShadow=true;gA.add(m);if(typeof MERGE!='undefined')MERGE.keep.add(m)}   // התפוח – ערמת דשן שחורה גבשושית
 // המערכה השלישית (קיום האש): ערימת עצים קטנה (woodSets[2]) – כתוויות בסרטון 25:00
 /* --- מצב העצים במערכות לפי שעה (תמיד ב:ב–ה): לילה – נאכלות והולכות; לפני עלות השחר – גחלים ודשן; סידור חדש; שני גזרי עצים בשחר ובין הערביים --- */
 {const bed=(cx,cz,r,n)=>{const im=new T.InstancedMesh(new T.BoxGeometry(.5,.22,.42),mEmb,n);for(let i=0;i<n;i++){oo.position.set(cx+(rq()-.5)*r,YA+9.1+rq()*.16,cz+(rq()-.5)*r);oo.rotation.set(rq()*.6,rq()*3,rq()*.6);oo.scale.setScalar(.6+rq()*.9);oo.updateMatrix();im.setMatrixAt(i,oo.matrix)}im.frustumCulled=false;gA.add(im);return{im,n}},
   beds=[bed(AX+6.4,AZ+5.6,8,70),bed(AX-7.8,AZ+11.2,4.6,28)];
  const two=[-1.3,1.3].map(d=>{const m=new T.Mesh(new T.BoxGeometry(5.6,1,1),mBark);m.position.set(AX+6.4,YA+12.9,AZ+5.6+d);m.castShadow=true;gA.add(m);if(typeof MERGE!='undefined')MERGE.keep.add(m);return m});
  const at=(P,h)=>{for(let i=1;i<P.length;i++)if(h<=P[i][0]){const p=P[i-1],q=P[i];return p[1]+(q[1]-p[1])*(h-p[0])/(q[0]-p[0]||1)}return P[P.length-1][1]};
  HANP.fireParts=[...beds.map(b=>b.im),...two];
  const WB=[[0,.45],[3,.18],[4.5,.12],[4.9,0],[5,0],[5.45,1],[8,.9],[14.2,.65],[14.6,.9],[19,.65],[24,.45]],
   WK=[[0,0],[4.9,0],[5.35,1],[5.9,.12],[8,.05],[14.2,0],[14.5,1],[15.1,.12],[17.6,.05],[19,0],[24,0]],   // המערכה השנייה: עצי תאנה שנעשים מיד גחלים לקטורת (תמיד ב:ה; הסרט 24:50)
   CH=[[0,.45],[4.9,.35],[5,1],[5.45,1],[8,.78],[14.2,.58],[14.6,.82],[19,.58],[24,.45]];
  window.altarState=function(h,fk){h=((h%24)+24)%24;const w=[at(WB,h),at(WK,h),1],c=at(CH,h);
   woodSets.forEach((s,i)=>{s.lm.count=Math.round(w[i]*s.n);s.mats.forEach((m,j)=>m.color.copy(s.base[j]).multiplyScalar(c))});
   beds[0].im.count=Math.round((1-w[0]*.85)*beds[0].n);beds[1].im.count=w[1]>.05||(h>4.9&&h<22)?Math.round((1-w[1]*.85)*beds[1].n):0;
   const log2=(h>=5.4&&h<8)||(h>=14.55&&h<17);two.forEach(m=>m.visible=log2&&w[0]>.7);
   if(tapuachM)tapuachM.scale.y=2.7*at([[0,.88],[4.6,.88],[5.3,1],[24,.88]],h);
   return{w,two:two[0].visible}}}
 /* --- הכבש הגדול (סיד לבן, חלון עגול) ושני כבשים קטנים --- */
 const mRamp=MA.clone();mRamp.side=T.DoubleSide;const mRamp2=mRamp.clone();mRamp2.color.set(0xd9c9a8);   // כבשים: דו־צדדי כדי שהכבש הקטן המערבי לא ייעלם מכל זווית
 const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(30.7,0);sh.lineTo(0,9);const rp=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:16,bevelEnabled:false}),mRamp);
 rp.rotation.y=-Math.PI/2;rp.position.set(AX+8,YA,AZ+15);rp.castShadow=rp.receiveShadow=true;gA.add(rp);
 ZN.push({r:[AX-8,AX+8,AZ+15,AZ+45.7],ax:'z',a:AZ+45.7,ya:YA,b:AZ+15,yb:YA+9});
 {const wd=new T.Mesh(new T.BoxGeometry(.12,1,1),M.dark);wd.position.set(AX-9.04,YA+2,AZ+19);gA.add(wd);[-1,1].forEach(q=>{const f1=new T.Mesh(new T.BoxGeometry(.16,.1,1.2),mIron);f1.position.set(AX-9.05,YA+2+q*.55,AZ+19);gA.add(f1);const f2=new T.Mesh(new T.BoxGeometry(.16,1.2,.1),mIron);f2.position.set(AX-9.05,YA+2,AZ+19+q*.55);gA.add(f2)})}   // הרבובה לפסולי חטאת העוף: חלון אמה על אמה במערב הכבש, בתוך שלוש האמות התחתונות (מדות ג:ג; רמב"ם)
 const tFl=cv(64,128,(c,w,h)=>{c.filter='blur(2.2px)';const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(255,236,130,1)');g.addColorStop(.4,'rgba(255,150,30,.96)');g.addColorStop(.78,'rgba(225,70,10,.62)');g.addColorStop(1,'rgba(200,40,0,0)');c.fillStyle=g;
  c.beginPath();c.moveTo(w/2,0);c.bezierCurveTo(w*.72,h*.3,w*1.02,h*.55,w*.8,h*.82);c.bezierCurveTo(w*.7,h*.98,w*.3,h*.98,w*.2,h*.82);c.bezierCurveTo(-w*.02,h*.55,w*.28,h*.3,w/2,0);c.fill();
  const g2=c.createLinearGradient(0,h,0,h*.45);g2.addColorStop(0,'rgba(255,255,225,.95)');g2.addColorStop(1,'rgba(255,235,130,0)');c.fillStyle=g2;c.beginPath();c.ellipse(w/2,h*.8,w*.2,h*.17,0,0,6.3);c.fill()}),mFlS=new T.SpriteMaterial({map:tFl,transparent:true,depthWrite:false,fog:true});
 var fires=[];const fireAt=(x,z,n,k,y0,tag)=>rep(n,i=>{const f=new T.Group(),w=(5.4-i*.35)*k,h=(6.5+i*.8)*k,sp=new T.Sprite(mFlS);sp.scale.set(w,h,1);sp.position.y=h*.46;f.add(sp);f.position.set(x+(rand()-.5)*3*k,YA+y0-.5*k,z+(rand()-.5)*3*k);f.userData.tag=tag;f.userData.i=i;f.userData.n=n;gA.add(f);fires.push(f)});   // להבות: ספרייטים (מונפשים ב-ui.js)
 fireAt(AX+6.4,AZ+5.6,6,1,12.3,0);fireAt(AX-7.8,AZ+11.2,3,.55,10.9,1);fireAt(AX-7.5,AZ-5.6,2,.4,10.9,2);   // 0=המערכה הגדולה, 1=שנייה (קטורת), 2=שלישית (קיום האש); עוצמתן לפי שעה ויום ב-life.js
 {const x=AX+9.6,z=AZ+5.6;rep(6,i=>{const m=new T.Mesh(new T.BoxGeometry(1.8,.07,.07),mWd);m.position.set(x-.2,YA+9.12+(i%3)*.08,z+(i-2.5)*.22);m.rotation.y=(i-2.5)*.22;gA.add(m)});   // קיסמים בחלון המערכה
  const f=new T.Group(),sp=new T.Sprite(mFlS);sp.scale.set(1,1.3,1);sp.position.y=.6;f.add(sp);f.position.set(x,YA+9.1,z);f.userData.tag=0;f.userData.i=0;f.userData.n=6;gA.add(f);fires.push(f)}   // להבה קטנה בחלון (בלי rand המשותף)
 var altarLight=new T.PointLight(0xff8a30,2,110);altarLight.position.set(AX,YA+14,AZ);gA.add(altarLight);
 [1].forEach(sg=>{const s2=new T.Shape();s2.moveTo(0,0);s2.lineTo(30.7,0);s2.lineTo(13,6);s2.lineTo(0,6);const m=new T.Mesh(new T.ExtrudeGeometry(s2,{depth:1,bevelEnabled:false}),mRamp2);   // רוחב אמה; 13 אמה גג במפלס הסובב ואז ירידה
  m.rotation.y=-Math.PI/2;m.position.set(sg>0?AX+9:AX-8,YA,AZ+15);m.castShadow=m.receiveShadow=true;gA.add(m);COL.push([AX+(sg>0?8:-9),AX+(sg>0?9:-8),AZ+15,AZ+28,YA,YA+6])});
 /* הכבש הקטן המערבי: מתחבר לכבש הגדול (מדרכה במפלס הסובב, גובה 6, ואז רגל א׳ ברצף אחד עם שיפוע הכבש הגדול), ובנקודת הקצה מסתובב 180° כ-V צמוד – רגל ב׳ חוזרת וירדת צפונה אל רצפת העזרה */
 {const zS=AZ+15,zC=AZ+25.3,zA=AZ+35.5,xb=AX-8;
  const mk=(pts,xr)=>{const sh2=new T.Shape();sh2.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)sh2.lineTo(pts[i][0],pts[i][1]);const m=new T.Mesh(new T.ExtrudeGeometry(sh2,{depth:1,bevelEnabled:false}),mRamp2);m.rotation.y=-Math.PI/2;m.position.set(xr,YA,0);m.castShadow=m.receiveShadow=true;gA.add(m);return m};
  mk([[zS,0],[zC,0],[zC,6],[zS,6]],xb);                 // מדרכה במפלס הסובב עד נקודת החיבור
  mk([[zC,0],[zA,0],[zA,3],[zC,6]],xb);                 // רגל א׳: ברצף עם הכבש הגדול (אותו שיפוע) 6→3 דרומה
  mk([[zC,0],[zA,0],[zA,3]],xb-1);                      // רגל ב׳: אחרי הסיבוב, חוזרת צפונה 3→0 עד רצפת העזרה
  ZN.push({r:[AX-9,xb,zS,zC],y:YA+6},{r:[AX-9,xb,zC,zA],ax:'z',a:zA,ya:YA+3,b:zC,yb:YA+6},{r:[AX-10,AX-9,zC,zA],ax:'z',a:zC,ya:YA,b:zA,yb:YA+3})}
 // שני נקבים לשפיכת שיירי הדם: שני פתחים עגולים בפני היסוד, בקרן דרומית־מערבית (כמו בהדמיה – חורים כהים על שפת היסוד ליד פינת המזבח)
 {[AZ+13.3,AZ+14.7].forEach(z=>{const h=new T.Mesh(new T.CircleGeometry(.3,18),M.dark);h.rotation.x=-Math.PI/2;h.position.set(AX-15.5,YA+1.015,z);gA.add(h);
   const r=new T.Mesh(new T.RingGeometry(.3,.42,18),mIron);r.rotation.x=-Math.PI/2;r.position.set(AX-15.5,YA+1.02,z);gA.add(r)});
  lbl('שני נקבים לשפיכת שיירי הדם',AX-15.5,YA+3.2,AZ+14,'azarah',60)}
 // שני נקבים בקרן דרומית־מערבית ושני ספלי כסף
 {const mCup=new T.MeshStandardMaterial({color:0xdde1e6,metalness:.7,roughness:.28,emissive:0x23262a,side:T.DoubleSide}),cg=new T.LatheGeometry([[0,0],[.25,0],[.24,.04],[.07,.09],[.05,.2],[.1,.25],[.05,.3],[.1,.37],[.24,.45],[.29,.58],[.32,.7]].map(q=>new T.Vector2(q[0],q[1])),16);
  [0,1.2].forEach(o=>{box(gA,AX-13.3+o,YA+9,AZ+13.3,.7,.1,.7,M.dark,{ns:1});const x=AX-12.4+o,z=AZ+11.7,sp=new T.Mesh(cg,mCup);sp.position.set(x,YA+9,z);gA.add(sp);
   gA.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.42,.22],[-.1,.46,.42],[-.2,.3,.6],[-.25,.02,.68]].map(q=>new T.Vector3(x+q[0],YA+9+q[1],z+q[2]))),12,.028,5),mCup))});   // שני ספלי כסף (נסוך המים והיין): גביעים על רגל, וחוטם דק יורד אל משטח המזבח (סוכה ד:ט; הסרט 48:00)
  const salt=mk(0xf6f6f2,{roughness:1}),sg=new T.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),pile=(x,y,z,r,rx)=>{const m=new T.Mesh(sg,salt);m.scale.set(r,r*.5,r);m.position.set(x,y,z);m.rotation.x=rx||0;gA.add(m)};
  pile(AX-10.2,YA+9,AZ+12.2,.4);pile(AX+6.6,YA+9*(45.7-30)/30.7,AZ+30,.7,Math.atan(9/30.7));lbl('מלח על הכבש (מנחות כא:)',AX+6.6,YA+7,AZ+30,'azarah',50)}
 /* כל המזבח (כולל הכבשים) בתת־קבוצה, והאש, העצים והדשן בתת־קבוצה פנימית – למצבי חנוכה */
 hanWrap('altar',gA,_hanA0);{const f=new T.Group();HANP.altar.add(f);HANP.fire=f;[...woodSets.map(s=>s.lm),...HANP.fireParts,tapuachM,...fires].forEach(o=>f.add(o))}
 // אמת המים: תעלה צרה לאורך בסיס המזבח (מערב), מכוסה אריחי אבן; בכמה מקומות הכיסוי פתוח ורואים את המים (הסרט 26:55–27:00)
 {const x=AX-17.4,z0=AZ-16,n=33,open=[5,13,22,28];box(gA,x,YA,z0+n/2,1.06,.006,n,M.dark,{ns:1});box(gA,x,YA+.006,z0+n/2,.7,.006,n-.4,M.water,{ns:1});
  const im=new T.InstancedMesh(new T.BoxGeometry(1,.04,.95),mk(0xb6b1a8,{roughness:.8}),n-open.length),o=new T.Object3D();let k=0;rep(n,i=>{if(open.includes(i))return;o.position.set(x,YA+.03,z0+i+.5);o.updateMatrix();im.setMatrixAt(k++,o.matrix)});im.receiveShadow=true;im.frustumCulled=false;gA.add(im)}
 lbl('המזבח · 32×32',AX,YA+22,AZ,'azarah',320,1);lbl('הכבש הגדול · 32 על 16',AX,YA+8,AZ+31,'azarah',200);lbl('כבש קטן מזרחי',AX+9,YA+7.5,AZ+23,'azarah',90);lbl('כבש קטן מערבי',AX-9,YA+7.5,AZ+23,'azarah',90);lbl('התפוח',AX,YA+13.5,AZ+1.4,'azarah',70);lbl('מערכה גדולה',AX+6.4,YA+17,AZ+5.6,'azarah',110);lbl('מערכה שנייה (קטורת)',AX-7.8,YA+14,AZ+11.2,'azarah',80);lbl('מערכה שלישית – קיום האש',AX-7.5,YA+13,AZ-5.6,'azarah',80);lbl('שני נקבים',AX-13,YA+11,AZ+13,'azarah',70);lbl('אמת המים',AX-17.3,YA+2.5,AZ,'azarah',60);
 /* --- הכיור: גביע נחושת מפוספס, שתים־עשרה ברזים, מכסה מצולע, ומוכני (גלגל וחבל) עם בור --- */
 {const kx=-58,kz=-30,K=new T.Group();   // הכיור: דרומית למעלות האולם ומזרחית לאולם (תרשים התפארת ישראל), x=-58 z=-30
  K.position.set(kx,YA,kz);K.scale.setScalar(.9);gA.add(K);var KIYOR=K;   // הכיור יורד אל הבור בלילה ועולה בבוקר (life.js)
  const cyc=(x,y,z,rt,rb,h,mat,seg=16)=>{const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;K.add(m);return m};
  {const d=new T.Mesh(new T.CylinderGeometry(2.43,2.43,.14,32),mDisc);d.position.set(kx,YA+.07,kz);gA.add(d)}   // רצפת מושב הכיור (דיסקה עם קרניים) – נשארת במקומה כשהכיור זז
  const pr=[[0,.16],[1.5,.16],[1.64,.3],[1.45,.46],[1.05,.66],[.9,.86],[1.2,1.1],[1.62,1.48],[1.9,1.93],[1.94,2.33],[1.77,2.73],[1.4,3.03],[1.14,3.16],[1.22,3.26],[1.12,3.36]].map(([r,y])=>new T.Vector2(r,y));
  const body=new T.Mesh(new T.LatheGeometry(pr,24),mCu);body.castShadow=true;K.add(body);                      // גוף עגול (המפרשים סתמו שהכיור עגול; הקונטרס עמ' פ)
  const beads=new T.InstancedMesh(new T.SphereGeometry(.075,8,6),mCu,46);for(let i=0;i<46;i++){const a=i<28?i/28*6.283:(i-28)/18*6.283,r=i<28?1.97:1.2,y=i<28?2.4:3.46;oo.position.set(Math.cos(a)*r,y,Math.sin(a)*r);oo.rotation.set(0,0,0);oo.scale.setScalar(1);oo.updateMatrix();beads.setMatrixAt(i,oo.matrix)}K.add(beads);   // שתי שורות חרוזים
  const tapG=new T.CylinderGeometry(.07,.07,.6,6),tapH=new T.BoxGeometry(.3,.07,.07),taps=new T.InstancedMesh(tapG,mCu,12),hand=new T.InstancedMesh(tapH,mCu,12);
  for(let i=0;i<12;i++){const a=i/12*6.283+.26,cx=Math.cos(a),cz=Math.sin(a);const lo=i==0,r0=lo?1.16:1.86,y0=lo?1.2:2.32;oo.position.set(cx*r0,y0,cz*r0);oo.rotation.set(0,0,0);oo.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(cx*.75,-.6,cz*.75).normalize());oo.scale.setScalar(1);oo.updateMatrix();taps.setMatrixAt(i,oo.matrix);
   oo.position.set(cx*(r0-.12),y0+.25,cz*(r0-.12));oo.rotation.set(0,-a,0);oo.scale.setScalar(1);oo.updateMatrix();hand.setMatrixAt(i,oo.matrix)}K.add(taps,hand);
  {/* מים זורמים מן הברזים בזמן קידוש ידיים ורגליים (מופעל מ-life.js לפי השעה) */
   const wm=new T.MeshBasicMaterial({color:0x5fb8ff,transparent:true,opacity:.8,depthWrite:false}),wg=new T.CylinderGeometry(.065,.05,1,6),W=new T.Group();W.visible=false;
   for(let i=0;i<12;i++){const a=i/12*6.283+.26,cx=Math.cos(a),cz=Math.sin(a),lo=i==0,r0=lo?1.16:1.86,y0=lo?1.2:2.32,tx=cx*(r0+.23),tz=cz*(r0+.23),ty=y0-.19,L=ty-.2,m=new T.Mesh(wg,wm);m.scale.set(1,L,1);m.position.set(tx,ty-L/2,tz);m.userData.ph=i*1.7;W.add(m)}
   K.add(W);window.kiyorWater=W}   // 12 ברזים (דדים): הצעת המחבר (קונטרס כלי המקדש, פב) – 11 בחצי העליון וברז אחד בשיפולי הכיור
  const rib=new T.InstancedMesh(new T.CylinderGeometry(.05,.05,1,5),mCu,42),pts=[[1.12,3.5],[1.03,3.9],[.66,4.25],[.18,4.55]];   // מכסה סבכה (14 צלעות מעוגלות)
  for(let i=0;i<14;i++){const a=i/14*6.283,cx=Math.cos(a),cz=Math.sin(a);for(let j=0;j<3;j++){const A=new T.Vector3(cx*pts[j][0],pts[j][1],cz*pts[j][0]),B=new T.Vector3(cx*pts[j+1][0],pts[j+1][1],cz*pts[j+1][0]),d=B.clone().sub(A);
    oo.position.copy(A).add(B).multiplyScalar(.5);oo.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());oo.scale.set(1,d.length(),1);oo.updateMatrix();rib.setMatrixAt(i*3+j,oo.matrix)}}K.add(rib);
  cyc(0,3.52,0,1.18,1.18,.08,mCu,24);cyc(0,4.6,0,.3,.3,.08,mCu,12);cyc(0,4.75,0,.07,.07,.3,mCu,6);const fn=new T.Mesh(new T.SphereGeometry(.17,10,8),mCu);fn.scale.y=1.55;fn.position.set(0,5.0,0);K.add(fn);cyc(0,5.3,0,0,.07,.18,mCu,8);   // פיטם כאצטרובל (הסרט 32:18)
  [[.17,4.94],[.15,5.1],[1.52,2.95],[1.34,3.08],[1.18,3.17]].forEach(([r,y])=>{const t=new T.Mesh(new T.TorusGeometry(r,.035,5,24),mCu);t.rotation.x=Math.PI/2;t.position.y=y;K.add(t)});   // טבעות על הצוואר ועל הפיטם (הסרט 19:12–20:18)
  // מוכני: מסגרת עץ, תוף וחבל, גלגל וידית, קורה על הבור; הבור עם מים
  const bx2=(x,y,z,w,h,d,mat,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;gA.add(m);return m};
  const mx=kx+4.6,mz=kz-.6;
  [-1.5,1.5].forEach(s=>[-.8,.8].forEach(t=>bx2(mx+s,YA+1.7,mz+t,.34,3.4,.34,mWd,t*.06,0,-s*.04)));   // ארבע רגליים (שתי מסגרות A)
  [-1.5,1.5].forEach(s=>bx2(mx+s,YA+3.5,mz,.34,.34,2.1,mWd));bx2(mx+.5,YA+2.0,mz,4.6,.28,.28,mWd);            // קורות עליונות וציר
  /* מוכני בן קטין (משנה תמיד ג:ח, יומא ג:י): תוף עם חבל, גלגל וידית – מסתובבים ומורידים/מעלים את הכיור (life.js ← mochniSync) */
  var MOCH=new T.Group();MOCH.position.set(mx,YA+2.0,mz);gA.add(MOCH);
  {const d=new T.Mesh(new T.CylinderGeometry(1.0,1.0,2.0,18),mRope);d.rotation.z=Math.PI/2;d.castShadow=true;MOCH.add(d);
   rep(7,i=>{const r=new T.Mesh(new T.TorusGeometry(1.0,.1,6,18),mRope);r.rotation.y=Math.PI/2;r.position.set(-.9+i*.3,0,0);MOCH.add(r)});
   const wh=new T.Mesh(new T.CylinderGeometry(1.35,1.35,.16,20),mWd);wh.rotation.z=Math.PI/2;wh.position.set(2.0,0,0);MOCH.add(wh);
   [0,1,2,3].forEach(i=>{const s=new T.Mesh(new T.BoxGeometry(.1,.14,2.6),mWd);s.position.set(2.1,0,0);s.rotation.x=i*Math.PI/4;MOCH.add(s)});
   const hd=new T.Mesh(new T.BoxGeometry(1.3,.1,.1),mIron);hd.position.set(2.7,.4,.9);MOCH.add(hd);const gp=new T.Mesh(new T.CylinderGeometry(.09,.09,.6,8),mWd);gp.rotation.z=Math.PI/2;gp.position.set(3.6,.4,.9);MOCH.add(gp)}   // גלגל וידית (על אותו ציר)
  /* זרוע המנוף: מסתובבת על העמוד. בלילה מרימים את הכיור ממושבו, מסובבים אותו אל מעל בור המים ומורידים אותו לתוכו; בבוקר להפך (משנה תמיד א:ד, ג:ח; הסרט 18:00–19:06) */
  const ropeY=YA+6.5,pit={x:mx,z:mz+4.7},aS=Math.atan2(kz-mz,kx-mx),rS=Math.hypot(kx-mx,kz-mz),aP=Math.PI/2,rP=4.7,LIFT=1.1,DEEP=-5.7;
  bx2(mx,(YA+3.4+ropeY)/2,mz,.34,ropeY-YA-3.4,.34,mWd);                                                     // עמוד המנוף
  const ARM=new T.Group();ARM.position.set(mx,ropeY,mz);gA.add(ARM);
  {const beam=new T.Mesh(new T.BoxGeometry(5.5,.3,.3),mWd);beam.position.set(2.25,0,0);beam.castShadow=true;ARM.add(beam);
   const br=new T.Mesh(new T.BoxGeometry(2.4,.18,.18),mWd);br.position.set(.9,-.75,0);br.rotation.z=.72;ARM.add(br);
   const pu=new T.Mesh(new T.TorusGeometry(.22,.07,6,14),mWd);pu.position.set(rS,-.05,0);ARM.add(pu)}
  const rUp=new T.Mesh(new T.CylinderGeometry(.06,.06,1,6),mRope);rUp.scale.y=ropeY-(YA+3.0);rUp.position.set(mx+.2,(ropeY+YA+3.0)/2,mz);gA.add(rUp);
  const rDn=new T.Mesh(new T.CylinderGeometry(.06,.06,1,6),mRope);gA.add(rDn);if(typeof MERGE!='undefined')MERGE.keep.add(rUp).add(rDn);
  const es=t=>t*t*(3-2*t);
  window.kiyorUpU=1;
  window.mochniSync=function(u){const K=typeof KIYOR!='undefined'?KIYOR:null;if(!K)return;if(u==null)u=window.kiyorUpU;u=Math.max(0,Math.min(1,u));window.kiyorUpU=u;
   let an,r,y;   // u=0 בתוך הבור, u=1 על מושבו: 0–.35 הרמה/הורדה בבור, .35–.7 סיבוב הזרוע, .7–1 הנחה על המושב
   if(u<.35){an=aP;r=rP;y=DEEP+(LIFT-DEEP)*es(u/.35)}else if(u<.7){const t=es((u-.35)/.35);an=aP+(aS-aP)*t;r=rP+(rS-rP)*t;y=LIFT}else{an=aS;r=rS;y=LIFT*(1-es((u-.7)/.3))}
   const x=mx+Math.cos(an)*r,z=mz+Math.sin(an)*r;K.position.set(x,YA+y,z);K.visible=y>-5.4;
   ARM.rotation.y=-an;MOCH.rotation.x=y;                       // התוף (רדיוס 1) מסתובב לפי אורך החבל
   const top=Math.max(YA+y+5.35*K.scale.x,YA+.45),len=Math.max(.05,ropeY-top);rDn.scale.y=len;rDn.position.set(x,(ropeY+top)/2,z)};
  {const wx=pit.x,wz=pit.z,rm=M.stoneRaw.clone();rm.side=T.DoubleSide;const rim=new T.Mesh(new T.CylinderGeometry(2.55,2.7,.6,28,1,true),rm);rim.position.set(wx,YA+.3,wz);gA.add(rim);
   const rg=new T.Mesh(new T.RingGeometry(2.15,2.72,28),M.stoneRaw);rg.rotation.x=-Math.PI/2;rg.position.set(wx,YA+.61,wz);gA.add(rg);
   const wt=new T.Mesh(new T.CircleGeometry(2.17,28),M.water);wt.rotation.x=-Math.PI/2;wt.position.set(wx,YA+.42,wz);gA.add(wt);
   COL.push([wx-2.7,wx+2.7,wz-2.7,wz+2.7,YA,YA+.7])}
  COL.push([mx-2,mx+2.8,mz-1.2,mz+1.2,YA,YA+4]);
  box(gA,kx,YA,kz,3.6,3.2,3.6,M.stone,{c:1,ns:1}).visible=false;window.mochniSync(1);lbl('בור המים של הכיור',mx,YA+2.4,mz+4.7,'azarah',60);lbl('הכיור',kx,YA+5.2,kz,'azarah',150);lbl('מוכני הכיור (גלגל וחבל)',mx,YA+7.2,mz+2,'azarah',90);
  {box(gA,-55.3,YA,-33.3,1,.05,1,M.marble,{ns:1});const r=new T.Mesh(new T.TorusGeometry(.2,.04,6,16),M.gold);r.rotation.x=-Math.PI/2;r.position.set(-55.3,YA+.09,-33.3);gA.add(r)}}   // לוחית ניקוז עם טבעת זהב ליד הכיור (הסרט 18:00–19:06)
 /* --- בית המטבחיים: 24 טבעות (חישוקי ברזל), 8 עמודים "ננסיים" עם גזעי ארז וווים, 8 שולחנות שיש --- */
 {const rg=new T.InstancedMesh(new T.TorusGeometry(.42,.055,6,12,Math.PI),mIron,24);   // טבעות: חצאי חישוק עומדים שקועים ברצפה
  rep(24,i=>{oo.position.set(RX[i%4],YA,RZ[Math.floor(i/4)]);oo.rotation.set(0,i%2?0:Math.PI/2,0);oo.scale.setScalar(1);oo.updateMatrix();rg.setMatrixAt(i,oo.matrix)});rg.castShadow=true;rg.frustumCulled=false;gA.add(rg);
  const pl=new T.InstancedMesh(new T.BoxGeometry(1.1,.03,1.1),mk(0x8a8478,{roughness:.8}),24);rep(24,i=>{oo.position.set(RX[i%4],YA+.015,RZ[Math.floor(i/4)]);oo.rotation.set(0,0,0);oo.updateMatrix();pl.setMatrixAt(i,oo.matrix)});pl.receiveShadow=true;pl.frustumCulled=false;gA.add(pl)}   // לוחית אבן כהה מתחת לכל טבעת (הסרט 28:32, 40:13)
 {const mHook=mk(0x151311,{metalness:.5,roughness:.5}),hk=new T.InstancedMesh(new T.TorusGeometry(.1,.025,4,8,Math.PI*1.3),mHook,8*44),hi=[0];
  rep(8,i=>{const x=RX[i>>1],z=i%2?-112:-106;
   box(gA,x,YA,z,1.9,.25,1.9,mMar,{ns:1});box(gA,x,YA+.25,z,1.55,.22,1.55,mMar,{ns:1});
   {const pd=new T.Mesh(new T.CylinderGeometry(.62,.8,1.3,4),mMar);pd.rotation.y=Math.PI/4;pd.position.set(x,YA+.47+.65,z);pd.castShadow=pd.receiveShadow=true;gA.add(pd)}      // עמוד שיש מחודד
   box(gA,x,YA+1.75,z,1.25,.12,1.25,mMar,{ns:1});box(gA,x,YA+1.87,z,3.1,1.3,3.1,mPlank,{c:1});                                                  // קורות ארז מוערמות
   COL.push([x-1.6,x+1.6,z-1.6,z+1.6,YA,YA+3.2]);[[0,1.58,0],[0,-1.58,0],[1.58,0,Math.PI/2],[-1.58,0,Math.PI/2]].forEach(([dx,dz,ry])=>rep(11,k=>{const row=k<4?0:k<7?1:2,o=row==1?-.7+(k-4)*.7:-1.05+(row?k-7:k)*.7;oo.position.set(x+(dz?o:dx),YA+[2.95,2.55,2.15][row],z+(dx?o:dz));oo.rotation.set(0,ry,0);oo.scale.setScalar(1);oo.updateMatrix();hk.setMatrixAt(hi[0]++,oo.matrix)}))});   // ווים לתליית הבהמה
  hk.castShadow=true;hk.frustumCulled=false;gA.add(hk);   // שלושה סדרים של אנקליות לכל עמוד (תמיד ג:ה)
  // אנקליות קבועות גם בכותל (פסחים ה:ט; הסרט 26:00): בכותל לשכת הגזית (lishkhot.js, פניו הדרומיים ב-z=‎-114), משני צדי הפתח
  const xs=[];for(let x=-39.6;x<-11;x+=.9)if(x<-31||x>-20)xs.push(x);
  const wk=new T.InstancedMesh(new T.TorusGeometry(.17,.035,4,8,Math.PI*1.3),mHook,xs.length);xs.forEach((x,i)=>{oo.position.set(x,YA+4.1,-113.85);oo.rotation.set(0,Math.PI/2,0);oo.scale.setScalar(1);oo.updateMatrix();wk.setMatrixAt(i,oo.matrix)});wk.frustumCulled=false;gA.add(wk);
  [-35.3,-15.5].forEach(x=>box(gA,x,YA+4.25,-113.93,9.2,.14,.12,mHook,{ns:1}))}
 rep(8,i=>{const tx=RX[i>>1],tz=i%2?-100:-95;box(gA,tx,YA+1.12,tz,4.2,.35,2.2,mMar,{ns:1});[[-1.75,-.75],[1.75,-.75],[-1.75,.75],[1.75,.75]].forEach(([a,b])=>box(gA,tx+a,YA,tz+b,.5,1.12,.5,mMar,{ns:1}));[-.75,.75].forEach(b=>box(gA,tx,YA+.3,tz+b,3,.16,.18,mMar,{ns:1}))});   // שולחנות שיש: לוח עבה, רגלי שיש וקורות חיבור (הסרט 16:00, 24:54)
 [[-34.5,-98],[-25.5,-98],[-16.5,-98],[-34.5,-109],[-25.5,-109],[-16.5,-109]].forEach(([x,z])=>{box(gA,x,YA+.55,z,1.5,.16,.7,mMar,{ns:1});[-.6,.6].forEach(o=>box(gA,x+o,YA,z,.14,.55,.5,mMar,{ns:1}))});   // שרפרפי שיש
 // ממערב לכבש: שולחן השיש (החלבים) ושולחן הכסף עם כלי השרת (הסרט 26:36, 28:36–28:54)
 {const sil=mk(0xdfe3e8,{metalness:.85,roughness:.22}),gv=M.gold,tbl=(z,m)=>{const x=-39;box(gA,x,YA+1.5,z,1.7,.3,3.2,m,{ns:1});[[-.65,-1.35],[.65,-1.35],[-.65,1.35],[.65,1.35]].forEach(([a,b])=>box(gA,x+a,YA,z+b,.3,1.5,.3,m,{ns:1}));[-.65,.65].forEach(a=>box(gA,x+a,YA+.35,z,.12,.12,2.5,m,{ns:1}));COL.push([x-.85,x+.85,z-1.6,z+1.6,YA,YA+1.8])};
  tbl(-21,mMar);tbl(-16,sil);
  [-1,1].forEach(s=>{box(gA,-39+s*.8,YA+1.8,-21,.1,.06,3.2,mMar,{ns:1});box(gA,-39,YA+1.8,-21+s*1.55,1.5,.06,.1,mMar,{ns:1})});box(gA,-39,YA+.35,-21,.14,.14,2.7,mMar,{ns:1});   // שולחן השיש: שפה מוגבהת וקורה אמצעית (הסרט 46:42)
  {const mS2=new T.MeshStandardMaterial({color:0xdfe3e8,metalness:.85,roughness:.22,side:T.DoubleSide}),o=new T.Object3D(),
    bg=new T.LatheGeometry([[0,0],[.2,0],[.33,.1],[.36,.11]].map(q=>new T.Vector2(q[0],q[1])),14),bw=new T.InstancedMesh(bg,mS2,36),cp=new T.InstancedMesh(new T.CylinderGeometry(.14,.05,.62,8),gv,8);
   rep(36,i=>{o.position.set(-39.43,YA+1.8+(i%9)*.075,-17.15+Math.floor(i/9)*.77);o.rotation.set(0,0,0);o.updateMatrix();bw.setMatrixAt(i,o.matrix)});   // ארבע ערמות של קערות כסף
   rep(8,i=>{o.position.set(-38.6,YA+1.94,-17.35+i*.3);o.rotation.set(0,0,i%2?Math.PI/2:-Math.PI/2);o.updateMatrix();cp.setMatrixAt(i,o.matrix)});   // שורת כלי זהב מצולעים שוכבים (הסרט 38:24)
   bw.frustumCulled=cp.frustumCulled=false;gA.add(bw,cp);
   box(gA,-38.65,YA+1.8,-14.75,.75,.1,.5,mRedL,{ns:1});[-.12,.12].forEach(d=>box(gA,-39.05,YA+1.8,-14.75+d,.7,.04,.07,sil,{ns:1}))}   // תיבה אדומה ושני סכינים
  lbl('שולחן השיש ושולחן הכסף',-39,YA+4.6,-18.5,'azarah',60)}
 lbl('בית המטבחיים: טבעות, שולחנות, עמודים',-22,YA+8,-100,'azarah',220);lbl('נַנְסִין – עמודי שיש נמוכים',-22,YA+5.6,-109,'azarah',100)
}

/* ================= האולם וההיכל ================= */
{const X0=-164,X1=-64,Z0=ZC-50,Z1=ZC+50;
 let _hs=7;const hr=()=>(_hs=_hs*16807%2147483647)/2147483647;                   // מחולל מקומי: לא משנה את הרצף הגלובלי
 // ---------- טקסטורות וחומרים (צבעים נדגמו מהסרטון: שיש שמנת #e3d8c7, זהב #f3cd55, פרוכת בורדו #7d4549, טיח לבן #f3efe5)
 const vein=(c,w,h,base,dk,lt,n)=>{c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){const x=hr()*w,y=hr()*h,r=40+hr()*120,g=c.createRadialGradient(x,y,0,x,y,r),a=hr()<.5?dk:lt;g.addColorStop(0,a+'.17)');g.addColorStop(1,a+'0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  for(let i=0;i<n;i++){let x=hr()*w,y=hr()*h,a=hr()*6.28;c.beginPath();c.moveTo(x,y);for(let s=0;s<14;s++){a+=(hr()-.5)*1.1;x+=Math.cos(a)*(10+hr()*18);y+=Math.sin(a)*(10+hr()*18);c.lineTo(x,y)}c.strokeStyle=dk+(.12+hr()*.25)+')';c.lineWidth=.6+hr()*1.8;c.stroke()}};
 const gold=(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#d6a22e');g.addColorStop(.45,'#f3cd55');g.addColorStop(1,'#c68e24');c.fillStyle=g;c.fillRect(0,0,w,h)};
 const tVein=cv(512,512,(c,w,h)=>vein(c,w,h,'#e3d8c7','rgba(170,140,108,','rgba(255,250,240,',18));
 const tFl=cv(512,512,(c,w,h)=>{vein(c,w,h,'#ddcdb6','rgba(165,115,75,','rgba(255,248,236,',14);c.strokeStyle='rgba(125,105,85,.6)';c.lineWidth=2.5;
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo(i*128,h);c.moveTo(0,i*128);c.lineTo(w,i*128);c.stroke()}});
 const tPl=cv(128,128,(c,w,h)=>{c.fillStyle='#f3efe5';c.fillRect(0,0,w,h);for(let i=0;i<300;i++){c.fillStyle='rgba('+(hr()<.5?'120,110,90':'255,255,255')+','+hr()*.05+')';c.fillRect(hr()*w,hr()*h,2+hr()*6,2+hr()*6)}});
 // זהב מובלט (דמשק עלים ועיגולים – כמו בקירות ההיכל שבסרטון)
 const tGd=cv(256,256,(c,w,h)=>{gold(c,w,h);
  const leaf=(cx,cy,s,a)=>{c.save();c.translate(cx,cy);c.rotate(a);c.beginPath();c.moveTo(0,s);c.bezierCurveTo(-s*.95,s*.35,-s*.95,-s*.5,0,-s);c.bezierCurveTo(s*.95,-s*.5,s*.95,s*.35,0,s);
   c.strokeStyle='rgba(120,74,8,.85)';c.lineWidth=5;c.stroke();c.strokeStyle='rgba(255,236,150,.9)';c.lineWidth=2;c.stroke();
   c.beginPath();c.arc(0,-s*.1,s*.28,0,6.3);c.strokeStyle='rgba(120,74,8,.8)';c.lineWidth=3;c.stroke();
   c.beginPath();c.moveTo(0,s);c.quadraticCurveTo(s*.5,s*.5,s*.25,s*.15);c.moveTo(0,s);c.quadraticCurveTo(-s*.5,s*.5,-s*.25,s*.15);c.stroke();c.restore()};
  [[64,64],[192,192]].forEach(p=>leaf(p[0],p[1],52,0));
  [[192,64],[64,192]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],18,0,6.3);c.strokeStyle='rgba(120,74,8,.8)';c.lineWidth=4;c.stroke();c.strokeStyle='rgba(255,236,150,.9)';c.lineWidth=1.5;c.stroke();
   for(let k=0;k<8;k++)leaf(p[0]+Math.cos(k*.785)*30,p[1]+Math.sin(k*.785)*30,12,k*.785+1.57)})});
 // פרוכת בורדו עם אריות
 const tLion=cv(256,256,(c,w,h)=>{c.fillStyle='#7d4549';c.fillRect(0,0,w,h);for(let i=0;i<2500;i++){c.fillStyle='rgba('+(hr()<.5?'40,10,14':'200,130,130')+','+hr()*.07+')';c.fillRect(hr()*w,hr()*h,1+hr()*2,1+hr()*4)}
  c.fillStyle='rgba(78,30,36,.8)';c.strokeStyle='rgba(78,30,36,.8)';c.lineWidth=2.4;
  for(let r=0;r<4;r++)for(let q=0;q<3;q++){const x=q*85+(r%2?30:0)+6,y=r*64+38;
   c.beginPath();c.ellipse(x+16,y,16,7,0,0,6.3);c.fill();c.beginPath();c.arc(x+36,y-7,7.5,0,6.3);c.fill();
   [4,12,24,30].forEach(o=>c.fillRect(x+o,y+3,3.5,12));
   c.beginPath();c.moveTo(x,y-2);c.quadraticCurveTo(x-14,y-8,x-8,y-20);c.stroke()}});
 // תקרת זהב עם שושנות
 const tCe=cv(256,256,(c,w,h)=>{gold(c,w,h);c.save();c.translate(128,128);c.strokeStyle='rgba(120,74,8,.85)';c.fillStyle='rgba(255,236,150,.35)';c.lineWidth=3;
  for(let k=0;k<12;k++){c.save();c.rotate(k*Math.PI/6);c.beginPath();c.ellipse(0,-62,13,34,0,0,6.3);c.fill();c.stroke();c.restore()}
  c.beginPath();c.arc(0,0,30,0,6.3);c.stroke();c.beginPath();c.arc(0,0,12,0,6.3);c.fill();c.stroke();c.restore();
  [[0,0],[256,0],[0,256],[256,256]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],34,0,6.3);c.stroke()})});
 const mkM=(map,tile,o)=>{const m=mk(0xffffff,Object.assign({map},o||{}));m.userData.tile=tile;return m};
 const MV=mkM(tVein,30,{roughness:.55}),MF=mkM(tFl,20,{roughness:.3}),MP=mkM(tPl,40,{roughness:.92}),
  MG=mkM(tGd,10,{metalness:.55,roughness:.38,emissive:0x2c1a00}),MCe=mkM(tCe,14,{metalness:.5,roughness:.4,emissive:0x2c1a00});
 M.hV=MV;M.hF=MF;M.hP=MP;M.hG=MG;M.hCe=MCe;                                  // נרשמים ב-M כדי להתנהג נכון בחתך
 const MCurt=mk(0xffffff,{map:tLion,side:T.DoubleSide,roughness:.95});
 const mClay=mk(0xa4643a,{roughness:.9}),mSil=mk(0xc9ced4,{metalness:.7,roughness:.3}),mWax=mk(0xf3ead0),mGl=mk(0xffe7a8,{emissive:0x7a5a1c,roughness:.4}),
  mBag=mk(0xb79a68,{roughness:1}),mGr=mk(0x3a2a18,{roughness:.5,metalness:.3}),mDw=mk(0x4a3322,{roughness:.8});
 // פרוכת מקופלת
 const curtain=(w,h,nx,amp,x,y,z,ry,mat)=>{const g=new T.PlaneGeometry(w,h,nx,1),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){p.setZ(i,Math.cos((p.getX(i)/w+.5)*nx*Math.PI)*amp);uv.setXY(i,uv.getX(i)*w/8,uv.getY(i)*h/8)}
  g.computeVertexNormals();const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.rotation.y=ry;gH.add(m);return m};
 // ---------- מופעים חוזרים (תכולת התאים, חלונות, עלי הגפן)
 const uB=new T.BoxGeometry(1,1,1).translate(0,.5,0),uC=new T.CylinderGeometry(1,1,1,10).translate(0,.5,0),uS=new T.SphereGeometry(1,9,7),uO=new T.OctahedronGeometry(1,0);
 const IM=(geo,mat)=>{const a=[];return{add(x,y,z,sx,sy,sz,ry){a.push(x,y,z,sx,sy,sz,ry||0)},
  fin(g){const n=a.length/7;if(!n)return;const im=new T.InstancedMesh(geo,mat,n),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3();
   for(let i=0;i<n;i++){const o=i*7;e.set(0,a[o+6],0);q.setFromEuler(e);p.set(a[o],a[o+1],a[o+2]);s.set(a[o+3],a[o+4],a[o+5]);m.compose(p,q,s);im.setMatrixAt(i,m)}
   im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;im.userData.st=1;g.add(im);return im}}};
 const I={};const mi=(n,g,m)=>(I[n]=IM(g,m));
 mi('wood',uB,M.wood);mi('gB',uB,M.gold);mi('gC',uC,M.gold);mi('sB',uB,mSil);mi('sC',uC,mSil);mi('cC',uC,mClay);mi('cS',uS,mClay);mi('wC',uC,mWax);mi('fl',uS,M.flame);
 mi('bag',uS,mBag);mi('dk',uB,mDw);mi('wf',uB,M.gold);mi('wg',uB,mGl);mi('lf',uO,M.gold);mi('grp',uS,mGr);mi('cd',uB,MG);mi('stp',uB,M.stoneRaw);mi('stc',uC,M.stoneRaw);
 // מדרגות לולייניות מתא אל התא שעליו (מידות ד:ג; הסרט 29:30–30:25): 18 שלבים סביב עמוד, ופתח כהה בתקרה
 const spiral=(x,z,y0,y1)=>{const n=18,r=(y1-y0)/n;I.stc.add(x,y0,z,.14,y1-y0,.14);rep(n,i=>{const a=i*Math.PI/8;I.stp.add(x+Math.cos(a)*.6,y0+i*r,z-Math.sin(a)*.6,1.05,.18,.45,a)});I.dk.add(x,y1+.02,z,2.4,.05,2.4);I.dk.add(x,y1-1.08,z,2.4,.05,2.4)};
 // חלון צר מסגרת זהב (כמו בקירות ההיכל שבסרטון)
 const win=(x,y,z,ax,n,w,h)=>{w=w||1.7;h=h||6.5;
  if(ax=='z'){I.wf.add(x,y-.35,z+n*.15,w+.7,h+.7,.5);I.wg.add(x,y,z+n*.4,w,h,.3)}else{I.wf.add(x+n*.15,y-.35,z,.5,h+.7,w+.7);I.wg.add(x+n*.4,y,z,.3,h,w)}};
 // תכולת תא: מדפים לאורך הקיר האחורי; t: 0 כלי שרת, 1 אוצר, 2 מנורות ונרות, 3 סכינים (בית החליפות)
 const fillCell=(ax,cu,back,din,L,D,fy,t,st)=>{   // st: בקצה השלילי של התא עומדות מדרגות
  const P=(u,v)=>ax=='z'?[cu+u,back+din*v]:[back+din*v,cu+u],
   B=(n,u,v,y,su,sv,sh)=>{const p=P(u,v);I[n].add(p[0],y,p[1],ax=='z'?su:sv,sh,ax=='z'?sv:su)},
   C=(n,u,v,y,r,h)=>{const p=P(u,v);I[n].add(p[0],y,p[1],r,h,r)},
   S=(n,u,v,y,r)=>{const p=P(u,v);I[n].add(p[0],y,p[1],r,r,r)},
   cnt=Math.floor((L-2)/1.3),uj=j=>-(L-2)/2+j*1.3+.65,ys=[2.6,5.4,8.2];
  ys.forEach(y=>B('wood',0,.95,fy+y,L-1.2,1.7,.25));
  [-1,1].forEach(s=>[.3,1.6].forEach(v=>B('wood',s*(L/2-.5),v,fy,.35,.35,8.45)));
  if(t==0){for(let j=0;j<cnt;j++){const u=uj(j),m=j%3==1?'sC':'gC',pl=j%2?'sC':'gC';
    C('gC',u,.95,fy+2.85,.5,.3);                                              // קערות זהב
    C(m,u,.95,fy+5.65,.26,.8);C(m,u,.95,fy+6.45,.4,.22);                      // גביעים
    C(pl,u,.95,fy+8.45,.62,.1);C(pl,u,.95,fy+8.55,.55,.1);C(pl,u,.95,fy+8.65,.48,.1)}   // צלחות מוערמות
   (st?[1]:[-1,1]).forEach(s=>{B('wood',s*(L/2-2.2),D-1.2,fy,2.6,1.5,1.5);B('gB',s*(L/2-2.2),D-1.2,fy+1.5,2.7,1.6,.2)});C('gC',0,D-1.2,fy,1.1,.9);C('sC',2.6,D-1.2,fy,.8,.7)}
  else if(t==1){for(let j=0;j<cnt;j++){const u=uj(j);
    if(j%2){S('bag',u,.95,fy+2.85+.4,.5);S('bag',u,.95,fy+5.65+.4,.45)}else{B('gB',u,.95,fy+2.85,.9,.5,.3);B('gB',u,.95,fy+3.15,.7,.4,.3);B('gB',u,.95,fy+5.65,.9,.5,.3)}
    B('gB',u,.95,fy+8.45,.9,.5,.3);B('gB',u,.95,fy+8.75,.7,.4,.3)}
   for(let j=0;j<4;j++){const u=-L/2+1.9+j*3.1;B('wood',u,1.0,fy,2.6,1.7,1.6);B('gB',u,1.0,fy+1.6,2.7,1.8,.18);B('gB',u,1.0,fy+.6,2.7,1.8,.15)}
   for(let j=st?2:0;j<5;j++){const u=-L/2+1.6+j*2.6;C('cC',u,D-1.1,fy,.6,1.1);S('cS',u,D-1.1,fy+1.2,.65);C('cC',u,D-1.1,fy+1.7,.3,.5)}}
  else if(t==2){const mn=(u,v)=>{C('gC',u,v,fy,.9,.3);C('gC',u,v,fy+.3,.12,3.2);
    for(let s=-3;s<=3;s++){if(!s){S('fl',u,v,fy+3.75,.17);continue}C('gC',u+s*.5,v,fy+1.0,.07,2.45);S('fl',u+s*.5,v,fy+3.6,.15)}
    [1,2,3].forEach(a=>B('gB',u,v,fy+.9+a*.4,a*1,.12,.1))};
   [-1,1].forEach(s=>{mn(s*L*.22,D*.6);if(st&&s<0)return;const u=s*(L/2-.8);C('gC',u,D-.9,fy,.4,.25);C('gC',u,D-.9,fy+.25,.12,6);C('gC',u,D-.9,fy+6.2,.5,.35);S('fl',u,D-.9,fy+6.9,.2)});   // מגדלורי זהב
   for(let j=0;j<cnt;j++){const u=uj(j);
    if(j%2==0){C('wC',u,.95,fy+2.85,.12,.9);S('fl',u,.95,fy+3.9,.1);C('wC',u,.95,fy+8.45,.12,.9);S('fl',u,.95,fy+9.5,.1)}else{C('cC',u,.95,fy+5.65,.4,.7);S('cS',u,.95,fy+6.45,.34)}}}
  else{const n2=Math.floor((L-1)/.5);ys.forEach((y,b)=>{for(let j=0;j<n2;j++){const u=-(L-1)/2+j*.5+.25;B('dk',u,.95,fy+y+.25,.16,.55,.5);B('sB',u,.95,fy+y+.75,.1,.45,1.2)}
    for(let j=0;j<Math.floor(cnt/3);j++)if(b==0)C('sC',-(L-2)/2+j*3.9+1,D-1.1,fy,.8,.5)})}};
 // ---------- בסיס והמעלות
 plat(gH,X0,X1,Z0,Z1,YH);ZN.push({r:[X0,X1,Z0,Z1],y:YH});COL.push([X0,X1,Z0,Z1,YA,YH]);
 stairs(gH,-52,ZC,[-1,0],24,12,.5,1,YA);                                  // י״ב מעלות לאולם (גובה חצי אמה, רוחב אמה)
 // ---------- האולם: 100 רוחב × 11 עומק, גובה 90 – חזית טיח לבן, פנים שיש שמנת
 wall(gH,'z',-66.5,Z0,Z1,YH,90,5,MP,[{c:ZC,w:20,h:40}]);
 box(gH,-74.5,YH,Z0+2.5,11,90,5,MP,{c:1});box(gH,-74.5,YH,Z1-2.5,11,90,5,MP,{c:1});
 wall(gH,'z',-83,Z0+5,Z1-5,YH,90,6,MP,[{c:ZC-18.5,w:2.5,h:5,nd:1},{c:ZC,w:10,h:20}]);                  // קיר האולם האחורי = קיר ההיכל (פתח 10×20), סוגר גם את בית החליפות משני הצדדים
 ROOFS.push(box(gH,-72,YH+90,ZC,16.6,2,100.6,MP));
 box(gH,-65,YH+86,ZC,2,3,100,MP,{ns:1});                                    // מעקה
 box(gH,-64.3,YH+83,ZC,2.2,1.4,101,MP,{ns:1});box(gH,-63.3,YH+83.2,ZC,.6,.6,100.6,M.gold,{ns:1});   // כרכוב וסרט זהב
 {const cl=(x,y0,h,za,zb)=>box(gH,x,y0,(za+zb)/2,.25,h,zb-za,MV,{ns:1});                // חיפוי שיש מעורק בפנים
  cl(-69.12,YH,90,Z0+5,ZC-10);cl(-69.12,YH,90,ZC+10,Z1-5);cl(-69.12,YH+40,50,ZC-10,ZC+10);
  cl(-79.88,YH,90,Z0+5,ZC-19.75);cl(-79.88,YH+5,85,ZC-19.75,ZC-17.25);cl(-79.88,YH,90,ZC-17.25,ZC-5);cl(-79.88,YH,90,ZC+5,Z1-5);cl(-79.88,YH+20,70,ZC-5,ZC+5);
  [Z0+5.12,Z1-5.12].forEach(z=>box(gH,-74.5,YH,z,11,90,.25,MV,{ns:1}));
  box(gH,-74.5,YH,ZC,11,.08,90,MF,{ns:1})}                                  // ריצוף שיש
 // חזית לבנה חלקה: חכמים אמרו להורדוס להניח את אבני השיש בלי ציפוי זהב (בבא בתרא ד.; הסרטים 40:12, 27:35) – רק מסגרת זהב לפתח
 [-1,1].forEach(s=>box(gH,-63.6,YH,ZC+s*10.7,.7,40,1.4,M.gold,{ns:1}));
 box(gH,-63.6,YH+40,ZC,.7,1.8,23.4,M.gold,{ns:1});
 // חמש קורות אשוח מעל הפתח (22..30 אמה)
 rep(5,i=>box(gH,-66.5,YH+41+i*1.9,ZC,5.5,1.1,22+i*2,M.wood,{ns:1}));
 // ---------- גוף ההיכל: קירות טיח לבן; מרכז 45, תאים 33
 box(gH,-124.625,YH,ZC-13,56.75,45,6,MP,{c:1});box(gH,-89.875,YH,ZC-13,7.75,45,6,MP,{c:1});box(gH,-95,YH+5,ZC-13,2.5,40,6,MP,{c:1});   // פתח הפשפש בכותל הצפוני של ההיכל
 box(gH,-119.5,YH,ZC+13,67,45,6,MP,{c:1});box(gH,-150,YH,ZC,6,45,32,MP,{c:1});   // הכותל הדרומי והכותל המערבי של ההיכל
 ROOFS.push(box(gH,-116.5,YH+40,ZC,61,5,20,MP));                              // תקרת ההיכל (40 אמה) ורצפת העליה
 // ---------- 38 תאים: 3 קומות בצפון ובדרום (5/6/7 אמות), 8 במערב. הקומות חלולות ומלאות בתכולה; בחתך (הסתרת גגות) רואים פנימה
 const TYP=[[0,0,1,0,1],[1,1,0,1,0],[2,0,2,1,2]];
 [-1,1].forEach(sg=>{rep(3,i=>{const w=5+i,zin=ZC+sg*16,y=YH+11*i,zo=zin+sg*w,zw=ZC+sg*35,zm=(zin+zo)/2,fy=i?y+1:y;
   box(gH,-125,y,(zo+zw)/2,78,11,Math.abs(zw-zo),MP,{c:1});                    // קיר חיצוני עבה
   box(gH,-158.5,y,zm,11,11,w,MP,{c:1});                                       // קצה מערבי סגור
   if(i)box(gH,-119.5,y,zm,67,1,w,MF,{ns:1});else box(gH,-119.5,YH,zm,67,.06,w,MF,{ns:1});
   rep(4,k=>box(gH,-86-(k+1)*13.4,fy,zm,.8,y+11-fy,w,MP,{ns:1}));
   rep(4,k=>[-.46,.46].forEach(q=>I.cd.add(-86-(k+1)*13.4+q,fy,zm,.14,4.5,2)));   // דלת זהב בין כל שני תאים (מידות ד:ג; הסרט 30:25)
   rep(5,k=>{const cx=-86-13.4*(k+.5);fillCell('z',cx,zo,-sg,12.6,w,fy,TYP[i][k],i<2);if(i<2)spiral(cx-4.8,zm,fy,y+12);win(cx,y+4,zw,'z',sg,1.7,6)})});
  ROOFS.push(box(gH,-122,YH+33,(ZC+sg*16+ZC+sg*35)/2,84,1.5,19,M.stoneRaw))});
 box(gH,-161.5,YH,ZC,5,33,32,MP,{c:1});ROOFS.push(box(gH,-158.5,YH+33,ZC,11,1.5,32,M.stoneRaw));
 [3,3,2].forEach((n,i)=>{const y=YH+11*i,fy=i?y+1:y,TW=[[0,1,0],[1,0,1],[2,2]][i];
  if(i)box(gH,-156,y,ZC,6,1,32,MF,{ns:1});else box(gH,-156,YH,ZC,6,.06,32,MF,{ns:1});
  rep(n-1,k=>box(gH,-156,fy,ZC-16+(k+1)*(32/n),6,y+11-fy,.8,MP,{ns:1}));
  rep(n-1,k=>[-.46,.46].forEach(q=>I.cd.add(-156,fy,ZC-16+(k+1)*(32/n)+q,2,4.5,.14)));
  rep(n,k=>{const cz=ZC-16+(k+.5)*(32/n);fillCell('x',cz,-159,1,32/n-.8,6,fy,TW[k],i<2);if(i<2)spiral(-156.2,cz-3.4,fy,y+12);win(-164,y+4,cz,'x',-1,1.7,6)})});
 // ---------- עליה (40 אמה) + כרכוב + מעקה 3 + קוצים
 room(gH,-153,-86,ZC-16,ZC+16,YH+45,40,MP,{t:4,roof:1,rm:MP});
 box(gH,-119.5,YH+85,ZC,71,2,34,M.gold,{ns:1});
 [[-119.5,ZC-17.2,71,.8],[-119.5,ZC+17.2,71,.8]].forEach(a=>box(gH,a[0],YH+87,a[1],a[2],3,a[3],MP,{ns:1}));
 [-154.2,-84.8].forEach(x=>box(gH,x,YH+87,ZC,.8,3,34,MP,{ns:1}));
 /* עלית קודש הקדשים: קירות זהב, שתי פרוכות כנגד שבדביר (שקלים ח:ה), ובקרקעיתה לולין פתוחים לקודש הקדשים להשלשלת האומנים בתיבות (מידות ד:ה; הסרט 30:55–31:35) */
 {[ZC-11.9,ZC+11.9].forEach(z=>box(gH,-119.5,YH+45,z,58.9,39.9,.15,MG,{ns:1}));[-148.9,-90.1].forEach(x=>box(gH,x,YH+45,ZC,.15,39.9,23.7,MG,{ns:1}));
  [-126,-127.6].forEach(x=>curtain(23.6,39.5,24,.35,x,YH+64.8,ZC,Math.PI/2,MCurt));
  const L=[];[-144.8,-140.8,-136.8,-132.8,-128.8].forEach(x=>L.push([x,-8],[x,8]));[-144.8,-128.8].forEach(x=>[-4,0,4].forEach(z=>L.push([x,z])));   // 16 פתחים בהיקף
  const o=new T.Object3D(),inst=(geo,m,P)=>{const im=new T.InstancedMesh(geo,m,P.length);P.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(a[3]||0,0,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;gH.add(im);ROOFS.push(im)},
   op=4,sh=(i,x,z)=>i==op?[x,z+3.4]:[x,z];   // כיסוי אחד מוסט ופתוח
  inst(new T.BoxGeometry(3.5,.03,3.5),mDw,L.map(([x,z])=>[x,YH+45.02,ZC+z]));
  inst(new T.BoxGeometry(3.2,.08,3.2),MG,L.map(([x,z],i)=>{const q=sh(i,x,z);return[q[0],YH+45.08+(i==op?.1:0),ZC+q[1]]}));
  inst(new T.TorusGeometry(.32,.06,5,14),M.gold,L.map(([x,z],i)=>{const q=sh(i,x,z);return[q[0],YH+45.16+(i==op?.1:0),ZC+q[1],Math.PI/2]}));
  inst(new T.BoxGeometry(2.4,.06,2.4),mDw,L.map(([x,z])=>[x,YH+39.9,ZC+z]));
  lbl('לולין בעליית קודש הקדשים',-136.8,YH+50,ZC,'hekhal',90)}
 // חלונות צרים: שורת חלונות מעל התאים (קיר ההיכל), ושתי שורות בעליה; דלת זהב צרה ומסיבה (סולם) בצפון
 [-143,-132,-121,-110,-99].forEach(x=>{[-1,1].forEach(sg=>{win(x,YH+35.5,ZC+sg*16,'z',sg,1.7,7);win(x,YH+52,ZC+sg*16,'z',sg,1.7,9);win(x,YH+68,ZC+sg*16,'z',sg,1.7,9)})});
 [-8,0,8].forEach(o=>{win(-153,YH+35.5,ZC+o,'x',-1,1.7,7);win(-153,YH+52,ZC+o,'x',-1,1.7,9);win(-153,YH+68,ZC+o,'x',-1,1.7,9)});
 box(gH,-91,YH+45,ZC-16.25,3.2,9,.5,M.gold,{ns:1});box(gH,-91,YH+45.4,ZC-16.5,2.4,8.2,.3,MG,{ns:1});
 {const lad=new T.Mesh(new T.BoxGeometry(1.4,.25,15.3),M.wood);lad.position.set(-91,YH+39.4,ZC-21.8);lad.rotation.x=-Math.atan2(11.2,10.4);gH.add(lad);
  rep(10,i=>box(gH,-91,YH+33.9+i*1.244,ZC-27+i*1.156,1.7,.12,.22,M.wood,{ns:1}))}
 // קוצים מזהב על הגגות
 {const sp=[];for(let z=Z0+2;z<=Z1-2;z+=2.5)sp.push([-65,YH+94,z]);for(let x=-153;x<=-86;x+=2.5){sp.push([x,YH+90,ZC-17.2],[x,YH+90,ZC+17.2])}
  const im=new T.InstancedMesh(new T.ConeGeometry(.22,1.6,5),M.gold,sp.length),m4=new T.Matrix4();sp.forEach((p,i)=>{m4.setPosition(p[0],p[1],p[2]);im.setMatrixAt(i,m4)});gH.add(im)}
 const when=(m,fn)=>{let on=true;Object.defineProperty(m,'visible',{get:()=>on&&fn(),set:v=>{on=v},configurable:true})};
 // ---------- פתח ההיכל (10×20) מצד האולם: דלתות זהב פתוחות, מסגרת, קורות ארז מדורגות, פרוכת בורדו מקופלת
 [-1,1].forEach(s=>{   // זוג שני פתוח על הכותל מבפנים (הסרט 29:36–30:30)
 
  box(gH,-79.7,YH,ZC+s*5.3,.3,20,.7,M.gold,{ns:1})});
 box(gH,-79.7,YH+20,ZC,.3,.7,11,M.gold,{ns:1});
 {const OP=[[5.2,17.9]];   // שער ההיכל: נפתח לפני שחיטת התמיד של שחר ונסגר אחרי עבודת בין הערביים (תמיד ג:ז)
  doorPair(gH,{name:'hek-out',ax:'z',fix:-80.65,c:ZC,w:10,h:20,y:YH,mat:MG,in:-1,open:OP});
  doorPair(gH,{name:'hek-in',ax:'z',fix:-86.2,c:ZC,w:10,h:20,y:YH,mat:MG,in:-1,swing:2,open:OP});
  doorPair(gH,{name:'pishpesh-n',ax:'z',fix:-80.2,c:ZC-18.5,w:2.5,h:5,y:YH,mat:MG,in:-1,one:1,t:.25,reach:3.5,open:[[4.75,5.25]]});   // הפשפש הצפוני: ממנו אל התא ומן התא אל ההיכל (תמיד ג:ז, מידות ד:ב)
  doorPair(gH,{name:'pishpesh-in',ax:'x',fix:ZC-10.15,c:-95,w:2.5,h:5,y:YH,mat:MG,in:1,one:1,t:.25,reach:3.5,open:[[4.75,5.25]]});
  doorPair(gH,{name:'pishpesh-s',ax:'z',fix:-79.75,c:ZC+18.5,w:2.5,h:5,y:YH,mat:MG,in:-1,one:1,t:.25,never:1,open:[]});   // הפשפש הדרומי לא נכנס בו אדם מעולם
  [-18.5,18.5].forEach(o=>{[-1.45,1.45].forEach(q=>box(gH,-79.75,YH,ZC+o+q,.3,5.2,.3,M.gold,{ns:1}));box(gH,-79.75,YH+5.1,ZC+o,.3,.35,3.2,M.gold,{ns:1})})}
 rep(5,i=>{box(gH,-79.3,YH+21.6+i*1.5,ZC,1.2,1,14+i*2,mDw,{ns:1});[-1,1].forEach(s=>box(gH,-79.3,YH+21.6+i*1.5,ZC+s*(7+i),1.3,1.05,.4,M.gold,{ns:1}))});
 {[-1,1].forEach(s=>when(curtain(3.2,20,6,.25,-85.2,YH+10,ZC+s*3.4,Math.PI/2,MCurt),()=>!!window.TOUR_ACTIVE));   // בזמן סיור: שני צדדים אסופים, שהמצלמה תראה פנימה
  when(curtain(10,20,10,.25,-80.4,YH+10,ZC,Math.PI/2,MCurt),()=>!window.TOUR_ACTIVE);   // פרוכת פתח ההיכל ממלאת את כל הפתח (הסרט 30:24)
  [-1,1].forEach(s=>{const e=box(gH,-80.05,YH,ZC+s*4.75,.1,20,.5,mDw,{ns:1});when(e,()=>!window.TOUR_ACTIVE)})}
 // פרוכת פתח האולם (שקלים ח:ה; יומא נד.): תלויה מלוא רוחב הפתח, אסופה אל המזוזה הצפונית וקשורה בטבעת זהב, כך שרואים פנימה (הסרט 27:35, 32:20). בזמן סיור – אסופה לגמרי לצדדים
 {const NX=16,NY=24,W=20,H=40,TY=16,g=new T.PlaneGeometry(1,1,NX,NY),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,y=(p.getY(i)+.5)*H,   // u=0 המזוזה הצפונית, u=1 הדרומית
    w=y>=TY?2.4+(W-2.4)*Math.pow((y-TY)/(H-TY),1.6):2.4+1.8*(TY-y)/TY;
   p.setXYZ(i,Math.cos(u*13*Math.PI)*.28,y,-W/2+u*w);uv.setXY(i,u*W/8,y/8)}
  g.computeVertexNormals();const m=new T.Mesh(g,MCurt);m.position.set(-64.5,YH,ZC);gH.add(m);when(m,()=>!window.TOUR_ACTIVE);
  const r=new T.Mesh(new T.TorusGeometry(.5,.12,6,16),M.gold);r.position.set(-64.1,YH+TY,ZC-9.4);r.rotation.y=Math.PI/2;gH.add(r);when(r,()=>!window.TOUR_ACTIVE);
  [-8.5,8.5].forEach(o=>when(curtain(3,40,6,.25,-64.5,YH+20,ZC+o,Math.PI/2,MCurt),()=>!!window.TOUR_ACTIVE));
  when(curtain(20,4,20,.25,-64.4,YH+38,ZC,Math.PI/2,MCurt),()=>!!window.TOUR_ACTIVE)}
 // גפן הזהב: נברשת (ספל זהב על שרשראות) + עלים וענבים כמעטפת מעל הפתח ועל צדיו
 {const env=u=>{const a=Math.abs(u),lo=a<.55?21:21-(a-.55)/.45*12;return[lo,a<.55?24+12*Math.sqrt(1-u*u):lo+8+4*(1-a)]},VX=-79.2;
  for(let i=0;i<460;i++){const u=hr()*2-1,e=env(u);I.lf.add(VX+hr()*2.4,YH+e[0]+(e[1]-e[0])*Math.pow(hr(),.8),ZC+u*15.5,.9,.2,1.2,hr()*6.28)}
  for(let i=0;i<90;i++){const u=hr()*2-1,e=env(u);I.grp.add(VX+.8+hr()*1.8,YH+e[0]+(e[1]-e[0])*hr(),ZC+u*15.5,.42,.42,.42)}
  [-1,1].forEach(s=>[0,1,2].forEach(j=>{const pts=[];for(let q=0;q<=10;q++){const t=q/10;pts.push(new T.Vector3(VX+.7+j*.6,YH+34+Math.sin(t*3+j)*1.5-t*t*(14+j*3),ZC+s*(1+t*14.5)))}
   gH.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.14,5),M.gold))}));
  const prof=[[.01,0],[1.6,.2],[2.6,1.2],[2.9,2.2],[2.3,3.2],[1.4,3.6],[1.8,4.2],[.9,4.7],[.01,4.9]].map(p=>new T.Vector2(p[0],p[1])),bowl=new T.Mesh(new T.LatheGeometry(prof,20),M.gold);bowl.position.set(-77.6,YH+27,ZC);bowl.castShadow=true;gH.add(bowl);
  {const up=new T.Vector3(0,1,0),A=new T.Vector3(-77.6,YH+42,ZC);[0,1,2].forEach(i=>{const a=i*Math.PI*2/3+.5,B=new T.Vector3(-77.6+Math.cos(a)*1.7,YH+31.2,ZC+Math.sin(a)*1.7),d=A.clone().sub(B),r=new T.Mesh(new T.CylinderGeometry(.09,.09,d.length(),5),M.gold);r.position.copy(A).add(B).multiplyScalar(.5);r.quaternion.setFromUnitVectors(up,d.normalize());gH.add(r)});
   cyl(gH,-77.6,YH+42,ZC,.1,46,M.gold,5);const ft=new T.Mesh(new T.LatheGeometry([[.01,-1.3],[.9,-1.15],[.45,-.75],[.8,-.4],[.5,0],[1.5,.2]].map(p=>new T.Vector2(p[0],p[1])),16),M.gold);ft.position.copy(bowl.position);gH.add(ft)}   // נברשת: שלושה מוטות מתכנסים (חצובה) ומוט אל התקרה, רגל מדורגת (הסרט 28:25–29:15)
  rep(30,()=>hr());
  {const zs=[-10.4,-8.8,-7.2,-5.6,5.6,7.2,8.8,10.4],n=Math.floor(39/.58),im=new T.InstancedMesh(new T.TorusGeometry(.34,.07,5,10),M.gold,zs.length*n),o=new T.Object3D();
   zs.forEach((d,j)=>rep(n,k=>{o.position.set(-77.9,YH+1.2+k*.58,ZC+d);o.rotation.set(0,k%2?Math.PI/2:0,0);o.updateMatrix();im.setMatrixAt(j*n+k,o.matrix)}));im.frustumCulled=false;gH.add(im)}   // שרשראות זהב משני צדי הפתח (מידות ג:ח; הסרט 28:55, 29:00)
  {const o=new T.Object3D(),mPole=mk(0x2e2014,{roughness:.8}),
    cylX=(r,len,m,L)=>{const im=new T.InstancedMesh(new T.CylinderGeometry(r,r,len,8),m,L.length);L.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,0,Math.PI/2);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;gH.add(im)};
   const rods=[];[YH+33,YH+26].forEach(y=>[-13,-8,-3,3,8,13].forEach(d=>rods.push([-78.85,y,ZC+d])));
   cylX(.25,2,mPole,rods);cylX(.33,.35,M.gold,rods.map(a=>[-78.35,a[1],a[2]]));   // כלונסאות הגפן (מידות ג:ח; הסרט 28:30)
   const poles=[];rep(14,i=>poles.push([-74.5,YH+46,ZC-32.5+i*5]));
   cylX(.55,10.8,mPole,poles);cylX(.68,.5,M.gold,poles.flatMap(a=>[[-79.65,a[1],a[2]],[-69.35,a[1],a[2]]]));   // כלונסאות ארז מכותל ההיכל לכותל האולם, שלא יבעט (מידות ג:ח; הסרט 29:10–29:15)
   [-5,5].forEach(d=>{const z=ZC+d,y=YH+40;box(gH,-79.72,y-1.5,z,.08,3,3,mDw,{ns:1});[-1.5,1.5].forEach(q=>{box(gH,-79.45,y-1.7,z+q*1.06,.8,3.4,.32,M.gold,{ns:1});box(gH,-79.45,y+q*1.06-.16,z,.8,.32,3.4,M.gold,{ns:1})});   // חלונות העטרות (מידות ג:ח; הסרט 28:55)
    const add=(geo,py,ry,rx)=>{const m=new T.Mesh(geo,M.gold);m.position.set(-79.1,py,z);m.rotation.set(rx||0,ry||0,0);gH.add(m)};
    add(new T.TorusGeometry(.6,.14,6,18),y-.75,0,Math.PI/2);add(new T.TorusGeometry(.6,.07,5,14,Math.PI),y-.75,0);add(new T.TorusGeometry(.6,.07,5,14,Math.PI),y-.75,Math.PI/2);add(new T.SphereGeometry(.17,8,6),y-.1)});
   lbl('עטרות בחלונות',-78.5,YH+43,ZC-5,'hekhal',60)}}
 // ---------- ריהוט האולם: שולחנות שיש/זהב משני צדי הפתח, ספסלים, בית החליפות (סכינים) ובית הכלים (כלי זהב ומנורות)
 [-1,1].forEach(s=>{const m=s<0?MV:M.gold,x=-78.4,z=ZC+s*13.5;box(gH,x,YH+1.25,z,1.5,.2,2.5,m,{ns:1});[[-.6,-1.05],[.6,-1.05],[-.6,1.05],[.6,1.05]].forEach(([a,b])=>box(gH,x+a,YH,z+b,.16,1.25,.16,m,{ns:1}));[-.6,.6].forEach(a=>box(gH,x+a,YH+.3,z,.08,.08,2.1,m,{ns:1}));COL.push([x-.75,x+.75,z-1.25,z+1.25,YH,YH+1.45])});   // על פתח ההיכל, בין הפרוכת לפשפש: שולחן שיש בצפון ושולחן זהב בדרום (שקלים ו:ד; הסרט 28:00, 32:30); נמוכים (הסרט 29:06–29:12)
 fillCell('x',ZC-27,-79.7,1,12,3.2,YH,2);fillCell('x',ZC+25,-79.7,1,12,3.2,YH,0);
 /* בית החליפות: חמש עשרה אמה שהאולם עודף על ההיכל מכל צד (מידות ד:ז) – חדר בכל קצה, בפתח מקושת ודלתות זהב; בכל חדר 12 חלונות (2×6) לסכינים, ובדרום חלונה של בילגה סתום (סוכה ה:ח; הסרט 27:40–27:50) */
 {const pink=mk(0xd9b3a4,{roughness:.7}),fr=[],dk=[],bl=[],inst=(geo,m,L)=>{const im=new T.InstancedMesh(geo,m,L.length),o=new T.Object3D();L.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;gH.add(im)};
  [-1,1].forEach(sg=>{const wz=ZC+sg*35;wall(gH,'x',wz,-79.9,-69.2,YH,90,2,MV,[{c:-74.5,w:5,h:10,nd:1}]);
   doorPair(gH,{name:'chalifot-'+(sg<0?'n':'s'),ax:'x',fix:wz,c:-74.5,w:5,h:10,y:YH,mat:MG,in:sg,t:.3,reach:3.5,open:[[5,18]]});
   [-1,1].forEach(f=>{const a=new T.Mesh(new T.TorusGeometry(2.9,.35,6,20,Math.PI),pink);a.position.set(-74.5,YH+10,wz+f*1.05);gH.add(a);[-2.9,2.9].forEach(q=>box(gH,-74.5+q,YH,wz+f*1.05,.6,10,.2,pink,{ns:1}))});
   rep(6,i=>rep(2,r=>{const x=-74.5+(i-2.5)*1.5,y=YH+3.2+r*1.4,z=d=>ZC+sg*(44.76-d);fr.push([x,y,z(.05)]);
    if(sg>0&&i==0&&r==1){box(gH,x,y-.57,z(.16),1.14,1.14,.1,MP,{ns:1});return}dk.push([x,y,z(.11)]);[-.4,-.22,-.04].forEach((h,k)=>bl.push([x+(k-1)*.04,y+h,z(.18)]))}));
   lbl(sg<0?'בית החליפות · חלונות לסכינים':'בית החליפות · חלון בילגה סתום',-74.5,YH+9,ZC+sg*41,'hekhal',90)});
  inst(new T.BoxGeometry(1.36,1.3,.1),MP,fr);inst(new T.BoxGeometry(1.14,1.1,.06),mDw,dk);inst(new T.BoxGeometry(.95,.09,.1),mSil,bl)}
 const il3=new T.PointLight(0xffd8a0,.35,45);il3.position.set(-74,YH+26,ZC);gH.add(il3);
 // ---------- פנים ההיכל: קירות זהב מובלט, רצפת שיש, תקרת זהב, פרוכת כפולה בלי כל פרט חסר
 box(gH,-106,YH,ZC+9.8,40,40,.3,MG,{ns:1});box(gH,-109.875,YH,ZC-9.8,32.25,40,.3,MG,{ns:1});box(gH,-89.875,YH,ZC-9.8,7.75,40,.3,MG,{ns:1});box(gH,-95,YH+5,ZC-9.8,2.5,35,.3,MG,{ns:1});[[-137,ZC-9.8],[-137,ZC+9.8]].forEach(a=>box(gH,-137,YH,a[1],20,40,.3,MG,{ns:1}));
 box(gH,-146.8,YH,ZC,.3,40,20,MG,{ns:1});box(gH,-116.5,YH,ZC,61,.12,20,MF,{ns:1});
 box(gH,-85.85,YH,ZC-7.5,.3,40,5,MG,{ns:1});box(gH,-85.85,YH,ZC+7.5,.3,40,5,MG,{ns:1});box(gH,-85.85,YH+20,ZC,.3,20,10,MG,{ns:1});
 {const ce=new T.Mesh(new T.PlaneGeometry(61,20),MCe);const uv=ce.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*61/14,uv.getY(i)*20/14);
  ce.position.set(-116.5,YH+39.95,ZC);ce.rotation.x=Math.PI/2;gH.add(ce);ROOFS.push(ce)}
 // שתי פרוכות: החיצונה פרופה מן הדרום והפנימית מן הצפון (יומא ה:א; הסרט 34:05–34:10)
 const _hanP=gH.children.length;
 [[-126,1],[-127.6,-1]].forEach(([x,s])=>{curtain(18,38,18,.4,x,YH+19,ZC-s,Math.PI/2,MCurt);const z=ZC+s*8.15;
  const f=new T.Mesh(new T.CylinderGeometry(.14,.34,29,10,1),MCurt);f.position.set(x+.35*s,YH+14.5,z);gH.add(f);const h=new T.Mesh(new T.TorusGeometry(.3,.08,6,14),M.gold);h.position.set(x+.35*s,YH+29.2,z);h.rotation.y=Math.PI/2;gH.add(h)});
 hanWrap('parochet',gH,_hanP);
 // טבלה של שיש אמה על אמה וטבעת קבועה בה, על ימין הנכנס (צפון), ותחתיה עפר לסוטה (סוטה ב:ב; הסרט 33:15)
 {box(gH,-89.5,YH+.12,ZC-7,1.08,.012,1.08,mDw,{ns:1});box(gH,-89.5,YH+.132,ZC-7,1,.02,1,MV,{ns:1});const r=new T.Mesh(new T.TorusGeometry(.16,.035,5,14),mSil);r.rotation.x=-Math.PI/2;r.position.set(-89.5,YH+.18,ZC-7);gH.add(r);lbl('טבלת העפר (סוטה ב:ב)',-89.5,YH+2,ZC-7,'hekhal',40)}
 box(gH,-137,YH,ZC,1.6,.35,1.6,M.stoneRaw,{c:1});                         // אבן שתיה
 /* ---- ארון הברית וכרובי שלמה (בית ראשון) – אפשרות להצגה (תיבת סימון "ארון הברית"): ארון 2½×1½×1½ אמה מצופה זהב, כפורת, בדים; שני כרובי עץ שמן מצופי זהב בני עשר אמות, כנף חמש אמות: הכנפיים הפנימיות נוגעות זו בזו באמצע והחיצוניות בקירות (מלכים א ו:כג–כח; ח:ו–ז) ---- */
 var ARKG=new T.Group();ARKG.visible=false;gH.add(ARKG);
 {const gold=mk(0xe0b440,{metalness:.85,roughness:.28,emissive:0x2a1c04}),gold2=mk(0xf3cc62,{metalness:.9,roughness:.22,emissive:0x3a2806}),face=mk(0x6a4a1a,{roughness:.6});
  const tWing=cv(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#c99a2c');g.addColorStop(.6,'#efc860');g.addColorStop(1,'#d9a93a');c.fillStyle=g;
   c.beginPath();c.moveTo(0,h*.78);c.bezierCurveTo(w*.18,h*.5,w*.45,h*.16,w*.98,h*.03);   // קצה עליון: קשת מגב הכנף אל הקצה
   for(let i=0;i<9;i++){const x1=w*(.98-i*.105),y1=h*(.03+i*.095),x2=w*(.98-(i+1)*.105),y2=h*(.03+(i+1)*.095);c.quadraticCurveTo(x1+10,y1+h*.07,x2,y2)}   // קצה תחתון: נוצות מדורגות
   c.lineTo(0,h*.96);c.closePath();c.fill();c.strokeStyle='rgba(120,80,10,.55)';c.lineWidth=2;
   for(let i=0;i<9;i++){c.beginPath();c.moveTo(w*(.08+i*.04),h*(.8-i*.03));c.quadraticCurveTo(w*(.4+i*.06),h*(.4-i*.02),w*(.96-i*.05),h*(.06+i*.1));c.stroke()}});
  const mWing=new T.MeshStandardMaterial({map:tWing,transparent:true,alphaTest:.4,side:T.DoubleSide,metalness:.5,roughness:.4,emissive:0x2a1c04});
  const add=(g,geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=false;g.add(o);return o};
  // הארון: אורך 2.5 (ציר מזרח־מערב), רוחב 1.5, גובה 1.5; על אבן השתיה
  const A=new T.Group();A.position.set(-137,YH+.35,ZC);ARKG.add(A);
  add(A,new T.BoxGeometry(2.5,1.4,1.5),gold,0,.7,0);add(A,new T.BoxGeometry(2.6,.14,1.6),gold2,0,1.45,0);   // גוף וכפורת
  add(A,new T.BoxGeometry(2.56,.1,1.56),gold2,0,1.3,0);   // זר זהב סביב
  [-1,1].forEach(sz=>[-1,1].forEach(sx=>{add(A,new T.TorusGeometry(.12,.04,8,14),gold2,sx*1.0,.9,sz*.78,0,Math.PI/2,0);}));   // ארבע טבעות (גבים) בצלעות הארוך
  [-1,1].forEach(sz=>add(A,new T.CylinderGeometry(.07,.07,6.4,10),gold2,.7,.9,sz*.9,0,0,Math.PI/2));   // הבדים: משתלשלים מזרחה אל מול הפרוכת
  [-1,1].forEach(sz=>add(A,new T.SphereGeometry(.11,10,8),gold2,3.95,.9,sz*.9));
  // שני כרובים בני עשר אמות: פנים לבית (מזרחה), כנפיים פרושות לשני הצדדים
  [-1,1].forEach(sz=>{const C=new T.Group();C.position.set(-137,YH,ZC+sz*5);ARKG.add(C);
   add(C,new T.CylinderGeometry(1.5,2.1,5.6,18),gold,0,2.8,0);   // גוף (ברכיים ורגליים מכוסים)
   add(C,new T.CylinderGeometry(1.15,1.5,2.6,18),gold2,0,6.8,0);add(C,new T.CylinderGeometry(.5,.8,.9,12),gold,0,8.4,0);   // חזה וצוואר
   add(C,new T.SphereGeometry(.95,16,12),face,.12,9.35,0,0,0,0);add(C,new T.SphereGeometry(.2,8,6),gold,.95,9.4,.35);add(C,new T.SphereGeometry(.2,8,6),gold,.95,9.4,-.35);   // פנים (מזרחה)
   add(C,new T.TorusGeometry(.9,.12,8,18),gold2,0,10.15,0,Math.PI/2,0,0);   // כתר
   [-1,1].forEach(sw=>{const w=add(C,new T.PlaneGeometry(5,6.2),mWing,0,6.4,sw*2.5,0,Math.PI/2,0);w.scale.x=sw;w.userData.wing=1});   // כנף חמש אמות לכל צד
  });
 }
 // לוח זהב ממוסגר בקיר הצפוני ודלת זהב קטנה (פשפש)
 box(gH,-110,YH+13,ZC-9.5,7,5,.3,M.gold,{ns:1});box(gH,-110,YH+13.6,ZC-9.4,5.8,3.8,.3,mDw,{ns:1});rep(4,i=>box(gH,-110,YH+14.2+i*.8,ZC-9.25,4.6,.22,.05,M.gold,{ns:1}));
 [-1.45,1.45].forEach(q=>box(gH,-95+q,YH,ZC-9.55,.35,5.2,.3,M.gold,{ns:1}));box(gH,-95,YH+5.1,ZC-9.55,3.3,.35,.3,M.gold,{ns:1});
 // שני כני הזהב לפני הפרוכת, להנחת מזרקי הדם ביום הכיפורים (יומא ה:ג–ד; הסרט 34:05): קנה מכופתר וראש כגביע, בלי להבה
 {const g=new T.LatheGeometry([[0,0],[.3,0],[.28,.08],[.1,.16],[.07,.5],[.13,.6],[.07,.72],[.07,1.35],[.13,1.46],[.07,1.58],[.07,1.9],[.18,2.05],[.3,2.4],[.27,2.4],[.14,2.12],[0,2.1]].map(p=>new T.Vector2(p[0],p[1])),10);
  const sg=HANP.stands=new T.Group();gH.add(sg);[-2.5,2.5].forEach(o=>{const m=new T.Mesh(g,M.gold);m.position.set(-124.8,YH,ZC+o);sg.add(m)});lbl('כני הזהב',-124.8,YH+3.4,ZC+2.5,'hekhal',35)}
 /* ===== כלי ההיכל לפי "קונטרס כלי המקדש" (פירוט ופערים: KLEI_HAMIKDASH_NOTES.md). 1 טפח = 1/6 אמה. מזבח הזהב 5×5 טפחים וגובה 12 (קצח); שולחן 2×1×1.5 אמה (רמב"ם, 12×6×9 טפחים) עם מסגרת למטה, רגליים מרובעות/עגולות, שתי מערכות של 6 חלות כ"תיבה פרוצה", 28 קנים, 4 סניפים, 2 בזיכים; מנורה 18 טפחים כדעת הרמב"ם: בסיס חצי כדור על 3 רגלים, 6 קנים ישרים באלכסון, 22 גביעים, 11 כפתורים, 9 פרחים, 7 נרות שפיותיהם למערב, ושלוש מעלות אבן במערבה ===== */
 {const TF=1/6,gm=mk(0xf0c040,{metalness:.72,roughness:.26,emissive:0x3a2600}),gm2=mk(0xd9a52a,{metalness:.7,roughness:.32,emissive:0x2c1c00}),gd=mk(0xf0c040,{metalness:.72,roughness:.26,emissive:0x3a2600,side:T.DoubleSide}),dk=mk(0x1a1208,{roughness:1}),
  bread=mk(0xc98a3c,{roughness:.85}),inc=mk(0xf6efd8,{roughness:.9}),dm=new T.Object3D(),BXG=new T.BoxGeometry(1,1,1),
  inst=(geo,m,L,g)=>{const im=new T.InstancedMesh(geo,m,L.length);L.forEach((a,i)=>{dm.position.set(a[0],a[1],a[2]);dm.rotation.set(a[3]||0,a[4]||0,a[5]||0);dm.scale.set(a[6]==null?1:a[6],a[7]==null?1:a[7],a[8]==null?1:a[8]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.frustumCulled=false;im.userData.st=1;(g||gH).add(im);return im},
  lathe=(pts,m,x,y,z,g)=>{const me=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),14),m);me.position.set(x,y,z);(g||gH).add(me);return me};
  /* מזבח הזהב (מזבח הקטורת): עץ שיטים מצופה זהב; הכרעת המחבר: רוחב 5 טפחים (אמה בת 5) וגובה 12 טפחים כולל הקרנות; קרנות טפח על טפח ברום טפח, חלולות; זר זהב גבוה משהו סביב הגג; בבית עולמים אין טבעות */
  const _hanG=gH.children.length;
  {const GX=-114.5,GW=5*TF,BH=2-TF;box(gH,GX,YH+.12,ZC,3,.02,3,MV,{ns:1});box(gH,GX,YH,ZC,GW,BH,GW,gm,{c:1});
   [-1,1].forEach(s=>{box(gH,GX,YH+BH,ZC+s*(GW/2-.02),GW,.045,.04,gm,{ns:1});box(gH,GX+s*(GW/2-.02),YH+BH,ZC,.04,.045,GW-.08,gm,{ns:1})});
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{box(gH,GX+a*(GW/2-TF/2),YH+BH,ZC+b*(GW/2-TF/2),TF,TF,TF,gm,{ns:1});box(gH,GX+a*(GW/2-TF/2),YH+2-.004,ZC+b*(GW/2-TF/2),TF*.6,.005,TF*.6,dk,{ns:1})});
   {const L=[],e=GW/2-.02;rep(6,i=>{const q=-GW/2+TF+.045+i*(GW-2*TF-.09)/5;[-1,1].forEach(s=>L.push([GX+q,YH+BH+.075,ZC+s*e],[GX+s*e,YH+BH+.075,ZC+q]))});inst(new T.ConeGeometry(.028,.065,5),gm,L)}}   // שיני הזר סביב הגג (הסרט 40:45, 43:02)
  hanWrap('goldAlt',gH,_hanG);const _hanT=gH.children.length;
  /* שולחן לחם הפנים */
  {const TX=-119,TZ=ZC-7,TL=2,TW=1,TH=1.5,tt=.1,fh=TF,lg=.14,Ly0=YH+TH,pitch=2*TF,lw=5*TF,ll=6*TF,gap=.1667,sc=lw/2+gap;
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const lx=TX+a*(TL/2-.12),lz=TZ+b*(TW/2-.12);   // רגל: מרובעת בחציה העליון, עגולה בחציה התחתון
    box(gH,lx,YH+.72,lz,lg,TH-tt-.72,lg,gm,{ns:1});const c=new T.Mesh(new T.CylinderGeometry(.05,.075,.72,10),gm);c.position.set(lx,YH+.36,lz);gH.add(c);cyl(gH,lx,YH,lz,.1,.05,gm2,10);
    const rg=new T.Mesh(new T.TorusGeometry(.075,.02,6,12),gm2);rg.position.set(lx,YH+TH-tt-fh/2,lz+b*(lg/2+.02));rg.rotation.y=Math.PI/2;gH.add(rg)});   // טבעת זהב על הרגל (לעמת המסגרת)
   [-1,1].forEach(s=>{box(gH,TX,YH+TH-tt-fh,TZ+s*(TW/2-.12),TL-.24-lg,fh,.06,gm2,{ns:1});box(gH,TX+s*(TL/2-.12),YH+TH-tt-fh,TZ,.06,fh,TW-.24-lg,gm2,{ns:1})});   // המסגרת: טפח גובה, למטה (הלכה), בין הרגליים
   box(gH,TX,YH+TH-tt,TZ,TL,tt,TW,gm,{ns:1});   // דף השולחן
   [-1,1].forEach(s=>{box(gH,TX,Ly0,TZ+s*(TW/2-.02),TL,.05,.04,gm,{ns:1});box(gH,TX+s*(TL/2-.02),Ly0,TZ,.04,.05,TW-.08,gm,{ns:1})});   // זר זהב
   COL.push([TX-TL/2,TX+TL/2,TZ-TW/2,TZ+TW/2,YH,YH+TH]);
   const sl=[],wl=[],kn=[],pl=[];
   [-1,1].forEach(s=>{const cx=TX+s*sc;for(let j=0;j<6;j++){const y=Ly0+j*pitch;sl.push([cx,y+.06,TZ,0,0,0,lw,.12,ll]);[-1,1].forEach(b=>wl.push([cx,y+.145,TZ+b*(ll/2-.03),0,0,0,lw,.29,.06]));   // חלה: 6×5 טפחים, שתי דפנות (7 אצבעות) – "תיבה פרוצה" (רמב"ם)
    if(j>0)(j==5?[-.2,.2]:[-.28,0,.28]).forEach(zz=>kn.push([cx,y-pitch+.12,TZ+zz,0,0,Math.PI/2,1,1,1]))}   // קנים: 3 מתחת לכל חלה (2 לעליונה), חצי קנה חלול
    [-1,1].forEach(b=>{const px=cx,pz=TZ+b*(TW/2+.13);cyl(gH,px,YH,pz,.2,.05,gm2,14);cyl(gH,px,YH+.05,pz,.13,.09,gm2,14);cyl(gH,px,YH+.14,pz,.07,.06,gm2,12);
     const p=new T.Mesh(new T.CylinderGeometry(.03,.04,3.4,8),gm);p.position.set(px,YH+.2+1.7,pz);gH.add(p);   // סניף: עמוד זהב עומד בארץ, בראש הערימה
     for(let j=0;j<6;j++)pl.push([px,Ly0+j*pitch+.17,pz-b*.1,0,0,0,lw,.26,.03])})});   // 6 לוחות לכל סניף (חזקוני), כנגד כל חלה
   inst(BXG,bread,sl);inst(BXG,bread,wl);inst(BXG,gm,pl);
   inst(new T.CylinderGeometry(.085,.085,lw,8,1,true,0,Math.PI),gd,kn);
   [-1,1].forEach(b=>{lathe([[0,0],[.05,0],[.09,.07],[.1,.09]],gd,TX,Ly0+.02,TZ+b*.2);const pi=new T.Mesh(new T.SphereGeometry(1,10,6),inc);pi.scale.set(.08,.035,.08);pi.position.set(TX,Ly0+.1,TZ+b*.2);gH.add(pi)})}   // שני בזיכי לבונה על השולחן, בין המערכות (רמב"ם)
  hanWrap('table',gH,_hanT);
  /* מנורה: 18 טפחים (3 אמות), רוחב 2 אמות; כדעת הרמב"ם (ציור הספר): בסיס חצי כדור על 3 רגלים; 6 קנים ישרים באלכסון מכפתורים בטפח 9, 11, 13 עד גובה 18; 22 גביעים, 11 כפתורים, 9 פרחים; הנרות ספינה קטנה, פיות למערב; שלוש מעלות אבן (חצי אמה גובה ועומק, רוחב 2 אמות) במערב המנורה */
  {const MX=-119,MZ=ZC+6.5,mg=new T.Group(),Y=t=>t*TF,fl=[[0,0],[.025,0],[.05,.05],[.085,.1],[.105,.155],[.09,.165]],cupG=new T.CylinderGeometry(.034,.08,1,10),kG=new T.SphereGeometry(1,10,8),fG=new T.LatheGeometry(fl.map(p=>new T.Vector2(p[0],p[1])),10);
   mg.position.set(MX,YH,MZ);gH.add(mg);HANP.menorah=mg;
   const arm=(ax,ay,az,bx,by,bz,r)=>{const d=new T.Vector3(bx-ax,by-ay,bz-az),L=d.length(),m=new T.Mesh(new T.CylinderGeometry(r,r,L,8),gm);m.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());mg.add(m)};
   const cups=[],knobs=[],flows=[],lamps=[],spouts=[],flames=[];
   const top=z=>{[2.54,2.61,2.68].forEach(y=>cups.push([0,y,z,0,0,0,1,.09,1]));knobs.push([0,2.78,z,0,0,0,.055,.07,.055]);flows.push([0,2.84,z,0,0,0,1,1,1])};   // ראש הקנה: ג׳ גביעים, כפתור, פרח
   const dome=new T.Mesh(new T.SphereGeometry(.4,20,10,0,Math.PI*2,0,Math.PI/2),gm);dome.position.y=.09;dome.scale.y=.95;mg.add(dome);   // בסיס חצי כדור (רמב"ם)
   [90,210,330].forEach(a=>{const r=a*Math.PI/180,f=new T.Mesh(new T.SphereGeometry(.065,8,6),gm2);f.position.set(Math.cos(r)*.32,.06,Math.sin(r)*.32);mg.add(f)});   // 3 רגלים
   flows.push([0,.44,0,0,0,0,1,1,1]);   // פרח בראש הבסיס
   arm(0,.5,0,0,3.0,0,.03);   // הקנה האמצעי, 18 טפחים
   cups.push([0,.865,0,0,0,0,1,.07,1]);knobs.push([0,.93,0,0,0,0,.05,.06,.05]);flows.push([0,.95,0,0,0,0,.9,.9,.9]);   // טפח 6: גביע, כפתור ופרח
   top(0);
   [[9,.9167],[11,.6111],[13,.3056]].forEach(([t,zk])=>{const yk=Y(t-.5);knobs.push([0,yk,0,0,0,0,.06,.083,.06]);   // כפתור בטפח 9/11/13, ממנו יוצאים שני קנים
    [-1,1].forEach(s=>{arm(0,yk,0,0,2.5,s*zk,.026);arm(0,2.5,s*zk,0,2.85,s*zk,.022);top(s*zk)})});
   for(let i=0;i<7;i++){const z=(i-3)*.30556;lamps.push([0,3.03,z,0,0,0,.095,.035,.06]);spouts.push([-.105,3.035,z,0,0,0,.06,.02,.028]);flames.push([0,3.13,z,0,0,0,.045,.07,.045])}   // 7 נרות; פיות למערב (-x)
   inst(cupG,gm,cups,mg);inst(kG,gm,knobs,mg);inst(fG,gd,flows,mg);inst(kG,gm,lamps,mg);inst(BXG,gm,spouts,mg);inst(kG,M.flame,flames,mg);
   [[.75,1.5],[1.25,1],[1.75,.5]].forEach(([d,h])=>box(gH,MX-d,YH,MZ,.5,h,2,M.marble,{c:1}))}}   // שלוש מעלות האבן (משנה תמיד ג:ט): הכהן עומד על העליונה, בגובה הנרות
 const il=new T.PointLight(0xffc070,.45,60);il.position.set(-110,YH+24,ZC);gH.add(il);var hekLight=il;
 const il2=new T.PointLight(0xffd090,.3,30);il2.position.set(-137,YH+16,ZC);gH.add(il2);
 Object.values(I).forEach(i=>i.fin(gH));
 lbl('האולם · 100 רוחב × 11',-70,YH+97,ZC,'hekhal',650,1);lbl('ההיכל · 100×100×100',-120,YH+104,ZC,'hekhal',650,1);
 lbl('פתח ההיכל 20×10',-81,YH+22,ZC,'hekhal',110);lbl('שער האולם 40×20',-62,YH+42,ZC,'hekhal',160);lbl('העליה · 40 אמה',-120,YH+92,ZC,'hekhal',280);
 lbl('38 תאים',-122,YH+36,ZC-34,'hekhal',230);lbl('קודש הקדשים 20×20',-137,YH+30,ZC,'hekhal',90);lbl('ההיכל 40×20',-106,YH+30,ZC,'hekhal',90);
 lbl('מנורה',-119,YH+6,ZC+6.5,'hekhal',60);lbl('שולחן הלחם',-119,YH+4.5,ZC-7,'hekhal',60);lbl('מזבח הזהב',-114.5,YH+4.5,ZC,'hekhal',60);lbl('אבן שתיה',-137,YH+2.5,ZC,'hekhal',60);lbl('פרוכת',-126.5,YH+22,ZC,'hekhal',60);
 lbl('גפן הזהב',-78,YH+36,ZC,'hekhal',110);lbl('בית הכלים: מנורות זהב',-77,YH+11,ZC-27,'hekhal',90);lbl('בית הכלים: כלי זהב',-77,YH+11,ZC+27,'hekhal',90);
 lbl('תאים: כלי שרת · אוצר · מנורות',-125,YH+12,ZC+38,'hekhal',200)}

/* ---- תוויות כלליות ---- */
[['הר הבית · 500×500 אמה',0,70,-60,'mount',1800,1],['שער שושן (מזרח)',246,30,ZC,'mount',500],['שערי חולדה (דרום)',25,30,246,'mount',500],['שער קיפונוס (מערב)',-246,30,-100,'mount',500],['שער טדי (צפון) · פתח מחודד, יציאת המסיבה',-102,24,-246,'mount',500],
 ['הסטיו המלכותי',0,76,205,'mount',700,1],['סטיו שלמה (מזרח)',230,34,-60,'mount',400],['גשר הכבשים · פרה אדומה',420,6,ZC,'env',900],
 ['החיל והסורג',167,5,-57,'chel',260],['עזרת נשים · 135×135',85,14,-57.5,'nashim',500,1],['שער ניקנור',14.5,38,ZC,'nashim',320],['ט״ו מעלות',21,17,ZC,'nashim',100],
 ['עזרת ישראל · 11 אמה',6.5,19,-100,'azarah',160],['עזרת כהנים · 11 אמה',-4.5,19,-100,'azarah',160],['העזרה · 187×135',-70,64,-125,'azarah',700,1],
 ['מנורות שמחת בית השואבה',85,66,-57,'nashim',300],['לשכת נזירים',132,19,-10,'nashim',120],['לשכת עצים',132,19,-105,'nashim',120],['לשכת מצורעים',37,19,-105,'nashim',120],['לשכת שמן ויין',37,19,-10,'nashim',120]].forEach(a=>lbl(a[0],a[1],a[2],a[3],a[4],a[5],a[6]));

/* ---- עמודים (מופע חוזר) + אינסטנס ---- */
{const geo=new T.CylinderGeometry(1,1,1,14);geo.translate(0,.5,0);const im=new T.InstancedMesh(geo,M.marble,cols.length),m4=new T.Matrix4();
 cols.forEach((c,i)=>{m4.makeScale(c[4],c[3],c[4]);m4.setPosition(c[0],c[2],c[1]);im.setMatrixAt(i,m4);COL.push([c[0]-c[4],c[0]+c[4],c[1]-c[4],c[1]+c[4],c[2],c[2]+c[3],gSt])});im.castShadow=im.receiveShadow=true;im.userData.st=1;gSt.add(im)}
// כותרות זהב ובסיסי שיש לעמודי הסטווים (מהסרטון: עמודי שיש עם כותרת מוזהבת)
{const g1=new T.CylinderGeometry(1.5,1,1,12),g2=new T.CylinderGeometry(1.2,1.35,1,12);g1.translate(0,.5,0);g2.translate(0,.5,0);
 const ic=new T.InstancedMesh(g1,M.gold,cols.length),ib=new T.InstancedMesh(g2,M.marble,cols.length),m4=new T.Matrix4();
 cols.forEach((c,i)=>{const k=c[5]?0:1;m4.makeScale(c[4]*k,c[4]*1.6*k,c[4]*k);m4.setPosition(c[0],c[2]+c[3]-c[4]*1.6,c[1]);ic.setMatrixAt(i,m4);m4.makeScale(c[4],c[4]*.7,c[4]);m4.setPosition(c[0],c[2],c[1]);ib.setMatrixAt(i,m4)});
 ic.castShadow=ib.castShadow=true;ic.userData.st=ib.userData.st=1;gSt.add(ic,ib);
 const pl=cols.filter(c=>c[5]),ia=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mk(0xb89a60,{roughness:.85}),pl.length);   // כותרות הגוש בגוון שחום־אוקר (הסרטון 06:30–06:40)
 pl.forEach((c,i)=>{m4.makeScale(c[4]*2.6,c[4],c[4]*2.6);m4.setPosition(c[0],c[2]+c[3]-c[4]*.5,c[1]);ia.setMatrixAt(i,m4)});ia.castShadow=true;ia.userData.st=1;gSt.add(ia)}
// עשן המערכה – עמוד ישר
const smoke=[];{const t=cv(64,64,(c,w,h)=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
 rep(26,i=>{const s=new T.Sprite(new T.SpriteMaterial({map:t,color:0xcfc8c0,transparent:true,depthWrite:false,fog:true}));s.userData={p:i/26};gA.add(s);smoke.push(s)}); if(HANP.fire)smoke.forEach(s=>HANP.fire.add(s))}
