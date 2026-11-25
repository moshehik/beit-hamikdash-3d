/* ===== מחוץ לחצרות: שערי הר הבית ודלתותיהם, נדבך המסד שברגל החומה ופרטי הסטווים (נטען אחרי app.js ו-lishkhot.js, לפני jerusalem.js)
   לפי ניתוח סרטון "אל המקדש: הר הקודש והמקדש" (חותמות הזמן בהערות). מקורות קודמים לסרטון. אין שימוש ב-rand() המשותף, כדי לא לשנות את שאר העולם. */
{
const MS=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.8},o||{}));
const V2=p=>p.map(q=>new T.Vector2(q[0],q[1]));
const add=(grp,geo,m,x,y,z,ns)=>{const me=new T.Mesh(geo,m);me.position.set(x,y,z);me.castShadow=!ns;me.receiveShadow=true;grp.add(me);return me};
const inst=(grp,geo,m,list,ns)=>{const im=new T.InstancedMesh(geo,m,list.length),o=new T.Object3D();
 list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[3]||0,0);o.scale.set(a[4]||1,a[5]||1,a[6]||1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.castShadow=!ns;im.receiveShadow=true;im.frustumCulled=false;grp.add(im);return im};
// עמוד עומד לבדו: בסיס, גוף חלק וכותרת מתרחבת עם אבקוס
const column=(x,z,y0,r,h,shaft,cap)=>{cyl(gM,x,y0,z,r*1.35,r*.55,shaft,14);cyl(gM,x,y0+r*.55,z,r,h-r*2.55,shaft,14);
 add(gM,new T.LatheGeometry(V2([[r,0],[r*1.18,r*.45],[r*1.08,r*.7],[r*1.5,r*1.4],[r*1.42,r*1.55]]),14),cap,x,y0+h-r*2,z);
 box(gM,x,y0+h-r*.45,z,r*2.9,r*.45,r*2.9,cap,{ns:1});COL.push([x-r,x+r,z-r,z+r,y0,y0+h])};

/* ---------- נדבך מסד בולט ובהיר לרגל החומה, נקטע מול כל שער (02:25, 05:20) ---------- */
{const seg=(a,b,fix,ax)=>ax=='x'?box(gM,(a+b)/2,0,fix,b-a,1.2,1.2,M.nStoneL,{ns:1}):box(gM,fix,0,(a+b)/2,1.2,1.2,b-a,M.nStoneL,{ns:1});
 [[-251.2,.6],[19.4,30.6],[49.4,251.2]].forEach(([a,b])=>seg(a,b,250.6,'x'));                         // דרום (חולדה)
 [[-251.2,-108.9],[-95.1,251.2]].forEach(([a,b])=>seg(a,b,-250.6,'x'));                              // צפון (טדי)
 [[-250,-113],[-87,200],[226,250]].forEach(([a,b])=>seg(a,b,-250.6,'z'));                            // מערב (קיפונוס והסטיו המלכותי)
 [[-250,ZC-21.5],[ZC+21.5,250]].forEach(([a,b])=>seg(a,b,250.6,'z'))}                                // מזרח (שושן – בין המגדלים)

