/* ===== סיורי חנוכה – סיור ג: "הגבורה" (תחנות 14, 14א, 14ב, 15ב, 16, 16א, 17א, 17, 18). המצב: T5.
   הקריינות מהתסריט (docs/chanukah/script.md) בלי שינוי. כל תחנה היא סצנה נפרדת; בחלק מהן כמה "מערכות" (מפה ואז קרקע)
   שמתחלפות לפי הזמן, יחד עם חיתוך המצלמה. כל התנועה היא פונקציה של t בלבד.
   ירושלים (17א, וסוף 18) משוחקת על הדגם עצמו (temple + ground, אטלס JER); המפות והמקומות הרחוקים בבמות צדדיות (K.stage).
   אין הכאה, אין פצועים ואין נופלים: רק צבאות מתקדמים ונסוגים, דגלים, חצים ועשן. מראה הערים והמקומות משוער. ===== */
{
const PI=Math.PI;

/* ---------- עזרים ---------- */
/* מערכה: כל מה שנבנה בתוך fn (גם מה שהערכה שמה בשורש: שמיים, קרקע) נאסף לקבוצה אחת שנראית רק כש-when(t) */
const span=(K,when,fn)=>{const G=K.group(),before=new Set(K.root.children);fn(G);
 K.root.children.filter(o=>!before.has(o)).forEach(o=>G.add(o));K.anim(t=>{G.visible=when(t)});return G};
const win=(K,o,from,to=1e9)=>{K.anim(t=>{o.visible=t>=from&&t<to});return o};
/* מסלול בנקודות זמן: [t, x, z, כיוון?, y?]. לדמות, לבעל חיים ולצבא */
const track=(o,keys)=>{const k=keys.map(a=>({t:a[0],x:a[1],z:a[2],f:a[3],y:a[4]==null?o.y:a[4]})),D=[0],Y=[];let last=o.face||0;
 for(let i=0;i<k.length;i++){if(i){const dx=k[i].x-k[i-1].x,dz=k[i].z-k[i-1].z,l=Math.hypot(dx,dz);D.push(D[i-1]+l);if(l>.01)last=Math.atan2(dx,dz)}if(k[i].f!=null)last=k[i].f;Y.push(last)}
 o.x=k[0].x;o.z=k[0].z;
 o._r=t=>{let i=1;while(i<k.length&&t>k[i].t)i++;
  if(t<=k[0].t){o.y=k[0].y;return{x:k[0].x,z:k[0].z,yaw:Y[0],moving:false,d:0}}
  if(i>=k.length){const e=k[k.length-1];o.y=e.y;return{x:e.x,z:e.z,yaw:Y[k.length-1],moving:false,d:D[k.length-1]}}
  const a=k[i-1],b=k[i],u=(t-a.t)/Math.max(.001,b.t-a.t),dx=b.x-a.x,dz=b.z-a.z,mv=Math.hypot(dx,dz)>.01;o.y=a.y==null||b.y==null?null:a.y+(b.y-a.y)*u;   /* null = עומד על הקרקע (סצנה על הדגם) */
  return{x:a.x+dx*u,z:a.z+dz*u,yaw:mv?Math.atan2(dx,dz):Y[i-1],moving:mv,d:D[i-1]+(D[i]-D[i-1])*u}};
 o._po={start:-1};return o};
/* עומק גוש צבא (כמו בערכה), כדי שסיבוב לנסיגה לא יקפיץ את הגוש */
const depth=(n,wide)=>{const b=Math.ceil(n/100),c=Math.max(1,Math.min(b,Math.round(wide/12)));return Math.ceil(b/c)*4.2+1.4};
const lab=(K,g,text,x,y,z,h,from,to)=>{const s=K.label(g,text,x,y,z,h);if(from!=null||to!=null)win(K,s,from||0,to==null?1e9:to);return s};
const name=(K,P,text,h=.75,y=4.2,from,to)=>lab(K,P.g,text,0,y,0,h,from,to);
const man=(K,g,type,x,z,face,o)=>K.person(g,Object.assign({type,x,z,face:face||0},o||{}));
const mesh=(g,geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};
/* טבעת הרים עם פתח (כדי שאפשר יהיה לראות רחוק בכיוון אחד) */
const ridge=(K,g,o)=>{const R=K.rng(o.seed||5),n=o.n||26;for(let i=0;i<n;i++){const a=i/n*6.283+R()*.18,d=(o.r||165)+R()*35,x=Math.cos(a)*d,z=Math.sin(a)*d;
 if(o.gap&&o.gap(x,z))continue;K.mountain(g,x,z,24+R()*26,(o.h||28)*(.5+R()*.8),i%2?(o.col||'#9c8a5e'):'#877c52')}};
const olives=(K,g,n,seed,x0,x1,z0,z1,s=1)=>{const R=K.rng(seed);for(let i=0;i<n;i++)K.tree(g,'olive',x0+R()*(x1-x0),z0+R()*(z1-z0),s*(.8+R()*.5))};
/* פח אבק קטן בזמן נסיגה */
const dust=(K,g,pts,from,to)=>pts.forEach(p=>win(K,K.smoke(g,p[0],0,p[1],{col:'#cdb98c',h:9,s:1.6,n:7}),from,to));

/* ---------- מפות ארץ ישראל: השטח האמיתי של מודל הארץ (K.map מסוג land) ---------- */
/* [אורך, רוחב] – אותן קואורדינטות כמו ברשימת המקומות של src/eretz.js */
const PL={jer:[35.2345,31.7785],modiin:[35.101,31.851],beithoron:[35.12,31.89],mitzpa:[35.18,31.83],emmaus:[34.9906,31.8394],beitzur:[35.10,31.59],hebron:[35.0998,31.5326],sebaste:[35.1925,32.2778]};
/* יישובים ברקע (בלי שמות), מאותה רשימה: לוד, אנטיפטריס, יפו, גזר, יבנה, אשדוד, שכם, יריחו, בית לחם, תקוע, חברון */
const TOWNS=[[34.8955,31.9519],[34.9275,32.1058],[34.7522,32.0536],[34.92,31.86],[34.7431,31.8786],[34.66,31.75],[35.2831,32.2136],[35.4411,31.8686],[35.2,31.704],[35.2294,31.6347],PL.hebron];
/* המפה בערכה משלה: התבליט נטען ברקע ונוסף לשורש הערכה, וכך הוא מוצג ומוסתר יחד עם המערכה שלו */
const landMap=(K,g,o)=>{const G=K.group(g),MK=HANKIT.make(G),M=MK.map(Object.assign({kind:'land'},o));K.anim(t=>MK.run(t));
 const a=M.proj(0,0),b=M.proj(1,1),Y=(x,z)=>M.height((x-a[0])/(b[0]-a[0]),(z-a[1])/(b[1]-a[1]));   /* גובה השטח בנקודה (x,z) של המפה */
 return{M,MK,Y}};
/* החלקה של דרך ב-[אורך, רוחב] לנקודות צפופות, כדי שחץ המפה יעלה וירד עם ההרים */
const dense=(pts,k=6)=>{const out=[],n=pts.length;for(let i=0;i<n-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n-1,i+2)];
 for(let j=0;j<k;j++){const u=j/k;out.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*u+(2*a[m]-5*b[m]+4*c[m]-d[m])*u*u+(3*b[m]-a[m]-3*c[m]+d[m])*u*u*u)))}}out.push(pts[n-1]);return out};

/* מפה קרובה של יהודה: אורך 34.6–35.65, רוחב 31.42–32.35. כל מה שעל המפה לוקח את גובהו מהשטח בכל פריים */
const judea=(K,g,keep)=>{
 const{M,Y}=landMap(K,g,{box:[34.6,35.65,31.42,32.35],w:60}),proj=M.proj;
 const sit=(o,x,z,dy)=>{K.anim(()=>{o.position.y=Y(x,z)+dy});return o};
 const kp=(keep||[]).map(p=>proj(p[0],p[1]));
 TOWNS.forEach(p=>{const q=proj(p[0],p[1]);if(kp.some(k=>Math.hypot(k[0]-q[0],k[1]-q[1])<3.2))return;const G=K.group(g);G.position.set(q[0],0,q[1]);
  K.box(G,'#efe4c8',0,-.4,0,.7,1.9,.6);K.box(G,'#8a6a42',0,1.5,0,.85,.25,.75);sit(G,q[0],q[1],0)});
 const api={proj};
 api.text=(lon,lat,text,h=1.1,from,to)=>{const q=proj(lon,lat);return sit(lab(K,g,text,q[0],2.6,q[1],h,from,to),q[0],q[1],2.6)};
 api.dot=(lon,lat,text,o={})=>{const q=proj(lon,lat),G=K.group(g),h=o.h||1.15;G.position.set(q[0],0,q[1]);sit(G,q[0],q[1],0);
  K.cyl(G,K.basic(o.col||'#8a2f1a'),0,-.5,0,.55,2.2);K.ball(G,K.basic('#ffe9a8'),0,2,0,.38);if(text)K.label(G,text,o.dx||0,3.3+(o.dy||0),o.dz||0,h);if(o.from||o.to)win(K,G,o.from||0,o.to);return G};
 api.arrow=(pts,o={})=>{const curve=new T.CatmullRomCurve3(pts.map(p=>{const q=proj(p[0],p[1]);return new T.Vector3(q[0],0,q[1])})),N=60,w=o.w||.38,col=o.col||'#b5391f',from=o.from||0,to=o.to||from+4,lift=o.lift||.6;
  const at=k=>{const q=curve.getPoint(k);q.y=Y(q.x,q.z)+lift;return q};
  const im=new T.InstancedMesh(new T.SphereGeometry(1,8,6),K.basic(col),N),ob=new T.Object3D();im.frustumCulled=false;g.add(im);
  const head=mesh(g,new T.ConeGeometry(w*2.6,w*5,10),K.basic(col),0,0,0),up=new T.Vector3(0,1,0);
  let tok=null,tlab=null;
  if(o.token){tok=K.group(g);const body=new T.InstancedMesh(new T.ConeGeometry(.34,1.1,7),K.basic(o.token),12),hd=new T.InstancedMesh(new T.SphereGeometry(.2,8,6),K.basic('#f0d2a8'),12);
   for(let i=0;i<12;i++){ob.scale.set(1,1,1);ob.position.set((i%4-1.5)*.62,.55,(Math.floor(i/4)-1)*.62);ob.updateMatrix();body.setMatrixAt(i,ob.matrix);ob.position.y=1.2;ob.updateMatrix();hd.setMatrixAt(i,ob.matrix)}
   body.frustumCulled=hd.frustumCulled=false;tok.add(body);tok.add(hd);K.flag(tok,1.5,0,0,o.token,3);if(o.name)tlab=K.label(tok,o.name,0,4.4,0,o.h||1.05)}
  K.anim(t=>{const k=K.seg(t,from,to),u=Math.max(.02,k),q=at(k),dir=at(u).sub(at(u-.02)).normalize(),tg=curve.getTangent(Math.min(.999,Math.max(.001,k)));
   for(let i=0;i<N;i++){ob.position.copy(at(i/N));ob.scale.set(w,w*.7,w);ob.updateMatrix();im.setMatrixAt(i,ob.matrix)}im.instanceMatrix.needsUpdate=true;
   im.count=k>0?Math.floor(k*N):0;im.visible=k>0;head.visible=k>0&&!o.line;head.position.copy(q);head.quaternion.setFromUnitVectors(up,dir);
   if(tok){tok.visible=k>0;const x=q.x-tg.x*1.8,z=q.z-tg.z*1.8;tok.position.set(x,Math.max(Y(x,z),Y(x-1,z),Y(x+1,z),Y(x,z-.6),Y(x,z+.6))+.05,z)}});
  return curve};
 return api};

