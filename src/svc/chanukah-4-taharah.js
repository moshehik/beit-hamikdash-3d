/* סיור חנוכה ד: "טיהור וחנוכה" (docs/chanukah/script.md, תחנות 19–28א; 22ב לא נבנית).
   רוב התחנות בתוך הדגם (סצנות temple: אנשים, חפצים ותנועה); 22א, 28, 28א בסצנה נפרדת. ב-24א המפה והמטע בבמה צדדית, והסוף בהיכל של הדגם.
   כל תנועה היא פונקציה של זמן התחנה בלבד. קואורדינטות המצלמה חושבו מהקוד ולא נבדקו חזותית. */
{
const clamp=v=>v<0?0:v>1?1:v;
const sm=(t,a,b)=>{const k=clamp((t-a)/Math.max(.001,b-a));return k*k*(3-2*k)};
const lerp=(a,b,k)=>a+(b-a)*k;
const lin=c=>new T.Color(c).convertSRGBToLinear();
const SOUTH=0,EAST=Math.PI/2,NORTH=Math.PI,WEST=-Math.PI/2;

/* ---------- אנשים ---------- */
const fy=(x,z)=>floorY(x,z);                                                   // רק בתוך build/update
const man=(K,g,type,x,z,o={})=>K.person(g,Object.assign({type,x,z,y:o.y==null?fy(x,z):o.y},o));
const bodyOf=P=>P.g.children[0],armL=P=>bodyOf(P).children[1],armR=P=>bodyOf(P).children[2];
const heldOf=P=>armR(P).children[1];                                            // החפץ שביד ימין (אם ניתן hold)
/* הולכים על רצפה משופעת (מדרגות, כבש, הר): מתקנים את הגובה לפי המקום */
const stick=(list,h)=>list.forEach(P=>{if(!P.g.visible)return;const p=P.g.position;p.y=h(p.x,p.z)+(p.y-P.y)});
const place=(P,x,y,z,face)=>{P.g.position.set(x,y,z);if(face!=null)P.g.rotation.y=face};
/* השתחוויה מלאה: הגוף כולו על הארץ, ידיים פשוטות לפנים */
const prostrate=(P,k)=>{if(k<=0)return;const b=bodyOf(P);b.rotation.x=1.5*k;b.position.y=.42*k;b.rotation.y=0;armL(P).rotation.x=armR(P).rotation.x=-2.9*k;P.g.children[1].visible=P.g.children[2].visible=k<.6};
/* חפץ ביד: מוט עץ/ברזל/את מעץ */
const inHand=(K,P,parts)=>{const g=K.group(armR(P));g.position.set(0,-1.02,.06);parts(g);return g};
const woodSpade=(K,P)=>inHand(K,P,g=>{K.box(g,'#8a6436',0,-1.1,.45,.09,1.5,.09).rotation.x=-.5;K.box(g,'#9a7442',0,-1.35,.95,.5,.5,.08).rotation.x=-.5});
/* קרע בבגד: שני פסים כהים בחזה */
const tornMark=(K,P)=>{const g=K.group(bodyOf(P));[-1,1].forEach(s=>{const m=K.box(g,'#2a1a12',s*.09,1.86,.38,.06,.55,.04);m.rotation.z=-s*.34});g.visible=false;return g};

/* ---------- הרבה פריטים בקריאת ציור אחת; list = [x, y(מרכז), z, sx, sy, sz, ry] ---------- */
const inst=(K,g,col,list,geo)=>{const im=new T.InstancedMesh(geo||new T.BoxGeometry(1,1,1),K.mat(col),list.length),o=new T.Object3D();
 list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.set(0,a[6]||0,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;(g||K.root).add(im);return im};
/* מוט (תיבה באורך 1 לאורך x) בין שתי נקודות */
const setRod=(m,ax,ay,az,bx,by,bz)=>{const d=new T.Vector3(bx-ax,by-ay,bz-az),L=Math.max(.05,d.length());m.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);m.scale.x=L;m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize())};
/* ---------- קרקע ההר מחוץ לחומות: אותו משטח משולשים שמצייר jerusalem.js (220 חלוקות על 7000) ---------- */
const gH=(x,z)=>{const S=7000/220,ix=Math.floor((x+3500)/S),iz=Math.floor((z+3500)/S),x0=-3500+ix*S,z0=-3500+iz*S,u=(x-x0)/S,v=(z-z0)/S;
 const a=terrH(x0,z0),b=terrH(x0+S,z0),c=terrH(x0,z0+S),d=terrH(x0+S,z0+S);return(u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))+.1};

/* ---------- להבה קטנה, כיפת רקע להמחשה, מנורות להשוואה ---------- */
let _sg=null;const sphG=()=>_sg||(_sg=new T.SphereGeometry(1,8,6));
const flame=(K,g,x,y,z,s)=>{const m=new T.Mesh(sphG(),K.basic('#ffb13a'));m.position.set(x,y,z);m.scale.set(s*.55,s,s*.55);(g||K.root).add(m);
 K.anim(t=>{m.scale.y=s*(1+.2*Math.sin(t*11+x*7+z*5))});return m};
/* "במה" להמחשה בתוך הדגם (גבוה מעליו): כיפה סגורה שמסתירה את מה שמסביב */
const dome=(g,x,y,z,r,top,bot)=>{const geo=new T.SphereGeometry(r,28,16),p=geo.attributes.position,col=new Float32Array(p.count*3),a=lin(top),b=lin(bot),c=new T.Color();
 for(let i=0;i<p.count;i++){const k=clamp(p.getY(i)/r*1.5+.15);c.copy(b).lerp(a,k);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 geo.setAttribute('color',new T.BufferAttribute(col,3));const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false}));m.position.set(x,y,z);g.add(m);return m};
/* מנורה: kind 'spit' = שבעה שפודים, 'arms' = קנים (להמחשת כסף וזהב) */
const lamp7=(K,g,x,y,z,col,kind,s=1)=>{const G=K.group(g);G.position.set(x,y,z);G.scale.setScalar(s);const m=K.mat(col,{metalness:.5,roughness:.35,emissive:lin(col).multiplyScalar(.22)});
 const rods=[],flames=[];
 if(kind=='spit'){K.box(G,m,0,0,0,3.2,.2,.7);K.box(G,m,0,1.1,0,2.9,.12,.12);for(let i=0;i<7;i++){const R=K.group(G),X=(i-3)*.45;K.cyl(R,m,X,.2,0,.07,2.9);K.ball(R,m,X,3.14,0,.17,.08,.12);rods.push(R)}}
 else{K.cyl(G,m,0,0,0,.55,.3);K.cyl(G,m,0,.3,0,.08,2.8);for(let i=1;i<=3;i++){const r=i*.45,Y=3.1-i*.5,t=new T.Mesh(new T.TorusGeometry(r,.065,6,20,Math.PI),m);t.position.set(0,Y,0);t.rotation.x=Math.PI;G.add(t);
   [-r,r].forEach(X=>K.cyl(G,m,X,Y,0,.065,3.1-Y))}for(let i=-3;i<=3;i++)K.ball(G,m,i*.45,3.16,0,.17,.09,.12)}
 for(let i=0;i<7;i++){const f=flame(K,G,(i-3)*.45,3.42,0,.22);f.visible=false;flames.push(f)}
 return{G,rods,flames}};

/* ==================================================================== 19 · עולים לירושלים ==================================================================== */
HAN.scene('d-return',K=>{
 const A=K.group(),B=K.group(),C=K.group(),D=K.group(),walkers=[],stairs=[];
 // א. הלוחמים הכהנים באים אל הר הבית
 for(let r=0;r<5;r++)for(let c=0;c<3;c++){const x=-15+c*4,z=58+r*3.8,P=man(K,A,(r+c)%4==1?'kohen':'soldier',x,z,{y:0,face:NORTH,hold:r==0&&c==1?'staff':(r+c)%3==0?'spear':null});P.path([[x,z-24]],{speed:4.6});walkers.push(P)}
 const lead=walkers[1],lblLead=K.label(A,'בני חשמונאי',-11,7,56,1.7);
 K.flag(A,-17.5,0,50,'#2a4a8a',8);
 // ב. עולים במעלות אל השער השרוף
 for(let r=0;r<4;r++)for(let c=0;c<3;c++){const x=-14.5+c*3.6,z=34+r*3.6,P=man(K,B,(r*3+c)%5==2?'elder':'soldier',x,z,{face:NORTH,hold:c==2&&r==1?'spear':null});P.path([[x,z-17]],{speed:4.4,start:5});stairs.push(P)}
 K.label(B,'שער שרוף',-11,30,15,2);
 // ג. בתוך העזרה: רואים, קורעים בגדים ובוכים
 const spots=[[-15,-9],[-11.4,-7],[-7.6,-10],[-13,-3],[-8.6,-2],[-15.6,2],[-6.4,-5],[-10,2.5],[-12,-12]];
 const mourn=spots.map((q,i)=>{const P=man(K,C,i==1?'elder':i%3==0?'kohen':'soldier',q[0]*.5-5.5,7,{y:16,face:NORTH+.5});P.path([q],{speed:8.5,start:9,face:NORTH+.5+(i%3-1)*.25});
   if(i%3==0)P.act('kneel',11.3,14.5);else if(i%3==1)P.act('raise',11.2,12.9).act('bow',12.9,14.5);else P.act('bow',11.4,12.6).act('raise',12.6,14.5);return{P,torn:tornMark(K,P),at:11.1+(i%4)*.25}});
 K.label(C,'קורעים את בגדיהם ובוכים',-11,23.4,-4,1.5);
 // עשבים גבוהים ומפולת קטנה – מתפנים בסוף
 const R=K.rng(191),tufts=[];for(let i=0;i<110;i++){const x=-17+R()*14,z=-17+R()*24,h=.5+R()*1.3;tufts.push([x,16+h/2,z,.14+R()*.16,h,R()*6,(R()-.5)*.5])}
 const weeds=new T.InstancedMesh(new T.ConeGeometry(1,1,6),K.mat('#5f6b2e'),tufts.length),o=new T.Object3D();
 tufts.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[3]);o.rotation.set(a[6],a[5],a[6]);o.updateMatrix();weeds.setMatrixAt(i,o.matrix)});weeds.frustumCulled=false;K.root.add(weeds);
 const rubble=[];for(let i=0;i<26;i++){const s=.4+R()*1.1,m=K.box(null,i%2?'#a89c85':'#97896f',-18+R()*4.5,16+(i>18?.7:0),1+R()*6,s,s*.7,s,R()*3);rubble.push(m)}
 // ד. מיד מתחילים לטהר
 const pullers=[[-13,-6],[-9,-11],[-7,-3],[-12,1],[-9.5,5]].map((q,i)=>{const P=man(K,D,i%2?'kohen':'soldier',q[0],q[1],{y:16,face:i*1.9});P.act('dig');return P});
 const haul=[0,1,2,3].map(i=>{const x=-15,z=1+i*1.7,P=man(K,D,i%2?'kohen':'soldier',x,z,{y:16,hold:'stone'});P.path([[-5.5,-8+i*3.4]],{speed:4,start:14.5+i*.4,pingpong:true});return P});
 K.box(D,'#b3a68c',-4.8,16,-4,2.6,.9,5);K.box(D,'#a89c85',-4.8,16.9,-4,1.6,.7,3.4);
 K.label(D,'מתחילים לטהר',-11,22.8,-6,1.6);
 K.birds(9,46,52);
 return c=>{const t=c.t;A.visible=t<5;B.visible=t>=5&&t<9;C.visible=t>=9&&t<14.5;D.visible=t>=14.5;
  stick(walkers,fy);stick(stairs,fy);
  lblLead.position.set(lead.g.position.x,7.2,lead.g.position.z);
  mourn.forEach(m=>m.torn.visible=t>=m.at);
  weeds.count=Math.round(tufts.length*(1-.75*sm(t,14.8,19.5)));
  const gone=Math.round(14*sm(t,15,19.5));rubble.forEach((m,i)=>m.visible=i<rubble.length-gone)}},{temple:true});

