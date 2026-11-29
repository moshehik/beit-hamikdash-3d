/* ===== סיור ז: "סיפורי חנוכה" – פינת סיפור לילדים (18 תחנות, כולן בסצנות נפרדות). הקריינות: docs/chanukah/stories-g.md (טיוטה).
   כל תנועה היא פונקציה של t בלבד. T נקרא רק בתוך build. בלי נשים, בלי שדים, בלי כתב על חפצים. ===== */
{
const PI=Math.PI,HALF=Math.PI/2;
const c01=v=>v<0?0:v>1?1:v,seg=(t,a,b)=>c01((t-a)/(b-a));

/* ---------- עזרים ---------- */
const sub=(K,f)=>{const a=K.root.children.length;f();const list=K.root.children.slice(a),G=K.group();list.forEach(o=>G.add(o));return G};
const spot=(K,x,z,g,y)=>{const G=K.group(g);G.position.set(x,y||0,z);return G};
/* מסלול לפי נקודות זמן: [[t,x,z,כיוון_בעמידה],...] */
const keys=(A,k)=>{const cum=[0];for(let i=1;i<k.length;i++)cum.push(cum[i-1]+Math.hypot(k[i][1]-k[i-1][1],k[i][2]-k[i-1][2]));
 A.x=k[0][1];A.z=k[0][2];A._po={start:-1};
 const still=i=>{if(k[i][3]!=null)return k[i][3];for(let j=i;j>0;j--){const dx=k[j][1]-k[j-1][1],dz=k[j][2]-k[j-1][2];if(dx||dz)return Math.atan2(dx,dz)}return A.face};
 A._r=t=>{let i=0;while(i+1<k.length&&t>=k[i+1][0])i++;const a=k[i],b=k[i+1];
  if(b){const dx=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dz);if(L>.01&&t>a[0]){const u=c01((t-a[0])/(b[0]-a[0]));return{x:a[1]+dx*u,z:a[2]+dz*u,yaw:Math.atan2(dx,dz),moving:true,d:cum[i]+L*u}}}
  return{x:a[1],z:a[2],yaw:still(i),moving:false,d:cum[i]}};
 return A};
const inst=(g,proto,list)=>{const im=new T.InstancedMesh(proto.geometry,proto.material,list.length),o=new T.Object3D(),s=proto.scale;
 list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[3]||0,0);o.scale.set(a[4]==null?s.x:a[4],a[5]==null?s.y:a[5],a[6]==null?s.z:a[6]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.frustumCulled=false;proto.parent.remove(proto);g.add(im);return im};
const boxes=(K,g,col,list)=>inst(g,K.box(g,col,0,0,0,1,1,1),list);   /* list: [cx,cy(מרכז),cz,ry,w,h,d] */
/* נראה רק בטווח הזמן */
const vis=(K,o,from,to)=>{K.anim(t=>{o.visible=t>=from&&t<(to==null?1e9:to)});return o};
const lab=(K,g,text,x,y,z,h,from,to)=>{const L=K.label(g,text,x,y,z,h);if(from!=null)vis(K,L,from,to);return L};
const name=(K,P,text,y,h)=>K.label(P.g,text,0,y||4.4,0,h||1.05);
/* תזוזת חפץ לפי נקודות זמן [t,x,y,z] */
const mv=(K,o,k,linear)=>{K.anim(t=>{let i=0;while(i+1<k.length&&t>=k[i+1][0])i++;const a=k[i],b=k[i+1]||a,v=b===a?0:seg(t,a[0],b[0]),u=linear?v:K.ease(v);o.position.set(a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u)});return o};
const man=(K,g,type,x,z,face,o)=>K.person(g,Object.assign({type,x,z,face},o||{}));
const walk=(K,g,type,k,o)=>keys(K.person(g,Object.assign({type},o||{})),k);
const body=P=>P.g.children[0];
const hand=P=>body(P).children[2];   /* זרוע ימין */
/* שתי תמונות באותה תחנה */
const two=(A,B,at)=>c=>{A.visible=c.t<at;B.visible=c.t>=at};

/* ---------- נוף ובתים ---------- */
const land=(K,g,col,patch,w,d,seed)=>{K.box(g,col,0,-1,0,w,1,d);const R=K.rng(seed||9),L=[];for(let i=0;i<90;i++){const r=1+R()*3.4;L.push([(R()-.5)*w*.9,.012+(i%7)*.002,(R()-.5)*d*.9,R()*3,r,.02,r*.6])}
 inst(g,K.cyl(g,patch,0,0,0,1,1),L)};
const hills=(K,g,r,n,H,seed,col)=>{const R=K.rng(seed);for(let i=0;i<n;i++){const a=i/n*PI*2+R()*.2,d=r+R()*24;K.mountain(g,Math.cos(a)*d,Math.sin(a)*d,18+R()*20,H*(.5+R()*.8),i%2?col:'#847a58')}};
/* חלון מואר בבית (K.house: החלון בחזית ב-+z) */
const glow=(K,g,x,y,z,from,s=1)=>{const G=spot(K,x,z,g,y);K.box(G,K.basic('#ffd36a'),0,-.5*s,0,1.05*s,1.05*s,.08);K.box(G,'#4a3320',0,-.5*s,.07,.09,1.05*s,.04);
 const h=K.ball(G,K.basic('#ffb84a',{transparent:true,opacity:.2,depthWrite:false}),0,0,.2,1.1*s);K.anim(t=>{const v=t>=from;G.visible=v;h.scale.setScalar(1.1*s*(1+.08*Math.sin(t*7+x)))});return G};
const house=(K,g,x,z,w,d,h,col,lit)=>{K.house(g,x,z,w,d,h,{col});if(lit!=null)glow(K,g,x+w*.22,h*.65,z+d/2+.14,lit)};
/* רחוב: שורת בתים מאחור (מביטים אל +z), גגות רחוקים, עצים והרים */
const street=(K,g,o={})=>{land(K,g,o.col||'#b5a077',o.patch||'#a38f68',200,130,o.seed||4);
 const z=o.z==null?-17:o.z,cols=['#d8c49c','#c9b48c','#e2d2ac','#bfa97f'],R=K.rng(o.seed||4);
 [-34,-23,-12,0,12,23,34].forEach((x,i)=>{if((o.skip||[]).includes(x))return;house(K,g,x,z+(i%2)*1.2,9,7,6+(i*5+(o.seed||0))%3,cols[(i+(o.seed||0))%4],o.lit!=null?o.lit+((i*3)%7)*.5:null)});
 for(let i=0;i<9;i++)K.house(g,-40+i*10+(R()-.5)*3,z-15-R()*5,8,6,6+R()*4,{col:cols[(i+1)%4],ry:(R()-.5)*.4});
 [[-29,-6],[30,-5],[-40,4],[41,6]].forEach(([x,zz],i)=>K.tree(g,i%2?'cypress':'olive',x,zz,1.2));
 hills(K,g,105,15,24,o.seed||4,'#958a62')};
/* חדר: רצפה, קיר אחורי וקירות צד; פתוח לצד +z */
const win=(K,g,x,y,z,night)=>{K.box(g,'#6b4a2b',x,y-.3,z,4.4,4.4,.2);K.box(g,K.basic(night?'#1c2a55':'#a9d0ee'),x,y,z+.1,3.8,3.8,.06);
 K.box(g,'#6b4a2b',x,y,z+.16,.16,3.8,.05);K.box(g,'#6b4a2b',x,y+1.85,z+.16,3.8,.16,.05);K.box(g,'#8a6a44',x,y-.45,z+.5,5,.25,1);
 if(night)[[-1.2,2.9],[.9,3.2],[1.3,1.2],[-.7,.8]].forEach(([a,b])=>K.box(g,K.basic('#fff6d0'),x+a,y+b,z+.15,.12,.12,.03))};
const room=(K,g,o={})=>{const w=o.w||44,d=o.d||30,h=o.h||14,f=o.floor||'#9c7a54';
 K.box(g,f,0,-1,10,w+2,1,d+20);const L=[];for(let x=-w/2+2;x<w/2;x+=4)L.push([x,.02,10,0,.12,.03,d+19]);boxes(K,g,'#86673f',L);
 K.box(g,o.col||'#ddc9a2',0,0,-d/2-.6,w+2.4,h,1.2);[-1,1].forEach(s=>{K.box(g,o.side||'#c8b088',s*(w/2+.6),0,0,1.2,h,d);K.box(g,'#8a6a44',s*(w/2+.02),h*.78,0,.2,.4,d)});
 K.box(g,'#8a6a44',0,h*.78,-d/2+.12,w,.4,.2);(o.wins||[]).forEach(x=>win(K,g,x,h*.34,-d/2+.12,o.night!==false))};
/* מדף עם ספרים */
const shelf=(K,g,x,y,z,n,seed)=>{K.box(g,'#6a4426',x,y-.2,z,n*.55+.6,.2,1);const R=K.rng(seed||3),by=[[],[],[]];for(let i=0;i<n;i++){const h=1+R()*.5;by[i%3].push([x-(n-1)*.275+i*.55,y+h/2,z,0,.42,h,.7])}
 ['#6a2f2a','#2f4a6a','#4a5a34'].forEach((c,i)=>{if(by[i].length)boxes(K,g,c,by[i])})};
const lamp=(K,g,x,y,z)=>{K.cyl(g,'#8a6a2a',x,y,z,.18,.5);K.fire(g,x,y+.5,z,.25)};

/* ---------- להבה, חנוכייה ---------- */
const flame=(K,g,x,y,z,s,from,to)=>{const f=K.cone(g,K.basic('#ffb52a'),x,y,z,.13*s,.46*s),h=K.ball(g,K.basic('#ffd878',{transparent:true,opacity:.24,depthWrite:false}),x,y+.22*s,z,.38*s);
 K.anim(t=>{const v=t>=from&&t<(to==null?1e9:to);f.visible=h.visible=v;if(v){const k=1+.18*Math.sin(t*11+x*9)+.08*Math.sin(t*23+z*5);f.scale.y=.46*s*k;f.position.y=y+.23*s*k;h.scale.setScalar(.38*s*(1+.08*Math.sin(t*9+x*4)))}})};
/* חנוכייה בשורה ישרה: lit = זמני ההדלקה של הנרות מימין לשמאל; sham = זמן השמש; יחידות: רוחב 4.8, גובה כ-2.4 */
const hanu=(K,g,x,y,z,o={})=>{const G=spot(K,x,z,g,y);G.scale.setScalar(o.s||1);const m=o.mat||K.mat(o.col||'#e0b040',{metalness:.45,roughness:.38});
 K.box(G,m,0,0,0,1.8,.2,.9);K.box(G,m,0,.2,0,.26,.85,.26);K.box(G,m,0,1.02,0,4.8,.18,.45);K.box(G,m,0,1.2,-.16,.16,1,.16);K.cyl(G,m,0,2.1,-.16,.18,.16);
 const L=[];for(let i=0;i<8;i++)L.push([(3.5-i)*.58,1.28,0]);inst(G,K.cyl(G,m,0,0,0,.19,.18),L);
 const lit=o.lit||[];lit.forEach((from,i)=>{const cx=(3.5-i)*.58,c=K.cyl(G,'#f4ead0',cx,1.36,0,.07,.5);vis(K,c,Math.max(0,from-.7));flame(K,G,cx,1.86,0,.9,from,o.out)});
 if(o.sham!=null){const c=K.cyl(G,'#f4ead0',0,2.26,-.16,.07,.45);vis(K,c,Math.max(0,o.sham-.7));flame(K,G,0,2.71,-.16,.9,o.sham,o.out)}
 return G};
/* ניצוצות אור עולים */
const spark=(K,g,x,y,z,r,n,from,to,col)=>{const m=K.basic(col||'#fff0a8'),L=[];for(let i=0;i<n;i++)L.push(K.ball(g,m,x,y,z,.16));
 K.anim(t=>L.forEach((b,i)=>{const v=t>=from&&t<(to==null?1e9:to);b.visible=v;if(v){const k=(t*.22+i/n)%1,a=i*2.4+t*.7;b.position.set(x+Math.cos(a)*r*(.35+.65*k),y+k*r*1.5,z+Math.sin(a)*r*.55);b.scale.setScalar(.2*(1-k*.65)*(1+.3*Math.sin(t*8+i)))}}))};
/* שברי זכוכית */
const shards=(K,g,x,y,z,s,n,seed)=>{const G=spot(K,x,z,g,y),R=K.rng(seed||5),m=K.basic('#a6dcc4',{transparent:true,opacity:.85});
 for(let i=0;i<n;i++){const c=K.cone(G,m,(R()-.5)*2*s,0,(R()-.5)*1.1*s,(.14+R()*.2)*s,(.3+R()*.5)*s,3);c.rotation.set((R()-.5)*2.2,R()*6,(R()-.5)*2.2);c.position.y=.14*s}
 return G};
/* בקבוק זכוכית עם שמן */
const bottle=(K,g,x,y,z,s)=>{const G=spot(K,x,z,g,y);G.scale.setScalar(s);K.cyl(G,K.basic('#c9b840'),0,0,0,.34,.8);K.cyl(G,K.basic('#bfe4d4',{transparent:true,opacity:.55,depthWrite:false}),0,0,0,.4,1.15);K.cyl(G,'#a6dcc4',0,1.15,0,.15,.45);K.cyl(G,'#8a5a2a',0,1.6,0,.18,.18);return G};
/* מטבעות בערימה */
const coins=(K,g,x,y,z,n,from,step)=>{const m=K.mat('#e8b838',{metalness:.5,roughness:.35});for(let i=0;i<n;i++){const c=K.cyl(g,m,x+((i%4)-1.5)*.5,y+Math.floor(i/4)*.13,z+(Math.floor(i/4)%2)*.2,.24,.11);if(from!=null)vis(K,c,from+i*step)}};
const bench=(K,g,x,z,w)=>{K.box(g,'#7a5230',x,.75,z,w,.2,1.1);[-1,1].forEach(s=>K.box(g,'#6a4426',x+s*(w/2-.4),0,z,.3,.75,.9))};
/* ישיבה שנשמרת גם בזמן תנועות ידיים (act רגיל היה מעמיד את הדמות) */
const seat=(K,P)=>{K.anim(()=>{body(P).position.y=-.75;P.g.children[1].visible=P.g.children[2].visible=false});return P};
const sitter=(K,g,type,x,z,face,o)=>seat(K,man(K,g,type,x,z,face,Object.assign({y:type=='boy'?.9:.55},o||{})));

/* =====================================================================================
   1 – השברים היקרים: הבית המפואר ; זיכרון: ישיבה, חנות
   ===================================================================================== */