/* ---------- שערי חולדה: אדיקולה בחוץ (עמודים חופשיים, קשת וטימפנון חלק מעל פתח מלבני) ודלתות על צירים (02:10–04:05) ---------- */
[10,40].forEach(c=>{
 box(gM,c,14,250.6,12,1,1.2,M.marble,{ns:1});                                                          // משקוף
 add(gM,new T.TorusGeometry(6.25,.55,8,28,Math.PI),M.marble,c,15,250.65);                              // קשת עגולה
 add(gM,new T.CircleGeometry(6,28,0,Math.PI),M.nMarb,c,15,250.36,1);                                   // טימפנון
 [-1,1].forEach(s=>{const x=c+s*7;box(gM,x,0,250.6,2,14,1.2,M.marble,{ns:1});box(gM,x,14,250.7,2.4,1,1.5,M.marble,{ns:1});   // פילסטר וכותרת אימפוסט
  const px=c+s*7.9,pz=252.1;box(gM,px,0,pz,2,1.6,2,M.marble,{c:1});
  add(gM,new T.LatheGeometry(V2([[.7,0],[.98,.45],[.98,.9],[.62,1.45],[.78,1.7]]),14),M.nMarb,px,1.6,pz);   // בסיס דמוי אגרטל
  cyl(gM,px,3.3,pz,.65,16.1,M.nMarb,12);
  add(gM,new T.LatheGeometry(V2([[.65,0],[.8,.5],[.72,.7],[1.12,1.25]]),12),M.gold,px,19.4,pz);
  box(gM,px,20.65,pz,2.1,.35,2.1,M.gold,{ns:1});COL.push([px-.9,px+.9,pz-.9,pz+.9,0,21])});
 box(gM,c,21,251.5,19,.8,3.2,M.marble,{ns:1});box(gM,c,21.8,251.65,20,.5,3.5,M.marble,{ns:1});           // כרכוב מדורג
 doorPair(gM,{name:'huldah-'+c,ax:'x',fix:246.6,c,w:12,h:14,y:0,mat:M.nDoor,in:-1,usr:1,open:[[4.5,19.5]]})});

/* ---------- שער שושן (המזרח): שני מגדלים, שני עמודים, "החדר הקטן שמעל הפתח" עם צורת שושן הבירה, ומבפנים שתי אמות המדה (03:45–05:00; מידות א:ג, כלים יז:ט) ---------- */
{ /* מגדלים */
 const mer=[];
 [-1,1].forEach(s=>{const z=ZC+s*15.5;box(gM,253,0,z,6,28,12,M.wallG,{c:1});box(gM,253,19,z,6.7,.9,12.7,M.nStoneL,{ns:1});box(gM,253,28,z,6.5,.4,12.5,M.nStoneL,{ns:1});
  for(let k=0;k<5;k++)[250.75,255.25].forEach(x=>mer.push([x,29.2,z-5.4+k*2.7]));
  [252.3,253.7].forEach(x=>[-5.4,5.4].forEach(d=>mer.push([x,29.2,z+d])))});
 inst(gM,new T.BoxGeometry(1,1.6,1.4),M.merl,mer);
 /* חוץ: עמודים והחדר שעליהם */
 [-1,1].forEach(s=>column(251.4,ZC+s*7.5,0,1.1,14,M.nMarb,M.nPostL));
 box(gM,251.5,14,ZC,3,5,18,M.nStoneL);box(gM,251.75,19,ZC,3.5,.6,19,M.nStoneL,{ns:1});
 let q=31;const R=()=>(q=q*16807%2147483647)/2147483647;                                              // תבליט עיר מוקפת חומה: בתים מעוקבים וכיפות
 const relief=cv(512,144,(c,w,h)=>{c.fillStyle='#b3a07a';c.fillRect(0,0,w,h);
  for(let row=0;row<2;row++){let x=14;while(x<w-40){const bw=18+R()*26,bh=22+R()*34,y=h-34-row*30-(row?R()*8:0);
    c.fillStyle='rgba(60,45,20,.45)';c.fillRect(x+4,y-bh+4,bw,bh);c.fillStyle=row?'#d3c29c':'#e4d5b0';c.fillRect(x,y-bh,bw,bh);
    if(R()<.4){c.beginPath();c.arc(x+bw/2,y-bh,bw*.36,Math.PI,0);c.fill()}
    c.fillStyle='#6d5a36';for(let k=x+4;k<x+bw-5;k+=9)c.fillRect(k,y-bh+7,4,8);x+=bw+3+R()*6}}
  c.fillStyle='#d9c9a2';c.fillRect(10,h-36,w-20,24);for(let x=10;x<w-18;x+=16)c.fillRect(x,h-44,9,9);c.fillStyle='rgba(80,60,30,.5)';c.fillRect(10,h-15,w-20,3);
  c.strokeStyle='#e8dab6';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8);c.strokeStyle='rgba(60,45,20,.5)';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20)});
 add(gM,new T.PlaneGeometry(17.2,4.6),new T.MeshStandardMaterial({map:relief,roughness:.85}),253.04,16.5,ZC,1).rotation.y=Math.PI/2;
 /* פנים: עמודים, כרכוב ושקע פתוח ובו שתי אמות */
 [-1,1].forEach(s=>column(240.5,ZC+s*8.2,0,1.1,14.2,M.nMarb,M.nPostL));
 box(gM,241,14.2,ZC,2,1,20,M.nStoneL,{ns:1});box(gM,241,17.7,ZC,2,1.3,20,M.nStoneL,{ns:1});
 [-1,1].forEach(s=>box(gM,241,15.2,ZC+s*6.5,2,2.5,7,M.nStoneL,{ns:1}));
 box(gM,241.93,15.2,ZC,.12,2.5,6,M.dark,{ns:1});box(gM,240.8,19,ZC,2.4,.5,21,M.nStoneL,{ns:1});
 const copper=MS(0xb8703c,{metalness:.55,roughness:.35,emissive:0x2a1204});
 [-1,1].forEach(s=>box(gM,241.2,15.2,ZC+s*2.3,.9,.7,.9,copper,{ns:1}));
 doorPair(gM,{name:'shushan',ax:'z',fix:245.4,c:ZC,w:12,h:14,y:0,mat:M.nDoor,in:-1,usr:1,open:[]});       // סגור; נפתח למי שניגש (כהן הפרה יוצא בו)
 lbl('שושן הבירה – על החדר שמעל הפתח (מידות א:ג)',253.5,20.5,ZC,'mount',160);lbl('שתי אמות המדה שבשושן הבירה (כלים יז:ט)',240,19.8,ZC,'mount',70)}