/* ==================================================================== 20 · משמר מול החקרא ==================================================================== */
HAN.scene('d-guard',K=>{
 const A=K.group(),G=K.group(),outer=[];
 // הכהנים עובדים בעזרה
 [[-14,-10],[-10,-3],[-7,-13]].forEach((q,i)=>{const P=man(K,A,'kohen',q[0],q[1],{y:16,face:i*2.2});P.act(i==2?'work':'dig')});
 [0,1,2].forEach(i=>{const P=man(K,A,'kohen',-15.5,-2-i*4.2,{y:16,hold:'stone'});P.path([[-6,-1-i*4.6]],{speed:3,pingpong:true,start:i*.5})});
 man(K,A,'kg',-12,3,{y:16,face:NORTH}).act('point',1,3.5).act('talk',3.5,5);
 K.box(A,'#a89c85',-5,16,-9,2.2,.8,3);K.label(A,'הכהנים עובדים בטהרה',-11,22.6,-8,1.5);
 // משמר הלוחמים מצפון לחקרא
 const watch=(x,z,o={})=>{const P=man(K,G,'soldier',x,z,Object.assign({y:gH(x,z),hold:['spear','shield'],face:SOUTH},o));outer.push(P);return P};
 for(let r=0;r<2;r++)for(let i=0;i<10;i++){const x=23+i*4.3+r*2,z=345-r*5.5,P=watch(x-38,z-r);P.path([[x,z]],{speed:7.2,start:4.6+r*.5,face:SOUTH})}
 const officer=watch(44,352,{hold:'spear'});officer.act('point',9.5,12.5).act('talk',12.5,16);
 const lblG=K.label(G,'משמר ישראל',44,gH(44,345)+8,345,2.4);
 const p1=watch(4,356);p1.path([[78,356]],{speed:3.4,pingpong:true,start:5});
 const p2=watch(80,360);p2.path([[8,360]],{speed:3,pingpong:true,start:5});
 [[12,322],[27,314],[72,318]].forEach(([x,z],i)=>{const m=K.tent(G,x,z,1.5,i==1?'#bfae88':'#c9b894');m.position.y=gH(x,z)});
 K.fire(G,48,gH(48,322),322,1.3);K.smoke(G,48,gH(48,322)+2,322,{h:16,s:.7});
 [[45,321],[51,319],[50,325]].forEach(([x,z],i)=>{const P=watch(x,z,{hold:null,face:Math.atan2(48-x,322-z)});P.act(i?'sit':'work')});
 K.flag(G,20,gH(20,350),350,'#2a4a8a',9);K.flag(G,70,gH(70,350),350,'#2a4a8a',9);
 [[-8,330],[0,364],[92,332],[100,362],[84,300],[-14,300]].forEach(([x,z],i)=>{const m=K.tree(G,i%3==2?'cypress':'olive',x,z,1.5+(i%2)*.4);m.position.y=gH(x,z)-.2});
 const rk=K.group(G);rk.position.y=gH(32,368);K.rocks(rk,9,32,368,14,1);
 // בראש החקרא: אנשי המצודה מביטים (מקום החקרא משוער)
 const ay=terrH(60,420),top=ay+44;
 [0,1,2,3,4,5,6,7].forEach(i=>{const x=14+i*13.5,P=K.person(G,{type:'greek',x,z:390,y:top,face:NORTH,hold:['spear','shield']});if(i%3==1)P.path([[x+9,390]],{speed:2,pingpong:true});else if(i%3==2)P.act('point',9,13)});
 [14,106].forEach(x=>K.flag(G,x,ay+68,402,'#a01c1c',11));
 K.label(G,'החקרא',56,ay+58,383,5);
 return c=>{const t=c.t;A.visible=t<5;G.visible=t>=5;stick(outer,gH);lblG.visible=t>=9&&t<12.5}},{temple:true});

/* ==================================================================== 21 · אבנים שאסור לשבור ==================================================================== */
HAN.scene('d-genizah',K=>{
 const A=K.group(),B=K.group(),C=K.group(),Y=16;
 // א. מה שנשאר מהמזבח שטימאו: אבנים שמפרקים בזהירות, אחת אחת
 const list=[],R=K.rng(211);
 for(let l=0;l<3;l++)for(let i=0;i<11-l;i++)for(let j=0;j<11-l;j++){const x=-39+i*2.55+l*1.3,z=-56+j*2.55+l*1.3;list.push([x,Y+.8+l*1.55,z,R(),(l*1000)+(x+z+100)])}
 list.sort((a,b)=>a[4]-b[4]);                                                   // העליונות והקרובות לפינה הדרומית־מזרחית נלקחות ראשונות
 const pile=new T.InstancedMesh(new T.BoxGeometry(1,1,1),K.mat('#b3aa96'),list.length),o=new T.Object3D();
 list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(2.35,1.5,2.35);o.rotation.set(0,(a[3]-.5)*.12,0);o.updateMatrix();pile.setMatrixAt(i,o.matrix)});pile.frustumCulled=false;A.add(pile);
 // שניים נושאים יחד אבן גדולה ושלמה
 const pairs=[[-8,-30,-5,-38],[-12,-22,-5,-24]].map((q,i)=>{const stone=K.box(A,'#c6bda8',q[0],Y+1.5,q[1],1.2,1.1,3);const a=man(K,A,'kohen',q[0],q[1]-2.1,{y:Y,face:SOUTH}).act('carry'),b=man(K,A,'kohen',q[0],q[1]+2.1,{y:Y,face:NORTH}).act('carry');return{stone,a,b,q,i}});
 [0,1,2,3].forEach(i=>{const x=-9.2,z=-52+i*6,P=man(K,A,'kohen',x,z,{y:Y,face:WEST,hold:'stone'});P.path([[-5,z-9]],{speed:2.6,start:1.2+i*.9})});
 man(K,A,'kg',-4.6,-31,{y:Y,face:WEST}).act('point',.8,2.6).act('talk',2.6,5);
 K.label(A,'אבנים שטימאו: לא משתמשים ולא שוברים',-22,29,-40,2.1);
 // ב. התהלוכה אל בית המוקד
 [0,1,2,3,4,5,6].forEach(i=>{const x=-47.5-(i%2)*1.6,z=-90-i*4,P=man(K,B,i==3?'elder':'kohen',x,z,{y:Y,face:NORTH,hold:'stone'});P.path([[x,Math.max(-108,z-20)],[-53,-111.5],[-55.5,-115.5]],{speed:4.2,start:5})});
 K.label(B,'אל בית המוקד',-55,31,-115,1.9);
 // ג. בבית המוקד: הלשכה המזרחית־צפונית (מקומה משוער), והאבנים נערמות בה
 const w='#cdbf9f';[[-61.2,-136.9,6.6,.5],[-61.2,-129.6,6.6,.5],[-64.4,-135.4,.5,2.8],[-64.4,-131,.5,2.8]].forEach(q=>K.box(C,w,q[0],Y,q[1],q[2],3.2,q[3]));
 const stones=[];for(let lv=0;lv<3;lv++)for(let i=0;i<5-lv;i++)for(let j=0;j<2;j++)stones.push(K.box(C,'#e4ddcc',-61.3+j*1.35,Y+lv*.82,-135.6+lv*.6+i*1.2,1.15,.8,1.02,(R()-.5)*.12));
 const carriers=[0,1,2].map(i=>{const P=man(K,C,'kohen',-69.5-i*.3,-127,{y:Y,hold:'stone'});P.path([[-65.6,-133.2]],{speed:2.7,pingpong:true,start:8.6+i*1.4});return{P,start:8.6+i*1.4,len:Math.hypot(-65.6+69.5+i*.3,-133.2+127)}});
 const stacker=man(K,C,'kohen',-63,-134.8,{y:Y,face:EAST});stacker.act('work',9.5,16.5).act('bow',16.5,18);
 man(K,C,'kg',-67.5,-136.2,{y:Y,face:SOUTH+.7}).act('point',9,11).act('talk',11,15).act('raise',16.4,18);
 man(K,C,'elder',-62.5,-127.2,{y:Y,face:NORTH}).act('read',9,18);
 K.label(C,'לשכת הגניזה (משוער)',-61.5,22.6,-133,1.2);
 return c=>{const t=c.t;A.visible=t<5;B.visible=t>=5&&t<8.5;C.visible=t>=8.5;
  pile.count=list.length-Math.round(44*sm(t,.3,5));
  pairs.forEach(p=>{const k=sm(t,.8+p.i*.7,5),x=lerp(p.q[0],p.q[2],k),z=lerp(p.q[1],p.q[3],k),yaw=Math.atan2(p.q[2]-p.q[0],p.q[3]-p.q[1])*.3,lift=sm(t,.2+p.i*.5,1+p.i*.5);
   p.stone.position.set(x,Y+.55+1.5*lift,z);place(p.a,x,Y+Math.abs(Math.sin(t*5))*.06,z-2.1);place(p.b,x,Y+Math.abs(Math.cos(t*5))*.06,z+2.1)});
  const n=Math.floor(stones.length*clamp((t-9.4)/7));stones.forEach((s,i)=>s.visible=i<n);
  carriers.forEach(q=>{const d=Math.max(0,t-q.start)*2.7%(2*q.len);heldOf(q.P).visible=d<q.len})}},{temple:true});

/* ==================================================================== 22א · אבנים חלקות (סצנה נפרדת) ==================================================================== */
HAN.scene('d-hewn',K=>{
 K.sky({kind:'day',r:480});K.ground('#bda776',420,{patch:'#a8915f'});
 [[-150,-120,60,40],[-90,-150,70,52],[-20,-165,60,36],[40,-160,55,30],[-170,-20,55,34],[-150,100,60,30],[-40,170,80,30]].forEach(([x,z,r,h],i)=>K.mountain(null,x,z,r,h,i%2?'#9c8a5e':'#8c8a58'));
 const men=(g,type,x,z,o={})=>K.person(g,Object.assign({type,x,z},o));
 /* א. בדיקת האבן (x=0) */
 const stoneMat=K.mat('#e9e3d3',{roughness:.45});
 [-1.1,1.1].forEach(x=>K.box(null,'#7a5a36',x,0,0,.5,1.3,1.3));
 const best=K.group();best.position.set(0,1.3,0);K.box(best,stoneMat,0,0,0,3,1.2,1.7);
 const shine=K.ball(null,K.basic('#fff6c8',{transparent:true,opacity:.8}),0,2.62,.7,.16);
 const checker=men(null,'elder',-1,-1.7,{face:SOUTH});checker.act('point',.4,6.5);
 const helper=men(null,'kohen',2.6,0,{face:WEST});helper.act('talk',1.5,6);
 men(null,'man',-3.4,.4,{face:EAST,col:'#6a5a4a'}).act('bow',2,5);
 // אבן פגומה (פגימה בפינה) מוצאת הצידה
 const bad=K.group();K.box(bad,'#d8cfba',0,0,0,1.5,1,1.1);K.box(bad,'#5a4a36',.55,.62,.42,.5,.4,.32,.6);
 const outMan=men(null,'man',5,2,{hold:null,col:'#5a6a52'});outMan.path([[12,5]],{speed:2.4,start:3.2});outMan.act('carry',0,3.2);
 K.label(null,'פגומה – לא',6.4,3.4,3,.8);
 K.box(null,'#8a2a22',-6.5,0,3.6,3.6,.12,2.4);                                  // כלי ברזל מונחים בצד
 [[-7.6,3.2],[-6.4,4],[-5.4,3.3]].forEach(([x,z],i)=>{K.box(null,'#6a4a2c',x,.14,z,.18,.18,1.7,i*.7);K.box(null,'#6b7078',x+Math.sin(i*.7)*.8,.14,z+Math.cos(i*.7)*.8,.7,.28,.38,i*.7)});
 K.label(null,'בלי ברזל!',-6.5,2.4,4,1);K.label(null,'אבן שלמה וחלקה',0,5.6,0,1.1);
 for(let i=0;i<5;i++)K.box(null,stoneMat,-3+i*1.5,0,-5,1.3,.9,1,(i%2)*.12);
 K.tent(null,9,-9,1.4);K.tree(null,'olive',-11,-8,1.7);K.tree(null,'palm',13,-12,1.2);
 /* ב. אדמה שלא עבדו בה (x=-70) */
 const grass=[],Rg=K.rng(224);while(grass.length<260){const x=-96+Rg()*52,z=-22+Rg()*44,h=.4+Rg();if(Math.hypot(x+70,z)>8)grass.push([x,h/2,z,.12+Rg()*.14,h,.12+Rg()*.14,Rg()*6])}
 inst(K,null,'#66752f',grass,new T.ConeGeometry(1,1,6));
 K.cyl(null,'#4a3620',-70,0,0,5.6,.12,24);
 const clods=[],R=K.rng(223);for(let i=0;i<34;i++){const a=i/34*6.283,r=6+R()*1.5,s=.6+R()*1;clods.push({m:K.ball(null,i%2?'#7a5a38':'#8a6a42',-70+Math.cos(a)*r,.1,Math.sin(a)*r,s,s*.6,s),s})}
 const spoil=K.cone(null,'#7a5a38',-79,0,-5,3.6,3,9);
 const raised=[[-70,0],[-72.6,2.2],[-67.8,-2]].map(([x,z],i)=>{const g=K.group();g.position.set(x,-1,z);K.box(g,stoneMat,0,0,0,2,1.1,1.4,i*.6);return{g,x,z}});
 const lifters=[[-74,0,EAST],[-66,0,WEST]].map(([x,z,f])=>{const P=men(null,'man',x,z,{face:f});P.act('work',6,9).act('carry',9,12);return P});
 const ropes=[-1,1].map(s=>{const m=K.box(null,'#a88c5c',-70+s*2.4,1.6,0,.09,3.4,.09);return{m,s}});
 [[-75,-5],[-65,-4.5],[-74.5,5],[-66,5.5]].forEach(([x,z],i)=>{const P=men(null,i==1?'boy':'man',x,z,{face:Math.atan2(-70-x,-z)});P.act('dig');woodSpade(K,P)});
 const brush=men(null,'kohen',-62,2.5,{face:WEST});brush.act('talk',6,12);
 for(let i=0;i<6;i++)K.box(null,stoneMat,-62+(i%3)*1.9,i>2?1:0,8+(i>2?.2:0),1.7,1,1.2,(i%2)*.1);
 K.label(null,'אדמה שלא עבדו בה',-70,7.5,-6,1.7);
 [[-92,-18],[-52,-20],[-90,18]].forEach(([x,z],i)=>K.tree(null,i?'cypress':'olive',x,z,1.5));
 /* ג. מן הים (x=+80) */
 K.box(null,'#dcc794',77,-.9,0,22,1,260);
 K.water(null,155,0,134,300,.2);
 const foam=[];for(let i=0;i<14;i++)foam.push(K.box(null,K.basic('#eef6fa',{transparent:true,opacity:.7}),88,.22,-39+i*6,.7,.05,4.4));
 const peb=[[],[]];for(let i=0;i<110;i++){const x=80+R()*10,z=-26+R()*52,s=.25+R()*.55;peb[i%3?0:1].push([x,s*.35,z,s,s*.55,s*.8,R()*3])}
 ['#d9d4c6','#bcb7aa'].forEach((col,i)=>inst(K,null,col,peb[i],sphG()));
 [[85,-7],[87,-1],[84,5],[88,10]].forEach(([x,z],i)=>{const P=men(null,i==2?'boy':'man',x,z,{face:EAST+(i-1.5)*.7});P.act(i%2?'work':'dig')});
 [0,1,2].forEach(i=>{const P=men(null,'man',83,-4+i*6,{hold:'stone'});P.path([[72.5,-6+i*6]],{speed:2.6,pingpong:true,start:11+i*.8})});
 [[71,-7],[70.5,1]].forEach(([x,z],i)=>K.donkey(null,{x,z,face:i?NORTH:SOUTH,load:1}));
 const ship=K.ship(null,{x:112,z:-30,face:0});ship.path([[112,34]],{speed:2.2});
 K.label(null,'אבנים מן הים',83,7,-6,1.7);K.label(null,'הים הגדול',104,5,4,2);
 K.tree(null,'palm',70,-16,1.4);K.tree(null,'palm',69,30,1.2);
 /* ד. מביאים לירושלים */
 const D=K.group();
 const convoy=[0,1,2,3].map(i=>{const x=62+i*8,a=K.donkey(D,{x,z:26,face:WEST,load:1});a.path([[x-40,26]],{speed:4.4,start:16});const m=men(D,i%2?'man':'kohen',x+1,28.6,{face:WEST,hold:i%2?'staff':'sack'});m.path([[x-39,28.6]],{speed:4.4,start:16});return a});
 const wagon=K.group(D);K.prop(wagon,'wagon',0,0,0,1.1);for(let i=0;i<4;i++)K.box(wagon,stoneMat,(i%2)*1.1-.55,1.7+(i>1?.75:0),(i%2?-.8:.8),1,.75,1.4);
 K.box(D,'#cbb68a',45,-.95,27.3,90,1,7);
 const lblD=K.label(D,'אל ירושלים',44,7,24,1.8);
 K.birds(10,86,24);
 return c=>{const t=c.t;
  best.rotation.y=sm(t,1.8,4.6)*Math.PI;                                         // מסובבים ובודקים את כל הצדדים
  shine.position.set(-1.3+2.6*(.5-.5*Math.cos(t*1.7)),2.62,.62);shine.visible=t<6;
  bad.position.set(t<3.2?5:outMan.g.position.x,t<3.2?(t<2.4?0:sm(t,2.4,3.2)*1.5):1.5,t<3.2?2.9:outMan.g.position.z+.9);
  clods.forEach((q,i)=>{const k=.45+.55*sm(t,6+(i%6)*.3,9+(i%6)*.4);q.m.scale.set(q.s*k,q.s*.6*k,q.s*k)});
  spoil.scale.y=3*(.35+.65*sm(t,6,11));spoil.position.y=spoil.scale.y/2;
  raised.forEach((q,i)=>q.g.position.y=-1.15+(i==0?3.1:1.35)*sm(t,7+i*.9,9.6+i*.9));
  ropes.forEach(r=>{const top=2.2,low=raised[0].g.position.y+.6,x0=-70+r.s*3.4,x1=-70+r.s*.9,L=Math.hypot(x1-x0,low-top);r.m.position.set((x0+x1)/2,(top+low)/2,0);r.m.scale.y=L;r.m.rotation.z=Math.atan2(-(x1-x0),low-top);r.m.visible=t>=6.5&&t<12});
  foam.forEach((m,i)=>m.position.x=87.6+Math.sin(t*1.3+i*.8)*1.5);
  D.visible=t>=16;wagon.position.set(52-Math.max(0,t-16)*4.4,0,25.5);wagon.rotation.y=WEST;lblD.position.x=convoy[0].g.position.x-6}});