HAN.scene('g-palace',K=>{
 K.sky({kind:'room'});
 const A=K.group();room(K,A,{w:50,d:32,h:17,col:'#e6d4b0',floor:'#8a6844',wins:[-17,17]});
 K.box(A,'#8a2432',0,.04,0,18,.05,26);K.box(A,'#d9a62e',0,.06,0,15,.04,23);K.box(A,'#8a2432',0,.08,0,14,.04,22);
 [[-23,-13],[23,-13],[-23,3],[23,3]].forEach(([x,z])=>K.column(A,x,z,14,'#f2ead6'));
 /* מזנון, חנוכיית זהב ושברים */
 K.box(A,'#5a3418',0,0,-13.6,16,3.4,3.4);K.box(A,'#d9a62e',0,3.4,-13.6,16.4,.25,3.7);[-5,0,5].forEach(x=>{K.box(A,'#7a4a24',x,.5,-11.86,4.2,2.4,.1);K.ball(A,'#d9a62e',x+1.5,1.7,-11.76,.18)});
 hanu(K,A,-2,3.65,-13.6,{s:1.5});shards(K,A,4.6,3.66,-13.2,1.1,16,7);K.cyl(A,'#a6dcc4',5.8,3.66,-13.4,.22,.5);
 spark(K,A,4.6,4.2,-13.2,1.3,8,6,12,'#dffff2');
 lab(K,A,'שברי בקבוק',5.2,7.6,-13,1.1,6.2,12);lab(K,A,'חנוכיית זהב',-3,9.4,-13,1.1,5.4,9);
 /* נברשות בדולח */
 [[-11,-4],[11,-4]].forEach(([x,z],i)=>{const G=spot(K,x,z,A,12.4);K.cyl(G,'#d9a62e',0,0,0,.08,4.6);const m=K.basic('#e8f6ff',{transparent:true,opacity:.85});
  for(let j=0;j<8;j++){const a=j/8*PI*2;K.ball(G,m,Math.cos(a)*2.2,-.6,Math.sin(a)*2.2,.22,.5,.22);flame(K,G,Math.cos(a)*2.2,.05,Math.sin(a)*2.2,.8,0)}K.ball(G,m,0,-1,0,.6,.9,.6);K.anim(t=>{G.rotation.y=Math.sin(t*.35+i)*.5})});
 [[-14,-8],[14,-8]].forEach(([x,z],i)=>{K.prop(A,'table',x,0,z,1.1);K.prop(A,i?'jug':'pot',x-1,1.75,z,.9);K.prop(A,'crown',x+.8,1.75,z,1);[0,1,2].forEach(j=>K.cyl(A,K.basic('#d4eefc',{transparent:true,opacity:.7}),x-.2+j*.6,1.75,z+.6,.18,.55))});
 /* האורח ובעל הבית */
 const g=walk(K,A,'elder',[[0,-21,6],[4.6,-4,-3],[5.6,-4,-3,2.7],[6.2,-4,-3],[7.6,3.4,-8.6,2.9]],{hold:'staff'});g.act('talk',4.8,5.8).act('point',8,10.8).act('talk',10.8,12).act('idle',12);name(K,g,'רבי ליפא');
 const h=walk(K,A,'man',[[0,10,-5,-1.6],[2,10,-5],[4.4,-1,-1.5,-1.9],[6,-1,-1.5],[8.4,7.2,-8,-1.8],[11,7.2,-8],[12,5.8,-7.4,-1.5]],{col:'#2f3358'});h.act('wave',4.4,5.6).act('talk',8.8,11).act('talk',12);name(K,h,'בעל הבית');
 const sv=walk(K,A,'official',[[0,-19,-9],[7,-9,-9],[14,-19,-6]],{col:'#3a6a6a',hold:'jug'});
 /* זיכרון (x=200): הישיבה משמאל, החנות מימין, והמתפללים עוברים ברקע */
 const B=spot(K,200,0);land(K,B,'#b8a47c','#a69270',90,70,11);
 K.box(B,'#d3bd92',-14,0,-9,20,10,1);win(K,B,-18,3.5,-8.4,false);shelf(K,B,-9,4.5,-8.1,9,5);
 K.prop(B,'table',-13,0,-3,1.2);K.prop(B,'scroll',-13,1.95,-3,1.2);
 const y1=man(K,B,'man',-13,-5.6,0,{col:'#26262e'}).act('read',0).show(0,16.8);sitter(K,B,'boy',-17,-2,1.7).act('read',0);sitter(K,B,'boy',-9,-2,-1.7).act('talk',2);bench(K,B,-17,-2,1.8);bench(K,B,-9,-2,1.8);
 lab(K,B,'בישיבה',-13,8.6,-5,1.3,14,17.4);
 K.box(B,'#cdb68a',13,0,-9,18,9,1);[7,11,15,19].forEach((x,i)=>{K.box(B,'#6a4426',x,3.4,-8,3.4,.2,1.2);K.prop(B,i%2?'jug':'pot',x-.7,3.6,-8,.9);K.prop(B,'sack',x+.7,3.6,-8,.8)});
 K.box(B,'#8a2432',13,8.4,-6.5,18,.3,5);[4.4,21.6].forEach(x=>K.box(B,'#6a4426',x,0,-4.2,.4,8.4,.4));
 K.box(B,'#7a5230',13,0,-2,11,2,2.2);coins(K,B,11,2.05,-2,28,17,.17);K.prop(B,'gold',16.5,2,-2,1);
 man(K,B,'man',13,-4.4,0,{col:'#26262e'}).act('work',16.8).show(16.8);
 [0,1,2].forEach(i=>{const c=walk(K,B,i?'man':'official',[[0,26+i*4,4],[16.6,26+i*4,4],[18.6+i*.7,14,1,PI],[20+i*.7,14,1],[22.5,26,5]],{hold:'sack'});c.act('talk',18.6,20.6)});
 [0,1,2,3].forEach(i=>walk(K,B,i%2?'elder':'man',[[0,22+i*3,8],[15.5,22+i*3,8],[22,-3+i*2.6,3]]));
 K.house(B,0,-12,7,6,9,{col:'#e2d2ac'});glow(K,B,1.54,5.85,-8.8,17);
 lab(K,B,'הסחורה מרובה',15,8.2,-2,1.2,18,20);lab(K,B,'והתפילה נדחית',1,11,-8,1.2,19.8);
 const u=two(A,B,14);return c=>u(c)});

/* =====================================================================================
   2 – בקבוק השמן: הרחוב ; הבית: השברים והנר
   ===================================================================================== */
HAN.scene('g-bottle',K=>{
 K.sky({kind:'dusk'});
 const A=K.group();street(K,A,{seed:6,lit:9});
 /* דוכן השמן */
 K.box(A,'#7a5230',17,0,-6,8,1.9,2.4);K.box(A,'#8a2432',17,6,-6.4,9,.3,4);[13,21].forEach(x=>K.box(A,'#6a4426',x,0,-7.6,.3,6,.3));
 [14.4,15.8,17.2].forEach((x,i)=>bottle(K,A,x,1.9,-6,.75+i*.1));[13,14.5,21.5].forEach(x=>K.prop(A,'jug',x,0,-3.6,1.2));
 const big=bottle(K,A,19.4,1.9,-6,1.7);vis(K,big,0,10.4);
 const sh=man(K,A,'elder',17,-8.6,0,{col:'#6a5030'});sh.act('talk',8.2,10.4).act('raise',10.4,11);
 /* ילדים משחקים */
 [[-12,3],[-6,6],[-13,8],[-5,1]].forEach(([x,z],i)=>{const P=man(K,A,'boy',x,z,0);const r=[[x+4,z+1],[x+2,z-3],[x-2,z-1],[x,z]];P.path(r,{speed:3.4+i*.4,loop:true})});
 const ball=K.ball(A,'#a8452f',-9,1,4,.45);K.anim(t=>{ball.position.set(-9+Math.sin(t*2.3)*3.4,.45+Math.abs(Math.sin(t*5))*1.4,4+Math.cos(t*1.7)*2.4)});
 /* הילד עם הבקבוק */
 const kid=walk(K,A,'boy',[[0,-24,0],[2.4,-6,3],[3,-6,3,.5],[7.8,-6,3],[8.4,-6,3,1.6],[10.6,15,-2.4,2.9],[11.6,15,-2.4],[14,36,2]],{col:'#7a6a4a'});
 kid.act('cheer',2.8,3.7).act('kneel',4.2,6).act('sit',6,7.6).act('carry',11,15);
 const hb=bottle(K,hand(kid),0,-1.5,.2,.9);vis(K,hb,0,3.7);
 const bg=bottle(K,kid.g,0,1.3,.75,1.5);vis(K,bg,11);
 const br=shards(K,A,-5.2,0,3.9,1.1,14,9);vis(K,br,3.7);
 const oil=K.cyl(A,K.basic('#c8a820',{transparent:true,opacity:.8}),-5.2,.03,3.9,1,.05);K.anim(t=>{oil.visible=t>3.7;const k=.3+2*seg(t,3.7,6);oil.scale.set(k,.05,k*.7)});
 lab(K,A,'שמן להדלקה',-5.4,6,3.5,1.1,3.9,6.6);
 /* העשיר */
 const rich=walk(K,A,'man',[[0,24,6],[3.4,24,6],[6.4,-2.6,3.6,-1.5],[8.4,-2.6,3.6],[10.2,18.4,-1.8,3.1],[11.8,18.4,-1.8],[13,12,3],[15,3,5,-1.2]],{col:'#2f3358'});
 rich.act('bow',6.6,7.4).act('talk',7.4,8.4).act('point',10.2,10.9).act('wave',11.8,12.4);name(K,rich,'בעל הבית');
 lab(K,A,'ומה אומר אני לאבי שבשמים?',3,9.6,5,1.4,12.6,15);spark(K,A,3,5,5,2.4,10,12.8,15);
 K.birds(6,34,22);
 /* הבית (x=200) */
 const B=spot(K,200,0);room(K,B,{w:40,d:26,h:14,col:'#dcc7a0',wins:[0]});
 K.box(B,'#5a3418',0,0,-9,14,3.6,3);K.box(B,'#d9a62e',0,3.6,-9,14.4,.25,3.3);
 hanu(K,B,-2,3.85,-9,{s:1.5,sham:17.2,lit:[17.9,18.8,19.3,19.8,20.2,20.6,21,21.4]});
 const sd=shards(K,B,4.2,3.87,-8.8,1,13,9);vis(K,sd,16.4);const fl=shards(K,B,7.5,0,-4,1,13,9);vis(K,fl,0,16.4);
 const me=walk(K,B,'man',[[0,16,4],[14.6,16,4],[15.6,8.6,-3.6,-2.8],[16.2,8.6,-3.6],[16.8,4.6,-5.8,PI],[17.4,4.6,-5.8],[17.9,2.4,-5.4,-2.6],[19.2,2.4,-5.4],[20,6.8,-4.6,-2.2]],{col:'#2f3358'});
 me.act('kneel',15.7,16.2).act('raise',17.4,18).act('read',20.4);
 lab(K,B,'נר ועוד נר',-2,9.4,-9,1.3,19);spark(K,B,-2,6.5,-8.6,2.8,14,19);
 K.prop(B,'table',-13,0,-5,1);K.prop(B,'chair',-13,0,-7.4,1);
 const u=two(A,B,15);return c=>u(c)});

/* =====================================================================================
   3 – הרב בא בלילה
   ===================================================================================== */
HAN.scene('g-visit',K=>{
 K.sky({kind:'night'});
 const A=K.group();street(K,A,{col:'#857559',patch:'#766849',seed:8,lit:0});
 const rav=walk(K,A,'elder',[[0,-16,3],[2.8,-9,2],[3.4,-9,2,1.2],[5,-9,2],[7.4,-1.8,-11.6,PI]],{col:'#2c2c34',hold:'torch'});name(K,rav,'הרב צדקה');rav.act('talk',3,5);
 const nb=walk(K,A,'man',[[0,6,6],[2.6,-5.6,2.4,-1.5],[5,-5.6,2.4],[8,14,8]]);nb.act('talk',2.8,5);
 lab(K,A,'ילד בכיתה א׳',-7,7.4,2,1.2,2.8,5.2);
 [[16,2,30,8],[-26,8,-38,2]].forEach(([x0,z0,x1,z1],i)=>walk(K,A,i?'elder':'man',[[0,x0,z0],[8,x1,z1]]));
 /* בתוך הבית (x=200) */
 const B=spot(K,200,0);room(K,B,{w:34,d:24,h:13,col:'#d6bf94',wins:[-10]});
 K.prop(B,'table',0,0,-3,1.5);lamp(K,B,0,2.4,-3);K.prop(B,'jug',1.6,2.4,-3.4,.7);K.prop(B,'pot',-1.8,2.4,-2.8,.6);
 shelf(K,B,9,5,-11.4,10,8);hanu(K,B,-10,4.2,-11.2,{s:.9,sham:0,lit:[0]});
 K.prop(B,'chair',-4.6,0,-3,1.1).rotation.y=HALF;K.prop(B,'chair',4.6,0,-3,1.1).rotation.y=-HALF;
 const dad=sitter(K,B,'man',4.5,-3,-HALF,{col:'#5a6a52'});vis(K,dad.g,0,15);name(K,dad,'אבא',4.2);dad.act('talk',9.4,10.8);
 const r2=sitter(K,B,'elder',-4.5,-3,HALF,{col:'#2c2c34'});r2.act('talk',8,10).act('raise',10,11.6).act('talk',11.6,12.8).act('bow',12.8,14.8);vis(K,r2.g,0,15);name(K,r2,'הרב',4.2);
 const r3=man(K,B,'elder',-3,-.6,1.9,{col:'#2c2c34'}).show(15);const d3=man(K,B,'man',3,-.6,-1.9,{col:'#5a6a52'}).show(15);r3.act('raise',15.6,17).act('talk',17);d3.act('bow',15.2,16.8).act('talk',17);
 /* מיטת הילד */
 K.box(B,'#7a5230',12,0,2,5,1.1,3);K.box(B,'#6a8ab0',12.4,1.1,2,3.6,.5,2.8);K.ball(B,'#c99a72',10.2,1.55,2,.5);K.ball(B,'#e8dfc8',9.95,1.85,2,.42,.3,.42);
 const br=K.ball(B,'#6a8ab0',12.4,1.5,2,1.4,.5,1.2);K.anim(t=>{br.scale.y=.45+.08*Math.sin(t*2.2)});lab(K,B,'שמוליק',11.4,4.4,2,1,8,17);
 /* שעון בלי ספרות */
 K.cyl(B,'#f4ead0',2,8.5,-11.9,2,.2).rotation.x=HALF;const hh=spot(K,2,-11.7,B,8.6),mh=spot(K,2,-11.65,B,8.6);K.box(hh,'#2a1c10',0,0,0,.22,1,.05);K.box(mh,'#2a1c10',0,0,0,.14,1.6,.05);
 K.anim(t=>{const h=7+5.7*seg(t,7.6,14.4);hh.rotation.z=-h/12*PI*2;mh.rotation.z=-h*PI*2});
 const moon=K.ball(B,K.basic('#f4f0d8'),-11,7.4,-11.7,.5);mv(K,moon,[[7.6,-11.2,5.2,-11.7],[14.4,-9,7.4,-11.7]]);
 lab(K,B,'אחרי חצות',2,11.8,-11,1.3,14.2);spark(K,B,0,3,-2,3,10,15.2);
 const u=two(A,B,7.6);return c=>u(c)});

/* =====================================================================================
   4 – שמוליק בתלמוד תורה
   ===================================================================================== */
HAN.scene('g-class',K=>{
 K.sky({kind:'dawn'});
 const A=K.group();street(K,A,{seed:9,skip:[0]});
 K.box(A,'#e2d2ac',0,0,-17,18,11,8);K.box(A,'#8a4a2c',0,11,-17,19,.6,9);K.box(A,'#4a3320',0,0,-12.95,3.6,5.4,.1);[-6,6].forEach(x=>{K.box(A,K.basic('#ffe0a0'),x,4.4,-12.95,2.6,2.6,.1);K.box(A,'#4a3320',x,4.4,-12.86,.14,2.6,.05)});
 lab(K,A,'תלמוד תורה',0,13.6,-12.6,1.4);
 const pr=man(K,A,'man',1.2,-10.8,.1,{col:'#4a3a2a'});pr.act('talk',.4,2.2).act('wave',2.2,3.4).act('read',3.8,4.8).act('wave',4.8,6);name(K,pr,'המנהל');
 const ms=walk(K,A,'messenger',[[0,-12,0],[2.8,-1.6,-8.8,2.6],[5,-1.6,-8.8],[7,-15,2]],{hold:'scroll'});ms.act('raise',2.9,3.8);
 lab(K,A,'מכתב מהרב',-3,7,-8.8,1.1,2.8,5.6);
 /* בבוקר: הרב מביא את שמוליק */
 const rav=walk(K,A,'elder',[[0,-30,0],[6.2,-30,0],[10.8,-2.2,-10.4,PI]],{col:'#2c2c34'});rav.show(6.2);name(K,rav,'הרב צדקה');
 const kid=walk(K,A,'boy',[[0,-28.4,.6],[6.2,-28.4,.6],[10.8,-.6,-10.2,PI]]);kid.show(6.2);name(K,kid,'שמוליק',4.6,1.4);
 [[14,-2,3,-9],[-16,-4,-5,-9],[24,0,9,-10]].forEach(([x0,z0,x1,z1],i)=>walk(K,A,'boy',[[0,x0,z0],[1+i,x0,z0],[7+i,x1,z1]],{hold:i==1?'sack':null}));
 K.birds(7,36,22);
 /* הכיתה (x=200) */
 const B=spot(K,200,0);room(K,B,{w:38,d:28,h:13,col:'#e0cca4',night:false,wins:[-11,11]});
 shelf(K,B,0,6,-13.4,12,4);K.prop(B,'table',0,0,-8,1.4);K.prop(B,'scroll',0,2.25,-8,1.3);
 const me=man(K,B,'elder',-1,-10.4,.1,{col:'#51506a'});me.act('talk',11,13.6).act('read',13.6,15).act('talk',15,17.6);name(K,me,'המלמד');
 [-1,1].forEach(s=>{for(let r=0;r<3;r++){const z=-3+r*4,x=s*7.5;bench(K,B,x,z,7);K.box(B,'#8a6238',x,1.5,z-1.7,7,.18,1.1);[-2,1.8].forEach((dx,i)=>{const P=sitter(K,B,'boy',x+dx,z,Math.atan2(-(x+dx),-9-z));P.act((r+i)%2?'read':'talk',.3*r+i,99)})}});
 bench(K,B,3.4,-7.4,2.2);
 const r2=walk(K,B,'elder',[[0,-3,11],[10.8,-3,11],[12.8,1.4,-4.6,2.6],[14.2,1.4,-4.6],[14.6,2.2,-5.4,.9],[16.4,2.2,-5.4],[18,13,6]],{col:'#2c2c34'});r2.act('bow',14.7,15.5).act('talk',15.5,16.4);
 const k2=walk(K,B,'boy',[[0,-1.4,11.5],[10.8,-1.4,11.5],[13,3.4,-6.6,PI],[13.5,3.4,-7.4,-.7]]);k2.show(0,13.6);name(K,k2,'שמוליק',4.6,1.4);
 const k3=sitter(K,B,'boy',3.4,-7.4,-.7).show(13.6,17.4);name(K,k3,'שמוליק',4.6,1.4);
 const big=man(K,B,'man',3.4,-6.6,-.6,{col:'#26262e'}).show(17.4);big.act('read',17.4);name(K,big,'שמוליק גדל',4.8,1.4);
 K.box(B,'#6a4426',2.2,0,-4.9,1.4,2.2,.8);vis(K,K.prop(B,'scroll',2.2,2.3,-4.9,1),17.4);
 spark(K,B,3.4,3,-6.6,2.4,16,17.4);
 const u=two(A,B,10.8);return c=>u(c)});

