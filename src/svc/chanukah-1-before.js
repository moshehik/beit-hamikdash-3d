/* ===== סיור א: "לפני הגזירה" (15 תחנות, T0–T3). התסריט: docs/chanukah/script.md.
   כל תנועה היא פונקציה של t בלבד. T / floorY / GRP / JER.floor נקראים רק בתוך build / update / run.
   מה שקורה בירושלים מוצג על הדגם עצמו ({temple:true}); רק מפות ומקומות רחוקים בסצנות / במות נפרדות. ===== */
{
const PI=Math.PI,HALF=Math.PI/2;
const c01=v=>v<0?0:v>1?1:v,seg=(t,a,b)=>c01((t-a)/(b-a));

/* ---------- עזרים ---------- */
/* כל מה ש-f הוסיפה לשורש הסצנה עובר לקבוצה אחת (כדי להציג ולהסתיר מפה) */
const sub=(K,f)=>{const a=K.root.children.length;f();const list=K.root.children.slice(a),G=K.group();list.forEach(o=>G.add(o));return G};
const spot=(K,x,z,g,y)=>{const G=K.group(g);G.position.set(x,y||0,z);return G};
/* מסלול לפי נקודות זמן: [[t,x,z,כיוון_בעמידה],...] ; hf = גובה הרצפה (בדגם) */
const keys=(A,k,hf)=>{const cum=[0];for(let i=1;i<k.length;i++)cum.push(cum[i-1]+Math.hypot(k[i][1]-k[i-1][1],k[i][2]-k[i-1][2]));
 A.x=k[0][1];A.z=k[0][2];A._po={start:-1};
 const still=i=>{if(k[i][3]!=null)return k[i][3];for(let j=i;j>0;j--){const dx=k[j][1]-k[j-1][1],dz=k[j][2]-k[j-1][2];if(dx||dz)return Math.atan2(dx,dz)}return A.face};
 A._r=t=>{let i=0;while(i+1<k.length&&t>=k[i+1][0])i++;const a=k[i],b=k[i+1];let q=null;
  if(b){const dx=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dz);if(L>.01&&t>a[0]){const u=c01((t-a[0])/(b[0]-a[0]));q={x:a[1]+dx*u,z:a[2]+dz*u,yaw:Math.atan2(dx,dz),moving:true,d:cum[i]+L*u}}}
  if(!q)q={x:a[1],z:a[2],yaw:still(i),moving:false,d:cum[i]};
  if(hf)A.y=hf(q.x,q.z);return q};
 return A};
/* מופעים חוזרים מגוף אחד לדוגמה: list = [x,y,z,ry,sx,sy,sz] */
const inst=(g,proto,list)=>{const im=new T.InstancedMesh(proto.geometry,proto.material,list.length),o=new T.Object3D(),s=proto.scale;
 list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[3]||0,0);o.scale.set(a[4]==null?s.x:a[4],a[5]==null?s.y:a[5],a[6]==null?s.z:a[6]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.frustumCulled=false;proto.parent.remove(proto);g.add(im);return im};
const boxes=(K,g,col,list)=>inst(g,K.box(g,col,0,0,0,1,1,1),list);   /* list: [cx,cy(מרכז),cz,ry,w,h,d] */
/* דמויות יושבות/עומדות במופעים (גוף וזרועות): list=[x,y,z,face] ; pose(i,t) → {lean,al,ar} */
const people=(K,g,type,robe,list,pose)=>{const P=K.person(g,{type,col:robe}),body=P.g.children[0],bm=body.children[0],am=body.children[1].children[0];g.remove(P.g);
 const B=new T.InstancedMesh(bm.geometry,bm.material,list.length),A=new T.InstancedMesh(am.geometry,am.material,list.length*2);B.frustumCulled=A.frustumCulled=false;g.add(B);g.add(A);
 const root=new T.Object3D(),tr=new T.Object3D(),arm=new T.Object3D();root.add(tr);tr.add(arm);
 const set=t=>{for(let i=0;i<list.length;i++){const a=list[i],q=pose?pose(i,t):{lean:0,al:0,ar:0};
   root.position.set(a[0],a[1],a[2]);root.rotation.set(0,a[3]||0,0);tr.rotation.set(q.lean||0,0,0);
   for(let s=0;s<2;s++){arm.position.set(s?.47:-.47,2.34,0);arm.rotation.set(s?q.ar:q.al,0,s?.06:-.06);root.updateMatrixWorld(true);A.setMatrixAt(i*2+s,arm.matrixWorld)}
   B.setMatrixAt(i,tr.matrixWorld)}
  B.instanceMatrix.needsUpdate=A.instanceMatrix.needsUpdate=true};
 set(0);if(pose)K.anim(set);return{B,A}};
/* תווית שמופיעה בטווח זמן */
const lab=(K,g,text,x,y,z,h,from,to,col)=>{const L=K.label(g,text,x,y,z,h,col);if(from!=null)K.anim(t=>{L.visible=t>=from&&t<(to==null?1e9:to)});return L};
const name=(K,P,text,y,h)=>K.label(P.g,text,0,y||4.4,0,h||1.1);
const torch=(K,P)=>{K.torch(P.g,.68,1.75,.2);return P};
/* קרקע במקום מסוים (לא בראשית): משטח וכתמים */
const land=(K,g,col,patch,w,d,seed)=>{K.box(g,col,0,-1,0,w,1,d);const R=K.rng(seed||9),L=[];for(let i=0;i<110;i++){const r=1+R()*4;L.push([(R()-.5)*w*.9,.012+(i%7)*.002,(R()-.5)*d*.9,R()*3,r,.02,r*.6])}
 inst(g,K.cyl(g,patch,0,0,0,1,1),L)};
const hills=(K,g,list,col)=>list.forEach((a,i)=>K.mountain(g,a[0],a[1],a[2],a[3],i%2?col||'#9c8a5e':'#8c8258'));
const ringHills=(K,g,r,n,H,seed,col)=>{const R=K.rng(seed),L=[];for(let i=0;i<n;i++){const a=i/n*PI*2+R()*.2,d=r+R()*30;L.push([Math.cos(a)*d,Math.sin(a)*d,22+R()*22,H*(.5+R()*.8)])}hills(K,g,L,col)};
/* מפת העולם עם תבליט: מרים עצם לגובה השטח שתחתיו (בלי תבליט הגובה 0) */
const onMap=(K,M,o)=>{const a=M.proj(0,0),b=M.proj(1,1),y0=o.position.y;K.anim(()=>{o.position.y=y0+M.height((o.position.x-a[0])/(b[0]-a[0]),(o.position.z-a[1])/(b[1]-a[1]))});return o};
/* ---------- על הדגם ---------- */
/* קבוצה שעומדת על פני הדגם: מה שבתוכה בקואורדינטות מקומיות */
const at=(K,x,z)=>spot(K,x,z,null,K.floor(x,z));
/* שער העין: הפתח האמיתי בחומת עיר דוד שבדגם (אל נחל קדרון); מזוזות ודלתות העץ שלנו – משוערות. open(t): 0 סגור, 1 פתוח */
const einGate=(K,open)=>{const L=Math.hypot(8,23);
 [[222,1105],[214,1128]].forEach(([x,z],i)=>{const g=at(K,x,z);K.box(g,'#8a6a44',0,-3,0,2,17,2);const d=spot(K,0,0,g);K.box(d,'#6a4426',L/4,0,0,L/2-.3,11,.5);[2.5,6,9.5].forEach(y=>K.box(d,'#c9a040',L/4,y,0,L/2-.3,.3,.62));
  const a0=i?Math.atan2(23,8):Math.atan2(-23,-8),sw=i?1.6:-1.6,set=t=>{d.rotation.y=a0+sw*(open?open(t):1)};set(0);if(open)K.anim(set)});
 K.box(null,'#7a5a36',218,K.floor(218,1117)+13,1116.5,L+2,1.3,2.2,Math.atan2(-23,-8))};
/* פינוי בתי הדגם סביב השער (מוחזר לבד ביציאה מהשלב) */
const clearGate=c=>{JER.clearing(c,196,1114,22);JER.clearing(c,280,1146,18);JER.clearing(c,248,1122,34);JER.clearPath(c,[[258,1118],[345,1112]],28);JER.clearPath(c,[[262,1128],[330,1110],[380,1000]],18)};

/* =====================================================================================
   0א – מי הם היוונים: מפה (ארץ ישראל ← יוון) ; עיר יוונית ; יופי שהוא רק חזית
   ===================================================================================== */
HAN.scene('a-greece',K=>{
 K.sky({kind:'day',r:600,solid:true});let M;
 const map=sub(K,()=>{
  M=K.map({kind:'world'});
  M.area([[20,39.6],[21.2,37.2],[22.4,36.4],[23.4,37.4],[24.2,38],[23,39],[22.9,40.2],[24.4,40.8],[24,41.6],[20.6,41.8]],{col:'#2f5ab0',op:.5,from:2.4});
  M.area([[34.25,31.25],[35.45,31],[35.9,32.2],[35.9,33.25],[35.15,33.25],[34.9,32.5]],{col:'#2f8a3a',op:.6});
  const je=M.proj(35.23,31.78);M.dot(35.23,31.78,null);onMap(K,M,K.label(null,'ארץ ישראל',je[0],4.6,je[1],3));
  M.arrow([[34.6,32.2],[31,34.6],[27,35.4],[24.6,37]],{col:'#f4e2a0',w:.34,from:.4,to:4});
  [[23.73,37.98,'אתונה',3.6,.6,4.6],[22.43,37.07,'ספרטה',-3.8,1.4,5.4],[22.52,40.76,'מוקדון',-1,-2.4,6.2]].forEach(([lo,la,n,dx,dz,f])=>{const p=M.proj(lo,la);M.dot(lo,la,null,{s:.55,from:f});onMap(K,M,lab(K,null,n,p[0]+dx,2.4,p[1]+dz,1.25,f))});
  const g0=M.proj(21.5,39.4);onMap(K,M,lab(K,null,'ארץ יוון',g0[0]-7,4,g0[1]-4,2.2,2.6));
  [[[25,36.2],[26,38.6],[24.8,39.4]],[[19,36],[21.4,35.4],[24,35.6]],[[27.5,34.4],[24.5,35.8],[24.6,37.4]],[[18.6,38],[19,36.4],[21,36]]].forEach((r,i)=>{
   const P=r.map(p=>M.proj(p[0],p[1])),s=K.ship(null,{x:P[0][0],z:P[0][1]});s.path(P.slice(1),{speed:1.1+i*.2,pingpong:true});s.g.scale.setScalar(.36);onMap(K,M,s.g)})});
 /* העיר היוונית */
 const G=spot(K,260,0);land(K,G,'#c8b787','#a9a468',170,100,4);K.water(G,0,-72,180,46,.05);
 hills(K,G,[[-70,-110,34,26],[-20,-120,40,34],[38,-112,32,24],[80,-60,30,22],[-82,-30,28,20],[86,14,26,18]],'#9a9066');
 /* החזית המפוארת: לוח דק, עמודים לפניו, ומאחור רק תמוכות עץ */
 K.box(G,'#f0e9da',0,0,-20,30,12,.5);K.box(G,'#7a6c56',0,0,-20.4,30,12,.24);K.box(G,'#2f5ab0',0,8.4,-19.7,30,.5,.1);K.box(G,'#d9a62e',0,10,-19.7,30,.8,.1);
 for(let x=-12;x<=12;x+=6)K.box(G,'#b9ab90',x,2,-19.72,2.4,4.4,.08);
 const cl=[];for(let i=0;i<8;i++)cl.push([-14+i*4,0,-17.4,0,1,1,1]);inst(G,K.column(G,0,0,10,'#f6f1e4'),cl);
 K.box(G,'#efe6d2',0,10.5,-18.4,31,1.5,3.6);K.box(G,'#c9553a',0,12,-18.4,32,.5,4.2);K.box(G,'#e4dac4',0,0,-17.8,32,.4,5);
 [-12,-6,0,6,12].forEach(x=>{const s=K.box(G,'#6e4c2a',x,-.9,-24,.5,11.6,.5);s.rotation.x=.58;K.box(G,'#6e4c2a',x,0,-27.4,.5,1.1,.5)});
 K.box(G,'#6e4c2a',0,5.2,-23.6,26,.35,.35);
 /* בניינים וגנים מלפנים */
 const side=[[-30,-8],[-34,-24],[31,-12],[34,-28]];side.forEach((p,i)=>K.house(G,p[0],p[1],10,8,6+i%2,{col:'#eee6d4',ry:p[0]<0?.4:-.4}));
 [[-19,-11],[19,-11],[-23,6],[24,4],[-40,8]].forEach((p,i)=>K.tree(G,i%2?'cypress':'olive',p[0],p[1],1.2));
 [[15,-6],[-16,-5]].forEach(([x,z])=>{K.cyl(G,'#6a5030',x,0,z,.3,3);K.ball(G,'#f2b8cc',x,4,z,2,1.5,2);K.ball(G,'#fbe1ea',x+1,3.5,z+.6,1.2);K.ball(G,'#e9a0bc',x-1.1,3.4,z-.4,1.1)});
 K.cyl(G,'#e8e0cc',4,0,-5,2.6,.8);K.cyl(G,K.mat('#3f8fb0'),4,.8,-5,2.2,.08);const jet=K.cyl(G,K.basic('#cfeaf4',{transparent:true,opacity:.7}),4,.8,-5,.18,2.4);K.anim(t=>{jet.scale.y=2.2+Math.sin(t*5)*.4;jet.position.y=.8+jet.scale.y/2});
 /* חכמים: חוג מדברים, אחד מצייר צורות על הקרקע, ועוברים */
 const white=['#efe8da','#d9d2c2','#e8dcc0','#cfd6e0'];
 for(let i=0;i<6;i++){const a=i/6*PI*2,P=K.person(G,{type:'official',col:white[i%4],x:-8+Math.cos(a)*4.2,z:-1+Math.sin(a)*3.4,face:Math.atan2(-Math.cos(a),-Math.sin(a)),hold:i==1||i==4?'scroll':null});P.act(['talk','read','point','talk','read','talk'][i],i*.3)}
 const dr=K.person(G,{type:'official',col:'#d8c8a8',x:7.4,z:2.8,face:-2.3,hold:'staff'});dr.act('work',0);
 const lines=[[[3,1],[7,1]],[[7,1],[5,-2]],[[5,-2],[3,1]],[[5,1],[5,-2]],[[2.4,2],[7.6,2]]];
 lines.forEach((l,i)=>{const [a,b]=l,L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=K.box(G,'#6a4a2a',(a[0]+b[0])/2,.03,(a[1]+b[1])/2,L,.06,.16,Math.atan2(-(b[1]-a[1]),b[0]-a[0]));K.anim(t=>{m.visible=t>8.4+i*.6})});
 K.person(G,{type:'official',col:white[3],x:10,z:0,face:-1.9}).act('point',9);K.person(G,{type:'official',col:white[0],x:9.6,z:-2.4,face:-1.2}).act('talk',9.4);
 [[-24,-12.5,24,-12.5,0],[20,-10,-18,-10,1],[-30,12,-10,6,2],[30,10,14,6,3]].forEach(([x0,z0,x1,z1,i])=>K.person(G,{type:'official',col:white[i],x:x0,z:z0,hold:i%2?'scroll':null}).path([[x1,z1]],{speed:1.7+i*.2,pingpong:true}));
 [[-40,-62,1],[10,-68,-1],[48,-70,1]].forEach(([x,z,d],i)=>K.ship(G,{x,z,face:d*HALF}).path([[x+d*34,z]],{speed:2+i*.4,pingpong:true}));
 lab(K,G,'חכמה ויופי',-4,17,-18,2,8.2,12.4);lab(K,G,'יופי מבחוץ',0,15.5,-22,2,13.4);
 K.birds(7,60,24);
 return c=>{map.visible=c.t<8;G.visible=c.t>=8}});

/* =====================================================================================
   0ב – אלכסנדר והסוס
   ===================================================================================== */