/* ---------- מודיעים: כרך של בתים וחצרות, רחבה במרכז, בלי חומה (מראה משוער) ---------- */
const modiin=(K,g)=>{const R=K.rng(12),cols=['#d3c19c','#c9b48c','#dccdaa','#bfa97f'];
 K.flat(g,'#cdb88c',0,.01,0,36,36);K.flat(g,'#b89f74',0,.02,52,9,76);K.flat(g,'#b89f74',0,.015,0,150,4);
 for(let ix=-6;ix<=6;ix++)for(let iz=-6;iz<=5;iz++){const x=ix*10.5+(R()-.5)*2.4,z=iz*10.5+5+(R()-.5)*2.4,r=Math.hypot(x,z);
  if(r<23||r>66||(Math.abs(x)<10&&z>0)||R()<.08)continue;
  K.house(g,x,z,5+(R()*3|0),5+(R()*2|0),4+(R()*2|0),{ry:(R()-.5)*.3,col:cols[R()*4|0]});
  if(R()<.35){K.box(g,'#b7a175',x+4.7,0,z,.5,1.5,6.4);K.box(g,'#b7a175',x+2.6,0,z+3.6,4,1.5,.5)}}
 for(let i=0;i<9;i++){const z=-88-i*6;K.box(g,'#9f8a5e',0,0,z,150-i*8,.7+i*.35,1.2)}
 olives(K,g,18,31,-90,90,-130,-86);olives(K,g,14,32,70,110,-50,60);olives(K,g,14,33,-110,-72,-50,60);
 K.prop(g,'well',-12,0,12,1.1);
 /* קדר עם כדים בדרך */
 [[7.5,26],[8.6,27.5],[7.2,29],[9,29.6],[8,31]].forEach((p,i)=>K.prop(g,i%2?'pot':'jug',p[0],0,p[1],1.2));
 const q=man(K,g,'man',6.4,28,-PI/2,{col:'#8a5a3a'}).act('work');
 K.donkey(g,{x:-3,z:76,load:true}).path([[-2.6,24],[-14,5]],{speed:3.2});
 man(K,g,'man',-1.4,79,PI,{hold:'jug'}).path([[-1,27],[-11,8]],{speed:3.2});
 K.sheep(g,58,52);K.sheep(g,61,55);K.sheep(g,55,57);K.sheep(g,63,50);
 ridge(K,g,{r:180,h:30,seed:9});return q};

/* =====================================================================
   14 – מתתיהו במודיעים
   ===================================================================== */
HAN.scene('c-modiin',K=>{
 span(K,t=>t<4,g=>{K.sky({kind:'room',r:600,solid:true});const M=judea(K,g,[PL.modiin,PL.jer]);
  M.dot(...PL.jer,'ירושלים',{h:1.3});M.dot(...PL.modiin,'מודיעים',{col:'#2a5a9a',h:1.5,dx:-2,from:.6});
  M.arrow([PL.jer,[35.17,31.83],PL.modiin],{from:1,to:3,col:'#2a5a9a',w:.3,line:true});
  M.text(35.17,31.79,'15 מיל',1,2.2);M.text(34.7,32.12,'הים הגדול',1.4)});
 span(K,t=>t>=4,g=>{
  K.sky({kind:'day',r:600});K.ground('#b49e72',420,{patch:'#9d9a62'});modiin(K,g);K.birds(7,55,30);
  K.smoke(g,-26,6,-22,{h:12,s:.6,n:7});K.smoke(g,32,6,-30,{h:14,s:.7,n:7});
  /* אנשי העיר */
  K.crowd(g,9,{x:-14,z:-7,w:7,d:14,face:PI/2,mill:true,seed:4,types:['man','elder','man','boy']});
  K.crowd(g,7,{x:-7,z:-14,w:13,d:4,face:0,mill:true,seed:8});
  man(K,g,'boy',14,-12,-1).path([[4,-14],[-8,-12]],{speed:2.2,pingpong:true});
  lab(K,g,'מודיעים',0,19,-24,4,4,8.5);
  /* מתתיהו, אחיו וחמשת בניו */
  const M=man(K,g,'elder',0,-4,0,{col:'#e4ddcc',hold:'staff'});name(K,M,'מתתיהו',.9,4.5,6);
  track(M,[[0,0,-9,0],[5,0,-9,0],[8,0,-3.5,0],[14.4,0,-3.5,0],[15.6,0,-1,0]]);
  M.act('talk',8.2,10).act('talk',14.4,16.6).act('raise',16.6,19).act('talk',19);
  const bro=[man(K,g,'elder',-12,-13,0),man(K,g,'elder',12,-13,0)];
  track(bro[0],[[5.2,-12,-13],[8.4,-3.6,-6.8,.4],[15,-3.6,-6.8],[16.2,-4,-4.6,.5]]);
  track(bro[1],[[5.4,12,-13],[8.6,3.8,-6.8,-.4],[15,3.8,-6.8],[16.2,4.2,-4.6,-.5]]);
  name(K,bro[0],'אחיו',.62,4,8.4,11);name(K,bro[1],'אחיו',.62,4,8.4,11);
  const sons=[['יוחנן',[-17,2],[-7,-2],[-5.2,-1.6]],['שמעון',[-16,-8],[-5.2,-4.6],[-2.4,-2.4]],['יהודה',[16,-8],[5.4,-4.6],[2.4,-2.4]],['אלעזר',[17,2],[7.2,-2],[5.2,-1.6]],['יונתן',[1,-17],[.4,-7.6],[.4,-5]]];
  sons.forEach((s,i)=>{const P=man(K,g,'man',s[1][0],s[1][1],0,{col:['#5a5a7a','#4d6a8a','#2f5f8f','#6a5240','#5a6a52'][i]});
   const f=Math.atan2(-s[2][0],3.5-s[2][1]);
   track(P,[[5+i*.25,s[1][0],s[1][1]],[8.6+i*.25,s[2][0],s[2][1],f],[15+i*.15,s[2][0],s[2][1]],[16.4+i*.15,s[3][0],s[3][1],Math.atan2(1-s[3][0],6-s[3][1])]]);
   P.act('idle',0,17).act('raise',17.2,18.8);name(K,P,s[0],.7,i%2?3.9:4.7,8.4+i*.2,14.4)});
  lab(K,g,'חמשת בניו',0,7.2,-7,1.1,9,11);
  /* פקיד המלך ומשמרו */
  const O=man(K,g,'official',1,34,PI,{hold:'scroll'});track(O,[[8.2,1,34],[11,1,4.6,PI],[17.4,1,4.6],[19,1.7,7.4,PI]]);
  O.act('point',11.2,12.6).act('talk',12.6,14.4);name(K,O,'פקיד המלך',.8,4.6,9);
  [[-2.8,8],[4.4,8.4],[-4.4,10.6],[1.6,11.2],[6,11]].forEach((p,i)=>{const S=man(K,g,'greek',p[0],p[1]+30,PI,{hold:['spear','shield']});track(S,[[8.4+i*.15,p[0]*.6,p[1]+29],[11.4+i*.2,p[0],p[1],PI]])});
 })});

/* =====================================================================
   14א – תקיעת השופר ואסיפת הצדיקים
   ===================================================================== */
HAN.scene('c-shofar',K=>{
 K.sky({kind:'day',r:600});
 span(K,t=>t<16.6,g=>{
  K.ground('#ae9a6c',420,{patch:'#8f9258'});ridge(K,g,{r:170,h:34,seed:14,gap:(x,z)=>z>120&&Math.abs(x)<60});
  /* צוק ובו מערות */
  const R=K.rng(5);for(let i=0;i<10;i++){const x=-45+i*10,h=10+R()*5;K.box(g,i%2?'#a9966c':'#9d8a62',x,0,-52,10.4,h,12);K.ball(g,'#8f8456',x+R()*4-2,h,-52,6,2.6,5)}
  [-27,-9,9,27].forEach(x=>{K.box(g,K.basic('#17110b'),x,0,-45.9,4.4,2.6,.2);const a=mesh(g,new T.CircleGeometry(2.2,18,0,PI),K.basic('#17110b'),x,2.6,-45.78);a.position.z=-45.8;K.rocks(g,5,x+3.4,-44,3,.9);K.rocks(g,4,x-3.6,-44.4,3,.8)});
  K.rocks(g,16,-30,-24,26,.9);K.grass(g,90,-48,48,-40,-14);olives(K,g,9,41,30,70,-34,30);olives(K,g,9,42,-70,-30,-34,30);
  [[-34,34],[-44,24],[-30,48],[38,40],[48,28],[30,52]].forEach((p,i)=>K.house(g,p[0],p[1],6+i%3,6,4+i%2,{ry:(i%3-1)*.2}));
  K.birds(11,30,17);
  /* מתתיהו תוקע בשופר על סלע גבוה */
  K.box(g,'#a99b80',0,0,0,7,1.6,5);K.rocks(g,7,0,3,6,.8);
  const M=man(K,g,'elder',0,0,0,{y:1.6,col:'#e4ddcc',hold:'shofar'});M.act('blow',.4,4.6).act('talk',4.6,9).act('raise',11.5,14).act('blow',14,16);name(K,M,'מתתיהו',.8,4.5);
  /* קול השופר: טבעות שמתרחבות */
  const rm=K.basic('#ffe9a8',{transparent:true,opacity:.55,depthWrite:false});
  const rings=[0,1,2,3].map(i=>mesh(g,new T.TorusGeometry(1,.035,6,36),rm,.4,4.2,2.1));
  K.anim(t=>rings.forEach((m,i)=>{const on=(t>.6&&t<4.8)||(t>14&&t<16),k=(t*.7+i/4)%1;m.visible=on;m.scale.setScalar(.5+k*7);m.position.z=2.1+k*5}));
  lab(K,g,'קול שופר',0,8.4,1,1.1,.8,4.6);
  /* יהודה עובר בין המערות */
  const Y=man(K,g,'soldier',-31,-40,0,{col:'#2f5f8f',hold:'staff'});name(K,Y,'יהודה',.95,4.6,4.8);
  track(Y,[[4.6,-31,-40],[5.4,-27,-41.5,PI],[6,-27,-41.5],[7.4,-9,-41.5,PI],[8,-9,-41.5],[9.3,9,-41.5,PI],[9.8,9,-41.5],[11,18,-34],[13,6,-9,.0],[14,4.4,1.5,0]]);
  Y.act('wave',5.4,6).act('wave',7.4,8).act('wave',9.3,9.8).act('raise',14.2,16.6);
  /* צדיקים יוצאים מן המערות ובאים למודיעים */
  let n=0;[[-27,5.6],[-9,7.5],[9,9.2],[27,10.2]].forEach(([cx,t0],c)=>{for(let i=0;i<7;i++,n++){
   const s=t0+i*.34,col=i%7,tx=(c-1.5)*5.2+(col-3)*.9+(i%2)*1.2,tz=-16+(i%4)*3+(c%2)*1.6;
   const P=man(K,g,['man','man','elder','man','soldier','boy','man'][(i+c)%7],cx,-50,0,{hold:i==2?'staff':i==5?null:i==4?'spear':null});
   track(P,[[s,cx+(i%2?.7:-.7),-49.5],[s+1.1,cx+(i%2?1:-1),-42],[s+3.2,cx*.62+tx*.38,-28+i%3],[s+5,tx,tz,Math.atan2(-tx,-tz)]]);P.show(s);P.act('raise',14.2+(i%3)*.2,16.6)}});
  lab(K,g,'אנשים יוצאים מן המערות',-9,13,-44,1.9,6,10.5);
  /* נס המרד: דגל בלי כתב, מורם */
  const banner=K.group(g);K.flag(banner,-5,0,2,'#2a4a8a',10);K.flag(banner,7,0,-1,'#e8e0cc',8);K.anim(t=>{banner.position.y=-11+11*K.ease(K.seg(t,10.6,12.4));banner.visible=t>=10.6});
 });
 /* הסרת במה מכפר (בלי צלם ובלי כתב) */
 span(K,t=>t>=16.6,g=>{
  K.ground('#b7a377',420,{patch:'#9a935e'});ridge(K,g,{r:150,h:28,seed:23});
  [[-12,-18],[-30,0],[-18,-26],[18,-24],[30,-14],[26,4],[-6,-32],[6,-30]].forEach((p,i)=>K.house(g,p[0],p[1],6+i%3,6,4+i%2,{ry:(i%3-1)*.25}));
  [[-62,-70],[-72,-62],[-56,-60],[-66,-80],[-50,-72]].forEach((p,i)=>K.house(g,p[0],p[1],7,6,5));lab(K,g,'ומשם לעיר הבאה',-60,15,-70,3,19);
  olives(K,g,12,51,14,60,10,50);olives(K,g,10,52,-60,-16,8,50);
  K.cyl(g,'#a08e66',0,0,0,6,.7);
  /* ערימת אבני הבמה, שמתפרקת אבן אבן */
  const R=K.rng(9),stones=[];let k=0;for(let lv=0;lv<4;lv++){const m=4-lv;for(let i=0;i<m;i++)for(let j=0;j<m;j++){const x=(i-(m-1)/2)*1.25,z=(j-(m-1)/2)*1.25;stones.push({m:K.box(g,(i+j+lv)%2?'#7f776a':'#938a7a',x,.7+lv*.85,z,1.18,.82,1.18,(R()-.5)*.2),x,y:1.11+lv*.85,z,a:R()*6.283,d:4+R()*4,k:k++})}}
  stones.reverse().forEach((s,i)=>{s.t=17.2+i*.12});
  K.anim(t=>stones.forEach(s=>{const u=K.seg(t,s.t,s.t+.9),tx=Math.cos(s.a)*(s.d+3.2),tz=Math.sin(s.a)*(s.d+3.2);s.m.position.set(s.x+(tx-s.x)*u,s.y+(.4-s.y)*u+Math.sin(u*PI)*1.4,s.z+(tz-s.z)*u);s.m.rotation.x=u*1.57}));
  for(let i=0;i<7;i++){const a=i*.9+.3,P=man(K,g,i%3?'soldier':'man',Math.cos(a)*5.4,Math.sin(a)*5.4,Math.atan2(-Math.cos(a),-Math.sin(a)),{y:.7});P.act('work',0,20.4);P.act('cheer',20.4)}
  const J=man(K,g,'soldier',7.4,6,-2.3,{col:'#2f5f8f',hold:'staff'});J.act('point',16.8,19.5).act('talk',19.5);name(K,J,'יהודה',.85,4.4);
  for(let i=0;i<9;i++){const P=man(K,g,i%2?'soldier':'man',16+i*2.1,16-(i%3)*2,-2.2,{hold:i%3==0?'spear':null});P.path([[-9+i*.5,11+(i%3)*2],[-52+i,-58]],{speed:4.4,start:17+i*.2})}
  K.flag(g,9,0,4,'#2a4a8a',9);lab(K,g,'מסירים את הבמה',0,8,0,1.4,16.8,21);
 })});