/* =====================================================================================
   5 – נר שמאיר לדורות
   ===================================================================================== */
HAN.scene('g-light',K=>{
 K.sky({kind:'room'});const A=K.group();room(K,A,{w:48,d:30,h:17,col:'#d8c49a',wins:[-16,16]});
 shelf(K,A,-6,5,-14.4,13,6);shelf(K,A,6,5,-14.4,13,9);shelf(K,A,-6,8,-14.4,13,12);shelf(K,A,6,8,-14.4,13,15);
 hanu(K,A,-16,5.4,-13.9,{s:1,sham:0,lit:[0,0,0,0]});
 [[-15,-7],[-15,1],[15,-7]].forEach(([x,z],i)=>{K.prop(A,'table',x,0,z,1.2);lamp(K,A,x,1.95,z);bench(K,A,x,z-2,4.4);bench(K,A,x,z+2,4.4);
  [[-1.2,-2,0],[1.2,-2,0],[0,2,PI]].forEach(([dx,dz,f],j)=>sitter(K,A,j==2&&i==1?'elder':'man',x+dx,z+dz,f,{col:j%2?'#26262e':'#3a3a4a'}).act((i+j)%3?'read':'talk',j*.4))});
 K.box(A,'#4a3320',22,0,6,1,8,5);K.box(A,K.basic('#1c2a55'),21.4,0,6,.1,7.4,4.2);
 const st=walk(K,A,'man',[[0,10,2,-1.4],[11.8,10,2],[14.6,16.8,-2.8,PI],[15,16.8,-3.2,PI]],{col:'#34405a'});st.act('talk',3,4.4).act('bow',9.6,11.6).show(0,15.1);name(K,st,'התלמיד',4.4);
 const st2=man(K,A,'man',16.8,-5,0,{col:'#34405a',y:.55}).act('sit',0).show(15.1);
 const ry=man(K,A,'elder',3.6,2,1.57,{col:'#2c2c34'});ry.act('talk',0,2.4).act('raise',2.4,4.2).act('talk',4.2,7);name(K,ry,'ראש הישיבה',4.4);
 const ry2=ry.g;
 const dv=walk(K,A,'elder',[[0,-8,12],[3,-2,6,.9],[7.4,-2,6],[8.4,0,4.4,.9]],{col:'#51506a',hold:'staff'});dv.act('talk',9,10);name(K,dv,'רבי חיים שאול',4.4);
 K.anim(t=>{const k=seg(t,7.2,8)*(1-seg(t,9.6,10.2));ry2.rotation.y=1.57-2.7*k});
 /* אור מדליק אור: אב, בנים, נכדים */
 const tree=spot(K,6,-6,A),m=K.basic('#ffe9a8',{transparent:true,opacity:.75});
 const nodes=[[[0,6]],[[-3,8.4],[3,8.4]],[[-4.8,11],[-1.6,11],[1.6,11],[4.8,11]]];let prev=[[4,3]];
 nodes.forEach((row,r)=>{row.forEach(([x,y],i)=>{const from=12.4+r*1.8+i*.15,p=prev[Math.floor(i/(row.length/prev.length))],dx=x-p[0],dy=y-p[1],L=Math.hypot(dx,dy),ln=K.box(tree,m,0,0,0,.1,L,.1);ln.position.set((x+p[0])/2,(y+p[1])/2,0);ln.rotation.z=Math.atan2(-dx,dy);vis(K,ln,from-.4);
   const c=K.cyl(tree,'#f4ead0',x,y-.7,0,.14,.7);vis(K,c,from-.4);flame(K,tree,x,y,0,1.9-r*.25,from)});prev=row});
 lab(K,A,'אורו יאיר לדורות',6,14.6,-6,1.5,15.4,18);lab(K,A,'כל יהודי: עולם מלא',6,14.6,-6,1.6,18);
 spark(K,A,15,3,-4,2.4,12,15.4)});

/* =====================================================================================
   6, 7 – המנהרה החשוכה ; כשנדלק האור
   ===================================================================================== */
/* הצורות הגדולות: אותם קרשים בדיוק, פעם צלליות בחושך ופעם עץ ובדים באור */
const PLANKS=[[-20,[[0,0,0,1,9],[0,6.4,0,7,.9,.35],[-2.4,3,.2,.9,4.4,-.5],[1.6,8.4,.1,3,1.8,.2]]],
 [-7,[[-1.4,0,0,1,11,0],[1.4,0,0,1,8,0],[0,7.6,.2,6.4,1,-.25],[-.6,10,.1,3.4,2,-.15],[2.8,4,0,.8,4.6,.6]]],
 [7,[[0,0,0,2.4,7,0],[0,6.4,.2,7.6,1.1,.12],[-3,7,0,.9,4.4,.4],[3,7,0,.9,3.6,-.45],[0,8,.1,2.6,2.4,0]]],
 [20,[[-1,0,0,1,10,.14],[1.6,0,0,1,9,-.18],[0,8.6,.2,5,1.6,.3],[0,4.4,.3,6.6,.8,-.2]]]];
const cave=(K,g,lit)=>{const M=c=>lit?K.mat(c):K.basic(c);
 K.box(g,M(lit?'#8a7458':'#14111a'),0,-1,2,76,1,40);K.box(g,M(lit?'#7a6248':'#0e0c14'),0,0,-15,76,18,1);
 const R=K.rng(12);for(let i=0;i<34;i++){const x=-37+i*2.3,k=1.4+R()*2.2;K.ball(g,M(lit?(i%2?'#8c7050':'#715a40'):(i%2?'#17131f':'#100e16')),x,i%2?13+R()*4:k*.4,-13.6,k,k*.8,k*.7)}
 [-37,37].forEach(x=>{for(let i=0;i<6;i++)K.ball(g,M(lit?'#7a6248':'#13101a'),x,2+i%3*3,-12+i*3.4,3,4,3)});
 PLANKS.forEach(([cx,list],pi)=>{const G=spot(K,cx,-10,g);list.forEach(([x,y,z,w,h,rz],i)=>{const b=K.box(G,M(lit?(i%2?'#b0804a':'#96693a'):'#000000'),x,y,z,w,h,lit?.35:.5);b.rotation.z=rz||0;
    if(!lit){const e=K.box(G,K.basic('#33406c'),x+.16,y+.16,z-.4,w,h,.2);e.rotation.z=rz||0}
    else[-1,1].forEach(s=>K.ball(G,'#3a2a1a',x,y+h/2+s*Math.min(h*.3,1.2),z+.2,.1))});
   if(lit){const rag=['#8a6a7a','#6a7a5a','#9a7a4a','#6a6a8a'][pi];[[-2,5],[1.8,6],[.4,3]].forEach(([x,y],i)=>{const r=K.box(G,rag,x,y-2.4,.45,1.1+i*.3,2.4,.08);K.anim(t=>{r.rotation.z=Math.sin(t*1.3+i+pi)*.08})});[-2,2].forEach(x=>{const p=K.box(G,'#6a4a2c',x,0,-1.8,.4,5,.4);p.rotation.x=.45})}
   if(!lit)K.anim(t=>{G.rotation.z=Math.sin(t*.9+pi*2)*.045;G.scale.y=1+Math.sin(t*1.3+pi)*.035})});
 /* מסילה */
 [1.4,4.2].forEach(z=>K.box(g,M(lit?'#7a7e86':'#3a3e4c'),0,.2,z,70,.18,.22));const L=[];for(let x=-34;x<=34;x+=2.2)L.push([x,.1,2.8,0,.6,.16,4]);boxes(K,g,M(lit?'#6a4426':'#241c18'),L)};
const cart=(K,g)=>{const G=spot(K,0,2.8,g);K.box(G,'#a8342a',0,.9,0,6.4,.3,3.6);[-1,1].forEach(s=>{K.box(G,'#c9452f',0,1.2,s*1.75,6.4,1.1,.16);K.box(G,'#c9452f',s*3.15,1.2,0,.16,1.5,3.4)});K.box(G,'#e8b838',0,2.3,1.8,6.5,.16,.2);
 const wh=[[-2,-1.5],[2,-1.5],[-2,1.5],[2,1.5]].map(([x,z])=>{const w=spot(K,x,z,G,.8);const c=K.cyl(w,'#3a3a40',0,-.12,0,.55,.24);c.rotation.x=HALF;c.position.y=0;K.box(w,'#c9ced6',0,-.45,.18,.1,.9,.05);return w});G.userData={wheels:wh};return G};
const kippah=(K,g,x,y,z)=>K.ball(g,'#1c2a6a',x,y,z,.33,.16,.33);

HAN.scene('g-dark',K=>{
 K.sky({kind:'cave'});
 /* גן השעשועים */
 const A=K.group(),day=spot(K,0,0,A);land(K,A,'#bfae84','#8f9a5a',150,100,14);
 const wheel=spot(K,-18,-22,A,13);const rim=new T.Mesh(new T.TorusGeometry(10,.3,6,32),K.mat('#c9452f'));wheel.add(rim);const cabs=[];
 for(let i=0;i<8;i++){const a=i/8*PI*2,s=K.box(wheel,'#e8dfc8',0,0,0,.2,10,.2);s.position.set(Math.cos(a)*5,Math.sin(a)*5,0);s.rotation.z=a-HALF;cabs.push(K.box(wheel,['#2f5ab0','#e8b838','#3a8a4a','#c9452f'][i%4],0,0,.6,2,1.6,1.4))}
 K.anim(t=>{wheel.rotation.z=t*.28;cabs.forEach((c,i)=>{const a=i/8*PI*2;c.position.set(Math.cos(a)*10,Math.sin(a)*10,.6);c.rotation.z=-t*.28})});
 [-21.6,-14.4].forEach(x=>{const p=K.box(A,'#6a6e76',x,0,-23,.5,14,.5);p.rotation.z=x<-18?-.27:.27});
 const car=spot(K,15,-12,A);K.cyl(car,'#8a2432',0,0,0,6,.6);K.cyl(car,'#e8dfc8',0,.6,0,.4,7);K.cone(car,'#e8b838',0,7,0,7,3);
 for(let i=0;i<4;i++){const a=i*HALF,H=K.horse(car,{x:Math.cos(a)*4,z:Math.sin(a)*4,face:-a,col:['#e8e0d0','#6a4a30','#2b1d14','#a8773f'][i]});H.g.scale.setScalar(.55);H.y=.9}K.anim(t=>{car.rotation.y=t*.6});
 [[-8,4,'#c9452f'],[-6,6,'#2f5ab0'],[22,0,'#e8b838']].forEach(([x,z,c],i)=>{const b=K.ball(A,c,x,7,z,.9,1.15,.9),s=K.box(A,'#e8dfc8',x,2,z,.05,4,.05);K.anim(t=>{b.position.set(x+Math.sin(t*1.4+i)*.5,7+Math.sin(t*2+i)*.3,z)})});
 K.box(A,'#2a2230',6,0,-4,8,6,2);K.box(A,'#08060c',6,0,-2.9,4.6,4.6,.1);K.ball(A,'#6a5c70',2,4,-3.4,2.6);K.ball(A,'#5a4c62',10,3.4,-3.4,2.8);K.ball(A,'#6a5c70',6,6.6,-3.6,3.4,2,2);
 lab(K,A,'גן שעשועים',-4,11,-8,1.4,0,3);
 const f1=walk(K,A,'man',[[0,-12,9],[4.6,5,-1.4]],{col:'#4d6a8a'}),b1=walk(K,A,'boy',[[0,-9.6,9.6],[4.6,7,-1]],{col:'#8a7a4a'});kippah(K,body(b1),0,3.12,-.02);
 [[-20,4,-6,8],[12,4,24,8],[2,10,-14,12]].forEach(([x0,z0,x1,z1],i)=>man(K,A,i==1?'boy':'man',x0,z0,0).path([[x1,z1]],{speed:1.6,pingpong:true}));
 /* בתוך המנהרה (x=200) */
 const B=spot(K,200,0);cave(K,B,false);
 const C=cart(K,B);const path=[[4.8,-24,0,2.8],[8,-13,0,2.8],[9,-12,0,2.8],[11.8,0,0,2.8],[12.4,1,0,2.8],[15,9,0,2.8],[18,10,0,2.8]];mv(K,C,path);
 K.anim(t=>C.userData.wheels.forEach(w=>{w.rotation.z=-C.position.x*1.8}));
 const dad=seat(K,man(K,C,'man',-1.2,0,HALF,{col:'#4d6a8a',y:1.3})).act('talk',9,11.6);
 const kid=seat(K,man(K,C,'boy',1.4,0,HALF,{col:'#8a7a4a',y:1.9})).act('point',7,9.2).act('raise',9.2,11.4).act('point',11.4,13.2).act('raise',13.4);
 const k1=kippah(K,body(kid),0,3.12,-.02);vis(K,k1,0,13.2);
 const k2=kippah(K,B,0,0,0);k2.scale.set(.42,.2,.42);vis(K,k2,13.2);mv(K,k2,[[13.2,3.9,3.5,2.8],[13.9,2,4.4,4],[14.8,-1,.25,6]]);
 lab(K,B,'איזה גדולים!',-6,13,-9,1.4,7.4,11);lab(K,B,'הכיפה!',-1,3.4,6,1.2,14.8);
 spark(K,B,-1,.4,6,1,5,15,null,'#8ab0ff');
 const u=two(A,B,4.8);return c=>u(c)});