/* ---------- שער טדי: מסגרות מחומשות מדורגות, אבני מזוזה לסירוגין ודלתות מחומשות, סגורות (05:20–05:55; מידות א:ג, א:ט, ב:ג) ---------- */
{const cx=-102,hj=11,ha=15.5,pent=(P,w,j,a,y0)=>{P.moveTo(cx-w,y0);P.lineTo(cx+w,y0);P.lineTo(cx+w,j);P.lineTo(cx,a);P.lineTo(cx-w,j);P.lineTo(cx-w,y0)};
 [1,2].forEach(k=>{const w=4+k*.6,sh=new T.Shape(),ho=new T.Path();pent(sh,w+.7,hj+.3+k*.25,ha+2+k*.75,-.4);pent(ho,w,hj+k*.2,ha+k*.75,0);sh.holes.push(ho);
  const geo=new T.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:false}),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/8,uv.getY(i)/8);
  add(gM,geo,k==1?M.wallG:M.nStoneL,0,0,-250.8-k*.4)});
 const q=[];for(let i=0;i<10;i++){const lw=i%2?.5:1.1;[-1,1].forEach(s=>q.push([cx+s*(5.85+lw/2),.55+i*1.14,-251,0,lw,1.05,1]))}
 inst(gM,new T.BoxGeometry(1,1,1.1),M.nStoneL,q,1);box(gM,cx,ha+2.7,-251.4,1.3,1.7,.8,M.nStoneL,{ns:1});    // אבן ראשה
 const W=7.8,H=15.4,lw=W/2,t=.35,d=doorPair(gM,{name:'tadi',ax:'x',fix:-244.4,c:cx,w:W,h:H,y:0,mat:M.gdoor,in:1,usr:1,open:[]});   // "לא היה משמש כלום" – נפתח רק לכהן היוצא מן המסיבה
 d.leaves.forEach((l,i)=>{const s=i?1:-1,top=x=>x*s>0?hj-.05:ha-.1,sh=new T.Shape();                    // ראש הכנף משופע לפי צורת הפתח
  sh.moveTo(-lw/2+.02,-H/2);sh.lineTo(lw/2-.02,-H/2);sh.lineTo(lw/2-.02,top(1)-H/2);sh.lineTo(-lw/2+.02,top(-1)-H/2);sh.lineTo(-lw/2+.02,-H/2);
  const geo=new T.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false});geo.translate(0,0,-t/2);const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,p.getX(k)/lw+.5,p.getY(k)/H+.5);
  const leaf=l.hg.children[0];leaf.geometry.dispose();leaf.geometry=geo;l.hg.children[3].position.y=H*.64})}
}