HAN.scene('a-horse',K=>{
 K.sky({kind:'day'});K.ground('#cdbb94',420,{patch:'#bda97e'});ringHills(K,null,140,18,30,21);
 /* חצר הארמון */
 K.box(null,'#e2d5b8',0,0,-24,66,12,1.4);K.box(null,'#b5442a',0,12,-24,67,.8,2);
 [-33,33].forEach(x=>{K.box(null,'#d9cbac',x,0,-6,1.4,9,36);K.box(null,'#b5442a',x,9,-6,2,.8,37)});
 const cl=[];for(let x=-28;x<=28;x+=7)cl.push([x,0,-22,0,1,1,1]);inst(K.root,K.column(null,0,0,10,'#f1ead9'),cl);
 K.box(null,'#e8dec6',0,10.5,-22,60,1.2,2.4);
 [-24,-4,16,26].forEach(x=>K.flag(null,x,12.5,-23.5,'#8a2f6a',6));
 const flo=[];for(let i=-6;i<=6;i++)for(let j=-2;j<=3;j++)if((i+j)&1)flo.push([i*4.4,.03,j*4.4,0,4.2,.05,4.2]);boxes(K,K.root,'#c2ad84',flo);
 /* בימה, כיסא המלך ופיליפ */
 K.box(null,'#b9a37a',-15,0,-13,11,1.2,8);K.box(null,'#a8926a',-15,0,-8.4,6,.6,1.2);K.box(null,'#8a2f2a',-15,1.2,-12,6,.06,6);
 K.prop(null,'chair',-15,1.26,-14.2,1.5);
 const sit=K.person(null,{type:'king',col:'#8a3a2a',x:-15,y:1.7,z:-13.4,face:.5}).act('sit',0).show(0,14.2);name(K,sit,'המלך פיליפ',4.6);
 const stand=K.person(null,{type:'king',col:'#8a3a2a',x:-14,y:1.26,z:-10.6,face:.7}).act('raise',14.2,16.4).act('cheer',16.4).show(14.2);name(K,stand,'המלך פיליפ',4.6);
 /* החלום */
 const puffs=[[-14.2,6.6,-13.2,.45],[-13.4,7.7,-13.2,.7],[-12,9.3,-13.4,1.6],[-10.4,9.8,-13.4,1.9],[-8.7,9.4,-13.4,1.5]].map(a=>[K.ball(null,K.basic('#ffffff',{transparent:true,opacity:.82}),a[0],a[1],a[2],a[3]),a[3]]);
 K.anim(t=>puffs.forEach(([m,r],i)=>{const k=seg(t,4.6+i*.25,5.2+i*.25)*(1-seg(t,8.4,8.8));m.visible=k>0;m.scale.setScalar(r*k*(1+.05*Math.sin(t*2+i)))}));
 lab(K,null,'בחלום: הרוכב עליו ימלוך',-10.4,12.6,-13,1.7,5.8,8.6);
 /* כלוב ברזל */
 const bars=[];for(let x=3;x<=13.01;x+=1.25){bars.push([x,3,-10,0,.2,6,.2])}for(let z=-10+1.14;z<-2;z+=1.14){bars.push([3,3,z,0,.2,6,.2]);bars.push([13,3,z,0,.2,6,.2])}
 for(let x=8;x<=13.01;x+=1.25)bars.push([x,3,-2,0,.2,6,.2]);boxes(K,K.root,K.mat('#3c3e44',{metalness:.6,roughness:.4}),bars);
 [[8,-10,10.3,.3],[8,-2,10.3,.3],[3,-6,.3,8.3],[13,-6,.3,8.3]].forEach(([x,z,w,d])=>{K.box(null,'#2e3036',x,6,z,w,.3,d);K.box(null,'#2e3036',x,0,z,w,.15,d)});
 const gate=spot(K,3,-2);for(let x=.6;x<5;x+=1.25)K.box(gate,'#4a4c52',x,0,0,.2,6,.2);K.box(gate,'#2e3036',2.5,5.7,0,5,.3,.3);K.box(gate,'#2e3036',2.5,2.4,0,5,.25,.3);
 K.anim(t=>{gate.rotation.y=-1.9*K.ease(seg(t,9.8,11))});
 /* הסוס בכלוב: מתרוצץ, ונרגע כשאלכסנדר בא */
 const h=K.horse(null,{col:'#2b1d14'});keys(h,[[0,6.6,-6],[1.1,9.6,-6],[2,6.6,-6.8],[3,9.8,-5.4],[3.9,6.8,-6],[5.2,9.4,-6.6],[6.6,7,-5.6],[8,9,-6],[9.6,8.4,-6,0],[12.3,8.4,-6,0]]);h.show(0,12.3);
 const dust=[[6,-3.6],[10,-8.4],[7.6,-8]].map(([x,z],i)=>[K.ball(null,K.basic('#d8c8a0',{transparent:true,opacity:.35,depthWrite:false}),x,.4,z,.8),i]);
 K.anim(t=>dust.forEach(([m,i])=>{const k=(t*1.1+i*.33)%1;m.visible=t<7.5;m.scale.setScalar(.4+k*1.3);m.position.y=.3+k*1.4}));
 const ride=K.horse(null,{col:'#2b1d14',rider:'official'});
 keys(ride,[[12.3,8.4,-4],[13,5.5,1],[13.8,8,7],[14.7,3,11],[15.6,-6,10],[16.4,-9,4],[17.2,-3,1],[18,5,4],[18.9,3,10],[19.8,-5,9]]);ride.show(12.3);K.label(ride.g,'אלכסנדר',0,6.6,0,1.5);
 /* אנשים שניסו לרכוב ונרתעו */
 [[0,2,5.5,1.6,2.8],[1,-1,2.5,.4,3.9]].forEach(([i,dx,z1,t0,t1])=>{const P=K.person(null,{type:i?'official':'man',hold:i?null:'staff'});keys(P,[[0,dx,7+i*2],[t0,4.2+i*1.4,.2],[t1,4.2+i*1.4,.2,PI],[t1+.9,dx-2,z1+2],[8,dx-2,z1+2,2.4],[9.4,-4-i*3,6+i*2],[19,-4-i*3,6+i*2,1.9]]);P.act('raise',t1+.9,t1+2.4).act('talk',t1+2.4,13.4).act('cheer',14)});
 /* אלכסנדר הנער */
 const al=K.person(null,{type:'official',col:'#7a3a6a'});al.g.scale.setScalar(.84);keys(al,[[0,-10,-4,1.9],[8.4,-10,-4],[10.4,6,1.6],[10.9,6,1.6,2.9],[11.9,7.4,-5],[12.3,8,-5.4,.6]]);al.act('point',2,3.4).show(0,12.3);name(K,al,'אלכסנדר',5,1.4);
 /* אנשי החצר */
 const cheer=[];[[-24,-6,1.4],[-21,2,1.6],[-23,10,2],[-18,15,2.5],[-8,17,3],[4,18,3.1],[14,15,-2.5],[19,8,-2],[21,0,-1.6],[20,-9,-1.3],[-5,-17,0],[0,-17,0],[17,-15,-.6]].forEach(([x,z,f],i)=>{const P=K.person(null,{type:['official','man','elder','greek'][i%4],x,z,face:f,hold:i%4==3?'spear':null});P.act(i%3==0?'point':'talk',i*.2,14).act(i%4==3?'raise':'cheer',14+i*.12);cheer.push(P)});
 K.torch(null,-21,0,-17);K.torch(null,24,0,-19);K.birds(6,40,22)});

/* =====================================================================================
   1 – ירושלים והמקדש (בדגם): עוברי דרך במעלות, ברחבת ההר, והכהנים בעבודה
   ===================================================================================== */
const FH=(x,z)=>floorY(x,z);
const rampY=(x,z)=>(x>-34.5&&x<-17.5&&z<2.7&&z>-28)?16+9*c01((2.7-z)/30.7):(z<=-28&&z>-60&&x>-43&&x<-9)?25.1:floorY(x,z);
const walker=(K,g,type,k,o={})=>{const P=K.person(g,Object.assign({type},o));keys(P,k,o.hf||FH);return P};
/* עבודת הכהנים בעזרה (משמשת בשתי תחנות) */
const avodah=(K)=>{
 [[0,-29],[1,-23],[2,-26]].forEach(([i,x])=>{const P=walker(K,null,'kohen',[[0,x,4+i*2.5],[1+i*1.3,x,3],[9+i*1.3,x,-27],[11+i*1.3,x+(i-1)*3,-30,PI],[24,x+(i-1)*3,-30]],{hf:rampY});
  const w=K.box(P.g,'#7a5230',0,1.9,.62,1.5,.4,.5);K.anim(t=>{w.visible=t<9+i*1.3});P.act('carry',0,9+i*1.3).act('work',11+i*1.3)});
 [[-38,-33,2.2],[-14,-34,-2.1],[-37,-52,1.1],[-15,-52,-.9]].forEach(([x,z,f],i)=>K.person(null,{type:'kohen',x,y:25.1,z,face:f,hold:i%2?'fork':null}).act(i%2?'work':'pour',i*.4));
 [[-8,-20,-2,-62,'jug'],[-44,-18,-52,-70,'jug'],[-2,-80,-40,-84,null],[-54,-34,-54,-60,null],[-6,8,-46,9,'jug']].forEach(([x0,z0,x1,z1,h],i)=>K.person(null,{type:'kohen',x:x0,y:16,z:z0,hold:h}).path([[x1,z1]],{speed:2.2+i*.2,pingpong:true,start:i*.5}));
 [[-3,-50,-HALF],[-3,-56,-HALF],[-3,-64,-HALF]].forEach(([x,z,f],i)=>K.person(null,{type:i==1?'kohen':'man',x,y:16,z,face:f}).act('bow',i*.7));
 K.smoke(null,-26,29,-43,{h:46,s:2.2,n:14,col:'#b8b4ac'})};
HAN.scene('a-jeru',K=>{
 /* בדרך העולה אל הר הבית מדרום (בימים ההם עוד לא היו המדרגות הגדולות: הולכים על פני השטח) */
 const TH=(x,z)=>terrH(x,z);
 for(let i=0;i<20;i++){const x=2+(i%5)*8+(i%3),z0=344+Math.floor(i/5)*13+(i%2)*5;walker(K,null,['man','man','elder','boy'][i%4],[[0,x,z0],[17,x*.7+9,z0-40-(i%4)*5]],{hold:i%4==0?'sack':i%7==2?'staff':null,hf:TH})}
 for(let i=0;i<6;i++){const x=-44+i*3;walker(K,null,i%2?'man':'elder',[[0,x+14,292+i*3],[17,x,352+i*3]],{hf:TH})}
 [[-12,356,-36,404,0],[84,372,46,340,1],[-30,402,30,384,0]].forEach(([x0,z0,x1,z1,w])=>{const D=w?K.camel(null,{}):K.donkey(null,{load:true});keys(D,[[0,x0,z0],[17,x1,z1]],TH);walker(K,null,'man',[[0,x0-4,z0+2],[17,x1-4,z1+2]],{hold:'staff',hf:TH})});
 [[50,372],[58,384],[64,364],[-20,370]].forEach(([x,z])=>{K.sheep(null,x,z,1.1).y=terrH(x,z)});
 /* ברחבת ההר ובדרך אל הסורג */
 for(let i=0;i<14;i++){const x=-110+i*17,z=90+(i*29)%120;K.person(null,{type:['man','elder','man','boy'][i%4],x,y:0,z}).path([[x+(i%2?24:-20),z-18+(i%3)*14]],{speed:1.8+(i%3)*.4,pingpong:true,start:(i%4)*.4})}
 avodah(K);
 K.birds(14,120,150)},{temple:true});

/* =====================================================================================
   1א – מסע הכיבושים: מפה (איסוס, ערי החוף) ; המצור על צור והכותים
   ===================================================================================== */
/* אי העיר צור: אותה עיר בדיוק גם בהתקרבות על מפת השטח וגם בקרוב (צורתה ומקומה המדויק – משוערים) */
const tyreCity=(K,g)=>{K.cyl(g,'#b4a47c',0,0,0,18,1.2,18);
 const hex=[];for(let i=0;i<=6;i++){const a=i/6*PI*2+.3;hex.push([Math.cos(a)*15,Math.sin(a)*15])}K.wall(g,hex,{h:8,t:1.6,col:'#cdbb92'});
 [[-4,-4],[4,-6],[6,4],[-2,6],[0,-1],[-7,2]].forEach((p,i)=>K.house(g,p[0],p[1],6,5,8+i%3*2,{y:1,ry:i*.6,col:['#d9c9a4','#c9b48c','#e2d4b2'][i%3]}))};

HAN.scene('a-campaign',K=>{
 K.sky({kind:'day',r:800,solid:true});let M,a1,tok1;
 const map=sub(K,()=>{
  M=K.map({kind:'world'});
  const mk=M.proj(22.5,40.8);M.dot(22.52,40.76,'מוקדון',{s:.8});
  const pe=M.proj(50,33);onMap(K,M,K.label(null,'פרס',pe[0],4,pe[1],3.2));
  a1=sub(K,()=>M.arrow([[22.52,40.76],[26.4,40.2],[29.5,38.6],[33,37.4],[36.1,36.9]],{col:'#2f4a9a',w:.42,from:.4,to:4,token:'king'}));
  tok1=a1.children[a1.children.length-1];
  M.arrow([[36.1,36.9],[36.4,35.6],[35.7,34.3],[35.2,33.3]],{col:'#2f4a9a',w:.34,from:4.4,to:6.4,token:'army'});
  M.arrow([[35.2,33.27],[34.9,32.6],[34.5,31.7],[34.3,31.3]],{col:'#2f4a9a',w:.22,from:6.2,to:8.6});
  const iss=M.proj(36.2,36.9);M.dot(36.2,36.9,null,{s:.7,from:3.8});onMap(K,M,lab(K,null,'איסוס',iss[0]+3.6,2.6,iss[1]-.6,1.5,3.8));
  [[35.2,33.27,'צור',-4.4,-.4,6.2],[35.07,32.93,'עכו',3.4,.6,6.6],[34.55,31.67,'אשקלון',-4,-.2,7.4],[34.47,31.5,'עזה',-2.6,2.4,8]].forEach(([lo,la,n,dx,dz,f],i)=>{
   const p=M.proj(lo,la);M.dot(lo,la,null,{s:.36,from:f});onMap(K,M,lab(K,null,n,p[0]+dx,1.8,p[1]+dz,1.05,f));
   if(i){const fl=K.flag(null,p[0]+.5,0,p[1],'#f4f1e6',2.2);fl.scale.setScalar(.8);onMap(K,M,fl);K.anim(t=>{fl.visible=t>f+.4})}});
  const al=M.proj(27,39);onMap(K,M,lab(K,null,'אלכסנדר – 40,000',al[0],6,al[1],2,.8,4.4))});
 /* צור: עיר באי, ים, אוניות, מחנה וצבא */
 const G=spot(K,270,0);
 const L=spot(K,70,-40,G);land(K,L,'#cbb98c','#aaa068',180,300,12);
 K.water(G,-72,-40,104,300,.06);K.box(G,'#e0d2a8',-20,-.6,-40,4,.66,300);
 tyreCity(K,spot(K,-56,-36,G));
 K.label(G,'צור',-56,22,-36,3.4);
 for(let i=0;i<4;i++){const a=i*HALF,pts=[1,2,3,4].map(j=>[-56+Math.cos(a+j*.7)*28,-36+Math.sin(a+j*.7)*28]);const s=K.ship(G,{x:-56+Math.cos(a)*28,z:-36+Math.sin(a)*28});s.path(pts,{speed:3,pingpong:true});s.g.scale.setScalar(.9)}
 /* ההתקרבות אל צור על השטח האמיתי של דגם הארץ (אותם גבהים וקו חוף), ושם נספרים חודשי המצור */
 const S=K.stage([-500,0,0],{from:9.4,to:15.2});
 const Z=S.map({kind:'land',box:[35,35.4,33.12,33.44],w:70});
 const onZ=(lon,lat,dy)=>{const q=Z.proj(lon,lat),g=S.group();g.position.set(q[0],dy||0,q[1]);return onMap(S,Z,g)};
 const isle=onZ(35.177,33.2733,.15);
 S.cyl(isle,S.mat('#3d7391',{roughness:.3,metalness:.1}),0,0,0,4.1,.12,4.1);tyreCity(S,spot(S,0,0,isle,.12));isle.children[isle.children.length-1].scale.setScalar(.16);
 S.label(isle,'צור – עיר על אי',0,5.6,0,1.3);
 [0,1,2,3].forEach(i=>{const a=i*HALF,P=[1,2,3,4].map(j=>[Math.cos(a+j*.7)*3.5,Math.sin(a+j*.7)*3.5]),sh=S.ship(isle,{x:Math.cos(a)*3.5,z:Math.sin(a)*3.5});sh.path(P,{speed:.5,pingpong:true});sh.g.scale.setScalar(.16);sh.y=.14});
 for(let i=0;i<7;i++){const from=9.8+i*.6;lab(S,isle,'חודש '+(i+1)+' למצור',0,7.6,0,1.15,from,i<6?from+.6:1e9);
  const mk=S.ball(isle,S.basic('#ffe7a0'),-2.4+i*.8,3.6,-2.8,.26);S.anim(t=>{mk.visible=t>=from})}
 const camp=onZ(35.212,33.2733,.1),cg=spot(S,0,0,camp);cg.scale.setScalar(.34);
 [[0,-7],[7,-4],[11,2],[6,8],[-1,9],[2,1]].forEach((p,i)=>S.tent(cg,p[0],p[1],1.1+(i%2)*.3,i==5?'#8a2f4a':i%2?'#d8c9a4':'#c9b488'));
 S.fire(cg,4,0,3,1.2);S.smoke(cg,4,2,3,{h:12,s:1,n:6});S.flag(cg,-4,0,0,'#a01c1c',9);S.flag(cg,8,0,-9,'#a01c1c',9);
 for(let i=0;i<8;i++){const z=-8+i*2.4;S.person(cg,{type:'greek',x:12+(i%2)*3,z,hold:'spear'}).path([[-5-(i%3),z*.8]],{speed:2.2+(i%3)*.4,pingpong:true,start:9.6+i*.25})}
 S.label(camp,'מחנה אלכסנדר',0,4,1.5,1);
 const army=K.army(G,{n:40000,style:'greek',x:60,z:-30,wide:144,front:12});army.march([[60,-19]],{speed:1.4,start:15.2});
 K.label(G,'40,000 לוחמים (משוער)',34,12,-30,2.6);
 [[-10,-14],[2,-14],[16,-4],[17,9],[-13,12],[-11,-2]].forEach((p,i)=>K.tent(G,p[0],p[1],1.2+(i%2)*.3,i%2?'#d8c9a4':'#c9b488'));
 K.tent(G,-4,-3,2.2,'#8a2f4a');K.fire(G,9,0,0,1);K.smoke(G,9,2,0,{h:16,s:.7});K.fire(G,-9,0,6,.8);K.flag(G,-9,0,-3,'#a01c1c',10);K.flag(G,2,0,-4,'#a01c1c',10);
 const king=K.person(G,{type:'king',x:-3,z:5,face:.15});name(K,king,'אלכסנדר',4.5);king.act('point',15.4,16.6).act('idle',16.6,17.8).act('talk',17.8);
 [[-7,3,.8],[1.2,3,-.7],[-8,7,1.2],[3,6.4,-1]].forEach(([x,z,f],i)=>K.person(G,{type:i<2?'official':'greek',x,z,face:f,hold:i<2?'scroll':'spear'}).act(i<2?'talk':'idle',i));
 [[-16,24,-4,24],[14,18,4,-8],[-14,-8,12,-9],[18,2,6,22]].forEach(([x0,z0,x1,z1],i)=>K.person(G,{type:'greek',x:x0,z:z0,hold:i%2?'sack':'spear'}).path([[x1,z1]],{speed:2,pingpong:true,start:i*.5}));
 /* הכותים באים מדרום עם אספקה, משתחווים ומצביעים דרומה */
 const kc=['#7a6a3a','#5a6a52','#6a5a4a','#80603a','#4f5f4a'];
 for(let i=0;i<5;i++){const x=-7+i*2.5,z=11+(i%2)*1.8,P=K.person(G,{type:i==0?'elder':'man',col:kc[i],hold:i>2?'sack':null});
  keys(P,[[0,x+12,44+i*2],[13.2,x+12,44+i*2],[16.6,x,z,PI],[19.2,x,z,PI],[19.8,x,z+.3,0]]);P.act('bow',16.6,18.2).act('talk',18.2,19.4).act('point',19.6)}
 [0,1,2].forEach(i=>{const D=K.donkey(G,{load:true});keys(D,[[0,10+i*5,50+i*4],[13,10+i*5,50+i*4],[17.5,5+i*4,17+i*2]])});
 lab(K,G,'הכותים',-1,6.6,12,1.5,15.6);
 hills(K,G,[[120,40,36,30],[150,-60,44,40],[110,-175,40,32],[40,-188,36,26],[-60,-190,44,22],[130,95,30,22]],'#9a8a62');
 K.birds(8,70,30);
 return c=>{map.visible=c.t<9.4;G.visible=c.t>=15.2;if(c.t>=4.4)tok1.visible=false}});