/* ==================================================================== 22 · מזבח חדש ==================================================================== */
HAN.scene('d-altar',K=>{
 const Y=16,L=11;                                                               // המנוע בונה את שכבות המזבח לאורך 11 שניות
 const top=t=>Math.min(9,Math.floor(t/L*12));
 const rampY=z=>Y+9*clamp((2.7-z)/30.7);
 // נושאי אבנים אל המזבח ממזרח ומדרום
 const haul=(x0,z0,x1,z1,i,item)=>{const P=man(K,null,'kohen',x0,z0,{y:Y,hold:item||'stone'});P.path([[x1,z1]],{speed:3.2,pingpong:true,start:i*.45});return{P,start:i*.45,len:Math.hypot(x1-x0,z1-z0)}};
 const hs=[haul(-4.4,-30,-8.8,-34,0),haul(-4.4,-38,-8.8,-40,1),haul(-4.4,-48,-8.8,-46,2),haul(-4.4,-60,-8.8,-55,3),haul(-4,6,-15,3.6,4,'sack'),haul(-48,-20,-43,-28,5),haul(-49,-46,-43,-42,6)];
 [[-6.4,-27],[-6.4,-36],[-6.4,-45],[-6.4,-19]].forEach(([x,z],j)=>{for(let i=0;i<5;i++)K.box(null,'#e4ddcc',x+(i%2)*1.15,Y+(i>2?.75:0),z+(i%3)*1.05,1.05,.75,.95,(i+j)*.11)});
 // מערבבים סיד
 const mixers=[[-3.5,-56],[-4,-13]].map(([x,z],i)=>{K.box(null,'#6a4a2c',x,Y,z,3.4,.9,2.6);K.box(null,'#f2efe4',x,Y+.55,z,3,.42,2.2);K.ball(null,'#f2efe4',x+2.6,Y,z+.6,1.3,.8,1.3);
  const a=man(K,null,'man',x-2.6,z,{y:Y,face:EAST,hold:'staff',col:'#7a6a4a'});a.act('dig');const b=man(K,null,'kohen',x,z+2.4,{y:Y,face:NORTH});b.act('pour',0,L);b.act('work',L,99);return a});
 // בראש הבניין: יוצקים אבנים וסיד
 const onTop=[[-17,-35],[-22,-47],[-31,-37],[-19,-51]].map((q,i)=>{const P=K.person(null,{type:'kohen',x:q[0],z:q[1],y:Y,face:[EAST,.6,SOUTH+1,EAST-.5][i],hold:i==1?'jug':i==3?'stone':null});P.act(i%2?'pour':'work',0,L+1.5).act('raise',14,18);return{P,q}});
 const splash=onTop.slice(0,3).map(w=>({w,m:K.cyl(null,K.basic('#f6f3ea',{transparent:true,opacity:.92}),0,0,0,.9,.12,12)}));
 // אחרי הבנייה: עולים בכבש, ומסיידים את הדפנות
 const climbers=[0,1,2].map(i=>{const P=man(K,null,i==0?'kg':'kohen',-23-i*3,4+i*2,{y:Y,face:NORTH,hold:i==0?null:i==1?'jug':'stone'});P.path([[-23-i*3,-25.5]],{speed:4.4,start:10.6+i*.5,face:NORTH});if(i==0)P.act('raise',15.5,18);return P});
 const white=[-30,-44,-55].map(z=>{const P=man(K,null,'kohen',-8.7,z,{y:Y,face:WEST});P.show(L,99);P.act('work',L,15).act('raise',15,18);inHand(K,P,g=>{K.box(g,'#8a6436',0,-.1,.5,.1,.1,1.4);K.box(g,'#fbf9f2',0,-.2,1.25,.55,.35,.3)});return P});
 man(K,null,'elder',-3,-18,{face:WEST-.5}).act('point',1,4).act('talk',6,10).act('raise',13,18);
 K.crowd(null,6,{x:3.8,z:-64,w:5,d:12,y:13.5,face:WEST,types:['man','elder','boy'],seed:224,act:'idle'}).forEach((P,i)=>P.act('cheer',L+.5+i*.1,18));
 const l1=K.label(null,'אבנים וסיד',-10,31,-40,1.7),l2=K.label(null,'הכבש',-26,28,-8,1.7),l3=K.label(null,'מזבח חדש, מסויד',-26,31,-43,2);
 K.smoke(null,-3.5,Y+1.4,-56,{n:5,h:4,s:.3,col:'#f4f2ea'});
 return c=>{const t=c.t,h=top(t);
  onTop.forEach(w=>{const p=w.P.g.position;p.y=Y+h;w.P.g.visible=h>=1});
  splash.forEach((s,i)=>{const q=s.w.q,k=(t*.8+i*.33)%1;s.m.visible=t>1&&t<L;s.m.position.set(q[0]+Math.sin(s.w.P.face)*1.5,Y+h+.08,q[1]+Math.cos(s.w.P.face)*1.5);s.m.scale.set(.4+k*1.1,.12,.4+k*1.1)});
  stick(climbers,(x,z)=>t<10.4?Y:rampY(z));
  hs.forEach((q,i)=>{const d=Math.max(0,t-q.start)*3.2%(2*q.len);heldOf(q.P).visible=d<q.len});
  l1.visible=t>1&&t<L;l2.visible=t>=8&&t<15;l3.visible=t>=L+.5}},{temple:true});

/* ==================================================================== 23 · מנורת השפודים ==================================================================== */
HAN.scene('d-spits',K=>{
 const Y=16,A=K.group(),B=K.group(),C=K.group();
 // א. בעזרה: מצפים את שפודי הברזל בבדיל
 const iron=K.mat('#4a4c52',{metalness:.5,roughness:.55}),tin=K.mat('#cfd3d8',{metalness:.65,roughness:.3,emissive:lin('#2a2c30')});
 [[-8.5,2.6],[-2.6,2.2]].forEach(([z,d])=>{K.box(A,'#7a5230',-12,Y+1.3,z,5.6,.25,d);[-2.5,2.5].forEach(a=>[-1,1].forEach(b=>K.box(A,'#6a4426',-12+a,Y,z+b*(d/2-.3),.25,1.3,.25)))});
 const raw=[],done=[];for(let i=0;i<7;i++){raw.push(K.box(A,iron,-12,Y+1.55,-9.4+i*.3,4.2,.13,.13));done.push(K.box(A,tin,-12,Y+1.55,-3.4+i*.27,4.2,.14,.14))}
 K.cyl(A,'#5a4a3a',-12,Y,-5.6,1.1,.8);K.fire(A,-12,Y+.25,-5.6,.9);K.cyl(A,'#3a3c42',-12,Y+1,-5.6,.85,.7);K.cyl(A,tin,-12,Y+1.66,-5.6,.75,.06);
 K.smoke(A,-12,Y+2,-5.6,{n:7,h:7,s:.35});
 const dip=K.group(A),dipM=K.box(dip,iron,0,-1.6,0,.16,3.2,.16),dipT=K.box(dip,tin,0,-1.6,0,.18,3.2,.18);
 const smith=man(K,A,'kohen',-14.3,-5.6,{y:Y,face:EAST});smith.act('point');
 man(K,A,'kohen',-9.4,-6,{y:Y,face:WEST}).act('work');
 man(K,A,'elder',-12,-11,{y:Y,face:SOUTH}).act('talk');
 man(K,A,'kohen',-7,-1,{y:Y,face:WEST-.3}).act('carry');
 K.label(A,'הזהב נלקח: עושים מברזל',-12,23.4,-6,1.1);K.label(A,'שפודי ברזל',-14,21.4,-9,.9);K.label(A,'מצפים בבדיל',-10,21,-2.6,.9);
 // ב. בהיכל: מעמידים את המנורה, שפוד אחר שפוד (על המעלה העליונה, כמו תמיד)
 const lz=i=>-51+(i-3)*.30556;
 const priest=man(K,B,'kg',-119.9,lz(0),{y:23.5,face:EAST});priest.act('point',0,8.4).act('raise',9.6,12);
 const rod=inHand(K,priest,g=>{K.cyl(g,tin,0,-.9,.45,.045,2.4).rotation.x=.45});
 const h1=man(K,B,'kohen',-117.2,-55,{y:22,face:SOUTH-.9});h1.act('carry',0,8).act('bow',9,12);
 inHand(K,h1,g=>{for(let i=0;i<3;i++)K.box(g,tin,i*.08,i*.08,.15,2.2,.07,.07)});
 man(K,B,'kohen',-116.4,-49.2,{y:22,face:WEST}).act('kneel',0,8).act('raise',9,12);
 for(let i=0;i<4;i++)K.box(B,iron,-117.4,22.05+i*.001,-48.9+i*.22,1.9,.06,.06);
 const lbA=K.label(B,'שבעה שפודי ברזל, מצופים בדיל',-119,27.6,-51,.62);
 // ג. המחשה: כשהעשירו – כסף, ואחר כך זהב
 const cx=-60,cy=700,cz=-57;
 dome(C,cx,cy+3,cz,55,'#241c14','#6a5030');K.cyl(C,'#8a7452',cx,cy-1,cz,17,1,40);
 const three=[[6.4,'#8f959c','spit','בדיל על ברזל'],[0,'#e6edf5','arms','אחר כך: כסף'],[-6.4,'#f0c040','arms','ואחר כך: זהב']].map(([dx,col,kind,name],i)=>{
   const g=K.group(C);K.box(g,'#d9cfb8',cx+dx,cy,cz,4,1.2,2);const m=lamp7(K,g,cx+dx,cy+1.2,cz,col,kind,1.25);const l=K.label(g,name,cx+dx,cy+7,cz,.9);return{g,m,from:12+i*1.75}});
 man(K,C,'kohen',cx+9.6,cz+3,{y:cy,face:WEST+.4}).act('point',12,14);man(K,C,'man',cx-9.6,cz+3,{y:cy,face:EAST-.4,col:'#6a5a7a'}).act('work',14,18);
 const spark=[0,1,2,3,4,5,6,7].map(i=>K.ball(C,K.basic('#fff4c0'),cx-6.4,cy+3,cz,.1));
 return c=>{const t=c.t;A.visible=t<4;B.visible=t>=4&&t<12;C.visible=t>=12;
  // טבילה: שפוד כהה יורד אל הבדיל ועולה בהיר
  const per=1.35,n=Math.min(7,Math.floor(t/per)+1),k=(t%per)/per;
  dip.position.set(-12,Y+5.6-2.8*Math.sin(clamp(k/.9)*Math.PI),-5.6);dipM.visible=k<.45;dipT.visible=k>=.45;
  raw.forEach((m,i)=>m.visible=i<7-n);done.forEach((m,i)=>m.visible=i<n-1);
  // הכהן בהיכל עומד מול השפוד שמתייצב עכשיו
  const f=clamp(t/8)*7,i=Math.min(6,Math.floor(f)),z=lerp(lz(Math.max(0,i-1)),lz(i),sm(f-i,0,.45));
  place(priest,-119.9,23.5,t<8?z:-51,EAST);rod.visible=t<8;
  lbA.visible=t>=6.5;
  three.forEach(q=>q.g.visible=t>=q.from);
  spark.forEach((s,i)=>{const a=t*1.4+i*.79;s.position.set(cx-6.4+Math.cos(a)*2.6,cy+3.6+Math.sin(a*1.7)*2,cz+1+Math.sin(a)*.6);s.visible=t>15.6&&Math.sin(t*5+i*2)>0})}},{temple:true});

