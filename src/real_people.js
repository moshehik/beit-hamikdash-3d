/* ---------- אנשים "אמיתיים" (22.11.2026) – תמונות אנשים צילומיות מ-Gemini (אורקל) במקום הדמויות הסגנוניות בקהל ----------
 איך זה עובד: ההמון (crowd.js) נבנה ממופעים (InstancedMesh: robe+head) לכל אוכלוסייה (man/woman/kohen/levi/sage/sit). כשהמתג "אנשים אמיתיים" דולק,
 לכל בריכה מתווסף InstancedMesh של מרובעים מוטי־מצלמה (בילבורד גלילי, ציר Y) שחולק את אותה instanceMatrix – כלומר אותו מיקום/כיוון/קנה מידה של כל דמות, בלי לגעת
 בלוגיקת התנועה. הצללן בוחר לכל דמות תא מתוך אטלס (קדמי/אחורי לפי הכיוון שבו הדמות פונה ביחס למצלמה), היפוך שמאל־ימין ושונות צבע קלה כדי שלא ייראו שכפולים.
 הנתונים (אטלסי WebP, base64 גולמי – בלי data: בגלל נטפרי) נטענים עצל רק בלחיצה על המתג: window.REAL_PEOPLE (מוטמע בבנייה עם REAL=1) או fetch של window.REAL_PEOPLE_URL (באתר החי).
 כל כשל (רשת/פענוח/מסנן) => חוזרים בשקט לדמויות הסגנוניות. ברירת מחדל: דלוק (22.11, ביקשה משה; הכיבוי נזכר ב-localStorage realPplOff2, ר' ui()). כלי הפקה: tools/gen-people.mjs → tools/pack-people.py → assets/people/people.json. תיעוד: docs/real-people.md */
let REALP_FREEZE=null;
/* RP-ANIM-START (טהור, בלי THREE/DOM – נבדק ב-node: tools/crowd-node.cjs)
   25.11 "עדין קופץ ומתחלף": (1) קצב הפריימים היה לפי מרחק בלבד – כשהזמן רץ ההולכים נעים עד ~7.5 אמות/ש' והתמונה התחלפה 8–14 פעמים בשנייה. עכשיו: שלב הצעד לפי אורך צעד של אדם בגובה 3.4 אמות, עם תקרת קצב.
   (2) הבחירה חזית/פרופיל/גב נעשתה בשיידר לפי זווית בלבד – מי שעמד על הגבול (נדנוד עמידה) הבהב. עכשיו: היסטרזה, שהות מינימלית ומעבר בזמן; "הולך" עם היסטרזה. */