/* =====================================================================================
   2 – אלכסנדר ושמעון הצדיק: חלום, הליכת לילה באבוקות, ופגישה בהנץ באנטיפטרס
   ===================================================================================== */
HAN.scene('a-meet',K=>{
 const night=sub(K,()=>K.sky({kind:'night'})),dawn=sub(K,()=>K.sky({kind:'dawn'}));
 K.ground('#8f7f58',420,{patch:'#7d744c'});ringHills(K,null,150,20,32,33,'#6f6648');
 K.box(null,'#b9a67c',0,0,0,230,.07,9.5);
 const pb=[];const R=K.rng(8);for(let i=0;i<150;i++){const s=.25+R()*.5;pb.push([-105+i*1.42,.12,(i%2?1:-1)*(5+R()*1.2),R()*3,s,s*.6,s])}boxes(K,K.root,'#8a7a58',pb);
 /* אנטיפטריס: חומה, בתים, מעיינות ודקלים */
 K.wall(null,[[-8,-34],[10,-30],[30,-34]],{h:6,t:1.6});
 [[-6,-42],[4,-40],[14,-41],[25,-43],[0,-52],[11,-54],[21,-55],[31,-52]].forEach((p,i)=>K.house(null,p[0],p[1],7,6,5+i%3*1.5,{ry:(i%3-1)*.25,col:['#cdb98e','#bfa97f','#d6c59c'][i%3]}));
 K.label(null,'אנטיפטרס',11,17,-42,3);
 K.water(null,-27,-24,22,11,.08);[[-39,-22],[-34,-33],[-18,-33],[-15,-19],[-37,-14],[36,-24],[43,-14]].forEach(p=>K.tree(null,'palm',p[0],p[1],1.15));
 [[18,-14],[26,-18],[58,-12],[70,13],[-46,-12],[48,16],[-32,17],[-88,-10]].forEach(p=>K.tree(null,'olive',p[0],p[1],1.25));
 K.rocks(null,10,38,12,16,.8);K.rocks(null,8,-22,13,10,.7);K.grass(null,90,-40,-14,-20,-9);
 /* חלום בדרך: אוהל, מדורה, והמלך יושב */
 const inn=spot(K,-72,-14);K.tent(inn,0,-5,2.1,'#8a2f4a');K.tent(inn,-11,-2,1.3,'#c9b488');K.fire(inn,6.4,0,3,.9);K.smoke(inn,6.4,2,3,{h:12,s:.5,n:7});
 K.box(inn,'#7a5230',0,0,2.6,3,.9,2.2);
 const sleep=K.person(inn,{type:'king',x:0,y:.9,z:2.6,face:.2}).act('sit',0);
 K.person(inn,{type:'greek',x:-5,z:5,face:.3,hold:['spear','shield']});K.person(inn,{type:'greek',x:4.6,z:7.4,face:-.5,hold:'spear'}).path([[-3,8.6]],{speed:1.2,pingpong:true});
 const glow=K.ball(inn,K.basic('#cfe0ff',{transparent:true,opacity:.3,depthWrite:false}),1,8.6,1,3.2);
 const sp=[];for(let i=0;i<9;i++)sp.push(K.ball(inn,K.basic('#fff6d8'),0,0,0,.13));
 K.anim(t=>{const k=seg(t,.4,1.4)*(1-seg(t,4,4.4));glow.visible=k>0;glow.scale.setScalar(3.2*k*(1+.07*Math.sin(t*3)));sp.forEach((m,i)=>{const a=i*.7+t*.9;m.visible=k>.2;m.position.set(1+Math.cos(a)*3.6,8.6+Math.sin(a*1.7)*1.8,1+Math.sin(a)*1.4)})});
 lab(K,inn,'חלום ואזהרה',1,13,1,1.5,.8,4.4);name(K,sleep,'אלכסנדר',4,1.1);
 /* שמעון הצדיק, בבגדי כהונה, עם חשובי ישראל ואבוקות */
 const shim=K.person(null,{type:'kg'});keys(shim,[[0,47,0,-HALF],[3.6,47,0],[13.2,5,0,-HALF]]);name(K,shim,'שמעון הצדיק',4.5,1.25);shim.act('idle',13.2,19).act('talk',20.6);
 for(let i=0;i<18;i++){const row=Math.floor(i/2),z=(i%2?2.5:-2.5)+(row%2?.4:-.3),x=3.4+row*2.7,P=K.person(null,{type:i%3==0?'kohen':'elder'});
  keys(P,[[0,47+x,z,-HALF],[3.6,47+x,z],[13.2+row*.12,5+x,z*(row<2?1.7:1),-HALF]]);if(i%3!=2)torch(K,P);else P.act('talk',1,3.6).act('raise',17.2,19)}
 /* אלכסנדר בא ממול: מרכבה, אבוקות ופמליה */
 const car=K.chariot(null,{rider:'king'});keys(car,[[0,-56,0,HALF],[7,-56,0],[14.4,-11,0,HALF]]);car.show(5.5,14.4);K.label(car.g,'אלכסנדר',0,6.6,-1,1.3);
 const car2=K.chariot(null,{x:-11,z:0,face:HALF});car2.show(14.4);
 for(let i=0;i<10;i++){const row=Math.floor(i/2),z=(i%2?3:-3),x=-5-row*2.8,P=K.person(null,{type:i<8?'greek':'official',hold:i>5&&i<8?['spear','shield']:null});
  keys(P,[[0,-56+x,z,HALF],[7,-56+x,z],[14.4,-11+x,z*1.15,HALF]]);if(i<6)torch(K,P);if(i>=6)P.act('point',16.8,19.6).act('talk',19.6);P.show(5.5)}
 [[-9,5.6],[-7,-5.4]].forEach(([x,z],i)=>{const P=K.person(null,{type:'official'});keys(P,[[0,x-45,z],[7,x-45,z],[14.4,x,z,HALF]]);P.act('raise',16.6,18).show(5.5)});
 const al=K.person(null,{type:'king'});keys(al,[[0,-10,2.9,HALF],[14.5,-10,2.9],[16.2,-1.6,.4,HALF]]);al.act('kneel',16.3,18.9).act('talk',18.9,20.4).act('point',20.4).show(14.4);name(K,al,'אלכסנדר',4.5,1.2);
 lab(K,null,'אלכסנדר ירד והשתחווה',1,9.4,0,1.5,16.4,19);lab(K,null,'דמותו מנצחת לפניו במלחמות',1,9.4,0,1.5,19.2);
 lab(K,null,'כל הלילה בדרך',22,12,-4,1.8,5,10.8);lab(K,null,'הנץ החמה',20,16,-8,2,11.8,15.4);
 K.birds(10,36,20);
 return c=>{const day=c.t>=11;night.visible=!day;dawn.visible=day;inn.visible=c.t<11}});

/* =====================================================================================
   2א – אלכסנדר בהר הבית (בדגם, מחוץ לסורג)
   ===================================================================================== */
HAN.scene('a-visit',K=>{
 const al=walker(K,null,'king',[[0,214,-57],[4,187,-57,-HALF],[17.6,187,-57],[22,208,-55]]);name(K,al,'אלכסנדר',4.6,1.1);
 al.act('raise',4.2,6.4).act('talk',6.4,8.8).act('idle',8.8,12).act('bow',12.4,15.6).act('wave',16,17.6);
 const sh=walker(K,null,'kg',[[0,210,-61.5],[3.6,183.6,-61.4,-HALF],[6.6,183.6,-61.4,1.1],[11,183.6,-61.4,1.1],[12,182.6,-60.4,2],[17.6,182.6,-60.4,1.6],[19,184,-62,HALF]]);name(K,sh,'שמעון הצדיק',5.6,1.1);
 sh.act('point',3.6,6.6).act('talk',6.8,11).act('point',12.8,15.6).act('wave',19);
 [[179.5,-66,.6],[178,-60,1.4],[179.5,-50.5,2.1],[176.5,-55,1.6]].forEach(([x,z,f],i)=>{const P=walker(K,null,'kohen',[[0,x+22,z],[3.8+i*.2,x,z,f]]);P.act(i==1?'bow':'idle',4.2,7).act('talk',7+i*.5,11).act('read',12,15.5).act('wave',17.4)});
 [[192,-61,'official'],[193,-53,'official'],[196,-58,'greek'],[197,-50,'greek'],[196,-65,'greek']].forEach(([x,z,t],i)=>{const P=walker(K,null,t,[[0,x+24,z],[4.2,x,z,-HALF],[17.8+i*.1,x,z],[22,x+19,z]]);P.act(i<2?'point':'idle',4.6,6.6).act(i<2?'talk':'idle',9,16)});
 /* שולחן הזהב: עבד מביא שק, והזהב נחשף */
 const tbl=K.prop(null,'table',183,0,-49.5,1);
 const sv=walker(K,null,'official',[[0,214,-48],[4.4,193,-48,-HALF],[8,193,-48],[10,185.2,-49.2,-HALF],[11.2,185.2,-49.2],[13,191,-47,-HALF]],{col:'#3a6a6a'});
 const sk=K.prop(sv.g,'sack',0,1.5,.75,1);K.anim(t=>{sk.visible=t<10.2});sv.act('carry',0,10.2).act('bow',10.2,11.2);
 const gd=[K.prop(null,'gold',183,1.6,-49.5,1.5),K.prop(null,'sack',181.9,1.6,-49.5,.9),K.prop(null,'sack',184.2,1.6,-49.3,.8)];K.anim(t=>gd.forEach((m,i)=>{m.visible=t>=10.2+i*.3}));
 lab(K,null,'זהב רב',183,5,-49.5,1,10.4,15.5);
 /* מגילת דניאל נפתחת */
 K.prop(null,'table',184,0,-56,.8).rotation.y=HALF;
 const parch=K.box(null,'#f4ead0',184,1.3,-56,1.5,.1,4),lines=[];for(let i=0;i<9;i++)lines.push(K.box(null,'#6a5236',183.4+(i%3)*.55,1.41,-57.5+Math.floor(i/3)*1.35,.12,.03,1));
 const r1=K.cyl(null,'#7a5230',184,1.2,-58,.2,1.9),r2=K.cyl(null,'#7a5230',184,1.2,-54,.2,1.9);[r1,r2].forEach(r=>{r.rotation.z=HALF;r.position.y=1.42});
 K.anim(t=>{const v=t>=11.4,k=.06+.94*K.ease(seg(t,11.6,13));parch.visible=r1.visible=r2.visible=v;parch.scale.z=4*k;r1.position.z=-56-2*k;r2.position.z=-56+2*k;lines.forEach((m,i)=>m.visible=v&&Math.abs(m.position.z+56)<2*k-.3)});
 lab(K,null,'ספר דניאל: האיל והצפיר',184,8,-55,1.25,12.6,17);
 lab(K,null,'שם לבני הכהנים: אלכסנדר',185,8,-57,1.25,8.4,11.8);
 lab(K,null,'הסורג',167,4.5,-44,1.1);
 for(let i=0;i<10;i++){const x=176+(i*13)%52,z=-100+(i%2?86:0)+(i*7)%14;K.person(null,{type:i%3?'man':'elder',x,y:0,z}).path([[x+(i%2?10:-9),z+(i%3-1)*6]],{speed:1.3,pingpong:true,start:i*.3})}
 K.smoke(null,-26,29,-43,{h:46,s:2.2,n:12,col:'#b8b4ac'});K.birds(9,150,80)},{temple:true});

/* =====================================================================================
   3א – בית הכנסת של אלכסנדריה
   ===================================================================================== */