/* ==================================================================== 24 · פך השמן ==================================================================== */
HAN.scene('d-flask',K=>{
 const Y=22,clay='#a8663a',seal='#7a1f14',R=K.rng(241);
 // כדים טמאים: פתוחים, שבורי חותם, חלקם הפוכים
 [[-107.6,-49.4,0],[-108.6,-48.9,0],[-106.9,-50.6,1],[-112.4,-49.2,0],[-113.3,-49.8,1],[-107.2,-54.6,0],[-108.3,-55.3,1],[-112.8,-55,0],[-113.6,-54.1,0],[-105.6,-52.8,1]].forEach(([x,z,lie],i)=>{
   const g=K.group();g.position.set(x,Y+(lie?.24:0),z);K.ball(g,clay,0,.4,0,.34,.42,.34);K.cyl(g,'#2a1a10',0,.76,0,.13,.14);if(lie){g.rotation.z=Math.PI/2*(i%2?1:-1);}
   K.box(null,seal,x+.5+R()*.2,Y+.02,z+R()*.4-.2,.16,.05,.1,R()*3)});
 // ארגז שנפל ומכסה על הפך (הפך עצמו בדגם)
 const crate=K.group();K.box(crate,'#6a4a2c',0,0,0,1.25,1.5,1.25);[.35,1.1].forEach(y=>K.box(crate,'#4a3320',0,y,0,1.32,.16,1.32));crate.position.set(-110,Y,-52);
 const finder=man(K,null,'kohen',-112.8,-52.4,{y:Y,face:EAST});
 finder.path([[-111.5,-52.2]],{speed:1.1,start:3,face:EAST});finder.act('work',.2,3).act('work',4.2,5.8).act('kneel',5.8,11.8).act('raise',12.4,17);
 const s2=man(K,null,'kohen',-108.4,-50,{y:Y,face:SOUTH+.5});s2.act('work',0,2.4).act('talk',2.4,4.6);
 s2.path([[-110.7,-50.1]],{speed:2,start:4.6,face:NORTH});s2.act('bow',9,10.8).act('raise',12.4,17);
 const s3=man(K,null,'kohen',-110.8,-55.4,{y:Y,face:NORTH-.4});s3.act('work',0,3.4).act('talk',3.4,6);
 s3.path([[-110.4,-53.7]],{speed:1.4,start:7.4,face:SOUTH});s3.act('kneel',8.8,12).act('cheer',12.6,17);
 const kg=man(K,null,'kg',-106,-56.5,{y:Y,face:SOUTH-1});kg.path([[-109.2,-54.4]],{speed:2,start:10.4,face:SOUTH-.6});kg.act('point',12.4,14).act('raise',14,17);
 const l0=K.label(null,'השמנים טומאו',-108,26.4,-50,.55),l1=K.label(null,'חתום בחותמו של הכהן הגדול',-110,24.25,-52,.3),l2=K.label(null,'שמן ליום אחד בלבד',-110,25.5,-52,.55);
 const glow=K.ball(null,K.basic('#ffe9a0',{transparent:true,opacity:.14,depthWrite:false}),-110,Y+.9,-52,.8);
 const ring=[0,1,2,3,4].map(i=>K.ball(null,K.basic('#fff4c0'),0,0,0,.035));
 return c=>{const t=c.t,k=sm(t,4.5,6.15);
  crate.position.set(-110+1.5*k,Y+.7*Math.sin(Math.PI*k),-52-.9*k);crate.rotation.z=-.3*Math.sin(Math.PI*k);crate.rotation.y=.6*k;crate.visible=t<6.2;
  glow.visible=t>=6;glow.scale.setScalar(.7+.07*Math.sin(t*3));
  ring.forEach((s,i)=>{const a=t*1.1+i*1.256;s.position.set(-110+Math.cos(a)*.5,Y+.75+.35*Math.sin(a*1.9),-52+Math.sin(a)*.5);s.visible=t>=6.2&&Math.sin(t*4+i*2.3)>-.2});
  l0.visible=t<5;l1.visible=t>=6.5&&t<12;l2.visible=t>=12}},{temple:true});

/* ==================================================================== 24א · הדרך לנחלת אשר (המפה והמטע בבמה צדדית; הסוף בהיכל של הדגם) ==================================================================== */
HAN.scene('d-asher',K=>{
 const S=K.stage([0,3000,0],{sky:'day',r:700,to:17.5});
 /* מפה: ירושלים ← נחלת אשר ← ירושלים. השטח האמיתי של מודל הארץ (S.map land); כל מה שעליה לוקח את גובהו מהשטח בכל פריים */
 const M=S.map({kind:'land'},{w:70});
 const m0=M.proj(0,0),m1=M.proj(1,1),mapY=(x,z)=>M.height((x-m0[0])/(m1[0]-m0[0]),(z-m0[1])/(m1[1]-m0[1]));
 const onLand=(o,dy)=>{S.anim(()=>{o.position.y=mapY(o.position.x,o.position.z)+dy});return o};
 /* החלקה של דרך לנקודות צפופות, כדי שחץ המפה יעלה וירד עם ההרים */
 const dense=(pts,k=6)=>{const out=[],n=pts.length;for(let i=0;i<n-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n-1,i+2)];
  for(let j=0;j<k;j++){const u=j/k;out.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*u+(2*a[m]-5*b[m]+4*c[m]-d[m])*u*u+(3*b[m]-a[m]-3*c[m]+d[m])*u*u*u)))}}out.push(pts[n-1]);return out};
 const asher=M.area([[35.06,33.08],[35.3,33.1],[35.32,32.84],[35.1,32.76],[35.06,32.92]],{col:'#3f7a2a',op:.5,name:'נחלת אשר'});
 {const y0=asher.mesh.position.y;S.anim(()=>{const h=M.height(35.19,32.94);asher.mesh.position.y=y0+h;if(asher.label)asher.label.position.y=h+2.2})}
 const JR=[35.2345,31.7785];                                          /* ירושלים: כמו ברשימת המקומות של src/eretz.js */
 M.dot(JR[0],JR[1],'ירושלים',{col:'#c9a040',s:1.4});
 M.arrow(dense([[35.234,31.8],[35.22,31.98],[35.27,32.2],[35.31,32.45],[35.29,32.68],[35.21,32.88]]),{col:'#b5391f',from:.6,to:5.4,token:'messenger',w:.45});
 M.arrow(dense([[35.17,32.88],[35.12,32.66],[35.07,32.4],[35.09,32.14],[35.12,31.98],[35.215,31.8]]),{col:'#2f5f9a',from:14.2,to:17.2,token:'messenger',w:.45});
 const sp=M.proj(34.4,32.5);onLand(S.label(null,'הים הגדול',sp[0],1.4,sp[1],1.7,'#e2f1fa'),1.4);
 const p0=M.proj(35.2,32.97);for(let i=0;i<14;i++){const G=S.group();G.position.set(p0[0]+((i*37)%11-5)*.55,0,p0[1]+((i*53)%9-4)*.7);S.cyl(G,'#5a4022',0,-.3,0,.09,.9);S.ball(G,'#6f8a48',0,.9,0,.45,.4,.45);onLand(G,0)}
 const back=onLand(S.label(null,'חוזרים עם שמן טהור וחדש',-8,3.4,-4,1.7),3.4);
 /* מטע הזיתים בנחלת אשר (x=+260) */
 const G=S.group();G.position.x=260;
 S.box(G,'#a9975f',0,-1,0,130,1,110);
 [[-52,-44,24,20],[-18,-52,28,26],[22,-50,26,18],[55,-36,26,22],[60,12,22,16],[-60,6,24,18]].forEach(([x,z,r,h],i)=>S.mountain(G,x,z,r,h,i%2?'#7f8a52':'#94895c'));
 const trees=[[-12,-9],[-4,-12],[5,-11],[13,-8],[-17,-1],[17,0],[-15,9],[15,10],[-22,-15],[22,-16],[0,-20],[-10,-22],[11,-22],[24,8],[-25,6]];
 trees.forEach(([x,z],i)=>S.tree(G,'olive',x,z,1.7+(i%3)*.25));
 S.rocks(G,12,0,-28,40,1);
 // מוסקים: מקישים בענפים, והזיתים נושרים
 const olives=[];[[-12,-9],[5,-11],[13,-8],[-17,-1]].forEach(([x,z],i)=>{const P=S.person(G,{type:i==2?'boy':'man',x:x+1.9,z:z+1.6,face:Math.atan2(-1.9,-1.6),hold:'staff'});P.act('work');
   for(let j=0;j<7;j++)olives.push({m:S.ball(G,'#2f3a1a',0,0,0,.13,.17,.13),x:x+((j*31)%7-3)*.4,z:z+((j*17)%5-2)*.5,ph:(j*.31+i*.17)%1});
   S.cyl(G,'#8a6a3a',x+2.8,0,z+.4,.8,.8);S.ball(G,'#34401c',x+2.8,.8,z+.4,.72,.3,.72)});
 // כותשים במכתשים, ושמן זך נוטף
 const pest=[[-4,1],[0,-1.6],[4,1]].map(([x,z],i)=>{S.cyl(G,'#a99b80',x,0,z,1,1.2,14);S.cyl(G,'#39461f',x,1.12,z,.8,.12,14);const m=S.cyl(G,'#7a5a36',x,1.4,z,.17,2.2),h=S.cyl(G,'#8a7a64',x,1.1,z,.34,.5);
   const P=S.person(G,{type:i==1?'elder':'man',x,z:z-1.5,face:SOUTH});P.act('work');return{m,h,ph:i*1.1}});
 const drip=[],jars=[];
 [[-6,6],[-2,6.6],[2,6.6],[6,6]].forEach(([x,z],i)=>{S.box(G,'#7a5230',x,0,z,1.6,1.3,1.1);S.cyl(G,'#b08a52',x,2.3,z,.65,.9,10);S.ball(G,'#34401c',x,3.2,z,.55,.28,.55);
   S.box(G,'#7a5230',x-.75,1.3,z,.12,1.2,.12);S.box(G,'#7a5230',x+.75,1.3,z,.12,1.2,.12);
   S.prop(G,'jug',x,0,z+1.25,1.05);for(let j=0;j<3;j++)drip.push({m:S.ball(G,S.basic('#e6c33c'),x,2,z+.75,.07,.13,.07),x,z:z+.72,ph:j/3+i*.19})});
 for(let i=0;i<8;i++){const m=S.prop(G,'jug',8.5+(i%4)*1.2,0,3+Math.floor(i/4)*1.4,1.15);jars.push(m)}
 const filler=S.person(G,{type:'man',x:-7.8,z:8.2,face:EAST+.5});filler.act('pour');
 const check=S.person(G,{type:'kohen',x:7.4,z:8,face:WEST-.3});check.act('point',7,9.5).act('talk',9.5,13);
 const porter=S.person(G,{type:'man',x:2,z:10.5,hold:'jug'});porter.path([[9.5,7],[12,6]],{speed:2.2,pingpong:true,start:7});
 S.donkey(G,{x:14.5,z:5,face:WEST,load:1});S.donkey(G,{x:15,z:1.2,face:WEST,load:1});
 S.label(G,'כותשים את הזיתים',0,6.8,-2,1.2);S.label(G,'שמן זית זך',-3,5,7.6,.95);S.label(G,'נחלת אשר',0,12,-16,2.2);
 /* בירושלים: בהיכל של הדגם המנורה דולקת (מנורת השפודים של המנוע, state menorah) מן הפך הקטן, וכהנים מביאים את השמן החדש */
 K.box(null,'#d9cfb8',-116.2,22,-49,.9,1.1,.9);
 K.ball(null,'#a8663a',-116.2,23.46,-49,.3,.34,.3);K.cyl(null,'#a8663a',-116.2,23.7,-49,.1,.26);K.ball(null,'#7a1f14',-115.9,23.16,-48.75,.12,.07,.12);
 const jarL=K.label(null,'הפך הקטן',-116.2,25.1,-49,.45);
 const days=K.label(null,'דלקה שמונה ימים',-119,27.5,-51,.65);
 const wait=[[-114.6,-54.6,-.9],[-117,-55.8,.2]].map(([x,z,f],i)=>{const P=K.person(null,{type:'kohen',x,z,y:22,face:f});P.act('talk',17.5,18.8).act(i?'bow':'raise',19.4,22);return P});
 const bring=[0,1,2].map(i=>{const x=-98+i*3.2,z=-55.4+(i%2)*2.2,P=K.person(null,{type:'kohen',x,z,y:22,face:WEST,hold:'jug'});P.path([[x-12.5,z]],{speed:5.6,start:17.6+i*.15,face:WEST});return P});
 [0,1].forEach(i=>{const x=-101+i*2.4;K.prop(null,'jug',x-8.5,22,-63+i*.6,.9)});
 const nl=K.label(null,'הגיע שמן חדש',-104,26.2,-55,.6);
 return c=>{const t=c.t;
  back.visible=t>=14.4&&t<17.5;
  olives.forEach(o=>{const k=(t*.55+o.ph)%1;o.m.position.set(o.x,4.6*(1-k*k)+.12,o.z)});
  pest.forEach(p=>{const u=Math.max(0,Math.sin(t*4.2+p.ph));p.m.position.y=2.5+u*1.1;p.h.position.y=1.35+u*1.1});
  drip.forEach(d=>{const k=(t*1.2+d.ph)%1;d.m.position.set(d.x,2.3-k*.95,d.z+.5*sm(k,0,.3))});
  const n=2+Math.floor(6*clamp((t-7)/6));jars.forEach((m,i)=>m.visible=i<n);
  jarL.visible=t>=17.5&&t<20;days.visible=t>=18.2;nl.visible=t>=19.8}},{temple:true});