HAN.scene('g-bright',K=>{
 K.sky({kind:'cave'});
 const A=K.group();const D=spot(K,0,0,A),L=spot(K,0,0,A);cave(K,D,false);cave(K,L,true);
 K.anim(t=>{const on=t>=2.6&&!(t>2.75&&t<2.95);D.visible=!on;L.visible=on});
 /* מתג ועובד */
 K.box(A,'#c9ced6',15,3,-1,.8,1.6,.5);K.box(A,'#6a6e76',15,0,-1,.3,3,.3);const lev=spot(K,15,-.6,A,3.8);K.box(lev,'#c9452f',0,0,0,.22,1.2,.22);K.anim(t=>{lev.rotation.z=2.4-2.2*seg(t,2.2,2.6)});
 const w=walk(K,A,'man',[[0,22,2],[2,16,0,-2.4]],{col:'#6f5a3a'});w.act('raise',2,2.9).act('point',3.4,5.4);name(K,w,'העובד',4.4);
 [[-22,.7],[24,-.5]].forEach(([x])=>{const b=K.ball(A,K.basic('#fff6c8'),x,13,-8,.9);vis(K,b,2.6)});
 const C=cart(K,A);C.position.set(12,0,2.8);
 const dad=walk(K,A,'man',[[0,8,6],[3.6,8,6,-HALF],[7,-.6,6.4],[7.6,-.6,6.4,-1.2]],{col:'#4d6a8a'});
 const kid=walk(K,A,'boy',[[0,9.4,7.4],[3.6,9.4,7.4],[7,-1.6,8],[7.4,-1.6,8,-2.3],[8.8,-1.6,8],[10,-1,8,0]],{col:'#8a7a4a'});
 kid.act('point',3,5).act('kneel',7.6,8.8).act('cheer',10.2);
 const k1=kippah(K,body(kid),0,3.12,-.02);vis(K,k1,8.8);
 const k2=kippah(K,A,-3,.25,7);k2.scale.set(.42,.2,.42);vis(K,k2,0,8.8);
 lab(K,A,'רק קרשים!',-7,13.4,-9,1.6,4,9.6);lab(K,A,'הכיפה נמצאה',-1,6,8,1.1,8.8);
 /* אחרי שנים (x=200): מול הנרות, ושלושה אורות */
 const B=spot(K,200,0);room(K,B,{w:48,d:30,h:15,col:'#d6c098',wins:[0]});
 K.box(B,'#6a4426',0,0,-9.5,8,3,2.6);hanu(K,B,0,3,-9.5,{s:1.4,sham:0,lit:[0,0,0,0,0,0]});
 const me=man(K,B,'man',4.8,-5.4,-2.4,{col:'#4d6a8a'}).act('read',13.4,15);name(K,me,'אחרי שנים',4.6,1.1);
 /* שיעור */
 K.prop(B,'table',-15,0,-3,1.2);K.prop(B,'scroll',-15,1.95,-3,1.1);vis(K,K.ball(B,K.basic('#ffe9a8'),-15,8,-3,.7),16.6);
 man(K,B,'elder',-15,-5.4,0).act('talk',16.6);[-17,-13].forEach((x,i)=>{bench(K,B,x,.2,2.6);sitter(K,B,i?'boy':'man',x,.2,PI).act('read',17+i)});
 lab(K,B,'שיעור תורה',-15,10.4,-3,1.2,16.6);spark(K,B,-15,3,-3,2.4,9,16.8);
 /* תפילה */
 K.box(B,'#7a5230',13,0,-9,2.6,2.8,1.6);vis(K,K.ball(B,K.basic('#ffe9a8'),13,8,-7,.7),17.8);[[11,-5],[14,-6]].forEach(([x,z],i)=>man(K,B,i?'elder':'man',x,z,PI).act('bow',17.6+i*.4));
 lab(K,B,'תפילה',13,10.4,-7,1.2,17.8);spark(K,B,13,3,-7,2.4,9,18);
 /* מצוה */
 K.box(B,'#8a5a2a',15,0,3,2.2,2.2,1.8);K.box(B,'#2a1c10',15,2.2,3,.9,.08,.2);vis(K,K.ball(B,K.basic('#ffe9a8'),15,8,3,.7),19);
 const gv=walk(K,B,'man',[[0,6,8],[16.8,6,8],[18.8,13,3.6,HALF]],{col:'#5a6a52'});gv.act('point',18.9);
 const cn=K.cyl(B,'#e8b838',15,3,3,.3,.12);vis(K,cn,19,20.4);mv(K,cn,[[19,14.2,3.2,3.4],[19.7,15,4.4,3],[20.4,15,2.3,3]]);
 lab(K,B,'מצוה',15,10.4,3,1.2,19);spark(K,B,15,3,3,2,9,19.4);
 const u=two(A,B,11.8);return c=>u(c)});

/* =====================================================================================
   8 – הנס שלא ראינו
   ===================================================================================== */
HAN.scene('g-pit',K=>{
 K.sky({kind:'day'});const A=K.group();street(K,A,{seed:12,skip:[-23,23]});
 K.house(A,-23,-9,10,8,7,{col:'#e2d2ac'});K.house(A,24,-9,11,8,7,{col:'#c9b48c'});
 K.box(A,'#8a2432',24,5.4,-3.6,10,.25,3);[19.4,28.6].forEach(x=>K.box(A,'#6a4426',x,0,-2.3,.28,5.4,.28));K.box(A,'#7a5230',24,0,-3.4,7,1.6,1.4);[21.5,23.5,25.5].forEach((x,i)=>K.prop(A,i%2?'pot':'jug',x,1.6,-3.4,.9));
 lab(K,A,'החנות',24,10,-5,1.3);lab(K,A,'הבית',-23,10,-5,1.3);
 K.box(A,'#c8b58a',0,.05,1.6,50,.06,4.4);
 /* הבור, העפר והכיסוי */
 const pit=K.cyl(A,K.basic('#1a120a'),6,.1,1.6,1,.06);K.anim(t=>{const k=.2+2.1*seg(t,.3,3.8);pit.scale.set(k,.06,k*.85)});
 const dirt=[[6.2,-1.6],[4.4,4.4],[8.4,4]].map(([x,z],i)=>{const d=K.ball(A,i%2?'#8a6a44':'#9a7a50',x,0,z,1.2,.9,1.1);K.anim(t=>{const k=seg(t,.5,3.8)*(1-.8*seg(t,14,16.2));d.visible=k>.02;d.scale.set(1.2*k,.9*k,1.1*k)});return d});
 const lid=spot(K,6,1.6,A);for(let i=0;i<5;i++){const b=K.box(lid,i%2?'#a8773f':'#8f6238',-2+i,.14,0,.92,.16,4.2);vis(K,b,14+i*.4)}
 K.cyl(A,'#a8946d',-2,0,-6,.5,.2);K.box(A,'#b7a37e',-3,0,-6.6,7,1.1,1);
 const kids=[[4,-.4,.9,-6.2,-5],[8.6,.4,-.8,-3.2,-4.4],[6.4,4.8,PI,-.4,-5]];
 kids.forEach(([x,z,f,hx,hz],i)=>{const P=walk(K,A,'boy',[[0,x,z,f],[3.9,x,z],[5.2+i*.2,hx,-8.2,.3],[11.8+i*.2,hx,-8.2],[13.6+i*.2,x,z,f],[16.2,x,z],[17.2+i*.2,2.4+i*2,5,i?-.2:-1.2]],{hold:i<2?'hoe':null});
  P.act('dig',.2,3.9).act('talk',6,8).act('point',8,9.6).act('raise',11,11.8).act('dig',13.8,16.2).act('bow',18,20)});
 /* האיש שאינו רואה */
 const bl=walk(K,A,'elder',[[0,-23,-2],[2,-19,1.6],[10,2.4,1.6,HALF],[11,2.4,1.6],[13,-19,1.6],[14,-21,-2],[15,-19,1.6],[17.4,-1,1.6,HALF],[18,-1,6.6],[19,3,7.4,2.6]],{col:'#6a5c48',hold:'staff'});
 bl.act('talk',10,11).act('raise',19.2,21);name(K,bl,'האיש');
 K.box(body(bl),'#14100c',0,2.76,.25,.36,.12,.05);
 const wl=K.box(hand(bl),'#7a3a1a',0,-1.35,.2,.55,.4,.2);vis(K,wl,14.6);
 lab(K,A,'שעה שמונה',-14,8,1.6,1.1,1,3.8);lab(K,A,'צעד אחד לפני הבור',4,7.6,1.6,1.3,9.4,11.4);lab(K,A,'שכחתי את הארנק',-8,7.4,1.6,1.2,11,13.6);lab(K,A,'לא ידע שניצל',3,8,6,1.3,18.2);
 spark(K,A,3,5,6,3,14,18.4);
 walk(K,A,'man',[[0,34,9],[21,-20,10]],{hold:'sack'});const D=K.donkey(A,{load:true});keys(D,[[0,-34,-6],[21,6,-8]]);
 K.birds(8,36,22)});

/* =====================================================================================
   9 – האצבע שהראתה את הדרך (בלי דמויות נשים)
   ===================================================================================== */
HAN.scene('g-finger',K=>{
 const day=sub(K,()=>K.sky({kind:'day'})),night=sub(K,()=>K.sky({kind:'night'}));
 const A=K.group();street(K,A,{seed:13,skip:[12]});
 house(K,A,13,-14,10,8,8,'#e2d2ac',11.8);
 /* קופת הצדקה */
 K.prop(A,'table',-6,0,-2,1.3);K.box(A,'#8a5a2a',-6,2.1,-2,2.4,1.8,1.8);K.box(A,'#6a4426',-6,3.9,-2,2.6,.25,2);K.box(A,'#14100c',-6,4.15,-2,1,.05,.22);
 lab(K,A,'צדקה ליתומים',-6,7,-2,1.2,1,6.6);
 const m=K.mat('#e8b838',{metalness:.5,roughness:.35});
 [[-23,1],[-12,1.9],[0,2.8],[-34,3.7],[13,12.2]].forEach(([x,t0])=>{for(let i=0;i<3;i++){const c=K.cyl(A,m,x,3,-12,.38,.14),a=t0+i*.28;c.rotation.x=HALF;vis(K,c,a,a+1.4);mv(K,c,[[a,x,3,-12],[a+.7,(x-6)/2,9,-7],[a+1.4,-6,4.2,-2]])}});
 [0,1,2].forEach(i=>{const P=walk(K,A,'boy',[[0,-20+i*2,8+i],[3.6+i*.6,-9.6+i*1.6,1.4+i*.8,2.6-i*.3],[6,-9.6+i*1.6,1.4+i*.8],[6.9,-20,10]]);P.act('cheer',4.6+i*.6,6)});
 [0,1,2,3].forEach(i=>K.ball(A,'#c9924a',-3.6+i*.7,2.25,-1,.45,.25,.35));
 /* החלום: אור גדול ואוצר זכויות */
 const sky=spot(K,0,-14,A,16);const halo=K.ball(sky,K.basic('#fff2c0',{transparent:true,opacity:.28,depthWrite:false}),0,0,0,5);
 K.anim(t=>{const k=seg(t,6.8,8)*(1-seg(t,13.4,14));sky.visible=k>0;halo.scale.setScalar(5*k*(1+.05*Math.sin(t*3)))});
 spark(K,A,0,13,-14,5,26,7.4,13.6);lab(K,A,'בחלום',0,24,-14,1.8,7.2,9.8);lab(K,A,'שכר עצום',0,22.6,-14,2,9.8,13.4);
 /* חץ של אור אל הבית שלא אספו בו */
 const arrow=spot(K,6,-6,A,6),am=K.basic('#ffd45a');K.box(arrow,am,0,-.25,0,4,.5,.5);const hd=K.cone(arrow,am,0,0,0,.9,1.8);hd.rotation.z=-HALF;hd.position.set(2.8,0,0);arrow.rotation.y=.86;
 vis(K,arrow,10,13.6);K.anim(t=>{const k=.5+.5*Math.sin(t*5);arrow.position.set(6+k*.7,6,-6-k*.8)});
 lab(K,A,'הבית שעוד לא אספו בו',13,13,-10,1.2,10.2,13.6);
 /* גם להראות כתובת */
 const ask=walk(K,A,'man',[[0,26,8],[13.8,26,8],[15.4,8,5,-1.4],[17,8,5],[19.6,13,-8.4,PI]],{col:'#4d6a8a',hold:'sack'});ask.act('talk',15.4,16.2);ask.show(13.8);
 const tell=man(K,A,'elder',5,4.6,1.4).show(13.8);tell.act('talk',15,16).act('point',16,19).act('wave',19);
 const ar2=spot(K,9,2,A,5);K.box(ar2,am,0,-.15,0,3,.3,.3);const h2=K.cone(ar2,am,0,0,0,.6,1.2);h2.rotation.z=-HALF;h2.position.set(2,0,0);ar2.rotation.y=1.25;vis(K,ar2,16.2,19);
 lab(K,A,'מראה לו את הדרך',5,8.4,4.6,1.2,16.2);spark(K,A,5,4,4.6,2.2,12,17);
 walk(K,A,'man',[[0,-36,8],[20,10,11]]);K.birds(7,34,22);
 return c=>{const n=c.t>=6.8&&c.t<13.8;night.visible=n;day.visible=!n}});

/* =====================================================================================
   10 – העודר בין הזיתים: מפה, וכרם בגוש חלב
   ===================================================================================== */
HAN.scene('g-olives',K=>{
 K.sky({kind:'day'});
 const map=sub(K,()=>{const M=K.map({kind:'land'});
  M.area([[35.08,32.93],[35.18,33.22],[35.34,33.2],[35.34,32.98],[35.18,32.8],[35.04,32.82]],{col:'#6a8a2a',op:.55,from:.3});
  const a=M.proj(35.18,33.0);lab(K,null,'נחלת אשר (משוער)',a[0]-9,4,a[1],2.2,.5);
  const gh=M.proj(35.447,33.022);M.dot(35.447,33.022,null,{s:.9,from:2});lab(K,null,'גוש חלב',gh[0]+4,3.4,gh[1]+1,2,2);
  spark(K,null,a[0],.8,a[1],3,18,.6,null,'#f0c828')});
 const G=spot(K,220,0);land(K,G,'#b49a6c','#8f8a4e',160,110,15);hills(K,G,96,15,26,15,'#948a5c');
 const R=K.rng(33);for(let r=0;r<4;r++)for(let i=0;i<9;i++){const x=-34+i*8.5+(R()-.5)*2,z=-30+r*7.5+(R()-.5)*1.4;if(r==3&&Math.abs(x)<14)continue;K.tree(G,'olive',x,z,1.35+R()*.4)}
 [[-20,6],[21,5],[-27,14],[28,15]].forEach(([x,z])=>K.tree(G,'olive',x,z,1.5));
 for(let i=0;i<8;i++)K.box(G,'#7a5a36',3.4,.02,-6+i*1.1,6,.18,.5);
 K.house(G,36,-6,9,7,6,{col:'#d8c49c'});K.rocks(G,12,-16,10,10,.7);K.grass(G,70,-34,34,6,20);K.prop(G,'jug',8,0,-2,1.3);
 const f1=man(K,G,'man',3,-1,PI,{col:'#6f5a3a',hold:'hoe'}).show(0,15.2);f1.act('dig',0,9).act('talk',9,10.6).act('dig',10.6,14.4);name(K,f1,'בעל השמן');
 const f2=walk(K,G,'man',[[0,3,-1],[15.2,3,-1],[16,5,0],[21,36,-2]],{col:'#6f5a3a'});f2.show(15.2);name(K,f2,'בעל השמן');
 const back=spot(K,0,0,body(f2));const s1=K.box(back,'#6a4a2c',0,1,-.55,.12,2.8,.12);s1.rotation.z=.7;const s2=K.box(back,'#6a4a2c',0,1,-.6,.12,2.8,.12);s2.rotation.z=-.7;K.box(back,'#55585e',.9,3.35,-.57,.8,.2,.35);K.box(back,'#7a5230',-.9,3.3,-.6,.6,.45,.4);
 const ms=walk(K,G,'messenger',[[0,-34,6],[4.4,-34,6],[8.4,-4.6,2.4,2.1],[15,-4.6,2.4],[16,-4.6,2.4,1.4],[18.4,-3,2.4,1.6]]);name(K,ms,'השליח');
 ms.act('talk',8.5,9.6).act('idle',9.6,12).act('point',12,13).act('raise',16.2,18).act('talk',18.4);
 [0,1].forEach(i=>{const D=K.donkey(G,{load:false});keys(D,[[0,-40-i*4,8+i*3],[4.4,-40-i*4,8+i*3],[8.8+i*.3,-10-i*5,5+i*2.6]])});
 const w=walk(K,G,'man',[[0,-30,-12],[21,0,-12]],{hold:'sack'});[[-14,-8],[16,-15]].forEach(([x,z],i)=>man(K,G,i?'boy':'man',x,z,.4).act('work',i));
 lab(K,G,'המתן עד שאגמור',3,7.6,-1,1.2,9,11.4);lab(K,G,'לועגים לי?',-4.6,7.4,2.4,1.3,17);
 K.birds(9,40,20);
 return c=>{const m=c.t<4.4;map.visible=m;G.visible=!m}});