HAN.scene('a-synag',K=>{
 K.sky({kind:'room'});K.hall(null,{w:100,d:78,h:28,col:'#e6dabd',floor:'#bda985'});
 const tiles=[];for(let i=-10;i<=10;i++)for(let j=-8;j<=8;j++)if((i+j)&1)tiles.push([i*4.6,.03,j*4.6,0,4.4,.05,4.4]);boxes(K,K.root,'#a89270',tiles);
 /* סטיו לפנים מסטיו */
 const cols=[];for(let z=-34;z<=34;z+=8.5){[-47,-43,43,47].forEach(x=>cols.push([x,0,z,0,1,1,1]))}for(let x=-35;x<=35;x+=10)cols.push([x,0,-35.4,0,1,1,1]);
 inst(K.root,K.column(null,0,0,19,'#f2ead6'),cols);
 [-47,-43,43,47].forEach(x=>{K.box(null,'#d8c9a4',x,19.4,0,2,1.4,72);K.box(null,'#d9a62e',x,20.8,0,2.2,.4,72)});K.box(null,'#d8c9a4',0,19.4,-35.4,90,1.4,2);K.box(null,'#d9a62e',0,20.8,-35.4,90,.4,2.2);
 /* נברשות */
 const lamps=[],cords=[];for(let x=-27;x<=27;x+=9)for(let z=-20;z<=12;z+=16){lamps.push([x,17,z,0,.7,.45,.7]);cords.push([x,22,z,0,.08,10,.08])}
 const lm=K.ball(null,K.basic('#ffd878'),0,0,0,1);inst(K.root,lm,lamps);boxes(K,K.root,'#6a5030',cords);
 /* 71 כיסאות זהב ו-71 זקנים */
 const seats=[];for(let i=0;i<31;i++)seats.push([-37.5+i*2.5,-30,0]);for(let j=0;j<20;j++){seats.push([-39.6,-25.5+j*2.45,HALF]);seats.push([39.6,-25.5+j*2.45,-HALF])}
 K.box(null,'#a8926a',0,0,-30,80,.6,3.4);[-39.6,39.6].forEach(x=>K.box(null,'#a8926a',x,0,-2.2,3.4,.6,50));
 inst(K.root,K.prop(null,'chair',0,0,0,1.25),seats.map(a=>[a[0],.6,a[1],a[2],1.25,1.25,1.25]));
 const amen=t=>Math.max(seg(t,7.2,7.6)*(1-seg(t,8.5,9)),seg(t,10,10.4)*(1-seg(t,11.3,11.8)));
 [['#6a5c48',0],['#51506a',1],['#4d6a8a',2]].forEach(([col,m])=>{const L=seats.filter((a,i)=>i%3==m).map(a=>[a[0]+Math.sin(a[2])*.5,0,a[1]+Math.cos(a[2])*.5,a[2]]);
  people(K,K.root,'elder',col,L,(i,t)=>{const k=amen(t);return{lean:k*.32,al:-.7-k*.5+Math.sin(t*1.3+i)*.06,ar:-.7-k*.5}})});
 /* קהל גדול, עד הכתלים */
 const crowd=[];for(let r=0;r<4;r++)for(let i=0;i<18;i++){const x=-30+i*3.5+(r%2)*1.2;if(Math.abs(x)<6&&r>1)continue;crowd.push([x,0,-23+r*3.7,Math.atan2(-x,24-r*3.7)])}
 [['#5a6a52',0],['#7a4a52',1],['#7a6a4a',2]].forEach(([col,m])=>people(K,K.root,'man',col,crowd.filter((a,i)=>i%3==m),(i,t)=>{const k=amen(t-(i%5)*.07);return{lean:k*.4+Math.sin(t*.9+i)*.02,al:-k*1.4,ar:-k*1.4}}));
 /* בימת עץ באמצע, והחזן מניף סודר */
 K.box(null,'#7a5230',0,0,-2,10,3,7);K.box(null,'#8f6238',0,3,-2,10.8,.35,7.8);K.box(null,'#6a4426',0,0,2.4,3.4,1,1.8);K.box(null,'#6a4426',0,0,2,3.4,2,1);
 const posts=[];for(let x=-5;x<=5;x+=2.5){posts.push([x,4.4,-5.6,0,.25,2,.25]);if(x)posts.push([x,4.4,1.6,0,.25,2,.25])}[-5,5].forEach(x=>posts.push([x,4.4,-2,0,.25,2,.25]));boxes(K,K.root,'#a8773f',posts);
 K.box(null,'#d9a62e',0,5.4,-5.6,10.4,.2,.3);[-5,5].forEach(x=>K.box(null,'#d9a62e',x,5.4,-2,.3,.2,7.4));
 const hz=K.person(null,{type:'elder',col:'#3a5a8a',x:0,y:3.35,z:-1.6,face:0});hz.act('read',0,6.4).act('wave',6.6,8.4).act('read',8.4,9.4).act('wave',9.4,11.4).act('talk',11.4);
 const sud=K.flag(null,1.4,5.2,-.8,'#ffffff',4.4);K.anim(t=>{const on=(t>=6.6&&t<8.4)||(t>=9.4&&t<11.4);sud.visible=on;sud.rotation.z=Math.sin(t*5.2)*.55;sud.rotation.y=Math.sin(t*2.6)*.4});
 lab(K,null,'החזן מניף סודר',0,12.6,-2,1.7,6.6,11.8);
 [[-16,-14],[0,-19],[17,-15]].forEach(([x,z])=>{lab(K,null,'אמן!',x,8,z,2.2,7.4,8.8);lab(K,null,'אמן!',x,8,z,2.2,10.2,11.7)});
 lab(K,null,'71 כיסאות זהב',-31,9,-24,1.8,1.6,6.6);
 /* בעלי האומנויות: כל אומנות יושבת יחד */
 const G=[[-26,6,'זהבים','#7a5a8a'],[-15,17,'כספים','#4d6a8a'],[0,20,'נפחים','#6f5a3a'],[15,17,'טרסיים','#8a5a3a'],[26,6,'גרדים (אורגים)','#5a6a52']];
 G.forEach(([x,z,n,col],gi)=>{K.box(null,'#8a2f2a',x,.05,z,10,.05,8);K.prop(null,'table',x,0,z,1.1);K.label(null,n,x,6.4,z,1.35);
  [[-3.4,-.6,HALF],[3.4,-.4,-HALF],[-1.8,-2.8,.35],[1.8,-2.8,-.35],[-2.2,2.6,2.6]].forEach(([dx,dz,f],i)=>{const P=K.person(null,{type:i==2?'elder':'man',col:i%2?col:null,x:x+dx,z:z+dz,face:f,hold:gi==2&&i<2?'axe':null});P.act(i<2?'work':i==4&&gi<4?'work':'talk',i*.4+gi*.2,gi==4&&i<2?16:1e9);if(gi==4&&i<2)P.act('wave',16,17.4).act(i?'talk':'point',17.4)});
  if(gi==0){K.prop(null,'gold',x-.8,1.76,z,.9);K.prop(null,'menorahGold',x+.9,1.76,z,.45)}
  if(gi==1){for(let i=0;i<5;i++)K.cyl(null,K.mat('#dfe4ea',{metalness:.5,roughness:.3}),x-1.6+i*.8,1.76,z+(i%2)*.4-.2,.28,.4+(i%3)*.2)}
  if(gi==2){K.box(null,'#3a3c42',x+2,0,z+2.4,1,1.2,.8);K.box(null,'#54575f',x+2,1.2,z+2.4,2,.45,.9);K.fire(null,x-.6,1.7,z,.45);for(let i=0;i<4;i++){const s=K.ball(null,K.basic('#ffd060'),0,0,0,.09);K.anim(t=>{const k=(t*2+i*.25)%1;s.position.set(x+2+Math.cos(i*2)*k*1.4,1.8+k*1.4-k*k*1.8,z+2.4+Math.sin(i*2)*k*1.4)})}}
  if(gi==3){[-1.2,0,1.2].forEach((d,i)=>K.prop(null,'pot',x+d,1.7,z,.75+i*.1));K.prop(null,'jug',x+2.6,0,z+1.6,1.2)}
  if(gi==4){const lx=x+.4,lz=z-4.4;[-1.9,1.9].forEach(d=>K.box(null,'#6a4426',lx+d,0,lz,.3,4.6,.3));K.box(null,'#6a4426',lx,4.4,lz,4.2,.3,.3);K.box(null,'#6a4426',lx,1.2,lz,4.2,.3,.3);
   const thr=[];for(let i=0;i<16;i++)thr.push([lx-1.65+i*.22,2.95,lz,0,.05,3,.05]);boxes(K,K.root,'#efe6cc',thr);const cloth=K.box(null,'#a0405a',lx,1.4,lz+.06,3.6,1,.08);const sh=K.box(null,'#8a5a2a',lx,2.6,lz+.12,.8,.16,.12);K.anim(t=>{cloth.scale.y=.6+seg(t,0,20)*1.3;cloth.position.y=1.4+cloth.scale.y/2;sh.position.set(lx+Math.sin(t*4)*1.4,1.5+cloth.scale.y,lz+.12)})}});
 /* עני בא, ומוצא מי שיעזור לו להתפרנס */
 const poor=K.person(null,{type:'man',col:'#8a7a62',hold:'staff'});keys(poor,[[0,6,38],[12.6,6,38],[16.6,24.4,11.2,2.75]]);poor.act('talk',16.6,19).act('bow',19).show(12.4);
 lab(K,poor.g,'עני',0,4.4,0,1.1,12.6,18.6);lab(K,null,'ומצא מי שיעזור לו להתפרנס',25,9,9,1.4,17.8);
 const giver=K.person(null,{type:'elder',col:'#5a6a52'});keys(giver,[[0,29,8.6,-1],[16.2,29,8.6],[17.4,25.6,10,-.9]]);giver.act('talk',3,16).act('pour',17.6);
 const gift=K.prop(null,'sack',25,1.7,10.5,.9);K.anim(t=>{gift.visible=t>=18.2;gift.position.x=25.4-seg(t,18.2,19)*.8})});

/* =====================================================================================
   3 – תרגום התורה: אסיפת הספרים ; 72 בתים ; יום קשה
   ===================================================================================== */
HAN.scene('a-translate',K=>{
 K.sky({kind:'day',r:600,solid:true});
 const map=sub(K,()=>{const M=K.map({kind:'world'});
  M.dot(29.9,31.2,'אלכסנדריה',{s:.9});const je=M.proj(35.23,31.78);M.dot(35.23,31.78,null,{s:.7});onMap(K,M,K.label(null,'ירושלים',je[0]+5,3,je[1],1.8));
  M.arrow([[23.7,37.9],[25.5,34.8],[29.4,31.6]],{col:'#2f4a9a',w:.3,from:.2,to:2.6,token:'ship'});
  M.arrow([[27,36.8],[30,34],[30.2,31.6]],{col:'#2f6a3a',w:.3,from:.5,to:2.8,token:'ship'});
  M.arrow([[35.1,31.8],[33,31.4],[30.4,31.15]],{col:'#b5391f',w:.34,from:1.4,to:3.9,token:'messenger'});
  const eg=M.proj(30,27.5);onMap(K,M,K.label(null,'מצרים',eg[0],4,eg[1],2.6))});
 /* הספרייה */
 const Lb=spot(K,230,0);land(K,spot(K,0,0,Lb,-.06),'#c9b58c','#b3a076',80,60,5);K.hall(Lb,{w:46,d:30,h:17,col:'#e3d4b0',floor:'#a8926a'});
 const shelf=[],scr=[],cols=['#f2e8cc','#e4d3a8','#d9c08a','#f7f0dc'];for(let y=2;y<=11;y+=2.25)shelf.push([0,y,-14,0,42,.25,1.4]);for(let x=-21;x<=21;x+=5.25)shelf.push([x,6.4,-14,0,.35,12,1.4]);
 boxes(K,Lb,'#6a4426',shelf);
 const R=K.rng(6);cols.forEach((col,ci)=>{const L=[];for(let k=0;k<4;k++)for(let i=0;i<24;i++)L.push([-20.4+i*1.72+ci*.4+R()*.1,2.55+k*2.25+(R()<.3?.35:0),-13.7,0,.36,.7+R()*.35,.36]);inst(Lb,K.cyl(Lb,col,0,0,0,1,1),L)});
 K.box(Lb,'#b9a37a',-9,0,-6,8,1,6);K.prop(Lb,'chair',-9,1,-7.4,1.5);
 const pt=K.person(Lb,{type:'king',x:-9,y:1.5,z:-6.6,face:.6}).act('sit',0,5.6).act('point',5.6);name(K,pt,'תלמי המלך',4.4,1.1);
 K.prop(Lb,'table',1,0,-5,1.7);for(let i=0;i<7;i++){const s=K.prop(Lb,'scroll',-1.6+(i%4)*1.7,2.75+Math.floor(i/4)*.5,-5.4+(i%3)*.5,1.2);K.anim(t=>{s.visible=t>4.4+i*.4})}
 for(let i=0;i<5;i++){const P=K.person(Lb,{type:'official',hold:'scroll'});keys(P,[[0,14+i*4,8],[3.4+i*.5,14+i*4,8],[5.4+i*.5,3+i*1.6,-2.6,PI]]);P.act('carry',3,6+i*.5).act('read',6+i*.5)}
 K.person(Lb,{type:'official',x:-3.4,z:-8.4,face:.4,hold:'scroll'}).act('read',0);K.person(Lb,{type:'elder',col:'#51506a',x:12,z:-10,face:PI}).act('work',0);
 K.torch(Lb,-18,0,-9);K.torch(Lb,18,0,-9);lab(K,Lb,'ספריית המלך',4,15,-12,1.8);
 /* 72 בתים נפרדים וזקן בכל אחד */
 const H=spot(K,-230,0);land(K,H,'#d6c498','#c2ae80',130,120,14);
 const walls=[],roofs=[],tables=[],sheets=[],elders=[],marks=[],paths=[];
 for(let r=0;r<8;r++)for(let col=0;col<9;col++){const x=(col-4)*8,z=(r-3.5)*8,last=r==7&&col==4;
  walls.push([x,1.7,z-2.5,0,5.6,3.4,.4],[x-2.8,1.2,z-.3,0,.4,2.4,4.6],[x+2.8,1.2,z-.3,0,.4,2.4,4.6]);roofs.push([x,3.6,z-1.9,0,6.1,.35,1.7]);
  tables.push([x,.65,z+.75,0,2.4,1.3,1]);sheets.push([x,1.34,z+.75,0,1.9,.08,.75]);if(!last)elders.push([x,0,z-.55,0]);
  for(let k=0;k<3;k++)marks.push([x-.15+(k==1?.2:0),1.4,z+.52+k*.22,0,1.3,.04,.08])}
 for(let r=0;r<9;r++)paths.push([0,.05,(r-4)*8+1.8,0,74,.05,1.6]);
 boxes(K,H,'#e8dcbc',walls);boxes(K,H,'#a8604a',roofs);boxes(K,H,'#7a5230',tables);boxes(K,H,'#fbf6e6',sheets);boxes(K,H,'#c2ac7e',paths);
 const marksIm=boxes(K,H,K.basic('#7a1f14'),marks);
 /* כתיבה: כל אחד בקצב משלו ; ברגע אחד כולם עוצרים, ואז כותבים יחד */
 const wr=(i,t)=>{if(t>=12.4&&t<13.6)return{lean:0,al:-.9,ar:-.9};const ph=t<12.4?i*1.7:0;return{lean:.2+Math.sin(t*1.1+ph)*.05,al:-1,ar:-1.15+Math.sin(t*5+ph)*.18}};
 ['#6a5c48','#51506a','#6a6a5a'].forEach((col,m)=>people(K,H,'elder',col,elders.filter((a,i)=>i%3==m),(i,t)=>wr(i*3+m,t)));
 const eli=K.person(H,{type:'kohen',x:0,z:27.45,face:0}).act('read',0);name(K,eli,'אלעזר הכהן',4.5,1.2);
 lab(K,H,'72 זקנים, כל אחד בבית לבדו',0,14,-4,3.2,7.5,13.4);lab(K,H,'כולם שינו אותם שינויים',0,12,12,2.6,14);
 const mess=[];for(let i=0;i<6;i++){const P=K.person(H,{type:'official',hold:i%2?'scroll':'jug'});P.x=-40+i*3;P.z=(i%6-3)*8+1.8;P.path([[40-i*4,P.z]],{speed:2.5+i*.3,pingpong:true});mess.push(P)}
 hills(K,H,[[-70,-76,30,20],[0,-88,34,16],[70,-74,30,22],[-88,0,26,18],[88,8,26,16]],'#b8a478');
 [[-44,-36],[44,-36],[-46,6],[46,12],[-44,36],[45,36],[-14,39],[18,40]].forEach(p=>K.tree(H,'palm',p[0],p[1],1.3));
 /* חכמים: יום קשה לישראל */
 const S=spot(K,0,230);land(K,S,'#a8966c','#958a5c',90,90,17);
 hills(K,S,[[-40,-46,26,20],[6,-54,34,28],[46,-40,24,18],[-52,4,20,16],[52,0,22,18]],'#7f7450');
 [[-12,-8],[13,-9],[-17,6],[18,5],[0,-16]].forEach((p,i)=>K.tree(S,'olive',p[0],p[1],1.4+i%2*.3));K.rocks(S,12,0,-8,26,.8);
 [[-5,0,1.2],[-3,-3,.5],[0,-4,0],[3,-3,-.5],[5,0,-1.2],[2.4,2.6,-2.3],[-2.4,2.8,2.3]].forEach(([x,z,f],i)=>K.person(S,{type:'elder',x,z,face:f}).act(i==2?'talk':'sit',0));
 const veil=K.ball(S,new T.MeshBasicMaterial({color:0x0c0f24,transparent:true,opacity:0,side:T.BackSide,depthWrite:false,fog:false}),0,6,0,48);
 K.anim(t=>{veil.material.opacity=.5*seg(t,17.6,20)});
 lab(K,S,'חכמים: יום קשה לישראל',0,8.4,-2,1.6,18.4);
 K.birds(6,80,40);
 return c=>{const t=c.t;map.visible=t<4;Lb.visible=t>=4&&t<7.5;H.visible=t>=7.5&&t<17.8;S.visible=t>=17.8;marksIm.visible=t>=14}});

/* =====================================================================================
   4 – ארבע מלכויות ושתי יריבות
   ===================================================================================== */