/* =====================================================================
   14ב – ברכת האב ומשיחת יהודה
   ===================================================================== */
HAN.scene('c-bracha',K=>{
 K.sky({kind:'dusk',r:600});K.ground('#a8926a',420,{patch:'#93825c'});ridge(K,K.root,{r:160,h:30,seed:33});
 /* חצר מוקפת קיר, ובית מאחוריה */
 K.flat(null,'#c4ad82',0,.01,2,31,30);
 K.wall(null,[[-5,17],[-16,17],[-16,-13],[16,-13],[16,17],[5,17]],{h:3.6,t:1,towers:false});
 K.house(null,0,-19,16,9,8,{col:'#dccdaa'});K.house(null,-14,-20,8,8,6);K.house(null,14,-21,9,8,6,{col:'#c9b48c'});
 [[-25,-6],[-26,8],[-24,22],[25,-8],[27,7],[24,23],[-32,-22],[32,-24],[-14,30],[17,33]].forEach((p,i)=>K.house(null,p[0],p[1],6+i%3,6,4+i%2,{ry:(i%3-1)*.2,col:i%2?'#c9b48c':'#d3c19c'}));
 K.tree(null,'olive',-12,-8,1.5);K.tree(null,'olive',12.5,-9,1.3);K.tree(null,'cypress',-24,-16,1.6);K.tree(null,'cypress',24,-17,1.4);
 K.torch(null,-8,2.4,-11.8);K.torch(null,8,2.4,-11.8);K.torch(null,-14.8,2.6,6);K.torch(null,14.8,2.6,6);
 K.prop(null,'jug',-13,0,-11,1.8);K.prop(null,'pot',-11.4,0,-11.4,1.6);K.prop(null,'table',10,0,-9,1.1);K.prop(null,'candle',10,1.7,-9,1.4);
 K.birds(6,34,19);
 /* מדרגת אבן וכיסא */
 K.box(null,'#b8a885',0,0,-4,5,.8,3.6);const chair=K.prop(null,'chair',0,.8,-5,1);
 const M=man(K,null,'elder',0,-4.4,0,{y:.8,col:'#e4ddcc'});M.act('sit',0,3.6).act('talk',3.6);M.show(0,9.5);
 track(M,[[3.6,0,-4.8,0],[5,0,-3.8,0],[5.6,0,-3.8,-.8],[8.6,0,-3.8,-.8],[9.1,0,-3.6,0]]);name(K,M,'מתתיהו',.7,4.3);
 const M2=man(K,null,'elder',0,-3.4,0,{y:.8,col:'#e4ddcc',hold:'jug'});M2.show(9.5);M2.act('pour',9.8,14).act('raise',14.8);name(K,M2,'מתתיהו',.6,4.4);
 /* שמעון */
 const S=man(K,null,'man',-5,1,2,{col:'#4d6a8a'});track(S,[[0,-9,16],[3.2,-5,0,2.2],[5.2,-5,0],[6.4,-2.6,-1.4,2.3],[9.2,-2.6,-1.4],[10.4,-4.4,-2.6,1.6]]);
 S.act('bow',6.6,9.2).act('talk',14.6,16).act('raise',16);name(K,S,'שמעון',.65,4.2,2,14);
 lab(K,null,'שמעון – להנהיג בחכמה',-3.4,5.6,-1.6,.72,6.4,9.5);
 /* יהודה: כורע, נמשח, וקם */
 const Y=man(K,null,'soldier',-2,3,PI,{col:'#2f5f8f'});track(Y,[[.4,-3,17],[3.6,-2,3,PI],[8.2,-2,3],[9.4,.47,-1.55,PI],[14.4,.47,-1.55],[15.4,.47,1,0]]);
 Y.act('kneel',9.4,14.2).act('raise',16);name(K,Y,'יהודה',.65,4,2,9.4);name(K,Y,'יהודה',.55,4,15.4);
 /* השמן הנוצק */
 const oil=K.basic('#f2c23c'),drops=[0,1,2,3,4,5,6,7].map(()=>K.ball(null,oil,.47,2.8,-1.92,.055,.12,.055));
 const stream=K.cyl(null,K.basic('#e8b020',{transparent:true,opacity:.75}),.47,2.28,-1.92,.03,.66);
 K.anim(t=>{const on=t>10.4&&t<13.6;stream.visible=on;drops.forEach((m,i)=>{const k=(t*1.5+i/8)%1;m.visible=on;m.position.set(.47+Math.sin(i*2)*.04,2.94-k*.66,-1.92+Math.cos(i*3)*.04)})});
 const glint=K.ball(null,oil,.47,2.3,-1.95,.2,.05,.2);win(K,glint,11,14.4);
 lab(K,null,'משיחת יהודה בשמן',0,5.7,-2,.62,10.2,14.5);
 /* שאר הבנים, האחים ואנשי העיר */
 [['יוחנן',-9,16,-5.8,-4.6,'#5a5a7a'],['אלעזר',-5,17,-7,1.8,'#6a5240'],['יונתן',3.6,16.4,6.4,-5.4,'#5a6a52']].forEach(([nm,sx,sz,x,z,col],i)=>{
  const P=man(K,null,'man',sx,sz,0,{col});track(P,[[.2+i*.4,sx*.4,sz],[3.4+i*.4,x,z,Math.atan2(-x,-3-z)]]);P.act('bow',4.4+i*.3,7).act('raise',14.8+i*.2);name(K,P,nm,.62,4.1,3.6,9.4)});
 K.crowd(null,10,{x:-11,z:-1,w:4,d:14,face:PI/2,seed:15,types:['man','elder','man','boy']}).forEach((P,i)=>P.act('cheer',14.6+i*.07));
 K.crowd(null,7,{x:11.5,z:-5,w:4,d:10,face:-PI/2,seed:19}).forEach((P,i)=>P.act('cheer',14.7+i*.09));
 K.crowd(null,5,{x:-1,z:-9.5,w:10,d:2,face:0,seed:21,types:['elder','man']}).forEach(P=>P.act('raise',15));
 [[-8.4,7,2.3],[9.4,3,-2.2],[-9,-8,.9]].forEach(([x,z,f],i)=>{const P=man(K,null,i==1?'elder':'man',x,z,f,{hold:'shofar'});P.act('blow',14.5+i*.3);if(!i)name(K,P,'תרועה',.75,4.3,14.8)});
 const banner=K.group();K.flag(banner,-7,0,6,'#2a4a8a',8);K.flag(banner,8,0,8,'#e8e0cc',7);K.anim(t=>{banner.position.y=-9+9*K.ease(K.seg(t,14.4,16));banner.visible=t>=14.4});
});

/* =====================================================================
   15ב – אפולוניוס
   ===================================================================== */
HAN.scene('c-apollonius',K=>{
 span(K,t=>t<5.8,g=>{K.sky({kind:'room',r:600,solid:true});const M=judea(K,g,[PL.sebaste,[35.12,31.93],PL.jer]);
  M.dot(...PL.sebaste,'שומרון',{h:1.5});M.dot(...PL.jer,'ירושלים',{h:1.2});M.dot(35.12,31.93,'הרי יהודה',{col:'#2a4a8a',h:1.3,dx:-4.5});
  M.arrow([PL.sebaste,[35.24,32.17],[35.2,32.06],[35.14,31.97]],{from:.8,to:5,token:'#a01c1c',name:'אפולוניוס',w:.45});
  M.text(34.7,32.12,'הים הגדול',1.4)});
 span(K,t=>t>=5.8,g=>{
  K.sky({kind:'day',r:700});K.ground('#a99668',420,{patch:'#838a52'});ridge(K,g,{r:175,h:36,seed:44,gap:(x,z)=>z<-130&&Math.abs(x)<50});
  /* עמק הררי: מדרונות משני הצדדים */
  [[-58,-60,24,18],[-64,-24,28,24],[-60,18,24,20],[-52,50,20,14],[66,-66,26,20],[72,-30,28,22],[78,12,26,16],[-50,-100,22,16],[60,-108,24,18]].forEach(([x,z,r,h],i)=>K.mountain(g,x,z,r,h,i%2?'#9c8a5e':'#8c8a56'));
  K.flat(g,'#bba67a',0,.01,-40,12,200);K.rocks(g,20,-24,0,20,1);K.rocks(g,18,26,-22,22,.9);olives(K,g,14,61,-40,-27,-40,40);olives(K,g,12,62,30,50,10,50);K.grass(g,80,-30,30,18,50);
  [[-30,40],[-22,48],[-36,52]].forEach((p,i)=>K.house(g,p[0],p[1],6,6,4,{ry:i*.3}));K.sheep(g,-20,36);K.sheep(g,-17,39);K.sheep(g,-23,33);K.birds(8,48,30);
  /* צבא אפולוניוס */
  const D=depth(2000,48),A=K.army(g,{n:2000,style:'greek',x:0,z:-52,wide:48,front:12});
  track(A,[[6.2,0,-52,0],[10.6,0,-15,0],[13.6,0,-15,0],[13.65,0,-15-D,PI],[18.5,0,-110,PI]]);
  const H=K.horse(g,{x:6,z:-48,rider:'greek',col:'#2a201a'});track(H,[[6.2,5,-48,0],[10.4,5,-11,0]]);H.show(0,13.6);
  lab(K,H.g,'אפולוניוס',0,7,0,1.5);
  lab(K,g,'צבא מאומן',-14,9.5,-30,2.2,10.4,13.6);
  /* מעטים: איכרים עם גרזנים וקלשונים */
  const Y=man(K,g,'soldier',0,9,PI,{col:'#2f5f8f',hold:'axe'});track(Y,[[12.8,0,9,PI],[14,0,6,PI],[15.4,0,2,PI]]);Y.act('raise',10.6,12.8).act('cheer',15.6);name(K,Y,'יהודה',.85,4.5,7);
  for(let i=0;i<20;i++){const x=(i%7-3)*2.2+(i%3)*.4,z=12+Math.floor(i/7)*2.6+(i%2)*.7;
   const P=man(K,g,i%5==4?'man':'soldier',x,z+14,PI,{hold:i%2?'fork':'axe'});
   track(P,[[5.8+(i%7)*.12,x,z+12],[8.4+(i%7)*.12,x,z,PI],[13.9+(i%4)*.15,x,z],[15.4+(i%4)*.15,x,z-5,PI]]);P.act('raise',10.8+(i%5)*.15,12.9).act('cheer',16+(i%4)*.2)}
  lab(K,g,'מעטים: איכרים',7,7.5,14,1.1,8.5,13.5);
  dust(K,g,[[-14,-42],[2,-50],[16,-44],[-4,-66]],13.8,19);
  lab(K,g,'צבא אפולוניוס בורח',0,14,-50,3.4,14.4);
 })});