const RPANIM={
 RATE:2.1,       // רדיאן לאמה (2π ≈ זוג צעדים של 3 אמות)
 MAXRATE:5.6,    // תקרה: ~1.8 צעדים בשנייה גם כשהתנועה מואצת
 DWELL:.7,       // שניות מינימום בין החלפות תצוגה
 FADE:.3,        // משך המעבר המפוזר בין תצוגות
 state(){return{ph:0,sp:0,walk:0,wk:0,cat:0,mir:0,code:0,prev:0,pw:0,dwell:9,init:0}},
 // d = קוסינוס בין כיוון הדמות לכיוון המצלמה; sd = הרכיב לרוחב המסך (>0 פונה ימינה); dist = התקדמות בפריים (בלי קפיצות)
 step(st,dt,dist,d,sd,hasSide,reset){
  if(reset){st.init=0;st.sp=0;st.walk=0;st.wk=0}
  const v=dist/dt;st.sp+=(v-st.sp)*Math.min(1,dt*5);
  if(!st.walk&&st.sp>.4)st.walk=1;else if(st.walk&&st.sp<.16)st.walk=0;
  st.wk+=(st.walk-st.wk)*Math.min(1,dt*6);
  if(st.walk)st.ph+=Math.min(v*this.RATE,this.MAXRATE)*dt;
  // פרופיל נכנסים כש-|d|<IN ויוצאים רק כש-|d|>OUT; בעמידה הפער גדול (נדנוד/עצירה לא מחליפים תמונה), בהליכה הסף גבוה (רואים אותו מהצד)
  const IN=st.walk?.82:.4,OUT=st.walk?.93:.8;
  let cat=st.cat,mir=st.mir;
  if(!st.init){cat=hasSide?(Math.abs(d)<=(st.walk?.87:.6)?2:d>0?0:1):(d>=0?0:1);mir=sd<0?1:0}
  else{
   if(!hasSide){if(cat===2)cat=d>=0?0:1;else if(cat===0&&d<-.2)cat=1;else if(cat===1&&d>.2)cat=0}
   else if(cat===2){if(d>OUT)cat=0;else if(d<-OUT)cat=1}
   else if(cat===0){if(d<IN)cat=d<-IN?1:2}
   else if(d>-IN)cat=d>IN?0:2;
   if(sd>.3)mir=0;else if(sd<-.3)mir=1;
  }
  const code=cat===2?2+mir:cat;st.dwell+=dt;
  if(!st.init){st.init=1;st.cat=cat;st.mir=mir;st.code=st.prev=code;st.pw=0;st.dwell=9}
  else if(code!==st.code&&st.dwell>=this.DWELL){st.prev=st.code;st.code=code;st.cat=cat;st.mir=mir;st.pw=1;st.dwell=0}
  if(st.pw>0)st.pw=Math.max(0,st.pw-dt/this.FADE);
  return st}
};
/* RP-ANIM-END */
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
    im.onload=()=>{if(im.naturalWidth<8)return no(new Error('blocked image '+k+v));const t=new T.Texture(im);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;(texs[k]=texs[k]||{})[v]=t;if(!e.al)sigOf(im,e);URL.revokeObjectURL(url);ok()};
    im.onerror=()=>no(new Error('decode '+k+v));im.src=url}))}
  return Promise.all(jobs).then(()=>{for(const k in d.kinds)matchTables(d.kinds[k])})}
 /* זהות אחידה בין תצוגות: תא קדמי, אחורי ופרופיל הם אנשים שונים (גיליונות נפרדים) – לכן דמות שהסתובבה "הפכה לאחרת". חותמת צבע (ראש/גו/שולי הבגד) לכל תא, ולכל תא קדמי נבחרים תאי אחורי/פרופיל הדומים לו ביותר (אחד מהשלושה הקרובים – לגיוון). */
 const lin=v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92},lf=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
 function lab(r,g,b){r=lin(r);g=lin(g);b=lin(b);const X=lf((.4124*r+.3576*g+.1805*b)/.95047),Y=lf(.2126*r+.7152*g+.0722*b),Z=lf((.0193*r+.1192*g+.9505*b)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]}
 const SB=[[.03,.17],[.27,.45],[.5,.66],[.72,.9]],SW=[.6,1.6,1.4,1];
 function sigOf(im,e){e.sig=null;try{const c=document.createElement('canvas'),W=im.naturalWidth,H=im.naturalHeight;c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const sx=W/e.w,sy=H/e.h;
   e.sig=e.cells.map(cl=>{const X=Math.round(cl[0]*sx),Y=Math.round(cl[1]*sy),w=Math.max(1,Math.round(cl[2]*sx)),h=Math.max(1,Math.round(cl[3]*sy)),px=x.getImageData(X,Y,w,h).data;
    return SB.map(b=>{const hr=new Uint16Array(256),hg=new Uint16Array(256),hb=new Uint16Array(256);let n=0;for(let yy=(h*b[0])|0;yy<(h*b[1])|0;yy++)for(let xx=0;xx<w;xx++){const o=(yy*w+xx)*4;if(px[o+3]>140){hr[px[o]]++;hg[px[o+1]]++;hb[px[o+2]]++;n++}}
     if(n<8)return null;const med=h=>{let a=0;for(let i=0;i<256;i++){a+=h[i];if(a>=n/2)return i}return 0};return lab(med(hr),med(hg),med(hb))})})}catch(err){e.sig=null}}   // חציון צבע בארבע רצועות גובה (מצנפת/חזה/בטן/שולי הבגד) במרחב Lab
 function sigDist(a,b){let s=0,wt=0;for(let i=0;i<4;i++){if(!a[i]||!b[i])continue;const dl=a[i][0]-b[i][0],da=a[i][1]-b[i][1],db=a[i][2]-b[i][2];s+=SW[i]*(dl*dl+da*da+db*db);wt+=SW[i]}return wt?s/wt:1e9}
 function matchTables(K){const F=K.front;if(!F||!F.sig)return;K.m={};['back','side'].forEach(v=>{const V=K[v];if(!V||!V.sig||V.sig.length!=V.cells.length)return;K.m[v]=F.sig.map(fs=>V.sig.map((vs,j)=>[sigDist(fs,vs),j]).sort((p,q)=>p[0]-q[0]).slice(0,2).map(q=>q[1]))})}
 const matchIdx=(K,v,fi,r)=>{const L=K.m&&K.m[v]&&K.m[v][fi];return L&&L.length?L[r<.72?0:Math.min(1,L.length-1)]:null};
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
  uniform vec4 aF,aB,aS,aS2,aV,aN,aW;uniform vec3 aM;   // דמות בודדת (Group): התא והגוון כ-uniform; המטריצה = modelMatrix (כולל הטיית הגוף בכריעה/השתחוויה)
  #else
  attribute vec4 aF;attribute vec4 aB;attribute vec4 aS;attribute vec4 aS2;attribute vec4 aV;attribute vec4 aN;attribute vec4 aW;attribute vec3 aM;   // aF/aB/aS/aS2: מלבן התא באטלס (קדמי/אחורי/פרופיל בצעד/פרופיל רגליים צמודות); aV: x=היפוך(±1) yzw=גוון; aN: עוגן לכל תצוגה; aM: שלב צעד, הולך, הופעה; aW: תצוגה נוכחית, קודמת, משקל הקודמת, הולך(0/1)
  #endif
  uniform vec2 sF,sB,sS,sS2;uniform float uH,uCellH,uSide,uW2,uScale;varying float vVis;
  varying vec4 vA;   // xy: מקום במרחב העולם יחסית לנקודת הרגליים (X לאורך מסך, Y למעלה); z: שלב צעד; w: הולך (0..1)
  varying vec4 vB;   // rgb: גוון; a: משקל התצוגה השנייה (מעבר מדורג בין קדמי/פרופיל/אחורי)
  varying vec4 vP1;varying vec4 vP2;   // לכל תצוגה: x=סוג (0 קדמי,1 אחורי,2 פרופיל) y=היפוך z=יחס רוחב/גובה w=עוגן ברוחב התא
  varying vec4 vS;varying vec4 vR1;varying vec4 vR2;   // vS: 1/רוחב ו-1/גובה בעולם של שתי התצוגות; vR: מלבן התא באטלס (UV)
  #include <fog_pars_vertex>
  vec4 rectOf(float bk){return bk>2.5?aS2:(bk>1.5?aS:(bk>.5?aB:aF));}
  vec2 szOf(float bk){return bk>2.5?sS2:(bk>1.5?sS:(bk>.5?sB:sF));}
  float anOf(float bk){return bk>2.5?aN.w:(bk>1.5?aN.z:(bk>.5?aN.y:aN.x));}
  vec4 uvOf(vec4 r,vec2 sz){return vec4(r.x/sz.x,1.-(r.y+r.w)/sz.y,(r.x+r.z)/sz.x,1.-r.y/sz.y);}
  void main(){
   #ifdef SINGLE
   mat4 M=modelMatrix;vec3 upv=normalize(M[1].xyz);float sy=uScale;
   #else
   mat4 M=instanceMatrix;vec3 upv=vec3(0.,1.,0.);float sy=length(M[1].xyz);
   #endif
   vec3 c=M[3].xyz;
   if(sy<1e-4){gl_Position=vec4(2.,2.,2.,1.);vA=vec4(0.);vB=vec4(0.);vP1=vec4(0.);vP2=vec4(0.);vS=vec4(1.);vR1=vec4(0.);vR2=vec4(0.);vVis=0.;return;}
   vec2 v=normalize(cameraPosition.xz-c.xz+vec2(1e-5));
   vec3 right=vec3(v.y,0.,-v.x);
   float wk=aM.y,ph=aM.x;   // aM: x=שלב הצעד, y=עוצמת ההליכה (0..1)
   /* התצוגה (0 קדמי, 1 אחורי, 2 פרופיל ימינה, 3 פרופיל שמאלה) נקבעת ב-RPANIM (היסטרזה + מעבר בזמן), לא כאן – כדי שלא תהבהב */
   float bk1=min(aW.x,2.),bk2=min(aW.y,2.),bl=aW.z;
   /* שני פריימים אמיתיים של הליכה (אותו אדם): צעד רחב כשהרגליים פתוחות, רגליים צמודות באמצע הצעד; עומד = רגליים צמודות */
   float sk=(uW2>.5&&(aW.w<.5||abs(cos(ph))<.62))?3.:2.;
   if(bk1>1.5)bk1=sk;if(bk2>1.5)bk2=sk;
   float hs=bl>0.?1.:0.;
   vec4 r1=rectOf(bk1),r2=rectOf(bk2);
   float h1=uH*sy*(r1.w/uCellH),w1=h1*(r1.z/r1.w),h2=uH*sy*(r2.w/uCellH),w2=h2*(r2.z/r2.w);
   float raw1=anOf(bk1),raw2=anOf(bk2);
   float mf=aV.x>0.?0.:1.;
   float mir1=bk1>1.5?step(2.5,aW.x):mf,mir2=bk2>1.5?step(2.5,aW.y):mf;
   float an1=mir1>.5?1.-raw1:raw1,an2=mir2>.5?1.-raw2:raw2;
   float ps=mix(.3,.06,uW2),padw=wk*max((bk1>1.5?ps:.09)*w1,hs*(bk2>1.5?ps:.09)*w2);   // ריפוד המרובע כשהולכים – הרגליים/שולי הגלימה זזים אל מחוץ לתא
   float Lw=max(an1*w1,hs*an2*w2)+padw,Rw=max((1.-an1)*w1,hs*(1.-an2)*w2)+padw,Hh=max(h1,hs*h2),pb=.05*wk*h1;
   float X=mix(-Lw,Rw,corner.x),Y=mix(-pb,Hh,corner.y);
   float bow=1.;
   #ifndef SINGLE
   bow=1.-.5*clamp(1.-M[1].y/max(sy,1e-4),0.,1.);   // כריעה/השתחוויה בהמון (הטיית הגוף במטריצה): התמונה מתקצרת כלפי הרגליים
   #endif
   float sgn=mir1>.5?-1.:1.;   // כיוון ההליכה על המסך (פרופיל)
   float lat=(bk1>1.5?sgn*mix(.04+.012*cos(2.*ph),.012,uW2):sin(ph)*.03)*Y*wk;   // פרופיל: גוף נוטה קדימה; קדמי/אחורי: משקל הגוף עובר מרגל לרגל (הראש מתנדנד לצדדים)
   /* מבט מגבוה: מרובע אנכי הופך ל"פס" ונעלם כשמסתכלים מלמעלה – נוטים אותו (סביב הרגליים) לעבר המצלמה ככל שהזווית גבוהה יותר */
   float el=atan(cameraPosition.y-(c.y+uH*sy*.5),length(cameraPosition.xz-c.xz)+1e-3),tl=clamp(el-.12,0.,1.1)*.62;
   vec3 up2=normalize(upv*cos(tl)+vec3(v.x,0.,v.y)*sin(tl));
   vec3 pos=c+right*(X+lat)+up2*(Y*bow)+vec3(0.,abs(sin(ph))*mix(.032,.014,uW2)*h1*wk,0.);   // קפיצת מרכז הכובד: הכי גבוה כשהרגליים נפגשות
   vA=vec4(X,Y,ph,wk);vB=vec4(aV.yzw,bl);vP1=vec4(bk1,mir1,r1.z/r1.w,raw1);vP2=vec4(bk2,mir2,r2.z/r2.w,raw2);vS=vec4(1./w1,1./h1,1./w2,1./h2);vR1=uvOf(r1,szOf(bk1));vR2=uvOf(r2,szOf(bk2));vVis=aM.z;
   vec4 mvPosition=viewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`;
 const FS=`uniform sampler2D tF,tB,tS,tS2;uniform vec3 uLight;uniform float uW2;varying float vVis;
  varying vec4 vA;varying vec4 vB;varying vec4 vP1;varying vec4 vP2;varying vec4 vS;varying vec4 vR1;varying vec4 vR2;
  #include <common>
  #include <fog_pars_fragment>
  vec4 viewCol(float bk,float mir,float asp,float raw,float iw,float ih,vec4 rc){
   float an=mir>.5?1.-raw:raw,sx=vA.x*iw+an;
   vec2 t=vec2(mir>.5?1.-sx:sx,vA.y*ih);   // קואורדינטות בתא (במרחב התמונה, 0..1; מחוץ לטווח = ריפוד)
   float wk=vA.w;
   if(wk>.01){float cs=abs(cos(vA.z)),sn=sin(vA.z),gz=pow(clamp((.5-t.y)/.5,0.,1.),2.4),zn=1.-smoothstep(0.,.4,t.y);   // gz: 0 במותניים .. 1 בקרקע; cs: פתיחת הצעד (מקסימום במגע, 0 כשהרגליים נפגשות)
    float dd=t.x-raw,sd=clamp(dd*3.5,-1.,1.);
    if(bk>1.5){if(uW2<.5){   // פרופיל בלי פריימי הליכה: הרגליים (והשוליים) נפתחות ונסגרות סביב ציר הירך; הרווח בין הרגליים נמתח; הרגל המתנדנדת (שמאל/ימין לסירוגין) מורמת
     float sh=(.03-.36*(1.-cs))*gz*wk/asp;   // המקור = צעד רחב (מגע); כשהרגליים נפגשות (cs=0) הן נסגרות פנימה
     t.x=raw+sign(dd)*max(0.,abs(dd)-sh);
     t.y-=.07*max(0.,sn*sd)*wk*zn;}}
    else{   // קדמי/אחורי: רגל מורמת וסמוכה – הרגל הקרובה למצלמה נמוכה והרחוקה גבוהה; שולי הבגד מתרחבים מעט בצעד
     t.x=raw+dd/(1.+.07*cs*gz*wk);
     t.y+=.085*sn*sd*wk*zn;}}
   float inn=(t.x<0.||t.x>1.||t.y<0.||t.y>1.)?0.:1.;
   vec2 uv=rc.xy+clamp(t,0.,1.)*(rc.zw-rc.xy);   // דגימה תמיד (זרימה אחידה – נגזרות mip תקינות); מחוץ לתא = שקוף
   vec4 c=bk>2.5?texture2D(tS2,uv):(bk>1.5?texture2D(tS,uv):(bk>.5?texture2D(tB,uv):texture2D(tF,uv)));c.a*=inn;return c;}
  void main(){
   vec4 c=viewCol(vP1.x,vP1.y,vP1.z,vP1.w,vS.x,vS.y,vR1);
   if(vB.w>0.){vec4 c2=viewCol(vP2.x,vP2.y,vP2.z,vP2.w,vS.z,vS.w,vR2);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(n<vB.w)c=c2;}   // מעבר מדורג בין שתי תצוגות (פיזור)
   float th=.42;
   #ifdef USE_FOG
   th=mix(.42,.13,smoothstep(45.,150.,fogDepth));
   #endif
   if(c.a<th)discard;
   if(vVis<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.00583715,.06711056))+.37))>vVis)discard;   // הופעה הדרגתית (דמות חדשה/שעברה מקום לא "קופצת")   // מרחוק ה-mipmap מרכך את האלפא וסף קבוע היה מעלים אנשים דקים לגמרי – מורידים את הסף עם המרחק
   vec3 rgb=pow(c.rgb,vec3(2.2))*vB.rgb*uLight;gl_FragColor=vec4(rgb,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
   #include <fog_fragment>
  }`;
 const quad=(()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('corner',new T.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);return g})();
 const mats={};
 function material(kind){if(mats[kind])return mats[kind];const t=texs[kind],d=data.kinds[kind];
  const u=T.UniformsUtils.merge([T.UniformsLib.fog]);   // merge() CLONES texture uniforms (clone => version 0 => never uploaded), so the textures are assigned after it
  Object.assign(u,{tF:{value:t.front},tB:{value:(t.back||t.front)},tS:{value:(t.side||t.front)},tS2:{value:(t.side2||t.side||t.front)},uSide:{value:t.side?1:0},uW2:{value:t.side2?1:0},sS:{value:new T.Vector2((d.side||d.front).w,(d.side||d.front).h)},sS2:{value:new T.Vector2((d.side2||d.side||d.front).w,(d.side2||d.side||d.front).h)},sF:{value:new T.Vector2(d.front.w,d.front.h)},sB:{value:new T.Vector2((d.back||d.front).w,(d.back||d.front).h)},uH:{value:1.8},uScale:{value:1},uCellH:{value:d.front.cellH||data.cellH},uLight:{value:new T.Vector3(1,1,1)}});
  return mats[kind]=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,fog:true,side:T.DoubleSide})}
 const H0={kgg:3.45,kgw:3.4,kbasket:3.75,krake:3.4,kwave:3.45,ktrumpet:3.4};   // כהן גדול (תא אחד לכל כיוון, גובה מצנפת ≈ גובה הדגם התלת־ממדי)
 const heightOf=kind=>{if(H0[kind])return H0[kind];try{const g=CROWD.buildCrowdGeometry(kind);let m=0;[g.robe,g.head].forEach(x=>{x.computeBoundingBox();m=Math.max(m,x.boundingBox.max.y)});return m||1.8}catch(e){return 1.8}};
 let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 /* גיליון לא־מיושר (אנשים שונים בכל תצוגה) – לא עוברים לפרופיל, כדי שדמות לא תתחלף באמצע; גיליון של אדם יחיד נחשב מיושר */
 const hasSide=d=>!!d.side&&(!!d.front.al||d.front.cells.length===1);
 function build(P){
  if(P.real||!data||!data.kinds[P.kind]||!texs[P.kind])return;
  const d=data.kinds[P.kind],F=d.front,K=d.back||d.front,SD=d.side||d.front,S2=d.side2||SD,al=!!F.al,cap=P.cap;   // al: גיליונות מיושרים – תא i הוא אותו אדם בכל התצוגות
  const aF=new Float32Array(cap*4),aB=new Float32Array(cap*4),aS=new Float32Array(cap*4),aS2=new Float32Array(cap*4),aV=new Float32Array(cap*4),aN=new Float32Array(cap*4);seed=cap*31+P.kind.length*7;
  for(let i=0;i<cap;i++){const fi=(rnd()*F.cells.length)|0,rb=rnd(),rs=rnd(),bm=al?fi:matchIdx(d,'back',fi,rb),sm=al?fi:matchIdx(d,'side',fi,rs),bi=bm!=null?bm:(rb*K.cells.length)|0,si=sm!=null?sm:(rs*SD.cells.length)|0;
   const f=F.cells[fi],b=K.cells[bi],sd=SD.cells[si],s2=d.side2?S2.cells[si]:sd;aF.set(f.slice(0,4),i*4);aB.set(b.slice(0,4),i*4);aS.set(sd.slice(0,4),i*4);aS2.set(s2.slice(0,4),i*4);
   aN.set(al?[f[5]||.5,b[5]||.5,sd[5]||.5,s2[5]||.5]:[.5,.5,.5,.5],i*4);const s=.9+rnd()*.2;aV.set([rnd()<.5?1:-1,s*(.96+rnd()*.08),s*(.96+rnd()*.08),s*(.96+rnd()*.08)],i*4)}
  const g=quad.clone();for(const[n,a]of Object.entries({aF,aB,aS,aS2,aV,aN}))g.setAttribute(n,new T.InstancedBufferAttribute(a,4));const aM=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);aM.setUsage(T.DynamicDrawUsage);g.setAttribute('aM',aM);const aW=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);aW.setUsage(T.DynamicDrawUsage);g.setAttribute('aW',aW);P.rpM=aM;P.rpW=aW;P.rpPrev=new Float32Array(cap*3);P.rpSt=Array.from({length:cap},()=>RPANIM.state());P.rpSide=hasSide(d);
  const mat=material(P.kind);mat.uniforms.uH.value=heightOf(P.kind)*1.03;
  const m=new T.InstancedMesh(g,mat,cap);m.instanceMatrix=P.robe.instanceMatrix;m.frustumCulled=false;m.castShadow=false;m.count=P.robe.count;
  (P.robe.parent||scene).add(m);P.real=m}

 /* ---- דמויות בודדות (Group של כהן/כהן גדול – עובדי עזרה ושחקני סדרי העבודה): בילבורד ילד של ה-Group; גוף הדגם התלת־ממדי מוסתר (נשאר ל-raycast/בחירה), אביזרים שסומנו userData.keep וילדים שנוספו אחרי skin() נשארים.
    skin(g,kind,{seed}) – kind = kohen | kgg (כהן גדול בבגדי זהב) | kgw (כהן גדול ביום הכיפורים, לבן). כשאין נתונים/כבוי/כשל – הדמות התלת־ממדית הרגילה. ---- */
 const OBJS=[],qs=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('corner',new T.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);return g})();
 const _v=new T.Vector3();
 function matSingle(kind){const t=texs[kind],d=data.kinds[kind],base=material(kind),u=T.UniformsUtils.merge([T.UniformsLib.fog]);
  Object.assign(u,{tF:{value:t.front},tB:{value:(t.back||t.front)},tS:{value:(t.side||t.front)},tS2:{value:(t.side2||t.side||t.front)},uSide:{value:t.side?1:0},uW2:{value:t.side2?1:0},sS:{value:base.uniforms.sS.value},sS2:{value:base.uniforms.sS2.value},sF:{value:base.uniforms.sF.value},sB:{value:base.uniforms.sB.value},uH:{value:heightOf(kind)*(H0[kind]?1:1.03)},uScale:{value:1},uCellH:{value:d.front.cellH||data.cellH},uLight:{value:base.uniforms.uLight.value},
   aF:{value:new T.Vector4()},aB:{value:new T.Vector4()},aS:{value:new T.Vector4()},aS2:{value:new T.Vector4()},aN:{value:new T.Vector4(.5,.5,.5,.5)},aV:{value:new T.Vector4(1,1,1,1)},aM:{value:new T.Vector3()},aW:{value:new T.Vector4()}});
  return new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,fog:true,side:T.DoubleSide,defines:{SINGLE:1}})}
 function buildObj(S){if(S.mesh||!data||!data.kinds[S.kind]||!texs[S.kind])return;
  const d=data.kinds[S.kind],F=d.front,K=d.back||d.front,SD=d.side||d.front,m=matSingle(S.kind),u=m.uniforms,i=S.seed;
  const al=!!F.al,S2=d.side2||SD,fi=i%F.cells.length,bi0=al?fi:matchIdx(d,'back',fi,((i*7)%10)/10),si0=al?fi:matchIdx(d,'side',fi,((i*3)%10)/10),bi=bi0!=null?bi0:i%K.cells.length,si=si0!=null?si0:i%SD.cells.length;   // אותה "זהות" בכל התצוגות
  const cf=F.cells[fi],cb=K.cells[bi],cs=SD.cells[si],c2=d.side2?S2.cells[si]:cs;u.aF.value.fromArray(cf);u.aB.value.fromArray(cb);u.aS.value.fromArray(cs);u.aS2.value.fromArray(c2);u.aN.value.set(cf[5]||.5,cb[5]||.5,cs[5]||.5,c2[5]||.5);
  const mesh=new T.Mesh(qs,m);mesh.frustumCulled=false;mesh.castShadow=false;mesh.userData.realp=1;S.g.add(mesh);
  const bx=new T.Box3(),c0=new T.Vector3(),sz=new T.Vector3(),hp=new T.Vector3();
  mesh.raycast=(rc,out)=>{S.g.getWorldPosition(c0);const h=u.uH.value*(S.o.hit||1);sz.set(h*.16,h*.5,h*.16);c0.y+=h*.5;bx.min.copy(c0).sub(sz);bx.max.copy(c0).add(sz);if(rc.ray.intersectBox(bx,hp))out.push({distance:rc.ray.origin.distanceTo(hp),point:hp.clone(),object:mesh})};   // הגוף התלת־ממדי מוסתר ולכן NPCS (npcs.js) לא היה מוצא אותו בלחיצה: תיבת פגיעה סביב התמונה
  S.mesh=mesh;S.u=u;S.pv=new T.Vector3();S.pvOk=0;S.st=RPANIM.state();S.side=hasSide(d);if(S.o.h)u.uH.value=S.o.h}
 function showObj(S,v){if(v){buildObj(S);if(!S.mesh)return}if(!S.mesh)return;S.mesh.visible=v;S.body.forEach(b=>{b.visible=!v})}
 function objVis(g){for(let o=g;o;o=o.parent)if(o.visible===false)return false;return true}
 function skin(g,kind,o){const S={g,kind,o:o||{},seed:((o&&o.seed)|0)||(OBJS.length*5+2),body:[],mesh:null};g.traverse(m=>{if(m.isMesh&&!(m.userData.keep&&!S.o.all)&&!m.userData.realp)S.body.push(m)});OBJS.push(S);if(on&&data)showObj(S,true);return S}
 function unskin(S){const i=OBJS.indexOf(S);if(i>=0)OBJS.splice(i,1);if(S.mesh){S.g.remove(S.mesh);S.mesh=null}S.body.forEach(b=>{b.visible=true})}
 const _c=new T.Vector3();
 function tickObj(dt){for(const S of OBJS){const m=S.mesh;if(!m||!m.visible||!objVis(S.g)){S.pvOk=0;continue}S.g.getWorldPosition(_v);const am=S.u.aM.value;let reset=false,d=0;
   if(!S.pvOk){S.pv.copy(_v);S.pvOk=1;am.z=0;reset=true}
   else{d=Math.hypot(_v.x-S.pv.x,_v.z-S.pv.z);S.pv.copy(_v);if(d>8*dt){if(d>2){am.z=0;reset=true}d=0}am.z=Math.min(1,am.z+dt/.9)}
   const e=S.g.matrixWorld.elements,fl=Math.hypot(e[8],e[10])||1,fx=e[8]/fl,fz=e[10]/fl;camera.getWorldPosition(_c);let vx=_c.x-_v.x,vz=_c.z-_v.z;const vl=Math.hypot(vx,vz)||1;vx/=vl;vz/=vl;
   const st=RPANIM.step(S.st,dt,d,fx*vx+fz*vz,fx*vz-fz*vx,S.side,reset);am.x=st.ph;am.y=st.wk;S.u.aW.value.set(st.code,st.prev,st.pw,st.walk)}}
 function light(){let r=1,g=1,b=1;try{const hi=hemi.intensity,hc=hemi.color,si=sun.intensity,sc=sun.color;r=hc.r*hi*.9+sc.r*si*.42;g=hc.g*hi*.9+sc.g*si*.42;b=hc.b*hi*.9+sc.b*si*.42}catch(e){}
  const k=1.55;for(const kind in mats)mats[kind].uniforms.uLight.value.set(Math.max(.27,r*k),Math.max(.27,g*k),Math.max(.29,b*k))}
 function apply(){for(const S of OBJS)showObj(S,on);for(const P of LIST){if(on){build(P);if(P.real){P.real.visible=true;P.robe.visible=P.head.visible=false}}else{if(P.real)P.real.visible=false;P.robe.visible=P.head.visible=true}}}
 let last=0;
 function walkAnim(P,dt){const a=P.real.instanceMatrix.array,n=P.real.count,pv=P.rpPrev,am=P.rpM.array,aw=P.rpW.array,cx=camera.position.x,cz=camera.position.z;   // מכל instanceMatrix (משותף עם ההמון): תנועה -> שלב צעד, 'הולך', תצוגה, הופעה הדרגתית
  for(let i=0;i<n;i++){const o=i*16,q=i*3,e=a[o+4]*a[o+4]+a[o+5]*a[o+5]+a[o+6]*a[o+6];if(e<1e-8){am[q+2]=0;pv[q+2]=0;continue}
   const x=a[o+12],z=a[o+14];let reset=false,d=0;
   if(!pv[q+2]){pv[q+2]=1;am[q+2]=0;reset=true}
   else{d=Math.hypot(x-pv[q],z-pv[q+1]);if(d>8*dt){if(d>2){am[q+2]=0;reset=true}d=0}am[q+2]=Math.min(1,am[q+2]+dt/.9)}   // קפיצה גדולה (דמות אחרת באותו מקום במאגר) = מופיע מחדש בהדרגה
   pv[q]=x;pv[q+1]=z;
   const fl=Math.hypot(a[o+8],a[o+10])||1,fx=a[o+8]/fl,fz=a[o+10]/fl;let vx=cx-x,vz=cz-z;const vl=Math.hypot(vx,vz)||1;vx/=vl;vz/=vl;
   const st=RPANIM.step(P.rpSt[i],dt,d,fx*vx+fz*vz,fx*vz-fz*vx,P.rpSide,reset);am[q]=st.ph;am[q+1]=st.wk;
   const j=i*4;aw[j]=st.code;aw[j+1]=st.prev;aw[j+2]=st.pw;aw[j+3]=st.walk}
  if(REALP_FREEZE!=null){for(let i=0;i<n;i++){am[i*3]=REALP_FREEZE+i*.7;am[i*3+1]=1;am[i*3+2]=1;aw[i*4+3]=1}}   // בדיקות: שלב הליכה קפוא (REALP.freeze(שלב))
  P.rpM.needsUpdate=true;P.rpW.needsUpdate=true}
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
  const go=()=>setTimeout(()=>{if(on||(cb&&!cb.checked&&cb.dataset.touched))return;set(true).then(ok=>{if(!ok)setTimeout(()=>{if(!on){failed=false;if(cb)cb.checked=true;set(true)}},8000)})},150);   /* 25.11: בלי השהיה של 2.5 ש' – שהקהל לא "יתחלף" מדמויות מצוירות לתמונות אחרי שכבר מסתכלים */
  if(document.readyState=='complete')go();else addEventListener('load',go)}   /* 22.11: דלוק כברירת מחדל (ביקשה משה) */
 if(document.readyState!='loading')setTimeout(ui,0);else addEventListener('DOMContentLoaded',()=>setTimeout(ui,0));
 return{get data(){return data},freeze(v){REALP_FREEZE=v},attach(P,kind){P.kind=kind;LIST.push(P);if(on&&data){build(P);if(P.real){P.real.visible=true;P.robe.visible=P.head.visible=false}}},set,get on(){return on},get ready(){return !!data},get failed(){return failed},list:LIST,objs:OBJS,skin,unskin,load,ui}
})();