HAN.scene('a-kingdoms',K=>{
 K.sky({kind:'dusk',solid:true});const M=K.map({kind:'world'});
 const emp=M.area([[20,36.5],[24,36],[27,37],[36,36.5],[35,31],[31,31],[25,31.5],[25,23],[34,23],[35,29],[38,32],[47,30],[52,27],[60,26.5],[60,40],[53,39],[47,41],[41,41],[29,42],[20,42]],{col:'#6a2a9a',op:.45});
 const el=M.proj(41,34.5),empL=onMap(K,M,K.label(null,'ממלכת אלכסנדר',el[0],7,el[1],4));
 const bab=M.proj(44.4,32.5);M.dot(44.4,32.5,'בבל',{s:1});
 const kg=spot(K,bab[0],bab[1]+3.4);K.person(kg,{type:'king'}).g.scale.setScalar(1.8);K.label(kg,'אלכסנדר',0,8,0,2.2);onMap(K,M,kg);
 const flagG=spot(K,bab[0]+4,bab[1]+2),flag=K.flag(flagG,0,0,0,'#7a2a9a',8);onMap(K,M,flagG);
 /* שריו נלחמים */
 const war=sub(K,()=>{
  [[[44.4,32.5],[38,39.5],[30,40],[23.5,40.6],'#2f5ab0',2.8,5.8],[[40,34],[36,37.4],[33,39.6],[29,39.2],'#2f8a4a',3.4,6.2],[[22.8,39.5],[28,38],[34,37.6],[38.5,35.6],'#b5702a',4.2,7],[[31,29.5],[34,31],[36,33.4],[40,34.6],'#a02a2a',4.6,7.4]].forEach(a=>M.arrow(a.slice(0,4),{col:a[4],w:.42,from:a[5],to:a[6],token:'army'}))});
 /* ארבע ממלכות */
 const four=[[[20,36.6],[23.5,36],[23.4,38.5],[26,40.4],[25,42],[20,42]],'#2f5ab0','מוקדון ויוון',[21,43.4],
   [[26.4,37],[30,36.2],[36,36.8],[40,38],[41,41],[34,42],[28,41.2]],'#2f8a4a','אסיה הקטנה',[31.5,43.6],
   [[36.2,36.2],[40,38],[47,38],[54,37],[60,38],[60,27],[52,27.5],[47,30],[38,32],[36,33.4]],'#c4761f','סלוקוס – סוריה ובבל',[48,36.5],
   [[25,31.6],[31,31.4],[34.2,31.2],[35,29.5],[34,27.5],[34,23],[25,23]],'#b02a2a','תלמי – מצרים',[28.5,27]];
 for(let i=0;i<4;i++){const j=i*4,f=7.2+i*.55;M.area(four[j],{col:four[j+1],op:.6,from:f});const p=M.proj(four[j+3][0],four[j+3][1]);onMap(K,M,lab(K,null,four[j+2],p[0],5,p[1],i==3?3:2.7,f+.4))}
 /* המאבק על ארץ ישראל */
 const landA=[[34.25,31.2],[35.5,31],[35.95,32.2],[35.9,33.3],[35.15,33.3],[34.9,32.4]];
 M.area(landA,{col:'#f4e27a',op:.8,from:10.2});M.area(landA,{col:'#b02a2a',op:.85,from:15.2});
 const lp=M.proj(35.2,31.9),landL=onMap(K,M,lab(K,null,'ארץ ישראל',lp[0]-7.4,2.6,lp[1]-.6,1.6,10.4));
 let syr,syrTok;
 M.arrow([[31,29.8],[32.4,30.9],[34,31.1],[34.8,31.6]],{col:'#b02a2a',w:.3,from:10.6,to:12.2,token:'army'});
 syr=sub(K,()=>M.arrow([[36.4,36],[36.4,34.4],[35.8,33.2],[35.4,32.5]],{col:'#c4761f',w:.3,from:11,to:12.6,token:'army'}));syrTok=syr.children[syr.children.length-1];
 const clash=K.ball(null,K.basic('#fff0a0',{transparent:true,opacity:.7}),lp[0],1.6,lp[1]+.4,1);
 K.anim(t=>{const on=t>=12.4&&t<14.6;clash.visible=on;clash.scale.setScalar(.7+Math.abs(Math.sin(t*7))*.8)});onMap(K,M,clash);
 M.arrow([[35.6,32.6],[36.2,33.8],[36.6,35]],{col:'#8a5a1a',w:.24,from:14.2,to:16,token:null});
 M.arrow([[34.8,31.6],[35.3,32.2],[35.5,32.9]],{col:'#b02a2a',w:.3,from:14.4,to:15.8});
 const crG=spot(K,lp[0],lp[1]),cr=K.prop(crG,'crown',0,4.2,0,2.6);onMap(K,M,crG);K.anim(t=>{cr.visible=t>=15.4;cr.position.y=4+Math.max(0,1-seg(t,15.4,16.4))*5+Math.sin(t*2)*.2;cr.rotation.y=t});
 onMap(K,M,lab(K,null,'תלמי ניצח',lp[0],8.6,lp[1]-1,2,15.4));onMap(K,M,lab(K,null,'כמאה שנות שלטון',lp[0]-3,3,lp[1]+9,2,16.8));
 const ss=[[26,34],[22,34.6],[30,33]].map((p,i)=>{const q=M.proj(p[0],p[1]),s=K.ship(null,{x:q[0],z:q[1]});s.path([[q[0]+(i%2?-9:10),q[1]+(i-1)*2]],{speed:1.2,pingpong:true});s.g.scale.setScalar(.5);onMap(K,M,s.g);return s});
 return c=>{const t=c.t;kg.visible=t<2.8;flag.position.y=-5.5*K.ease(seg(t,1.8,3));emp.mesh.visible=t<7.2;empL.visible=t<6.6;war.visible=t>=2.8&&t<9.8;if(t>=14.2)syrTok.visible=false}});

/* =====================================================================================
   4א – המתייוונים והמוכס (בדגם): הכיכר הפתוחה בעיר דוד, והר הבית מעליה
   ===================================================================================== */
HAN.scene('a-tax',K=>{
 const TX=44,TZ=566,f=K.floor(TX,TZ);                 /* שולחן המס */
 /* התרבות היוונית מתפשטת: שורת עמודים (משוערת) עולה בצפון הכיכר, ודגלים מתנוספים */
 const base=Math.max(K.floor(6,532),K.floor(30,532));
 const fd=spot(K,18,532,null,base);K.box(fd,'#c2ae86',0,-4,0,28,4.4,8);
 const gk=spot(K,18,532,null,base+.4);K.box(gk,'#efe9da',0,0,-2.6,25,9,.8);
 [-10.5,-3.5,3.5,10.5].forEach(x=>{K.cyl(gk,'#f6f1e4',x,0,1.4,.75,9);K.box(gk,'#e8e0ca',x,8.6,1.4,2,.5,2)});
 const beam=K.box(gk,'#e8e0ca',0,9.1,-.4,27,1.3,5.8),trim=K.box(gk,'#2f5ab0',0,9.5,2.55,27,.55,.1);
 const fl=[[1,540],[34,536],[-4,556]].map(([x,z],i)=>K.flag(null,x,null,z,i==2?'#c9a040':'#2f5ab0',10));
 K.anim(t=>{const k=K.ease(seg(t,.6,4.2));gk.scale.y=.04+.96*k;beam.visible=trim.visible=k>.9;fl.forEach((q,i)=>{q.visible=t>1.2+i*.8})});
 /* יהודים נמשכים אחריה ומחליפים לבוש */
 [[44,548,18,538,2.8],[52,562,24,539,3.1],[40,536,29,541,2.4]].forEach(([x0,z0,x1,z1,fc],i)=>{const k=[[0,x0,z0],[3+i*.5,x1+4,z1+3],[5.2+i*.5,x1,z1,fc]];
  const A=K.person(null,{type:'man'});keys(A,k);A.show(0,3.4+i*.5);const B=K.person(null,{type:'official',col:['#e8e0d0','#7a3a6a','#cfd6e0'][i]});keys(B,k);B.act(i==1?'point':'talk',5.4).show(3.4+i*.5)});
 lab(K,null,'מתייוונים',22,base+14,540,2.4,3.6,8);
 /* דוכנים בצד הכיכר, מוכרים וקונים */
 [[72,548],[74,563],[8,584]].forEach(([x,z],i)=>{const G=at(K,x,z),s=x>40?-1:1;[-1.7,1.7].forEach(d=>K.box(G,'#6a4426',0,-1,d,.2,4.8,.2));const a=K.box(G,['#a0405a','#4d6a8a','#c09040'][i],s*.8,3.7,0,2.6,.12,4.2);a.rotation.z=s*.22;
  K.prop(G,'table',s*1.1,0,0,.75).rotation.y=HALF;[-.9,0,.9].forEach((d,k)=>K.prop(G,k==1?'sack':'jug',s*1.1,1.2,d,.65));
  K.person(null,{type:'man',x:x-s*.9,z,face:s*HALF}).act('talk',i);K.person(null,{type:i==1?'elder':'man',x:x+s*3.4,z:z+.6,face:-s*HALF,hold:i==2?'jug':null}).act(i%2?'point':'talk',i*1.3)});
 /* שולחן המס, יוסף בן טוביה, הסופר והחיילים */
 const tb=spot(K,TX,TZ,null,f);K.prop(tb,'table',0,0,0,1.4);K.box(tb,'#8a2f2a',0,-.4,-.4,6.4,.5,5);
 const jo=K.person(null,{type:'official',col:'#7a3a6a',x:TX,z:TZ-2.4,face:0});name(K,jo,'יוסף בן טוביה',4.7,1.15);jo.act('read',0,6).act('point',6,7.6).act('read',7.6,9).act('point',9,10.4).act('talk',10.4,12).act('point',12,14).act('talk',14);
 K.person(null,{type:'official',x:TX+3.6,z:TZ-1.8,face:-.6,hold:'scroll'}).act('read',0);
 K.prop(tb,'scroll',-1.8,2.25,.2,1);const coins=K.prop(tb,'gold',1.2,2.2,0,1);K.anim(t=>{coins.scale.setScalar(.4+seg(t,6.4,15)*1.7)});
 [[-5.6,-3.2,.5],[6.4,-3.2,-.6],[-6.6,3.4,1.2],[7.4,3.8,-1.3]].forEach(([x,z,fc],i)=>K.person(null,{type:'greek',x:TX+x,z:TZ+z,face:fc,hold:i<2?['spear','shield']:'spear'}));
 lab(K,null,'חיילים מצרים',TX+8,f+7,TZ-2,1.1,6.4,11.4);
 /* התור: כל אחד מניח שק והולך */
 for(let i=0;i<6;i++){const pay=6+i*1.6,z0=TZ+3,k=[[0,TX,z0+i*3.1,PI]];for(let j=0;j<i;j++){const a=6+j*1.6+.4;k.push([a,TX,z0+(i-j)*3.1,PI],[a+1,TX,z0+(i-j-1)*3.1,PI])}
  k.push([pay+.7,TX,z0,PI],[pay+1.9,TX+4.6,z0+3.2],[pay+6.4,TX+3,z0+22]);
  const P=K.person(null,{type:i==3?'elder':'man'});keys(P,k);P.act('carry',0,pay).act('bow',pay,pay+.7);
  const s=K.prop(P.g,'sack',0,1.55,.75,.95);const on=K.prop(tb,'sack',[-2,-.9,1.9,2.7,-2.2,-3.2][i],i<3?2.2:0,(i<3?0:1.7+(i%2)*.8),.95);K.anim(t=>{s.visible=t<pay+.3;on.visible=t>=pay+.3})}
 lab(K,null,'מס כבד על העם',TX,f+11,TZ+8,1.8,9.4);
 /* אחרי התור: עוד אנשים ממתינים ונאנחים */
 [[33,578,2.2],[35.5,581,2.6],[31,574,1.8],[53,579,-2.5],[55.5,576,-2]].forEach(([x,z,fc],i)=>K.person(null,{type:['man','elder','man','boy','man'][i],x,z,face:fc,hold:i%2?null:'sack'}).act(i%2?'talk':'point',9.6+i*.4,13).act('bow',14.6+i*.2));
 /* עוברים ברחוב: עולים מדרום, ויוצאים צפונה אל כיוון ההר */
 [[0,30,712,40,604],[1,34,690,44,610]].forEach(([i,x0,z0,x1,z1])=>K.person(null,{type:i?'elder':'man',x:x0,z:z0,hold:i?'staff':'jug'}).path([[x1,z1]],{speed:6+i,start:i*.8}));
 [[0,40,534,-24,462],[1,46,522,-8,488]].forEach(([i,x0,z0,x1,z1])=>K.person(null,{type:i?'boy':'man',x:x0,z:z0,hold:i?null:'sack'}).path([[x1,z1]],{speed:3.4,pingpong:true}));
 const D=K.donkey(null,{x:16,z:600,load:true});D.path([[30,520],[10,498]],{speed:3.4});K.person(null,{type:'man',x:13,z:604,hold:'staff'}).path([[27,524],[7,502]],{speed:3.4});
 K.birds(9,50,-16,30,540);
 return c=>{JER.clearPath(c,[[30,720],[40,600],[30,520],[10,498]],14);JER.clearPath(c,[[40,534],[-24,462]],16);JER.clearPath(c,[[46,522],[-8,488]],14)}},{temple:true,ground:true});

/* =====================================================================================
   4ב – המלך שנעצר (בדגם: עזרת נשים ושער ניקנור). הנפילה עצמה אינה מוצגת: אור, והפמליה נסוגה
   ===================================================================================== */
HAN.scene('a-gate',K=>{
 const ZM=-57.5;
 const kg=walker(K,null,'king',[[0,98,ZM],[4.6,41,ZM,-HALF],[7.2,41,ZM],[10.2,22,ZM,-HALF]]);name(K,kg,'תלמי הרביעי',4.6,1.3);kg.act('talk',4.8,6.2).act('point',6.2,7.2);kg.show(0,11);
 [[4,-3.6,'official'],[4,3.6,'official'],[7.6,-2,'greek'],[7.6,2,'greek'],[10.6,0,'official']].forEach(([dx,dz,t],i)=>{
  const P=walker(K,null,t,[[0,98+dx,ZM+dz],[4.6,41+dx,ZM+dz,-HALF],[7.4,41+dx,ZM+dz],[10.4,25+dx*.8,ZM+dz],[10.9,25+dx*.8,ZM+dz],[12,23+(i%3)*1.8,ZM+dz*.55,-HALF],[13.6,23+(i%3)*1.8,ZM+dz*.55],[18,66+dx,ZM+dz*.8]]);
  P.act('point',5,6).act('raise',10.8,11.4).act('kneel',12,13.6)});
 /* הכהנים מנסים לעצור, ואחר כך זזים הצידה */
 [[27,-3.2,13,-3,7],[27,3.2,13,3,7.2],[29,0,22,-7.4,7.6],[23,-6,19,-8.6,7.8],[23,6,19,8.6,8],[19.4,1.6,19,5.4,8.2]].forEach(([x,dz,x2,dz2,go],i)=>{
  const P=walker(K,null,'kohen',[[0,13,ZM+dz*.3,HALF],[1.6+i*.15,13,ZM+dz*.3],[4+i*.15,x,ZM+dz,HALF],[go,x,ZM+dz,HALF],[go+1.6,i<2?20:x2,ZM+(i<2?dz*2.8:dz2),HALF]]);
  P.act(i%3==2?'kneel':'raise',4.2+i*.15,go).act(i%2?'talk':'point',9,10.6).act('raise',13.4)});
 lab(K,null,'הכהנים מנסים לעצור',27,24,ZM,1.8,4.4,8.4);lab(K,null,'המלך נעצר',24,27,ZM,2.2,12.2);
 /* אור מן השמים */
 const mb=new T.MeshBasicMaterial({color:0xfff3c8,transparent:true,opacity:0,depthWrite:false,fog:false}),mg=mb.clone();
 const beam=K.cyl(null,mb,22,13,ZM,4.2,70),core=K.cyl(null,mg,22,13,ZM,2.4,70),halo=K.ball(null,mb.clone(),22,16,ZM,5.6);
 K.anim(t=>{const k=seg(t,10,10.9)*(1-seg(t,12.6,13.8));mb.opacity=.42*k;mg.opacity=.6*k;halo.material.opacity=.55*k;beam.visible=core.visible=halo.visible=k>0;halo.scale.setScalar(5.6*(1+.08*Math.sin(t*9)))});
 for(let i=0;i<14;i++){const left=i%2,x=60+(i%7)*7,z=ZM+(left?-22-(i%3)*5:22+(i%3)*5);const P=walker(K,null,i%3?'man':'elder',[[0,x,z,Math.atan2(30-x,ZM-z)],[24,x,z]]);P.act(i%2?'point':'talk',3+i*.2,9).act('raise',11+i*.1,14).act('bow',14)}
 K.smoke(null,-26,29,-43,{h:46,s:2.2,n:12,col:'#b8b4ac'});K.birds(8,100,70)},{temple:true});

