/* ===== סיורי חנוכה – סיור ו: "מסירות נפש" (14 תחנות: חנה ושבעת בניה, אם ובנה, מעשה יהודית, הדלקה בסכנה).
   הקריינות מ-docs/chanukah/stories-f.md בלי שינוי (טיוטה: ממתינה לאישור משה ורב). כל תחנה היא סצנה (מפתח f-):
   תחנות 5–11 (מעשה יהודית) על הדגם האמיתי של ירושלים (temple+ground, אטלס JER), והשאר סצנות נפרדות.
   כללי תצוגה: אין אלימות, אין דם, אין גופות, אין חרב מורמת, ואין דמויות נשים כלל (גם לא מרחוק): רואים את מה שסביבן.
   בסיפורי הדורות המאוחרים: אין סמלים, אין נשק ואין אלימות; רק ההדלקה בהסתר.
   כל התנועה היא פונקציה של t בלבד. מראה המקומות משוער; לא נבדק חזותית. ===== */
{
const PI=Math.PI,EAST=PI/2,WEST=-PI/2,NORTH=PI,SOUTH=0;
const cl=v=>v<0?0:v>1?1:v;
const sm=(t,a,b)=>{const k=cl((t-a)/Math.max(.001,b-a));return k*k*(3-2*k)};
const lin=c=>new T.Color(c).convertSRGBToLinear();

/* ---------- עזרים ---------- */
const win=(K,o,from,to=1e9)=>{K.anim(t=>{o.visible=t>=from&&t<to});return o};
/* מסלול בנקודות זמן: [t, x, z, כיוון?, y?] ; בלי y בסצנה על הדגם – הולכים על פני הקרקע */
const track=(o,keys)=>{const k=keys.map(a=>({t:a[0],x:a[1],z:a[2],f:a[3],y:a[4]==null?o.y:a[4]})),D=[0],Y=[];let last=o.face||0;
 for(let i=0;i<k.length;i++){if(i){const dx=k[i].x-k[i-1].x,dz=k[i].z-k[i-1].z,l=Math.hypot(dx,dz);D.push(D[i-1]+l);if(l>.01)last=Math.atan2(dx,dz)}if(k[i].f!=null)last=k[i].f;Y.push(last)}
 o.x=k[0].x;o.z=k[0].z;
 o._r=t=>{let i=1;while(i<k.length&&t>k[i].t)i++;
  if(t<=k[0].t){o.y=k[0].y;return{x:k[0].x,z:k[0].z,yaw:Y[0],moving:false,d:0}}
  if(i>=k.length){const e=k[k.length-1];o.y=e.y;return{x:e.x,z:e.z,yaw:Y[k.length-1],moving:false,d:D[k.length-1]}}
  const a=k[i-1],b=k[i],u=(t-a.t)/Math.max(.001,b.t-a.t),dx=b.x-a.x,dz=b.z-a.z,mv=Math.hypot(dx,dz)>.01;o.y=a.y==null||b.y==null?null:a.y+(b.y-a.y)*u;
  return{x:a.x+dx*u,z:a.z+dz*u,yaw:mv?Math.atan2(dx,dz):Y[i-1],moving:mv,d:D[i-1]+(D[i]-D[i-1])*u}};
 o._po={start:-1};return o};
const lab=(K,g,text,x,y,z,h,from,to)=>{const s=K.label(g,text,x,y,z,h);if(from!=null||to!=null)win(K,s,from||0,to==null?1e9:to);return s};
const name=(K,P,text,from,to,h=.75,y=4.2)=>lab(K,P.g,text,0,y,0,h,from,to);
const man=(K,g,type,x,z,face,o)=>K.person(g,Object.assign({type,x,z,face:face||0},o||{}));
const mesh=(g,geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};
/* הרבה תיבות בקריאת ציור אחת; list = [x, y(מרכז), z, sx, sy, sz, ry, rz] */
const inst=(K,g,col,list)=>{const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),K.mat(col),list.length),o=new T.Object3D();
 list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.set(0,a[6]||0,a[7]||0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;(g||K.root).add(im);return im};
/* הילה רכה (אור) */
const glow=(K,g,x,y,z,s,rgb='255,224,150',op=1)=>{const TX=K.glowTex||(K.glowTex={}),tex=TX[rgb]||(TX[rgb]=K.canvasTex(64,64,c=>{const r=c.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba('+rgb+',1)');r.addColorStop(.35,'rgba('+rgb+',.55)');r.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=r;c.fillRect(0,0,64,64)}));
 const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false,opacity:op}));sp.position.set(x,y,z);sp.scale.set(s,s,1);(g||K.root).add(sp);return sp};
/* עמוד אור עולה */
const beam=(K,g,x,z,from,h=20,r=1.1)=>{const m=new T.MeshBasicMaterial({color:lin('#ffe6a8'),transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false});
 const b=mesh(g||K.root,new T.CylinderGeometry(r*.6,r,1,16,1,true),m,x,0,z),s=glow(K,g,x,h,z,3.4,'255,240,200');
 K.anim(t=>{const k=sm(t,from,from+1.8);b.visible=k>0;b.scale.y=Math.max(.01,k*h);b.position.y=k*h/2;m.opacity=.3*k*(1-.45*sm(t,from+2.2,from+4));
  s.visible=k>.5;s.position.y=k*h;s.scale.setScalar(3.4*(1+.1*Math.sin(t*3+x)))});return b};
/* להבה קטנה של נר */
const flame=(K,g,x,y,z,s=.2,from=0,to=1e9)=>{const G=K.group(g);G.position.set(x,y,z);
 const a=mesh(G,new T.ConeGeometry(1,1,8),K.basic('#ff9020'),0,s*1.1,0),b=mesh(G,new T.ConeGeometry(1,1,8),K.basic('#fff0a0'),0,s*.8,0);
 const h=glow(K,G,0,s,0,s*9,'255,170,70',.75);
 K.anim(t=>{G.visible=t>=from&&t<to;const k=1+.18*Math.sin(t*11+x*7)+.1*Math.sin(t*17+z);a.scale.set(s*.5,s*2.2*k,s*.5);b.scale.set(s*.28,s*1.4*k,s*.28);h.scale.setScalar(s*9*(1+.07*Math.sin(t*8+x)))});return G};
/* נר חרס */
const oilLamp=(K,g,x,y,z,from=0,to=1e9)=>{K.ball(g,'#b8764a',x,y+.14,z,.22,.14,.26);return flame(K,g,x,y+.3,z+.12,.14,from,to)};
/* שער עץ דו־כנפי שנפתח; z = מישור השער */
const gate=(K,g,x,z,from,to=1e9,w=6,h=7,dir=-1)=>{[-1,1].forEach(s=>{const p=K.group(g);p.position.set(x+s*w/2,0,z);K.box(p,'#6a4426',-s*w/4,0,0,w/2,h,.45);
  K.box(p,'#4a3018',-s*w/4,h*.3,0,w/2+.04,.35,.55);K.box(p,'#4a3018',-s*w/4,h*.7,0,w/2+.04,.35,.55);
  K.anim(t=>{p.rotation.y=-s*dir*1.5*(sm(t,from,from+2)-sm(t,to,to+2))})})};
/* בקר פשוט (אין בערכה) */
const cow=(K,g,x,z,face,col='#8a6038')=>{const G=K.group(g);G.position.set(x,0,z);G.rotation.y=face||0;K.box(G,col,0,1.1,0,1.2,1.2,2.4);K.box(G,col,0,1.7,1.5,.8,.8,.9);
 [-.3,.3].forEach(a=>K.cone(G,'#e8dcc0',a,2.5,1.5,.09,.45));[[-.4,-.9],[.4,-.9],[-.4,.9],[.4,.9]].forEach(a=>K.box(G,'#4a3420',a[0],0,a[1],.26,1.15,.26));return G};