/* =====================================================================
   16 – סרון בבית חורון
   ===================================================================== */
HAN.scene('c-bethoron',K=>{
 span(K,t=>t<6,g=>{K.sky({kind:'room',r:600,solid:true});const{M}=landMap(K,g,{w:70});
  M.dot(36.27,33.45,'ארם',{from:0,s:1.5});M.dot(35.82,32.35,'הגלעד',{s:1.1,col:'#6a5a2a'});M.dot(34.84,32.1,'שפלת החוף',{s:1.1,col:'#6a5a2a'});
  M.dot(...PL.beithoron,'בית חורון',{col:'#2a4a8a',s:1.2});M.dot(...PL.jer,'ירושלים',{s:.9});
  M.arrow(dense([[36.27,33.45],[36.0,32.9],[35.82,32.4],[35.56,32.25],[35.15,32.22],[34.88,32.1],[34.93,31.93],[35.1,31.89]]),{from:.5,to:5.4,col:'#a01c1c',w:.6,token:'army'})});
 span(K,t=>t>=6,g=>{
  K.sky({kind:'dawn',r:700});K.ground('#a38f66',420,{patch:'#848450'});
  /* מצד מערב: מישור גבוה שעליו לוחמי יהודה; מצד מזרח: הרים תלולים. ביניהם מעלה צר */
  K.box(g,'#9d8a60',-34,0,-20,34,7,104);K.box(g,'#8f8656',-34,7,-20,33,.08,103);
  const sl=mesh(g,new T.BoxGeometry(9.2,.6,104),K.mat('#98855c'),-14,3.3,-20);sl.rotation.z=-Math.atan2(7,6);sl.position.y=2.95;
  for(let i=0;i<9;i++){K.mountain(g,-62-(i%2)*10,-100+i*24,20+i%3*4,24+(i%4)*5,i%2?'#9c8a5e':'#877c52')}
  for(let i=0;i<10;i++){K.mountain(g,34+(i%2)*8,-130+i*24,21+(i%3)*2,22+(i%4)*5,i%2?'#9c8a5e':'#8c8258')}
  ridge(K,g,{r:185,h:34,seed:55,gap:(x,z)=>Math.abs(x)<40});
  K.flat(g,'#c2ad80',0,.01,-30,9,230);K.rocks(g,16,14,-6,6,1.3);K.rocks(g,16,11,22,8,1.1);K.rocks(g,10,-10,32,7,1.2);const top=K.group(g);top.position.y=7;K.rocks(top,8,-34,16,14,.8);olives(K,top,9,71,-48,-33,-50,20,1);K.rocks(top,6,-31,-34,12,1.1);
  /* בית חורון העליונה והתחתונה */
  K.box(g,'#9a875e',0,0,66,40,5,28);[[-13,62],[-4,70],[6,64],[14,72],[-9,76],[3,77],[13,60]].forEach((p,i)=>K.house(g,p[0],p[1],6,5,4+i%2,{y:5,ry:(i%3-1)*.2}));
  [[-9,-150],[2,-158],[10,-148],[-2,-142],[13,-160]].forEach(p=>K.house(g,p[0],p[1],6,6,4));
  lab(K,g,'בית חורון העליונה',0,15,66,2.4,6,10.5);lab(K,g,'בית חורון התחתונה',0,14,-148,5,6,10.5);
  /* גמלים טעונים במעלה הצר */
  [0,1].forEach(i=>{const C=K.camel(g,{x:-1.5+i*.6,z:14+i*7});track(C,[[6.2,-1.5+i*.6,16+i*8],[18,0,38+i*8]])});
  man(K,g,'man',2,30,0,{hold:'staff'}).path([[1.5,56]],{speed:1.8,start:6});
  K.birds(7,40,28);
  /* צבא סרון עולה במעלה, ואחר כך נבהל ובורח */
  const D=depth(2400,12),A=K.army(g,{n:2400,style:'greek',x:0,z:-34,wide:12,front:6});
  track(A,[[6.3,0,-34,0],[10.8,0,6,0],[17.9,0,6,0],[17.95,0,6-D,PI],[22.6,0,-138,PI]]);
  const Se=K.horse(g,{x:0,z:-30,rider:'greek',col:'#e8e0d0'});track(Se,[[6.3,8.6,-30,0],[10.8,8.6,11,0],[17.4,8.6,11],[18.2,9,4],[22.4,9,-96]]);
  lab(K,Se.g,'סרון',0,6.6,0,1.4,6,18);lab(K,g,'צבא גדול',0,11,-30,2.6,8,10.5);
  /* יהודה ולוחמיו */
  const Y=man(K,g,'soldier',-19.5,-6,PI/2,{y:7,col:'#2f5f8f',hold:'spear'});name(K,Y,'יהודה',.75,4.4,10.5);
  track(Y,[[12.4,-21,-6,PI/2,7],[13.5,-19.5,-6,PI/2,7],[16.4,-19.5,-6,PI/2,7],[17,-17,-6,null,7],[18.3,-10.5,-6,null,0],[19,-9.5,-9,PI/2+.5,0]]);
  Y.act('talk',12.6,13.5).act('raise',13.6,16.3).act('point',16.3,17).act('raise',19.2);
  const sp=[[-18.5,-11],[-18.8,-1.5],[-21.5,-9.5],[-21.8,-2.5],[-22,-14],[-18.4,-15.5],[-18.6,3],[-21.4,2],[-24.5,-6],[-24.8,-11.5],[-24.2,-.5],[-22,6.5],[-19,8],[-25.5,-17],[-22.4,-19.5],[-18.8,-21],[-27,3],[-27.5,-9],[-19,12.5],[-23,12]];
  sp.forEach(([x,z],i)=>{const P=man(K,g,i%6==5?'man':'soldier',x,z,PI/2,{y:7,hold:i%3==0?'spear':i%3==1?'axe':'fork'});
   const d=(i%5)*.16;track(P,[[6.4,x-7,z,null,7],[9+d,x,z,PI/2,7],[16.6+d,x,z,PI/2,7],[17.4+d,-17,z-1,null,7],[18.7+d,-10.5-(i%3)*.5,z-2,null,0],[19.4+d,-9.5-(i%3)*.8,z-4,PI/2+.5,0]]);
   if(i<3)P.act('point',10.6,12.2);else P.act('talk',10.6+(i%4)*.3,13.4);P.act('raise',13.9+(i%5)*.12,16.4).act('cheer',19.8+d)});
  lab(K,g,'איך ננצח מעטים?',-20,13.6,-3,.95,10.7,13.4);lab(K,g,'קוראים ומתפללים',-20,14.2,-6,.8,13.8,16.5);
  K.flag(g,-25,7,-3,'#2a4a8a',7);
  dust(K,g,[[-4,-20],[4,-44],[-3,-66],[5,-88]],18,23);lab(K,g,'בהלה במחנה – בורחים',0,17,-40,2.8,18.4);
 })});

/* =====================================================================
   16א – המלך יוצא לפרס
   ===================================================================== */
HAN.scene('c-persia',K=>{
 const chest=(g,x,z,ry)=>{const G=K.group(g);G.position.set(x,0,z);G.rotation.y=ry;K.box(G,'#6a4426',0,0,0,3.2,.2,2);[-.9,.9].forEach(s=>K.box(G,'#7a5230',0,0,s,3.2,1.5,.2));[-1.5,1.5].forEach(s=>K.box(G,'#7a5230',s,0,0,.2,1.5,2));
  K.box(G,K.basic('#21160c'),0,.22,0,2.8,.05,1.6);const lid=K.box(G,'#8a5a30',0,1.4,-1.5,3.3,.2,2);lid.rotation.x=-1.2;lid.position.y=2.2;[-1,1].forEach(s=>K.box(G,'#b8923a',s,0,1.12,.22,1.5,.06))};
 /* אוצר המלך */
 span(K,t=>t<9,g=>{
  K.sky({kind:'room',r:600});K.ground('#7a6a50',420,{patch:'#6f6048'});K.hall(g,{w:46,d:34,h:17,floor:'#a89272'});
  [-18,-9,9,18].forEach(x=>{K.column(g,x,-14,13);K.column(g,x,2,13)});K.flat(g,'#7a2a30',0,.02,1,6,28);
  K.torch(g,-21,6,-13);K.torch(g,21,6,-13);K.torch(g,-21,6,5);K.torch(g,21,6,5);
  K.box(g,'#c4b696',0,0,-12,9,.9,6);K.prop(g,'chair',0,.9,-12.8,1.4);
  [[-12,-7,.4],[-14,-2,.9],[-11,3,1.2],[12,-7,-.4],[15,-3,-1]].forEach(([x,z,r])=>chest(g,x,z,r));
  for(let i=0;i<5;i++){const s=K.prop(g,'jug',-17+i*1.7,0,-11.6+(i%2),1.5);s.rotation.z=i==2?1.4:0}
  const A=man(K,g,'king',0,-12,0,{y:.9});A.act('sit',0,3.6).act('talk',3.6,6).act('point',6,8);track(A,[[3.4,0,-12,0],[4.2,0,-10.4,0],[5.8,0,-10.4],[6.2,0,-10.4,.9]]);name(K,A,'המלך אנטיוכוס',.8,4.7);
  const L=man(K,g,'official',10,2,-2,{col:'#3a6a6a'});track(L,[[2,12,4],[5,5,-7,-1.9],[6.4,5,-7],[7,4.2,-8,-2]]);L.act('bow',7,9);name(K,L,'ליזיאש',.8,4.4,3.4);
  const tr=man(K,g,'official',-7,-6,2.2,{hold:'scroll'});tr.act('read',0,2.4).act('talk',2.4,5).act('idle',5);name(K,tr,'שומר האוצר',.65,4.4,.4,4);
  const em=man(K,g,'man',-10.4,-4,1.9,{col:'#6a6a5a'});em.act('bow',.6,3).act('raise',3,4.4);
  [[5,7],[7.5,8.5],[10,7],[6,10.5],[9,11],[12.5,9],[3.6,11.5],[11.5,12.5]].forEach(([x,z],i)=>{const S=man(K,g,'greek',x+6,z+6,PI+.5,{hold:i%3?['spear','shield']:null});track(S,[[.1+i*.12,x+5,z+4],[2+i*.12,x,z,PI+.55]]);S.act('talk',2.2+(i%3)*.3,6).act('idle',6)});
  lab(K,g,'התיבות ריקות',-12,6.4,-4,1.1,.8,4);lab(K,g,'אין כסף לשכר החיילים',9,7.4,8,1.1,1.8,5);
 });
 /* היציאה מזרחה */
 span(K,t=>t>=9&&t<13.2,g=>{
  K.sky({kind:'day',r:700});K.ground('#b59f74',420,{patch:'#9a935e'});ridge(K,g,{r:180,h:26,seed:66,gap:(x,z)=>x>120&&Math.abs(z)<60});
  K.flat(g,'#c8b48a',40,.01,6,190,11);
  /* ארמון באנטיוכיה (צורה משוערת) */
  K.box(g,'#d8ccb2',-18,0,-16,30,13,9);K.box(g,'#b8a886',-18,13,-16,32,1.2,10);K.box(g,'#3a2a1c',-18,0,-11.4,5,7,.2);
  for(let i=0;i<6;i++)K.column(g,-31+i*5.2,-8.5,11);
  [[-40,-30],[-30,-34],[-6,-30],[8,-26],[22,-34],[-52,-14],[-50,18],[-36,26],[36,-24]].forEach((p,i)=>K.house(g,p[0],p[1],7,7,5+i%3));
  for(let i=0;i<7;i++)K.tree(g,'cypress',-6+i*9,-10,1.3);for(let i=0;i<7;i++)K.tree(g,'palm',-14+i*11,22,1.1);K.birds(8,46,28);
  const C=K.chariot(g,{x:-6,z:5,face:PI/2,rider:'king'});track(C,[[9.4,-6,5,PI/2],[13.8,26,5,PI/2]]);lab(K,C.g,'אנטיוכוס יוצא לפרס',0,8,0,1.3);
  for(let i=0;i<8;i++){const x=2+(i>>1)*3.6,z=i%2?2.4:7.8,S=man(K,g,'greek',x,z,PI/2,{hold:['spear','shield']});track(S,[[9.2,x,z,PI/2],[13.8,x+32,z,PI/2]])}
  [0,1,2].forEach(i=>{const c=K.camel(g,{x:-16-i*6,z:5,face:PI/2});track(c,[[9.4,-16-i*6,5],[13.8,13-i*6,5]])});
  [0,1].forEach(i=>{const dk=K.donkey(g,{x:-35-i*5,z:7,face:PI/2,load:true});track(dk,[[9.4,-35-i*5,7],[13.8,-8-i*5,7]])});
  const L=man(K,g,'official',-9,-3,.9,{col:'#3a6a6a',hold:'scroll'});L.act('bow',9,11).act('wave',11);name(K,L,'ליזיאש נשאר',.85,4.5);
  [[-13,-5],[-6,-5.5],[-15,-3],[-3.5,-3.5]].forEach((p,i)=>man(K,g,i<2?'greek':'official',p[0],p[1],.7,{hold:i<2?['spear','shield']:null}).act('bow',9.4+i*.2,11));
 });
 /* מפת העולם */
 span(K,t=>t>=13.2,g=>{
  K.sky({kind:'room',r:600,solid:true});const M=K.map({kind:'world'},{w:150});
  M.area([[35,36.8],[36.5,36.9],[40,37.2],[45,37],[48,34],[48,31],[44,32],[39,32.5],[36,32],[34.6,31.5],[35.5,33.5],[36,35.8]],{col:'#c8702a',op:.3});
  M.dot(36.2,36.2,'אנטיוכיה',{s:.8});M.dot(44.4,32.5,'בבל',{s:.8,col:'#6a5a2a'});M.dot(52.5,31,'פרס',{s:1.1,col:'#5a2068'});M.dot(35.2,31.78,'ירושלים',{s:.8,col:'#2a4a8a'});M.dot(23.7,37.9,'יוון',{s:.8,col:'#6a5a2a'});
  M.arrow([[36.2,36.2],[39.5,36],[42.5,34.5],[44.4,32.8],[48,31.6],[52,31]],{from:13.4,to:18.4,col:'#5a2068',w:.55,token:'king'});
  /* ליזיאש ומשמרו על היבשה, בגובה התבליט (בלי תבליט הגובה 0) */
  const LY=[37.5,35.3],q=M.proj(...LY),G=K.group(g),ly=()=>M.height?Math.max(...[[0,0],[-.9,0],[.9,0],[0,-.4],[0,.4]].map(d=>M.height(LY[0]+d[0],LY[1]+d[1]))):0;G.position.set(q[0],0,q[1]);
  man(K,G,'official',0,0,.3,{col:'#3a6a6a',hold:'staff'}).act('talk');man(K,G,'greek',-1.8,.8,.3,{hold:['spear','shield']});man(K,G,'greek',1.8,.8,.3,{hold:['spear','shield']});G.scale.setScalar(2);
  const ll=lab(K,g,'ליזיאש – במקום המלך',q[0]-17,9,q[1]-9,3.4,14.4);K.anim(()=>{const h=ly();G.position.y=h;ll.position.y=h+9});
  M.arrow([[36.2,36],[35.8,34.5],[35.3,32.4]],{from:17.4,to:19.4,col:'#a01c1c',w:.3});
 })});