/* =====================================================================================
   5 – אנטיוכוס השלישי: פניאס ← ירושלים ; שער פתוח, ומנחות לבית המקדש
   ===================================================================================== */
HAN.scene('a-antiochus',K=>{
 const S=K.stage([0,3000,0],{sky:'day',to:5.8});let M,egTok,syTok;          /* המפה: במה נפרדת גבוה מעל הדגם */
 const landA=[[34.3,31.25],[35.45,31],[35.85,32.2],[35.9,33.28],[35.15,33.28],[34.9,32.4]];
 /* מפת ארץ ישראל: השטח האמיתי של מודל הארץ (K.map land) */
 M=S.map({kind:'land'},{w:70});
 const m0=M.proj(0,0),m1=M.proj(1,1),mapY=(x,z)=>M.height((x-m0[0])/(m1[0]-m0[0]),(z-m0[1])/(m1[1]-m0[1]));
 const onLand=(o,dy)=>{S.anim(()=>{o.position.y=mapY(o.position.x,o.position.z)+dy});return o};      /* גובה מעל השטח בכל פריים */
 /* החלקה של דרך לנקודות צפופות, כדי שחץ המפה יעלה וירד עם ההרים */
 const dense=(pts,k=6)=>{const out=[],n=pts.length;for(let i=0;i<n-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n-1,i+2)];
  for(let j=0;j<k;j++){const u=j/k;out.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*u+(2*a[m]-5*b[m]+4*c[m]-d[m])*u*u+(3*b[m]-a[m]-3*c[m]+d[m])*u*u*u)))}}out.push(pts[n-1]);return out};
 const lift=o=>{const y0=o.mesh.position.y;S.anim(()=>{o.mesh.position.y=y0+M.height(35.3,32.2)});return o};   /* שטח צבוע: בגובה ההרים שבמרכזו */
 const a0=lift(M.area(landA,{col:'#b02a2a',op:.4}));lift(M.area(landA,{col:'#d07a1a',op:.7,from:3.6}));S.anim(t=>{a0.mesh.visible=t<4});
 const t0=M.proj(34.55,32.15);onLand(lab(S,null,'שלטון תלמי',t0[0]-7,3,t0[1],2.6,0,3.6),3);onLand(lab(S,null,'שלטון סוריה',t0[0]-7,3,t0[1],2.6,4),3);
 const BN=[35.6942,33.2483],JR=[35.2345,31.7785];                    /* פניאס וירושלים: כמו ברשימת המקומות של src/eretz.js */
 M.dot(BN[0],BN[1],'פניאס',{s:1});M.dot(JR[0],JR[1],'ירושלים',{s:1.1});
 const sy=sub(S,()=>M.arrow(dense([[36.35,33.58],[36.1,33.45],[35.75,33.28]]),{col:'#c4761f',w:.55,from:.2,to:1.8,token:'army'}));syTok=sy.children[sy.children.length-1];
 const eg=sub(S,()=>M.arrow(dense([[35.55,33.05],[35.05,32.75],[34.75,32],[34.4,31.35],[34.05,31.1]]),{col:'#b02a2a',w:.4,from:1.9,to:4.4,token:'army'}));egTok=eg.children[eg.children.length-1];
 M.arrow(dense([BN,[35.5,32.6],[35.25,32.2],[35.2345,31.84]]),{col:'#c4761f',w:.5,from:2.6,to:5.6,token:'king'});
 const sp=M.proj(36.1,33.5);onLand(S.label(null,'מסוריה',sp[0]-1,6,sp[1]-1,2),6);
 /* ירושלים (בדגם): שער העין שבעיר דוד נפתח, והזקנים והכהנים יוצאים לקבל את המלך */
 einGate(K,t=>K.ease(seg(t,6,7.4)));
 [[0,0],[1,-3.2],[2,3.2],[3,-5.6],[4,5.6],[5,-1.6],[6,1.6]].forEach(([i,dz])=>{const z=1118+dz,x=240-Math.abs(dz)*.9-(i>4?3.4:0),P=K.person(null,{type:i==0||i==5?'kohen':'elder'});
  keys(P,[[0,205-Math.abs(dz)-(i>4?4:0),1117+dz*.45],[6.7+i*.08,207-Math.abs(dz)-(i>4?4:0),1117+dz*.45],[7.6+i*.08,220,1117+dz*.45],[8.8+i*.08,x,z,HALF]]);P.act('bow',9,10.4).act(i%2?'talk':'raise',10.4,12)});
 const h=K.horse(null,{col:'#e8e0d0',rider:'king'});keys(h,[[0,322,1112,-HALF],[5.8,322,1112],[9,250,1119,-HALF]]);K.label(h.g,'אנטיוכוס השלישי',0,7,0,1.5);
 for(let i=0;i<8;i++){const dz=i%2?4.4:-4.4,r=Math.floor(i/2)*4.4,P=K.person(null,{type:i<4?'official':'greek',hold:i>=4?['spear','shield']:null});keys(P,[[0,328+r,1112+dz],[5.8,328+r,1112+dz],[9.4,257+r,1119+dz*1.2,-HALF]]);if(i<4)P.act(i%2?'talk':'point',9.6+i*.2);P.show(0,12)}
 [[230,1100],[235,1096],[240,1102],[232,1138],[238,1141],[244,1137],[229,1143],[246,1099]].forEach(([x,z],i)=>K.person(null,{type:['man','elder','man','boy'][i%4],x,z,face:Math.atan2(244-x,1119-z)}).act(i%3?'wave':'cheer',7.4+(i%4)*.3).show(0,12));
 K.flag(null,226,null,1099,'#e8dfc8',11);K.flag(null,226,null,1140,'#e8dfc8',11);
 lab(K,null,'ירושלים מקבלת את המלך',222,K.floor(220,1118)+22,1117,2.6,8.2,11.4);
 /* הר הבית (בדגם): שליחי המלך מביאים מנחות עד הסורג, והכהנים מקבלים אותן ומעלים לעזרה */
 [[-46,0],[-40,1],[-32,2],[-25,3],[-18,4],[-10,5]].forEach(([x,i])=>{const jug=i%2==0,z1=43+(i%3)*1.4,go=14.2+i*.12;
  const O=K.person(null,{type:'official',col:'#3a6a6a'});keys(O,[[0,x-2,72+(i%2)*5],[11.4,x-2,72+(i%2)*5],[13.8+i*.08,x,z1,PI],[go+1,x,z1,PI],[18,x-3,z1+14]]);O.act('carry',11,go).act('bow',go,go+1).show(11);
  const o1=K.prop(O.g,jug?'jug':'sack',0,1.6,.8,1.1);
  const P=K.person(null,{type:'kohen'});keys(P,[[0,x,23],[11.6,x,23],[13.8,x,z1-3.4,0],[go,x,z1-3.4,0],[go+.8,x,z1-3.4,PI],[18,x+(x<-27?-1:1),17]]);P.act('raise',13,13.8).act('carry',go).show(11);
  const o2=K.prop(P.g,jug?'jug':'sack',0,1.6,.8,1.1);K.anim(t=>{o1.visible=t<go;o2.visible=t>=go})});
 const W=K.wagon(null,{x:6,z:88,face:PI,draft:'ox',load:true});W.path([[2,56]],{speed:7,start:11.4});W.show(11);
 K.person(null,{type:'official',x:10,z:90,hold:'staff'}).path([[6,57]],{speed:7,start:11.4}).show(11);
 for(let i=0;i<6;i++){const x=-58+(i%3)*3.4,z=70+Math.floor(i/3)*3.6,sh=K.sheep(null,x,z,1.1);keys(sh,[[0,x,z],[11.6+i*.15,x,z],[16+i*.15,x+3,z-24]]);sh.show(11)}
 K.person(null,{type:'official',col:'#3a6a6a',x:-60,z:76,face:PI,hold:'staff'}).path([[-56,52]],{speed:5,start:11.8}).show(11);
 [[-70,52],[-74,56],[-68,60],[-76,48],[-64,66],[22,48],[26,54],[20,60],[30,46]].forEach(([x,z],i)=>K.person(null,{type:['man','elder','man','boy'][i%4],x,z,face:Math.atan2(-24-x,44-z)}).act(i%2?'point':'talk',12.4+(i%4)*.5).show(11));
 [[-90,110,-20,96],[40,104,-30,128],[-6,132,-60,118]].forEach(([x0,z0,x1,z1],i)=>K.person(null,{type:i?'man':'elder',x:x0,z:z0}).path([[x1,z1]],{speed:4,pingpong:true}).show(11));
 lab(K,null,'מנחות לבית המקדש',-26,21,38,1.8,12.4);lab(K,null,'הסורג',9,5,25,1.1,13.4);
 K.smoke(null,-26,29,-43,{h:46,s:2.2,n:12,col:'#b8b4ac'});
 K.birds(8,60,-130,250,1100);K.birds(8,110,70);
 return c=>{clearGate(c);if(c.t>=2.7)syTok.visible=false;if(c.t>=4.6)egTok.visible=false}},{temple:true,ground:true});

/* =====================================================================================
   6 – המקדש בשלוותו (בדגם): העבודה, המנורה, והמתייוונים נשלחים לאחור
   ===================================================================================== */
HAN.scene('a-peace',K=>{
 avodah(K);
 /* בהיכל: כהן ליד המנורה */
 const m=walker(K,null,'kohen',[[0,-128,-57],[5.4,-124,-56],[7.8,-120.7,-53.1,.66]],{hold:'jug',hf:()=>22});m.act('pour',7.7,10);
 K.person(null,{type:'kohen',x:-122,y:22,z:-61,face:-HALF}).path([[-138,-61]],{speed:1.6,pingpong:true,start:2});
 /* בשער: יוחנן כהן גדול והמתייוונים */
 const yo=walker(K,null,'kg',[[0,158,-57.5,HALF],[8.6,158,-57.5],[10.8,164.4,-57.5,HALF]]);name(K,yo,'יוחנן הכהן הגדול',4.6,1.1);yo.act('raise',11.6,14).act('point',14);
 [[163,-62],[163,-53],[162,-65],[162,-50]].forEach(([x,z],i)=>{const P=walker(K,null,'kohen',[[0,158.4,z,HALF],[9+i*.2,158.4,z],[11.4+i*.2,x+.6,z,HALF]]);if(i>1)P.act('point',12.4)});
 [[173,-57.5],[176,-53],[176,-62],[179,-56],[180,-60.6]].forEach(([x,z],i)=>{const P=walker(K,null,'official',[[0,x+34,z+(i%2)*3],[8,x+34,z+(i%2)*3],[11.8+i*.15,x,z,-HALF],[13.6+i*.1,x,z,-HALF],[17.4+i*.1,x+20,z+(i%2?5:-5)]],{col:['#e8e0d0','#7a3a6a','#cfd6e0','#3a6a6a','#d8c8a8'][i]});P.act('talk',11.8,12.8).act('point',12.8,13.6);if(!i)lab(K,P.g,'מתייוונים',0,4.6,0,1.1,11,17)});
 lab(K,null,'המנורה דולקת',-119,28.4,-51,.8,6,10);
 for(let i=0;i<8;i++){const x=185+(i*11)%40,z=-100+(i%2?84:0)+(i*7)%12;K.person(null,{type:i%3?'man':'elder',x,y:0,z}).path([[x+(i%2?10:-9),z+(i%3-1)*6]],{speed:1.3,pingpong:true,start:i*.3})}
 K.birds(10,100,70)},{temple:true});

/* =====================================================================================
   7 – יאסון ומנלאוס (בדגם, למרגלות הר הבית). המבנה סגור; בלי שום פעילות בתוכו
   ===================================================================================== */
HAN.scene('a-jason',K=>{
 const BY=-31.5;                                   /* גובה המשטח של המבנה */
 const hf=(x,z)=>(x>-8&&x<48&&z>380&&z<418)?BY:floorY(x,z);
 const man=(type,k,o={})=>walker(K,null,type,k,Object.assign({hf},o));
 /* שליח המלך מביא את רצון אנטיוכוס */
 const hs=K.horse(null,{rider:'messenger'});keys(hs,[[0,96,346],[3.4,50,358,-.9]],FH);K.label(hs.g,'שליח המלך אנטיוכוס',0,7.4,0,2);
 [[40,352],[36,358],[38,365],[44,368],[32,350],[33,364],[46,354],[29,357]].forEach(([x,z],i)=>{const P=man(['man','elder','man','boy'][i%4],[[0,x-12,z+(i%3)*3],[2.4+i*.1,x,z,Math.atan2(50-x,358-z)],[8.4,x,z],[10.6,x-26-(i%3)*3,z+8+(i%4)*3]]);P.act(i%2?'talk':'point',3.2,6)});
 /* יאסון קונה את הכהונה בכסף */
 K.prop(null,'table',54,floorY(54,374),374,1.4);
 const of=man('official',[[0,57,374,-HALF],[30,57,374]],{col:'#3a6a6a'});name(K,of,'פקיד המלך',4.4,1);of.act('read',4,6.8).act('point',8,9.6).act('talk',9.6,12);
 const ya=man('official',[[0,36,374],[3.4,36,374],[5.6,51,374,HALF],[8.8,51,374],[10.4,40,380,2]],{col:'#e8e0d0'});name(K,ya,'יאסון',4.4,1.3);ya.act('talk',5.6,6.4).act('bow',6.4,7.4).act('talk',7.4,8.8).act('point',10.6,15);
 [0,1,2].forEach(i=>{const s=K.prop(null,'sack',54-i*.2,floorY(54,374)+2.2,373+i*.9,.9);const co=i==1?K.prop(null,'gold',53.4,floorY(54,374)+2.2,374,1):null;K.anim(t=>{s.visible=t>=6.2+i*.5;if(co)co.visible=t>=7})});
 lab(K,null,'הכהונה נקנית בכסף',54,floorY(54,374)+9,374,1.5,6.4,9.2);
 [[61,370],[61,378]].forEach(([x,z])=>man('greek',[[0,x,z,-HALF],[30,x,z]],{hold:['spear','shield']}));
 /* המבנה "בסגנון יוון" עולה שורה אחר שורה */
 K.box(null,'#a8987a',20,BY-18,399,56,18,38);K.box(null,'#bcab88',20,BY-.5,399,57,.5,39);
 const courses=[];for(let i=0;i<6;i++){const g=spot(K,20,400,null,BY+i*2),col=i%2?'#ddd2b8':'#cfc2a2';K.box(g,col,0,0,-10,38,1.95,1.4);K.box(g,col,-18.3,0,0,1.4,1.95,18.6);K.box(g,col,18.3,0,0,1.4,1.95,18.6);K.box(g,col,0,0,10,38,1.95,1.4);courses.push(g)}
 const roof=spot(K,20,400,null,BY+12);K.box(roof,'#a8604a',0,0,0,41,1,25);K.box(roof,'#b97052',0,1,0,36,1.4,19);K.box(roof,'#efe9da',0,-1,12.4,41,1,2.2);
 const cg=spot(K,20,412.6,null,BY);const cl=[];for(let i=0;i<9;i++)cl.push([-17.6+i*4.4,0,0,0,1,1,1]);inst(cg,K.column(cg,0,0,10.6,'#f6f1e4'),cl);
 const door=K.box(null,'#4a3320',20,BY,410.75,5,7,.2);
 const sc=[],pl=[];for(let x=-2;x<=42;x+=7.3){sc.push([x,BY+7,414.6,0,.35,14,.35]);sc.push([x,BY+7,385,0,.35,14,.35])}for(let y=4;y<=12;y+=4){pl.push([20,BY+y,414.6,0,45,.25,1.2]);pl.push([20,BY+y,385,0,45,.25,1.2])}
 const sg=spot(K,0,0);boxes(K,sg,'#8a6236',sc);boxes(K,sg,'#a87c48',pl);
 K.anim(t=>{const n=Math.floor(seg(t,9.2,14.2)*6+1e-6);courses.forEach((g,i)=>g.visible=i<n);const k=K.ease(seg(t,11.6,14));cg.visible=k>0;cg.scale.y=.05+.95*k;roof.visible=t>=14.4;door.visible=n>=4;sg.visible=t>=8.6&&t<16});
 lab(K,null,'בניין בסגנון יוון (משוער)',20,BY+21,405,3,11.2);
 for(let i=0;i<6;i++){const x=-4+i*9.4,P=K.person(null,{type:'man',x,y:floorY(x,422),z:426,hold:'stone'});P.path([[x+(i%2?4:-4),420]],{speed:2.4,pingpong:true,start:i*.3});P.show(8.4,15.4)}
 [[0,415],[15,415],[31,415]].forEach(([x,z],i)=>{const P=K.person(null,{type:'man',x,y:BY+4.2,z:414.6,face:PI,hold:i==1?'axe':null}).act('work',i*.4);K.anim(t=>{P.g.visible=t>=9.6&&t<14.4})});
 /* מנלאוס: כלי זהב יוצאים מאוצר המקדש אל שליחי המלך, ברחבת הר הבית */
 const me=walker(K,null,'official',[[0,-14,118],[15,-14,118],[20,2,166,0],[22,8,172]],{col:'#7a3a6a'});name(K,me,'מנלאוס',4.6,1.4);me.show(13.6);
 const gm=K.mat('#f0c040',{metalness:.55,roughness:.3});
 for(let i=0;i<7;i++){const x=-20+(i%2)*5,z=108-i*5.5,a=14.4+i*.3,P=walker(K,null,'man',[[0,x,z],[a,x,z],[a+4.6,4+(i%2)*3,172-i*2.4],[a+5.6,10+(i%3)*3,177-i*1.5,.4]]);P.act('carry',0);P.show(13.4);
  const v=i%3==0?K.prop(P.g,'gold',0,1.9,.85,1.15):i%3==1?K.cyl(P.g,gm,0,1.7,.85,.42,1):K.cone(P.g,gm,0,1.7,.85,.55,.9);K.anim(t=>{v.visible=t<a+4.9});
  const on=K.prop(null,i%2?'gold':'pot',18+(i%3-1)*1.2,2.4,178+i*.8,1.3);K.anim(t=>{on.visible=t>=a+4.9})}
 K.prop(null,'wagon',18,0,181,1.5);K.donkey(null,{x:18,z:189,face:0});
 [[25,176],[25,186],[12,191]].forEach(([x,z])=>K.person(null,{type:'greek',x,z,face:-HALF,hold:'spear'}));
 lab(K,null,'מאוצר המקדש אל המלך',-8,13,130,2,15.4);
 /* עוברים ושבים */
 for(let i=0;i<8;i++){const x=-44+i*4,z=350+(i*17)%40,P=man('man',[[0,x-8,z],[11,x,z+14],[22,x-10,z+6]])}
 K.birds(10,160,60)},{temple:true});