/* לסיפורי הדורות המאוחרים: נשארים עם הדמות הפשוטה (הדמויות הריאליסטיות של han_figs לבושות כבימי קדם), ומוסיפים כובע כהה */
const plain=P=>{const S=P.fig;if(S){P.g.remove(S.mesh);S.prim.forEach(m=>{m.visible=true});S.prim.length=0;S.hands.length=0}return P};
const cap=(K,P,col='#33302c')=>{plain(P);const b=P.g.children[0];K.ball(b,col,0,3.02,-.02,.33,.25,.33);K.box(b,col,0,2.9,.24,.42,.07,.24);return P};
/* צידה: נאד חלב, כד יין, כדית שמן, שק קמח, לחם וגבינה */
const milkSkin=(K,g,x,z,s=1)=>{K.ball(g,'#d9c4a0',x,.55*s,z,.8*s,.55*s,.55*s);K.cyl(g,'#b89a70',x+.75*s,.7*s,z,.16*s,.4*s);K.ball(g,'#f7f4ea',x+.75*s,1.14*s,z,.14*s,.08*s,.14*s)};
const bread=(K,g,x,y,z)=>{K.ball(g,'#b7813f',x,y+.16,z,.55,.18,.42);K.ball(g,'#d9a860',x,y+.24,z,.38,.12,.28)};
const cheese=(K,g,x,y,z,r=.45)=>{K.cyl(g,'#f1e2a8',x,y,z,r,.32,14);K.cyl(g,'#fbf4d4',x,y+.32,z,r*.86,.04,14)};
const snowfall=(K,g,x0,x1,y0,y1,z0,z1,n=90)=>{const R=K.rng(404),L=[];for(let i=0;i<n;i++)L.push([x0+R()*(x1-x0),R(),z0+R()*(z1-z0),.5+R()*.6,R()*6]);
 const im=new T.InstancedMesh(new T.BoxGeometry(.12,.12,.04),K.basic('#eef4ff'),n),o=new T.Object3D();im.frustumCulled=false;g.add(im);
 const set=t=>{L.forEach((a,i)=>{const k=(a[1]+t*.09*a[3])%1;o.position.set(a[0]+Math.sin(t+a[4])*.18,y1-(y1-y0)*k,a[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true};set(0);K.anim(set)};
/* גוש עומק כמו בערכה (כדי שפנייה לנסיגה לא תקפיץ) */
const depth=(n,wide)=>{const b=Math.ceil(n/100),c=Math.max(1,Math.min(b,Math.round(wide/12)));return Math.ceil(b/c)*4.2+1.4};

/* =====================================================================
   1 · חנה ושבעת בניה לפני המלך (ארמון)
   ===================================================================== */
HAN.scene('f-court',K=>{
 K.sky({kind:'room',r:300});K.box(null,'#6a5a44',0,-1.4,0,420,1,420);
 K.hall(null,{w:56,d:44,h:18,col:'#d9cbb0',floor:'#a8906c'});
 const tiles=[];for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++)if((i+j)&1)tiles.push([i*4,.02,j*4,3.9,.04,3.9]);inst(K,null,'#8f7656',tiles);
 K.box(null,'#7a2430',0,.04,0,7,.05,30);K.box(null,'#d9a62e',-3.7,.04,0,.35,.07,30);K.box(null,'#d9a62e',3.7,.04,0,.35,.07,30);
 [-14,-4,6,16].forEach(z=>[-20,20].forEach(x=>K.column(null,x,z,14)));
 [-14,14].forEach(x=>{K.box(null,'#6a1f48',x,5,-21.2,4.4,10,.2);K.box(null,'#d9a62e',x,15,-21.1,5,.4,.3)});
 /* בימה וכסא המלך */
 K.box(null,'#b8a47e',0,0,-17,14,1.2,6);K.box(null,'#a8946e',0,0,-13.4,14,.6,1.2);
 K.prop(null,'chair',0,1.2,-18.2,1.9);
 const king=man(K,null,'king',0,-17,SOUTH,{y:1.2});king.act('sit').act('point',7.8,10.4).act('talk',10.4,13);
 name(K,king,'המלך אנטיוכוס',.8,8,1,5);
 man(K,null,'official',-5.4,-16,SOUTH+.3,{y:1.2});man(K,null,'official',5.4,-16,SOUTH-.3,{y:1.2}).act('talk',3,6);
 const pol=man(K,null,'official',-6.6,-7,EAST-.5,{hold:'scroll',col:'#3a6a6a'});pol.act('talk',8.5,12);name(K,pol,'פוליפוס',2,9);
 [-12,-4,4,12].forEach(z=>[-13,13].forEach(x=>man(K,null,'greek',x,z,x<0?EAST:WEST,{hold:'spear'})));
 [-1,1].forEach(s=>{K.torch(null,s*18.6,0,-9);K.torch(null,s*18.6,0,1);man(K,null,'greek',s*10.5,24,NORTH,{hold:'spear'}).path([[s*10.5,8]],{speed:3.4,face:s<0?EAST:WEST})});
 /* שבעת האחים: נכנסים, ואז הגדול ניגש */
 const types=['man','man','man','man','boy','boy','boy'],cols=['#d8d4c4','#cfd6dc','#e2dac2','#f0ece0','#d8d4c4','#cfd6dc','#e8e2d0'],xs=[-6,-3,3,0,-9,6,9],sc=[1,.97,.95,1,.84,.78,.62];
 xs.forEach((x,i)=>{const P=man(K,null,types[i],x,22,NORTH,{col:cols[i]});P.g.scale.setScalar(sc[i]);
  if(i==3){track(P,[[0,0,23,NORTH],[5,0,5,NORTH],[6.8,0,5],[8.8,0,-4,NORTH]]);P.act('talk',12,19);name(K,P,'הבן הגדול',8.8)}
  else track(P,[[0,x,21+Math.abs(x)*.15,NORTH],[5+i*.12,x,5,NORTH]])});
 lab(K,null,'שבעת האחים',0,6.6,5,1.3,2.6,7);
 const g1=glow(K,null,0,6,-4.4,4.5,'255,225,150',0);K.anim(t=>{g1.material.opacity=.55*sm(t,12.2,14)});
 lab(K,null,'תורתנו תורת אמת',0,7.2,-4,1.2,13.4);
 K.birds(3,12,15);
});

/* =====================================================================
   2 · ששת האחים (חצר בין ערביים)
   ===================================================================== */
HAN.scene('f-brothers',K=>{
 K.sky({kind:'dusk'});K.ground('#a58f6a',420,{patch:'#98835f'});K.hills({r:170,h:34,col:'#6f6258',seed:602});
 const tiles=[];for(let i=-7;i<=7;i++)for(let j=-3;j<=3;j++)if((i+j)&1)tiles.push([i*3.4,.03,j*3.4,3.3,.05,3.3]);inst(K,null,'#bda884',tiles);
 for(let x=-21;x<=21;x+=6)K.column(null,x,-12,10,'#e0d4b8');K.box(null,'#cbbd9c',0,10.4,-12,45,1.2,2);
 K.box(null,'#b39e76',0,0,-18,52,6,1.4);[-24,24].forEach(x=>{K.box(null,'#b39e76',x,0,-6,1.4,6,24);K.tree(null,'cypress',x*.88,-15,1.5)});
 K.town(null,{x:0,z:-42,r:22,n:10,seed:603});
 /* המלך בצד */
 K.box(null,'#b8a47e',-17,0,2,6,1,7);K.prop(null,'chair',-18,1,2,1.6).rotation.y=EAST;
 man(K,null,'king',-17,2,EAST,{y:1}).act('sit').act('talk',3,5).act('talk',8,10);
 man(K,null,'official',-15.5,6,EAST+.4).act('talk',1,3);man(K,null,'official',-15.5,-3,EAST-.4);
 [-14,-7,7,14,20].forEach(x=>man(K,null,'greek',x,-9.5,SOUTH,{hold:'spear'}));
 /* האחים בשורה; כל אחד צועד צעד, אומר את דברו, ואור עולה לצדו. הוא נשאר עומד */
 const types=['man','man','man','man','boy','boy','boy'],cols=['#f0ece0','#d8d4c4','#cfd6dc','#e2dac2','#d8d4c4','#cfd6dc','#e8e2d0'],sc=[1,.97,.95,.92,.84,.78,.62];
 types.forEach((ty,i)=>{const x=-9+i*3.2,P=man(K,null,ty,x,0,SOUTH,{col:cols[i]});P.g.scale.setScalar(sc[i]);
  if(i<6){const a=1.2+i*2.4;track(P,[[0,x,0,SOUTH],[a,x,0],[a+.8,x,1.8,SOUTH]]);P.act('talk',a+.8,a+2.4);beam(K,null,x,.5,a+1.1,15+(i%2)*2.4,1)}
  else name(K,P,'הצעיר',15,1e9,1,5)});
 lab(K,null,'"אל האור הגדול"',-5.8,7.4,2.2,1.1,4.6,7.4);
 lab(K,null,'"מאהבה"',3.8,7.4,2.2,1.1,11.8,14.4);
 lab(K,null,'על קידוש ה\'',-1,10.4,1,2,16.4);
 K.birds(7,30,20);
 [-20,20].forEach(x=>K.torch(null,x,0,7));
});

/* =====================================================================
   3 · הבן השביעי (מרפסת מול שמים, ארץ וים)
   ===================================================================== */
HAN.scene('f-seventh',K=>{
 K.sky({kind:'dawn',r:600});K.ground('#8f9460',900,{patch:'#7d8750'});K.hills({r:200,h:40,col:'#7d7c5c',seed:611});
 /* המרפסת והמעקה */
 K.box(null,'#c8b690',0,-.9,5,36,1,22);const tiles=[];for(let i=-5;i<=5;i++)for(let j=0;j<6;j++)if((i+j)&1)tiles.push([i*3.2,.12,-4+j*3.4,3.1,.04,3.3]);inst(K,null,'#b6a27c',tiles);
 const posts=[];for(let x=-17;x<=17;x+=1.4)posts.push([x,.65,-6,.4,1.1,.4]);inst(K,null,'#d8ccac',posts);K.box(null,'#e6dcc0',0,1.2,-6,35,.25,.7);
 [-17,17].forEach(x=>{K.column(null,x,-6,12);K.column(null,x,6,12)});
 /* הנוף: ים, עצים, צאן, אש, ציפורים */
 K.water(null,48,-78,80,70,.14);K.ship(null,{x:30,z:-70,face:WEST}).path([[56,-66]],{speed:2});
 [[-22,-24],[-30,-34],[-14,-40],[-40,-50],[6,-48],[-6,-62]].forEach(p=>K.tree(null,'olive',p[0],p[1],1.5));[[16,-34],[20,-38],[2,-56]].forEach(p=>K.tree(null,'palm',p[0],p[1],1.3));
 for(let i=0;i<9;i++)K.sheep(null,-16+(i%5)*2.6-(i>4?1:0),-20-(i>4?3:0),1.1);
 K.fire(null,-30,0,-26,2);K.smoke(null,-30,3,-26,{h:12,s:.8,n:7});K.grass(null,260,-45,12,-50,-9);K.rocks(null,12,24,-24,12,1.2);
 K.birds(12,34,17);K.flag(null,15,0,-4,'#6a2068',7);
 /* המלך, הזהב וההבטחה */
 const king=man(K,null,'king',-9.5,4,EAST);king.act('talk',1,4).act('point',4,6.8).act('talk',15.5,16.6);
 man(K,null,'official',-11,7,EAST+.3);man(K,null,'greek',-14,1,EAST,{hold:'spear'});man(K,null,'greek',-14,8,EAST,{hold:'spear'});
 K.prop(null,'table',-5.4,0,6,1.1);K.prop(null,'gold',-6.2,1.78,6,1.4);K.prop(null,'crown',-4.6,1.78,6,1.1);
 lab(K,null,'"תהיה משנה למלך"',-6,6.4,5,1,2.4,7);
 /* הנער: מול המלך, אל המעקה, ובחזרה */
 const boy=man(K,null,'boy',0,3,WEST,{col:'#e8e2d0'});
 track(boy,[[0,0,3,WEST],[6.4,0,3],[8.6,2,-4.2,NORTH],[14.4,2,-4.2,NORTH],[16,0,2,WEST]]);boy.act('point',9.2,11.6).act('talk',16,18.4).act('raise',18.6,24);
 name(K,boy,'בן שבע',.8,6.4,.9,5);
 lab(K,null,'שמים',-6,13,-34,3,9);lab(K,null,'ארץ',-20,6.5,-30,2.8,10.2,18.5);lab(K,null,'ים',24,6,-50,3.2,11.4,18.5);
 /* ששה אורות, אחד שביעי עולה, ועוד אור אחד מתחבר אליהם */
 for(let i=0;i<6;i++){const s=glow(K,null,-10+i*3.4+(i>2?3.4:0),17+Math.sin(i*1.4)*1.2,-18,3.2,'255,248,214');
  K.anim(t=>{s.visible=t>17.8;s.material.opacity=sm(t,17.8,19);s.scale.setScalar(3.2*(1+.12*Math.sin(t*2.6+i)))})}
 const rise=(from,to,a,b,size)=>{const s=glow(K,null,a[0],a[1],a[2],size,'255,238,180');K.anim(t=>{const k=sm(t,from,to);s.visible=t>=from;s.position.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);s.scale.setScalar(size*(1+.1*Math.sin(t*3)))})};
 rise(18.4,21,[0,3,2],[.2,17,-18],3.4);rise(20.6,23,[-3,3,3],[.2,21,-18],5.2);
});

/* =====================================================================
   4 · אם שמלה את בנה (בית בעיר בשחר)
   ===================================================================== */
HAN.scene('f-bris',K=>{
 K.sky({kind:'dawn'});K.ground('#a8946a',420,{patch:'#988560'});K.hills({r:170,h:34,col:'#76705c',seed:621});
 K.town(null,{x:0,z:-34,r:40,n:22,seed:622,keep:[0,-6,17]});K.town(null,{x:-32,z:6,r:14,n:5,seed:623});
 /* הבית */
 K.box(null,'#dccdaa',-4.9,0,-9,6.4,8,6);K.box(null,'#dccdaa',4.9,0,-9,6.4,8,6);K.box(null,'#dccdaa',0,5.6,-9,3.4,2.4,6);K.box(null,'#b7a37e',0,8,-9,16.8,.6,6.6);
 K.box(null,K.basic('#ffd08a'),0,0,-11.4,3.4,5.6,.2);K.box(null,'#8a6a44',0,0,-8,3.4,.12,4);
 [-1.8,1.8].forEach(x=>K.box(null,'#6a4426',x,0,-5.9,.35,5.7,.35));K.box(null,'#6a4426',0,5.6,-5.9,4,.4,.35);
 [-5,5].forEach(x=>{K.box(null,K.basic('#ffc870'),x,3.4,-5.95,1.8,1.9,.1);K.box(null,'#6a4426',x,3.2,-5.8,2.2,.22,.3);K.box(null,'#6a4426',x,4.3,-5.86,.12,1.9,.1);oilLamp(K,null,x,3.42,-5.65)});
 /* שמחת היום: תופים, שולחן ערוך, קישוטים */
 const drum=(x,z,s)=>{K.cyl(null,'#8a5a2a',x,0,z,s,s*.9,16);K.cyl(null,'#efe2c0',x,s*.9,z,s*1.03,.14,16)};drum(-4.4,-3.6,.8);drum(-6,-3,.65);drum(-5.2,-2,.5);
 K.box(null,'#f4efe2',5.4,1.5,-2.4,4.4,.25,2.4);[[-1.9,-.9],[1.9,-.9],[-1.9,.9],[1.9,.9]].forEach(a=>K.box(null,'#6a4426',5.4+a[0],0,-2.4+a[1],.22,1.5,.22));
 K.prop(null,'jug',4.2,1.75,-2.6,.9);bread(K,null,5.6,1.75,-2.4);bread(K,null,6.8,1.75,-2.1);oilLamp(K,null,5.2,1.75,-1.7);
 const flags=[];for(let i=0;i<13;i++)flags.push(K.box(null,['#c8503c','#e8c068','#4a7a9a'][i%3],-6+i,6.7-Math.sin(i/12*PI)*.8,-5.6,.5,.7,.06));
 K.anim(t=>flags.forEach((m,i)=>m.rotation.z=Math.sin(t*3+i)*.25));
 K.tree(null,'olive',-10,-5,1.3);K.tree(null,'cypress',10.5,-7,1.4);K.prop(null,'jug',2.7,0,-5,1.2);K.smoke(null,5,8.6,-10,{h:9,s:.5,n:7});
 man(K,null,'man',-20,5.5,EAST,{hold:'jug'}).path([[22,5.5]],{speed:3.4}).show(0,10);
 man(K,null,'elder',18,8,WEST,{hold:'staff'}).path([[-8,8]],{speed:2.2}).show(0,10);
 man(K,null,'boy',-26,3,EAST).path([[16,3]],{speed:4.6,start:1}).show(0,10);
 /* היוונים קרבים: טור בדרך המזרחית */
 K.flat(null,'#c2ad80',38,.03,14,60,6);
 K.army(null,{n:200,style:'greek',x:64,z:14,face:WEST,wide:12,front:6}).march([[28,14]],{speed:5,start:6.5});
 lab(K,null,'היוונים קרבים',36,9,14,2,10,14.4);
 /* סוף: פתח מואר וריק, ושתי יונים עולות */
 const dove=(sx,from)=>{const G=K.group();const w=[-1,1].map(s=>{const p=K.group(G);K.box(p,'#fbfaf4',s*.42,0,0,.8,.07,.38);return p});K.ball(G,'#fbfaf4',0,0,0,.22,.2,.46);K.ball(G,'#fbfaf4',0,.16,.4,.14,.14,.16);
  K.anim(t=>{const k=cl((t-from)/6);G.visible=t>=from;G.position.set(sx+sx*k*2.2+Math.sin(t*1.3+sx)*.2,3+k*13,-5+k*-4);G.rotation.y=PI+sx*.2;const f=Math.sin(t*9+sx)*.6;w[0].rotation.z=f;w[1].rotation.z=-f})};
 dove(-.8,14.8);dove(.8,15.4);
 const halo=glow(K,null,0,2.8,-7,7,'255,214,140',0);K.anim(t=>{halo.material.opacity=.7*sm(t,14,16)});
 lab(K,null,'"כל זאת באתנו ולא שכחנוך"',0,9.8,-5.4,1.05,15.4);
 K.birds(6,36,22);
});

/* =====================================================================
   תחנות 5–11 (מעשה יהודית): על הדגם האמיתי של ירושלים. העיר: עיר דוד וחומתה (בתקופה זו רק לה יש חומה בדגם),
   המקדש והר הבית. המחנה: מחוץ לעיר, על המדרון שממערב (מקומו, מקום השער, הדרך והבתים: משוערים).
   החקרא (בנתה אותה מלכות יוון) מוסתרת בתחנות אלה: היא אינה חלק מן הסיפור.
   ===================================================================== */
const Z0=-57.5;
/* שער העיר: קטע אחד בחומה המערבית של עיר דוד (בלי מגדל) נפתח, ובו דלתות. z המקומי של השער פונה החוצה (מערבה) */
const GX=-166.9,GZ=868.97,GRY=Math.atan2(-.995,-.0995);
const gp=(u,w)=>[GX-.0995*u-.995*w,GZ+.995*u-.0995*w];   /* u = לאורך החומה (דרומה), w = החוצה מן העיר (שלילי = בתוך העיר) */
const cityGate=(K,open,close=1e9)=>{const G=K.group();G.position.set(GX,JER.floor(GX,GZ),GZ);G.rotation.y=GRY;
 gate(K,G,0,0,open,close,13.4,16,1);K.box(G,'#c2ae86',0,16,0,15,3.4,8.2);[-1,1].forEach(s=>K.box(G,'#b39e76',s*7.2,-3,0,1.4,22.4,8.8));return G};
/* ראש החומה (קופסאות החומה בדגם: מרכז כל קטע, גובה terrH+20) */
const onWall=(a,b,z)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/14),k=Math.max(0,Math.min(n-1,Math.floor((z-a[1])/(b[1]-a[1])*n))),u=(k+.5)/n,x=a[0]+(b[0]-a[0])*u,Z=a[1]+(b[1]-a[1])*u;return[x,terrH(x,Z)+20,Z]};
const westTop=z=>onWall([-140,600],[-180,1000],z),eastTop=z=>onWall([250,400],[250,800],z);
/* הדרך מן השער אל המחנה, ואוהל המפקד */
const ROAD=[[-150,869],[-172,868.5],[-215,864],[-300,842],[-380,815],[-440,793],[-495,765]],HQ=[-540,744];
const along=step=>{const out=[];for(let i=0;i+1<ROAD.length;i++){const a=ROAD[i],b=ROAD[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let k=0;k<n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return out};
const camp=(K,o={})=>{const C=K.camp(null,{x:-552,z:748,r:105,tents:o.tents==null?24:o.tents,fires:o.fires==null?4:o.fires,flags:3,men:0,style:'greek',seed:o.seed||71,keep:[-535,762,52]});
 const hq=K.tent(null,HQ[0],HQ[1],3.2,'#8a3a4a');hq.rotation.y=EAST;[-11,11].forEach(d=>K.flag(null,HQ[0]+4,null,HQ[1]+d,'#6a2068',13));return C};
/* שינויים זמניים בדגם (משוחזרים אוטומטית): בלי החקרא; ובתחנות שיש בהן שער – פתח בחומה ובתים מפונים מאחוריו */
const city=(c,withGate)=>{JER.hide(c,'akra');if(withGate){JER.openWall(c,GX,GZ,16,'codWall');JER.clearPath(c,[[-150,869],[-100,872]],34)}};
const JERU={temple:true,ground:true};

/* =====================================================================
   5 · אליפורנוס עולה על ירושלים
   ===================================================================== */
HAN.scene('f-siege',K=>{
 cityGate(K,13.2,17.8);camp(K,{tents:22});
 /* הצבא מגיע מן המערב ונעצר מאחורי המחנה */
 K.army(null,{n:170000,style:'greek',x:-900,z:560,face:EAST,wide:360,front:18}).march([[-668,585]],{speed:36});
 const horse=K.horse(null,{x:-640,z:766,face:EAST,rider:'king',col:'#3a2a22'}).path([[-506,762]],{speed:28});
 lab(K,horse.g,'אליפורנוס',0,7.4,0,1.3,1.5,15.6);
 [-9,9].forEach(d=>K.horse(null,{x:-655,z:766+d,face:EAST,rider:'official'}).path([[-517,766+d]],{speed:27}));
 [-14,-6,6,14].forEach((d,i)=>man(K,null,'greek',-600,766+d,EAST,{hold:i%2?'spear':'shield'}).path([[-512,766+d]],{speed:17}));
 /* המלך שמזהיר: מדבר במחנה, ונשלח עם שני שומרים אל שער העיר */
 const v=man(K,null,'king',-492,761,WEST,{col:'#2f5a78'});
 track(v,[[0,-492,761,WEST],[11.5,-492,761,WEST],[11.6,-234,861,EAST],[15,-178,868.6,EAST],[16.8,-146,869,EAST]]);v.act('talk',6.6,9.4).act('point',9.4,11.5);
 name(K,v,'מלך אחד מזהיר',6.4,11.6,.9,5.2);
 [-3,3].forEach(d=>{const G=man(K,null,'greek',-496,761+d,WEST,{hold:'spear'});track(G,[[0,-496,761+d,WEST],[11.5,-496,761+d,EAST],[11.6,-240,860+d,EAST],[14.4,-198,866+d,EAST],[15.4,-198,866+d,WEST],[19,-262,853+d,WEST]])});
 /* אנשי העיר על החומה, ואנשים בפנים אל מול השער */
 [786,800,855,883,897,924,938,952].forEach((z,i)=>{const q=westTop(z);man(K,null,i%2?'soldier':'man',q[0],q[2],WEST,{y:q[1],hold:i%2?'spear':null}).act('point',4+i*.35,9+i*.3)});
 [[-152,864],[-150,874],[-136,872]].forEach((p,i)=>{const P=man(K,null,i?'man':'elder',p[0],p[1],WEST);P.act('talk',2,8).act('wave',15.2,18)});
 lab(K,null,'ירושלים',-60,-40,640,16,.6,6.4);lab(K,null,'מחנה האויב',-610,44,690,11,2,6.4);
 /* במקדש: מתפללים בעזרת נשים אל מול שער ניקנור, וכהנים על המעלות */
 const R=K.rng(636);for(let i=0;i<24;i++){const x=58+(i%6)*7+(R()-.5)*3,z=-78+Math.floor(i/6)*13+(R()-.5)*4,P=man(K,null,i%4?'man':'elder',x+16,z,WEST);
  track(P,[[0,x+16,z,WEST],[14.8+R(),x+16,z],[18+R()*.8,x,z,WEST]]);if(i%3==2)P.act('bow',18.9,30);else P.act('raise',18.6+R()*.8,30)}
 [[24,-64],[24,-51],[28,-57.5]].forEach((p,i)=>man(K,null,'kohen',p[0],p[1],i==2?WEST:EAST).act('raise',16.4+i*.4,30));
 lab(K,null,'בית המקדש',-66,132,Z0,6,16);
 K.birds(8,70,-20,-200,800);
 return c=>city(c,true)},JERU);

/* =====================================================================
   6 · הבורות מתרוקנים
   ===================================================================== */
HAN.scene('f-water',K=>{
 camp(K,{tents:16,fires:3,seed:72});
 /* שרי הצבא מייעצים: לא להילחם, לחסום את המים */
 const boss=man(K,null,'king',-505,762,EAST,{col:'#5a2068'});boss.act('talk',1.8,3);name(K,boss,'אליפורנוס',0,3,.9,5.2);
 [[-499,757],[-497,763],[-500,769]].forEach((p,i)=>man(K,null,'official',p[0],p[1],Math.atan2(-505-p[0],762-p[1])).act(i==1?'point':'talk',.3+i*.3,3));
 [[-510,752],[-511,772]].forEach(p=>man(K,null,'greek',p[0],p[1],EAST,{hold:'spear'}));
 lab(K,null,'"לחסום את המים"',-501,-12,763,1.4,.6,2.9);
 /* מעיין הגיחון, מחוץ לחומה המזרחית: חיילים יורדים בנחל ותופסים אותו */
 [[352,650],[355,661],[354,673],[345,680],[336,682],[362,645],[364,668],[360,682]].forEach((p,i)=>man(K,null,'greek',Math.max(p[0]+4,356),p[1]-52-(i%3)*8,SOUTH,{hold:['spear','shield']}).path([[Math.max(p[0]+4,356),p[1]-14],p],{speed:19,start:2.6+i*.12,face:Math.atan2(340-p[0],660-p[1])}));
 K.flag(null,357,null,656,'#a01c1c',11);K.flag(null,334,null,680,'#a01c1c',11);K.torch(null,358,null,676);
 man(K,null,'greek',349,666,WEST,{hold:'spear'}).act('point',5.4,7.4);
 [640,668,696].forEach((z,i)=>{const q=eastTop(z);man(K,null,i==1?'elder':'man',q[0],q[2],EAST,{y:q[1]}).act('point',4.6+i*.4,7.4)});
 lab(K,null,'מעיין הגיחון',340,-130,660,3.4,3,7.4);lab(K,null,'חומת עיר דוד',250,-62,700,3.6,3.4,7.4);
 /* שלושה בורות בכיכר בעיר דוד; מפלס המים יורד */
 const ring=new T.CylinderGeometry(4.5,4.5,1,28,1,true),rm=K.mat('#a99b80',{side:T.DoubleSide}),water=[];
 [[43,808],[77,810],[60,834]].forEach(([x,z],i)=>{let hi=-1e9,lo=1e9;for(let a=0;a<8;a++){const y=JER.floor(x+Math.cos(a*PI/4)*4.5,z+Math.sin(a*PI/4)*4.5);hi=Math.max(hi,y);lo=Math.min(lo,y)}
  const G=K.group();G.position.set(x,hi,z);const h=4+hi-lo,m=mesh(G,ring,rm,0,3-h/2,0);m.scale.y=h;
  const lip=mesh(G,new T.TorusGeometry(4.5,.32,6,28),K.mat('#cbbd9c'),0,3,0);lip.rotation.x=PI/2;
  K.cyl(G,'#3a2f22',0,.05,0,4.4,.12,24);water.push(K.cyl(G,K.basic('#3f86ad'),0,2.5,0,4.3,.1,24));
  K.prop(null,'jug',x+6,null,z+1.5+i*.4,1.4);K.prop(null,i%2?'pot':'jug',x-6,null,z+2,1.2)});
 K.anim(t=>{const k=cl(t/15);water.forEach((w,i)=>w.position.y=Math.max(.2,2.6-k*(2.45+i*.04)))});
 /* אנשים צמאים באים עם כדים ומביטים אל הבורות */
 [[26,820,36,809,'man'],[94,800,83,810,'boy'],[40,850,53,836,'man'],[88,842,67,836,'elder'],[30,792,41,801,'man']].forEach((a,i)=>{const P=man(K,null,a[4],a[0],a[1],NORTH,{hold:'jug'});P.path([[a[2],a[3]]],{speed:3,start:6.4+i*.4,face:Math.atan2(60-a[2],818-a[3])}).act('bow',11.6+i*.3,15)});
 /* עוזיהו: מתפלל אל מול המקדש (צפונה), ואז פונה אל העם */
 const uz=man(K,null,'elder',60,795,NORTH,{col:'#6a2f4a',hold:'staff'});track(uz,[[0,60,795,NORTH],[18.2,60,795,NORTH],[18.8,60,795,SOUTH]]);uz.act('raise',15.6,18.2).act('talk',18.8,20.4).act('point',20.4,30);name(K,uz,'עוזיהו',15.5);
 const R=K.rng(646);for(let i=0;i<14;i++){const x=48+(i%7)*3.9+(R()-.5),z=802+Math.floor(i/7)*5+Math.abs((i%7)-3)*.5,P=man(K,null,['man','man','elder','boy'][i%4],x,z+16,NORTH,{hold:i%5==0?'jug':null});
  track(P,[[0,x,z+16,NORTH],[12.8+R(),x,z+16],[16+R()*.8,x,z,NORTH]]);win(K,P.g,12.6);P.act('talk',13,15.6).act(i%2?'raise':'bow',16.8,30)}
 lab(K,null,'עוד חמישה ימים',60,-90,795,1.5,19);
 K.birds(5,60,-60,60,760);
 return c=>city(c,false)},JERU);

/* =====================================================================
   7 · תפילת יהודית (הבית בעיר דוד ועליית הגג; אין דמות)
   ===================================================================== */
HAN.scene('f-aliyah',K=>{
 const H=K.group();H.position.set(40,JER.floor(40,550),545);
 K.box(H,'#bfa97f',0,-5,0,14.4,5,10.4);K.box(H,'#d3c19c',0,0,0,14,7,10);K.box(H,'#b7a37e',0,7,0,14.6,.5,10.6);
 const rail=[];for(let x=-7;x<=7;x+=1.4)rail.push([x,8,5.1,.4,1,.4]);inst(K,H,'#b7a37e',rail);
 K.box(H,'#dccdaa',1,7.5,0,7,5.4,6);K.box(H,'#b7a37e',1,12.9,0,7.8,.5,6.8);K.box(H,'#4a3320',0,0,5.05,2.2,4.2,.15);
 const stairs=[];for(let i=0;i<10;i++)stairs.push([-11.6+i*.48,.37+i*.37,4,.55,.75+i*.74,2]);inst(K,H,'#bfa97f',stairs);K.box(H,'#bfa97f',-9.4,-5,4,5,5,2);
 /* חלון העלייה */
 K.box(H,K.basic('#ffca74'),1,9,3.04,2.4,2.6,.1);K.box(H,'#6a4426',1,8.8,3.2,3,.25,.45);K.box(H,'#6a4426',1,11.6,3.15,3,.25,.3);[-1.25,0,1.25].forEach(x=>K.box(H,'#6a4426',1+x,9,3.14,.13,2.6,.12));
 oilLamp(K,H,.35,9.05,3.35);oilLamp(K,H,1.65,9.05,3.35);
 const halo=glow(K,H,1,10.3,3.6,5.5,'255,200,120',.5);K.anim(t=>{const s=t>6.5&&t<12?.16*Math.sin(t*3.2):0;halo.material.opacity=.45+s+.35*sm(t,12.5,15)});
 /* עשן דק מגג העלייה: שק ואפר */
 win(K,K.smoke(H,3.4,13.4,-1,{h:12,s:.35,n:7,col:'#b9b2a8'}),15);
 K.tree(null,'cypress',52,541,1.9);K.tree(null,'olive',23,551,1.5);K.prop(null,'jug',43,null,551.4,1.2);K.torch(null,30,null,556);K.torch(null,50,null,556);
 /* ראשי העיר באים אל הבית */
 [[-3.6,1,'man','#51506a'],[0,0,'elder','#6a2f4a'],[3.6,1,'elder','#6a5c48']].forEach((a,i)=>{const x=40+a[0],z=558+a[1],P=man(K,null,a[2],x-22,z+8,EAST,{col:a[3],hold:i==1?'staff':null});
  track(P,[[0,x-22,z+8,EAST],[1,x-22,z+8],[5.6+i*.2,x,z+2],[6.6+i*.2,x,z,NORTH]]);P.act('bow',10.6,12.4).act('talk',12.4,14.4).act('raise',16,30);if(i==1)name(K,P,'עוזיהו',3,11)});
 /* אנשים בכיכר: מבקשת שיתפללו עליה */
 const R=K.rng(655);for(let i=0;i<10;i++){const x=27+(i%5)*6.4+(R()-.5)*2,z=567+Math.floor(i/5)*5+(R()-.5),x0=x+(i%2?16:-16),P=man(K,null,['man','elder','man','boy'][i%4],x0,z+14,NORTH);
  track(P,[[0,x0,z+14,NORTH],[11+R(),x0,z+14],[15+R(),x,z,NORTH]]);P.act('raise',16+R(),30)}
 man(K,null,'man',66,574,WEST,{hold:'jug'}).path([[8,578]],{speed:4.5});man(K,null,'boy',22,586,EAST).path([[70,588]],{speed:4,start:2});K.donkey(null,{x:6,z:566,face:EAST,load:true}).path([[24,572]],{speed:1.8});
 lab(K,H,'ביתה של יהודית',0,17,0,1.7,.8,6.4);
 lab(K,H,'"ישועת ה\' כהרף עין"',1,15.6,3,1.1,7,11.8);
 lab(K,H,'עליית הגג לתפילה',1,15.6,3,1,12.2,15);lab(K,H,'תפילה בשק ואפר',1,15.8,3,1,15.2);
 /* כוכבים מעל המקדש */
 for(let i=0;i<22;i++){const s=glow(K,null,-420+R()*640,150+R()*170,-520-R()*220,6+R()*7,'255,250,225');const a=9+R()*9;K.anim(t=>{s.visible=t>a;s.material.opacity=sm(t,a,a+1.5)*(.8+.2*Math.sin(t*3+i))})}
 K.birds(5,50,-26,40,520);
 return c=>city(c,false)},JERU);

/* =====================================================================
   8 · אל מחנה האויב (שער העיר, צידה, הדרך והמחנה)
   ===================================================================== */
HAN.scene('f-road',K=>{
 cityGate(K,3.4);
 [-9.4,9.4].forEach(u=>{const p=gp(u,-6);K.torch(null,p[0],null,p[1])});
 /* אנשי העיר מתפללים בשער */
 [[-8,-6],[-10,-10],[-12,-15],[-7.4,-20],[8,-6],[10,-10],[12,-15],[7.4,-20]].forEach((a,i)=>{const p=gp(a[0],a[1]),P=man(K,null,i%3?'man':'elder',p[0],p[1],Math.atan2(-155-p[0],GZ-p[1]),{col:i==4?'#6a2f4a':null});P.act('raise',.4+i*.15,5).act('bow',5,9.8).act('wave',9.8,14)});
 /* הצידה על מחצלת (נלקחת לדרך) */
 const food=K.group();food.position.set(-154,JER.floor(-154,869)+.3,869);food.rotation.y=PI/2;
 K.flat(food,'#a8804a',0,0,0,7,3.6);milkSkin(K,food,-2.4,0,1);K.prop(food,'jug',-.7,.1,-.4,1.15);K.prop(food,'jug',.3,.1,.6,.7);K.prop(food,'sack',1.4,.1,-.4,.95);
 bread(K,food,1.9,.1,.9);bread(K,food,2.8,.1,.4);cheese(K,food,2.8,.1,-.8);cheese(K,food,.9,.1,1.2,.35);win(K,food,0,10);
 lab(K,null,'חלב, יין, שמן, קמח, לחם וגבינה',-154,-123.6,869,.8,5,9.8);
 /* הדרך; נקודות אור מסמנות את ההליכה */
 K.road(null,ROAD,7,'#c4ac80');
 along(13).slice(1).forEach((p,i)=>{const s=glow(K,null,p[0]+(i%2?.8:-.8),JER.floor(p[0],p[1])+1.2,p[1],3.2,'255,214,140');win(K,s,9.6+i*.19)});
 [[-250,840],[-262,876],[-345,815],[-330,862],[-402,826]].forEach((p,i)=>{K.rocks(null,4,p[0],p[1],7,1.3);K.tree(null,'olive',p[0]+(i%2?-6:6),p[1]+(i%2?6:-6),1.6)});
 /* המחנה והשומרים */
 camp(K,{tents:22,fires:5,seed:73});
 [-1,1].forEach(s=>{const x=-441,z=793+s*10,P=man(K,null,'greek',x,z,EAST,{hold:'torch'});track(P,[[0,x,z,EAST],[14.8,x,z],[17,-431,793+s*3.4,EAST]]);P.act('talk',17,19.4).act('point',19.4,30)});
 [[-458,779],[-470,790],[-482,757],[-494,778]].forEach(p=>man(K,null,'greek',p[0],p[1],EAST,{hold:'spear'}));
 lab(K,null,'שומרי המחנה',-436,-30,793,1.4,15.6,19.4);
 /* אוהל המפקד */
 glow(K,null,HQ[0]+10,JER.floor(HQ[0]+10,HQ[1])+4,HQ[1],8,'255,190,100',.7);K.torch(null,HQ[0]+12,null,HQ[1]-6);K.torch(null,HQ[0]+12,null,HQ[1]+6);
 lab(K,null,'אוהלו של אליפורנוס',HQ[0],JER.floor(HQ[0],HQ[1])+19,HQ[1],2,19.4);
 /* שלוש פעמים ביום יוצאים להתפלל */
 [0,1,2].forEach(i=>{const x=-522+i*7,z=762+i*5,s=glow(K,null,x,JER.floor(x,z)+3,z,3,'255,240,200');win(K,s,20.8+i*.7)});
 lab(K,null,'שלוש פעמים ביום לתפילה',-515,JER.floor(-515,767)+8,767,1.2,21.2);
 return c=>{city(c,true);LIFE.setHour(c.t<15.4?17.8:6.1)}},JERU);

/* =====================================================================
   9 · הישועה בלילה (האוהל מבחוץ, ואז שער העיר)
   ===================================================================== */
HAN.scene('f-night',K=>{
 /* האוהל: במה צדדית, כמו מקרוב */
 const S=K.stage([0,3000,0],{sky:'night',r:700,to:11.4});
 S.ground('#6a5f4e',900,{patch:'#605646'});S.hills({r:340,h:60,col:'#403c52',seed:671,n:30});
 S.tent(null,0,-6,3,'#8a3a4a');S.flag(null,-9.5,0,-6,'#6a2068',11);S.flag(null,9.5,0,-6,'#6a2068',11);
 [[-18,-6],[19,-8],[-24,8],[25,6],[-16,-22],[15,-24],[-32,-18],[31,-20]].forEach((p,i)=>S.tent(null,p[0],p[1],1.6,i%2?'#9a8464':'#8a7458'));
 const light=glow(S,null,0,2.8,1,7.5,'255,190,100',.85),light2=glow(S,null,0,6,-1,11,'255,170,90',.35);
 S.anim(t=>{const d=1-.88*sm(t,4.6,7.6);light.material.opacity=.85*d*(1+.05*Math.sin(t*9));light2.material.opacity=.35*d});
 S.torch(null,-3.4,0,1.2);S.torch(null,3.4,0,1.2);
 milkSkin(S,null,-2.6,2.4,.9);S.prop(null,'jug',2.2,0,2.2,1.3);S.prop(null,'jug',3.1,0,2.9,1);S.prop(null,'table',5.4,0,3.4,.9);cheese(S,null,5,1.45,3.4,.35);bread(S,null,6,1.45,3.4);
 [[-1.4,1.2,-16,9],[1.4,1.4,17,10],[-.6,2.2,-12,18],[.8,2.6,13,19]].forEach((a,i)=>man(S,null,i%2?'official':'greek',a[0],a[1],SOUTH,{hold:i%2?'jug':'spear'}).path([[a[2],a[3]]],{speed:3.6,start:.8+i*.7}));
 S.fire(null,-11,0,8,1.1);S.smoke(null,-11,2,8,{h:9,s:.5,n:6});
 lab(S,null,'תפילה בדמעות',0,7.4,-3,1.1,5.4,8);
 const R=K.rng(672);for(let i=0;i<20;i++){const s=glow(S,null,(R()-.5)*60,16+R()*22,-24-R()*20,.9+R()*1.1,'255,250,225');S.anim(t=>{const k=sm(t,7.2,9.4);s.material.opacity=.45+.55*k*(.75+.25*Math.sin(t*3+i))})}
 lab(S,null,'ה\' נתן את האויב בידה',0,19,-14,2,8.6,11.4);
 /* שער העיר האמיתי: אורות על הדרך מן המחנה אל השער, השער נפתח והעיר שמחה */
 cityGate(K,14.6);K.road(null,ROAD,7,'#c4ac80');camp(K,{tents:18,fires:3,seed:74});
 const way=along(10).filter(p=>p[0]<-182).reverse();way.forEach((p,i)=>{const s=glow(K,null,p[0]+(i%2?.7:-.7),JER.floor(p[0],p[1])+1.1,p[1],2.4,'255,214,140');win(K,s,11.4+i*(3/way.length))});
 [-10,10].forEach(u=>{const p=gp(u,6);K.torch(null,p[0],null,p[1])});
 [855,883,938,952].forEach((z,i)=>{const q=westTop(z);man(K,null,'soldier',q[0],q[2],WEST,{y:q[1],hold:'torch'}).act(i==1||i==2?'wave':'idle',13.4,16.4).act('cheer',17+i*.2,30)});
 [-4,4].forEach(u=>{const p=gp(u,-7);man(K,null,'soldier',p[0],p[1],WEST,{hold:'spear'}).act('wave',13.8,16)});
 lab(K,null,'"פתחו את השערים, כי עמנו אל!"',GX-6,-104,GZ,2.2,12.4,18);
 for(let i=0;i<24;i++){const side=i%2?1:-1,out=i<14,u=side*(1.6+(i%7)*1.7),w=out?7+Math.floor(i/5)*3.6:-9-(i%4)*3.5,a=gp(side*(1+(i%3)*1.4),-24-(i%4)*2.5),m=gp(side*(1+(i%3)),-8),o=gp(side*(1+(i%3)),out?4:-8),b=gp(u,w),P=man(K,null,['man','man','elder','boy'][i%4],a[0],a[1],WEST,{hold:i%5==0?'torch':null}),d=(i%6)*.18;
  track(P,[[0,a[0],a[1],WEST],[15.2+d,a[0],a[1]],[16.4+d,m[0],m[1],WEST],[17.4+d,o[0],o[1],WEST],[18.8+d,b[0],b[1],WEST]]);P.act(i%3?'cheer':'raise',19,30);win(K,P.g,15)}
 return c=>city(c,true)},JERU);

/* =====================================================================
   10 · המחנה בורח (שחר)
   ===================================================================== */
HAN.scene('f-flee',K=>{
 cityGate(K,.8);K.road(null,ROAD,7,'#c4ac80');camp(K,{tents:20,fires:3,seed:75});
 /* אנשי העיר יוצאים מן השער ומריעים מרחוק */
 for(let i=0;i<20;i++){const u=-11.7+(i%10)*2.6,w=13+Math.floor(i/10)*5+Math.abs(u)*.2,a=gp((i%5-2)*1.2,-14-(i%4)*2),m=gp((i%5-2)*1.6,2),b=gp(u,w),P=man(K,null,i<10&&i%3==0?'man':'soldier',a[0],a[1],WEST,{hold:i<10?(i%2?'shofar':'trumpet'):'spear'});
  track(P,[[0,a[0],a[1],WEST],[.9+(i%5)*.14,a[0],a[1]],[2.6+(i%5)*.14,m[0],m[1],WEST],[4.2+(i%5)*.14,b[0],b[1],WEST]]);P.act(i<10?'blow':'raise',4.6,10.5).act('cheer',13.4,30)}
 [-16,16].forEach(u=>{const p=gp(u,8);K.flag(null,p[0],null,p[1],'#2a4a8a',11)});
 [855,883,938,952].forEach((z,i)=>{const q=westTop(z);man(K,null,i%2?'man':'elder',q[0],q[2],WEST,{y:q[1]}).act('point',7+i*.4,12).act('cheer',13+i*.3,30)});
 lab(K,null,'תרועה מרחוק',-196,-104,869,2.4,4.4,6);
 /* הצבא: פונה אל העיר, ואז נס מערבה אל ההרים */
 const n=6000,w=108,dp=depth(n,w);
 K.army(null,{n,style:'greek',x:-662,z:690,face:EAST,wide:w,front:14}).show(0,8.2);
 K.army(null,{n,style:'greek',x:-662-dp,z:690,face:WEST,wide:w,front:14}).march([[-1080,560]],{speed:34,start:8.6}).show(8.2);
 /* בהלה: ממהרים אל אוהל המפקד, ואז בורחים */
 const R=K.rng(684);for(let i=0;i<22;i++){const x=-508+(R()-.5)*36,z=766+(R()-.5)*44,tx=HQ[0]+12+(R()-.5)*8,tz=HQ[1]+(R()-.5)*14,P=man(K,null,i%7==3?'official':'greek',x,z,EAST,{hold:i%3?'spear':null});
  track(P,[[0,x,z,EAST],[5+R(),x,z],[7+R(),tx,tz],[8.4+R(),tx,tz,WEST],[9.6+R(),tx-4,HQ[1]+(i%2?20:-20),WEST],[10.8+R(),HQ[0]-20,HQ[1]+(i%2?22:-22),WEST],[19,-750-R()*60,tz+(z-766)*2.4,WEST]]);P.act('talk',.5,5).act('raise',7.2,9.4)}
 K.horse(null,{x:-515,z:728,face:EAST}).path([[-570,712],[-900,640]],{speed:34,start:8.6});K.horse(null,{x:-512,z:790,face:EAST}).path([[-580,806],[-900,740]],{speed:32,start:9});
 [[-575,735],[-600,760],[-640,720],[-590,800],[-680,690]].forEach(p=>win(K,K.smoke(null,p[0],null,p[1],{col:'#cdb98c',h:14,s:3,n:7}),8.8));
 lab(K,null,'בהלה במחנה',HQ[0],JER.floor(HQ[0],HQ[1])+20,HQ[1],2.4,6,9.6);
 lab(K,null,'בורחים אל ההרים',-880,80,630,13,10.4,14);
 lab(K,null,'העיר ניצלה',-90,-20,600,15,14.4);
 K.birds(9,70,-10,-260,820);
 return c=>city(c,true)},JERU);

/* =====================================================================
   11 · השלל לבית המקדש
   ===================================================================== */
HAN.scene('f-hekdesh',K=>{
 /* המחנה הנטוש, והעיר מתחתיו (בלי אוהלים בדרכן של הבהמות) */
 camp(K,{tents:20,fires:0,seed:76}).tents.forEach(m=>{if(Math.hypot(m.position.x+470,m.position.z-776)<14)m.visible=false});
 K.chariot(null,{x:-505,z:735,face:EAST+.5});K.prop(null,'wagon',-515,null,780,1.4).rotation.y=EAST;K.prop(null,'wagon',-488,null,742,1.2).rotation.y=.8;
 [[-512,758],[-508,766],[-497,752],[-520,772],[-494,771]].forEach((p,i)=>K.prop(null,['sack','jug','pot','gold','sack'][i],p[0],null,p[1],1.5));
 for(let i=0;i<14;i++){const x=-503+(i%7)*3.2,z=772+Math.floor(i/7)*4;K.sheep(null,x,z,1.25).path([[x+34,z+10]],{speed:2.6,start:i*.12})}
 [[-498,746],[-492,751],[-501,740]].forEach((p,i)=>{const G=cow(K,null,p[0],p[1],EAST+.15,['#8a6038','#6a4a30','#a07848'][i]);K.anim(t=>{const x=p[0]+Math.min(t,9)*(1.3+i*.15),z=p[1]+Math.min(t,9)*.2;G.position.set(x,JER.floor(x,z),z)})});
 K.horse(null,{x:-503,z:760,face:EAST}).path([[-462,775]],{speed:4.4});K.horse(null,{x:-509,z:754,face:EAST,col:'#8a6a48'}).path([[-468,766]],{speed:4.4});
 K.camel(null,{x:-517,z:764,face:EAST}).path([[-482,776]],{speed:3.2});K.donkey(null,{x:-488,z:762,face:EAST,load:true}).path([[-455,784]],{speed:3.4});
 [[-515,756,'work'],[-509,773,'carry'],[-495,757,'work'],[-520,764,'carry']].forEach((a,i)=>{const P=man(K,null,'man',a[0],a[1],i*1.7,{hold:i%2?'sack':null});if(i%2)P.path([[a[0]+18,a[1]+8]],{speed:3,start:1});else P.act(a[2],.2,30)});
 lab(K,null,'המחנה הנטוש',-522,JER.floor(-522,752)+18,752,2.6,.6,6.4);
 /* בית המקדש: שולחן לפני מעלות שער ניקנור, והכהנים מקבלים את ההקדש */
 K.box(null,'#f4efe2',37,7.5,Z0,2.4,.3,7);[-3.2,3.2].forEach(d=>K.box(null,'#7a5230',37,6,Z0+d,1.8,1.5,.3));
 [[-2.7,'gold'],[-1.2,'jug'],[.3,'gold'],[1.6,'pot'],[2.8,'gold']].forEach((a,i)=>win(K,K.prop(null,a[1],37,7.8,Z0+a[0],a[1]=='gold'?1.3:.9),8+i*1.1));
 [[33,Z0-6],[33,Z0+6],[30,Z0]].forEach((p,i)=>{man(K,null,'kohen',p[0],p[1],i==0?EAST-.7:i==1?EAST+.7:EAST).act('pour',8.5,11).act('raise',13,15).act(i<2?'blow':'raise',18,30)});
 [-12,12].forEach(d=>K.flag(null,30,null,Z0+d,'#2a4a8a',9));
 for(let i=0;i<6;i++){const z=Z0+(i%2?1.9:-1.9),x=60+i*8,P=man(K,null,'man',x,z,WEST,{hold:i%2?'sack':'jug'});P.path([[41+Math.floor(i/2)*3.4,z+(i%2?1:-1)*Math.floor(i/2)*1.6]],{speed:6,start:6.2,face:WEST}).act('carry',0,30)}
 lab(K,null,'הקדש לבית המקדש',30,26,Z0,2.6,8.4,13.4);
 /* המלך שהתגייר ובני ביתו */
 const v=man(K,null,'man',84,Z0+22,WEST,{col:'#2f5a78'});track(v,[[0,84,Z0+22,WEST],[11,84,Z0+22],[15.4,54,Z0+11,WEST],[16,54,Z0+11,WEST+.3]]);v.act('bow',16.2,18.6).act('raise',19,30);
 name(K,v,'המלך שהתגייר',13.6,18.6,.9,5.1);
 [[2.6,1.6],[4,-1],[5.6,1]].forEach((d,i)=>{const P=man(K,null,i==1?'man':'boy',84+d[0],Z0+22+d[1],WEST);track(P,[[0,84+d[0],Z0+22+d[1],WEST],[11.3+i*.2,84+d[0],Z0+22+d[1]],[15.8+i*.2,54+d[0],Z0+11+d[1],WEST+.3]]);P.act('cheer',19,30)});
 for(let i=0;i<24;i++){const s=i%2?1:-1,x=44+(i%6)*10+(s>0?3:0),z=Z0+s*(18+Math.floor(i/12)*8+(i%3)*2);man(K,null,['man','elder','man','boy'][i%4],x,z,Math.atan2(37-x,Z0-z)).act('cheer',18.4+(i%4)*.2,30)}
 lab(K,null,'ימי שמחה והודיה',20,52,Z0,5,18.8);
 K.birds(8,60,72,40,-57);
 return c=>city(c,false)},JERU);

/* =====================================================================
   12 · מאכלי חלב (בית בחנוכה)
   ===================================================================== */
HAN.scene('f-halavi',K=>{
 K.sky({kind:'room',r:200});K.box(null,'#6a5a44',0,-1.4,0,420,1,420);
 K.hall(null,{w:36,d:28,h:14,col:'#e2d4b6',floor:'#9a7e5a'});
 /* חלון אל הלילה ולפניו החנוכייה */
 K.box(null,K.basic('#1c2748'),0,3.6,-13.2,11,6.4,.2);[-5.6,0,5.6].forEach(x=>K.box(null,'#6b4a2b',x,3.4,-13,.35,6.8,.3));K.box(null,'#6b4a2b',0,10,-13,11.8,.4,.4);K.box(null,'#6b4a2b',0,3.3,-12.7,12,.35,1);
 for(let i=0;i<10;i++)glow(K,null,-4.6+i*1.02,7.6+Math.sin(i*2.3)*1.5,-13,.35,'255,255,235');
 K.box(null,'#8a6436',0,0,-11,6.6,3,1.4);K.box(null,'#d9a830',0,3,-11,5.6,.18,.7);
 for(let i=0;i<8;i++){const x=2.3-i*.62;K.cyl(null,'#d9a830',x,3.18,-11,.13,.22);flame(K,null,x,3.45,-11,.14)}
 K.cyl(null,'#d9a830',-2.9,3.18,-11,.1,1);flame(K,null,-2.9,4.25,-11,.15);
 /* השולחן: מאכלי חלב */
 const food=K.group();food.position.y=-.93;K.box(null,'#f6f2e6',0,1.07,0,12,.28,4.6);K.box(null,'#d9cfb4',0,.67,2.32,12,.45,.08);[[-5.5,-2],[5.5,-2],[-5.5,2],[5.5,2]].forEach(a=>K.box(null,'#6a4426',a[0],0,a[1],.35,1.1,.35));
 cheese(K,food,-3.6,2.28,.3,.85);cheese(K,food,-1.7,2.28,-.7,.55);cheese(K,food,3.9,2.28,-.5,.65);bread(K,food,1.9,2.28,.9);bread(K,food,-.3,2.28,1.1);
 K.cyl(food,'#d8d2c2',.7,2.28,-.4,.5,1.1);K.ball(food,'#d8d2c2',.7,3.38,-.4,.5,.2,.5);K.cyl(food,'#d8d2c2',.7,3.5,-.4,.26,.35);K.cyl(food,'#fffdf6',.7,3.85,-.4,.24,.05);
 [-4.8,-2.4,2.9,4.9].forEach(x=>{K.cyl(food,'#a8663a',x,2.28,1.4,.55,.22,16);K.cyl(food,'#fffdf4',x,2.5,1.4,.46,.05,16)});
 oilLamp(K,food,5.2,2.28,-1.2);oilLamp(K,food,-5.2,2.28,-1.2);
 const dad=man(K,null,'elder',-8,0,EAST,{col:'#4d5a7a'});dad.act('talk',.8,6).act('point',9.6,12).act('raise',13,30);
 const b1=man(K,null,'boy',-3.4,-3.6,SOUTH),b2=man(K,null,'boy',0,-3.8,SOUTH),b3=man(K,null,'boy',3.6,-3.6,SOUTH-.2),b4=man(K,null,'man',8,0,WEST,{col:'#5a6a52'});
 [b1,b2,b3].forEach(b=>b.g.scale.setScalar(.82));b1.act('talk',3,6).act('cheer',13,30);b2.act('pour',5.6,9).act('wave',13,30);b3.act('point',9.2,12).act('cheer',13.4,30);b4.act('talk',6,9);
 [[-9.6,0,EAST],[9.6,0,WEST]].forEach(a=>{K.prop(null,'chair',a[0],0,a[1],1.2).rotation.y=a[2]});
 K.prop(null,'jug',-14,0,-9,2);K.prop(null,'pot',13,0,-9,1.8);K.prop(null,'sack',14.4,0,-6,1.5);K.box(null,'#7a5230',13,6,-13,5,.3,1);[11.6,13,14.4].forEach(x=>K.prop(null,'jug',x,6.3,-13,.9));
 K.box(null,'#8a2f3a',0,.03,1,20,.06,12);
 lab(K,null,'זכר למעשה יהודית',0,9,0,1.2,6.4,11);
});

/* =====================================================================
   13 · נר במחנה העבודה (צריף)
   ===================================================================== */
const barrack=(K,g,x,w,d,h,col)=>{K.box(g,'#4a3a28',x,-.9,0,w,1,d);K.box(g,col,x,0,-d/2,w,h,.6);K.box(g,'#4c3a26',x-w/2,0,0,.6,h,d);K.box(g,'#4c3a26',x+w/2,0,0,.6,h,d);
 const L=[];for(let a=-w/2+1.4;a<w/2;a+=1.6)L.push([x+a,h/2,-d/2+.34,.09,h,.06]);for(let b=-d/2+1.6;b<d/2;b+=2.2)L.push([x,.12,b,w,.03,.08]);inst(K,g,'#35261a',L)};
HAN.scene('f-labor',K=>{
 K.sky({kind:'night',r:600});K.ground('#cfd6e0',420,{patch:'#c2cad6'});
 barrack(K,null,0,38,24,11,'#6a5238');
 /* חלון עם שלג */
 const pane=K.basic('#1b2648');K.box(null,pane,0,4.4,-11.6,6,4,.1);[-3.1,0,3.1].forEach(a=>K.box(null,'#3a2a1a',a,4.2,-11.45,.28,4.5,.2));[4.2,6.4,8.5].forEach(y=>K.box(null,'#3a2a1a',0,y,-11.45,6.5,.24,.2));
 snowfall(K,K.root,-2.9,2.9,4.6,8.3,-11.5,-11.5,70);
 const night=lin('#1b2648'),dawn=lin('#8a8fb8');K.anim(t=>pane.color.copy(night).lerp(dawn,sm(t,21,23.6)));
 /* דרגשים */
 [-16.4,16.4].forEach(x=>{[1.6,4.8].forEach(y=>{K.box(null,'#7a5e3e',x,y,-3,3.6,.35,13);K.box(null,'#8a8272',x,y+.35,-3,3.2,.35,12.4)});[-9.4,-3,3.4].forEach(z=>K.box(null,'#5a4228',x+(x<0?1.7:-1.7),0,z,.35,6,.35))});
 /* החשבון: ארגז, נייר משק מלט, פחם */
 K.box(null,'#8a6a42',-9,0,-5,3.6,1.7,2.4);
 const paper=K.box(null,K.mat('#c9ac7c',{emissive:lin('#c9ac7c').multiplyScalar(.3)}),-9,1.7,-4.8,2.4,.07,1.7);paper.rotation.y=.12;
 for(let i=0;i<18;i++){const row=Math.floor(i/6),col=i%6,m=K.box(null,K.basic('#2a2420'),-9.85+col*.34,1.79,-5.35+row*.45,.2+(i%3)*.05,.02,.07,(i%4-1.5)*.5);win(K,m,.8+i*.27)}
 const coal=K.box(null,'#14110f',-9,1.8,-4.8,.5,.14,.14);K.anim(t=>{const i=Math.min(17,Math.max(0,Math.floor((t-.8)/.27))),row=Math.floor(i/6),col=i%6;coal.position.set(-9.85+col*.34+Math.sin(t*14)*.08+.2,1.94,-5.35+row*.45);coal.visible=t<6});
 oilLamp(K,null,-10.5,1.7,-5.8);
 const rabbi=cap(K,man(K,null,'elder',-9,-7,SOUTH,{col:'#4a4a52'}));rabbi.act('read',0,6);name(K,rabbi,'הרבי מצאנז',.6,6);
 lab(K,null,'חשבון מן הזיכרון',-9,7,-5,.9,2,6);
 /* שולחן העבודה ומנורת העץ, שנבנית חלק אחר חלק */
 K.box(null,'#7a5a38',3,1.55,-3,7,.35,2.6);[[-3.2,-1.1],[3.2,-1.1],[-3.2,1.1],[3.2,1.1]].forEach(a=>K.box(null,'#5a4228',3+a[0],0,-3+a[1],.3,1.6,.3));
 const wood=K.mat('#b98a52',{emissive:lin('#b98a52').multiplyScalar(.28)});
 const part=(m,at)=>win(K,m,at);
 part(K.box(null,wood,3,1.9,-3.3,1.4,.22,.8),6.6);part(K.box(null,wood,3,2.1,-3.3,.22,.7,.22),7.6);part(K.box(null,wood,3,2.75,-3.3,3.5,.18,.5),8.6);
 const HX=i=>4.55-i*.44;
 for(let i=0;i<8;i++)part(K.box(null,wood,HX(i),2.93,-3.3,.26,.18,.34),9.4+i*.22);part(K.box(null,wood,1.2,2.75,-3.3,.14,.75,.14),11.4);
 /* מרגרינה, חוטים ופתילות */
 const marg=K.mat('#f3d86a',{emissive:lin('#f3d86a').multiplyScalar(.35)});
 for(let i=0;i<9;i++){const m=K.box(null,marg,.5+(i%3)*.34,1.9,-2.7+Math.floor(i/3)*.34,.24,.18+(i%2)*.08,.24,i*.6);win(K,m,11.8+i*.14,i<4?15.2:1e9)}
 for(let i=0;i<7;i++){const m=K.box(null,K.basic('#efe9da'),5.2+(i%2)*.1,1.93,-3.4+i*.2,.9,.03,.03,(i%3-1)*.3);win(K,m,12.6+i*.16,i<2?15.2:1e9)}
 K.ball(null,'#6a6a74',6,2.05,-2.4,.5,.22,.4);
 win(K,K.box(null,K.basic('#efe9da'),HX(0),3.1,-3.3,.04,.22,.04),15.2);win(K,K.box(null,K.basic('#efe9da'),1.2,3.5,-3.3,.04,.18,.04),15.2);
 lab(K,null,'שמן ממרגרינה',.8,3.4,-2.2,.42,12.4,16.6);lab(K,null,'פתילות מחוטים',5.3,3.4,-2.4,.42,13.4,16.6);
 lab(K,null,'מנורת עץ',3,5,-3.3,.8,9,12);
 flame(K,null,1.2,3.66,-3.3,.14,16);flame(K,null,HX(0),3.3,-3.3,.16,17.4);
 const warm=glow(K,null,3,3.6,-3.6,9,'255,180,90',0);K.anim(t=>{warm.material.opacity=(.18*sm(t,16,17)+.34*sm(t,17.4,18.6))*(1+.05*Math.sin(t*7))});
 /* אנשים סביב */
 const w1=cap(K,man(K,null,'man',-.6,-4,EAST,{col:'#55555c'}));w1.act('work',6,12).act('pour',12,15);
 const w2=cap(K,man(K,null,'man',6.8,-3.6,WEST,{col:'#5a5448'}));w2.act('work',6.4,12).act('read',12,15).act('talk',18,22);
 const c1=cap(K,man(K,null,'man',9,-8,SOUTH,{col:'#48484e'}));track(c1,[[0,13,-8,WEST],[14,13,-8],[16,5.4,-6,SOUTH]]);c1.act('talk',18,22);
 const c2=cap(K,man(K,null,'elder',-6,-9,SOUTH,{col:'#52505a'}));track(c2,[[0,-12,-9,EAST],[13.6,-12,-9],[16,.6,-6.2,SOUTH]]);c2.act('raise',18.4,21);
 track(rabbi,[[0,-9,-7,SOUTH],[13,-9,-7],[15.6,3,-5.6,SOUTH]]);rabbi.act('point',16,17.8).act('talk',18,22);
 K.prop(null,'sack',-14,0,-9,1.6);K.prop(null,'pot',13,0,3,1.2);for(let i=0;i<8;i++)K.box(null,'#8a6a42',11+(i%2)*.4,i*.32,-9.6,3.4,.28,.7,(i%3-1)*.1);
 lab(K,null,'ניצלו בחסדי ה\'',0,10,-10,1.1,21);
});

/* =====================================================================
   14 · פך בעליית הגג (הריסות, עליית גג, חדר)
   ===================================================================== */
HAN.scene('f-attic',K=>{
 K.sky({kind:'day',r:700});K.ground('#8d8a84',900,{patch:'#7f7c76'});
 const R=K.rng(701);
 /* בתים הרוסים */
 for(let i=0;i<9;i++){const x=-36+i*9,z=-20-(i%3)*4;for(let j=0;j<4;j++)K.box(null,['#9a8a78','#8a7a6c','#a4968a'][(i+j)%3],x-3+j*2,0,z,2,3+R()*9,1.2);
  if(i%2)K.box(null,'#2c2824',x,2.4,z+.66,1.2,2,.1)}
 const rub=[];for(let i=0;i<170;i++){const cx=[-14,-4,9,17,-24,26][i%6],cz=[-11,-13,-10,-12,-6,-5][i%6],s=.3+R()*1.1;rub.push([cx+(R()-.5)*7,s*.3+R()*.7,cz+(R()-.5)*5,s,s*.6,s*(.6+R()),R()*6,R()-.5])}
 inst(K,null,'#8f7f70',rub);
 const beams=[];for(let i=0;i<14;i++)beams.push([-16+R()*34,.6+R(),-11+R()*5,4+R()*3,.25,.3,R()*3,(R()-.5)*.7]);inst(K,null,'#5a4430',beams);
 K.prop(null,'wagon',8,0,1,1.3).rotation.y=EAST;
 [[-12,-7,'dig'],[-4,-8,'work'],[16,-8,'dig'],[-20,-2,'work']].forEach(a=>cap(K,man(K,null,'man',a[0],a[1],NORTH,{col:'#55555c'})).act(a[2],0,30));
 [[-9,-7,5.6,0],[-2,-6,6,3],[13,-7,10,1.6]].forEach((a,i)=>cap(K,man(K,null,'man',a[0],a[1],SOUTH,{col:['#4a4a52','#5a5448','#48484e'][i],hold:'stone'})).path([[a[2],a[3]],[a[0],a[1]],[a[2],a[3]]],{speed:2.6,start:i*.5}).act('carry',0,30));
 K.box(null,'#9a8a78',19,0,-15.6,8,8,1);K.box(null,'#2c2824',19,6,-15.05,2.4,1.8,.1);[-1,1].forEach(a=>{K.box(null,'#6a4a3a',19+a*2.2,8.9,-15.8,5.4,.35,2).rotation.z=-a*.45});
 const ladder=[[18.2,4,-14.6,.2,8,.2],[19.8,4,-14.6,.2,8,.2]];for(let i=0;i<9;i++)ladder.push([19,.6+i*.85,-14.6,1.8,.14,.14]);inst(K,null,'#6a4a2c',ladder);
 const up=cap(K,man(K,null,'man',8,2,NORTH,{col:'#3f4a5a'}));track(up,[[0,2,4,EAST],[2,2,4],[6.6,19,-13,NORTH]]);
 K.smoke(null,-22,0,-16,{col:'#b9b2a8',h:9,s:1.1,n:7});K.birds(5,30,20);
 lab(K,null,'פינוי הריסות',0,12,-14,2.2,.8,6.6);
 /* עליית הגג של הצייר */
 const X=200;K.box(null,'#7a5e40',X,-.9,0,30,1,22);
 for(let i=0;i<8;i++){const w=30-i*3.4;K.box(null,i%2?'#8a7258':'#82694f',X,i*1.5,-10,w,1.5,.5)}
 [-1,1].forEach(s=>[-9,-3,3].forEach(z=>{const m=K.box(null,'#5a4228',X+s*8.8,6,z,.4,17,.4);m.position.y=6;m.rotation.z=s*.92}));
 K.ball(null,K.basic('#cfe2f4'),X,9,-9.7,1.2,1.2,.1);
 const easel=(g,x,z,cols,ry)=>{const G=K.group(g);G.position.set(x,0,z);G.rotation.y=ry||0;[-1,1].forEach(s=>{const l=K.box(G,'#6a4a2c',s*.9,0,0,.18,4.6,.18);l.rotation.z=s*.12});
  K.box(G,'#6a4a2c',0,1.3,.12,2.6,.18,.3);K.box(G,'#efe9da',0,1.5,.15,2.6,2.3,.12);K.box(G,cols[0],0,2.6,.24,2.3,1.05,.04);K.box(G,cols[1],0,1.65,.24,2.3,.95,.04);return G};
 easel(null,X+6,-6,['#7aa0c8','#7a8a4a'],-.4);easel(null,X+9.5,-3,['#c89a6a','#8a6a4a'],-.7);easel(null,X-9,-5,['#9ab0d0','#b0905a'],.5);
 [[-6,-8.6],[-3.4,-9],[8,-8.4]].forEach((p,i)=>{K.box(null,'#e2dac6',X+p[0],0,p[1],2.4,2.8,.2,i*.3-.2);K.box(null,['#8a4a3a','#4a6a8a','#6a8a5a'][i],X+p[0],.35,p[1]+.14,1.9,2,.04,i*.3-.2)});
 ['#b8402f','#2f5ab8','#e0b030','#3a8a4a','#f0f0ec'].forEach((col,i)=>{K.cyl(null,'#a8a49c',X+3+i*.9,0,-3.4+(i%2)*.6,.34,.6);K.cyl(null,col,X+3+i*.9,.6,-3.4+(i%2)*.6,.3,.05)});
 K.box(null,'#6a4a2c',X-2,0,-6.8,3,1.2,1.6);
 const cover=easel(null,X-2,-5.4,['#a8c0d8','#8a9a5a'],0);K.anim(t=>{cover.position.x=X-2-3.2*sm(t,9,10.6)});
 const flask=K.group();K.ball(flask,K.mat('#d8a830',{emissive:lin('#d8a830').multiplyScalar(.45)}),0,.55,0,.44,.55,.44);K.cyl(flask,'#8a5a2a',0,1,0,.15,.4);K.cyl(flask,'#5a361f',0,1.4,0,.2,.14);
 const halo=glow(K,flask,0,.7,.2,3.4,'255,214,120',.6);
 K.anim(t=>{const k=sm(t,12,13.4);flask.position.set(X-2+k*1.3,1.2+k*.9,-6.8+k*1.6);flask.visible=t<14.4;halo.material.opacity=.25+.45*sm(t,10,11)});
 const finder=cap(K,man(K,null,'man',X+6,2,WEST,{col:'#3f4a5a'}));track(finder,[[0,X+7,1,WEST],[7.6,X+7,1],[9.4,X+.6,-4,WEST-.4],[11,X-.4,-5.2,WEST-.8]]);finder.act('point',9.6,11.4).act('pour',11.8,13.6).act('carry',13.6,30);
 cap(K,man(K,null,'man',X-8,-1,EAST,{col:'#55555c'})).act('work',7,10.6).act('point',10.6,13);
 lab(K,null,'פך שמן',X-2,4.8,-6.4,.8,10.4,14.4);
 /* החדר שבו הדליקו */
 const Y=400;barrack(K,null,Y,26,18,10,'#57422e');
 K.box(null,K.basic('#1b2648'),Y-7,4,-8.6,3,2.6,.1);[-8.6,-7,-5.4].forEach(a=>K.box(null,'#3a2a1a',Y+a,3.8,-8.5,.2,3,.2));[3.8,6.6].forEach(y=>K.box(null,'#3a2a1a',Y-7,y,-8.5,3.4,.2,.2));
 K.box(null,'#8a6a42',Y,0,-2,5,1.7,2);
 const clay=K.mat('#b8764a',{emissive:lin('#b8764a').multiplyScalar(.3)});
 K.box(null,'#6a4a2c',Y-.1,1.7,-1.8,2.6,.14,.7);for(let i=0;i<5;i++)K.ball(null,clay,Y+.9-i*.42,1.96,-1.8,.17,.13,.22);
 K.ball(null,clay,Y-1.9,2.05,-1.8,.2,.16,.24);flame(K,null,Y-1.9,2.22,-1.8,.13,16);flame(K,null,Y+.9,2.1,-1.7,.15,16.8);
 K.ball(null,'#d8a830',Y+1.9,2.1,-2.2,.34,.42,.34);K.cyl(null,'#8a5a2a',Y+1.9,2.45,-2.2,.12,.3);
 const warm=glow(K,null,Y,2.8,-2.2,8,'255,180,90',0);K.anim(t=>{warm.material.opacity=(.2*sm(t,15.6,16.6)+.32*sm(t,16.8,18))*(1+.05*Math.sin(t*7))});
 [[-4.4,-2,EAST],[-3,-4.6,SOUTH+.5],[0,-5.2,SOUTH],[3,-4.6,SOUTH-.5],[4.4,-2,WEST]].forEach((a,i)=>cap(K,man(K,null,i==2?'elder':'man',Y+a[0],a[1],a[2],{col:['#4a4a52','#55555c','#48484e','#5a5448','#3f4a5a'][i]})).act(i==2?'point':'idle',15.8,18).act('talk',18,22).act(i%2?'raise':'talk',22,30));
 lab(K,null,'"מעוז צור ישועתי"',Y,6.6,-3,.9,19);
});

/* =====================================================================
   הסיור
   ===================================================================== */
HAN.tour({id:'chan-f-mesirut',name:'מסירות נפש',src:`ימי החנוכה בהלכה ובאגדה, עמ' 28–31, 42–52; גיטין נז ע"ב`,steps:[
 {n:'1',title:`חנה ושבעת בניה`,
  text:`חנה הצדקת ושבעת בניה נתפסו והובאו לפני המלך אנטיוכוס. המלך ניסה לשדל את הבן הגדול לעזוב את התורה, ואף איים עליו. הבן ענה: תורתנו תורת אמת, מסורה לנו מאבותינו, ולא נסור ממנה.`,
  src:`ימי החנוכה, עמ' 29; גיטין נז ע"ב`,codes:['ב29','ח37'],
  card:[`בגמרא (גיטין נז ע"ב) המעשה מסופר לפני "קיסר"`,`לפי החוברת: לפני אנטיוכוס, ופקיד המלך פוליפוס (עמ' 29)`,`מקור החוברת: יוסיפון. מראה הארמון משוער`],
  tag:'✨ קידוש השם',dur:19,era:'T6',hour:11,scene:'f-court',
  cam:[{t:0,pos:[10,13,34],tgt:[0,3,0],to:{pos:[8,11,27]}},
   {t:6.4,pos:[14,8,5],tgt:[0,3,-6],to:{pos:[13,7,2]}},
   {t:11,pos:[8,6.4,-13],tgt:[0,2.8,-2],to:{pos:[6,5.4,-11]}},
   {t:16,pos:[11,9,14],tgt:[0,3,-6],to:{pos:[8,12,23]}}]},
 {n:'2',title:`ששת האחים`,
  text:`זה אחר זה הובאו האחים לפני המלך, וכולם סירבו לעזוב את התורה. אחד אמר שנשמותיהם שבות אל ה', אל האור הגדול. אחר אמר שמאהבה זיכה אותם ה' לקדש את שמו. ששת האחים מסרו את נפשם על קידוש ה'.`,
  src:`ימי החנוכה, עמ' 29–30`,codes:['ב29','ב30','ח37'],
  card:[`דברי האחים לפי החוברת (עמ' 29–30)`,`חנה עמדה באומץ ואמרה בלבה "אם הבנים שמחה" (עמ' 30)`,`האורות בתמונה הם ציור בלבד`],
  tag:'🕯️ ששת האחים',dur:21,era:'T6',hour:17,scene:'f-brothers',
  cam:[{t:0,pos:[3,10,29],tgt:[-1,3,0],to:{pos:[0,8,23]}},
   {t:4.4,pos:[-9,6.5,16],tgt:[-5,4,0],to:{pos:[-4,6.5,16],tgt:[-1,4,0]}},
   {t:10.6,pos:[10,7,18],tgt:[3,5,0],to:{pos:[7,7,19]}},
   {t:16,pos:[0,5,27],tgt:[-1,8,-2],to:{pos:[0,5,33],tgt:[-1,10,-3]}}]},
 {n:'3',title:`הבן השביעי`,
  text:`הבן השביעי היה נער בן שבע. המלך נשבע לעשותו משנה למלך, וביקש מאמו לשדל אותו. חנה לקחה אותו הצידה ואמרה: הבט בשמים, בארץ ובים, ודע שבדבר ה' נעשו. הנער לא שמע למלך ומסר את נפשו על קידוש ה', וחנה התפללה להיות עם בניה, ונשמתה עלתה.`,
  src:`ימי החנוכה, עמ' 30–31`,codes:['ב30','ב31','ח37'],
  card:[`הנער אמר למלך: אני בן שבע ואתה בן שבעים (עמ' 31)`,`אמו הזכירה לו איך גידלה אותו ולימדה אותו תורה (עמ' 31)`,`המקום והנוף: משוערים`],
  tag:'🌅 הבט בשמים',dur:24,era:'T6',hour:8,scene:'f-seventh',
  cam:[{t:0,pos:[9,9,21],tgt:[-4,2.6,3],to:{pos:[5,7,18]}},
   {t:7.4,pos:[6,8,12],tgt:[0,2.4,-13],to:{pos:[3,6.6,6],tgt:[1,2.8,-16]}},
   {t:14.6,pos:[5,5.6,12],tgt:[-3,2.6,2],to:{pos:[4,5,10]}},
   {t:18.4,pos:[2,5,24],tgt:[0,11,-14],to:{pos:[0,5,31],tgt:[0,13,-16]}}]},
 {n:'4',title:`אם שמלה את בנה`,
  text:`אם גיבורה, מבנות לוי, ילדה בן בימי הגזירות. ביום השמיני מלה אותו בתופים ובמחולות, אף שידעה שהיוונים קרבים. היא ובנה מסרו את נפשם על קידוש ה', ובפיה הפסוק: כל זאת באתנו ולא שכחנוך, ולא שיקרנו בבריתך.`,
  src:`ימי החנוכה, עמ' 28`,codes:['ב28','ב26'],
  card:[`מעשה מן החוברת (עמ' 28)`,`הפסוק: תהלים מד`,`היוונים גזרו גם על ברית המילה (עמ' 25–27)`,`מראה הבית והעיר: משוער`],
  tag:'🕊️ ברית במסירות',dur:20,era:'T6',hour:7,scene:'f-bris',
  cam:[{t:0,pos:[18,22,36],tgt:[0,3,-8],to:{pos:[12,14,26]}},
   {t:5,pos:[8,6.4,13],tgt:[0,2.8,-4],to:{pos:[5,5,10]}},
   {t:10,pos:[4,13,30],tgt:[34,2,13],to:{pos:[10,10,31],tgt:[27,2,11]}},
   {t:14.4,pos:[0,4.5,13],tgt:[0,3.6,-6],to:{pos:[0,4,16],tgt:[0,9.5,-8]}}]},
 {n:'5',title:`המצור על ירושלים`,
  text:`כמה שנים לפני נס חנוכה בא אליפורנוס, ממלכי יוון, עם צבא עצום לכבוש את ירושלים. מלך אחד הזהיר אותו שאלוקי ישראל שומר עליהם, ואליפורנוס כעס ושלח אותו אל העיר. אנשי ירושלים התפללו בבית המקדש, ולבם התמלא בטחון בה'.`,
  src:`ימי החנוכה, עמ' 42–43`,codes:['ב42','ב43'],
  card:[`לפי החוברת: 150,000 לוחמים ו־20,000 קשתים (עמ' 42)`,`בחוברת השם: אליפורני. מקורה: חמדת הימים`,`המעשה ארע שנים לפני נס חנוכה`,`מראה העיר והמקדש, ומקום המחנה והשער: משוער`],
  tag:'🏰 עיר במצור',dur:22,era:'T3',hour:10,scene:'f-siege',
  cam:[{t:0,pos:[-1040,150,905],tgt:[-330,-60,640],to:{pos:[-930,125,885]}},
   {t:6.4,pos:[-519,-11,751],tgt:[-495,-21,763],to:{pos:[-515,-13,752]}},
   {t:11.6,pos:[-220,-110,893],tgt:[-182,-124,868],to:{pos:[-209,-112,888]}},
   {t:15.6,pos:[136,36,-43],tgt:[30,27,-58],to:{pos:[122,34,-47],tgt:[18,31,-57]}}]},
 {n:'6',title:`הבורות מתרוקנים`,
  text:`שרי הצבא יעצו לא להילחם, אלא לחסום את מקורות המים של העיר. אחרי עשרים יום כמעט לא נשארו מים בבורות, והעם הצמא ביקש להיכנע. עוזיהו, מראשי העיר, התפלל ואמר: נחכה עוד חמישה ימים לישועת ה'.`,
  src:`ימי החנוכה, עמ' 43`,codes:['ב43'],count:{label:'ימי מצור:',from:0,to:20,of:false},
  card:[`עשרים יום, ואז עוד חמישה ימים (עמ' 43)`,`ראשי הצבא: עוזיהו בן מיכה וכרמי`,`עוזיהו התפלל בפרק פג בתהלים`,`בתמונה: מעיין הגיחון ובורות בעיר; הבחירה בהם משוערת`],
  tag:'💧 המים אוזלים',dur:22,era:'T3',hour:13,scene:'f-water',
  cam:[{t:0,pos:[-521,-8,748],tgt:[-500,-22,764],to:{pos:[-517,-11,751]}},
   {t:2.9,pos:[468,-95,738],tgt:[322,-148,662],to:{pos:[430,-112,712],tgt:[336,-151,662]}},
   {t:7.4,pos:[60,-80,860],tgt:[60,-104,814],to:{pos:[63,-84,852]}},
   {t:15.5,pos:[74,-90,830],tgt:[59,-95,797],to:{pos:[69,-92,822]}}]},
 {n:'7',title:`תפילת יהודית`,
  text:`בעיר גרה יהודית, אלמנה יראת ה', חכמה וצנועה, שבנתה בביתה עליית גג לתפילה. היא אמרה לראשי העיר שאין לקצוב זמן לה', כי ישועתו כהרף עין. אחר כך ביקשה שיתפללו עליה, והתפללה בשק ואפר שה' יצליח את דרכה.`,
  src:`ימי החנוכה, עמ' 44`,codes:['ב44'],
  card:[`יהודית בת בארי (עמ' 44)`,`ביקשה שבערב יעמדו בשערי העיר כשתצא`,`מקום הבית ומראהו, וצורת המקדש בימים ההם: משוערים`],
  tag:'🙏 תפילה ובטחון',dur:21,era:'T3',hour:17.6,scene:'f-aliyah',
  cam:[{t:0,pos:[10,-34,632],tgt:[38,-47,548],to:{pos:[20,-39,604]}},
   {t:6.4,pos:[55,-47,579],tgt:[39,-52,555],to:{pos:[51,-49,575]}},
   {t:12.2,pos:[52,-43,586],tgt:[39,-49,551],to:{pos:[48,-44,578],tgt:[40,-47,548]}},
   {t:17.2,pos:[50,-44,598],tgt:[38,-42,545],to:{pos:[62,-28,650],tgt:[10,-6,380]}}]},
 {n:'8',title:`אל מחנה האויב`,
  text:`בערב עמדו אנשי העיר בשער, ויהודית יצאה עם שפחתה אל מחנה האויב, ועמן חלב, יין, שמן, קמח, לחם וגבינה. לפנות בוקר עצרו אותן השומרים, ויהודית אמרה שברחה ויש לה סודות לגלות למלך. כך הובאה אליו, והורשתה לצאת שלוש פעמים ביום להתפלל.`,
  src:`ימי החנוכה, עמ' 44–45`,codes:['ב44','ב45'],
  card:[`לקחה: נאד חלב, כד יין, שמן, קמח, לחם וגבינה (עמ' 44)`,`לא אכלה ממאכלי המלך (עמ' 45)`,`מקום השער בחומה, הדרך והמחנה: משוער`],
  tag:'🌙 יוצאת בלילה',dur:24,era:'T3',hour:17.8,scene:'f-road',
  cam:[{t:0,pos:[-112,-110,880],tgt:[-165,-124,869],to:{pos:[-122,-114,877]}},
   {t:5,pos:[-141,-119,878],tgt:[-154,-127,869],to:{pos:[-143,-120,875]}},
   {t:9.8,pos:[-125,-73,874],tgt:[-200,-126,866],to:{pos:[-372,-26,834],tgt:[-448,-40,790]}},
   {t:15.4,pos:[-406,-30,814],tgt:[-441,-37,792],to:{pos:[-413,-30,806]}},
   {t:19.4,pos:[-478,-4,786],tgt:[-530,-14,748],to:{pos:[-488,-8,780],tgt:[-522,-17,756]}}]},
 {n:'9',title:`הישועה בלילה`,
  text:`ערב אחד, במשתה, השקתה יהודית את אליפורנוס חלב, ואחריו שתה יין רב ונרדם. היא התפללה בדמעות, וה' נתן את האויב בידה. אז חזרה עם שפחתה אל העיר וקראה: פתחו את השערים, כי עמנו אל!`,
  src:`ימי החנוכה, עמ' 45`,codes:['ב45'],
  card:[`השומרים לא עצרו אותן: כך נהגו לצאת להתפלל (עמ' 45)`,`"עמנו אל": קריאתה בשער העיר`,`מקור החוברת: חמדת הימים, חנוכה פרק ב`,`מקום השער ומראהו: משוערים`],
  tag:'🌌 ישועת ה\'',dur:22,era:'T3',hour:17.8,scene:'f-night',
  cam:[{t:0,pos:[15,3010,24],tgt:[0,3003,0],to:{pos:[10,3007,17]}},
   {t:4.4,pos:[8,3005,13],tgt:[0,3002.6,0],to:{pos:[6.4,3004.4,11]}},
   {t:8,pos:[9,3006,22],tgt:[0,3009,-8],to:{pos:[8,3004.4,24],tgt:[0,3017,-16]}},
   {t:11.4,pos:[-262,-100,892],tgt:[-170,-122,869],to:{pos:[-228,-110,883]}},
   {t:16.4,pos:[-214,-106,886],tgt:[-168,-122,869],to:{pos:[-200,-90,884],tgt:[-166,-124,869]}}]},
 {n:'10',title:`המחנה בורח`,
  text:`עם אור הבוקר, כעצת יהודית, יצאו אנשי העיר והריעו מרחוק. כשגילו במחנה שמפקדם איננו עוד, נפלה עליהם בהלה גדולה. הצבא כולו ברח אל ההרים, והעיר ניצלה.`,
  src:`ימי החנוכה, עמ' 46`,codes:['ב46'],
  card:[`אנשי העיר לא התקרבו למחנה, אלא הריעו מרחוק (עמ' 46)`,`כך יעצה להם יהודית`,`מקום השער והמחנה, וגודל המחנה בתמונה: משוערים`],
  tag:'📯 האויב נס',dur:19,era:'T3',hour:6.4,scene:'f-flee',
  cam:[{t:0,pos:[-262,-90,918],tgt:[-178,-124,870],to:{pos:[-238,-98,904],tgt:[-186,-124,869]}},
   {t:6,pos:[-478,-2,796],tgt:[-535,-18,750],to:{pos:[-488,-4,790]}},
   {t:9.4,pos:[-330,45,850],tgt:[-690,-12,705],to:{pos:[-350,72,872],tgt:[-820,-6,665]}},
   {t:13.8,pos:[-640,55,915],tgt:[-150,-70,610],to:{pos:[-720,130,940],tgt:[-110,-50,520]}}]},
 {n:'11',title:`השלל לבית המקדש`,
  text:`במחנה הנטוש מצאו שלל רב: צאן, בקר, סוסים וכלי אוהלים. את כל רכושו של אליפורנוס נתנו ליהודית, והיא הקדישה אותו לבית המקדש. אותו מלך שדיבר טובות על ישראל התגייר, ועשו ימים של שמחה והודיה לה'.`,
  src:`ימי החנוכה, עמ' 46`,codes:['ב46'],
  card:[`שלל: צאן, בקר, רכב, סוסים וכלי אוהלים (עמ' 46)`,`המלך התגייר עם בני ביתו`,`צורת הבית בימים ההם אינה ידועה לנו; מקום המחנה ומראה הכלים: משוערים`],
  tag:'🏺 הקדש לבית',dur:22,era:'T3',hour:11,scene:'f-hekdesh',
  cam:[{t:0,pos:[-566,10,800],tgt:[-500,-28,757],to:{pos:[-552,0,794],tgt:[-488,-30,762]}},
   {t:6.6,pos:[106,22,-42],tgt:[30,25,-58],to:{pos:[92,19,-46]}},
   {t:10,pos:[54,16,-47],tgt:[36,8.6,-57.5],to:{pos:[50,14,-52]}},
   {t:13.4,pos:[74,16,-22],tgt:[56,9,-45],to:{pos:[70,14,-28],tgt:[52,9,-47]}},
   {t:18.4,pos:[108,30,-36],tgt:[30,20,-57],to:{pos:[142,54,-30],tgt:[0,34,-57]}}]},
 {n:'12',title:`מאכלי חלב`,
  text:`ולכן נוהגים לאכול בחנוכה מאכלי חלב וגבינה. הם מזכירים לנו את החלב שהשקתה יהודית את אליפורנוס, ואת הישועה שבאה על ידה.`,
  src:`ימי החנוכה, עמ' 42, 87, 155`,codes:['ב42','ב87','ב155'],
  card:[`מנהג: חלב וגבינה, זכר למעשה יהודית (עמ' 155)`,`הישועה באה גם על ידה, ומזה טעם לחיוב הנשים בנר (עמ' 86–87)`,`איור להמחשה`],
  tag:'🧀 מאכלי חלב',dur:16,era:'T6',hour:14,scene:'f-halavi',
  cam:[{t:0,pos:[9,10,21],tgt:[0,3,-3],to:{pos:[6,8,16]}},
   {t:6,pos:[5,7,10],tgt:[0,1.6,0],to:{pos:[-3,6.2,9]}},
   {t:11,pos:[2,6,6],tgt:[0,4.4,-11],to:{pos:[8,10,20],tgt:[0,3.6,-5]}}]},
 {n:'13',title:`נר במחנה העבודה`,
  text:`גם בדורות מאוחרים לא ויתרו יהודים על נר חנוכה, אפילו בסכנה. במחנה עבודה בימי השואה חישב הרבי מצאנז מן הזיכרון, בפחם על נייר של שק מלט, מתי יחול החג, ובסתר התקינו מנורה מעץ. שמן עשו מפירורי מרגרינה ופתילות מחוטי הבגדים, והדליקו בשמחה. באחד הלילות אחזה אש בצריף, ובחסדי ה' ניצלו.`,
  src:`ימי החנוכה, עמ' 50–51, 107; שבת כא ע"ב`,codes:['ב50','ב51','ב107','ח2'],
  card:[`חנוכה תש"ה; בחוברת שם המחנה "מיהרלדארף" (עמ' 50)`,`כבר בגמרא: בשעת הסכנה מניח את הנר על שולחנו (שבת כא ע"ב)`,`למעשה יש לשאול רב. מראה הצריף משוער`],
  tag:'🕯️ נר בסתר',dur:24,era:'T6',hour:17.6,scene:'f-labor',
  cam:[{t:0,pos:[-2,10,19],tgt:[-5,2.6,-5],to:{pos:[-6,6.4,5],tgt:[-9,2.4,-5]}},
   {t:6,pos:[9,8,9],tgt:[3,2.4,-3],to:{pos:[6.4,6.4,6]}},
   {t:11.8,pos:[4.6,6,4],tgt:[3,2.2,-3],to:{pos:[4,5.2,2.8]}},
   {t:15.4,pos:[7,6,8],tgt:[2.6,2.8,-4],to:{pos:[8,7,11]}},
   {t:21,pos:[2,6,9],tgt:[0,6,-11],to:{pos:[1,6.2,3]}}]},
 {n:'14',title:`פך בעליית הגג`,
  text:`יהודי מווינה מספר על אותם ימים: הוא וחבריו נשלחו לפנות הריסות של בתים. בעליית גג, בפינת העבודה של צייר, מצאו פך שמן, והטמינו אותו לחג. הם הדליקו את נרות החנוכה בשיר ובהלל, ושרו מעוז צור.`,
  src:`ימי החנוכה, עמ' 51–52`,codes:['ב51','ב52'],
  card:[`חנוכה תש"ה (עמ' 51)`,`רבים חסכו להדלקה ממנת המרגרינה השבועית (עמ' 52)`,`מקור החוברת: אנציקלופדיה שמע ישראל`,`היכן עמד הבית לא נאמר; המראה משוער`],
  tag:'🫙 פך שמן',dur:23,era:'T6',hour:15,scene:'f-attic',
  cam:[{t:0,pos:[24,17,32],tgt:[1,3,-6],to:{pos:[18,11,20],tgt:[5,3,-7]}},
   {t:7,pos:[208,9,17],tgt:[200,3,-4],to:{pos:[203,6.4,9]}},
   {t:10.6,pos:[202,5.4,4],tgt:[198,2.6,-6],to:{pos:[201,4.8,2]}},
   {t:15,pos:[408,8,15],tgt:[400,2.6,-2],to:{pos:[405,6,10]}},
   {t:20,pos:[402,5,7],tgt:[400,2.8,-2],to:{pos:[406,9,17]}}]}
]});
}