/* ==================================================================== 25 · ההדלקה ==================================================================== */
HAN.scene('d-light',K=>{
 const Y=16,A=K.group(),B=K.group(),C=K.group(),D=K.group(),climb=[];
 // א. העבודה חזרה: כהנים אל המזבח
 [0,1,2].forEach(i=>{const x=-23-i*3,z=-4+i*3.5,P=man(K,A,'kohen',x,z,{y:Y,face:NORTH,hold:i==1?'jug':'stone'});P.path([[x,-27]],{speed:4.2,face:NORTH});climb.push(P)});
 [[-17,-34],[-23,-50],[-32,-38]].forEach(([x,z],i)=>{K.person(A,{type:'kohen',x,z,y:25,face:i*1.8+.5}).act(i==0?'raise':'work')});
 K.crowd(A,6,{x:-7,z:-42,w:4,d:12,y:Y,face:WEST,types:['kohen'],seed:251,act:'bow'});
 [[-6,-26],[-6,-31]].forEach(([x,z])=>man(K,A,'kohen',x,z,{y:Y,face:EAST,hold:'trumpet'}).act('blow',.6,2.8));
 K.smoke(A,-20,29,-37,{h:26,s:1.1});K.label(A,'העבודה חזרה',-22,34,-36,2.2);
 // ב+ד. בהיכל: מדליקים נר אחר נר (המנוע מדליק לפי הזמן: נר כל 1.29 שניות)
 const lz=i=>-51+(i-3)*.30556,at=i=>(i+1)*9/7;
 const H=K.group();
 const priest=man(K,H,'kg',-119.9,lz(0),{y:23.5,face:EAST});priest.act('point',0,9.4);
 const taper=inHand(K,priest,g=>{K.cyl(g,'#8a6436',0,-.1,.5,.035,1.1).rotation.x=1.35;flame(K,g,0,.08,1.08,.11)});
 const sons=[[-116.8,-55.8,.9],[-116.2,-48.5,2.2],[-111.8,-49.2,-1.57]].map(([x,z,f])=>man(K,H,'kohen',x,z,{y:22,face:f<0?f:Math.atan2(-119-x,-51-z)}));
 sons.forEach((P,i)=>P.act('idle',0,17).act(i==2?'raise':'bow',17+i*.4,23));
 const l1=K.label(H,'המנורה בצד דרום',-119,27.4,-51,.6),l2=K.label(D,'בני חשמונאי',-115.4,26.2,-52,.65);
 const halo=K.ball(D,K.basic('#ffb040',{transparent:true,opacity:.1,depthWrite:false}),-119,25.15,-51,.7,.4,1.3);
 // ג. המחשה: חנוכת הנשיאים במשכן, ואהרן
 const cx=60,cy=700,cz=-57,man2=(type,x,z,o={})=>K.person(C,Object.assign({type,x:cx+x,z:cz+z,y:cy},o));
 dome(C,cx,cy+4,cz,62,'#5a7ab0','#e8c490');K.cyl(C,'#c9ac74',cx,cy-1,cz,48,1,48);
 const curt='#f2ecdc';                                                           // קלעי החצר והמשכן
 for(let i=0;i<=10;i++){const x=-18+i*3.6;K.cyl(C,'#c9a040',cx+x,cy,cz-17,.16,4.4);}
 K.box(C,curt,cx,cy+.4,cz-17,36,3.5,.15);[-18,18].forEach(x=>{K.box(C,curt,cx+x,cy+.4,cz-9,.15,3.5,16);for(let i=0;i<5;i++)K.cyl(C,'#c9a040',cx+x,cy,cz-17+i*4,.16,4.4)});
 K.box(C,'#7a5230',cx-6,cy,cz-12,14,5,6);K.box(C,'#3a4a8a',cx-6,cy+5,cz-12,14.6,.5,6.6);K.box(C,'#8a2f4a',cx+1.2,cy,cz-12,.3,5,5);
 for(let i=0;i<9;i++){const x=-22+i*5.5;K.tent(C,cx+x,cz-27-(i%2)*3,1.2,i%2?'#bfae88':'#c9b894')}
 const princes=[];for(let i=0;i<12;i++){const x=7+(i%6)*2.6,z=-2+Math.floor(i/6)*4.2,P=man2(i%2?'elder':'official',x+5,z,{hold:i%3==0?'jug':i%3==1?'sack':null});P.path([[cx+x,cz+z]],{speed:2.2,start:9.4,face:WEST});P.act('bow',12.2+i*.05,14);princes.push(P)}
 [0,1,2].forEach(i=>{const x=11+i*5;K.prop(C,'wagon',cx+x,cy,cz+9,1);K.box(C,'#c9b894',cx+x,cy+1.6,cz+9,2.6,1.4,4)});
 K.box(C,'#d9cfb8',cx+3,cy,cz+.5,3,1.4,1.6);[0,1,2].forEach(i=>K.cyl(C,'#e6edf5',cx+2+i,cy+1.4,cz+.5,.38,.28));K.cyl(C,'#f0c040',cx+3,cy+1.68,cz+.5,.22,.18);
 const aaron=man2('kg',-7,2,{face:EAST-.4});aaron.path([[cx-4.2,cz-1.2]],{speed:1.4,start:13.6,face:WEST-.35});aaron.act('read',9.3,13.6).act('point',15.4,17);
 const mn=lamp7(K,C,cx-7,cy+1,cz-2.4,'#f0c040','arms',1.1);K.box(C,'#d9cfb8',cx-7,cy,cz-2.4,3.6,1,1.6);
 const glow=K.ball(C,K.basic('#ffcc60',{transparent:true,opacity:.15,depthWrite:false}),cx-7,cy+4.6,cz-2.4,3.2,1.7,2);
 const k1=K.label(C,'הנשיאים מביאים לחנוכת המזבח',cx+13,cy+8,cz,1.3),k2=K.label(C,'אהרן הכהן',cx-7,cy+6.4,cz+2,1.1),k3=K.label(C,'ניחם אותו בנרות',cx-7,cy+8.2,cz-2.4,1.3);
 return c=>{const t=c.t;
  A.visible=t<2.8;H.visible=(t>=2.8&&t<9.3)||t>=17;C.visible=t>=9.3&&t<17;D.visible=t>=17;
  stick(climb,(x,z)=>Y+9*clamp((2.7-z)/30.7));
  let i=0;while(i<6&&t>at(i))i++;                                              // הנר שהוא מדליק עכשיו
  const from=i?lz(i-1):lz(0),z=lerp(from,lz(i),sm(t,(i?at(i-1):0)+.15,at(i)-.35));
  place(priest,-119.9,23.5,t<9.4?z:-51-1.5,EAST);taper.visible=t<9.4;
  l1.visible=t<7;halo.scale.set(.7+.05*Math.sin(t*6),.4,1.3);
  mn.flames.forEach((f,j)=>f.visible=t>=14.2+j*.22);glow.visible=t>=15.2;
  k1.visible=t<13.5;k2.visible=t>=9.6;k2.position.set(aaron.g.position.x,cy+5,aaron.g.position.z);k3.visible=t>=14.8}},{temple:true});

/* ==================================================================== 26 · שמונה ימים ==================================================================== */
HAN.scene('d-eight',K=>{
 const trumpets=[];
 // כהנים בחצוצרות ליד המזבח
 for(let i=0;i<8;i++){const P=man(K,null,'kohen',-7.4-(i%2)*1.4,-50+i*2.3,{y:16,face:EAST,hold:'trumpet'});P.act('blow',.4+(i%2)*.2,4.2).act('idle',4.2,5).act('blow',5,9.4).act('blow',11,13.4).act('blow',15,18);trumpets.push(P)}
 const lt=K.label(null,'חצוצרות',-8,22.6,-42,1.3);
 // הלוויים על הדוכן, בנבלים ובכינורות
 const levites=[];[-88,-84,-80,-76,-72,-41,-37,-33,-29,-25].forEach((z,i)=>{const x=-.2-(i%2)*1.8,P=man(K,null,'man',x,z,{col:'#efeadc',face:EAST});P.act(i%3==0?'talk':'read',0,13).act('raise',13,15).act('read',15,18);
   const h=K.group(bodyOf(P));h.position.set(.05,1.75,.62);K.box(h,'#c9a040',-.28,0,0,.09,.95,.09).rotation.z=.2;K.box(h,'#c9a040',.28,0,0,.09,.95,.09).rotation.z=-.2;K.box(h,'#c9a040',0,.88,0,.85,.09,.09);K.box(h,'#8a6436',0,0,0,.55,.2,.14);for(let s=-1;s<=1;s++)K.box(h,'#f4efe0',s*.13,.12,0,.02,.8,.02);levites.push(P)});
 const lv=K.label(null,'הלוויים שרים',-1,22.4,-80,1.3);
 // הקהל בעזרת נשים: הלל והודאה
 const crowd=[];const R=K.rng(261);
 for(let r=0;r<4;r++)for(let i=0;i<8;i++){const x=38+r*8+R()*2,z=-86+i*8.2+R()*2.4,soldier=(r*8+i)%7==3,P=man(K,null,soldier?'soldier':(i+r)%5==0?'elder':(i+r)%9==4?'boy':'man',x,z,{y:6,face:WEST+(R()-.5)*.35});
   const a=(i+r)%3;P.act(a==0?'raise':a==1?'cheer':'talk',R(),5).act(a==0?'cheer':a==1?'wave':'raise',5,9.4).act(a==2?'cheer':'raise',9.4,13).act('bow',13+R()*.6,15.4).act(a==1?'cheer':'raise',15.4+R()*.5,18);crowd.push(P)}
 [[25,-95],[30,-24],[88,-70],[90,-40]].forEach(([x,z],i)=>{const P=man(K,null,i%2?'man':'elder',x,z,{y:6});P.path([[x+14,z+(i<2?6:-4)]],{speed:1.6,pingpong:true})});
 // בעזרת ישראל
 K.crowd(null,8,{x:6.5,z:-57,w:5,d:26,y:13.5,face:WEST,types:['man','elder','kohen'],seed:262,act:'raise'});
 [0,1,2].forEach(i=>man(K,null,i==1?'kg':'kohen',-4.4,-62+i*4.5,{y:16,face:EAST}).act(i==1?'raise':'bow'));
 // יום אחר יום: עוד לפיד
 const torches=[[36,-94],[52,-94],[68,-94],[84,-94],[84,-22],[68,-22],[52,-22],[36,-22]].map(([x,z])=>{const g=K.group();K.cyl(g,'#8a7452',x,6,z,.35,4);K.torch(g,x,10,z);K.fire(g,x,11.3,z,1);return g});
 K.flag(null,30,6,-96,'#2a4a8a',14);K.flag(null,30,6,-20,'#2a4a8a',14);K.flag(null,94,6,-96,'#e8e0c8',14);K.flag(null,94,6,-20,'#e8e0c8',14);
 const thanks=K.label(null,'מודים על הנס ועל המלחמות',50,17,-57,2.6),hallel=K.label(null,'הלל והודאה',50,18,-57,3);
 K.smoke(null,-20,29,-37,{h:30,s:1.2});K.birds(12,55,62);
 return c=>{const t=c.t,day=Math.round(1+7*clamp(t/((c.step.dur||11)*.85)));
  torches.forEach((g,i)=>g.visible=i<day);
  hallel.visible=t<5;thanks.visible=t>=12;lt.visible=t>=5&&t<9;lv.visible=t>=9&&t<12.5}},{temple:true});