/* =====================================================================================
   8 – המלך חוזר ממצרים
   ===================================================================================== */
HAN.scene('a-egypt',K=>{
 /* המפות: במה נפרדת גבוה מעל הדגם (פעם אחת בתחילת התחנה, ופעם כשהמלך חוזר) */
 const S=K.stage([0,3000,0],{sky:'day'});
 const M=S.map({kind:'world'});
 const tag=(g,text,lon,lat,dx,y,dz,h,from)=>{const p=M.proj(lon,lat);return onMap(S,M,lab(S,g,text,p[0]+dx,y,p[1]+dz,h,from))};
 tag(null,'מצרים',30,28,0,4,0,2.8);M.dot(35.23,31.78,null,{s:.8});tag(null,'ירושלים',35.23,31.78,5.4,3,0,1.8);tag(null,'סוריה',38,36.4,0,4,0,2.6);
 const m1=sub(S,()=>{M.arrow([[36.4,36],[36,34],[34.4,31.3],[31.6,30.8]],{col:'#c4761f',w:.45,from:.2,to:2.6,token:'king'});
  M.arrow([[22.5,38.6],[26,34.5],[29.6,31.8]],{col:'#7a2a9a',w:.35,from:1.4,to:3.8,token:'ship'});
  tag(null,'אנטיוכוס',34,29.4,-6,5,-1,1.8,1.6);tag(null,'שליח רומאי',24,35,0,5.6,0,1.8,1.8)});
 const m2=sub(S,()=>{M.arrow([[31.6,30.8],[32.8,31.1],[34.3,31.3],[35.15,31.75]],{col:'#b02a2a',w:.4,from:11.5,to:13.4,token:'army'});
  tag(null,'המלך חוזר בכעס',33,29.8,0,4,0,1.8,11.7)});
 /* ---- 1. שמועה בכיכר שבעיר דוד (בדגם) ---- */
 const fq=K.floor(40,560);
 const runner=K.person(null,{type:'man',col:'#3a7a5a'});keys(runner,[[0,31,606],[4.8,31,606],[6.2,39,567,PI]]);runner.act('raise',6.2,7).act('point',7,8.6).show(4.8,8.6);
 const folk=[[33,563],[35,558],[40,556],[45,559],[47,565],[28,556],[25,561],[52,557],[55,563],[33,571],[46,572],[22,567],[58,569],[51,573]];
 folk.forEach(([x,z],i)=>{const P=K.person(null,{type:['man','elder','man','boy'][i%4]}),toR=Math.atan2(39-x,567-z),toM=Math.atan2(46-x,538-z),late=(i%5)*.12;
  keys(P,[[0,x,z,toR+(i%2?.9:-.9)],[5.8+late,x,z,toR],[7.2+late,x,z,toM],[8.6,x+(46-x)*.22,z-6,toM]]);
  P.act(i%2?'talk':'point',4.8,5.8+late).act(i%3?'talk':'raise',5.8+late,7.4+late).act(i%2?'point':'raise',7.4+late);P.show(4.8,8.6)});
 const me0=K.person(null,{type:'official',col:'#7a3a6a'});keys(me0,[[0,46,538,0],[7.6,46,538,0],[8.6,52,527]]);name(K,me0,'מנלאוס',4.6,1.3);me0.show(4.8,8.6);
 [-1,1].forEach(d=>{const P=K.person(null,{type:'official'});keys(P,[[0,46+d*3,537,d*-.3],[7.8,46+d*3,537],[8.6,51+d*2.6,527]]);P.show(4.8,8.6)});
 lab(K,null,'שמועה: המלך מת',39,fq+11,564,1.8,5.4,7.4);lab(K,null,'העם מגרש את מנלאוס',42,fq+13,550,1.9,7.4,8.6);
 /* ---- 2. מנלאוס יוצא משער העין, והעם מאחוריו (בדגם) ---- */
 einGate(K);
 const me=K.person(null,{type:'official',col:'#7a3a6a'});keys(me,[[0,218,1117,HALF],[8.6,218,1117,HALF],[11.4,258,1127]]);name(K,me,'מנלאוס',4.6,1.3);me.show(8.6,11.4);
 [-1,1].forEach((d,i)=>{const P=K.person(null,{type:'official'});keys(P,[[0,213,1117+d*3,HALF],[8.6,213,1117+d*3,HALF],[11.4,251-i*2,1126+d*4]]);P.show(8.6,11.4)});
 for(let i=0;i<12;i++){const r=Math.floor(i/4),z=1111+(i%4)*3.9,x=198-r*5,P=K.person(null,{type:['man','elder','man','boy'][(i+r)%4]});
  keys(P,[[0,x,z,HALF],[8.6,x,z,HALF],[10.4+r*.15,x+27-r*1.5,z+(i%4-1.5)*.8,HALF]]);P.act(i%2?'point':'raise',10.4+r*.15);P.show(8.6,11.4)}
 lab(K,null,'העם מגרש את מנלאוס',222,K.floor(220,1118)+20,1117,2.2,8.9,11.4);
 /* ---- 3. הצבא חוזר מדרום, אל ירושלים (בדגם) ---- */
 const army=K.army(null,{n:3000,style:'greek',x:-240,z:2150,face:PI,wide:48,front:10});keys(army,[[0,-240,2150,PI],[13.8,-240,2150],[16.4,-218,2066]]);army.show(13.8,16.4);
 const kr=K.horse(null,{col:'#2b1d14',rider:'king'});keys(kr,[[0,-244,2136,PI],[13.8,-244,2136],[16.4,-222,2052]]);kr.show(13.8,16.4);K.label(kr.g,'אנטיוכוס',0,8,0,3);
 lab(K,null,'ירושלים',-60,K.floor(-60,900)+90,900,22,13.8,16.4);
 /* ---- 4. עשן עולה מן העיר, והצבא ברחובותיה (בדגם; בלי כל פגיעה נראית) ---- */
 const smk=[[-56,640],[0,704],[118,520],[-20,505],[78,1010],[150,478]].map(([x,z],i)=>K.smoke(null,x,K.floor(x,z)+9,z,{h:70+(i%3)*14,s:4.2+(i%2),n:10,col:i%2?'#55504a':'#6a645c'}));
 K.anim(t=>smk.forEach((q,i)=>{q.visible=t>=16.4+i*.25&&t<18.8}));
 const town=K.army(null,{n:800,style:'greek',x:42,z:592,face:PI,wide:36,front:8});keys(town,[[0,42,592,PI],[16.4,42,592],[18.8,40,548]]);town.show(16.4,18.8);
 lab(K,null,'המלך פוגע בעיר',30,fq+44,540,6,16.8,18.8);
 [[30,552],[50,548],[24,540],[58,538],[40,534],[18,548],[64,556]].forEach(([x,z],i)=>K.person(null,{type:['man','elder','man','boy'][i%4],x,z}).path([[x+(i%2?-34:-46),z-40-(i%3)*8]],{speed:12+(i%3),start:16.4+i*.08}).show(16.4,18.8));
 /* ---- 5. כלי הזהב יוצאים מבית המקדש אל העגלה (בדגם) ---- */
 const gm=K.mat('#f0c040',{metalness:.55,roughness:.3});
 const WX=-8,WZ=68,wg=at(K,WX,WZ);K.prop(wg,'wagon',0,0,0,1.4);K.donkey(null,{x:WX,z:WZ+6.6,face:0}).show(18.8);K.anim(t=>{wg.visible=t>=18.8});
 for(let i=0;i<7;i++){const x=[-43,-27,-11][i%3],z0=24+Math.floor(i/3)*3,a=18.8+i*.22,P=K.person(null,{type:'greek'});
  keys(P,[[0,x,z0,0],[a,x,z0],[a+1.9,WX-5+(i%3)*1.5,WZ-6+(i%2)*3],[a+2.6,WX-9-(i%3)*2.4,WZ+1+(i%3)*2.6,HALF]]);P.act('carry',0,a+1.9).show(18.8);
  const v=i%3==0?K.prop(P.g,'gold',0,1.9,.85,1.25):i%3==1?K.cyl(P.g,gm,0,1.7,.85,.46,1.05):K.cone(P.g,gm,0,1.7,.85,.6,.95);
  const on=K.prop(wg,i%2?'gold':'pot',(i%3-1)*1.1,2.3,-2.4+i*.8,1.2);K.anim(t=>{v.visible=t<a+1.9;on.visible=t>=a+1.9})}
 const king=K.person(null,{type:'king',x:-30,z:60,face:2.2});name(K,king,'אנטיוכוס',4.6,1.3);king.act('point',19,20.4).act('talk',20.4).show(18.8);
 [[-49,40,.3],[-3,38,-.3],[8,64,-1.8]].forEach(([x,z,fc])=>K.person(null,{type:'greek',x,z,face:fc,hold:['spear','shield']}).show(18.8));
 [[-52,56],[-56,60],[-50,64],[-58,53]].forEach(([x,z],i)=>K.person(null,{type:i<2?'kohen':'elder',x,z,face:Math.atan2(-20-x,46-z)}).act('bow',19.4+i*.3).show(18.8));
 lab(K,null,'כלי בית המקדש נלקחים',-22,23,40,1.9,19.2);
 K.birds(8,60,-130,250,1110);
 return c=>{const t=c.t,m=t<4.8||(t>=11.4&&t<13.8);S.root.visible=m;m1.visible=t<11.4;m2.visible=t>=11.4;
  JER.hide(c,'akra');                                   /* החקרא עדיין לא נבנתה */
  clearGate(c);JER.clearPath(c,[[30,720],[40,600]],14);JER.clearPath(c,[[40,524],[56,510]],12);JER.clearPath(c,[[40,540],[-12,490]],34);
  JER.zoom(c,t>=13.8&&t<16.4?42:55)}},{temple:true,ground:true});

/* =====================================================================================
   הסיור
   ===================================================================================== */
