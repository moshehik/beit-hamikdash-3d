/* ===== סיור חנוכה ה: "אחרי החנוכה" (תחנות 29א, 29, 30, 31, 32, 33, 36, 34, 35 לפי docs/chanukah/script.md) =====
   כל תחנה היא סצנה משלה ('e-...'). כל תנועה היא פונקציה של t בלבד. אין דם, אין פגיעה, אין צלמים.
   מראה העיר, הצבאות, הבגדים והמקומות – משוער.
   תחנות 30, 32, 33, 36 מתרחשות על הדגם האמיתי ({temple:true,ground:true}, אטלס JER): ההר, הבית, החקרא והקרקע של הדגם. */
{
/* ---------- עזרים (נקראים רק מתוך build) ---------- */
let _G=null;
const geo=()=>_G||(_G={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,10,8),cyl:new T.CylinderGeometry(1,1,1,10),cone:new T.ConeGeometry(1,1,8),disc:new T.CircleGeometry(1,14)});
/* list: [x,y,z, sx,sy,sz, rx,ry,rz] */
const inst=(K,g,gk,m,list)=>{const im=new T.InstancedMesh(typeof gk=='string'?geo()[gk]:gk,typeof m=='string'?K.mat(m):m,list.length),o=new T.Object3D();
 list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.set(a[6]||0,a[7]||0,a[8]||0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;(g||K.root).add(im);return im};
const win=(K,o,from,to)=>{K.anim(t=>{o.visible=t>=from&&t<(to==null?1e9:to)});return o};
const tag=(K,text,x,y,z,h,from,to,g)=>win(K,K.label(g||null,text,x,y,z,h),from||0,to);
/* תווית שהולכת מעל דמות */
const follow=(K,text,P,dy,h,from,to)=>{const L=K.label(null,text,0,0,0,h);K.anim(t=>{L.visible=t>=from&&t<to;L.position.set(P.g.position.x,P.g.position.y+dy,P.g.position.z)});return L};
/* ציפורים מעל אזור שאינו במרכז הסצנה */
const birdsAt=(K,x,z,n,r,y)=>{const a=K.root.children.length;K.birds(n,r,y);const kids=K.root.children.slice(a),g=K.group();g.position.set(x,0,z);kids.forEach(c=>g.add(c))};
/* כל מה ש-fn בונה נראה רק בחלון הזמן (מפה / אזור אחר באותה סצנה) */
const stage=(K,from,to,fn)=>{const a=K.root.children.length;fn();const kids=K.root.children.slice(a),g=K.group();kids.forEach(c=>g.add(c));return win(K,g,from,to)};
/* הרים קטנים על מפה: [[lon,lat],...] */
const peaks=(K,proj,list,s)=>list.map((p,i)=>{const[x,z]=proj(p[0],p[1]);return K.cone(null,i%2?'#8f7a50':'#a08a5c',x,0,z,(1.5+(i%3)*.4)*s,(1.7+(i%2)*.8)*s,6)});
/* גוש צבא; החזית החיה מאופסת בכל פריים כדי שדילוג ורצף ייראו זהים */
const army=(K,o)=>{const A=K.army(null,o);K.anim(()=>A.live.forEach(P=>{P.z=0}));return A};
const pad=(K,x,z,w,d,col,patch,seed)=>{K.box(null,col,x,-1,z,w,1,d);const R=K.rng(seed||9),L=[];for(let i=0;i<90;i++)L.push([x+(R()-.5)*w*.9,.02+i*1e-4,z+(R()-.5)*d*.9,1+R()*4,.6+R()*3,1,-Math.PI/2,0,R()*3]);inst(K,null,'disc',patch,L)};
const range=(K,list,col)=>list.forEach((a,i)=>K.mountain(null,a[0],a[1],a[2],a[3],i%2?(col||'#9c8a5e'):'#8c8258'));
/* חצים שעפים באוויר ונעלמים לפני שהם מגיעים */
const volley=(K,o)=>{const im=inst(K,null,'box','#3a2a1a',Array.from({length:o.n},()=>[0,0,0,0,0,0])),q=new T.Object3D(),R=K.rng(o.seed||13),L=Array.from({length:o.n},()=>[R(),R(),R()]);
 K.anim(t=>{L.forEach((a,i)=>{const k=(t*.55+a[0])%1,on=t>=o.t0&&t<o.t1&&k<.7,x=o.x+(a[1]-.5)*o.w,z=o.za+(o.zb-o.za)*k,y=3.5+Math.sin(Math.PI*k)*(o.peak+a[2]*4);
   q.position.set(x,y,z);q.rotation.set(-Math.atan2(Math.cos(Math.PI*k)*(o.peak+a[2]*4)*Math.PI,Math.abs(o.zb-o.za))*(o.zb>o.za?1:-1),0,0);q.scale.set(on?.12:0,on?.12:0,on?2.2:0);q.updateMatrix();im.setMatrixAt(i,q.matrix)});im.instanceMatrix.needsUpdate=true})};
/* סוכה: שלוש דפנות וסכך (בסצנה על הדגם: y=null – עומדת על פני הקרקע) */
const sukkah=(K,x,y,z,s,seed)=>{const g=K.group();g.position.set(x,y==null?K.floor(x,z):y,z);g.scale.setScalar(s||1);const w='#a8845a';
 K.box(g,w,0,0,-2.6,5.4,4,.2);K.box(g,w,-2.6,0,0,.2,4,5.2);K.box(g,w,2.6,0,0,.2,4,5.2);
 const R=K.rng(seed||5),L=[];for(let i=0;i<22;i++)L.push([(R()-.5)*1.2,4.15+R()*.3,-2.6+i*.25,5.6+R(),.1,.22+R()*.14,0,(R()-.5)*.25,(R()-.5)*.08]);
 inst(K,g,'box',seed%2?'#5f7a34':'#4c6a2c',L);return g};
/* ---------- מפת העולם: גובה התבליט (אפס עד שהוא נטען), הגבוה ביותר ברדיוס r מעלות ---------- */
const mapH=(M,lon,lat,r=0)=>Math.max(...[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([a,b])=>M.height(lon+a,lat+b)));
/* ---------- חומת יונתן: טורי אבנים על הקרקע האמיתית של עיר דוד, סביב החקרא ממערב, מדרום וממזרח (התוואי משוער) ---------- */
const JW=[[-42,350],[-42,495],[160,495],[160,355]];
const jonWall=(K,gap)=>{const C=9,bh=2.4,cols=[];
 for(let i=1;i<JW.length;i++){const a=JW[i-1],b=JW[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.ceil(len/7),ry=Math.atan2(-dz,dx),at=k=>JER.floor(a[0]+dx*k,a[1]+dz*k);
  for(let j=0;j<n;j++){const k=(j+.5)/n,x=a[0]+dx*k,z=a[1]+dz*k;if(gap&&Math.hypot(x-gap[0],z-gap[1])<10)continue;cols.push({x,z,y:Math.min(at(j/n),at(k),at((j+1)/n))-1,w:len/n+.15,ry})}}
 const L=[];for(let c=0;c<C;c++)cols.forEach(q=>L.push([q.x,q.y+c*bh+bh/2,q.z,q.w,bh*.94,3.6-c*.05,0,q.ry,0]));
 const light=[],dark=[];L.forEach((v,i)=>(i%3?light:dark).push(v));
 const A=inst(K,null,'box','#ddcfae',light),B=inst(K,null,'box','#c2b08a',dark),cap=inst(K,null,'box','#b39e76',cols.map(q=>[q.x,q.y+C*bh+.6,q.z,2.2,1.2,3.8,0,q.ry,0]));
 const tw=JW.map(p=>K.box(null,'#b39e76',p[0],JER.floor(p[0],p[1])-3,p[1],7,C*bh+7,7));
 return{set:p=>{const k=Math.floor(p*L.length+1e-6);A.count=Math.min(light.length,k-Math.floor((k+2)/3));B.count=Math.min(dark.length,Math.floor((k+2)/3));cap.visible=p>.999;tw.forEach(m=>m.visible=p>.7)}}};
/* פינוי בתי הדגם לאורך החומה וברצועה שבינה ובין החקרא */
const jonClear=c=>{JER.clearPath(c,[[-42,505],[160,505]],26);JER.clearPath(c,[[-22,476],[140,476]],36);JER.clearPath(c,[[-44,380],[-44,490]],18);JER.clearPath(c,[[160,370],[160,490]],18)};
/* שוק בכיכר שבעיר דוד */
const market=K=>{
 [[16,556,'#a8463a'],[24,580,'#3a6a8a'],[54,574,'#c9a040'],[66,556,'#5a7a3a']].forEach(([x,z,c],i)=>{const y=K.floor(x,z);
  K.prop(null,'table',x,y,z,1.1);[[-2.3,-1.4],[2.3,-1.4]].forEach(o=>K.box(null,'#6a4426',x+o[0],y-.5,z+o[1],.2,4.9,.2));K.box(null,c,x,y+4.3,z-.6,5.4,.2,3);
  K.prop(null,i%2?'jug':'pot',x-1,y+1.7,z,1);K.prop(null,'sack',x+1,y+1.7,z,.6);K.prop(null,'jug',x+3,null,z-.6,1.2);
  K.person(null,{type:'man',x,z:z-2,face:0}).act('talk',i,1e9)});
 for(let i=0;i<8;i++){const x=16+i*5.6,z=545+(i%3)*13;K.person(null,{type:['man','elder','boy'][i%3],x,z}).path([[x+8-(i%2)*15,z+5-(i%3)*5],[x+2,z+9]],{speed:1.4+(i%3)*.3,pingpong:true,start:i*.4})}
 K.camel(null,{x:4,z:572,face:2}).path([[20,568],[36,590]],{speed:1.4,pingpong:true});
 K.donkey(null,{x:72,z:572,load:true}).path([[48,562]],{speed:1.2,pingpong:true});
};

/* ===================================== 29א: סופו של המלך ===================================== */
HAN.scene('e-king',K=>{
 K.sky({kind:'dusk',r:900,solid:true});
 /* מפה */
 stage(K,0,8,()=>{
 const M=K.map({kind:'world',w:150});
 const cones=peaks(K,M.proj,[[32,37.4],[34.5,37.6],[37,38],[40,38.4],[43,37.6],[45.5,36],[47,34.2],[48.6,33.2],[50,31.8],[42,40.5],[46,39],[51,36]],1);
 M.onRelief.push(()=>cones.forEach(m=>{m.visible=false}));   /* יש תבליט אמיתי – בלי הרים מצוירים */
 const ship=K.ship(null,{x:M.proj(27,34)[0],z:M.proj(27,34)[1],face:1.57,y:.2}).path([M.proj(33,34.4)],{speed:2});K.anim(()=>{ship.g.position.y=M.height(30,34.2)+.2});
 const dots=[[36.15,36.2,'אנטיוכיה','#5a2068'],[35.23,31.78,'ירושלים','#c9a040'],[44.42,32.54,'בבל','#8a2f1a']].map(d=>M.dot(d[0],d[1],d[2],{col:d[3]}));
 dots.forEach(d=>K.anim(t=>{d.g.visible=t<8}));
 const a1=M.area([[35.8,37.2],[35.5,33.4],[38,33.2],[42,36.8],[39,37.8]],{col:'#7a3a8a',op:.42,name:'ארצו: סוריה',from:.4});
 const a2=M.area([[46,34.5],[48,29.8],[55,27.8],[60,32],[54,37]],{col:'#b5622a',op:.4,name:'פרס',from:2.4});
 [a1,a2].forEach(a=>K.anim(t=>{if(a.label)a.label.visible=a.label.visible&&t<8}));
 /* תוויות מעל התבליט */
 const above=(L,lon,lat,dy)=>K.anim(()=>{L.position.y=mapH(M,lon,lat,.8)+dy});
 above(a1.label,37,35.6,2.2);above(a2.label,53.6,33.2,2.2);
 M.arrow([[36.3,36],[40,35.6],[44.2,33.2],[48.4,32.4],[52.5,31]],{col:'#5a2068',w:.55,from:.8,to:5.6,token:'king'});
 M.arrow([[35.4,31.7],[39,30.6],[44,30.8],[49,30.9],[51.6,30.7]],{col:'#2a5aa0',w:.35,from:4.4,to:7.4,token:'messenger'});
 const p=M.proj(52.5,31);above(tag(K,'רחוק מארצו',p[0],8,p[1],2.4,5.4,8),52.5,31,8);
 const q=M.proj(42,29.4);above(tag(K,'שמועות מיהודה',q[0],4,q[1],1.7,5,8),42,29.4,4);
 });
 /* ארץ רחוקה */
 const X=320;
 pad(K,X,-30,240,260,'#b89a6a','#a98a5c',21);
 K.box(null,'#c9b084',X,-.96,-40,13,1,220);
 range(K,[[X-95,-60,45,40],[X-80,-135,55,52],[X-10,-170,60,46],[X+70,-140,50,56],[X+100,-60,44,38],[X-100,30,36,30],[X+105,30,38,34]],'#a8895a');
 K.rocks(null,10,X-22,-10,24,1.3);K.rocks(null,10,X+26,-26,26,1.5);K.rocks(null,6,X-30,-50,20,2);
 K.tree(null,'palm',X-17,-30,1.2);K.tree(null,'palm',X+20,-52,1);K.tree(null,'palm',X-24,6,.9);
 birdsAt(K,X,-14,6,30,24);
 /* המסע: מרכבת המלך ומלוויו */
 K.chariot(null,{x:X,z:-40,rider:'king'}).path([[X,0]],{speed:4,start:7.2}).show(0,13);
 [[-5,-36],[5,-36],[-5,-44],[5,-44],[-5,-52],[5,-52]].forEach(a=>K.person(null,{type:'greek',x:X+a[0],z:a[1],hold:['spear','shield']}).path([[X+a[0],a[1]+40]],{speed:4,start:7.2}).show(0,13));
 army(K,{n:2000,wide:24,x:X,z:-58,front:0}).march([[X,-18]],{speed:4,start:7.2}).show(0,13);
 K.flag(null,X-7,0,-20,'#5a2068',8);
 /* אחרי החיתוך: מרכבה ריקה על צדה */
 const wreck=K.group();wreck.position.set(X,0,-10);wreck.rotation.y=.5;
 const c=K.group(wreck);c.position.set(2,1.75,0);c.rotation.z=Math.PI/2;
 K.box(c,'#b8861f',0,1.38,-1,2.6,.24,2);K.box(c,'#d9a62e',0,1.6,0,2.6,1.4,.2);K.box(c,'#d9a62e',-1.25,1.6,-.9,.2,1,1.8);K.box(c,'#d9a62e',1.25,1.6,-.9,.2,1,1.8);K.box(c,'#6a4426',0,1.32,1.9,.16,.16,4);
 const wheels=[-1.65,1.65].map(x=>{const w=K.group(c);w.position.set(x,1.1,-1);const r=new T.Mesh(new T.TorusGeometry(1.05,.13,6,18),K.mat('#5a4022'));r.rotation.y=Math.PI/2;w.add(r);K.box(w,'#6a4426',0,-1,0,.14,2,.14);K.box(w,'#6a4426',0,-.07,0,.14,.14,2);return w});
 K.anim(t=>{wreck.visible=t>=13;const u=Math.max(0,t-13);wheels[1].rotation.x=9*(1-Math.exp(-u/2.6));wheels[0].rotation.x=0});
 K.box(null,'#6a4426',X+4.4,0,-7,.2,.16,3.4,.9);K.box(null,'#6a4426',X-3.6,0,-13,.2,.16,2.6,-.4);
 K.smoke(null,X-1,0,-11,{h:5,s:.55,n:7,col:'#cdb48a'});
 K.horse(null,{x:X+9,z:-5,face:1.2,col:'#e8e0d0'}).path([[X+18,-4],[X+34,-12]],{speed:1.6,start:14}).show(13);
 K.horse(null,{x:X-10,z:-17,face:-1.9,col:'#e8e0d0'}).path([[X-22,-24]],{speed:1.3,start:15}).show(13);
 [[-9,-3],[-11,-8],[8,-20],[11,-17],[-7,-24]].forEach((a,i)=>K.person(null,{type:'greek',x:X+a[0],z:a[1],face:Math.atan2(-a[0],-10-a[1]),hold:'spear'}).path([[X+a[0]*1.6,a[1]-34]],{speed:2.2,start:15.4+i*.25}).show(13));
 army(K,{n:2000,wide:24,x:X,z:-74,face:Math.PI,front:5}).march([[X,-130]],{speed:3,start:14.5}).show(13);
 tag(K,'מרכבת המלך, ריקה',X,7.4,-10,1.5,13.4);
});

/* ===================================== 29: הפילים ===================================== */
HAN.scene('e-elephants',K=>{
 K.sky({kind:'day',r:1100});
 pad(K,0,-290,520,1000,'#b7a071','#a58f62',33);
 K.box(null,'#c4ae80',0,-.97,-280,18,1,880);
 const R=K.rng(77),mt=[];
 for(let z=80;z>=-700;z-=62)[-1,1].forEach(s=>mt.push([s*(100+R()*8),z+(R()-.5)*20,40+R()*16,34+R()*30]));
 for(let z=40;z>=-660;z-=140)[-1,1].forEach(s=>mt.push([s*170,z,62,66+R()*30]));
 range(K,mt);range(K,[[-45,-770,70,60],[40,-790,80,74]]);
 [[-46,30],[48,-4],[-50,-40],[52,46],[-44,96],[40,100]].forEach((a,i)=>{K.tree(null,'olive',a[0],a[1],1.4);K.tree(null,'olive',a[0]+(i%2?-5:5),a[1]-9,1.1)});
 K.rocks(null,9,-47,6,12,1.6);K.rocks(null,9,47,22,10,1.6);
 K.town(null,{x:-43,z:66,r:12,n:5,seed:8});tag(K,'בית זכריה',-40,11,66,2.6,0,6);
 /* הצבא במספרו: 12,500 פרשים ו-75,000 רגלים */
 [-1,1].forEach(s=>{
  army(K,{n:6250,style:'cavalry',wide:24,x:s*28,z:-14,front:0}).march([[s*28,10]],{speed:2.4});
  army(K,{n:37500,wide:36,x:s*28,z:-156,front:6}).march([[s*28,-132]],{speed:2.4});
  [[19,-10],[26,-8],[33,-11],[39,-9]].forEach(a=>K.horse(null,{x:s*a[0],z:a[1],rider:'greek',col:a[0]%2?'#6a4a30':'#4a3524'}).path([[s*a[0],a[1]+24]],{speed:2.4}));
 });
 const lz=K.horse(null,{x:-22,z:-4,rider:'official',col:'#e8e0d0'}).path([[-22,20]],{speed:2.4});
 follow(K,'ליזיאש',{g:lz.g},8,2,.5,6);
 /* הפיל הגדול ביותר */
 const big=K.elephant(null,{x:0,z:-24}).path([[0,0]],{speed:2.4});big.g.scale.setScalar(1.35);
 [[-1.2,-1.3],[1.2,-1.3],[-1.2,.9],[1.2,.9]].forEach(a=>K.box(big.g,'#e0b040',a[0],8,a[1],.16,2.4,.16));
 K.box(big.g,'#a01c34',0,10.4,-.2,3.2,.24,3);K.cone(big.g,'#e0b040',0,10.6,-.2,.7,1,8);K.flag(big.g,0,10.5,-1.4,'#a01c1c',3);
 /* עוד שישה פילים חיים, ואחריהם כל השאר: 56 פילים, זה אחר זה */
 const pos=[];for(let i=0;i<55;i++)pos.push([i%2?5.8:-5.8,-42-Math.floor(i/2)*13.4-(i%2?4:0)]);
 pos.slice(0,6).forEach(a=>K.elephant(null,{x:a[0],z:a[1]}).path([[a[0],a[1]+24]],{speed:2.4}));
 const far=K.group(),B=[],H=[],L=[],Tr=[],Tw=[],Cl=[],S=[],Sh=[];
 pos.slice(6).forEach(a=>{const[x,z]=a;B.push([x,4,z,1.8,1.9,2.6]);H.push([x,4.9,z+2.6,1.15,1.2,1.05]);
  [[-1.1,-1.6],[1.1,-1.6],[-1.1,1.6],[1.1,1.6]].forEach(o=>L.push([x+o[0],1.3,z+o[1],.9,2.6,.9]));Tr.push([x,3.2,z+3.8,.45,2.8,.45,-.2]);
  Tw.push([x,6.9,z-.2,2.7,2.2,2.7]);Cl.push([x,5.5,z-.1,3.8,.2,3.3]);
  [[-3,2],[3,2],[-3,-2.4],[3,-2.4]].forEach(o=>{S.push([x+o[0],1.2,z+o[1],.4,2.4,.35]);Sh.push([x+o[0],2.75,z+o[1],.34,.34,.34])})});
 inst(K,far,'sph','#8d8780',B);inst(K,far,'sph','#8d8780',H);inst(K,far,'box','#847e77',L);inst(K,far,'box','#847e77',Tr);inst(K,far,'box','#7a5230',Tw);inst(K,far,'box','#8a2a22',Cl);
 inst(K,far,'box','#8a2a22',S);inst(K,far,'sph','#c9a040',Sh);
 K.anim(t=>{far.position.z=Math.min(24,t*2.4)});
 /* לוחמים סביב כל פיל */
 [[0,-24,4.6],...pos.slice(0,6).map(a=>[a[0],a[1],3.4])].forEach(([x,z,d],i)=>[[-d,2.5],[d,2.5],[i?d*(x<0?-1:1):-d,-3]].forEach(o=>
  K.person(null,{type:'greek',x:x+o[0],z:z+o[1],hold:['spear','shield']}).path([[x+o[0],z+o[1]+24]],{speed:2.4})));
 tag(K,'פילים עם מגדלים, כמבצרים',0,18,-4,2,6.2,11.4);
 tag(K,'הפיל הגדול ביותר',0,17,-2,1.7,13,18.4);
 /* לוחמי ישראל: מעטים */
 const jews=[];for(let i=0;i<14;i++){const x=-17+(i%7)*5.4+(i>6?2.5:0),z=i>6?64:57;
  const P=K.person(null,{type:'soldier',x:x>1&&x<6&&i<7?x+4:x,z,face:Math.PI,hold:['spear','fork','axe'][i%3]});P.act('idle',0,18.6).act(i%2?'bow':'raise',18.8);jews.push(P)}
 const judah=K.person(null,{type:'soldier',col:'#2a4a8a',x:-6,z:52,face:Math.PI,hold:'shield'});judah.act('point',3,8).act('talk',8,11).act('raise',18.8);
 follow(K,'יהודה',judah,4.6,1.3,0,12);
 K.flag(null,-12,0,61,'#2a4a8a',9);K.flag(null,13,0,61,'#2a4a8a',9);
 [[-22,86],[-8,92],[10,88],[24,94],[-30,102]].forEach(a=>K.tent(null,a[0],a[1],1.2));
 K.fire(null,2,0,80,1);K.smoke(null,2,1,80,{h:18,s:.8,n:9});
 /* אלעזר: לוחם יחיד מתקרב; התמונה עוברת לפני שהוא מגיע */
 const ele=K.person(null,{type:'soldier',col:'#c9a040',x:3,z:52,face:Math.PI,hold:['spear','shield']});
 ele.path([[2,38],[.6,19]],{speed:5.1,start:11.8}).show(0,18.6);
 follow(K,'אלעזר, אחי יהודה',ele,4.8,1.4,11.4,18.6);
 K.birds(7,60,34);
});

/* ===================================== 30: מצור ושלום (על הדגם) ===================================== */
HAN.scene('e-siege',K=>{
 /* צבא המצור סביב העיר: מצפון להר, בגבעה המערבית ובמדרון שמול עיר דוד; אחר כך מתקפל וחוזר */
 [{x:-20,z:-545,face:0,n:4000,wide:120,to:[-20,-900]},{x:-640,z:200,face:Math.PI/2,n:4000,wide:96,to:[-960,200]},{x:-480,z:780,face:Math.PI/2,n:3000,wide:72,to:[-780,760]}].forEach(h=>{
  army(K,{n:h.n,wide:h.wide,x:h.x,z:h.z,face:h.face,front:5}).show(0,18.2);
  army(K,{n:h.n,wide:h.wide,x:h.x,z:h.z,face:h.face+Math.PI,front:0}).march([h.to],{speed:16,start:18.6}).show(18.2)});
 const tents=[];[[-320,-540,16,8],[-760,200,14,4],[130,-640,10,0]].forEach(([x,z,n,men],i)=>{const C=K.camp(null,{x,z,r:80,tents:n,fires:0,flags:2,men,seed:31+i});C.tents.forEach(m=>tents.push({m,s:m.scale.x}))});
 tents.push({m:K.tent(null,-50,-464,2.2,'#7a2a5a'),s:2.2});
 K.anim(t=>tents.forEach((q,i)=>{const k=K.seg(t,18.2+(i%7)*.28,19.6+(i%7)*.28),s=q.s;q.m.scale.set(s*(1+.25*k),s*(1-.88*k),s*(1+.25*k))}));
 [[-300,-520],[-340,-570],[-740,180],[-780,230],[-460,820],[150,-630],[-70,-500]].forEach((a,i)=>{const y=K.floor(a[0],a[1]);win(K,K.fire(null,a[0],y,a[1],2),0,18.4+i*.2);K.smoke(null,a[0],y+2,a[1],{h:46,s:2.2,n:8})});
 K.flag(null,-38,null,-458,'#a01c1c',10);
 tag(K,'ירושלים',-100,172,-57,24,0,5.8);
 tag(K,'צבא ליזיאש',-20,150,-560,20,.6,5.8);
 /* הנצורים על חומת ההר הצפונית */
 [-34,-22,-10,6,18,30].forEach((x,i)=>K.person(null,{type:i%3?'soldier':'elder',x,z:-246,y:22,face:Math.PI,hold:i%2?'spear':null}).act('point',1+i*.4,4.6).act('cheer',19+i*.12));
 /* האוכל אזל: מחסן ריק בכיכר שבעיר דוד */
 const gx=60,gz=812,gy=K.floor(gx,gz);
 K.box(null,'#d3c19c',gx,gy-3,gz-6,24,12,1);K.box(null,'#c9b48c',gx-12,gy-6,gz,1,13,11);K.box(null,'#c9b48c',gx+12,gy-6,gz+1,1,13,9);
 K.box(null,'#8f7248',gx,gy+9,gz-3.4,25,.7,5);[-7,0,7].forEach(x=>K.box(null,'#6a4a2c',gx+x,gy-3,gz-1.2,.6,12,.6));
 K.box(null,'#3a2a1a',gx-8.6,gy,gz-5.4,3,5.4,.2);
 [-5.6,-2.8,0,2.8,5.6].forEach((x,i)=>{const p=K.prop(null,'pot',gx+x,null,gz-3.4,2.2);if(i==3){p.rotation.z=1.45;p.position.set(gx+x+.6,p.position.y+1.1,gz-2.6)}});
 [[-7,3,.4],[-5,6,1.7],[8,1,.9],[6.4,3,2.6]].forEach(a=>{K.ball(null,'#b99a6a',gx+a[0],K.floor(gx+a[0],gz+a[1])+.16,gz+a[1],1.1,.14,.8).rotation.y=a[2]});
 K.person(null,{type:'man',x:gx-2.8,z:gz-1,face:Math.PI}).act('bow',6.2,10.6);
 K.person(null,{type:'elder',x:gx+2.6,z:gz+2,face:-.5}).act('talk',6,8).act('raise',8,10.6);
 K.person(null,{type:'man',x:gx+7,z:gz+1,face:-1.2}).act('sit');
 K.person(null,{type:'boy',x:gx+9,z:gz+9,face:-2,hold:'jug'}).path([[gx+3.8,gz+3.6]],{speed:2,start:6.2,face:-2.6});
 K.person(null,{type:'man',x:gx-7,z:gz+11,face:2.4,hold:'sack'}).path([[gx-5,gz+2]],{speed:2.4,start:5.9,face:2.4});
 K.donkey(null,{x:gx-9,z:gz+7,face:2.6});
 tag(K,'האסמים ריקים',gx,gy+11,gz-4,1.7,6,10.6);
 /* השליח מגיע בדהרה מן הצפון */
 K.horse(null,{x:70,z:-575,rider:'messenger'}).path([[28,-505],[2,-462]],{speed:39,start:10.4}).show(0,13.8);
 K.horse(null,{x:2,z:-462,face:-.4}).show(13.8);
 const msg=K.person(null,{type:'messenger',x:0,z:-459,face:-1,hold:'scroll'});msg.path([[-17,-448]],{speed:12,start:13.8,face:-1.57}).show(13.8).act('point',15.6,17).act('talk',17);
 follow(K,'שליח',msg,4.4,1.2,13.8,14.8);
 const lys=K.person(null,{type:'official',col:'#6a2a5a',x:-26,z:-448,face:.6,hold:'scroll'});
 lys.act('talk',10.8,12.6).act('point',12.6,13.8).act('raise',14,14.8).act('talk',16,18.4).show(0,18.8);
 follow(K,'ליזיאש',lys,4.8,1.4,10.6,18.6);
 K.person(null,{type:'official',col:'#6a2a5a',x:-26,z:-448,hold:'scroll'}).path([[-30,-560],[-30,-640]],{speed:9,start:18.9}).show(18.8);
 [[-32,-453],[-33,-447],[-20,-457],[-14,-458]].forEach((a,i)=>K.person(null,{type:'greek',x:a[0],z:a[1],face:i<2?.9:-.3,hold:['spear','shield']}).path([[a[0]-4,a[1]-90]],{speed:7,start:19+i*.3}));
 [[-60,-486],[-52,-494],[16,-488]].forEach((a,i)=>K.donkey(null,{x:a[0],z:a[1],load:true}).path([[a[0]-4,a[1]-90]],{speed:6,start:18.8+i*.4}));
 /* נציגי העיר יוצאים אל ליזיאש, ברית שלום, וחוזרים בשמחה */
 [[-24,-390,-24.6,-440.6],[-27,-387,-27.6,-440],[-21,-386,-21,-440.4]].forEach((a,i)=>{
  K.person(null,{type:'elder',x:a[0],z:a[1],face:Math.PI,hold:i==2?'staff':null}).path([[a[2],a[3]]],{speed:13,start:11+i*.15,face:Math.PI}).act('talk',15.2+i*.4,16.8).act('bow',16.8,18.2).act('cheer',18.2).show(10.8,19.6);
  K.person(null,{type:'elder',x:a[2],z:a[3],hold:i==2?'staff':null}).path([[a[0],a[1]],[a[0]+6,-340]],{speed:9,start:19.6+i*.15}).show(19.6)});
 tag(K,'ברית שלום',-24,K.floor(-24,-444)+8.4,-444,1.5,16,18.2);
 tag(K,'הגזירות בטלו',-90,150,-57,22,19.2);
 /* שמחה על ההר */
 for(let i=0;i<8;i++){const x=-50+i*13;K.person(null,{type:i%4==3?'boy':'man',x,z:-188-(i%3)*5,face:Math.PI}).path([[x+(i%2?3:-3),-214-(i%3)*4]],{speed:3,start:18.4+i*.15,face:Math.PI}).act('cheer',20)}
 K.birds(6,70,150,-60,-200);
 return c=>{JER.clearing(c,60,816,30)};
},{temple:true,ground:true});

/* ===================================== 31: יום ניקנור ===================================== */
HAN.scene('e-nikanor',K=>{
 K.sky({kind:'day',r:900,solid:true});
 /* מפה: מבט קרוב על הרי יהודה. השטח האמיתי של מודל הארץ (K.map land), בערכה משלה כדי שהתבליט יוסתר עם המפה */
 const MG=K.group(),MK=HANKIT.make(MG);K.anim(t=>MK.run(t));win(K,MG,0,5.4);
 const M=MK.map({kind:'land',box:[34.8,35.6,31.6,32.25],w:48});
 const m0=M.proj(0,0),m1=M.proj(1,1),mapY=(x,z)=>M.height((x-m0[0])/(m1[0]-m0[0]),(z-m0[1])/(m1[1]-m0[1]));
 /* תווית שגובהה נמדד מעל השטח שמתחתיה בכל פריים */
 const onLand=(text,x,dy,z,h,from,to)=>{const L=tag(MK,text,x,dy,z,h,from,to);MK.anim(()=>{L.position.y=mapY(x,z)+dy});return L};
 /* ירושלים, בית חורון וחדשה: אותן קואורדינטות כמו ברשימת המקומות של src/eretz.js. השמות מוזזים לצדדים כדי שלא יעלו זה על זה */
 [[35.2345,31.7785,'ירושלים','#c9a040',0,3.2],[35.12,31.89,'בית חורון',null,-1.8,3.2],[35.21,31.87,'חדשה','#2a4a8a',1.8,3.2]].forEach(([lo,la,n,col,dx,dy])=>{
  M.dot(lo,la,null,{col,s:1.1});const q=M.proj(lo,la);onLand(n,q[0]+dx,dy,q[1],1.6,0,5.4)});
 const via=(a,m,b)=>{const o=[];for(let i=0;i<=12;i++){const u=i/12;o.push([0,1].map(k=>(1-u)*(1-u)*a[k]+2*u*(1-u)*(2*m[k]-(a[k]+b[k])/2)+u*u*b[k]))}return o};   /* דרך שלוש נקודות, צפופה (החץ עולה ויורד עם ההרים) */
 M.arrow(via([35.2345,31.7785],[35.17,31.805],[35.12,31.88]),{col:'#b5391f',w:.65,from:.5,to:2.4});
 M.arrow(via([35.2,32.2],[35.13,32.04],[35.118,31.905]),{col:'#b5391f',w:.65,from:1.2,to:3.2});
 M.arrow(via([35.12,31.888],[35.165,31.9],[35.21,31.87]),{col:'#7a2420',w:.45,from:3.2,to:5});
 const n=M.proj(35.02,31.94),j=M.proj(35.33,31.86);
 onLand('ניקנור',n[0],3.4,n[1],1.7,2,5.4);onLand('יהודה',j[0],2.8,j[1],1.7,2.6,5.4);
 /* שדה הקרב */
 const X=300;
 pad(K,X,-60,240,340,'#b0a06c','#97945c',14);
 range(K,[[X-86,-40,38,34],[X-92,40,34,30],[X+88,-46,40,38],[X+90,36,34,28],[X-92,-130,46,44],[X+8,-235,64,48],[X+94,-136,44,46]]);
 [[-48,-8],[-52,18],[50,-22],[46,12],[-44,-44],[54,40]].forEach(a=>{K.tree(null,'olive',X+a[0],a[1],1.5);K.tree(null,'olive',X+a[0]+5,a[1]+8,1)});
 K.rocks(null,8,X-30,6,10,1.4);K.rocks(null,8,X+32,-4,10,1.4);
 army(K,{n:9000,wide:72,x:X,z:-22,front:8}).show(0,11);
 army(K,{n:9000,wide:72,x:X,z:-86,face:Math.PI,front:0}).march([[X,-170]],{speed:7,start:11.4}).show(11);
 const J=army(K,{n:1000,wide:36,x:X,z:17,face:Math.PI,front:10}).march([[X,5]],{speed:2.4,start:10});
 J.live.forEach((P,i)=>P.act('raise',8.6+i*.07,10).act('cheer',12));
 const jd=K.person(null,{type:'soldier',col:'#2a4a8a',x:X-21,z:16,face:Math.PI,hold:['spear','shield']});jd.act('talk',5.4,7).act('point',7,10).path([[X-21,4]],{speed:2.4,start:10}).act('raise',15);
 follow(K,'יהודה',jd,5,1.5,5.4,13.4);
 [-24,22].forEach(x=>K.person(null,{type:'elder',x:X+x,z:20,face:Math.PI,hold:'trumpet'}).act('blow',7.4,10.6));
 const nk=K.person(null,{type:'greek',col:'#5a2068',x:X+8,z:-16,hold:'shield'});nk.act('point',6,9).show(0,11);
 follow(K,'ניקנור',nk,6,1.8,5.4,10.8);
 volley(K,{n:40,x:X,w:50,za:-18,zb:9,peak:12,t0:6.6,t1:10.6,seed:3});
 volley(K,{n:18,x:X,w:28,za:11,zb:-15,peak:10,t0:7.2,t1:11,seed:8});
 tag(K,'כ־9,000 (משוער)',X+24,14,-30,2.4,5.4,13.4);
 tag(K,'עד 1,000 (משוער)',X+14,9,18,1.7,5.4,13.4);
 [[-34,34],[30,38]].forEach(a=>K.tent(null,X+a[0],a[1],1.3));
 /* יום טוב */
 const Y=-300;
 pad(K,Y,0,200,200,'#c2ac7c','#ad9565',6);
 [[-22,-18,10,8,9],[-9,-22,9,7,7],[5,-23,11,8,10],[19,-18,8,8,7],[25,-4,8,9,8],[-26,-3,8,9,7],[-25,12,7,7,6],[26,13,7,8,6]].forEach((a,i)=>K.house(null,Y+a[0],a[1],a[2],a[3],a[4],{ry:a[0]<-15?1.5:a[0]>15?-1.5:0,col:['#d3c19c','#c9b48c','#dccdaa'][i%3]}));
 range(K,[[Y-60,-80,40,30],[Y+10,-100,55,36],[Y+75,-70,40,32]]);
 K.tree(null,'palm',Y-16,-11,1.2);K.tree(null,'palm',Y+16,-10,1.1);K.tree(null,'olive',Y-18,8,1.3);K.tree(null,'olive',Y+19,6,1.2);
 const flags=['#2a4a8a','#c9a040','#2a7a4a','#8a2a5a'];
 const bunting=[];for(let i=0;i<26;i++){const x=-18+i*1.44;bunting.push([Y+x,8.6-Math.sin(i/25*Math.PI)*1.4,-14,.7,.9,.06,0,0,Math.PI])}
 inst(K,null,'cone','#c9a040',bunting.filter((v,i)=>i%2));inst(K,null,'cone','#2a5aa0',bunting.filter((v,i)=>!(i%2)));
 [-18,18].forEach((x,i)=>K.flag(null,Y+x,0,-14,flags[i],9.4));
 [[-12,-7],[12,-7]].forEach(a=>{K.prop(null,'table',Y+a[0],0,a[1],1.3);K.prop(null,'jug',Y+a[0]-1.4,2,a[1],1);K.prop(null,'pot',Y+a[0]+.4,2,a[1],.9);K.prop(null,'jug',Y+a[0]+1.8,2,a[1],.8);
  K.person(null,{type:'elder',x:Y+a[0]-2,z:a[1]-2.4,face:0}).act('talk');K.person(null,{type:'man',x:Y+a[0]+2,z:a[1]-2.4,face:0,hold:'jug'}).act('wave',13,15).act('talk',15)});
 for(let i=0;i<10;i++){const a0=i/10*6.283,pts=[];for(let k=1;k<=16;k++){const a=a0+k/16*6.283;pts.push([Y+Math.sin(a)*6.4,2+Math.cos(a)*6.4])}
  K.person(null,{type:i%5==4?'boy':'man',x:Y+Math.sin(a0)*6.4,z:2+Math.cos(a0)*6.4}).path(pts,{speed:3.2,loop:true,start:0})}
 const rd=K.person(null,{type:'elder',x:Y,z:2,face:.4,hold:'scroll'});rd.act('read',13,16.5).act('raise',16.5);
 [[-8,11],[9,10]].forEach(a=>K.person(null,{type:'elder',x:Y+a[0],z:a[1],face:a[0]<0?2.2:-2.2,hold:'trumpet'}).act('blow',14.4,18));
 K.person(null,{type:'boy',x:Y-4,z:13,face:Math.PI}).act('cheer');K.person(null,{type:'boy',x:Y+4,z:12,face:Math.PI}).act('cheer',15);
 tag(K,'י״ג באדר – יום טוב',Y,11.4,-4,2,13.4);
 birdsAt(K,Y,0,7,26,22);birdsAt(K,X,-20,6,44,30);
});

/* ===================================== 32: יונתן והחומה (על הדגם: החקרא של הדגם וכיכר עיר דוד) ===================================== */
HAN.scene('e-wall',K=>{
 const ay=terrH(60,420),roof=ay+68,ledge=ay+44;
 /* משמר היוונים על גג החקרא של הדגם */
 [[18,437],[46,438],[76,437],[104,436]].forEach((a,i)=>K.person(null,{type:'greek',x:a[0],z:a[1],y:roof,face:0,hold:['spear','shield']}).act('point',3+i*2.5,6+i*2.5).act('talk',16+i*.2));
 [[2,450],[34,451],[88,451],[120,450]].forEach((a,i)=>K.person(null,{type:'greek',x:a[0],z:a[1],y:ledge,face:0,hold:'spear'}).act('point',12+i*.8,16+i*.5));
 K.flag(null,14,roof,404,'#a01c1c',12);K.flag(null,106,roof,436,'#a01c1c',12);
 market(K);
 const W=jonWall(K),wp=t=>.08+.92*K.seg(t,.8,15);
 K.anim(t=>W.set(wp(t)));
 /* ערימות אבן ופועלים לאורך החומה */
 [[-24,517],[22,520],[78,518],[122,517]].forEach(([px,pz],p)=>{const y=K.floor(px,pz),L=[];for(let i=0;i<24;i++)L.push([px+(i%4)*1.6-2.4,y+.4+Math.floor(i/8)*.95,pz+Math.floor(i/4)%2*1.3,1.4,.9,1.1,0,(i+p)%4*.1,0]);inst(K,null,'box','#e0d4b4',L)});
 for(let i=0;i<10;i++){const x=-30+i*19;K.person(null,{type:'man',x:x+(i%2)*3,z:514,face:Math.PI,hold:'stone'}).path([[x,500]],{speed:3+(i%3)*.5,pingpong:true,start:i*.3}).act('carry',0,15.4).act('cheer',15.6+i*.1)}
 for(let i=0;i<8;i++){const x=-22+i*23;K.person(null,{type:'man',x,z:499.4,face:Math.PI,hold:i%2?'hoe':'stone'}).act('work',0,15.4).act('raise',15.8)}
 for(let i=0;i<4;i++)K.person(null,{type:'man',x:-47,z:388+i*28,face:1.57,hold:i%2?'hoe':'stone'}).act('work',0,15.4).act('raise',15.8);
 K.donkey(null,{x:-6,z:536,load:true}).path([[2,520],[14,512]],{speed:3,start:.5});
 K.donkey(null,{x:72,z:540,load:true}).path([[80,522],[90,512]],{speed:3,start:2});
 const yon=K.person(null,{type:'elder',col:'#2a4a8a',x:34,z:514,face:Math.PI,hold:'staff'});yon.act('point',1,5.8).act('talk',5.8,8).act('point',8,10.4).path([[44,510]],{speed:1.8,start:10.4,face:Math.PI}).act('raise',16);
 follow(K,'יונתן',yon,4.8,1.4,1,11);
 [[28,518],[40,519],[46,515]].forEach((a,i)=>K.person(null,{type:i==2?'man':'elder',x:a[0],z:a[1],face:i?-2.6:2.4}).act('talk',4+i,8+i).act('point',10+i,12+i).act('cheer',16+i*.2));
 /* אנשי החקרא יורדים אל השוק ונתקלים בחומה */
 [31,56,80].forEach((x,i)=>{K.person(null,{type:'greek',x,z:463,face:0,hold:i==1?'sack':'spear'}).path([[x+2,491]],{speed:3.6,start:9.6+i*.4,face:0}).act('raise',17+i*.3,19.4).act('point',19.4+i*.2)});
 tag(K,'החקרא',60,roof+22,420,9,0,6);
 tag(K,'הר הבית',-90,150,-57,18,0,6);
 tag(K,'השוק',40,K.floor(40,566)+12,566,4,0,6);
 tag(K,'החומה החדשה',100,K.floor(100,495)+34,495,6,15.6,20);
 K.birds(8,80,30,60,480);
 return c=>jonClear(c);
},{temple:true,ground:true});

/* ===================================== 33: שמעון והחקרא (על הדגם: החקרא נסתרת) ===================================== */
HAN.scene('e-akra',K=>{
 const ay=terrH(60,420),kUp=t=>K.seg(t,8.4,12.4),kBase=t=>K.seg(t,12.4,17),GONE=17.3;
 /* גג החקרא בזמן t: קודם יורדת הקומה העליונה, אחר כך הגוף */
 const topY=t=>kUp(t)<1?ay+44+24*(1-kUp(t)):ay-6+50*(1-.86*kBase(t));
 const W=jonWall(K,[40,495]);W.set(1);
 market(K);
 /* פתח בפאה הדרומית (משוער) ואנשי החקרא יוצאים דרך העיר */
 win(K,K.box(null,'#3a2a1a',40,ay-6,455.2,8,12,.5),0,12.4);
 const OUT=[[40,497],[44,530],[34,610],[30,720]];
 for(let i=0;i<9;i++){const dx=(i%3-1)*1.6;K.person(null,{type:'greek',x:40+dx,z:463,face:0,hold:i%3==0?'sack':i%3==1?'jug':'staff'}).path(OUT.map(p=>[p[0]+dx,p[1]]),{speed:9,start:.2+i*.5}).show(.2+i*.5)}
 [3,5].forEach(s=>K.donkey(null,{x:40,z:464,load:true}).path(OUT,{speed:8,start:s}).show(s));
 /* שמעון והזקנים */
 const sh=K.person(null,{type:'elder',col:'#2a4a8a',x:56,z:538,face:-2,hold:'staff'});sh.act('point',1,5).act('talk',5,8).act('point',8,12).act('raise',17.6);
 follow(K,'שמעון',sh,4.8,1.5,.5,13);
 [[60,534,'elder'],[62,541,'elder'],[58,546,'man'],[65,537,'man']].forEach((a,i)=>K.person(null,{type:a[2],x:a[0],z:a[1],face:-1.9}).act('talk',2+i,5+i).act('cheer',17.6+i*.15));
 tag(K,'אנשי החקרא יוצאים',40,K.floor(40,520)+13,520,2.6,1.4,8);
 /* פועלים על הגג סותרים את המצודה, והגג יורד תחתיהם */
 for(let i=0;i<8;i++){const x=22+(i%4)*25,z=i<4?406:436,P=K.person(null,{type:'man',x,z,y:ay+68,face:i<4?Math.PI:0,hold:i%2?'hoe':'axe'});P.show(6.4,GONE).act('dig');K.anim(t=>{P.g.position.y=topY(t)})}
 /* ולמטה: סבלים מפנים אבנים */
 [[-8,462],[16,466],[66,468],[92,462],[132,452],[136,416],[-16,424],[-14,392]].forEach(([x,z],i)=>{K.person(null,{type:'man',x,z,hold:i%2?'stone':'sack'}).path([[x+(x<0?-18:x>120?16:i%2?9:-9),z+(z>455?20:12)]],{speed:3.4,pingpong:true,start:7+i*.35}).show(7+i*.35).act('carry')});
 K.donkey(null,{x:-20,z:470,load:true}).path([[30,482],[110,480]],{speed:5,pingpong:true,start:9});
 K.donkey(null,{x:140,z:466,load:true}).path([[150,430],[150,380]],{speed:4,pingpong:true,start:10});
 /* ערימות ההריסות: סביב המצודה, ובסוף גם במקום שבו עמדה */
 [[-12,460],[34,470],[96,466],[134,436],[-18,412],[60,452],[48,424],[84,414],[24,414]].forEach(([x,z],i)=>{const pile=K.group();pile.position.set(x,K.floor(x,z),z);const R=K.rng(i+4),L=[],inside=i>4;
  for(let k=0;k<34;k++){const s=1.4+R()*3;L.push([(R()-.5)*16,R()*(inside?2.4:3.4),(R()-.5)*14,s,s*.8,s,R(),R()*6,R()])}inst(K,pile,'box',i%2?'#9c8e7a':'#a8956a',L);
  const a=inside?14.6:8.6+i*.6;K.anim(t=>{const k=K.seg(t,a,a+3.4);pile.visible=k>.01;pile.scale.setScalar(.2+.8*k)})});
 [[8,460],[74,462],[130,422],[-10,410]].forEach((a,i)=>{const g=K.group();g.position.set(a[0],K.floor(a[0],a[1]),a[1]);K.smoke(g,0,0,0,{h:30,s:2.6,n:8,col:'#c9b48c'});win(K,g,8.2+i*.2,19.4)});
 tag(K,'סותרים את החקרא',60,ay+100,420,8,8.6,13);
 tag(K,'כאן עמדה החקרא',60,ay+30,420,12,17.6);
 tag(K,'הבית – הגבוה בסביבה',-100,168,-57,24,18.4);
 K.birds(9,90,45,50,440);
 let shade=-1;
 return c=>{jonClear(c);JER.clearPath(c,[[40,462],[40,497],[44,530],[34,610],[30,720]],16);JER.zoom(c,c.t<17.6?55:42);
  JER.show(c,'firstWall','upperCity');JER.hide(c,'codWall');
  const u=kUp(c.t),b=kBase(c.t),G=JER.grp('akra');
  /* גופי החקרא של הדגם עצמו מונמכים (c.set – משוחזר ביציאה) */
  if(G)G.children.forEach(m=>{const h=m.isMesh&&m.geometry.parameters&&m.geometry.parameters.height;if(h!==24&&h!==50)return;const up=h===24,k=up?Math.max(.02,1-u):1-.86*b;c.set(m.scale,'y',k);c.set(m.position,'y',(up?ay+44:ay-6)+h*k/2)});
  JER.vis(c,'akra',c.t<GONE);
  const q=Math.floor((u+b)*6);if(q!==shade){shade=q;try{renderer.shadowMap.needsUpdate=true}catch(e){}}};
},{temple:true,ground:true});

/* ===================================== 36: שביתה לחג הסוכות (על הדגם) ===================================== */
HAN.scene('e-sukkot',K=>{
 /* מצפון להר: 130 מגדלים עם אילי ברזל, על הקרקע האמיתית */
 const bodyL=[],deckL=[],roofL=[],beam=[];
 for(let i=0;i<130;i++){const c=i%26,r=Math.floor(i/26),x=(c-12.5)*26+(r%2?13:0)+20,z=-505-r*34,y=K.floor(x,z);
  bodyL.push([x,y+12,z,8,28,8]);deckL.push([x,y+27,z,11,2,11]);roofL.push([x,y+31.5,z,7,7,7,0,.785,0]);beam.push([x,y+5,z+8,1.8,1.8,11])}
 inst(K,null,'box','#7a5a36',bodyL);inst(K,null,'box','#5f4426',deckL);inst(K,null,'cone','#8a4a32',roofL);inst(K,null,'box','#55585e',beam);
 [-210,150].forEach(x=>army(K,{n:2400,wide:96,x,z:-462,front:5}));
 K.camp(null,{x:-330,z:-540,r:70,tents:14,fires:0,flags:2,men:6,seed:58});
 [[-250,-440],[230,-450],[-90,-480],[-330,-520]].forEach((a,i)=>{const y=K.floor(a[0],a[1]);win(K,K.fire(null,a[0],y,a[1],2),0,10.4);win(K,K.smoke(null,a[0],y+2,a[1],{h:40,s:2,n:8}),0,11+i*.2)});
 K.tent(null,-48,-462,2.2,'#7a2a5a');K.flag(null,-40,null,-458,'#a01c1c',11);
 tag(K,'מגדלים מצפון',20,175,-570,22,.4,5.8);
 tag(K,'ירושלים',-100,172,-57,22,.4,5.8);
 [-40,-24,-8,10,28,44].forEach((x,i)=>K.person(null,{type:'soldier',x,z:-246,y:22,face:Math.PI,hold:'spear'}).act('point',1+i*.4,4.4));
 /* הבקשה והשביתה */
 const king=K.person(null,{type:'king',x:-30,z:-449,face:0});king.act('talk',8.8,9.8).act('wave',9.8,10.8);
 follow(K,'המלך',king,5,1.4,5.8,10.8);
 [[-31.4,-394,-32.4,-440],[-28.4,-392,-28.2,-441],[-30,-390,-30.4,-438.6]].forEach((a,i)=>{
  K.person(null,{type:'elder',x:a[0],z:a[1],face:Math.PI,hold:i==2?'staff':null}).path([[a[2],a[3]]],{speed:12,start:3.2+i*.12,face:Math.PI}).act('bow',8,8.8).act('talk',8.8,9.8).act('bow',10)});
 [[-36,-450],[-23,-451],[-38,-445]].forEach((a,i)=>K.person(null,{type:'greek',x:a[0],z:a[1],face:i==1?-.6:.8,hold:['spear','shield']}));
 tag(K,'שביתה לימי החג',-30,K.floor(-30,-446)+9.4,-446,1.6,9,10.8);
 /* חג הסוכות בעיר: סוכות בכיכר שבעיר דוד */
 [[22,548,1.5,6],[52,544,1.5,7],[38,528,1.3,9],[66,566,1.2,4]].forEach(a=>sukkah(K,a[0],null,a[1],a[2],a[3]));
 [[22,548],[52,544]].forEach(([x,z])=>{const y=K.floor(x,z);K.prop(null,'table',x,y,z-.6,1);K.prop(null,'candle',x,y+1.7,z-.6,1.2);
  K.person(null,{type:'elder',x:x-1.9,z:z+1.4,face:2.2}).act('sit');K.person(null,{type:'man',x:x+1.9,z:z+1.4,face:-2.2}).act('sit').act('talk',11,13.2);K.person(null,{type:'boy',x,z:z-2.4,face:0}).act('talk')});
 for(let i=0;i<7;i++)K.person(null,{type:i%3?'man':'boy',x:20+i*6,z:562+(i%3)*5,hold:i%2?'staff':null}).path([[28+i*5,552+(i%2)*14]],{speed:1.5,pingpong:true,start:i*.5});
 /* השי: שליחים מחוץ לסורג שבמזרח, הכהנים יוצאים לקראתם (המקום משוער) */
 const Z=-57.5;
 [-1.5,1.5,-6.4,6.4].forEach((dz,i)=>{const P=K.person(null,{type:'kohen',x:i>1?158.5:159.5,z:Z+dz*.7,face:1.57});
  P.path([[i<2?169:162.5,Z+dz]],{speed:2,start:13.2+i*.2,face:1.57});if(i<2)P.act('bow',19.4,20.4).act('carry',20.4,21.2).act('raise',21.2);else P.act('raise',21)});
 /* פר שקרניו מצופות זהב */
 const bull=K.group();bull.position.set(205,0,Z);
 K.ball(bull,'#7a4a2c',0,2.1,0,1,1.05,1.9);K.ball(bull,'#7a4a2c',0,2.8,2.1,.62,.66,.75);K.ball(bull,'#c9a88a',0,2.55,2.72,.4,.34,.3);
 [-1,1].forEach(s=>{const h=K.cone(bull,'#f0c040',s*.62,3.15,2.05,.16,1.1,8);h.rotation.z=-s*.75;K.ball(bull,'#2a1c10',s*.3,3,2.74,.07)});
 const leg=[[-.6,1.2],[.6,1.2],[-.6,-1.2],[.6,-1.2]].map(a=>{const g=K.group(bull);g.position.set(a[0],1.5,a[1]);K.box(g,'#6a3e24',0,-1.5,0,.4,1.6,.4);return g});
 const ring=new T.Mesh(new T.TorusGeometry(.75,.13,6,18),K.mat('#f0c040'));ring.position.set(0,2.55,1.45);ring.rotation.x=.4;bull.add(ring);
 K.prop(bull,'crown',0,3.45,2,1);
 K.anim(t=>{const k=K.seg(t,13.2,20),x=205-k*31.5;bull.position.set(x,K.floor(x,Z),Z);bull.rotation.y=-Math.PI/2;const mv=k>0&&k<1;leg.forEach((l,i)=>l.rotation.x=mv?Math.sin(t*6+(i==0||i==3?0:Math.PI))*.35:0)});
 [[207,-2.8,'jug'],[207,2.8,'sack'],[212,-3.2,'jug'],[212,3.2,'sack'],[214,0,'scroll']].forEach(([x,dz,hold],i)=>{
  K.person(null,{type:i==4?'official':'greek',x,z:Z+dz,face:-1.57,hold}).path([[x-33,Z+dz]],{speed:5,start:13.2,face:-1.57}).act('carry',20,21).act('bow',21)});
 /* כלי כסף וזהב עם בשמים, כל מגש בין שני נושאים */
 [-5.4,5.4].forEach((dz,i)=>{const g=K.group();g.position.set(206,0,Z+dz);K.prop(g,'table',0,0,0,.7);K.prop(g,i?'gold':'pot',i?0:-.6,1.18,0,i?1.2:.6);K.prop(g,'gold',i?-.8:.7,1.18,0,.9);K.prop(g,'jug',i?.8:0,1.18,0,.7);
  const bx=t=>206-K.seg(t,13.2,20)*31;K.anim(t=>g.position.set(bx(t),K.floor(bx(t),Z+dz)+.2,Z+dz));
  [-2,2].forEach(o=>K.person(null,{type:'greek',x:206+o,z:Z+dz,face:-1.57}).path([[175+o,Z+dz]],{speed:31/6.8,start:13.2,face:-1.57}).act('carry'))});
 tag(K,'שער המקדש',156,26,Z,3,13.2);
 tag(K,'שי לקרבנות',178,9,Z,1.8,18);
 K.birds(8,70,150,-80,-120);
 return c=>{JER.show(c,'firstWall','upperCity');JER.hide(c,'codWall','akra');JER.clearing(c,40,545,34)};
},{temple:true,ground:true});

/* ===================================== 34: שליחים ברומא ===================================== */
HAN.scene('e-rome',K=>{
 K.sky({kind:'day',r:900,solid:true});
 /* מפת הים הגדול (חופים בקירוב) */
 stage(K,0,6,()=>{
 const W=130,kx=W/32,kz=kx*1.2,H=18*kz,proj=(lon,lat)=>[(lon-24)*kx,-(lat-37)*kz],TW=1024,TH=Math.round(TW*H/W);
 const px=lon=>(lon-8)/32*TW,py=lat=>(46-lat)/18*TH;
 const lands=[
  [[8,44.2],[10,44],[10.6,43],[12,42],[13,41.2],[15,40.2],[15.9,39],[15.7,38],[16.6,38.4],[17.2,39],[16.6,39.7],[17,40.5],[18.4,39.9],[18,40.7],[16,41.9],[14.2,42.5],[12.5,44],[12.4,45.4],[13.7,45.7],[15,44.5],[17,43],[19.2,42],[19.5,40],[21,38.3],[21.7,36.8],[22.5,36.5],[23.2,37.5],[24,38],[23,39],[22.8,40.5],[24,40.8],[26,40.8],[28,41.3],[28,43.5],[30,45.5],[30,46],[8,46]],
  [[26,40.2],[29,41.1],[33,42],[38,41],[40,41],[40,36.8],[36.2,36.6],[34,36.3],[32,36.1],[30.5,36.3],[29,36.5],[27.3,37],[26.5,38.5]],
  [[8,37],[10,37.2],[11,36.8],[10.2,35.4],[11,33.8],[13,32.9],[15.4,32.3],[19,30.3],[20.2,32],[22,32.9],[25,31.6],[29,30.9],[32,31.3],[34.2,31.3],[34.9,32.5],[35.2,33.4],[35.9,35.5],[36.2,36.6],[40,36.8],[40,28],[8,28]],
  [[12.4,38],[15.6,38.2],[15.1,36.7],[12.5,37.6]],[[8.2,41],[9.7,41.1],[9.6,39],[8.4,39]],[[8.6,42.4],[9.4,43],[9.5,41.4]],[[23.5,35.6],[26.3,35.3],[26,35],[23.5,35.2]],[[32.3,35.1],[34.6,35.7],[33.9,34.9],[32.8,34.6]]];
 const tex=K.canvasTex(TW,TH,c=>{const R=K.rng(91);c.fillStyle='#4f8cae';c.fillRect(0,0,TW,TH);
  lands.forEach(L=>{c.beginPath();L.forEach((p,i)=>i?c.lineTo(px(p[0]),py(p[1])):c.moveTo(px(p[0]),py(p[1])));c.closePath();c.fillStyle='#c9b184';c.fill();c.strokeStyle='#efe4c8';c.lineWidth=3;c.stroke()});
  [[11,43.8],[13.5,42.3],[15,41],[21,40],[22,39],[31,38],[34,38],[37,38],[12,45.5],[35.5,33],[9,33]].forEach(p=>{for(let i=0;i<9;i++){const u=px(p[0])+(R()-.5)*56,v=py(p[1])+(R()-.5)*40;c.fillStyle='rgba(122,98,58,.5)';c.beginPath();c.moveTo(u-10,v+6);c.lineTo(u,v-8);c.lineTo(u+10,v+6);c.fill()}});
  c.strokeStyle='#7a5a2a';c.lineWidth=10;c.strokeRect(5,5,TW-10,TH-10)});
 const map=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:tex,fog:false}));map.rotation.x=-Math.PI/2;K.root.add(map);
 K.box(null,'#5a4022',0,-1.4,0,W+3,1.3,H+3);
 peaks(K,proj,[[9,45.4],[11.5,45.6],[13.5,43],[15,41.4],[21.5,40],[22.5,38.8],[30,38],[33,38.4],[36.5,38],[9.5,34.5],[14,31],[35.6,33.6]],.9);
 [[30,32.6,24,33],[18,34.5,23,35]].forEach(a=>{const p=proj(a[0],a[1]);K.ship(null,{x:p[0],z:p[1],y:.2,face:-1.57}).path([proj(a[2],a[3])],{speed:2.2})});
 const dot=(lon,lat,name,col,from)=>{const[x,z]=proj(lon,lat),g=K.group();K.cyl(g,col,x,0,z,.8,.7);K.ball(g,'#ffe9a8',x,1,z,.5);K.label(g,name,x,3.6,z,2.1);win(K,g,from,6)};
 dot(35.23,31.78,'ירושלים','#c9a040',0);dot(34.75,32.05,'יפו','#8a2f1a',1);dot(12.5,41.9,'רומא','#8a2f1a',.4);
 const s0=proj(22,33.8);tag(K,'הים הגדול',s0[0],2.5,s0[1],2,0,6);
 const pts=[[35.1,31.8],[34.6,32.2],[31,33.4],[26,34.2],[20,35.6],[16.6,37.2],[15.6,38.2],[14.6,39.6],[12.8,41.5]].map(p=>{const q=proj(p[0],p[1]);return new T.Vector3(q[0],.7,q[1])});
 const curve=new T.CatmullRomCurve3(pts),N=110,trail=inst(K,null,'sph','#a8301c',Array.from({length:N},(_,i)=>{const v=curve.getPoint(i/(N-1));return[v.x,v.y,v.z,.45,.34,.45]}));
 const tok=K.group();K.ball(tok,'#6a4426',0,.7,0,1,.7,2.6);K.box(tok,'#5a4022',0,.8,0,.2,4,.2);K.box(tok,'#f2ecdc',0,2.2,.1,2.8,2.2,.16);
 K.anim(t=>{const k=K.ease(K.seg(t,.6,5.8));trail.count=Math.max(0,Math.floor(k*N));const v=curve.getPoint(k),d=curve.getTangent(Math.min(.999,Math.max(.001,k)));tok.position.set(v.x,.8,v.z);tok.rotation.y=Math.atan2(d.x,d.z)});
 });
 /* בלב ים */
 const X=400;
 K.water(null,X,0,330,330,.05);
 range(K,[[X-60,-170,38,22],[X+40,-185,52,28],[X+130,-150,36,18]],'#7a8a6a');
 const ship=K.group();
 K.ball(ship,'#7a5230',0,.8,0,8.4,1.8,3);K.box(ship,'#9a7448',0,1.9,0,13,.4,4.2);
 [-2.15,2.15].forEach(z=>{K.box(ship,'#6a4426',0,2.3,z,12.4,.9,.3);K.box(ship,'#8a2a22',0,3.2,z,12.4,.18,.36)});
 K.box(ship,'#6a4426',7.6,1.6,0,.7,4,.7).rotation.z=-.4;K.box(ship,'#6a4426',-7.4,1.6,0,.7,4.6,.7).rotation.z=.4;
 K.box(ship,'#5a4022',.8,2.3,0,.36,11,.36);K.box(ship,'#5a4022',.8,12.4,0,.26,.26,8.6);
 const sg=new T.PlaneGeometry(8,6.4,10,6),base=sg.attributes.position.array.slice(),sail=new T.Mesh(sg,new T.MeshStandardMaterial({color:new T.Color('#f2ead4').convertSRGBToLinear(),side:T.DoubleSide,roughness:.9,emissive:new T.Color(.12,.11,.09)}));
 sail.position.set(1.1,9.1,0);sail.rotation.y=Math.PI/2;ship.add(sail);
 K.anim(t=>{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const u=base[i*3]/4,v=base[i*3+1]/3.2;p.setZ(i,(1-u*u)*(1-v*v*.6)*(1.5+.25*Math.sin(t*2.3+u*3)))}p.needsUpdate=true});
 K.flag(ship,.8,12.4,0,'#2a4a8a',3);
 const oars=[];for(let i=0;i<5;i++)[-1,1].forEach(s=>{const g=K.group(ship);g.position.set(-4.6+i*2.1-(i>2?-.6:0),2.2,s*2.2);K.box(g,'#8a6a42',0,0,s*2.4,.18,.18,5);K.box(g,'#8a6a42',0,-.1,s*4.8,.7,.1,1.2);oars.push({g,s,i})});
 K.anim(t=>oars.forEach(o=>{o.g.rotation.y=Math.sin(t*2.6)*.32*o.s;o.g.rotation.x=o.s*(.36+Math.max(0,Math.cos(t*2.6))*-.14)}));
 const e1=K.person(ship,{type:'elder',x:3.6,z:.7,y:2.3,face:1.57,hold:'scroll'});e1.act('point',7,10).act('talk',10);
 K.person(ship,{type:'man',x:3.2,z:-1,y:2.3,face:1.2}).act('talk',6,9).act('point',9,10.4);
 K.person(ship,{type:'man',x:-5.2,z:0,y:2.3,face:1.57,hold:'staff'});K.person(ship,{type:'man',x:-1.8,z:.8,y:2.3,face:1.3}).act('work');
 K.anim(t=>{ship.position.set(X-12+(t-6)*2.4,Math.sin(t*1.5)*.25,0);ship.rotation.z=Math.sin(t*1.1)*.03;ship.rotation.x=Math.sin(t*.85)*.035});
 const wake=[];for(let i=0;i<16;i++)wake.push(K.box(null,K.basic('#e8f4f8',{transparent:true,opacity:.6}),X,.07,0,1.6,.05,.5));
 K.anim(t=>wake.forEach((m,i)=>{const k=(t*.5+i/16)%1;m.position.set(X-12+(t-6)*2.4-7.5-k*14,.07,(i%2?1:-1)*(1+k*5));m.scale.x=1.6*(1-k)+.2}));
 follow(K,'השליחים',{g:{get position(){return{x:ship.position.x+3.4,y:ship.position.y+2.3,z:0}}}},5.4,1.4,6,12.5);
 /* ברומא */
 const R0=-400;
 pad(K,R0,-30,200,150,'#c4b490','#b3a27e',55);
 K.water(null,R0,70,200,50,.05);
 K.box(null,'#a89a7a',R0,0,43,90,.9,4);
 K.box(null,'#d8d0bc',R0,0,-14,30,.7,13);K.box(null,'#d8d0bc',R0,.7,-15,28,.7,11);K.box(null,'#d8d0bc',R0,1.4,-16,26,.6,9);
 for(let x=-11;x<=11;x+=4.4)K.column(null,R0+x,-15.4,9,'#eee8da').position.y=2;
 K.box(null,'#e6dfcc',R0,11.4,-17,27,1.6,7);
 const ped=new T.Mesh(new T.CylinderGeometry(1,1,1,3),K.mat('#d8cfb8'));ped.rotation.x=-Math.PI/2;ped.scale.set(15.4,7,3);ped.position.set(R0,14.4,-17);K.root.add(ped);
 K.box(null,'#cfc6ac',R0,2,-21,24,9,1);K.box(null,'#4a3520',R0,2,-20.4,4,6.4,.2);
 [[-28,-14],[28,-16],[-33,6],[34,4],[-24,-34],[24,-34]].forEach((a,i)=>K.house(null,R0+a[0],a[1],10,9,i%2?9:7,{col:i%2?'#d9c4a0':'#c9a888'}));
 [[-18,-8],[18,-8],[-20,16],[20,18]].forEach(a=>K.tree(null,'cypress',R0+a[0],a[1],1.5));
 K.ship(null,{x:R0-16,z:52,face:1.57});K.ship(null,{x:R0+22,z:60,face:-1.3});
 K.flag(null,R0-14,0,-9,'#8a2a22',9);K.flag(null,R0+14,0,-9,'#8a2a22',9);
 [[-2.2,-13],[1,-13.4],[4,-13]].forEach((a,i)=>K.person(null,{type:'official',col:i==1?'#8a2a34':'#e8e4da',x:R0+a[0],z:a[1],y:2,face:0,hold:i==2?'staff':null}).act('talk',16.4+i*.3,18).act('bow',18.4));
 const climb=P=>K.anim(()=>{const z=P.g.position.z;P.g.position.y=z<-11.5?2:z<-9.5?1.4:z<-7.5?.7:0});
 [[-1.2,16,-9.8,'elder','scroll'],[1.6,18,-9.6,'man',null],[-3.4,22,-6,'man','sack'],[3.8,23,-6,'man','jug']].forEach((a,i)=>{const P=K.person(null,{type:a[3],x:R0+a[0],z:a[1],face:Math.PI,hold:a[4]});
  P.path([[R0+a[0]*.8,a[2]]],{speed:6,start:12.6+i*.2,face:Math.PI});P.act('talk',17,18.4).act('bow',i<2?18.4:17.4);climb(P)});
 for(let i=0;i<8;i++)K.person(null,{type:'official',col:['#7a6a4a','#5a6a8a','#8a5a4a'][i%3],x:R0+(i<4?-12-i*2:12+(i-4)*2),z:-4+(i%4)*5}).path([[R0+(i<4?-7:7)+(i%3),-1+(i%4)*4]],{speed:1.4,start:12+i*.4,face:i<4?1.57:-1.57});
 tag(K,'רומא',R0,20,-17,2.6,12.4);
 tag(K,'כריתת ברית',R0,8.6,-11,1.5,17);
 birdsAt(K,X,0,8,34,18);birdsAt(K,R0,10,7,30,24);
});