/* ---------- עזרים לתחנות על הדגם ---------- */
/* גוש של 50 מתפללים מאחור: שק, כיסוי ראש, ידיים */
const prayTex=K=>K.canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);const R=K.rng(97),C=['#6f665a','#7c705e','#5f584e','#85765c','#6a5a4a'];
 for(let r=0;r<5;r++)for(let i=0;i<10;i++){const x=(i+.5)*(w/10)+(r%2?6:-4)+(R()-.5)*5,y=52+r*45+(R()-.5)*4,up=(i*7+r*3)%4==0;
  c.fillStyle=C[(i+r*2)%5];c.beginPath();c.moveTo(x-10,y+34);c.lineTo(x-7,y);c.lineTo(x+7,y);c.lineTo(x+10,y+34);c.fill();
  if(up){c.strokeStyle=C[(i+r)%5];c.lineWidth=4;c.beginPath();c.moveTo(x-6,y+6);c.lineTo(x-11,y-18);c.moveTo(x+6,y+6);c.lineTo(x+11,y-18);c.stroke();c.fillStyle='#c99a72';c.beginPath();c.arc(x-11,y-20,2.6,0,6.3);c.arc(x+11,y-20,2.6,0,6.3);c.fill()}
  c.fillStyle=(i+r)%3?'#e8dfc8':'#cfc4a8';c.beginPath();c.arc(x,y-7,7,0,6.3);c.fill();c.fillRect(x-7,y-7,14,10)}});
/* גושים על המדרון: כל גוש בגובה הקרקע שתחתיו. off(t) = [dx,dz] של הקבוצה כולה */
const crowdBlocks=(K,g,mat,list,off)=>{const geo=new T.PlaneGeometry(5.8,5.4);geo.translate(0,2.7,0);const im=new T.InstancedMesh(geo,mat,list.length),q=new T.Object3D();im.frustumCulled=false;g.add(im);let key='';
 const set=t=>{const[dx,dz]=off(t),k=dx.toFixed(2)+','+dz.toFixed(2);if(k===key)return;key=k;
  list.forEach((a,i)=>{const x=a[0]+dx,z=a[1]+dz;q.position.set(x,Math.min(K.floor(x-2.6,z),K.floor(x+2.6,z))+.4+Math.abs(Math.sin((dx+dz)*1.3+i))*.14,z);q.updateMatrix();im.setMatrixAt(i,q.matrix)});im.instanceMatrix.needsUpdate=true};
 set(0);K.anim(set);return im};
/* צילום בבמה הצדדית שבגובה 3000 (בסצנה על הדגם הקואורדינטות הן של הדגם) */
const hi=s=>{const up=v=>[v[0],v[1]+3000,v[2]],q=Object.assign({},s,{pos:up(s.pos),tgt:up(s.tgt)});if(s.to){q.to={};if(s.to.pos)q.to.pos=up(s.to.pos);if(s.to.tgt)q.to.tgt=up(s.to.tgt)}return q};

/* =====================================================================
   17א – התפילה במצפה. מפה, ואחריה על הדגם: ירושלים והחקרא; המצפה על הרכס הצפוני (המרחק מקוצר – משוער), פנים אל המקדש
   ===================================================================== */
HAN.scene('c-mitzpa',K=>{
 {const S=K.stage([0,3000,0],{sky:'room',r:600,from:0,to:4.8}),g=S.group(),M=judea(S,g,[PL.mitzpa,PL.jer,PL.modiin,[35.12,31.93]]);
  M.dot(...PL.jer,'ירושלים – סגורה',{h:1.15,dx:3.4,dz:1});M.dot(...PL.mitzpa,'מצפה',{col:'#2a4a8a',h:1.4,dx:-1});M.dot(...PL.modiin,'מודיעים',{h:.95,dx:-2.6,col:'#6a5a2a'});
  [[[35.101,31.851],[35.14,31.845],[35.17,31.833]],[[35.15,31.96],[35.19,31.9],[35.183,31.842]],[[35.08,31.74],[35.11,31.8],[35.17,31.826]],[[35.3,31.9],[35.25,31.87],[35.19,31.838]]].forEach((p,i)=>M.arrow(p,{from:.3+i*.25,to:2.8+i*.25,col:'#2a4a8a',w:.26}));
  M.arrow([PL.mitzpa,[35.208,31.805],PL.jer],{from:3,to:4.4,col:'#ffd45a',w:.16,lift:1.6,line:true})}
 const g=K.group();win(K,g,4.8);
 const Fy=(x,z,d=0)=>K.floor(x,z)+d;
 /* ---- ירושלים סגורה: החקרא של הדגם ביד האויב ---- */
 {const ay=typeof terrH=='function'?terrH(60,420):-37,roof=ay+44,top=ay+68;
  [[14,404],[106,404],[14,436],[106,436]].forEach(p=>{const F=K.group(g);F.position.set(p[0],top,p[1]);F.scale.setScalar(3);K.flag(F,0,0,0,'#a01c1c',7)});
  [[2,448,0],[30,448,0],[64,448,0],[96,448,0],[118,448,1.57],[118,420,1.57],[2,420,-1.57],[40,392,PI],[88,392,PI]].forEach(([x,z,f],i)=>{const P=man(K,g,'greek',x,z,f,{y:roof,hold:['spear','shield']});if(i%3==1)P.path([[x+(Math.abs(f)==1.57?0:16),z+(Math.abs(f)==1.57?-14:0)]],{speed:3,pingpong:true,start:4.8})});
  const patrol=K.army(g,{n:400,style:'greek',x:12,z:552,face:PI/2,wide:24,front:6});patrol.march([[70,556]],{speed:9,start:4.8});
  K.birds(9,110,150,40,250);
  lab(K,g,'החקרא – ביד האויב',60,ay+104,420,13,4.8,7.6);lab(K,g,'ירושלים סגורה',-70,178,-57.5,24,4.8,7.6)}
 /* ---- המצפה ---- */
 lab(K,g,'בית המקדש',-90,150,-57.5,17,7.6,10.6);
 /* מקום שמואל הנביא (לפי המסורת): בית תפילה נמוך מוקף גדר; צורתו משוערת */
 {const H=K.group(g);H.position.set(-12,Fy(-12,-540),-540);K.box(H,'#d3c19c',0,-3,0,9,8,8);K.box(H,'#b7a37e',0,5,0,9.6,.6,8.6);K.box(H,'#2c2418',-4.6,0,0,.2,3,1.8);K.box(H,'#2c2418',0,2.4,-4.06,1,1.1,.1);K.box(H,'#2c2418',2.6,2.4,-4.06,1,1.1,.1)}
 K.wall(g,[[-20,-532],[-20,-526],[-5,-526],[-5,-546]],{h:2,t:.8,towers:false});
 lab(K,g,'מקום שמואל הנביא',-12,Fy(-12,-540,10),-540,3,7.8,12.6);
 lab(K,g,'מצפה (המרחק מקוצר – משוער)',-60,Fy(-60,-598,9),-598,3.6,7.6,10.6);
 K.birds(6,50,Fy(-60,-560,30),-60,-540);
 olives(K,g,12,81,-150,-114,-640,-515,1.2);olives(K,g,9,82,6,40,-640,-520,1.1);K.rocks(g,14,-104,-522,16,1);K.rocks(g,14,-20,-514,14,1);K.grass(g,110,-100,-20,-526,-505);
 /* שבעת אלפים שנשארים: 140 גושים של 50, באים מן הצדדים ונאספים */
 const pm=new T.MeshBasicMaterial({map:prayTex(K),transparent:true,alphaTest:.35,side:T.DoubleSide});
 [[-1,0],[1,0],[-1,1],[1,1]].forEach(([s,j],n)=>{const L=[];for(let r=0;r<5;r++)for(let c=0;c<7;c++)L.push([-60+s*(3+c*6),-578-j*23-r*4.6]);
  crowdBlocks(K,g,pm,L,t=>{const u=1-K.ease(K.seg(t,6.4+n*.45,9.2+n*.45));return[s*u*40,-u*30]})});
 /* עוד גושים, שישובו לביתם אחרי ההכרזה */
 [[-1,0,15.4],[1,0,15.8],[-1,1,16.4],[1,1,16.8]].forEach(([s,j,t0])=>{const L=[];for(let r=0;r<4;r++)for(let c=0;c<3;c++)L.push([-60+s*(49+c*6),-578-j*23-r*4.6]);
  const G=K.group(g);crowdBlocks(K,G,pm,L,t=>{const u=K.seg(t,t0,t0+5.6),a=1-K.ease(K.seg(t,7,10.2));return[s*(u*44+a*30),-u*74-a*30]});K.anim(t=>{G.visible=t<t0+5.5})});
 /* השורות הקדמיות: באים, צמים ומתפללים אל מול המקדש. באמצע מעבר פנוי אל יהודה */
 const SK=['#6f665a','#7c705e','#5f584e','#85765c'],XS=[-88,-83,-78,-73,-68,-47,-42,-37,-32,-27],S_T=-.1;   /* S_T = הפנים אל ההיכל */
 for(let i=0;i<30;i++){const k=i%10,r=Math.floor(i/10),x=XS[k]+(r%2?1.4:0)+(i%3)*.3,z=-540-r*7-(i%3)*.5,s=k<5?-1:1;
  const P=man(K,g,i%7==3?'elder':'man',x,z,S_T,{col:SK[i%4]});
  track(P,[[6.6+(i%5)*.2,x+s*(12+r*3),z-24],[9.6+(i%7)*.12,x,z,S_T]]);
  if(i%4==0)P.act('kneel',10.4+(i%5)*.18,12.8).act('raise',19+(i%5)*.15);
  else if(i%4==1)P.act('bow',10.4+(i%6)*.15,12.8).act('raise',19+(i%5)*.15);
  else P.act('raise',10.3+(i%7)*.12,11.6).act('read',11.6,12.8).act('raise',19+(i%4)*.2)}
 [[-80,-533],[-42,-534],[-85,-529],[-36,-528]].forEach((p,i)=>man(K,g,'elder',p[0],p[1],S_T+(i%2?.3:-.3),{col:'#5f584e'}).act('raise',8+i*.3,12.6).act('bow',12.6,14.4).act('raise',19));
 /* חלק פונים ושבים לביתם */
 [[-94,-541],[-93,-548],[-95,-556],[-92,-563],[-22,-552],[-24,-558],[-21,-564],[-25,-570]].forEach(([x,z],i)=>{const s=x<-60?-1:1,P=man(K,g,i==5?'elder':'man',x,z,S_T,{col:SK[(i+1)%4],hold:i%3==0?'sack':i%3==1?'staff':null});
  track(P,[[6.8+i*.15,x+s*14,z-22],[9.8+i*.1,x,z,S_T],[15.2+i*.2,x,z,S_T],[18+i*.2,x+s*17,z-20],[22,x+s*30,z-58]]);P.act('raise',10.4+i*.1,12.4).act('bow',12.4,14)});
 /* יהודה: מתפלל, פונה אל העם ומכריז, וחוזר לפנות אל המקדש */
 {const R=K.group(g);R.position.set(-60,Fy(-60,-530),-530);K.box(R,'#a99b80',0,-2.5,0,5,4,4);K.rocks(g,7,-60,-526.5,6,.8)}
 const yy=Fy(-60,-530,1.5),Y=man(K,g,'soldier',-60,-530,S_T,{y:yy,col:'#2f5f8f',hold:'staff'});
 track(Y,[[12.4,-60,-530,S_T,yy],[12.9,-60,-530,PI,yy],[16.8,-60,-530,PI,yy],[17.4,-60,-530,S_T,yy]]);Y.act('raise',9.8,12.4).act('talk',12.9,15.2).act('point',15.2,16.6).act('raise',19.2);name(K,Y,'יהודה',.95,4.6,9.6);
 K.flag(g,-66,null,-529,'#2a4a8a',8);K.flag(g,-54,null,-529,'#2a4a8a',8);
 lab(K,g,'צמים ומתפללים',-69,Fy(-69,-543,7),-543,1.3,10.6,12.6);
 lab(K,g,'מי שחושש – ישוב לביתו',-60,yy+7.4,-531,1.05,13.1,16.2);
 lab(K,g,'שבים לביתם',-6,Fy(-6,-600,16),-600,3,16.2,19);lab(K,g,'שבים לביתם',-116,Fy(-116,-600,16),-600,3,16.2,19);
 lab(K,g,'נשארו 7,000 בוטחים',-60,Fy(-60,-606,13),-606,4.6,19.1);
 lab(K,g,'בית המקדש',-90,150,-57.5,17,19);
 return c=>JER.zoom(c,c.t<4.8?55:c.t<7.6?42:c.t<10.6?46:c.t<19?52:44)},{temple:true,ground:true});