/* =====================================================================================
   11 – ספל זהב מלא שמן: הבית ; שיירת השמן ואנשי לודקיה
   ===================================================================================== */
HAN.scene('g-oilhome',K=>{
 K.sky({kind:'day'});
 const A=K.group();room(K,A,{w:42,d:28,h:13,col:'#e0cca0',night:false,wins:[-12,12]});
 const host=sitter(K,A,'man',-8,-5,.5,{col:'#6f5a3a'});name(K,host,'בעל השמן',4.2);host.act('work',2,6).act('talk',9,10.5);bench(K,A,-8,-5,3);
 const ms=sitter(K,A,'messenger',6,-5,-.5);bench(K,A,6,-5,3);name(K,ms,'השליח',4.2);ms.act('raise',3.8,5.4).act('talk',9,10.5);
 /* קערת מים חמים ואחריה ספל זהב */
 const w=spot(K,-6.6,-2.6,A);K.cyl(w,'#a8663a',0,0,0,1.5,.8);K.cyl(w,K.basic('#9fd4e8'),0,.8,0,1.3,.06);K.smoke(w,0,1,0,{h:5,s:.35,col:'#f4f4f4',n:8});vis(K,w,0,3);
 const g=spot(K,-6.6,-2.6,A),gm=K.mat('#e8b838',{metalness:.6,roughness:.3});K.cyl(g,gm,0,0,0,.6,.7);K.cyl(g,gm,0,.7,0,1.7,.6);K.cyl(g,K.basic('#c8a010'),0,1.3,0,1.5,.06);vis(K,g,3);spark(K,A,-6.6,1.4,-2.6,1.4,8,3,6.5);
 lab(K,A,'ספל זהב מלא שמן',-6.6,6.6,-2.6,1.2,3.2,6.6);
 /* הסעודה */
 const meal=spot(K,0,-6,A);K.prop(meal,'table',0,0,0,1.5);[-2,-.6,.8].forEach(x=>K.ball(meal,'#c9924a',x,2.55,0,.55,.35,.45));K.prop(meal,'pot',2,2.4,0,.9);K.prop(meal,'jug',-2.6,2.4,-.6,.8);vis(K,meal,5);
 /* מדידת השמן: כדים מתמלאים בזה אחר זה */
 for(let i=0;i<14;i++){const x=-13+(i%7)*3.4+(i>6?1.4:0),z=2+Math.floor(i/7)*3,j=K.prop(A,'jug',x,0,z,1.4);vis(K,j,7+i*.22)}
 const m2=walk(K,A,'man',[[0,-18,-2],[6.6,-18,-2],[8,-12,0,.6]],{col:'#5a6a52',hold:'jug'});m2.act('pour',8,11);
 /* החצר (x=200): בהמות משא ואנשי לודקיה */
 const B=spot(K,200,0);land(K,B,'#b49a6c','#8f8a4e',150,100,16);hills(K,B,90,13,22,16,'#948a5c');
 K.house(B,-14,-14,13,9,8,{col:'#d8c49c'});K.house(B,3,-17,8,7,6,{col:'#c9b48c'});[[-30,-6],[18,-18],[28,-8],[-26,12],[26,14]].forEach(([x,z])=>K.tree(B,'olive',x,z,1.5));
 for(let i=0;i<10;i++)K.prop(B,'jug',-18+i*1.5,0,-7.6+(i%2),1.3);
 for(let i=0;i<7;i++){const D=i%3==2?K.camel(B,{}):K.donkey(B,{load:true}),z=-2+(i%2)*1.5;keys(D,[[0,-10-i*5,z],[10,-10-i*5,z],[21,36-i*5,z]]);
  if(i%3==2)[-.9,.9].forEach(x=>K.prop(D.g,'jug',x,2.2,0,1.3));walk(K,B,'man',[[0,-12.5-i*5,z-2],[10,-12.5-i*5,z-2],[21,33.5-i*5,z-2]],{hold:i%2?'staff':'jug'})}
 const host2=man(K,B,'man',-5,6,.7,{col:'#6f5a3a'});name(K,host2,'בעל השמן');host2.act('wave',12,15).act('bow',19);
 const ms2=man(K,B,'messenger',2,6,.2);name(K,ms2,'השליח');ms2.act('talk',15.4,16.6).act('point',16.6);K.anim(t=>{if(t>=16.6)ms2.g.rotation.y=-1.45});
 [0,1,2,3].forEach(i=>{const P=walk(K,B,'official',[[0,30+i*3,14],[11,30+i*3,14],[15+i*.3,5.4+i*2.4,7+(i%2)*2.4,-1.6]],{col:['#3a6a6a','#7a3a6a','#4a5a8a','#6a5a3a'][i]});P.act('cheer',15.4+i*.3,17.8).act('talk',17.8)});
 lab(K,B,'אנשי לודקיה',11,7.8,8,1.2,14.6,17);lab(K,B,'את האיש הזה שבחו',-2,8.4,6,1.3,17);
 spark(K,B,-5,3.6,6,2,12,17.4);K.birds(7,34,20);
 const u=two(A,B,11);return c=>u(c)});

/* =====================================================================================
   12 – המלך והנברשת הקטנה (משל)
   ===================================================================================== */
HAN.scene('g-king',K=>{
 K.sky({kind:'dusk'});const A=K.group();land(K,A,'#a8936a','#97845e',170,110,17);hills(K,A,95,15,24,17,'#8a805c');
 /* הבית הקטן, פתוח אל הצופה */
 K.box(A,'#8f7450',-12,0,-8,15,.15,11);K.box(A,'#cdb68a',-12,0,-13.5,15,9,.8);[-19.5,-4.5].forEach(x=>K.box(A,'#bfa57a',x,0,-10,.8,9,7));K.box(A,'#7a5a36',-12,9,-11,16.4,.5,6);
 win(K,A,-16.5,3,-13,true);
 K.prop(A,'table',-11,0,-9,1.5);K.box(A,'#f2efe6',-11,2.4,-9,6.2,.08,3.2);[-13,-11.8,-9.4].forEach((x,i)=>{K.cyl(A,'#c9a878',x,2.48,-8.6,.55,.12);K.ball(A,i?'#c9924a':'#a8663a',x,2.75,-8.6,.35,.25,.35)});K.prop(A,'jug',-8.8,2.48,-9.4,.7);
 /* הנברשת הקטנה */
 const ch=spot(K,-11,-9.4,A,2.5);K.cyl(ch,'#8a6a2a',0,0,0,.45,.15);K.cyl(ch,'#8a6a2a',0,.15,0,.08,1.2);K.box(ch,'#8a6a2a',0,1.35,0,1.8,.12,.12);[-.9,0,.9].forEach(x=>{K.cyl(ch,'#f4ead0',x,1.47,0,.1,.45);flame(K,ch,x,1.92,0,1,0)});
 mv(K,ch,[[10.4,-11,2.5,-9.4],[11.4,-14,3.4,-11],[12.2,-17.6,.1,-11.6],[14.2,-17.6,.1,-11.6],[15,-14,3.4,-9],[16,-11,2.5,-9.4]]);
 const cur=K.box(A,'#6a5a7a',-17.4,0,-10,2.8,3.4,.3);
 const big=K.ball(ch,K.basic('#ffd060',{transparent:true,opacity:.22,depthWrite:false}),0,1.8,0,1);K.anim(t=>{const k=seg(t,15.6,17);big.visible=k>0;big.scale.setScalar(.1+3.4*k*(1+.05*Math.sin(t*4)))});
 const poor=walk(K,A,'man',[[0,-14,-6,2.2],[3,-14,-6],[4,-8,-6.4,-2.4],[5.6,-8,-6.4],[6.6,-6,-4,1.4],[10,-6,-4],[10.6,-9.4,-10.4,-HALF],[11.8,-14.6,-11,-HALF],[12.8,-14,-5.6,1.4],[14.2,-14,-5.6],[15,-13.6,-6.6,PI],[16.2,-8,-6,.7]],{col:'#7a6a4a'});
 poor.act('work',0,5.6).act('raise',9,10).act('kneel',11.9,12.8).act('bow',13,14.2).act('cheer',17);name(K,poor,'האוהב');
 /* התהלוכה */
 K.box(A,'#9a2430',9,.04,-2,28,.06,4.6);K.box(A,'#e8b838',9,.03,-2,28.4,.05,5.2);
 const car=K.chariot(A,{rider:'king',face:-HALF});keys(car,[[0,60,-2],[4,60,-2],[9,22,-2,-HALF]]);
 const kg=walk(K,A,'king',[[0,21,-2],[11,21,-2],[13.6,0,-3.4,-1.8],[15.4,0,-3.4],[16.6,-6.4,-7.4,-2]]);kg.show(9.6);name(K,kg,'המלך');kg.act('talk',13.8,14.6).act('point',14.6,15.6).act('raise',17,19);
 const gm=K.mat('#e8b838',{metalness:.5,roughness:.35});
 [-6.4,2.4].forEach((z,s)=>{for(let i=0;i<6;i++){const x=1+i*4.4,P=walk(K,A,'official',[[0,x+44,z],[4.4+i*.1,x+44,z],[9.2+i*.15,x,z,s?PI:0]],{col:i%2?'#3a4a8a':'#7a3a6a'});
   const G=spot(K,.8,.4,P.g);K.cyl(G,gm,0,0,0,.1,4);K.box(G,gm,0,4,0,1.2,.14,.14);[-.55,0,.55].forEach(dx=>flame(K,G,dx,4.14,0,.7,0))}});
 [[3,5],[7,6],[11,5]].forEach(([x,z],i)=>{const P=walk(K,A,'official',[[0,x+40,z+2],[5,x+40,z+2],[9.6,x,z,-HALF]],{hold:i==1?'shofar':'trumpet',col:'#2f6a6a'});P.act('blow',9.8,13.6)});
 [4,14,24].forEach(x=>K.flag(A,x,0,-8.5,'#5a2068',9));
 lab(K,A,'המלך בא!',12,10,-2,1.4,8,10.6);lab(K,A,'האוהב מתבייש',-14,11.4,-10,1.2,10.8,13.6);lab(K,A,'את האור הזה אני אוהב',-10,11.6,-9,1.4,15.8,18);
 /* הנמשל: הנרות שלנו */
 const B=spot(K,200,0);land(K,B,'#6e6450','#625a48',80,60,18);K.house(B,0,-8,18,8,11,{col:'#c9b48c'});
 K.box(B,K.basic('#ffd890'),0,3,-3.8,8,5,.1);K.box(B,'#6b4a2b',0,2.6,-3.5,9,.4,1);hanu(K,B,0,3,-3.2,{s:1.3,sham:18.4,lit:[18.8,19.1,19.4,19.7,20,20.3,20.6,20.9]});
 [-9,9].forEach((x,i)=>{const P=man(K,B,i?'boy':'man',x*.55,2,i?-2.6:2.6);P.act(i?'point':'talk',18.6)});
 spark(K,B,0,6,-3,5,22,18.6);K.birds(6,34,22);
 const u=two(A,B,18);return c=>u(c)});

/* =====================================================================================
   13 – רץ להדליק
   ===================================================================================== */
HAN.scene('g-run',K=>{
 K.sky({kind:'night'});
 /* הרב מספר לתלמיד */
 const A=K.group();room(K,A,{w:30,d:22,h:12,col:'#d6c098',wins:[7]});shelf(K,A,-6,5,-10.4,12,7);
 K.prop(A,'table',0,0,-2,1.3);lamp(K,A,0,2.1,-2);K.prop(A,'scroll',1.4,2.1,-2,1);
 const old=sitter(K,A,'elder',-3.8,-2,HALF,{col:'#2c2c34'});old.act('talk',.4,4);name(K,old,'רבי יוסף',4.2);const st=sitter(K,A,'boy',3.8,-2,-HALF);st.act('idle',0);K.prop(A,'chair',-4,0,-2,1).rotation.y=HALF;K.prop(A,'chair',4,0,-2,1).rotation.y=-HALF;
 spark(K,A,-3,4,-2,2,8,2.4);lab(K,A,'כשהייתי צעיר...',0,8,-2,1.2,2.2);
 /* הרחוב */
 const B=spot(K,200,0);street(K,B,{col:'#857559',patch:'#766849',seed:19,skip:[-34,23]});
 K.box(B,'#d8c49c',-34,0,-15,15,11,9);K.box(B,'#8a4a2c',-34,11,-15,16,.7,10);K.box(B,K.basic('#ffdf90'),-34,0,-10.45,3.4,5,.1);[-39,-29].forEach(x=>K.box(B,K.basic('#ffdf90'),x,5,-10.45,2,3.6,.1));lab(K,B,'בית הכנסת',-34,13.8,-10,1.3);
 K.house(B,26,-12,11,8,8,{col:'#e2d2ac'});glow(K,B,28.4,5.2,-7.8,12.6,1.6);
 const me=walk(K,B,'man',[[0,-34,-9],[4.4,-34,-9],[5.2,-30,0],[10.8,22,0],[11.8,24,-6.6,0]],{col:'#2f3a5a'});name(K,me,'רבי יוסף הצעיר',4.6);me.act('raise',12.2,13.4).act('talk',13.4);me.show(4.4);
 const dust=[0,1,2,3,4].map(i=>K.ball(B,K.basic('#d8cca8',{transparent:true,opacity:.3,depthWrite:false}),0,0,0,.5));
 K.anim(t=>dust.forEach((d,i)=>{const t2=t-i*.12,v=t2>5.2&&t2<10.8;d.visible=v;if(v){d.position.set(-30+52*(t2-5.2)/5.6-1,.4+i*.1,0);d.scale.setScalar(.4+i*.18)}}));
 [[0,-36,-6,-18,4,'man'],[1,-32,-5,-6,-4,'elder'],[2,-38,-2,-24,8,'man']].forEach(([i,x0,z0,x1,z1,ty])=>{const P=walk(K,B,ty,[[0,x0,z0],[4+i*.5,x0,z0],[12+i,x1,z1,i*.8]]);P.show(4+i*.5)});
 [[-4,4,'elder'],[8,-5,'man'],[15,5,'man']].forEach(([x,z,ty],i)=>{const P=man(K,B,ty,x,z,i==1?-1.2:-2);P.act('talk',0,7.2+i*1.2).act('point',7.2+i*1.2,9.4+i*1.2).act('talk',9.4+i*1.2);K.anim(t=>{if(t>7+i*1.2)P.g.rotation.y=-HALF+HALF*2*seg(t,7+i*1.2,9+i*1.2)})});
 [-12,2,14].forEach(x=>{K.cyl(B,'#4a3320',x,0,-9,.18,5);lamp(K,B,x,5,-9)});
 lab(K,B,'רץ להדליק!',0,8.4,0,1.5,6.4,10.4);
 const wnd=spot(K,24,-3.2,B);K.box(wnd,'#6b4a2b',0,0,0,3.4,2.4,1.2);hanu(K,wnd,0,2.4,0,{s:.75,sham:13,lit:[14.2]});spark(K,B,24,3.4,-3.2,2,10,14.4);
 const u=two(A,B,4.4);return c=>u(c)});

/* =====================================================================================
   14 – החנוכייה מן המחסן
   ===================================================================================== */