/* ===================================== 35: נצח ישראל ===================================== */
HAN.scene('e-netzach',K=>{
 K.sky({kind:'room',r:900,solid:true});
 /* ממלכות קמות ונופלות (גבולות בקירוב) */
 stage(K,0,8.4,()=>{
 const M=K.map({kind:'world',w:150});
 const cones=peaks(K,M.proj,[[32,37.4],[35.5,37.8],[39,38.2],[43,37.6],[45.5,36],[47,34.2],[49,32.6],[21.5,40],[30,39],[42,40.5],[52,36],[56,33]],1);
 M.onRelief.push(()=>cones.forEach(m=>{m.visible=false}));
 [[[[41,34.5],[44,36],[48,31],[46,30],[42,32]],'בבל',44.4,32.6,'#8a5a2a',.3,3.4],
  [[[46,35],[50,38],[60,35],[60,28],[50,29]],'פרס',52,32,'#a83a2a',2.4,5.6],
  [[[20,40.5],[24,41],[27,38.5],[24,36.5],[21,37]],'יון',22.6,39,'#3a5aa0',4.6,7.6]].forEach(([pts,name,lon,lat,col,from,to])=>{
  const A=M.area(pts,{col,op:.62,from});const[x,z]=M.proj(lon,lat),g=K.group();g.position.set(x,0,z);
  K.box(g,col,0,0,0,5,5,4);[-3,3].forEach(dx=>{K.box(g,col,dx,0,0,2,8,2);K.cone(g,'#e0b040',dx,8,0,1.5,2.4,8)});K.box(g,'#e0b040',0,5,0,5.4,.5,4.4);
  const L=K.label(null,name,x,13,z,3.4);
  K.anim(t=>{const base=mapH(M,lon,lat,.9);g.position.y=base;L.position.y=base+13;const up=K.ease(K.seg(t,from,from+1.2)),down=K.ease(K.seg(t,to,to+1.2)),k=up*(1-down);g.visible=k>.02;g.scale.y=Math.max(.02,k);g.rotation.z=down*.3;
   L.visible=k>.5;if(down>0)A.mesh.material.opacity=.62*(1-.85*down)})});
 const jr=M.proj(35.23,31.78);
 const jg=K.group();K.cyl(jg,'#a8663a',jr[0],0,jr[1],1.5,1);K.fire(jg,jr[0],1,jr[1],1.8);
 const jl=tag(K,'עם ישראל',jr[0],8,jr[1],3,1,8);
 K.anim(()=>{const y=mapH(M,35.23,31.78,.35);jg.position.y=y;jl.position.y=y+8});
 });
 /* עם ישראל ותורתו: בית מדרש */
 const X=300;
 K.box(null,'#9a8566',X,-1,0,46,1,36);K.box(null,'#d8ccb2',X,0,-15,46,17,1.2);K.box(null,'#c4b696',X-23,0,0,1.2,17,30);K.box(null,'#c4b696',X+23,0,0,1.2,17,30);
 [-16,-5.4,5.4,16].forEach(x=>{K.box(null,K.basic('#f4c878'),X+x,8,-14.3,3,5,.1);K.box(null,'#6b4a2b',X+x,7.7,-14.2,3.8,.35,.3)});
 [-10.8,10.8].forEach(x=>K.column(null,X+x,-12,13,'#e6ddc8'));
 /* ארון ספרים: מגילות על מדפים */
 K.box(null,'#5a3a20',X,0,-14,12,10,.6);[0,3.1,6.2,9.4].forEach(y=>K.box(null,'#6a4426',X,y,-13.2,12,.35,1.8));
 const sf=[];for(let r=0;r<3;r++)for(let i=0;i<13;i++)sf.push([X-5.2+i*.86,1+r*3.1+(i%3)*.1,-13,.3,1.5,.3,0,0,(i%5==4)?.25:0]);inst(K,null,'cyl','#efe6cc',sf);
 [[-11,-4],[0,-3],[11,-4],[-6,6],[6,6]].forEach(([x,z],i)=>{K.prop(null,'table',X+x,0,z,1.35);K.prop(null,'scroll',X+x,1.95,z-.2,1.5);K.prop(null,'candle',X+x+2.1,2.1,z-.6,1.6);K.fire(null,X+x+2.1,2.9,z-.6,.22);
  K.box(null,'#6a4426',X+x,0,z-3.5,5,1,.9);
  K.person(null,{type:'elder',x:X+x-.9,z:z-2.3,face:.2}).act('read',0,10+i*.4).act('talk',10+i*.4);
  K.person(null,{type:i%2?'man':'boy',x:X+x+1.4,z:z-2.2,face:-.35}).act(i%2?'talk':'read',0,11.5).act(i%2?'read':'talk',11.5);
  K.person(null,{type:i%2?'boy':'man',x:X+x+(i<3?3.4:-3.4),z:z+.4,face:i<3?-1.9:1.9}).act('read')});
 const tch=K.person(null,{type:'elder',x:X+16,z:8,face:-2.2,hold:'scroll'});tch.path([[X+4,1.6]],{speed:2.6,start:8.4,face:-2.6}).act('read',13,15);
 tag(K,'עם ישראל ותורתו',X,13.4,-8,1.8,8.4,14.6);
 /* השמן שאינו מתערב: כלי זכוכית, פך ונר */
 const Y=-300;
 K.box(null,'#3a2a1c',Y,-1,0,60,1,44);K.box(null,'#8a765a',Y,0,-14,60,26,1);
 K.box(null,'#6a4426',Y,2,0,17,.6,9);[[-7.8,-3.8],[7.8,-3.8],[-7.8,3.8],[7.8,3.8]].forEach(a=>K.box(null,'#523318',Y+a[0],0,a[1],.7,2,.7));
 const cylG=r=>new T.CylinderGeometry(r,r,1,28);
 const lay=(r,col,op,y,h,order)=>{const m=new T.Mesh(cylG(r),new T.MeshStandardMaterial({color:new T.Color(col).convertSRGBToLinear(),transparent:true,opacity:op,depthWrite:false,roughness:.2,emissive:new T.Color(col).convertSRGBToLinear().multiplyScalar(.28)}));m.position.set(Y,y+h/2,0);m.scale.y=h;m.renderOrder=order;K.root.add(m);return m};
 lay(2.4,'#5aa0c8',.34,2.7,3.5,1);
 const oil=lay(2.4,'#f0b820',.86,6.2,.7,2);
 lay(2.55,'#e8f4ff',.13,2.6,5.6,3);
 K.cyl(null,'#cfe0e8',Y,2.58,0,2.6,.18,28);
 const rim=new T.Mesh(new T.TorusGeometry(2.55,.07,6,36),K.mat('#e8f4ff'));rim.rotation.x=Math.PI/2;rim.position.set(Y,8.2,0);K.root.add(rim);
 /* הפך */
 K.box(null,'#7a5230',Y-4.3,2.6,0,2,5.4,2);
 const flask=K.group();flask.position.set(Y-4.3,9.1,0);
 const prof=[[0,0],[.5,0],[.95,.35],[1.05,1],[.75,1.65],[.32,1.95],[.28,2.4],[.42,2.5]].map(p=>new T.Vector2(p[0],p[1]));
 const fm=new T.Mesh(new T.LatheGeometry(prof,18),K.mat('#a8663a',{side:T.DoubleSide}));fm.position.y=-1.1;flask.add(fm);
 K.anim(t=>{const k=K.ease(K.seg(t,14.8,16))*(1-K.ease(K.seg(t,19.6,20.8)));flask.rotation.z=-1.9*k;flask.position.set(Y-4.3+k*1.7,9.1+k*.95,0)});
 const drops=[];for(let i=0;i<14;i++)drops.push(K.ball(null,K.basic('#ffc62a'),Y,9,0,.22));
 K.anim(t=>drops.forEach((m,i)=>{const u=t-15.8-i*.27;if(u<0||u>3){m.visible=false;return}m.visible=true;
  const a=i*2.4,rx=Math.sin(a)*.9,rz=Math.cos(a)*.9;
  if(u<.6){const k=u/.6;m.position.set(Y-1.3+k*(1.3+rx),9.6-k*k*2.9,rz*k)}           /* נשפך מן הפך */
  else if(u<1.3){const k=(u-.6)/.7;m.position.set(Y+rx,6.7-2.9*Math.sin(k*Math.PI/2),rz)}  /* שוקע במים */
  else{const k=Math.min(1,(u-1.3)/1.4);m.position.set(Y+rx*(1-.2*k),3.8+k*k*2.7,rz*(1-.2*k))}   /* עולה ונשאר למעלה */
  m.scale.setScalar(.22*(1+.15*Math.sin(t*6+i)))}));
 K.anim(t=>{const k=K.seg(t,16.4,20);oil.scale.y=.7+k*.35;oil.position.y=6.2+oil.scale.y/2+Math.sin(t*1.8)*.02});
 /* הנר */
 K.ball(null,'#b8743c',Y+5.6,3.1,1,1.3,.55,1);K.ball(null,'#b8743c',Y+6.9,3.15,1,.55,.28,.42);K.cyl(null,'#3a2a1a',Y+5.6,3.5,1,.45,.1);
 const flame=K.fire(null,Y+7.1,3.35,1,.9);K.anim(t=>{flame.scale.setScalar(.35+.65*K.ease(K.seg(t,14.4,16.6)))});
 K.prop(null,'jug',Y+6,2.6,-2.8,1.6);
 K.prop(null,'menorahGold',Y,2,-9,2.8);K.box(null,'#6a5a44',Y,0,-9,5,2,3);
 [-13,13].forEach(x=>{K.column(null,Y+x,-10,16,'#d8ccb2');K.torch(null,Y+x*.8,6,-9.4)});
 tag(K,'השמן אינו מתערב',Y,1.5,5.4,.8,17,20.2);
 tag(K,'נצח ישראל',Y,11,0,1.5,20.4);
});