/* =====================================================================
   17 – אמאוס
   ===================================================================== */
HAN.scene('c-emmaus',K=>{
 span(K,t=>t<7.4,()=>K.sky({kind:'dusk',r:700}));
 span(K,t=>(t>=7.4&&t<11)||false,()=>K.sky({kind:'night',r:700}));
 span(K,t=>t>=14.4,()=>K.sky({kind:'dawn',r:700}));
 /* המפה: "בינתיים" */
 span(K,t=>t>=11&&t<14.4,g=>{K.sky({kind:'room',r:600,solid:true});const M=judea(K,g,[PL.emmaus,PL.mitzpa,PL.jer]);
  M.dot(...PL.emmaus,'מחנה אמאוס',{h:1.2,dx:-3.4});M.dot(...PL.mitzpa,'מצפה',{col:'#2a4a8a',h:1.1,dx:2});M.dot(...PL.jer,'ירושלים',{h:.95,dx:2});
  M.arrow([[34.9906,31.842],[35.04,31.9],[35.11,31.905],[35.165,31.848]],{from:11.1,to:13.4,col:'#a01c1c',token:'#a01c1c',name:'גורגיאש',w:.3,h:.9});
  M.arrow([[35.17,31.815],[35.1,31.775],[35.03,31.785],[34.995,31.825]],{from:11.7,to:14,col:'#2a4a8a',token:'#2a4a8a',name:'יהודה',w:.3,h:.9})});
 span(K,t=>t<11||t>=14.4,g=>{
  K.ground('#a8946a',440,{patch:'#8a8a54'});
  /* בקעה: הרים ממזרח */
  [[150,-90,40,34],[172,-40,44,40],[168,26,38,30],[154,78,36,28],[120,-130,36,30],[116,112,34,26]].forEach(([x,z,r,h],i)=>K.mountain(g,x,z,r,h,i%2?'#9c8a5e':'#877c52'));
  ridge(K,g,{r:196,h:26,seed:88,gap:(x,z)=>x>90});
  K.flat(g,'#bda87c',60,.01,32,170,9);
  /* העיר אמאוס מאחור */
  [[78,-40],[88,-48],[96,-38],[84,-58],[98,-54],[72,-52],[90,-30],[104,-46],[80,-68],[94,-66],[108,-60],[70,-30]].forEach((p,i)=>K.house(g,p[0],p[1],6+i%3,6,4+i%3,{ry:(i%3-1)*.25}));
  lab(K,g,'אמאוס',88,17,-48,5,0,7.4);
  /* אוהלים ומדורות */
  const tents=[];for(let r=0;r<5;r++)for(let c=0;c<8;c++){const x=-56+c*10.5+(r%2)*4,z=-24+r*10.5;if(x>20&&z>0)continue;tents.push([x,z]);K.tent(g,x,z,1.15,(r+c)%5==0?'#b86a4a':(r+c)%2?'#c9b894':'#d8cba8')}
  [[-45,-19],[-24,-8],[-3,-19],[16,-8],[-38,13],[-8,13]].forEach(p=>{K.rocks(g,5,p[0],p[1],2,.4);K.fire(g,p[0],.1,p[1],1.1)});
  K.crowd(g,10,{x:-12,z:3,w:30,d:5,types:['greek'],mill:true,seed:31}).forEach((P,i)=>{const x=P.x,z=P.z;P.act('talk',.5,15);track(P,[[15+i*.12,x,z],[19.4,x-18,z-52]]);P.show(0,19.4)});
  /* הצבא הגדול: 38,000 רגלים ו־6,000 פרשים במחנה (ועוד 3,000 עם גורגיאש) */
  const A=K.army(g,{n:38000,style:'greek',x:-30,z:-36,wide:168,front:14});track(A,[[15.4,-30,-36,0],[20,-30,-82,0]]);win(K,A.g,0,20);
  const C=K.army(g,{n:6000,style:'cavalry',x:-94,z:12,wide:72,front:0});track(C,[[15.6,-94,12,0],[20,-130,-60,0]]);win(K,C.g,0,20);
  lab(K,g,'40,000 רגלים ו־7,000 פרשים',-14,22,-55,5,.6,4);
  /* סוחרים ושלשלאות */
  [[28,10,.5],[41,8,-.4],[44,20,-1.2]].forEach(([x,z,r],i)=>{const w=K.prop(g,'wagon',x,0,z,1);w.rotation.y=r});
  for(let i=0;i<14;i++){const c=K.prop(g,'chain',30+(i%5)*1.5+(i>9?1:0),(i>9?.25:0),17+Math.floor(i/5)*1.3,1.5);c.rotation.y=i*.8}
  [[28,19],[29.4,22],[39,16],[40.4,17.6]].forEach(p=>K.prop(g,'sack',p[0],0,p[1],1.4));K.prop(g,'gold',37,1.6,19.4,1.8);K.prop(g,'table',37,0,19.4,1);
  K.donkey(g,{x:46,z:11,face:-1.6,load:true});K.donkey(g,{x:24,z:6,face:1.2,load:true});K.camel(g,{x:50,z:19,face:-1.8});K.torch(g,25,0,22);K.torch(g,43,0,25);
  const m1=man(K,g,'official',34.6,19.6,PI/2-.1,{col:'#7a5a2a'});m1.act('talk');const m2=man(K,g,'official',39.4,20.4,-PI/2,{col:'#3a5a6a'});m2.act('pour',0,3).act('talk',3);
  const m3=man(K,g,'man',27,14,.6,{col:'#6a3a3a',hold:'sack'});m3.path([[31,15.5]],{speed:1.2,start:3.5});
  const m4=man(K,g,'man',34,14,0,{col:'#4a5a3a'});m4.act('work');const off=man(K,g,'greek',36.5,24,PI,{hold:['spear','shield']});off.act('talk',4,7);
  lab(K,g,'סוחרים',37,7,21,1,3.8,7.4);lab(K,g,'שלשלאות',31,4.6,19,.95,4.4,7.4);
  /* גורגיאש יוצא בלילה אל ההרים: 2,000 לוחמים ו־1,000 פרשים */
  const G1=K.army(g,{n:2000,style:'greek',x:14,z:46,face:PI/2,wide:24,front:7});track(G1,[[7.5,14,46,PI/2],[11,66,46,PI/2]]);win(K,G1.g,0,11);
  const G2=K.army(g,{n:1000,style:'cavalry',x:-34,z:46,face:PI/2,wide:24,front:0,flag:false});track(G2,[[7.6,-34,46,PI/2],[11,18,46,PI/2]]);win(K,G2.g,0,11);
  const H1=K.horse(g,{x:18,z:46,rider:'greek',col:'#2a201a'});track(H1,[[7.5,19,46,PI/2],[11,73,46,PI/2]]);H1.show(7.4,11);lab(K,H1.g,'גורגיאש',0,7,0,1.7);
  for(let i=0;i<7;i++){const x=4+i*7,z=i%2?31:61,P=man(K,g,'greek',x,z,PI/2,{hold:'torch'});track(P,[[7.5,x,z,PI/2],[11,x+48,z,PI/2]]);P.show(7.4,11)}
  lab(K,g,'אל ההרים – להפתיע את המתפללים',52,14,44,2.1,7.8,11);
  /* יהודה יורד אל המחנה: 7,000 */
  const J=K.army(g,{n:7000,style:'jew',x:-30,z:76,face:PI,wide:60,front:12});track(J,[[14.5,-30,76,PI],[18,-30,28,PI]]);win(K,J.g,14.4);
  const Y=man(K,g,'soldier',-18,72,PI,{col:'#2f5f8f',hold:'spear'});track(Y,[[14.5,-18,72,PI],[18,-18,24,PI]]);Y.show(14.4);Y.act('raise',18.2);lab(K,Y.g,'יהודה',0,5,0,1.4);
  lab(K,g,'7,000',-34,12,52,3,14.8,18.2);
  /* עשן ואש במחנה הריק */
  [[-45,-13],[-24,-2],[-3,-13],[16,-3],[-34,18],[-8,-24],[8,8]].forEach(([x,z],i)=>{const t0=15.6+i*.22;win(K,K.fire(g,x,2.2,z,2.2),t0);win(K,K.smoke(g,x,5,z,{h:34,s:2.1,n:11,col:i%2?'#5f5a56':'#7a746e'}),t0+.2)});
  /* גורגיאש חוזר, רואה את העשן ובורח */
  const D=depth(2000,24),R1=K.army(g,{n:2000,style:'greek',x:106,z:46,face:-PI/2,wide:24,front:8});
  track(R1,[[18.3,106,46,-PI/2],[19.8,76,46,-PI/2],[20.7,76,46,-PI/2],[20.75,76+D,46,PI/2],[23,135,46,PI/2]]);win(K,R1.g,18.2);
  const H2=K.horse(g,{x:100,z:28,rider:'greek',col:'#2a201a'});track(H2,[[18.3,100,28,-PI/2],[19.8,70,28,-PI/2],[20.6,70,28],[21,76,24],[23,128,26]]);H2.show(18.2);lab(K,H2.g,'גורגיאש',0,7,0,1.7);
  lab(K,g,'המחנה עולה בעשן!',6,36,0,5,18.4,20.7);dust(K,g,[[92,48],[108,40],[124,50]],20.8,24);lab(K,g,'ובורח',92,14,40,3,20.8);
 })});