HAN.scene('g-soot',K=>{
 K.sky({kind:'dusk'});
 const A=K.group();land(K,A,'#9a8a66','#7f7a50',170,110,21);hills(K,A,95,15,26,21,'#80785a');
 K.box(A,'#b5a27a',0,.04,2,90,.06,6);K.cyl(A,'#5a4430',-6.4,.1,3.4,2.4,.06);
 const wg=K.prop(A,'wagon',-8,-.5,2,1.2);wg.rotation.y=HALF;wg.rotation.z=.12;
 const h=K.horse(A,{x:-1.5,z:2,face:HALF});K.house(A,20,-9,12,9,7,{col:'#c9b48c'});glow(K,A,22.6,4.6,-4.4,0,1.3);K.smoke(A,17,8,-10,{h:12,s:.6});
 for(let i=0;i<16;i++)K.tree(A,i%3?'cypress':'olive',-40+i*5.4,-18-(i%4)*3,1.3);
 const rb=walk(K,A,'elder',[[0,-8,5,1.2],[3,-8,5],[6.4,15,-3.6,2.4]],{col:'#2c2c34'});name(K,rb,'הרבי');
 [[-12,6],[-10,-2],[-5,-1.6]].forEach(([x,z],i)=>{const P=walk(K,A,'man',[[0,x,z,i?.5:1.4],[3.4+i*.3,x,z],[7,10+i*2.4,-1+i]],{col:'#3a3a4a'});P.act('work',0,3)});
 const vg=walk(K,A,'man',[[0,18,-3],[2.8,-3,6,-1.9],[3.8,-3,6],[6.4,18,-4]],{col:'#6f5a3a',hold:'torch'});vg.act('talk',2.8,3.8);name(K,vg,'הכפרי',4.4);
 lab(K,A,'נתקעו בדרך',-8,8,2,1.3,.4,3.6);K.birds(6,34,20);
 /* מחסן העצים (x=200) */
 const B=spot(K,200,0);room(K,B,{w:34,d:24,h:12,col:'#8f7450',side:'#7a6244',floor:'#6e5638',wins:[10]});
 const logs=[];for(let r=0;r<5;r++)for(let i=0;i<11-r;i++)logs.push([-14+i*1.1+r*.55,.55+r*.95,-9.6,0,.52,3.4,.52]);
 const lg=K.cyl(B,'#8a5c34',0,0,0,1,1),lm=inst(B,lg,logs),o=new T.Object3D();logs.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(HALF,0,0);o.scale.set(a[4],a[5],a[6]);o.updateMatrix();lm.setMatrixAt(i,o.matrix)});
 K.prop(B,'sack',12,0,-8,1.8);K.prop(B,'pot',14,0,-5,1.4);const ax=K.box(B,'#6a4a2c',-14,0,-4,.2,3.4,.2);ax.rotation.z=.3;
 K.prop(B,'table',1,0,-1,1);
 const mat=new T.MeshStandardMaterial({color:new T.Color(0x1a1510).convertSRGBToLinear(),roughness:.95,metalness:.05});
 const clean=new T.Color(0xc9ced6).convertSRGBToLinear(),dirty=new T.Color(0x1a1510).convertSRGBToLinear();
 const H=hanu(K,B,1,1.6,-1,{s:1,mat,sham:18.2,lit:[19]});
 K.anim(t=>{const k=seg(t,11,17);mat.color.copy(dirty).lerp(clean,k);mat.roughness=.95-.6*k;mat.metalness=.05+.45*k;mat.emissive.setRGB(.1*k,.1*k,.11*k)});
 mv(K,H,[[0,-6,.1,-7],[8.6,-6,.1,-7],[9.4,-4,4,-5],[10.4,1,1.6,-1]]);
 const grime=[];for(let i=0;i<12;i++){const b=K.ball(B,i%2?'#4a3c2a':'#6a6258',1+(i-5.5)*.4,2.7+(i%3)*.3,-.65,.28,.16,.16);vis(K,b,10.4,11.6+i*.45)}
 const cloth=K.box(B,'#e8e0cc',0,0,0,.9,.35,.7);vis(K,cloth,11,17);K.anim(t=>{cloth.position.set(1+Math.sin(t*3.2)*2.2,3+Math.sin(t*6.4)*.2,-.3)});
 const sw=[0,1,2].map(i=>K.ball(B,K.basic('#a8d8ff'),0,0,0,.12));K.anim(t=>sw.forEach((m,i)=>{const k=(t*.9+i/3)%1;m.visible=t>13.4&&t<17.4;m.position.set(-2.5+(i-1)*.35,3.2-k,-.5)}));
 const r2=walk(K,B,'elder',[[0,12,5],[7,12,5],[8.6,-3,-1,HALF],[17.4,-3,-1],[18.4,-5,.4,1.4]],{col:'#2c2c34'});r2.act('work',10.8,17).act('raise',18.4);name(K,r2,'הרבי',4.4,1);
 const v2=walk(K,B,'man',[[0,-12,3,2.4],[7.4,-12,3],[8.4,-8,-5,2.7],[9.8,-8,-5],[11,-9,1,1.7]],{col:'#6f5a3a'});v2.act('kneel',8.4,9.8).act('talk',11,14).show(7);
 [[9,2],[11.4,-2.6]].forEach(([x,z],i)=>man(K,B,'man',x,z,-1.5,{col:'#3a3a4a'}).act(i?'talk':'point',12+i,15).act('cheer',17.6));
 lab(K,B,'חנוכייה מפוייחת',-3,8.4,-4,1.2,9,12);lab(K,B,'בשמחה ובמאמץ',1,8.6,-1,1.3,13.6,17);spark(K,B,1,3,-1,3,18,17);
 const u=two(A,B,7);return c=>u(c)});

/* =====================================================================================
   15 – החייט
   ===================================================================================== */
const coat=(K,g,x,y,z)=>{const G=spot(K,x,z,g,y);K.box(G,'#2a2620',0,.5,-.42,1.1,2,.14);[-1,1].forEach(s=>K.box(G,'#2a2620',s*.42,.55,.3,.3,1.9,.14));const tear=K.box(G,'#f2ead8',-.42,1,.39,.1,.9,.03);tear.rotation.z=.4;G.userData={tear};return G};
HAN.scene('g-tailor',K=>{
 K.sky({kind:'night'});
 const A=K.group();street(K,A,{col:'#857559',patch:'#766849',seed:22,lit:0,skip:[0]});
 K.house(A,0,-12,14,9,9,{col:'#d8c49c'});glow(K,A,3.1,5.9,-7.4,0,1.2);
 K.box(A,'#6a4426',3.6,0,-6.6,.7,7,.7);K.box(A,'#c9ced6',3.1,2.6,-6.5,.7,.12,.12);
 const rv=walk(K,A,'elder',[[0,-14,3],[2.6,2.2,-5.8,HALF],[3.4,2.2,-5.8],[4,1,-4.4,2]],{col:'#51506a'});name(K,rv,'רבי חיים עוזר');rv.act('point',3.4,5.4);
 const c1=coat(K,body(rv),0,0,0);K.anim(t=>{c1.userData.tear.visible=t>2.8;c1.userData.tear.scale.y=.9*seg(t,2.8,3.4)});
 const rag=K.box(A,'#2a2620',2.8,2.2,-6.3,.5,.8,.1);vis(K,rag,3);
 lab(K,A,'המעיל נקרע!',2,8,-5.6,1.3,3,5.4);walk(K,A,'man',[[0,22,6],[5.4,6,8]]);
 /* בית החייט (x=200) */
 const B=spot(K,200,0);room(K,B,{w:40,d:26,h:13,col:'#d6c098',wins:[-3]});
 ['#2f4a6a','#7a2a3a','#4a5a34','#8a6a2a'].forEach((c,i)=>{const r=K.cyl(B,c,-16+i*1.3,0,-11,.55,5-i*.5)});
 K.prop(B,'table',-10,0,-3,1.5);K.box(B,'#6a6e76',-11.4,2.45,-3,1.4,.1,.16,.5);K.box(B,'#6a6e76',-11.4,2.45,-3,1.4,.1,.16,-.5);K.ball(B,'#c9452f',-8.4,2.65,-3,.28);
 K.box(B,'#6a4426',4,0,-9,7,3,2.4);hanu(K,B,4,3,-9,{s:1.15,sham:11.4,lit:[12.8]});
 const wk=man(K,B,'man',-10,-5.6,0,{col:'#7a6a4a'}).show(0,8.8);wk.act('work',0,6.4).act('talk',6.4,8);name(K,wk,'החייט');
 const sb=walk(K,B,'man',[[0,-15,-8],[9.8,-15,-8],[11,2.4,-6.4,2.7],[13.8,2.4,-6.4],[15,-10,-5.6,0]],{col:'#1e2440'});sb.show(9.8);name(K,sb,'החייט');sb.act('raise',11.2,13.6).act('work',15,18.4).act('talk',18.4);
 K.box(B,'#c9a040',-15,0,-10.4,2.8,.12,.4);const fine=K.box(B,'#1e2440',-15,1.8,-10.4,2.2,3.2,.2);vis(K,fine,0,9.4);K.box(B,'#6a4426',-15,5.2,-10.4,3,.2,.2);
 spark(K,B,-15,3,-9.4,1.8,12,8.8,10.4);lab(K,B,'בגדי שבת',-14,8.4,-9,1.2,8.8,11);
 const r2=walk(K,B,'elder',[[0,16,6],[5,16,6],[6.4,-4.6,-2,-1.9],[14,-4.6,-2],[15,-3.4,0,-2.2],[17.6,-3.4,0],[18.4,-1,1,.7]],{col:'#51506a'});name(K,r2,'הרב');r2.act('point',6.5,7.6).act('talk',18.4);
 const c2=coat(K,body(r2),0,0,0);vis(K,c2,0,7.4);
 const c3=spot(K,-10,-3,B,2.5);K.box(c3,'#2a2620',0,0,0,2.4,.16,1.6);const tr=K.box(c3,'#f2ead8',.3,.17,0,.9,.03,.12,.4);K.anim(t=>{c3.visible=t>=7.4;tr.scale.x=.9*(1-seg(t,15.4,18))});
 [[9,1],[12,-2]].forEach(([x,z],i)=>{const P=walk(K,B,'man',[[0,18,4+i*3],[15+i*.4,18,4+i*3],[17+i*.4,x-4,z+2,-1.8]]);P.act('talk',17.6+i)});
 lab(K,B,'קודם מדליקים',-4,9.6,-5,1.3,7,10);lab(K,B,'מלאכה אחרי ההדלקה',-9,7.4,-3,1.1,15,18);lab(K,B,'מכאן יצאו גדולי תורה',0,9.8,-3,1.3,18.4);
 spark(K,B,4,5,-9,2.6,14,13);
 const u=two(A,B,5);return c=>u(c)});

/* =====================================================================================
   16 – שולחן לכבוד חנוכה
   ===================================================================================== */
HAN.scene('g-table',K=>{
 K.sky({kind:'room'});const A=K.group();room(K,A,{w:44,d:28,h:14,col:'#e2d4b4',side:'#cdbc98',wins:[-8]});
 const sv=K.mat('#dfe4ea',{metalness:.55,roughness:.28});
 /* מדף כלי הכסף */
 K.box(A,'#6a4426',8,4,-13,13,.3,1.8);
 const shelfH=hanu(K,A,5,4.3,-13,{s:.85,mat:sv});vis(K,shelfH,0,16);
 [9,10.4].forEach(x=>{K.cyl(A,sv,x,4.3,-13,.45,.15);K.cyl(A,sv,x,4.4,-13,.12,1.7);K.cyl(A,sv,x,6.1,-13,.28,.2);flame(K,A,x,6.3,-13,.8,0)});
 K.cyl(A,sv,11.8,4.3,-13,.35,.12);K.cyl(A,sv,11.8,4.4,-13,.1,.5);K.cyl(A,sv,11.8,4.9,-13,.42,.7);K.box(A,sv,13.4,4.3,-13,.9,.9,.8);K.cone(A,sv,13.4,5.2,-13,.55,.8,4);
 spark(K,A,9,5,-12.4,4,12,1,5.6,'#e8f4ff');lab(K,A,'כלי מצוה נאים',9,9,-12,1.2,2,5.8);
 /* שולחן פשוט וכיסא */
 K.prop(A,'table',13,0,-5,1);K.prop(A,'chair',13,0,-7.4,1);K.prop(A,'jug',13.6,1.65,-5,.7);K.prop(A,'pot',12,1.65,-5,.6);lab(K,A,'בית פשוט',14,6,-5,1.1,.5,4);
 /* השולחן המגולף: נכנס בידי שני אנשים */
 const tb=spot(K,0,0,A),wd=K.mat('#7a3e1c',{roughness:.45}),gd=K.mat('#e8b838',{metalness:.5,roughness:.35});
 K.box(tb,wd,0,2.6,0,6.4,.35,3.2);K.box(tb,gd,0,2.5,0,6.1,.12,2.9);[[-2.8,-1.2],[2.8,-1.2],[-2.8,1.2],[2.8,1.2]].forEach(([x,z])=>{K.cyl(tb,wd,x,0,z,.22,2.6);[0.5,1.4,2.1].forEach(y=>K.ball(tb,wd,x,y,z,.36,.26,.36))});for(let i=-4;i<=4;i++)K.ball(tb,gd,i*.65,2.34,1.55,.18);
 mv(K,tb,[[0,-14,.5,16],[5.6,-14,.5,16],[9.2,-9,.5,0],[9.8,-9,0,0],[14.8,-9,0,0],[16,-8,0,-8]],true);vis(K,tb,5.6);
 const rich=walk(K,A,'official',[[0,-18.4,16],[5.6,-18.4,16],[9.2,-13.4,0,HALF],[10,-13.4,0],[11,-13.4,1.6,1.7],[14.2,-13.4,1.6],[14.8,-13.4,0,HALF],[16,-12.4,-8],[17.2,-15,-5,1.2]],{col:'#7a3a4a'});rich.act('carry',0,9.4).act('talk',9.6,11).act('carry',14.8,16).act('cheer',17.4,19);name(K,rich,'החסיד העשיר');rich.show(5.6);
 const hlp=walk(K,A,'man',[[0,-9.6,16],[5.6,-9.6,16],[9.2,-4.6,0,-HALF],[10,-4.6,0],[11,-3.8,-2.6,-1.6],[14.2,-3.8,-2.6],[14.8,-4.6,0,-HALF],[16,-3.6,-8],[17.4,-1.4,-9.6,-1.2]]);hlp.act('carry',0,9.4).act('carry',14.8,16).show(5.6);
 const rb=walk(K,A,'elder',[[0,6,-6,-.6],[7,6,-6],[8.6,0,-2,-1.5],[14.8,0,-2],[16.4,0,-5,-1.9]],{col:'#2c2c34'});name(K,rb,'הרב');rb.act('wave',9.8,11.8).act('talk',14,14.8).act('raise',17.4,19).act('talk',19);
 const son=walk(K,A,'man',[[0,15,3,-1.6],[11,15,3],[12.4,3.4,1.4,-2.2]],{col:'#34405a'});name(K,son,'רבי אליהו');son.act('talk',12.4,13.6).act('point',13.6,15.4).act('cheer',16);
 const H=hanu(K,A,-8,2.95,-8,{s:1.05,mat:sv,sham:17,lit:[17.8,18.4]});vis(K,H,16);
 lab(K,A,'להעמיד עליו את החנוכייה',1,8,0,1.2,13.2,15.8);lab(K,A,'רק בחנוכה',-8,8.6,-8,1.5,18.8);
 spark(K,A,-8,4,-8,3,16,17.8)});

/* =====================================================================================
   17 – הנרות הגדולים (חצי האי קרים)
   ===================================================================================== */