/* ==================================================================== 27 · הסורג מתוקן ==================================================================== */
HAN.scene('d-soreg',K=>{
 // מקומות הפרצות כפי שנבנו בדגם (ואם אינם – לפי HAN_BREACH)
 const items=(typeof HANP!='undefined'&&HANP.soreg.items.length>=13)?HANP.soreg.items:HAN_BREACH.map(b=>({side:b.side,x:b.side=='e'?167:b.c,z:b.side=='n'?-140:b.side=='s'?25:b.c}));
 const at=k=>(k+1)*14/13;                                                       // המנוע סוגר את פרצה k בזמן הזה
 const jobs=items.slice(0,13).map((it,k)=>{
  const out=it.side=='n'?[0,-1]:it.side=='s'?[0,1]:[1,0],al=it.side=='e'?[0,1]:[1,0],T0=at(k);
  const P=(a,d)=>[it.x+al[0]*a+out[0]*d,it.z+al[1]*a+out[1]*d];
  const faceIn=Math.atan2(-out[0],-out[1]),start=Math.max(0,T0-3.2),dur=Math.max(.8,T0-.25-start);
  const workers=[-1,1].map(s=>{const a=P(s*2.9,8.5),b=P(s*2.9,1.5),w=man(K,null,s<0?'kohen':'man',a[0],a[1],{y:0,face:faceIn});w.path([b],{speed:7/dur,start,face:faceIn});
    w.act('carry',0,T0-.25).act('work',T0-.25,T0+1);return w});
  const panel=K.group();                                                        // לוח הסבכה שמביאים
  [.2,1.45].forEach(y=>K.box(panel,'#6b5232',0,y,0,4.9,.2,.2));[-2.4,0,2.4].forEach(x=>K.box(panel,'#6b5232',x,0,0,.18,1.7,.2));[-1.2,1.2].forEach(x=>[-1,1].forEach(s=>K.box(panel,'#8a6c42',x,.2,0,.1,1.5,.1).rotation.z=s*.75));
  panel.rotation.y=it.side=='e'?Math.PI/2:0;
  // אחרי שנסגרה: משתחווים כנגדה אל המקדש
  const bp=P(0,4.4),bower=man(K,null,k%3==0?'elder':'kohen',bp[0],bp[1],{y:0,face:faceIn});bower.act('idle');
  return{it,out,al,T0,start,workers,panel,bower,P}});
 // אבנים ועגלה ליד כמה פרצות
 [1,4,8,10,12].forEach(k=>{const j=jobs[k],q=j.P(6.5,6);K.prop(null,'wagon',q[0],0,q[1],.9);for(let i=0;i<5;i++){const r=j.P(4.4+(i%3)*.9,2.6+Math.floor(i/3));K.box(null,'#e4ddcc',r[0],0,r[1],.9,.6,.8,i*.5)}});
 [0,3,6,9].forEach(k=>{const j=jobs[k],q=j.P(7,9),P=man(K,null,'man',q[0],q[1],{y:0,hold:'stone'}),e=j.P(-9,10);P.path([e],{speed:2,pingpong:true,start:k*.2})});
 const people=[];jobs.forEach(j=>people.push(...j.workers,j.bower));
 const num=jobs.map((j,k)=>K.label(null,String(k+1),j.it.x,6.4,j.it.z,3.4));
 const l13=K.label(null,'שלוש עשרה השתחוויות',17,11,28,2.2);
 return c=>{const t=c.t;
  stick(people,fy);l13.visible=t>=15;
  jobs.forEach((j,k)=>{
   const a=j.workers[0].g.position,b=j.workers[1].g.position,done=t>=j.T0;
   j.panel.visible=!done&&t>=j.start;j.panel.position.set((a.x+b.x)/2,done?0:1.1*(1-sm(t,j.T0-.35,j.T0)),(a.z+b.z)/2-j.out[1]*1.5*sm(t,j.T0-.35,j.T0));
   if(j.out[0])j.panel.position.x=(a.x+b.x)/2-1.5*sm(t,j.T0-.35,j.T0);
   num[k].visible=done&&(t<j.T0+2.2||(t>=15&&j.it.side=='s'));
   // השתחוויה: פעם אחת כשנסגרה הפרצה, ופעם אחרונה כולם יחד
   const one=k<12?sm(t,j.T0+.3,j.T0+1)*(1-sm(t,j.T0+2.7,j.T0+3.4)):0,all=sm(t,14.6,15.6)*(1-sm(t,17.4,18));
   j.bower.g.visible=done;prostrate(j.bower,Math.max(one,all));
   j.workers.forEach(w=>{if(t>=14.6)prostrate(w,sm(t,15,16)*(1-sm(t,17.4,18))*(k%2?1:0))})})}},{temple:true});

/* ==================================================================== 28 · נר בפתח הבית (סצנה נפרדת) ==================================================================== */
HAN.scene('d-door',K=>{
 K.sky({kind:'dusk'});K.ground('#6f6452',420,{patch:'#655a49'});
 K.hills({r:170,h:34,col:'#4f4a52',seed:281});
 const stone=K.mat('#c2ab82',{emissive:lin('#c2ab82').multiplyScalar(.2)}),stone2=K.mat('#a28f6c',{emissive:lin('#a28f6c').multiplyScalar(.2)}),wood=K.mat('#7a5433',{emissive:lin('#7a5433').multiplyScalar(.22)}),
  warm=K.basic('#ffc36a'),clay=K.mat('#b8764a',{emissive:lin('#b8764a').multiplyScalar(.3)}),R=K.rng(282);
 const pave=[[],[]];for(let i=0;i<170;i++)pave[i%2].push([(R()-.5)*60,.025,-2+R()*17,.9+R()*1.7,.05,.8+R()*1.4,R()*.4]);
 ['#7d715c','#8a7d66'].forEach((col,i)=>inst(K,null,col,pave[i]));
 const Z=-4;
 /* הבית: הפתח במרכז, הנכנס פניו צפונה; ימינו = מזרח (+x) */
 K.box(null,stone,-7.1,0,Z,10.6,10,.9);K.box(null,stone,7.1,0,Z,10.6,10,.9);K.box(null,stone,0,6.4,Z,3.6,3.6,.9);K.box(null,stone2,0,10,Z,25.4,.5,1.4);
 K.box(null,warm,0,0,Z-1.6,3.6,6.4,.1);K.box(null,'#5a4228',0,-.02,Z-.8,3.6,.1,1.8);
 [-1.8,1.8].forEach(x=>K.box(null,wood,x,0,Z+.5,.36,6.5,.3));K.box(null,wood,0,6.4,Z+.5,4.1,.4,.3);
 const leaf=K.group();leaf.position.set(1.62,0,Z+.2);K.box(leaf,wood,-.62,0,-.55,.16,6.3,1.9,.85);
 const mz=K.box(null,K.mat('#5a3a1e',{emissive:lin('#c9a040').multiplyScalar(.12)}),1.8,3.75,Z+.74,.22,1.05,.18);mz.rotation.z=.2;
 const mzTop=K.box(null,K.basic('#e2b95a'),1.8,4.2,Z+.85,.12,.2,.03);mzTop.rotation.z=.2;
 [-8.8,8.8].forEach(x=>{K.box(null,warm,x,4,Z+.47,1.6,1.9,.06);K.box(null,wood,x,3.85,Z+.52,1.9,.16,.12);K.box(null,wood,x,5.9,Z+.52,1.9,.16,.12);K.box(null,wood,x,4,Z+.53,.13,1.9,.1)});
 /* שלוחה נמוכה משמאל לפתח, ועליה הנרות: הראשון מימין, ומוסיפים שמאלה */
 const LX=i=>-2.55-i*.42;
 K.box(null,stone2,-4.05,0,Z+1,3.8,.95,.95);K.box(null,stone,-4.05,.95,Z+1,4,.14,1.05);
 const lamps=[];for(let i=0;i<8;i++){const x=LX(i),g=K.group();K.ball(g,clay,x,1.19,Z+1,.16,.11,.2);K.ball(g,clay,x,1.2,Z+1.19,.06,.05,.1);
   const f=flame(K,null,x,1.42,Z+1.25,.15),h=K.ball(null,K.basic('#ff9a30',{transparent:true,opacity:.16,depthWrite:false}),x,1.42,Z+1.25,.24,.3,.24);f.visible=h.visible=false;lamps.push({g,f,h})}
 /* בתים נוספים ברחוב, ובפתחיהם נרות */
 const others=[];
 [[-19,8.2],[-32,9.4],[19,9],[32,7.8],[-45,8],[45,8.6]].forEach(([x,h],k)=>{K.box(null,k%2?stone:stone2,x,0,Z-1,11.6,h,2.4);K.box(null,stone2,x,h,Z-1,12,.4,2.7);
   K.box(null,'#2a1c10',x,0,Z+.22,2.6,5,.1);[-1.35,1.35].forEach(d=>K.box(null,wood,x+d,0,Z+.3,.24,5.1,.2));K.box(null,wood,x,5,Z+.3,3,.26,.2);K.box(null,warm,x+3.8,3.2,Z+.23,1.2,1.4,.08);
   K.box(null,stone2,x-2.9,0,Z+.65,2.6,.95,.8);const fs=[];for(let i=0;i<8;i++){const f=flame(K,null,x-1.9-i*.28,1.2,Z+.8,.12);f.visible=false;fs.push(f)}others.push(fs)});
 [[-26,-14],[-8,-16],[12,-15],[28,-14],[-40,-18],[42,-17]].forEach(([x,z],i)=>{K.house(null,x,z,10,8,9+(i%3)*3,{col:i%2?'#a8946e':'#98866a'});K.box(null,warm,x,5,z+4.1,1.1,1.3,.1)});
 [[-11,-7],[16,-8]].forEach(([x,z])=>K.smoke(null,x,12,z,{n:6,h:10,s:.5,col:'#77727e'}));
 K.tree(null,'cypress',-13,-1.6,1.4);K.tree(null,'olive',13.5,-1.2,1.1);K.prop(null,'jug',3.2,0,Z+1.1,1.2);K.prop(null,'jug',3.9,0,Z+1.3,.9);K.torch(null,13,0,5);K.torch(null,-17,0,5.5);
 /* האב מדליק (עומד לצד הנרות, לא מסתיר), והבנים רואים */
 const father=K.person(null,{type:'man',x:-3.6,z:-1.7,face:EAST,col:'#4d6a8a'});
 const stick=K.box(null,'#e8dcc0',0,0,0,1,.05,.05),tip=flame(K,null,0,1.5,0,.09);
 const boy=K.person(null,{type:'boy',x:-8,z:-.7,face:EAST+.5});boy.act('point',4.2,6.5).act('talk',9,11).act('cheer',15.6,20);
 const boy2=K.person(null,{type:'boy',x:-8.7,z:-2,face:EAST+.2});boy2.act('point',11,13).act('cheer',16,20);
 /* עוברים ושבים רואים את הנס */
 const P=K.group();
 const pass=(type,x,z,tx,tz,start,speed)=>{const m=K.person(P,{type,x,z});m.path([[tx,tz]],{speed,start,face:Math.atan2(-4-tx,-3-tz)});m.act('point',start+Math.hypot(tx-x,tz-z)/speed+.3,start+Math.hypot(tx-x,tz-z)/speed+2.3);return m};
 pass('man',-24,6,-8.5,6.5,0,3);pass('elder',20,8,3,6.2,0,2.3);pass('boy',22,9.6,4.8,7.6,0,2.4);pass('man',26,5,2.5,10,13,3);pass('elder',-28,10,-10.5,8,12.5,2.8);
 const w1=K.person(P,{type:'man',x:30,z:12});w1.path([[-30,12]],{speed:2.6,loop:false});const w2=K.person(P,{type:'man',x:-26,z:3,hold:'staff'});w2.path([[-12,3],[-15,9]],{speed:1.8});
 K.donkey(P,{x:-34,z:9.5,face:EAST,load:1}).path([[34,9.5]],{speed:2.4,start:2});
 const lm=K.label(null,'מזוזה מימין',3.4,5.4,Z+1.2,.7),ll=K.label(null,'נרות חנוכה משמאל',-4.4,3.1,Z+1.4,.7),lp=K.label(null,'לפרסם את הנס',-4,8.4,Z+1.5,1.2);
 return c=>{const t=c.t,T1=(c.step.dur||11)*.85,k=clamp(t/T1),n=Math.round(1+7*k),t0=n==1?0:(n-1.5)/7*T1,u=t-t0-.25;
  // בכל לילה: קודם הנר החדש (השמאלי), ומשם ימינה
  const lit=Math.max(0,Math.min(n,Math.floor(u/.14)+1));
  lamps.forEach((q,i)=>{q.g.visible=i<n;const on=i<n&&i>=n-lit;q.f.visible=q.h.visible=on});
  others.forEach(fs=>fs.forEach((f,i)=>f.visible=i<n&&t>t0+.6));
  // עומד משמאל לנר החדש ומעט לפניו, כך שאינו מסתיר אף נר
  const x=LX(n-1)-.95,xp=n>1?LX(n-2)-.95:x,fx=lerp(xp,x,sm(t,t0,t0+.35)),fz=-1.85,face=Math.atan2(.95,Z+1.2-fz);
  place(father,fx,Math.abs(Math.sin(t*3))*.02,fz,face);
  const lighting=u<n*.14+.5,j=Math.max(0,n-1-Math.max(0,lit-1)),hx=fx+.55,hy=1.75,hz=fz-.45;
  const tx=lighting?LX(j):hx+.3,ty=lighting?1.58:2.1,tz=lighting?Z+1.25:hz-.4;
  setRod(stick,hx,hy,hz,tx,ty,tz);tip.position.set(tx,ty+.07,tz);
  P.visible=t<4.2||t>=14.5;lm.visible=t>=4&&t<9.2;ll.visible=t>=4.6&&t<9.2;lp.visible=t>=15}});