/* =====================================================================
   18 – ליזיאש ליד בית צור. מפה ושדה הקרב בבמות צדדיות; בסוף, על הדגם: הדרך מדרום אל ירושלים (המרחק מקוצר – משוער)
   ===================================================================== */
HAN.scene('c-bethzur',R0=>{
 {const S=R0.stage([0,3000,0],{sky:'room',r:600,from:0,to:4.4}),g=S.group(),M=judea(S,g,[PL.beitzur,PL.jer,PL.hebron,[34.75,31.72]]);
  M.dot(...PL.jer,'ירושלים',{h:1.3,dx:2});M.dot(...PL.beitzur,'בית צור',{col:'#2a4a8a',h:1.4,dx:3});M.dot(...PL.hebron,'חברון',{h:.9,col:'#6a5a2a',dx:3,dz:.8});
  M.arrow([[34.72,31.84],[34.76,31.66],[34.86,31.5],[35.0,31.47],[35.08,31.56]],{from:.3,to:3.8,token:'#a01c1c',name:'ליזיאש',w:.5});
  M.arrow([[35.22,31.762],[35.17,31.68],[35.11,31.605]],{from:1.8,to:4,col:'#2a4a8a',token:'#2a4a8a',w:.34});
  M.text(35.0,31.46,'מדרום',1.1,2.5)}
 /* ---- שדה הקרב ליד בית צור (מראה משוער) ---- */
 {const K=R0.stage([0,3000,0],{sky:'day',r:700,from:4.4,to:17.4}),g=K.group();
  K.ground('#ab9669',440,{patch:'#878a52'});ridge(K,g,{r:194,h:30,seed:99,gap:(x,z)=>z>100&&Math.abs(x)<110});
  K.flat(g,'#c4b084',0,.01,100,10,150);
  /* בית צור: עיר קטנה על גבעה */
  mesh(g,new T.CylinderGeometry(20,34,10,14),K.mat('#98865c'),-86,4.8,30);
  [[-96,24],[-86,20],[-77,26],[-93,36],[-82,38],[-74,36],[-86,29],[-99,32]].forEach((p,i)=>K.house(g,p[0],p[1],6,6,4+i%2,{y:9.8,ry:(i%3-1)*.3}));
  lab(K,g,'בית צור',-86,23,30,4,4.4,9);
  olives(K,g,12,91,-90,-56,52,110,1.2);olives(K,g,12,92,58,100,40,100,1.2);K.rocks(g,22,58,0,18,1.2);K.rocks(g,18,-60,-4,16,1.2);K.birds(9,50,32);
  /* צבא ליזיאש: 60,000 רגלים ו־5,000 פרשים */
  const A=K.army(g,{n:60000,style:'greek',x:0,z:-24,wide:300,front:16});track(A,[[4.6,0,-44,0],[8.4,0,-24,0],[15.4,0,-24,0],[17.6,0,-78,0]]);
  const C=K.army(g,{n:5000,style:'cavalry',x:-184,z:-8,wide:60,front:0});track(C,[[4.8,-184,-24,0],[8.4,-184,-8,0],[15.4,-184,-8,0],[17.6,-188,-82,0]]);
  const H=K.horse(g,{x:14,z:-18,rider:'greek',col:'#e8e0d0'});track(H,[[4.6,14,-36,0],[8.4,14,-18,0],[15.3,14,-18],[15.9,20,-24],[17.6,24,-76]]);lab(K,H.g,'ליזיאש',0,7.4,0,2,4.8,17.4);
  lab(K,g,'60,000 לוחמים',-30,18,-48,5,5.6,8.8);
  /* ישראל: 10,000 (לפי יוסף בן מתתיהו), צמים ומתפללים */
  K.army(g,{n:10000,style:'jew',x:0,z:24,face:PI,wide:96,front:0});
  for(let i=0;i<30;i++){const x=(i%10-4.5)*2.9+(Math.floor(i/10)%2)*1.2,z=11+Math.floor(i/10)*3.6+(i%3)*.4,SK=['#6f665a','#7c705e','#5f584e','#85765c'];
   const P=man(K,g,i%7==2?'elder':'soldier',x,z,PI,{col:SK[i%4]});
   if(i%3==0)P.act('kneel',8.8+(i%4)*.25,14.8);else if(i%3==1)P.act('bow',8.9,11.4).act('raise',11.4+(i%4)*.2,15);else P.act('raise',8.8+(i%5)*.3,14.9);
   P.act('cheer',15.7+(i%5)*.12)}
  const Y=man(K,g,'soldier',0,7,PI,{col:'#2f5f8f',hold:'staff'});Y.act('point',6,8.6).act('raise',8.8,15).act('cheer',15.6);name(K,Y,'יהודה',.95,4.6,5.4);
  [[-9,8],[9,8]].forEach((p,i)=>{const P=man(K,g,'kohen',p[0],p[1],PI);track(P,[[8.4,p[0],p[1],PI],[9,p[0],p[1],i?-.5:.5]]);P.act('talk',9,11.8).act('raise',11.8,15.4)});
  lab(K,g,'תענית ותפילה',6,9.4,14,1.2,8.9,11.8);
  /* החצים עולים, מסתובבים באוויר, שבים לעבר היורים ונעלמים לפני שהם מגיעים */
  const N=70,sh=new T.InstancedMesh(new T.CylinderGeometry(.11,.11,3.4,6),K.mat('#4a3018'),N),tip=new T.InstancedMesh(new T.ConeGeometry(.34,.9,8),K.mat('#d8dde4'),N);
  sh.frustumCulled=tip.frustumCulled=false;g.add(sh);g.add(tip);
  const R=K.rng(61),L=[];for(let i=0;i<N;i++)L.push({x:(R()-.5)*54,z:-25-R()*6,t0:11.9+(i%7)*.2+R()*.2,h:12+R()*7,reach:24+R()*8});
  const o=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),at=(a,u)=>[a.z+a.reach*Math.sin(u*PI),4+a.h*Math.sin(u*PI*.8)];
  K.anim(t=>{L.forEach((a,i)=>{const u=(t-a.t0)/2.7,on=u>0&&u<1,v=K.clamp(u,0,.99),p=at(a,v),q=at(a,v+.01);dir.set(0,q[1]-p[1],q[0]-p[0]).normalize();
     o.quaternion.setFromUnitVectors(up,dir);o.scale.setScalar(on?1:.0001);o.position.set(a.x,p[1],p[0]);o.updateMatrix();sh.setMatrixAt(i,o.matrix);
     o.position.addScaledVector(dir,1.9);o.updateMatrix();tip.setMatrixAt(i,o.matrix)});sh.instanceMatrix.needsUpdate=tip.instanceMatrix.needsUpdate=true;sh.visible=tip.visible=t>11.8&&t<16.2});
  lab(K,g,'החצים שבים לאחור',0,27,-6,2.8,13,15.3);
  dust(K,g,[[-30,-28],[-6,-34],[20,-30],[44,-36]],15.5,24);
  lab(K,g,'האויב נס',0,18,-52,5,15.6,17.4)}
 /* ---- הדרך לירושלים נפתחה: על הדגם, בדרך מדרום, וההיכל בקצה הדרך ---- */
 const K=R0,g=K.group();win(K,g,17.4);
 const way=JER.path('from_south'),rx=z=>-250+(2150-z)/450*110,YAW=Math.atan2(110,-450);   /* rx = x של הדרך בקטע שבו צועדים */
 K.road(g,way,20,'#c9b184');
 olives(K,g,16,93,-340,-262,1780,2300,1.3);olives(K,g,16,94,-170,-100,1780,2200,1.3);K.rocks(g,14,-250,1930,22,1.1);K.rocks(g,14,-180,2080,20,1.1);
 const A=K.army(g,{n:10000,style:'jew',x:rx(2060),z:2060,face:YAW,wide:36,front:9});A.march([[rx(1900),1900]],{speed:6,start:17.4});
 const walk=(P,x,z)=>P.path([[x+(rx(z-80)-rx(z)),z-80]],{speed:6,start:17.4});
 const Y=man(K,g,'soldier',rx(1998),1998,YAW,{col:'#2f5f8f',hold:'staff'});walk(Y,rx(1998),1998);name(K,Y,'יהודה',.9,4.5);
 [[-5,3,'kohen'],[5,3,'kohen'],[-7.5,-4,'soldier','spear'],[7,-5,'soldier','spear'],[-3,8,'elder','staff'],[3.6,9,'man','sack'],[-9,10,'soldier','spear'],[9.5,11,'soldier','axe'],[-2.4,15,'man'],[6,17,'soldier','spear']].forEach(([dx,dz,type,hold])=>{const z=1998+dz,x=rx(z)+dx;walk(man(K,g,type,x,z,YAW,{hold}),x,z)});
 {const dz=2012,D=K.donkey(g,{x:rx(dz)-12,z:dz,face:YAW,load:true});walk(D,rx(dz)-12,dz)}
 [-11,12].forEach(dx=>{const F=K.group(g);K.flag(F,0,0,0,'#2a4a8a',9);K.anim(t=>{const z=1992-6*K.clamp(t-17.4,0,13),x=rx(z)+dx;F.position.set(x,K.floor(x,z),z)})});
 K.birds(9,70,K.floor(-220,1850)+34,-220,1850);
 lab(K,g,'ירושלים ובית המקדש',-70,235,-57.5,62,17.4);
 lab(K,g,'הדרך לירושלים נפתחה',rx(1900),K.floor(rx(1900),1900)+34,1900,13,17.4,19.8);
 lab(K,g,'הדרך לירושלים נפתחה',rx(1975),K.floor(rx(1975),1975)+7,1975,1.7,19.8);
 return c=>JER.zoom(c,c.t<17.4?55:c.t<19.8?30:45)},{temple:true,ground:true});

/* =====================================================================
   הסיור
   ===================================================================== */