HAN.scene('g-candles',K=>{
 K.sky({kind:'dusk'});const A=K.group();land(K,A,'#b5a077','#a38f68',200,90,25);
 K.water(A,0,-70,200,46,.06);const sh=K.ship(A,{x:-34,z:-62,face:HALF});sh.path([[34,-62]],{speed:2.4});
[[-80,-30,28,20],[80,-34,32,26],[-84,16,26,16],[86,20,24,18]].forEach(a=>K.mountain(A,a[0],a[1],a[2],a[3],'#8f865c'));
 [-30,-19,19,30].forEach((x,i)=>house(K,A,x,-18+(i%2)*2,9,7,6+i%3,['#e2d2ac','#c9b48c'][i%2],14.6+i*.6));
 [-8,2,12].forEach((x,i)=>K.house(A,x,-32,9,6,6+i,{col:'#d8c49c'}));
 const stall=(x,z,c)=>{K.box(A,'#7a5230',x,0,z,8,1.8,2.4);K.box(A,c,x,6,z-.6,9,.3,4);[-4,4].forEach(d=>K.box(A,'#6a4426',x+d,0,z-1.8,.28,6,.28))};
 stall(-4,-5,'#8a2432');stall(12,-7,'#2f5a6a');stall(-17,-7,'#4a5a34');
 const wax=K.mat('#f4e4b0'),rows=(x,z,r,h,n,from,to)=>{const G=spot(K,x,z,A,1.8),L=[];for(let i=0;i<n;i++)L.push([-3+i*(6/(n-1)),h/2,0]);inst(G,K.cyl(G,wax,0,0,0,r,h),L);vis(K,G,from,to)};
 rows(-4,-5.4,.09,1.1,12,0,10.6);rows(-4,-5.4,.22,1.7,9,10.6);rows(12,-7.4,.09,1.1,12,0,11.4);rows(12,-7.4,.22,1.7,9,11.4);rows(-17,-7.4,.09,1.1,12,0,12);rows(-17,-7.4,.22,1.7,9,12);
 /* הדגמה: הנר הדק נגמר, העבה ממשיך */
 const demo=(x,r,end,h0)=>{const c=K.cyl(A,wax,x,1.8,-3.9,r,h0),f=spot(K,x,-3.9,A);flame(K,f,0,0,0,1.5,0,end);K.anim(t=>{const k=1-.88*seg(t,.5,end);c.scale.y=h0*k;c.position.y=1.8+h0*k/2;f.position.y=1.8+h0*k})};
 demo(-1.2,.09,7,1.5);
 const thick=K.group(A);vis(K,thick,10.6);const c2=K.cyl(thick,wax,.2,1.8,-3.9,.24,2);flame(K,thick,.2,3.8,-3.9,1.7,10.8);
 lab(K,A,'כבה לפני חצי שעה',-1.2,7.8,-3.9,1.2,7,10);lab(K,A,'נר כפול',-1,7.8,-3.9,1.3,10.8,13.6);
 const sel=man(K,A,'man',-5,-7.4,0,{col:'#7a6a4a'});sel.act('talk',0,6.8).act('bow',9,10.4).act('work',10.4,11.6).act('wave',12);
 man(K,A,'man',12,-9.4,0,{col:'#5a6a52'}).act('work',11,12);man(K,A,'man',-17,-9.4,0,{col:'#6a5a7a'}).act('work',11.4,12.4);
 const rv=walk(K,A,'elder',[[0,-22,5],[5,-6.4,-1.4,2.6],[12.6,-6.4,-1.4],[14,-10,2,.8]],{col:'#2c2c34',hold:'staff'});name(K,rv,'הרב מדיני');rv.act('point',7.2,9).act('talk',9,12.4).act('talk',18);
 for(let i=0;i<10;i++){const x=-20+i*4.4,z=8+(i%3)*2.4,tx=[-6,12,-18,0,13,-4,10,-15,3,15][i],P=walk(K,A,i%4==1?'boy':i%2?'elder':'man',[[0,x,z],[2,x+(i%2?4:-4),z],[11+(i%5)*.4,x+(i%2?4:-4),z],[13.6+(i%5)*.4,tx,-2.4+(i%3)*.9,PI],[15.6+(i%4)*.3,tx,-2.4+(i%3)*.9],[19+(i%3),x,z+3]]);P.act('talk',2+i*.2,11).act('cheer',14+(i%5)*.3,15.6+(i%4)*.3)}
 K.sheep(A,26,4,1.2);K.sheep(A,29,7,1);K.birds(9,40,18);
 lab(K,A,'חצי האי קרים',0,14,-24,2,.4,4.4);spark(K,A,-4,4,-5,4,14,14);
 lab(K,A,'וכך נהגו מאז',0,11,-8,1.5,17.6)});

/* =====================================================================================
   18 – שאלות של ילד
   ===================================================================================== */
HAN.scene('g-question',K=>{
 K.sky({kind:'room'});const A=K.group();room(K,A,{w:40,d:26,h:15,col:'#dfcca4',wins:[-11]});
 K.box(A,'#6a4426',-11,0,-11,7,3,2.4);hanu(K,A,-11,3,-11,{s:1.15,sham:0,lit:[0,0,0]});
 shelf(K,A,12,5,-12.4,11,17);
 K.prop(A,'table',0,0,-2,1.4);lamp(K,A,-2.2,2.25,-2.6);
 /* סביבון (בלי כתב) */
 const sv=spot(K,.4,-1.4,A,2.25),tilt=spot(K,0,0,sv),spin=spot(K,0,0,tilt);const tip=K.cone(spin,'#2f5ab0',0,0,0,.55,.6,4);tip.rotation.set(PI,PI/4,0);K.box(spin,'#3a6ac8',0,.6,0,.8,.8,.8);K.cyl(spin,'#e8b838',0,1.4,0,.1,.7);
 K.anim(t=>{const k=seg(t,6.4,9.4);spin.rotation.y=t<6.4?t*9:57.6+9*3*(k-k*k/2);tilt.rotation.z=1.0*seg(t,8.8,9.6)+(t<8.8?Math.sin(t*5)*.07:0)});
 const dad=sitter(K,A,'man',-4,-1.6,HALF,{col:'#4d6a8a',y:.8}).act('talk',2.8,4.4).act('bow',14.2,16.4);name(K,dad,'אבא',4.4);bench(K,A,-4,-1.6,1.8);
 const kid=walk(K,A,'boy',[[0,4.6,-1.6,-HALF],[16.4,4.6,-1.6],[17.4,-1.8,.6,-2]]);kid.act('talk',.2,2.8).act('raise',4.6,6.2).act('point',6.4,9.4).act('talk',9.4,14).act('talk',16,16.4).act('read',17.6);name(K,kid,'הבן',4.8,1.5);
 lab(K,A,'המכבים שמרו מצוות?',2,8.2,-2,1.3,.4,2.8);lab(K,A,'כן',-4,6.4,-1.6,1.3,2.8,4.6);lab(K,A,'אז למה אנחנו חוגגים?',3,8.2,-2,1.3,4.6,7);
 lab(K,A,'נס גדול היה פה',.4,6,-1.4,1.4,8.2,11.2);
 /* מה שהסביבון מזכיר: פך, בית המקדש, תפילה */
 const M=spot(K,7,-7,A,7.4);const cl=K.ball(M,K.basic('#fff2c8',{transparent:true,opacity:.35,depthWrite:false}),0,1.6,-.6,5.6,3.6,1);
 const jar=spot(K,-3.4,0,M);K.prop(jar,'jug',0,0,0,2);K.ball(jar,'#7a1f14',0,2.9,0,.3,.2,.3);vis(K,jar,10.2);
 const tm=spot(K,.8,0,M);K.box(tm,'#b9a882',0,0,0,4,.6,2);K.box(tm,'#efe9da',-.4,.6,0,1.8,2,1.4);K.box(tm,'#efe9da',.7,.6,0,.8,2.6,2);K.box(tm,'#d9a62e',-.4,2.6,0,1.9,.2,1.5);K.box(tm,'#d9a62e',.7,3.2,0,.9,.2,2.1);vis(K,tm,11.2);
 const pr=spot(K,4,0,M);pr.scale.setScalar(.8);man(K,pr,'kohen',0,0,.1).act('raise',12.2);vis(K,pr,12.2);
 K.anim(t=>{M.visible=t>=10&&t<15.4;M.position.y=7.4+Math.sin(t*1.5)*.2});
 lab(K,A,'פך השמן',3.4,6.6,-6,1,10.4,15.4);lab(K,A,'חנוכת המקדש',8,12.6,-7,1,11.4,15.4);lab(K,A,'ותפילה',11.4,6.6,-6,1,12.4,15.4);
 /* לומדים יחד */
 const bk=spot(K,-1,-1.4,A,2.3);K.box(bk,'#6a2f2a',0,0,0,2.4,.14,1.6);K.box(bk,'#f4ead0',-.56,.14,0,1.1,.08,1.45);K.box(bk,'#f4ead0',.56,.14,0,1.1,.08,1.45);vis(K,bk,17);
 lab(K,A,'בוא נתחיל',-1,8.4,-1,1.4,17.4);spark(K,A,-1,2.8,-1.4,2.4,16,17.6)});

/* =====================================================================================
   הסיור
   ===================================================================================== */