HAN.tour({id:'chan-a-before',name:'לפני הגזירה',src:'החוברת "ימי החנוכה בהלכה ובאגדה", עמ\' 13–25; יומא סט ע"א; מגילה ט ע"א; יוסף בן מתתיהו, קדמוניות יב',steps:[
{n:'0א',title:'מי הם היוונים',
 text:'רחוק מארץ ישראל, בארץ יוון, חיו אנשים שאהבו חכמה ויופי, כברכת נח ליפת. אבל זה היה יופי מבחוץ: הם עבדו אלילים.',
 src:'החוברת, עמ\' 13–15',codes:['ב13','ב14','ב15'],tag:'🏛️ ארץ יוון',dur:19,era:'T0',scene:'a-greece',
 card:['יון היה בנו של יפת (בראשית י)','אתונה: אומנות ומדע · ספרטה: עיר צבאית · מוקדון: בצפון','ר\' יהודה הלוי על חכמת יוון: "פרחים בלי פרי"'],
 cam:[{t:0,pos:[-16,98,68],tgt:[-17,0,-4],to:{pos:[-24,82,54],tgt:[-27,0,-9]}},
  {t:4.2,pos:[-40,42,18],tgt:[-47,0,-14],to:{pos:[-48,28,6],tgt:[-49,0,-17]},dive:[23.72,37.97]},
  {t:8,pos:[268,15,28],tgt:[257,3,-8],to:{pos:[250,10,16],tgt:[258,3,-6]}},
  {t:12.6,orbit:{at:[260,6,-20],r:42,h:7,from:20,to:146}}]},
{n:'0ב',title:'אלכסנדר והסוס',
 text:'למלך פיליפ היה סוס שאיש לא הצליח לרכוב עליו. בחלום נאמר לו שמי שירכב עליו ימלוך אחריו. בנו הצעיר, אלכסנדר, רכב עליו.',
 src:'החוברת, עמ\' 15–16',codes:['ב15','ב16'],tag:'🐎 אלכסנדר והסוס',dur:20,era:'T0',scene:'a-horse',
 card:['פיליפ: מלך מוקדון, אביו של אלכסנדר','לפי החוברת אלכסנדר היה אז בן 15','מראה החצר והכלוב: משוער'],
 cam:[{t:0,pos:[6,22,38],tgt:[0,3,-6],to:{pos:[14,13,22],tgt:[7,2.5,-6]}},
  {t:4.5,pos:[-4,11,10],tgt:[-12,6,-13],to:{pos:[-7,11,7],tgt:[-12,6.5,-13]}},
  {t:8.6,pos:[17,12,21],tgt:[3,2.5,-2],to:{pos:[13,9,15],tgt:[7,2.5,-3]}},
  {t:12.8,pos:[6,18,38],tgt:[-2,2,2],to:{pos:[-14,13,30],tgt:[-3,2,3]}}]},
{n:'1',title:'ירושלים והמקדש',
 text:'זו ירושלים, ובמרכזה בית המקדש. הכהנים עובדים את עבודתם.',
 src:'פתיחה לסיור (ימי שמעון הצדיק: יומא סט ע"א, אבות א)',codes:['ח27','ח40'],tag:'🏙️ ירושלים',dur:16,era:'T0',scene:'a-jeru',
 card:['סוף ימי פרס, ימי שמעון הצדיק','צורת הבית בימים ההם אינה ידועה לנו','מראה העיר: משוער'],
 hop:{from:[22.5,40.8,'ארץ יוון'],to:[35.23,31.775,'ירושלים']},
  cam:[{t:0,orbit:{at:[0,10,0],r:580,h:300,r2:430,h2:220,from:56,to:22}},
  {t:6,pos:[78,2,414],tgt:[20,-25,332],to:{pos:[54,-12,386],tgt:[18,-28,326]}},
  {t:10.6,pos:[8,50,-4],tgt:[-34,19,-48],to:{pos:[1,40,-8],tgt:[-28,21,-38]}}]},
{n:'1א',title:'מסע הכיבושים',
 text:'אלכסנדר יצא עם ארבעים אלף לוחמים נגד פרס. ערי החוף נכנעו, ועל צור צר שבעה חודשים. הכותים, ששנאו את היהודים, עזרו לו, וביקשו להחריב את בית המקדש.',
 src:'החוברת, עמ\' 16–17',codes:['ב16','ב17'],tag:'⚔️ מסע אלכסנדר',dur:22,era:'T0',scene:'a-campaign',
 count:{label:'לוחמים (משוער):',from:40000,to:40000,of:false},
 card:['40,000 לוחמים, לפי החוברת','ניצח באיסוס; צור נצורה 7 חודשים','המסלול על המפה ומראה צור: משוער'],
 cam:[{t:0,pos:[-26,84,54],tgt:[-27,0,-8],to:{pos:[-16,62,40],tgt:[-17,0,-9]},rise:[35.23,31.775]},
  {t:4.4,pos:[-10,36,28],tgt:[-10,0,-1],to:{pos:[-12,27,29],tgt:[-11,0,4]},dive:[35.19,33.2733]},
  {t:9.4,pos:[-498,40,28],tgt:[-501.5,.8,1.4],to:{pos:[-500,28,19]}},
  {t:12.4,pos:[-505,26,17],tgt:[-502,.8,1.4],to:{pos:[-500,22,15],tgt:[-500.5,.8,1.4]},dive:[35.212,33.2733]},
  {t:15.2,pos:[288,15,38],tgt:[268,2.5,6],to:{pos:[280,11,34],tgt:[267,2.5,8]}},
  {t:19,pos:[278,10,32],tgt:[267,2.5,8],to:{pos:[272,8,26],tgt:[266,3,9]}}]},
{n:'2',title:'אלכסנדר ושמעון הצדיק',
 text:'בדרך חלם אלכסנדר חלום והוזהר. שמעון הצדיק לבש בגדי כהונה והלך כל הלילה לקראתו, עם חשובי ישראל ואבוקות. כשעלה הבוקר נפגשו. אלכסנדר ירד ממרכבתו והשתחווה, ואמר שדמותו של זה מנצחת לפניו במלחמותיו.',
 src:'יומא סט ע"א; החוברת, עמ\' 17–18',codes:['ב17','ב18','ח27'],tag:'🔥 הפגישה בהנץ',dur:22,era:'T0',hour:6.6,scene:'a-meet',
 card:['לפי הגמרא: כשהגיע לאנטיפטרס זרחה חמה ופגעו זה בזה','לפי יוסף בן מתתיהו קיבל אותו ידוע הכהן הגדול; אנו לפי הגמרא'],
 cam:[{t:0,pos:[-60,10,10],tgt:[-70,5,-13],to:{pos:[-65,8,6],tgt:[-71.5,4.5,-13]}},
  {t:4.4,pos:[54,12,30],tgt:[50,2.5,0],to:{pos:[24,12,28],tgt:[22,2.5,0]}},
  {t:11,pos:[-2,24,56],tgt:[0,4,-8],to:{pos:[-4,15,36],tgt:[-1,3,-2]}},
  {t:15.6,pos:[-6,9,21],tgt:[-3,2.8,0],to:{pos:[5,6.5,15],tgt:[1.5,3,0]}}]},
{n:'2א',title:'אלכסנדר בהר הבית',
 text:'הראו לאלכסנדר את בית המקדש והוא ברך את ה\'. הוא ביקש להשאיר זכר. הכהנים הסבירו שאסור להציב פסל, והציעו: כל הבנים שייוולדו השנה לכהנים ייקראו אלכסנדר. הראו לו בספר דניאל את נבואת האיל והצפיר, והוא יצא שמח.',
 src:'החוברת, עמ\' 18–19',codes:['ב18','ב19'],tag:'📜 בהר הבית',dur:22,era:'T0',scene:'a-visit',
 card:['המלך מוצג מחוץ לסורג (משוער)','במקום זכר אסור: בני הכהנים של אותה שנה ייקראו אלכסנדר','הוא תרם זהב רב','דניאל פרק ח: האיל – מדי ופרס; הצפיר – מלך יוון'],
 cam:[{t:0,pos:[232,15,-40],tgt:[170,13,-57],to:{pos:[216,12,-43],tgt:[168,12,-57]}},
  {t:5.6,pos:[184,9,-33],tgt:[185,2.8,-57],to:{pos:[189,8,-36],tgt:[184,2.8,-56]}},
  {t:11.4,pos:[172,12,-45],tgt:[185,2.2,-56.5],to:{pos:[173,10,-62],tgt:[185,2.2,-56]}},
  {t:16.6,pos:[170,17,-30],tgt:[194,3,-57],to:{pos:[168,22,-28],tgt:[198,3,-57]}}]},
{n:'3א',title:'בית הכנסת של אלכסנדריה',
 text:'באלכסנדריה שבמצרים היה בית כנסת מפואר, ובו שבעים ואחד כיסאות זהב. הוא היה גדול כל כך, שהיו מניפים סודר כדי שהקהל ידע לענות אמן. בעלי כל אומנות ישבו יחד, וכך מצא עני מי שיעזור לו להתפרנס.',
 src:'סוכה נא ע"ב; החוברת, עמ\' 20–21',codes:['ב20','ב21'],tag:'🏛️ אלכסנדריה',dur:22,era:'T1',scene:'a-synag',
 card:['71 כיסאות זהב כנגד 71 זקנים','ישבו לפי אומנות: זהבים, כספים, נפחים, טרסיים וגרדים','מראה האולם: משוער'],
 hop:{from:[35.23,31.775,'ירושלים'],to:[29.9,31.2,'אלכסנדריה']},
  cam:[{t:0,pos:[0,38,62],tgt:[0,3,-9],to:{pos:[-10,28,46],tgt:[-5,3,-11]}},
  {t:4.6,pos:[-14,12,-2],tgt:[-36,3,-24],to:{pos:[-21,11,-9],tgt:[-35,3,-28]}},
  {t:6.8,pos:[9,13,24],tgt:[0,6,-6],to:{pos:[-9,14,22],tgt:[0,5.5,-8]}},
  {t:11.8,pos:[-28,15,34],tgt:[-19,2,9],to:{pos:[12,15,40],tgt:[10,2,13]}},
  {t:16.4,pos:[34,11,30],tgt:[22,2.8,9],to:{pos:[31,9,24],tgt:[24,2.8,9]}}]},
{n:'3',title:'תרגום התורה',
 text:'תלמי המלך אסף ספרים, וביקש את התורה ביוונית. הוא הושיב שבעים ושניים זקנים בבתים נפרדים, ובראשם אלעזר הכהן. ה\' נתן בלבם, וכולם שינו אותם שינויים. חכמים אמרו שהיום הזה היה קשה לישראל.',
 src:'מגילה ט ע"א; החוברת, עמ\' 21–22',codes:['ב21','ב22','ח29'],tag:'📜 תרגום התורה',dur:22,era:'T1',scene:'a-translate',
 card:['תלמי השני; לפי החוברת כבר נאספו לספרייתו 995 ספרים','72 זקנים ב־72 בתים','מראה הספרייה והבתים: משוער'],
 cam:[{t:0,pos:[-20,58,50],tgt:[-22,0,4],to:{pos:[-24,40,42],tgt:[-22,0,7]},dive:[29.9,31.2],rise:[29.9,31.2]},
  {t:4,pos:[242,15,27],tgt:[227,4,-6],to:{pos:[233,11,18],tgt:[225,3.5,-7]}},
  {t:7.5,pos:[-196,52,72],tgt:[-230,0,-2],to:{pos:[-222,58,62],tgt:[-230,0,1]}},
  {t:11,pos:[-221,9,43],tgt:[-230,2,27],to:{pos:[-237,8,41],tgt:[-230,2,26]}},
  {t:13.8,pos:[-246,22,57],tgt:[-231,1,16],to:{pos:[-213,20,55],tgt:[-229,1,15]},leave:true},
  {t:17.8,pos:[9,10,250],tgt:[0,2.5,229],to:{pos:[-5,8,245],tgt:[0,2.5,229]}}]},
{n:'4',title:'ארבע מלכויות ושתי יריבות',
 text:'אלכסנדר מת צעיר. שריו נלחמו שנים רבות, והממלכה נחלקה לארבע, כנבואת דניאל. תלמי ממצרים וסלוקוס מסוריה נלחמו על ארץ ישראל. תלמי ניצח, ובניו משלו בה כמאה שנה.',
 src:'החוברת, עמ\' 20',codes:['ב20'],tag:'🗺️ ארבע מלכויות',dur:20,era:'T1',scene:'a-kingdoms',
 card:['אלכסנדר מת לפני גיל 33; כ־25 שנות מלחמה','ארבע ממלכות, כנבואת דניאל (פרק ח)','הקרב המכריע: 301 לפני הספירה, ותלמי ניצח','גבולות הממלכות: משוערים'],
 cam:[{t:0,pos:[-2,112,72],tgt:[-3,0,0],to:{pos:[4,98,62],tgt:[2,0,0]},rise:[35.23,31.775]},
  {t:2.8,pos:[-6,104,66],tgt:[-7,0,-1],to:{pos:[-10,96,60],tgt:[-10,0,0]}},
  {t:9.8,pos:[-12,44,42],tgt:[-12,0,4],to:{pos:[-13,28,32],tgt:[-12,0,7]}},
  {t:16.6,pos:[-14,32,36],tgt:[-13,0,9],to:{pos:[-20,46,48],tgt:[-16,0,6]}}]},
{n:'4א',title:'המתייוונים והמוכס',
 text:'תרבות יוון התפשטה, ויהודים שנמשכו אחריה כונו מתייוונים. אחד מהם, יוסף בן טוביה, קיבל את גביית המסים והכביד על העם.',
 src:'החוברת, עמ\' 22–23',codes:['ב22','ב23'],tag:'💰 המוכס',dur:18,era:'T1',scene:'a-tax',
 card:['בימי תלמי השלישי','יוסף בן טוביה לקח את גביית המסים מהכהן הגדול, בליווי חיילים מצרים','מקום הכיכר בעיר דוד ומבנה העמודים: משוער','צורת הבית בימים ההם אינה ידועה לנו'],
 hop:{from:null,to:[35.23,31.775,'ירושלים']},
  cam:[{t:0,pos:[70,-8,694],tgt:[26,-40,510],to:{pos:[62,-30,628],tgt:[24,-47,530]}},
  {t:6,pos:[66,-46,588],tgt:[43,-55,567],to:{pos:[60,-48,583],tgt:[43,-55,566]}},
  {t:11.4,pos:[27,-48,578],tgt:[45,-56,567],to:{pos:[31,-50,574],tgt:[45,-56,566]}},
  {t:14.6,pos:[72,-36,616],tgt:[36,-54,552],to:{pos:[84,-22,646],tgt:[30,-48,530]}}]},
{n:'4ב',title:'המלך שנעצר',
 text:'תלמי הרביעי רצה להיכנס אל המקדש. הכהנים ניסו לעצור אותו, והוא פרץ בכוח, ומשמים נפל והתעלף.',
 src:'החוברת, עמ\' 23',codes:['ב23'],tag:'✋ המלך נעצר',dur:18,era:'T1',scene:'a-gate',
 card:['תלמי הרביעי, אחרי שניצח בקרב','הנפילה עצמה אינה מוצגת','המקום המדויק בדגם: משוער'],
 cam:[{t:0,pos:[112,34,-36],tgt:[48,12,-57],to:{pos:[86,28,-40],tgt:[34,13,-57]}},
  {t:4.8,pos:[50,23,-37],tgt:[24,12,-57.5],to:{pos:[46,21,-76],tgt:[23,12,-57.5]}},
  {t:9.8,pos:[70,27,-48],tgt:[20,19,-57.5],to:{pos:[60,24,-52],tgt:[20,18,-57.5]}},
  {t:13.8,pos:[88,32,-34],tgt:[38,9,-57],to:{pos:[100,34,-34],tgt:[52,8,-57]}}]},
{n:'5',title:'אנטיוכוס השלישי',
 text:'הארץ עברה לידי מלכי סוריה. בתחילה כיבדו את בית המקדש.',
 src:'החוברת, עמ\' 24; קדמוניות יב, ג',codes:['ב24','י3'],tag:'👑 שלטון סוריה',dur:18,era:'T2',scene:'a-antiochus',
 card:['קרב פניאס, ליד מקורות הירדן','אנטיוכוס השלישי; תושבי ירושלים קיבלו אותו (יוסף בן מתתיהו)','מקום קבלת הפנים ומראה המנחות: משוער','צורת הבית בימים ההם אינה ידועה לנו'],
 cam:[{t:0,pos:[8,3076,48],tgt:[6,3000,-15],to:{pos:[2,3054,46],tgt:[2,3000,-1]},dive:[35.23,31.775],rise:[35.23,31.775]},
  {t:5.8,pos:[520,-60,1330],tgt:[205,-150,1100],to:{pos:[440,-90,1270],tgt:[215,-156,1105]}},
  {t:8.2,pos:[286,-148,1154],tgt:[232,-164,1118],to:{pos:[272,-154,1148],tgt:[232,-165,1118]}},
  {t:11.4,pos:[44,38,168],tgt:[-34,18,20],to:{pos:[28,30,128],tgt:[-32,17,26]}},
  {t:14,pos:[2,14,66],tgt:[-27,6,36],to:{pos:[-6,13,60],tgt:[-29,7,32]}}]},
{n:'6',title:'המקדש בשלוותו',
 text:'יוחנן הכהן הגדול שמר על טהרת הבית, והרחיק ממנו את המתייוונים.',
 src:'החוברת, עמ\' 24; קדמוניות יב, ג, ד',codes:['ב24','י4'],tag:'🕎 שמירת הבית',dur:18,era:'T2',scene:'a-peace',
 card:['יוחנן כהן גדול שמר על הבית','לפי יוסף בן מתתיהו נאסר על זר להיכנס לתחום המקדש','צורת הבית בימים ההם אינה ידועה לנו'],
 cam:[{t:0,pos:[8,50,-4],tgt:[-38,19,-58],to:{pos:[2,40,-10],tgt:[-32,20,-48]}},
  {t:5.4,pos:[-108,28,-59],tgt:[-118,24.8,-52],to:{pos:[-110.5,27,-57.5],tgt:[-118.5,24.6,-52]}},
  {t:10,pos:[186,11,-33],tgt:[170,2.8,-57],to:{pos:[183,9,-39],tgt:[171,2.8,-57]}},
  {t:14.6,pos:[158.5,19,-31],tgt:[180,2,-57],to:{pos:[159,25,-23],tgt:[184,2,-57]}}]},
{n:'7',title:'יאסון ומנלאוס',
 text:'מלך חדש, אנטיוכוס, רצה שכל העמים ינהגו כיוונים. יאסון, אחיו של הכהן הגדול, קנה את הכהונה בכסף, והקים לא רחוק מהר הבית מגרש משחקים כמנהג יוון. אחריו בא מנלאוס, ושילם למלך מאוצר המקדש.',
 src:'החוברת, עמ\' 24–25, 72; קדמוניות יב, ה, א',codes:['ב24','ב25','ב72','י5'],tag:'🪙 כהונה בכסף',dur:22,era:'T3',scene:'a-jason',
 run:c=>{c.set(GRP.pAkr,'visible',false)},
 card:['המלך: אנטיוכוס הרביעי','מקום המבנה משוער, ליד הר הבית; הוא מוצג סגור','לפי החוברת יאסון החזיק בכהונה שלוש שנים'],
 cam:[{t:0,pos:[132,30,452],tgt:[34,-30,356],to:{pos:[108,6,420],tgt:[42,-30,358]}},
  {t:5,pos:[68,-18,398],tgt:[50,-29,372],to:{pos:[62,-21,392],tgt:[51,-29.5,373]}},
  {t:9,orbit:{at:[20,-27,399],r:70,h:24,from:34,to:-28}},
  {t:14.8,pos:[34,20,182],tgt:[-14,5,92],to:{pos:[44,13,204],tgt:[6,4,166]}}]},
{n:'8',title:'המלך חוזר ממצרים',
 text:'אנטיוכוס נלחם במצרים. בירושלים נפוצה שמועה שמת, והעם גירש את מנלאוס. המלך חזר בכעס, פגע בעיר ובאנשיה, ובזז את בית המקדש.',
 src:'החוברת, עמ\' 25; קדמוניות יב, ה, ב',codes:['ב25','י38'],tag:'⚠️ המלך חוזר',dur:22,era:'T3',scene:'a-egypt',
 card:['לפי יוסף בן מתתיהו הרומאים הכריחו אותו לעזוב את מצרים','מספר חייליו אינו ידוע; הגוש על המסך משוער','מקום המאורעות בדגם: משוער','צורת הבית בימים ההם אינה ידועה לנו'],
 cam:[{t:0,pos:[-20,3062,50],tgt:[-24,3000,2],to:{pos:[-24,3046,44],tgt:[-24,3000,5]},dive:[35.23,31.775],rise:[35.23,31.775]},
  {t:4.8,pos:[70,-30,624],tgt:[36,-50,550],to:{pos:[62,-40,600],tgt:[38,-53,553]}},
  {t:7,pos:[62,-42,590],tgt:[42,-52,548],to:{pos:[58,-41,584],tgt:[44,-51,540]}},
  {t:8.6,pos:[292,-147,1108],tgt:[224,-162,1117],to:{pos:[286,-150,1112],tgt:[232,-166,1120]}},
  {t:11.4,pos:[-18,3038,38],tgt:[-17,3000,6],to:{pos:[-15,3028,32],tgt:[-14,3000,8]},dive:[35.23,31.775],rise:[35.23,31.775]},
  {t:13.8,pos:[-300,-240,2300],tgt:[-228,-272,2090],to:{pos:[-286,-236,2232],tgt:[-212,-266,2016]}},
  {t:16.4,pos:[156,-4,730],tgt:[42,-56,580],to:{pos:[134,-8,694],tgt:[38,-56,566]}},
  {t:18.8,pos:[24,20,108],tgt:[-24,15,36],to:{pos:[10,16,94],tgt:[-22,10,46]}}]}
]});
}