/* ==================================================================== 28א · בבית הכנסת (סצנה נפרדת) ==================================================================== */
HAN.scene('d-shul',K=>{
 K.sky({kind:'room',r:200});
 const em=(c,k)=>K.mat(c,{emissive:lin(c).multiplyScalar(k||.22)}),wall=em('#d8ccb2'),wall2=em('#c4b696'),wood=em('#6b4a2b'),brass=K.mat('#d9a830',{metalness:.45,roughness:.35,emissive:lin('#d9a830').multiplyScalar(.28)}),cloth=em('#6e1f2a');
 K.box(null,em('#9a8566'),0,-1,0,40,1,48);
 const tiles=[];for(let i=-4;i<=4;i++)for(let j=-5;j<=2;j++)if((i+j)&1)tiles.push([i*4,.015,j*4,3.9,.03,3.9]);inst(K,null,'#8a755a',tiles);
 /* z חיובי = דרום, x חיובי = מזרח */
 K.box(null,wall,0,0,13,40,17,.8);K.box(null,wall2,-20,0,-4,.8,17,35);K.box(null,wall2,20,0,-4,.8,17,35);
 [-15,-7,13].forEach(x=>{K.box(null,K.basic('#27345e'),x,8.6,12.55,2.6,3.8,.08);K.ball(null,K.basic('#27345e'),x,12.4,12.55,1.3,1.1,.06);K.box(null,wood,x,8.35,12.45,3,.25,.2);K.box(null,wood,x,8.6,12.5,.14,3.8,.1)});
 [-13,-5,3].forEach(z=>[-19.55,19.55].forEach(x=>{if(!(x>0&&z>-7&&z<6))K.box(null,K.basic('#27345e'),x,8.6,z,.08,3.6,2.4)}));
 [[-13,-9],[13,-9]].forEach(([x,z])=>K.column(null,x,z,15,'#e6ddc8'));
 /* ארון הקודש בקיר המזרח (בלי כתב) */
 K.box(null,wood,18.9,0,1,1.5,10,7);K.box(null,cloth,18,1.4,1,.2,7.2,4.6);K.box(null,brass,17.85,8.6,1,.22,.5,5);K.ball(null,brass,17.9,10.7,1,.3,1,1);
 [-1.9,3.9].forEach(z=>K.column(null,17.6,z,9,'#e8dcc0'));for(let i=0;i<3;i++)K.box(null,em('#b09a74'),17-i*.8,0,1,.8,1.2-i*.4,7.6);
 /* בימה במרכז */
 K.box(null,wood,-5,0,-2,8,.9,6.4);[-8.8,-1.2].forEach(x=>{for(let z=-4.9;z<1.2;z+=1.45)K.box(null,brass,x,.9,z,.14,1.4,.14);K.box(null,wood,x,2.3,-2,.3,.2,6.2)});
 K.box(null,wood,-5,.9,-2,2.4,1.7,1.4);K.box(null,cloth,-5,2.6,-2,2.7,.12,1.7);K.prop(null,'scroll',-5,2.7,-2,1.2);
 /* ספסלים */
 [-14.5,5.5,10.5].forEach(x=>[-8,-3,2].forEach(z=>{K.box(null,wood,x,0,z,3.4,1,.8);K.box(null,wood,x,1,z-.45,3.4,1.1,.15)}));
 /* החנוכייה הגבוהה ליד קיר הדרום: שורה ממזרח למערב */
 const Z=10.2,LX=i=>1.4+i*.9;                                                  // i=0 במערב (ימין המדליק), i=7 במזרח (שמאלו)
 K.box(null,em('#b09a74'),4.55,0,Z,4,.5,2);K.box(null,brass,4.55,.5,Z,1.6,.4,1.2);K.cyl(null,brass,4.55,.9,Z,.22,3.2);K.box(null,brass,4.55,4.05,Z,7.2,.22,.22);
 [-1,1].forEach(s=>K.box(null,brass,4.55+s*1.5,3.2,Z,3.4,.14,.14).rotation.z=-s*.42);
 const lamps=[];for(let i=0;i<8;i++){const x=LX(i);K.cyl(null,brass,x,4.2,Z,.07,.45);K.ball(null,brass,x,4.72,Z,.26,.13,.2);const f=flame(K,null,x,5.12,Z,.3),h=K.ball(null,K.basic('#ff9a30',{transparent:true,opacity:.14,depthWrite:false}),x,5.12,Z,.46,.55,.46);f.visible=h.visible=false;lamps.push({f,h})}
 K.cyl(null,brass,.25,4.2,Z,.08,1.25);K.ball(null,brass,.25,5.5,Z,.26,.13,.2);flame(K,null,.25,5.9,Z,.28);
 /* המדליק: על מדרגה בצד, עם מוט ארוך */
 K.box(null,wood,-1.3,0,Z-.6,1.8,1.1,1.8);K.box(null,wood,-2.6,0,Z-.6,.9,.55,1.8);
 const rav=K.person(null,{type:'elder',x:-1.4,y:1.1,z:Z-.6,face:EAST,col:'#2f2f3a'});rav.act('point',.6,10.4).act('raise',11.2,16);
 const pole=K.box(null,'#e8dcc0',0,0,0,1,.07,.07),tip=flame(K,null,0,5.2,Z-.15,.13);
 /* הציבור */
 const men=[],add=(type,x,z,y,face)=>{const m=K.person(null,{type,x,z,y:y||0,face:face==null?Math.atan2(4.5-x,10-z):face});men.push(m);return m};
 const R=K.rng(283);
 [[-12,4],[-9,5.4],[-6,4.2],[-3,6],[-15,0],[-11,-5],[-13,-12],[-8,-10],[-3,-8],[1,-6],[5,-5.6],[9,-1],[12,3.4],[14,-3.6],[11,6.4],[8,4],[15,7],[3,-10],[8,-11],[-16,7]].forEach(([x,z],i)=>{const m=add(i%6==2?'boy':i%4==1?'elder':'man',x+(R()-.5),z+(R()-.5));
   m.act(i%3==0?'talk':'idle',.5+R(),10.4).act(i%4==0?'raise':i%4==1?'talk':'bow',10.8+R()*.8,16)});
 add('man',-5,-.2,.9,Math.atan2(9.5,10.2)).act('read',0,16);
 const kid=add('boy',-4.6,7.2);kid.path([[-2.4,7.8]],{speed:.8,start:2});kid.act('point',5.4,8.5).act('cheer',10.8,16);
 const late=add('man',-19,-14);late.path([[-12,-6],[-10,2]],{speed:3.2,start:.5});
 /* מנורות תלויות */
 [[-11,-3],[11,-3],[-5,5],[12,8]].forEach(([x,z])=>{K.cyl(null,brass,x,12,z,.04,5);K.cyl(null,brass,x,11.7,z,.8,.2);[[-.55,0],[.55,0],[0,.55]].forEach(([a,b])=>flame(K,null,x+a,12.1,z+b,.18))});
 K.label(null,'קיר הדרום',-11,14,12,1.2);const le=K.label(null,'מזרח · ארון הקודש',17.4,12.4,1,.95);
 const lz=K.label(null,'זכר למנורה שבמקדש',4.5,7.4,Z,.9),ls=K.label(null,'שמש',.25,7,Z,.5);
 return c=>{const t=c.t;
  // לילה שמיני: מתחילים בנר החדש (המזרחי) וממשיכים מערבה
  const per=1,n=Math.max(0,Math.min(8,Math.floor((t-1.6)/per)+1));
  lamps.forEach((q,i)=>q.f.visible=q.h.visible=i>=8-n);
  const j=Math.max(0,Math.min(7,7-Math.floor(Math.max(0,t-.9)/per))),prev=Math.min(7,j+1),k=sm((Math.max(0,t-.9)/per)%1,0,.5),tx=t<9.6?lerp(LX(t<1.9?j:prev),LX(j),t<.9?1:k):.9,ty=t<9.6?5.05:3.2,hx=-.9,hy=3.3;
  pole.position.set((hx+tx)/2,(hy+ty)/2,Z-.15);pole.scale.x=Math.hypot(tx-hx,ty-hy);pole.rotation.z=Math.atan2(ty-hy,tx-hx);tip.position.set(tx,ty+.12,Z-.15);pole.visible=tip.visible=t<10.4;
  lz.visible=t>=10.5;ls.visible=t<5;le.visible=t<5||t>=11}});