const cardStory='סיפור מהחוברת; המראה משוער';
HAN.tour({id:'chan-g-sippurim',name:'סיפורי חנוכה',src:'פינת סיפור לילדים, לפי החוברת "ימי החנוכה בהלכה ובאגדה" (טיוטה)',steps:[
 {n:'1',title:'השברים היקרים',tag:'🍶 שברים יקרים',era:'T6',scene:'g-palace',dur:22,
  text:'רבי ליפא בא מירושלים לאסוף צדקה, והתארח בביתו המפואר של יהודי עשיר באיטליה. על המזנון ראה חנוכיית זהב גדולה, ולידה שברי בקבוק. העשיר אמר שהשברים יקרים לו מכל אוצרותיו, וסיפר את סיפורו. פעם למד בישיבה, ואחר כך נסע לעזור לסבו בחנות, הצליח במסחר, ולאט לאט התרחק מהתפילה ומהמצוות.',
  src:'החוברת, עמ׳ 53–54',codes:['ב53','ב54'],card:[cardStory,'המעשה מובא בחוברת בשם ר. טובין'],
  cam:[{t:0,pos:[-4,12,24],tgt:[-3,4,-5],to:{pos:[2,11,20],tgt:[0,4,-8]}},{t:6,pos:[4,10,2],tgt:[2,5,-13],to:{pos:[5,8,-2],tgt:[3,5,-13.4]}},{t:10.4,pos:[2,9,8],tgt:[3,4,-8],to:{pos:[4,8,5],tgt:[4,4,-8]}},{t:14,pos:[194,10,16],tgt:[188,3,-4]},{t:17,pos:[210,11,20],tgt:[209,4,-4],to:{pos:[203,15,28],tgt:[203,4,-7]}}]},
 {n:'2',title:'בקבוק השמן',tag:'🕯️ נר ועוד נר',era:'T6',scene:'g-bottle',dur:22,
  text:'יום אחד פגש ברחוב ילד בוכה: אביו העני חסך זמן רב לבקבוק שמן זית להדלקה, והבקבוק נשבר כשהילד התעכב לשחק. העשיר קנה לו בקבוק גדול בהרבה, ובדרך הביתה שאל את עצמו: ומה אומר אני לאבי שבשמים על הנשמה שנתן בידי? הוא חזר ואסף את השברים, ובאותו לילה הדליק נר חנוכה אחרי שנים רבות. בכל לילה הוסיף נר, נזכר בבית הוריו, וכך התחיל לשוב.',
  src:'החוברת, עמ׳ 54–55',codes:['ב54','ב55'],card:[cardStory,'בחנוכה מוסיפים נר בכל לילה'],
  cam:[{t:0,pos:[-12,10,22],tgt:[-9,2,2],to:{pos:[-7,8,18],tgt:[-6,2,3]}},{t:6,pos:[-3,8,19],tgt:[-3,2,3]},{t:8.6,pos:[10,9,15],tgt:[16,3,-5],to:{pos:[13,8,12],tgt:[17,3,-5]}},{t:12,pos:[8,9,24],tgt:[4,4,3],to:{pos:[2,8,21],tgt:[2,5,4]}},{t:15,pos:[203,10,13],tgt:[202,3,-6]},{t:17.4,pos:[199,8,5],tgt:[199,5,-9],to:{pos:[198,8,2],tgt:[198,5.5,-9]}}]},
 {n:'3',title:'הרב בא בלילה',tag:'🌙 ביקור בלילה',era:'T6',scene:'g-visit',dur:18,
  text:'הרב יהודה צדקה, ראש ישיבת פורת יוסף, שמע ששמוליק הקטן לומד בכיתה א׳ בבית ספר שאינו שומר תורה. בערב הוא בא לבית הילד, ישב עם אביו שעות, הסביר, התחנן ובכה. אחרי חצות הלילה הסכים האב.',
  src:'החוברת, עמ׳ 61–62',codes:['ב61','ב62'],card:[cardStory,'הרב יהודה צדקה: ראש ישיבת פורת יוסף'],
  cam:[{t:0,pos:[-13,9,23],tgt:[-8,2,2]},{t:4.6,pos:[1,11,17],tgt:[-2,3,-9],to:{pos:[0,8,8],tgt:[-1,3,-12]}},{t:7.6,pos:[200,11,19],tgt:[201,4,-5],to:{pos:[200,8,11],tgt:[200,4,-4]}},{t:11.4,pos:[197,7,9],tgt:[199,3,-3],to:{pos:[200,10,15],tgt:[201,5,-7]}},{t:15,pos:[201,8,13],tgt:[200,3,-2],to:{pos:[200,9,16],tgt:[201,3,-2]}}]},
 {n:'4',title:'שמוליק בתלמוד תורה',tag:'📖 תלמיד חדש',era:'T6',scene:'g-class',dur:22,
  text:'אבל מנהל התלמוד תורה לא רצה לקבל תלמיד באמצע השנה, וגם מכתב מהרב לא עזר. בבוקר אחד לקח הרב בעצמו את שמוליק בן השש, נכנס לכיתה א׳, והציג אותו כבנו. הוא הושיב אותו קרוב למלמד, נשק לו וביקש לשים אליו לב. שמוליק גדל, נכנס לישיבה ונעשה תלמיד חכם.',
  src:'החוברת, עמ׳ 62',codes:['ב62'],card:[cardStory,'שמוליק בן שש'],
  cam:[{t:0,pos:[-2,10,16],tgt:[0,4,-10],to:{pos:[-3,8,6],tgt:[0,3,-10]}},{t:6.2,pos:[-24,9,17],tgt:[-18,3,-2],to:{pos:[-6,8,9],tgt:[-3,3,-9]}},{t:10.8,pos:[200,13,22],tgt:[200,3,-4],to:{pos:[201,10,12],tgt:[201,3,-6]}},{t:14.2,pos:[203,8,6],tgt:[202,3,-7]},{t:17.4,pos:[201,8,6],tgt:[203,4,-7],to:{pos:[200,12,17],tgt:[201,3,-4]}}]},
 {n:'5',title:'נר שמאיר לדורות',tag:'✨ אור לדורות',era:'T6',scene:'g-light',dur:22,
  text:'בימי חנוכה, בישיבת פורת יוסף, שמע המקובל רבי חיים שאול דוויק את ראש הישיבה, רבי עזרא עטייה, מתחנן לתלמיד אחד שיעזוב את ההבלים, ואומר לו שעוד יוכל להיות רב מכובד. ראש הישיבה הסביר לו: אם התלמיד יעזוב, הוא וצאצאיו עלולים ללכת לאיבוד. ואם יישאר, אורו יאיר לדורות. כל יהודי הוא עולם מלא.',
  src:'החוברת, עמ׳ 61',codes:['ב61'],card:[cardStory,'ראש הישיבה: רבי עזרא עטייה'],
  cam:[{t:0,pos:[-10,12,24],tgt:[0,3,-3],to:{pos:[0,9,19],tgt:[3,3,0]}},{t:6,pos:[7,8,15],tgt:[3,3,2],to:{pos:[1,8,17],tgt:[3,3,2]}},{t:11.4,pos:[8,10,18],tgt:[9,6,-4],to:{pos:[8,11,17],tgt:[8,8,-6]}},{t:18,pos:[6,10,19],tgt:[7,7,-6],to:{pos:[0,13,28],tgt:[2,6,-5]}}]},
 {n:'6',title:'בתוך החושך',tag:'🌑 בחושך',era:'T6',scene:'g-dark',dur:18,
  text:'ילד כבן עשר בילה עם אביו בגן שעשועים בחופשת חנוכה. בסוף נכנסו לרכבת שעברה במערה חשוכה ומפחידה, ובחושך נראו לילד מסביב דברים גדולים. ופתאום נפלה לו הכיפה.',
  src:'החוברת, עמ׳ 72',codes:['ב72'],card:[cardStory,'המספר היה אז כבן עשר'],
  cam:[{t:0,pos:[-2,14,32],tgt:[-3,6,-10],to:{pos:[2,8,18],tgt:[3,3,-4]}},{t:4.8,pos:[180,8,20],tgt:[180,4,-2],to:{pos:[188,7,18],tgt:[189,4,-3]}},{t:8.4,pos:[188,5,16],tgt:[190,6,-6],to:{pos:[201,5,16],tgt:[201,6,-7]}},{t:12.6,pos:[203,8,17],tgt:[200,3,3],to:{pos:[200,7,20],tgt:[200,3,2]}}]},
 {n:'7',title:'כשהדליקו את האור',tag:'💡 באור',era:'T6',scene:'g-bright',dur:22,
  text:'העובד הדליק אור, והם חזרו לחפש את הכיפה. באור ראה הילד שהדברים הגדולים הם רק קרשים וסמרטוטים עלובים, והכיפה נמצאה. אחרי שנים, מול נרות חנוכה, נזכר בזה: תרבות יון נוצצת רק בחושך. ואת האור אפשר להדליק כבר כאן, בשיעור תורה, בתפילה ובמצוה.',
  src:'החוברת, עמ׳ 72–73',codes:['ב72','ב73'],card:[cardStory,'הלקח הוא של מספר המעשה'],
  cam:[{t:0,pos:[8,9,26],tgt:[6,4,-4]},{t:3.2,pos:[-2,12,30],tgt:[0,5,-8],to:{pos:[-12,8,18],tgt:[-8,5,-10]}},{t:6.8,pos:[3,7,19],tgt:[-1,2,6],to:{pos:[1,6,18],tgt:[-1,2,7]}},{t:11.8,pos:[203,9,9],tgt:[201,4,-7],to:{pos:[200,8,6],tgt:[200,5,-9]}},{t:16.2,pos:[196,14,24],tgt:[197,3,-3],to:{pos:[200,17,31],tgt:[200,3,-2]}}]},
 {n:'8',title:'הנס שלא ראינו',tag:'🕳️ צעד לפני',era:'T6',scene:'g-pit',dur:22,
  text:'איש שאינו רואה היה הולך כל בוקר בשעה שמונה לחנותו. ילדים משועממים בחופש חפרו בור בדרכו, אבל צעד אחד לפניו הוא עצר וחזר. הילדים חשבו שגילו לו משמים, כיסו את הבור וביקשו ממנו מחילה, והתברר שרק נזכר ששכח את ארנקו, ולא ידע כלל על הבור. כך לפעמים הקדוש ברוך הוא מציל את ישראל, ואנחנו אפילו לא יודעים.',
  src:'החוברת, עמ׳ 73–74',codes:['ב73','ב74'],card:['משל מהחוברת','בהלל משבחים: כל גויים'],
  cam:[{t:0,pos:[6,12,24],tgt:[2,1,0],to:{pos:[0,13,28],tgt:[-5,2,0]}},{t:5,pos:[-4,10,21],tgt:[-4,2,-1],to:{pos:[6,8,18],tgt:[3,2,0]}},{t:11,pos:[-6,13,29],tgt:[-4,2,0]},{t:13.6,pos:[11,10,18],tgt:[5,1,0]},{t:17.4,pos:[5,8,23],tgt:[2,3,3],to:{pos:[6,15,35],tgt:[1,4,0]}}]},
 {n:'9',title:'האצבע שהראתה את הדרך',tag:'👉 מעשה קטן',era:'T6',scene:'g-finger',dur:21,
  text:'שתי נשים צדקניות, שהיו ממונות על קופת צדקה ליתומים, הסכימו שהראשונה שתעזוב את העולם תבוא לחברתה בחלום ותספר. היא באה וסיפרה שקיבלה שכר עצום על כך שהצביעה על בית שעוד לא אספו בו. גם מי שרק מראה לחברו כתובת מקבל שכר, ושום מעשה טוב אינו הולך לאיבוד.',
  src:'החוברת, עמ׳ 74–75',codes:['ב74','ב75'],card:['מעשה מהחוברת','הקדוש ברוך הוא אינו מקפח שכר'],
  cam:[{t:0,pos:[-14,13,26],tgt:[-9,2,-4],to:{pos:[-8,9,17],tgt:[-6,3,-3]}},{t:6.8,pos:[0,8,32],tgt:[0,13,-14],to:{pos:[0,9,28],tgt:[0,14,-14]}},{t:9.8,pos:[0,12,25],tgt:[6,6,-8],to:{pos:[2,10,21],tgt:[8,5,-9]}},{t:13.8,pos:[10,9,25],tgt:[8,3,2],to:{pos:[6,8,19],tgt:[8,3,0]}},{t:18.4,pos:[2,9,22],tgt:[7,4,0],to:{pos:[0,16,34],tgt:[3,4,-4]}}]},
 {n:'10',title:'העודר בין הזיתים',tag:'🫒 שמן מאשר',era:'T6',scene:'g-olives',dur:21,
  text:'בנחלת אשר היה השמן נמשך כמעיין. אנשי לודקיה היו צריכים שמן ושלחו שליח לקנות, ובגוש חלב הפנו אותו אל איש שעדר בין עצי הזית. האיש ביקש שימתין עד שיגמור, ואחר כך הפשיל את כליו לאחוריו והלך לביתו. השליח חשד שלועגים לו.',
  src:'החוברת, עמ׳ 76 (מנחות פה ע"ב)',codes:['ב76'],card:['מקום הנחלה והעיר במפה: משוער','בחוברת: שלח עם מאה ריבוא','החוברת לא קושרת את המעשה לימי החשמונאים'],
  cam:[{t:0,pos:[2,60,16],tgt:[2,0,-22],to:{pos:[6,32,-6],tgt:[4,0,-32]},dive:[35.447,33.023]},{t:4.4,pos:[202,13,26],tgt:[210,2,-4],to:{pos:[214,10,20],tgt:[220,2,-1]}},{t:9,pos:[220,8,15],tgt:[220,2,0],to:{pos:[219,7,13],tgt:[219,2,0]}},{t:15,pos:[222,10,20],tgt:[224,2,0],to:{pos:[218,9,18],tgt:[221,3,0]}}]},
 {n:'11',title:'ספל זהב מלא שמן',tag:'🏺 שפע שמן',era:'T6',scene:'g-oilhome',dur:21,
  text:'בביתו הביאו לאיש מים חמים לרחיצה, ואחר כך ספל זהב מלא שמן לטבול בו ידיים ורגליים. אחרי הסעודה מדד לשליח את השמן, והציע לו עוד הרבה בהקפה, עד ששכרו את כל בהמות המשא. כשבאו אנשי לודקיה לשבח את השליח, אמר להם: את האיש הזה שבחו, ואני עוד חייב לו כסף.',
  src:'החוברת, עמ׳ 76 (מנחות פה ע"ב)',codes:['ב76'],card:['לקיום הברכה: וטובל בשמן רגלו','בחוברת: עוד שמונה עשר ריבוא בהקפה'],
  cam:[{t:0,pos:[-4,10,13],tgt:[-5,2,-4],to:{pos:[-6,8,8],tgt:[-6,2,-3]}},{t:5.4,pos:[0,12,21],tgt:[-1,2,-2],to:{pos:[0,13,23],tgt:[-1,1,1]}},{t:11,pos:[196,15,30],tgt:[190,2,-3],to:{pos:[206,13,28],tgt:[203,2,0]}},{t:15,pos:[203,9,25],tgt:[202,3,6]},{t:17.6,pos:[200,8,21],tgt:[198,3,6],to:{pos:[199,10,25],tgt:[199,3,5]}}]},
 {n:'12',title:'המלך והנברשת הקטנה',tag:'👑 משל המלך',era:'T6',scene:'g-king',dur:22,
  text:'מלך ביקש מאוהבו העני שיכין לו סעודה, והאיש טרח במאכלים, במפה, בכלים ובנברשת קטנה. המלך בא בכרכרות זהב, עם תזמורת ושתי שורות חיילים ובידיהם מנורות זהב, והאיש התבייש והסתיר את הנברשת שלו. אבל המלך העדיף את האור של אוהבו על כל מנורות הזהב. כך אהובים לפני הקדוש ברוך הוא נרות החנוכה שלנו, אף שכל האור שלו.',
  src:'החוברת, עמ׳ 47',codes:['ב47'],card:['משל','נרות חנוכה זכר למנורת המקדש'],
  cam:[{t:0,pos:[-9,9,10],tgt:[-11,3,-9],to:{pos:[-11,7,6],tgt:[-11,3,-9]}},{t:5.4,pos:[0,14,30],tgt:[9,3,-3],to:{pos:[-4,12,27],tgt:[4,3,-3]}},{t:10.4,pos:[-9,9,11],tgt:[-12,2,-9]},{t:13,pos:[2,11,17],tgt:[-6,3,-6],to:{pos:[-6,8,9],tgt:[-10,3,-8]}},{t:18,pos:[203,9,19],tgt:[200,5,-4],to:{pos:[200,7,12],tgt:[200,5,-4]}}]},
 {n:'13',title:'רץ להדליק',tag:'🏃 למצוה',era:'T6',scene:'g-run',dur:18,
  text:'רבי יוסף מספינקא סיפר לתלמידו על ימי צעירותו. בלילה הראשון של חנוכה, אחרי תפילת ערבית, הוא רץ ברחוב כדי להדליק את הנר. הוא רץ אף על פי שלא היה זה לפי כבודו.',
  src:'החוברת, עמ׳ 48',codes:['ב48'],card:[cardStory,'בליל ראשון מדליקים נר אחד, ועוד שמש'],
  cam:[{t:0,pos:[3,9,15],tgt:[0,3,-3],to:{pos:[-3,7,9],tgt:[-1,3,-2]}},{t:4.4,pos:[176,11,18],tgt:[168,3,-6]},{t:6,pos:[180,9,20],tgt:[182,2,0],to:{pos:[214,9,20],tgt:[216,2,0]}},{t:10.8,pos:[218,10,17],tgt:[224,3,-5]},{t:13,pos:[222,7,8],tgt:[224,3.4,-4],to:{pos:[223,6,4],tgt:[224,3.6,-3.2]}}]},
 {n:'14',title:'החנוכייה מן המחסן',tag:'🧽 מנקה בשמחה',era:'T6',scene:'g-soot',dur:21,
  text:'רבי זאב וולף מז׳יטומיר נתקע בדרך עם חסידיו, ואיש כפרי אירח אותם. במחסן העצים נמצאה חנוכייה ישנה, מפוייחת, דביקה ומאובקת. הרבי ניקה אותה בעצמו, בשמחה ובמאמץ, עד שהזיע.',
  src:'החוברת, עמ׳ 48',codes:['ב48'],card:[cardStory,'הרבי ניקה בעצמו'],
  cam:[{t:0,pos:[-12,10,24],tgt:[-4,2,2],to:{pos:[-3,10,23],tgt:[4,2,0]}},{t:4,pos:[6,10,22],tgt:[13,3,-4]},{t:7,pos:[196,10,15],tgt:[196,3,-5]},{t:10.6,pos:[204,8,10],tgt:[200,2.6,-1],to:{pos:[199,6.4,8],tgt:[199.6,2.6,-1]}},{t:17.4,pos:[200,7,9],tgt:[201,2.6,-1.5],to:{pos:[202,10,16],tgt:[202,3,-2]}}]},
 {n:'15',title:'החייט',tag:'🧵 קודם הנרות',era:'T6',scene:'g-tailor',dur:22,
  text:'בקראקוב, בשעת ההדלקה, נקרע מעילו של רבי חיים עוזר על מסמר. החייט ביקש להדליק קודם, כי אין עושים מלאכה לפני ההדלקה. הוא לבש בגדי שבת ובירך בהתלהבות. אמר הרב: אם כך הם החייטים, אין פלא שיצאו מן העיר גדולי תורה.',
  src:'החוברת, עמ׳ 48',codes:['ב48'],card:[cardStory,'המקום: קראקוב','אין עושים מלאכה לפני ההדלקה'],
  cam:[{t:0,pos:[-6,10,16],tgt:[-3,3,-3],to:{pos:[4,7,6],tgt:[2,3,-6]}},{t:5,pos:[197,11,16],tgt:[195,3,-4]},{t:8.6,pos:[192,8,9],tgt:[188,3,-8]},{t:10.8,pos:[205,9,7],tgt:[203,4,-8],to:{pos:[204,8,3],tgt:[203,4,-9]}},{t:14.6,pos:[193,8,9],tgt:[191,2.6,-3],to:{pos:[199,11,18],tgt:[197,3,-3]}}]},
 {n:'16',title:'שולחן לכבוד חנוכה',tag:'🕎 הידור מצוה',era:'T6',scene:'g-table',dur:22,
  text:'רבי יצחק אייזיק מזידיטשוב חי בפשטות, אבל כלי המצוה שלו היו נאים, ובהם חנוכיית כסף. חסיד עשיר זכה בגורל בשולחן מגולף והביא לו אותו, והרב לא רצה לקבלו. בנו, רבי אליהו, הסביר שהשולחן נועד להעמיד עליו את החנוכייה, כדי להתנאות במצוה. אז הסכים הרב, בתנאי שיביאו את השולחן לביתו רק בחנוכה.',
  src:'החוברת, עמ׳ 48–49',codes:['ב48','ב49'],card:[cardStory,'הידור מצוה: מתנאים במצוות'],
  cam:[{t:0,pos:[8,10,6],tgt:[9,5,-12],to:{pos:[10,8,0],tgt:[9,5,-13]}},{t:5.8,pos:[-4,12,24],tgt:[-10,2,0],to:{pos:[-6,10,19],tgt:[-7,3,0]}},{t:11,pos:[3,9,17],tgt:[-1,3,-1],to:{pos:[1,8,14],tgt:[-1,3,-1]}},{t:15.8,pos:[-3,9,8],tgt:[-7,3,-7],to:{pos:[-7,8,3],tgt:[-8,3.6,-8]}},{t:19.4,pos:[-2,11,14],tgt:[-5,3,-5]}]},
 {n:'17',title:'הנרות הגדולים',tag:'🕯️ חצי שעה',era:'T6',scene:'g-candles',dur:22,
  text:'בחצי האי קרים ראה הרב, רבי חיים חזקיה מדיני, בעל שדי חמד, שהנרות הנמכרים בדוכנים דקים ואינם דולקים חצי שעה. הוא הורה לעשותם גדולים פי שניים, בגלל ההלכה, וגם משום הזכות לבנים תלמידי חכמים. המחיר הוכפל והקהל היה עני, ובכל זאת איש לא התנגד, וכך נהגו מאז.',
  src:'החוברת, עמ׳ 50',codes:['ב50'],card:[cardStory,'נר חנוכה צריך לדלוק חצי שעה','הרגיל בנר: בנים תלמידי חכמים (שבת כג ע"ב)'],
  cam:[{t:0,pos:[4,18,38],tgt:[0,2,-14],to:{pos:[-4,11,22],tgt:[-3,3,-5]}},{t:5,pos:[0,8,9],tgt:[-3,3,-5],to:{pos:[0,6,5],tgt:[-1.4,3,-4]}},{t:9.6,pos:[-8,8,10],tgt:[-3,3,-4]},{t:13,pos:[0,14,29],tgt:[-2,2,-4],to:{pos:[8,13,27],tgt:[0,2,-5]}},{t:17.4,pos:[-6,16,34],tgt:[0,4,-12]}]},
 {n:'18',title:'שאלות של ילד',tag:'❓ ילד שואל',era:'T6',scene:'g-question',dur:22,
  text:'ילד שאל את אביו אם המכבים שמרו תורה ומצוות, והאב הודה שכן. אם כך, שאל הילד, למה אנחנו חוגגים את הניצחון שלהם? והוא הוסיף שאותיות הסביבון מזכירות נס גדול שהיה פה: פך השמן, חנוכת המקדש והתפילה בו. האב הודה שמעשיהם אינם מתאימים לשמחתם, והבן ביקש ממנו להתחיל.',
  src:'החוברת, עמ׳ 56–57',codes:['ב56','ב57'],card:['סיפור מהחוברת (קוצר לילדים)','צורת בית המקדש בציור: משוערת'],
  cam:[{t:0,pos:[-4,11,19],tgt:[-1,3,-4],to:{pos:[1,8,13],tgt:[0,3,-2]}},{t:6.4,pos:[2,6,8],tgt:[0,3,-1.5],to:{pos:[1,6,9],tgt:[0,3,-1.5]}},{t:10,pos:[4,11,15],tgt:[6,7,-6],to:{pos:[7,11,13],tgt:[6,8,-7]}},{t:14.4,pos:[-2,8,13],tgt:[-1,3,-2]},{t:17.4,pos:[2,9,12],tgt:[-2,3,-1],to:{pos:[-3,12,22],tgt:[-3,4,-4]}}]}
]});
}