/* ---------- סטווים: איצטבאות (ספסלי אבן בחצי טבעת וסלסול בקצותיהם, "ישנו בכל צד את האיצטבאות" 06:30–06:40), תקרת קסטות כהה, פס זהב באפריז וטבעות זהב בבסיסי העמודים ---------- */
{
const merge=list=>{const P=[],N=[];list.forEach(g0=>{const q=g0.index?g0.toNonIndexed():g0,p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i))}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g};
const half=(r0,r1,y,h)=>{const s=new T.Shape();s.moveTo(-r1,0);s.absarc(0,0,r1,Math.PI,Math.PI*2,false);s.lineTo(r0,0);s.absarc(0,0,r0,Math.PI*2,Math.PI,true);s.lineTo(-r1,0);
 const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:12});g.rotateX(-Math.PI/2);g.translate(0,y,0);return g};   // הקמר אל ‎+z
const scr=s=>{const g=new T.CylinderGeometry(.5,.5,1.35,10);g.rotateZ(Math.PI/2);g.translate(s*2.75,1.05,-.1);return g};
const bg=merge([half(2.2,3.3,0,.85),half(2.95,3.35,.85,.85),scr(-1),scr(1)]);
const L=[],bench=(x,z,dx,dz)=>{L.push([x,z,Math.atan2(dx,dz)]);   // (dx,dz) = הכיוון אל החומה (גב הספסל)
 const ax=x+dx*2.45,az=z+dz*2.45,hx=dx?.9:2.8,hz=dz?.9:2.8;COL.push([ax-hx,ax+hx,az-hz,az+hz,0,1.7,gSt])};
for(let z=-200;z<=164;z+=16){if(Math.abs(z-ZC)>=14&&(z<-102||z>-66))bench(220,z,1,0);if(Math.abs(z+100)>=14)bench(-220,z,-1,0)}
for(let x=-200;x<=200;x+=16)if(Math.abs(x+101)>=14)bench(x,-220,0,-1);
const im=new T.InstancedMesh(bg,M.nMarb,L.length),o=new T.Object3D();L.forEach((a,i)=>{o.position.set(a[0],0,a[1]);o.rotation.set(0,a[2],0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
im.castShadow=im.receiveShadow=true;im.frustumCulled=false;gSt.add(im);
const tx=cv(128,128,(c,w,h)=>{c.fillStyle='#5a4128';c.fillRect(0,0,w,h);c.fillStyle='#2c1e11';c.fillRect(12,12,w-24,h-24);c.fillStyle='#3d2a18';c.fillRect(24,24,w-48,h-48);c.fillStyle='#20150b';c.fillRect(36,36,w-72,h-72);
 c.strokeStyle='#8a6c34';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24);c.strokeRect(36,36,w-72,h-72);c.fillStyle='#a8863e';c.beginPath();c.arc(w/2,h/2,8,0,6.283);c.fill()});
const cm=new T.MeshStandardMaterial({map:tx,roughness:.9,emissive:0x140d06});
const ceil=(x0,x1,z0,z1)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(x1-x0)/6,uv.getY(i)*(z1-z0)/6);g.rotateX(Math.PI/2);
 const me=new T.Mesh(g,cm);me.position.set((x0+x1)/2,27.96,(z0+z1)/2);me.receiveShadow=true;gSt.add(me);ROOFS.push(me)};
ceil(212,242,-208,-97);ceil(212,242,-71,174);ceil(-242,-212,-208,174);ceil(-242,242,-242,-212);
[[212,-152.5,111],[212,51.5,245],[-212,-17,382]].forEach(([x,z,l])=>box(gSt,x,26.2,z,1.75,.2,l,M.gold,{ns:1}));box(gSt,0,26.2,-212,484,.2,1.75,M.gold,{ns:1});
const side=cols.filter(c=>c[3]==28),ir=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,14,1,true),M.gold,side.length),m4=new T.Matrix4();
side.forEach((c,i)=>{m4.makeScale(c[4]*1.25,.24,c[4]*1.25);m4.setPosition(c[0],c[2]+c[4]*.75,c[1]);ir.setMatrixAt(i,m4)});ir.frustumCulled=false;gSt.add(ir)}