/* ==================================================================== הסיור ==================================================================== */
const NOCLEAN={altar:'covered',fire:0,menorah:'none',table:0,goldAlt:0,parochet:0,doors:'burnt',ruin:1,stones:0};
const PRE={fire:0,menorah:'none',table:0,goldAlt:0,parochet:0};
HAN.tour({id:'chanukah-taharah',name:'טיהור וחנוכה',src:'שבת כא ע"ב · מידות א:ו, ב:ג · מגילת תענית · ימי החנוכה בהלכה ובאגדה · יוסף בן מתתיהו',
steps:[
{n:'19',title:'עולים לירושלים',tag:'🏛️ המקדש השומם',era:'T5',dur:20,scene:'d-return',codes:['ב37','י9'],src:'ימי החנוכה בהלכה ובאגדה, עמ׳ 37 · יוסף בן מתתיהו',
 card:['המקדש שומם, השערים שרופים, ועשבים בעזרה','קרעו את בגדיהם ובכו, ומיד פנו לטהר',HAN_NOTE],
 text:'נכנסו לירושלים וראו: המקדש שומם, השערים שרופים, ועשבים צמחו בעזרה. קרעו את בגדיהם ובכו, ומיד התחילו לטהר.',
 cam:[{t:0,pos:[6,17,92],tgt:[-11,5,54],to:{pos:[2,13,76],tgt:[-11,7,40]}},
  {t:5,pos:[-11,27,62],tgt:[-11,13,22],to:{pos:[-11,27,50],tgt:[-11,17,18]}},
  {t:9,pos:[-2,29,-25],tgt:[-11,17.5,-3],to:{pos:[-5,25,-19],tgt:[-11,17.5,-4]}},
  {t:14.5,pos:[0,31,-26],tgt:[-11,17,-4],to:{pos:[1,35,-32],tgt:[-12,17,-6]}}]},
{n:'20',title:'משמר מול החקרא',tag:'🛡️ משמר',era:'T6',state:NOCLEAN,dur:16,scene:'d-guard',codes:['קדמוניות יב,ז,ו'],src:'יוסף בן מתתיהו, קדמוניות יב,ז,ו',
 card:['החקרא: מצודת היוונים בעיר, עדיין בידיהם','הלוחמים שומרים על הכהנים העובדים','מקום החקרא ומספר הלוחמים משוערים'],
 text:'בזמן שהכהנים עבדו, לוחמים שמרו מול החקרא.',
 cam:[{t:0,pos:[0,30,-25],tgt:[-11,17.5,-7],to:{pos:[-1,28,-20],tgt:[-11,17.5,-7]}},
  {t:5,pos:[-30,52,232],tgt:[40,-12,372],to:{pos:[-12,34,262],tgt:[42,-16,368]}},
  {t:9,pos:[26,-17,314],tgt:[46,-15,368],to:{pos:[34,-19,320],tgt:[49,-16,368]}},
  {t:12.5,pos:[98,-6,318],tgt:[40,-17,364],to:{pos:[85,-1,312],tgt:[46,-12,372]}}]},
{n:'21',title:'אבנים שאסור לשבור',tag:'🪨 גניזת האבנים',era:'T6',state:Object.assign({},PRE,{altar:'gone',stones:0}),dur:18,scene:'d-genizah',codes:['ב38','ח9','ח12'],src:'משנה, מידות א:ו · עבודה זרה נב ע"ב · עמ׳ 38',
 card:['אבני המזבח ששוקצו נגנזו, ולא נשברו','בלשכה המזרחית־צפונית של בית המוקד','מקום הלשכה בדגם משוער',HAN_NOTE],
 text:'באבני המזבח שטימאו אי אפשר היה להשתמש, ואסור לשבור אותן. לכן גנזו אותן בלשכה בצפון־מזרח בית המוקד.',
 cam:[{t:0,pos:[5,37,-20],tgt:[-19,18,-37],to:{pos:[1,32,-18],tgt:[-16,18,-38]}},
  {t:5,pos:[-32,35,-83],tgt:[-52,19,-110],to:{pos:[-36,30,-96],tgt:[-55,19,-115]}},
  {t:8.5,pos:[-75.5,27.5,-129],tgt:[-63,17.5,-132.5],to:{pos:[-71,25,-129.5],tgt:[-62,17.5,-133]}}]},
{n:'22א',title:'אבנים חלקות',tag:'⛏️ אבנים שלמות',era:'T6',state:Object.assign({},PRE,{altar:'gone'}),dur:20,scene:'d-hewn',codes:['ב38','י10'],src:'ימי החנוכה בהלכה ובאגדה, עמ׳ 38 · יוסף בן מתתיהו',
 card:['אבני מזבח: שלמות וחלקות, בלי פגימה','בלי ברזל (דברים כז)','מקרקע שלא עבדו בה, או מן הים (רמב"ם)','איור להמחשה: המקום משוער'],
 text:'אבני מזבח צריכות להיות שלמות וחלקות, בלי שנגע בהן ברזל. חפרו באדמה שלא עבדו בה, או הביאו אבנים מן הים.',
 cam:[{t:0,pos:[8,10,17],tgt:[0,2,0],to:{pos:[-4,7,12],tgt:[-1,2,0]}},
  {t:6,pos:[-54,15,21],tgt:[-70,1.5,0],to:{pos:[-62,10,15],tgt:[-70,1.5,0]}},
  {t:11,pos:[61,14,24],tgt:[83,1,0],to:{pos:[67,9,17],tgt:[83,1.5,0]}},
  {t:16,pos:[42,12,49],tgt:[56,2,24],to:{pos:[22,17,52],tgt:[38,2,24]}}]},
{n:'22',title:'מזבח חדש',tag:'🧱 בונים מזבח',era:'T6',state:Object.assign({},PRE,{altar:'build'}),dur:18,scene:'d-altar',codes:['ב38','ב39','ב74','ח5'],src:'מגילת תענית (סכוליון), כ"ה בכסלו · עמ׳ 38–39, 74',
 card:['מזבח של אבנים וסיד, וכבש לכהנים','לפי החוברת: כ־10,000 אמות מעוקבות (עמ׳ 38)','כ"ה בכסלו: ביום זה נגמרה מלאכת המשכן (עמ׳ 74)',HAN_NOTE],
 text:'מילאו אבנים וסיד, ובנו מזבח חדש ואת הכבש שבו עולים הכהנים.',
 cam:[{t:0,pos:[11,48,-4],tgt:[-26,18,-42],to:{pos:[7,43,-14],tgt:[-24,19,-43]}},
  {t:5,pos:[1,37,-22],tgt:[-20,20,-42],to:{pos:[1,35,-30],tgt:[-20,22,-43]}},
  {t:11,pos:[0,43,-4],tgt:[-24,21,-30],to:{pos:[-2,45,-10],tgt:[-27,23,-37]}}]},
{n:'23',title:'מנורת השפודים',tag:'🕎 מנורה מברזל',era:'T6',state:{fire:0,menorah:'building'},dur:18,scene:'d-spits',codes:['ב38','ח6','ח7','ח8'],src:'מנחות כח ע"ב · מגילת תענית (סכוליון) · עמ׳ 38',
 card:['שפודי ברזל מצופים בדיל; כשהעשירו: כסף, ואחר כך זהב','המקורות חלוקים בציפוי ובמספר; כאן: שבעה, בדיל','צורת המנורה בדגם משוערת'],
 text:'הזהב נלקח. עשו מנורה משפודי ברזל וציפו אותם בבדיל. כשהעשירו עשו מנורה של כסף, ואחר כך של זהב.',
 cam:[{t:0,pos:[-1,27,-14],tgt:[-12,18,-5.5],to:{pos:[-3,25,-12],tgt:[-12,18,-5.5]}},
  {t:4,pos:[-110,28,-57.5],tgt:[-118.6,24.6,-51],to:{pos:[-113,26.8,-55],tgt:[-119,25,-51]}},
  {t:12,pos:[-60,709,-37],tgt:[-60,703.5,-57],to:{pos:[-60,707,-41],tgt:[-60,703.5,-57]}}]},
{n:'24',title:'פך השמן',tag:'🏺 הפך החתום',era:'T6',state:{fire:0,flask:1},dur:17,scene:'d-flask',codes:['ב11','ב12','ב39','ח1'],src:'שבת כא ע"ב · עמ׳ 11–12, 39',
 card:['פך אחד, חתום בחותמו של הכהן הגדול','היה בו להדליק יום אחד בלבד','מקום הפך בדגם משוער'],
 text:'היוונים טימאו את השמנים. נמצא פך אחד, חתום בחותמו של הכהן הגדול, והיה בו להדליק יום אחד בלבד.',
 cam:[{t:0,pos:[-101,29.5,-59],tgt:[-110,23,-52],to:{pos:[-103,28,-57.5],tgt:[-110,23,-52]}},
  {t:6.2,pos:[-106.5,25.3,-51.4],tgt:[-110,23,-52],to:{pos:[-107.5,24.5,-51.7],tgt:[-110,23.1,-52]}},
  {t:12,pos:[-103,27,-55],tgt:[-110,23.6,-52.5],to:{pos:[-101.5,28.5,-57],tgt:[-110,23.5,-52.5]}}]},
{n:'24א',title:'הדרך לנחלת אשר',tag:'🫒 שמן מאשר',era:'T6',state:{fire:0,menorah:'lighting'},dur:22,scene:'d-asher',codes:['ב39','ב76','ב82','ב83'],src:'ימי החנוכה בהלכה ובאגדה, עמ׳ 39, 76, 82–83',count:{label:'יום',from:1,to:8},
 card:['שמן מנחלת אשר, עד תקוע שבה (עמ׳ 82)','שמן למנורה: "זית זך כתית" (שמות כז)','שמונה ימים: הליכה, כתישה וחזרה','מפה להמחשה: הדרך והגבולות משוערים'],
 text:'שמן זית טהור וחדש הביאו מנחלת אשר, ששמנה רב. עד שהלכו, כתשו וחזרו עברו שמונה ימים, ומן הפך הקטן דלקה המנורה את כולם.',
 cam:[{t:0,pos:[3,3050,28],tgt:[1,3000,-9],to:{pos:[2,3036,2],tgt:[1,3000,-24]},dive:[35.25,33],rise:[35.235,31.778]},
  {t:6,pos:[276,3015,25],tgt:[260,3002,-2],to:{pos:[270,3011,18],tgt:[260,3002,0]}},
  {t:10.5,pos:[251,3008,17],tgt:[261,3002,3],to:{pos:[263,3008,18],tgt:[261,3002,3]}},
  {t:14,pos:[2,3052,26],tgt:[1,3000,-12],to:{pos:[3,3046,32],tgt:[2,3000,-6]},dive:[35.235,31.778],rise:[35.25,33]},
  {t:17.5,pos:[-108.5,28.2,-57.5],tgt:[-118,23.9,-51],to:{pos:[-110,27.4,-55.8],tgt:[-118,23.9,-51]}},
  {t:19.8,pos:[-100.5,29.5,-63.5],tgt:[-112.5,24,-52.5],to:{pos:[-103,28.8,-62],tgt:[-113,24,-52]}}]},
{n:'25',title:'ההדלקה',tag:'🔥 המנורה דולקת',era:'T6',state:{menorah:'lighting'},dur:23,scene:'d-light',codes:['ב39','ב75','ב134','ב147','ח1'],src:'שבת כא ע"ב · רמב"ן, תחילת פרשת בהעלותך · עמ׳ 39, 75',
 card:['כ"ה בכסלו: העבודה חזרה והמנורה דלקה','לפי החוברת: שנת ג׳תקצ"ו (עמ׳ 39)','חנוכת הנשיאים: איור להמחשה',HAN_NOTE],
 text:'בכ"ה בכסלו חזרה העבודה והמנורה דלקה. אהרן הכהן הצטער שלא השתתף בחנוכת הנשיאים, והקב"ה ניחם אותו בנרות. הרמב"ן מסביר שזה רמז לנרות שבאו על ידי בניו, בני חשמונאי.',
 cam:[{t:0,pos:[3,42,-18],tgt:[-22,22,-38],to:{pos:[1,38,-22],tgt:[-22,23,-38]}},
  {t:2.8,pos:[-111,27.6,-56.5],tgt:[-119,25,-51],to:{pos:[-113.6,26.6,-54.6],tgt:[-119,25,-51]}},
  {t:9.3,pos:[70,713,-29],tgt:[62,702,-57],to:{pos:[66,710,-35],tgt:[60,702,-57]}},
  {t:13.5,pos:[58,708,-43],tgt:[54,703,-59],to:{pos:[55,706.5,-47],tgt:[54,703,-59]}},
  {t:17,pos:[-112.5,26.8,-55],tgt:[-119,24.8,-51],to:{pos:[-107,29,-57],tgt:[-118,24.5,-51.5]}}]},
{n:'26',title:'שמונה ימים',tag:'🎺 הלל והודאה',era:'T6',dur:18,state:{menorah:'lighting'},scene:'d-eight',codes:['ב39','ב57','ב81','ח1','ח39','י11'],src:'שבת כא ע"ב · על הניסים · עמ׳ 39, 57, 81',count:{label:'יום',from:1,to:8},
 card:['שמונה ימים של הלל והודאה','"על הניסים": על הנס ועל המלחמות','מקום הקהל והשירה: איור להמחשה'],
 text:'שמונה ימים הודו והללו, וקבעו כך לדורות. אנו מודים גם על הנס וגם על המלחמות, שזכינו לעמוד ולא לוותר על התורה.',
 cam:[{t:0,pos:[112,66,4],tgt:[36,10,-58],to:{pos:[100,54,-22],tgt:[32,10,-58]}},
  {t:5,pos:[2,27,-28],tgt:[-8,18.5,-43],to:{pos:[3,25,-34],tgt:[-8,18.5,-45]}},
  {t:9,pos:[3,28,-62],tgt:[-3,17,-81],to:{pos:[3,25,-68],tgt:[-2,17,-81]}},
  {t:12.5,pos:[90,25,-30],tgt:[44,10,-60],to:{pos:[102,40,-24],tgt:[36,12,-58]}}]},
{n:'27',title:'הסורג מתוקן',tag:'🧱 גודרים פרצות',era:'T6',state:{soreg:'fixing'},dur:18,scene:'d-soreg',codes:['ב39','ב127','ח10','ח11'],src:'משנה, מידות ב:ג · שקלים ו:א · עמ׳ 39, 127',count:{label:'פרצות שנסגרו',to:13},
 card:['13 פרצות שפרצו מלכי יוון בסורג (מידות ב:ג)','גדרו אותן, וכנגדן 13 השתחוויות של הודאה','בדגם הפרצות מוצבות ליד השערים, והמקום משוער (עמ׳ 39)'],
 text:'גדרו את הפרצות, וקבעו כנגדן שלוש עשרה השתחוויות של הודאה.',
 cam:[{t:0,pos:[-180,25,-168],tgt:[-171,2,-140],to:{pos:[-117,25,-168],tgt:[-110,2,-140]}},
  {t:4.1,pos:[-91,23,-172],tgt:[-82,2,-141],to:{pos:[68,23,-172],tgt:[75,2,-141]}},
  {t:7.9,pos:[-136,22,56],tgt:[-128,2,26],to:{pos:[60,22,56],tgt:[68,2,26]}},
  {t:12.95,pos:[194,17,-34],tgt:[168,3,-51],to:{pos:[187,12,-41],tgt:[168,2,-51]}},
  {t:15,pos:[42,22,58],tgt:[17,1,26],to:{pos:[46,40,80],tgt:[2,1,20]}}]},
{n:'28',title:'נר בפתח הבית',tag:'🚪 נר בפתח',era:'T6',state:{soreg:'fixed',hour:17.8},dur:20,scene:'d-door',codes:['ב84','ב107','ח2'],src:'שבת כא ע"ב · עמ׳ 84, 107',count:{label:'לילה',from:1,to:8},
 card:['בפתח מבחוץ, משמאל, מול המזוזה','כאן: הנר הראשון מימין, ומוסיפים שמאלה',HAN_ASK,'איור להמחשה'],
 text:'ומאז, בכל שנה, מדליקים מליל כ"ה בכסלו, ומוסיפים נר בכל לילה. נהגו להניח בפתח, משמאל, מול המזוזה, כדי לפרסם את הנס.',
 cam:[{t:0,pos:[8,12,28],tgt:[-3,3,-3],to:{pos:[3,9,20],tgt:[-3,2.8,-3]}},
  {t:4.2,pos:[-.6,6,11],tgt:[-1.6,2.7,-3.4],to:{pos:[-1.2,5,9],tgt:[-1.8,2.5,-3.4]}},
  {t:9.2,pos:[-2.6,4.2,4.2],tgt:[-4.2,1.5,-3],to:{pos:[-4.4,3.4,3],tgt:[-4.6,1.4,-3]}},
  {t:14.5,pos:[-9,7,13],tgt:[-4,2.4,-3],to:{pos:[8,17,37],tgt:[-4,2.5,-4]}}]},
{n:'28א',title:'בבית הכנסת',tag:'🕎 בבית הכנסת',era:'T6',state:{soreg:'fixed',hour:17.8},dur:16,scene:'d-shul',codes:['ב142','ב143','ב147'],src:'ימי החנוכה בהלכה ובאגדה, עמ׳ 142–147',
 card:['בצד דרום, זכר למנורה שבמקדש (עמ׳ 147)','השורה ממזרח למערב; יש נוהגים אחרת','כאן: ליל שמיני · איור להמחשה',HAN_ASK],
 text:'גם בבית הכנסת מדליקים, בצד דרום, זכר למנורה שבמקדש.',
 cam:[{t:0,pos:[-9,13,-19],tgt:[2,4,7],to:{pos:[-3,11,-13],tgt:[3,4,8]}},
  {t:5,pos:[8,8,-2],tgt:[3,4.4,10],to:{pos:[5,7,0],tgt:[3,4.6,10]}},
  {t:10.5,pos:[13,10,-9],tgt:[0,3.6,7],to:{pos:[4,15,-21],tgt:[1,3.6,6]}}]}
]});
}