/* ===================================== הסיור ===================================== */
HAN.tour({id:'chan-e-after',name:'אחרי החנוכה',src:'חוברת "ימי החנוכה בהלכה ובאגדה", גמרא ומגילת תענית, ויוסף בן מתתיהו',steps:[
 {n:'29א',title:'סופו של המלך',text:'אנטיוכוס, שנלחם בארצות רחוקות, נענש משמים ומת רחוק מארצו.',
  src:'חוברת "ימי החנוכה בהלכה ובאגדה", עמ׳ 39–40',codes:['ב39','ב40'],
  card:['לפי החוברת: השמועות מיהודה הגיעו אליו כשנלחם בפרס ובבבל','הדרך על המפה והמרכבה הריקה – משוערות'],
  tag:'🗺️ ארץ רחוקה',dur:20,era:'T7',hour:16.5,scene:'e-king',
  cam:[{t:0,pos:[8,92,66],tgt:[8,0,2],to:{pos:[24,64,50],tgt:[26,0,6]},dive:[50,32.5]},
       {t:8,pos:[336,10,18],tgt:[320,3,-18],to:{pos:[332,8,12],tgt:[320,3,-14]}},
       {t:13,pos:[333,7,6],tgt:[320,2,-10],to:{pos:[342,17,22],tgt:[320,1,-16]}}]},

 {n:'29',title:'הפילים ליד בית צור',text:'ליזיאש חזר עם עשרות פילים שנראו כמבצרים. אלעזר, אחי יהודה, מסר את נפשו מול הפיל הגדול ביותר.',
  src:'חוברת עמ׳ 40–41 · קדמוניות יב,ט ומלחמות א,א (המספרים והמקום)',codes:['ב40','ב41','י14','י33','י35','י51','י52','ש13'],
  card:['משוער, ממוצע: 75,000 רגלים, 12,500 פרשים ו־56 פילים','בחוברת: "עשרות" פילים, לכל פיל 1,000 לוחמים ו־500 פרשים','לפי יוסף בן מתתיהו: בבית זכריה, במעבר צר','מספר לוחמי ישראל לא נמצא'],
  tag:'🐘 קרב הפילים',dur:22,count:{label:'לוחמי ליזיאש (משוער)',to:87500,of:false},era:'T7',hour:9,scene:'e-elephants',
  hop:{from:[50,32.5,'פרס'],to:[35.12,31.65,'ארץ ישראל']},
  cam:[{t:0,pos:[22,46,104],tgt:[0,2,-70],to:{pos:[15,28,68],tgt:[0,4,-44]}},
       {t:6,pos:[15,7,36],tgt:[0,8,-6],to:{pos:[10,5.5,32],tgt:[0,8.5,-1]}},
       {t:11.4,pos:[10,9,70],tgt:[0,4,34],to:{pos:[9,7,38],tgt:[0,7,6]}},
       {t:18.6,pos:[-8,10,32],tgt:[0,4,66],to:{pos:[-16,20,20],tgt:[0,4,74]}}]},

 {n:'30',title:'מצור ושלום',text:'ירושלים הייתה נצורה והאוכל אזל. פתאום שמע ליזיאש שיריב קם בארצו. הוא עשה שלום, ביטל את הגזירות וחזר.',
  src:'חוברת עמ׳ 41 · קדמוניות יב,ט,ז',codes:['ב41','י15'],
  card:['לפי החוברת: בית צור נפלה וירושלים נצורה','לפי החוברת: ליזיאש כרת ברית שלום וחזר לדמשק','לפי יוסף בן מתתיהו: חומת המקדש פורקה','מראה העיר והמחנה משוער'],
  tag:'🕊️ מצור ושלום',dur:22,era:'T7',hour:11,scene:'e-siege',
  cam:[{t:0,pos:[-260,330,-1150],tgt:[-80,20,-280],to:{pos:[-130,265,-1040]}},
       {t:5.8,pos:[80,-86,846],tgt:[60,-101,812],to:{pos:[70,-92,832],tgt:[60,-101,811]}},
       {t:10.6,pos:[-60,92,-390],tgt:[10,68,-495],to:{pos:[-46,74,-424],tgt:[-10,58,-458]}},
       {t:14.8,pos:[2,66,-420],tgt:[-25,53,-444],to:{pos:[-4,63,-426],tgt:[-24,53,-444]}},
       {t:18.2,pos:[-30,112,-90],tgt:[-30,36,-390],to:{pos:[-30,138,-48],tgt:[-30,36,-400]}}]},

 {n:'31',title:'יום ניקנור',text:'בי"ג באדר ניצחו את ניקנור, וקבעו את היום ליום טוב.',
  src:'תענית יח ע"ב · קדמוניות יב,י,ה',codes:['ח26','י16','י36','י37','י53'],
  card:['לפי יוסף בן מתתיהו: ניקנור עם 9,000, ויהודה עם עד 1,000 (משוער)','המקום: חדשה, ליד בית חורון (המקום על המפה משוער)','גמרא: יום ניקנור, י״ג באדר, נקבע ליום טוב'],
  tag:'🎺 יום ניקנור',dur:20,era:'T7',hour:10.5,scene:'e-nikanor',
  cam:[{t:0,pos:[0,42,40],tgt:[-1,1,0],to:{pos:[-1,28,32],tgt:[-1,1,3]},dive:[35.2,31.88],rise:[35.23,31.775]},
       {t:5.4,pos:[336,30,62],tgt:[300,3,-12],to:{pos:[322,20,46],tgt:[300,3,-14]}},
       {t:10.2,pos:[268,24,46],tgt:[300,2,-12],to:{pos:[274,30,56],tgt:[300,2,-26]}},
       {t:13.4,pos:[-282,15,30],tgt:[-300,3,-1],to:{pos:[-314,11,24],tgt:[-300,3.4,0]}}]},

 {n:'32',title:'יונתן והחומה',text:'יונתן בנה חומה שהפרידה בין החקרא ובין העיר.',
  src:'קדמוניות יג,ה,יא',codes:['י17'],
  card:['לפי יוסף בן מתתיהו: החומה ניתקה את החקרא מהשוק','החקרא: מצודה שבה ישב משמר היוונים','מקום החקרא והחומה ומראה העיר – משוערים'],
  tag:'🧱 חומה מול החקרא',dur:20,era:'T7',hour:9.5,scene:'e-wall',
  cam:[{t:0,pos:[205,55,640],tgt:[40,-20,462],to:{pos:[165,35,615]}},
       {t:6,pos:[60,-38,540],tgt:[35,-45,508],to:{pos:[54,-41,534]}},
       {t:11,pos:[150,24,470],tgt:[40,-44,490],to:{pos:[140,12,478]}},
       {t:15.6,pos:[70,0,650],tgt:[48,-26,470],to:{pos:[60,70,770],tgt:[30,-10,420]}}]},

 {n:'33',title:'שמעון והחקרא',text:'בימי שמעון יצאו אנשי החקרא, והמצודה נסתרה.',
  src:'מגילת תענית (כ"ג באייר) · קדמוניות יג,ו,ז',codes:['ח15','י18','י24'],
  card:['מגילת תענית: בכ״ג באייר יצאו אנשי החקרא מירושלים','לפי יוסף בן מתתיהו: סתרו את החקרא והנמיכו את ההר, שלוש שנים','בדגם יורדת המצודה בלבד; גובה הגבעה לא שונה','סדר העבודה, החומות ומראה העיר – משוערים'],
  tag:'⛏️ החקרא נסתרת',dur:22,era:'T8',hour:14,scene:'e-akra',
  cam:[{t:0,pos:[76,2,616],tgt:[42,-40,484],to:{pos:[66,-12,592]}},
       {t:4,pos:[76,-37,579],tgt:[46,-51,532],to:{pos:[70,-40,571]}},
       {t:8,pos:[225,70,615],tgt:[60,5,420],to:{pos:[170,55,590]}},
       {t:13,pos:[-110,50,570],tgt:[55,-18,430],to:{pos:[-60,40,590]}},
       {t:17.6,pos:[232,26,605],tgt:[-60,30,120],to:{pos:[238,62,660],tgt:[-70,55,-10]}}]},

 {n:'36',title:'שביתה לחג הסוכות',text:'בימי יוחנן הורקנוס בא מלך וצר על ירושלים. בחג הסוכות ביקשו ממנו להפסיק, והוא הסכים ואף שלח שי לקרבנות.',
  src:'חוברת עמ׳ 166–167, בשם יוסיפון',codes:['ב166','ב167'],
  card:['זה מלך מאוחר, לא אנטיוכוס של ימי הגזירות','לפי יוסיפון: 130 מגדלים מצפון, ושביתה לשמונה ימים','השי: פר שקרניו מצופות זהב, וכלי כסף וזהב עם בשמים','מספר החיילים לא נמצא; מראה העיר, החומה ומקום השער – משוערים'],
  tag:'🌿 שביתת סוכות',dur:22,era:'T8',hour:15,scene:'e-sukkot',
  cam:[{t:0,pos:[-250,270,-1010],tgt:[-30,40,-350],to:{pos:[-170,225,-900]}},
       {t:5.8,pos:[10,66,-394],tgt:[-31,59,-442],to:{pos:[-6,61,-422],tgt:[-31,59,-447]}},
       {t:10.8,pos:[76,-34,612],tgt:[34,-45,545],to:{pos:[64,-40,594]}},
       {t:13.2,pos:[237,32,-14],tgt:[160,18,-57],to:{pos:[203,15,-30],tgt:[163,9,-57]}}]},

 {n:'34',title:'שליחים ברומא',text:'שליחים יצאו לרומא לכרות ברית.',
  src:'קדמוניות יב,י,ו',codes:['י39'],
  card:['לפי יוסף בן מתתיהו: יהודה שלח את השליחים','דרך הים על המפה משוערת','מראה האנייה והבניין ברומא משוער'],
  tag:'⛵ שליחים לרומא',dur:20,era:'T7',hour:10,scene:'e-rome',
  hop:{from:[35.23,31.775,'ירושלים'],to:[12.5,41.9,'רומא']},
  cam:[{t:0,pos:[10,88,70],tgt:[2,0,6],to:{pos:[-8,70,52],tgt:[-12,0,0]}},
       {t:6,pos:[408,13,28],tgt:[390,5,0],to:{pos:[420,9,20],tgt:[403,5,0]}},
       {t:12.5,pos:[-378,20,40],tgt:[-400,4,-8],to:{pos:[-389,9,10],tgt:[-400,4,-12]}}]},

 {n:'35',title:'נצח ישראל',text:'ממלכות קמו ונפלו, ועם ישראל נשאר עם תורתו, כמו שמן שאינו מתערב במשקים אחרים.',
  src:'חוברת עמ׳ 41–42 ו־183 (בשם שיר השירים רבה)',codes:['ב41','ב42','ב183'],
  card:['שיר השירים רבה: מה השמן אינו מתערב במשקים אחרים, כך ישראל','הממלכות על המפה: להמחשה, וגבולותיהן משוערים'],
  tag:'🕯️ נצח ישראל',dur:22,era:'T8',hour:17,scene:'e-netzach',
  cam:[{t:0,pos:[10,100,72],tgt:[8,0,4],to:{pos:[0,78,60],tgt:[-2,0,6]},dive:[12.5,41.9],rise:[12.5,41.9]},
       {t:8.4,pos:[316,13,24],tgt:[300,3,-4],to:{pos:[308,9,17],tgt:[301,3,-2]}},
       {t:14.4,pos:[-297,10,19],tgt:[-300,6,0],to:{pos:[-298,9,14],tgt:[-300,6,0]}},
       {t:19.8,pos:[-298,9,14],tgt:[-300,6,0],to:{pos:[-294,13,27],tgt:[-300,6.5,-3]}}]}
]});
}