/* ---------- לשכת סנהדרין קטנה (עשרים ושלושה) – מצפון לשער המזרח, צמודה לחומה (04:45–05:10).
   בית דין שעל פתח הר הבית: משנה סנהדרין יא:ב; חצי גורן עגולה, שני סופרים ושלוש שורות תלמידים: סנהדרין ד:ג–ד. המקום והמידות לפי הסרטון (משוער) ---------- */
{
const x0=214,x1=242,z0=-96,z1=-72,H=19.5,cx=228,zm=(z0+z1)/2,W=M.nStoneL;
wall(gM,'z',x0+.5,z0,z1,0,H,1,W);wall(gM,'x',z0+.5,x0+1,x1,0,H,1,W);wall(gM,'x',z1-.5,x0+1,x1,0,H,1,W,[{c:cx,w:4,h:8,nd:1}]);     // המזרח – חומת ההר עצמה
const roofM=new T.MeshStandardMaterial({color:new T.Color(0x4a2f22).convertSRGBToLinear(),roughness:.3,metalness:.1});          // גג טבלה עבה משיש חום כהה
ROOFS.push(box(gM,(x0-1+x1)/2,H,zm,x1-x0+1,1.3,z1-z0+2,roofM),box(gM,(x0+1+x1)/2,H+1.3,zm,x1-x0-1,1.2,z1-z0-2,roofM));
[z0+.45,z1-.45].forEach(z=>box(gM,x0+.45,0,z,1.2,H,1.2,M.nMarb,{ns:1}));                                                   // פילסטרי פינה
box(gM,x0-.08,16,zm,.2,2.2,z1-z0+.3,M.nBand,{ns:1});[z0-.08,z1+.08].forEach(z=>box(gM,(x0+x1)/2,16,z,x1-x0,2.2,.2,M.nBand,{ns:1}));   // אפריז זהב קלוע
const wt=cv(64,96,(c,w,h)=>{c.fillStyle='#c9a24a';c.fillRect(0,0,w,h);c.fillStyle='#8fa0ac';c.fillRect(6,6,w-12,h-12);c.fillStyle='#e2c264';for(let x=22;x<w-8;x+=17)c.fillRect(x,6,3,h-12);for(let y=22;y<h-8;y+=18)c.fillRect(6,y,w-12,3)});
const wm=new T.MeshStandardMaterial({map:wt,roughness:.5,emissive:0x1c160a}),wg=new T.PlaneGeometry(2.6,4),wl=[];
[5,11.8].forEach(y=>{[-9.6,-5.2,5.2,9.6].forEach(d=>wl.push([cx+d,y,z1+.04,0],[cx+d,y,z1-1.04,Math.PI]));[-6.6,0,6.6].forEach(d=>wl.push([x0-.04,y,zm+d,-Math.PI/2],[x0+1.04,y,zm+d,Math.PI/2]))});
const wim=new T.InstancedMesh(wg,wm,wl.length),o=new T.Object3D();wl.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[3],0);o.updateMatrix();wim.setMatrixAt(i,o.matrix)});wim.frustumCulled=false;gM.add(wim);
/* הדלת והפנאר החצי־עגול שמעליה */
[-2.25,2.25].forEach(d=>box(gM,cx+d,0,z1+.05,.5,8.2,.3,M.gold,{ns:1}));box(gM,cx,8,z1+.05,5,.35,.35,M.gold,{ns:1});
const fan=cv(128,128,(c,w,h)=>{c.fillStyle='#8fa0ac';c.fillRect(0,0,w,h);c.strokeStyle='#e9dfc4';c.lineWidth=4;for(let k=0;k<=6;k++){const a=Math.PI*k/6;c.beginPath();c.moveTo(64,64);c.lineTo(64+Math.cos(a)*62,64-Math.sin(a)*62);c.stroke()}c.beginPath();c.arc(64,64,22,0,6.283);c.stroke()});
const fm=new T.Mesh(new T.CircleGeometry(2,20,0,Math.PI),new T.MeshStandardMaterial({map:fan,roughness:.5,emissive:0x141008}));fm.position.set(cx,8.4,z1+.05);gM.add(fm);
const arc=new T.Mesh(new T.TorusGeometry(2.15,.24,6,20,Math.PI),M.gold);arc.position.set(cx,8.4,z1+.1);gM.add(arc);
doorPair(gM,{name:'sanhedrin-k',ax:'x',fix:z1-.5,c:cx,w:4,h:8,y:0,mat:M.nDoor,in:-1,t:.25,reach:4,usr:1,open:[[5,19]]});
/* פנים: שטיח דמשק, 23 כורסאות בחצי גורן (הפתוח אל הדלת), שלוש שורות מושבים ושני שולחנות סופרים */
let q=77;const R=()=>(q=q*16807%2147483647)/2147483647;
const dt=cv(128,128,(c,w,h)=>{c.fillStyle='#ded5c2';c.fillRect(0,0,w,h);c.fillStyle='rgba(150,140,120,.4)';for(let i=0;i<70;i++){const x=R()*w,y=R()*h,a=R()*6.283;c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.ellipse(0,0,7,2.6,0,0,6.283);c.fill();c.beginPath();c.arc(8,4,2.5,0,6.283);c.fill();c.restore()}});
dt.repeat.set(4,3.4);const car=new T.Mesh(new T.PlaneGeometry(x1-x0-1,z1-z0-2),new T.MeshStandardMaterial({map:dt,roughness:.95,emissive:0x241c10}));car.rotation.x=-Math.PI/2;car.position.set((x0+1+x1)/2,.06,zm);car.receiveShadow=true;gM.add(car);
const parts=(list,mat,pos)=>{const geos=list.map(a=>{const g=new T.BoxGeometry(a[0],a[1],a[2]).toNonIndexed();g.translate(a[3],a[4],a[5]);return g}),P=[],N=[];
 geos.forEach(g=>{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i))}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
 const im=new T.InstancedMesh(g,mat,pos.length);pos.forEach((a,i)=>{o.position.set(a[0],0,a[1]);o.rotation.set(0,a[2],0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.receiveShadow=true;im.frustumCulled=false;gM.add(im)};
const az=-84.5,ch=[];for(let i=0;i<23;i++){const f=Math.PI*i/22,x=cx-9.2*Math.cos(f),z=az-9.2*Math.sin(f);ch.push([x,z,Math.atan2(cx-x,az-z)])}
parts([[.95,.3,.8,0,.95,0],[.9,1.15,.18,0,1.75,-.36]],new T.MeshStandardMaterial({color:0xcfc8bc,roughness:.9,emissive:0x1a1612}),ch);   // ריפוד בהיר
parts([[.12,.8,.12,-.46,.4,.34],[.12,.8,.12,.46,.4,.34],[.12,.8,.12,-.46,.4,-.38],[.12,.8,.12,.46,.4,-.38],[.12,.12,.8,-.52,1.45,0],[.12,.12,.8,.52,1.45,0],[1.04,.14,.24,0,2.38,-.36]],M.nWoodBeam,ch);
const st=[];[-80.4,-78.5,-76.6].forEach(z=>{for(let k=0;k<15;k++)st.push([cx-8.05+k*1.15,z,0])});
parts([[.92,.45,.92,0,.28,0]],MSC(0xd8c9a0),st);
[-9.2,9.2].forEach(d=>{box(gM,cx+d,0,-82.4,1.5,1.2,1.5,M.nWoodD,{c:1,ns:1});box(gM,cx+d,1.2,-82.4,.9,.08,.7,M.nMarb,{ns:1});box(gM,cx+d+.5,1.2,-82,.25,.35,.25,M.gold,{ns:1})});
function MSC(c){return new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.95,emissive:0x1c1408})}
lbl('לשכת סנהדרין קטנה · עשרים ושלושה דיינים בפתח הר הבית (סנהדרין יא:ב)',cx,H+5,zm,'mount',230);
lbl('חצי גורן, שני סופרים ושלוש שורות תלמידים (סנהדרין ד:ג–ד)',cx,5,-90,'mount',35)}