HAN.tour({id:'chan-c-gvura',name:'הגבורה',src:'ימי החנוכה בהלכה ובאגדה, עמ\' 32–37; חז"ל; יוסף בן מתתיהו',steps:[
 {n:'14',title:'מתתיהו במודיעים',
  text:'בעיר מודיעים כינס הכהן מתתיהו את אחיו ואת חמשת בניו. פקיד המלך דרש ממנו לעבור על התורה. מתתיהו ענה: אתם שומעים למלככם, ואני למלכי.',
  src:'ימי החנוכה, עמ\' 32, 56; פסחים צג ע"ב; רש"י קידושין סו ע"א',codes:['ב32','ב56','ח44','ח63','ח64'],
  card:['מודיעים: כרך של בית חשמונאי (רש"י); מראה העיר משוער','15 מיל מירושלים; יש אומרים 20 מיל, ליד לוד','לפי החוברת שם הפקיד פוליפוס (עמ\' 32)','המאבק היה על שמירת התורה והמצוות (עמ\' 56)'],
  tag:'🏘️ מודיעים',dur:21,era:'T5',hour:9.5,scene:'c-modiin',
  cam:[{t:0,pos:[3,36,40],tgt:[2,0,5],to:{pos:[3,25,28]},dive:[35.01,31.93]},
   {t:4,pos:[46,48,82],tgt:[0,0,-6],to:{pos:[20,24,46],tgt:[0,2,-4]}},
   {t:8.6,pos:[19,11,17],tgt:[0,2.4,0],to:{pos:[17,9,9]}},
   {t:14.6,pos:[12,6.5,7],tgt:[0,2.8,-.5],to:{pos:[8.6,5.2,5.4],tgt:[0,2.8,-1]}}]},
 {n:'14א',title:'מי לה\' אלי',
  text:'מתתיהו תקע בשופר וקרא: מי לה\' אלי! יהודה עבר בארץ ובמערות ואסף צדיקים. יש רמז בשם מכבי: מי כמוך באלים ה\'. הם עברו מעיר לעיר והסירו את במות האלילים.',
  src:'ימי החנוכה, עמ\' 32–33, 56',codes:['ב32','ב33','ב56'],
  card:['יהודה חיפש במערות ואסף אנשים למודיעים (עמ\' 32)','מכב"י: ראשי תיבות של הפסוק שבקריינות','מקום המערות ומראה הבמה: משוער'],
  tag:'📯 תקיעת שופר',dur:22,era:'T5',hour:8.5,scene:'c-shofar',
  cam:[{t:0,pos:[9,6,11],tgt:[0,4.2,0],to:{pos:[13,10,19],tgt:[0,3.6,-2]}},
   {t:4.8,pos:[-34,15,-10],tgt:[-20,3,-43],to:{pos:[6,14,-9],tgt:[3,3,-42]}},
   {t:10.8,pos:[28,22,32],tgt:[0,2,-12],to:{pos:[15,13,23],tgt:[0,3,-4]}},
   {t:16.6,pos:[13,10,17],tgt:[0,2,0],to:{pos:[24,18,30],tgt:[-7,2,-9]}}]},
 {n:'14ב',title:'ברכת האב',
  text:'לפני מותו חיזק מתתיהו את בניו. את שמעון מינה להנהיג בחכמה, ואת יהודה משח בשמן לראש הלוחמים.',
  src:'ימי החנוכה, עמ\' 33',codes:['ב33'],
  card:['חמשת הבנים: שמעון, יוחנן, יונתן, יהודה ואלעזר','שמעון: איש עצה. יהודה: משוח מלחמה (עמ\' 33)','העם הריע ותקעו בשופר (עמ\' 33)','מקום המעמד ומראה החצר: משוער'],
  tag:'🫒 משיחת יהודה',dur:18,era:'T5',hour:16.6,scene:'c-bracha',
  cam:[{t:0,pos:[11,15,27],tgt:[0,2,-2],to:{pos:[8,9,15],tgt:[-.5,2.2,-3]}},
   {t:5,pos:[7.5,6.6,7],tgt:[-1.2,2.6,-2.6],to:{pos:[6,5.6,5]}},
   {t:9.5,pos:[7,4.4,.4],tgt:[.2,2.4,-2.4],to:{pos:[5.4,3.8,-.4]}},
   {t:14.4,pos:[4,7.5,13],tgt:[0,2.6,-2],to:{pos:[7,12,22]}}]},
 {n:'15ב',title:'אפולוניוס',
  text:'אפולוניוס, מפקד האזור, עלה להרי יהודה. מולו עמדו מעטים, איכרים עם גרזנים וקלשונים. ה\' עזרם, וצבאו ברח.',
  src:'ימי החנוכה, עמ\' 33–34',codes:['ב33','ב34'],
  card:['אפולוניוס: מפקד גזרת השומרון (עמ\' 33)','מולו איכרים שלא התאמנו למלחמה (עמ\' 33)','לוחמי יהודה לקחו מנשק האויב (עמ\' 34)','לא נמסרו מספרים; גודל הצבאות משוער'],
  tag:'⚔️ ניצחון ראשון',dur:18,era:'T5',hour:11,scene:'c-apollonius',
  cam:[{t:0,pos:[3,40,18],tgt:[2,0,-13],to:{pos:[3,31,15],tgt:[1,0,-10]},dive:[35.12,31.93],rise:[35.01,31.93]},
   {t:5.8,pos:[46,28,42],tgt:[0,3,-15],to:{pos:[32,17,32],tgt:[0,3,-6]}},
   {t:10.6,pos:[13,10,31],tgt:[-1,3,6],to:{pos:[10,8.5,26]}},
   {t:13.6,pos:[34,20,30],tgt:[0,3,-18],to:{pos:[42,30,38],tgt:[0,2,-34]}}]},
 {n:'16',title:'סרון בבית חורון',
  text:'סרון הגיע עם צבא גדול לבית חורון. לוחמי יהודה שאלו איך ינצחו מעטים. יהודה אמר: קראו אל ה\'. בהלה נפלה על המחנה, והוא ברח.',
  src:'ימי החנוכה, עמ\' 34; סנהדרין לב ע"ב',codes:['ב34','ח46','ח47','י45'],
  card:['סרון בא מארם דרך הגלעד ושפלת החוף (עמ\' 34)','מעלה צר: שני גמלים אינם עוברים בו יחד (סנהדרין לב ע"ב)','לפי החוברת תקפו בהפתעה מצד המחנה','לא נמסרו מספרים; גודל הצבאות משוער'],
  tag:'⛰️ מעלה בית חורון',dur:22,era:'T5',hour:7,scene:'c-bethoron',
  cam:[{t:0,pos:[14,70,34],tgt:[10,0,-18],to:{pos:[4,44,30],tgt:[3,0,-8]},dive:[35.12,31.89],rise:[35.12,31.93]},
   {t:6,pos:[14,42,108],tgt:[-4,3,4],to:{pos:[9,25,48],tgt:[-5,3,-8]}},
   {t:10.7,pos:[1,16,14],tgt:[-20,8.5,-5],to:{pos:[-3,14,10]}},
   {t:13.6,pos:[-8,12,2],tgt:[-20,9.6,-7],to:{pos:[-10,11.4,-1]}},
   {t:16.6,pos:[8,24,28],tgt:[-9,3,-12],to:{pos:[14,34,40],tgt:[-2,2,-42]}}]},
 {n:'16א',title:'המלך יוצא לפרס',
  text:'באוצר המלך לא נשאר כסף לחיילים. אנטיוכוס יצא לפרס לאסוף מסים, והשאיר את ליזיאש במקומו.',
  src:'ימי החנוכה, עמ\' 34–35',codes:['ב34','ב35'],
  card:['פרס החלה למרוד, והמלך יצא לגבות ממנה מס (עמ\' 34)','ליזיאש: מושל סוריה וארץ ישראל','ואפוטרופוס על בנו הקטן של המלך (עמ\' 34–35)','מראה הארמון והדרך במפה: משוערים'],
  tag:'👑 המלך לפרס',dur:20,era:'T5',hour:12,scene:'c-persia',
  hop:{from:[35.12,31.89,'בית חורון'],to:[36.16,36.2,'אנטיוכיה']},
  cam:[{t:0,pos:[6,13,29],tgt:[0,3,-3],to:{pos:[5,10,21],tgt:[0,3,-5]}},
   {t:5,pos:[6.6,7.4,3.6],tgt:[1,3.4,-9],to:{pos:[6,6.2,1.4]}},
   {t:9,pos:[-6,13,30],tgt:[-2,3,0],to:{pos:[8,15,34],tgt:[16,3,0]}},
   {t:13.2,pos:[6,96,68],tgt:[8,0,-1],to:{pos:[16,80,56],tgt:[16,0,2]},rise:[36.16,36.2]}]},
 {n:'17א',title:'התפילה במצפה',
  text:'ירושלים הייתה סגורה, ולכן התאספו במצפה, מקום שמואל הנביא. צמו והתפללו מול המקדש. יהודה הכריז, כדין התורה, שמי שחושש ישוב לביתו. נשארו שבעת אלפים בוטחים בה\'.',
  src:'ימי החנוכה, עמ\' 35; דברים כ',codes:['ב35','י29'],
  card:['מצפה: ליד שכונת רמות של היום (עמ\' 35); המרחק כאן מקוצר','שם שפט שמואל הנביא, ולפי המסורת שם קברו','ההכרזה לפי דברים כ; נשארו 7,000. יוסף בן מתתיהו: 3,000','צורת הבית והעיר בימים ההם אינה ידועה לנו: משוער'],
  tag:'🙏 תפילה במצפה',dur:22,era:'T5',hour:8,scene:'c-mitzpa',
  hop:{from:[52,31,'פרס'],to:[35.182,31.832,'ארץ ישראל']},
  cam:[hi({t:0,pos:[4,30,32],tgt:[3,0,4],to:{pos:[4,19,22],tgt:[4,0,5]},dive:[35.182,31.832]}),
   {t:4.8,pos:[390,190,850],tgt:[15,35,190],to:{pos:[285,150,720]}},
   {t:7.6,pos:[-34,142,-692],tgt:[-70,72,-420],to:{pos:[-44,128,-662]}},
   {t:10.6,pos:[-50,103,-573],tgt:[-62,86,-500],to:{pos:[-52,101,-564]}},
   {t:12.6,pos:[-52,101,-553],tgt:[-61,93.5,-531],to:{pos:[-54,99,-547]}},
   {t:16.2,pos:[-6,150,-690],tgt:[-64,96,-585],to:{pos:[6,158,-706]}},
   {t:19,pos:[-42,142,-678],tgt:[-70,72,-400],to:{pos:[-30,172,-736],tgt:[-74,66,-360]}}]},
 {n:'17',title:'אמאוס',
  text:'הצבא הגדול חנה בבקעת אמאוס, וסוחרים כבר הכינו שלשלאות. גורגיאש יצא להפתיע את המתפללים. בינתיים ירד יהודה אל המחנה. כשחזר גורגיאש וראה את העשן, ברח.',
  src:'ימי החנוכה, עמ\' 35–36; קדמוניות יב',codes:['ב35','ב36','י27','י28','י46'],
  card:['צבא ליזיאש: 40,000 רגלים ו־7,000 פרשים (עמ\' 35)','גורגיאש יצא עם 2,000 לוחמים ו־1,000 פרשים (עמ\' 36)','לוחמי יהודה: 7,000 (עמ\' 35)','יוסף בן מתתיהו: הפשיטה בלילה, ומספריו אחרים'],
  tag:'🔥 מחנה אמאוס',dur:22,era:'T5',hour:17,scene:'c-emmaus',
  cam:[{t:0,pos:[58,56,92],tgt:[-6,0,-30],to:{pos:[36,34,64],tgt:[2,0,-14]}},
   {t:3.8,pos:[54,14,40],tgt:[34,2,16],to:{pos:[46,10,34]}},
   {t:7.4,pos:[74,22,84],tgt:[30,3,45],to:{pos:[98,26,84],tgt:[52,3,43]}},
   {t:11,pos:[-2,27,29],tgt:[-2,0,3],to:{pos:[-3,22,24]},dive:[34.99,31.84],rise:[34.99,31.84]},
   {t:14.4,pos:[36,36,96],tgt:[-20,3,8],to:{pos:[27,30,74],tgt:[-16,6,-4]}},
   {t:18.3,pos:[124,28,78],tgt:[50,10,24],to:{pos:[132,32,82]}}]},
 {n:'18',title:'בית צור',
  text:'ליזיאש בא בעצמו עם שישים אלף לוחמים. ישראל צמו ובטחו בה\' לבדו. המדרש מספר שהחצים שבו אל היורים. האויב נס, והדרך לירושלים נפתחה.',
  src:'ימי החנוכה, עמ\' 36–37 (בשם מעם לועז); קדמוניות יב',codes:['ב36','ב37','י30','י31','י49'],
  card:['ליזיאש: 60,000 לוחמים, מדרום (עמ\' 36)','יוסף בן מתתיהו: גם 5,000 פרשים; לישראל 10,000','נס החצים: ממעם לועז (עמ\' 36–37)','מראה בית צור וירושלים של אז: משוער; המרחק בדרך מקוצר'],
  tag:'🏹 קרב בית צור',dur:22,era:'T5',hour:15,scene:'c-bethzur',
  cam:[hi({t:0,pos:[-5,40,56],tgt:[-6,0,17],to:{pos:[-4,30,44],tgt:[-3,0,16]},dive:[35.1,31.59],rise:[34.99,31.84]}),
   hi({t:4.4,pos:[72,46,72],tgt:[-12,0,-24],to:{pos:[48,30,54],tgt:[-4,2,-14]}}),
   hi({t:8.8,pos:[18,13,38],tgt:[-1,3,8],to:{pos:[13,10,30]}}),
   hi({t:11.8,pos:[48,17,12],tgt:[0,10,-6],to:{pos:[54,20,18]}}),
   hi({t:15.2,pos:[40,30,30],tgt:[-4,2,-34],to:{pos:[46,38,38],tgt:[-4,2,-52]}}),
   {t:17.4,pos:[-300,-238,2420],tgt:[-262,-243,2000],to:{pos:[-286,-240,2340]}},
   {t:19.8,pos:[-212,-265,2024],tgt:[-203,-272,1920],to:{pos:[-208,-266,2010]}}]}
]});
}
