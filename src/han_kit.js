/* ===== ערכת "חיים" לסצנות חנוכה: דמויות הולכות ופועלות, בעלי חיים, צבאות, מפות, בתים ונוף. =====
   HANKIT.make(root) → K (ערכה קשורה לסצנה אחת). כל מה שזז נרשם ב-K.anims ומתעדכן לבד בכל פריים.
   הכלל: כל תנועה היא פונקציה טהורה של t (שניות מתחילת השלב) – כך שדילוג, חזרה והשהיה עובדים.
   מידות: יחידה ≈ אמה; אדם ≈ 3 יחידות. x=מזרח, z=דרום, y=גובה. כיוון (face) ברדיאנים: 0 = דרומה (+z), PI/2 = מזרחה.
   אין כאן קבצי תמונה ואין data: – הטקסטורות מצוירות בדפדפן. אין צלמים, אין דם, אין נשים בתקריב, אין כתב על חפצים.

   ── עזרים ──  K.rng(seed)  K.clamp(v,a,b)  K.ease(k)  K.seg(t,a,b) (0..1 בין זמן a ל-b)  K.group(parent?)  K.anim(fn(t))
   ── צורות ──  (הראשון תמיד קבוצת האב g או null = שורש הסצנה; צבע hex; y = תחתית)
     K.box(g,col,x,y,z,w,h,d,ry)  K.cyl(g,col,x,y,z,r,h,seg)  K.cone(g,col,x,y,z,r,h,seg)  K.ball(g,col,x,y,z,rx,ry,rz)  (בכדור y = מרכז)
     K.flat(g,col,x,y,z,w,d,ry)  K.label(g,text,x,y,z,h,textColor) → Sprite (עברית; h = גובה התווית)
   ── נוף ──  K.sky({kind:'day'|'dawn'|'dusk'|'night'|'room'|'cave', r})   (כיפת רקע + עננים/כוכבים. חובה בכל סצנה נפרדת)
     K.ground(col,size,{patch:צבע_כתמים})  K.hills({r,col,n,h,seed})  K.mountain(g,x,z,r,h,col)  K.tree(g,'olive'|'palm'|'cypress',x,z,s)
     K.rocks(g,n,x,z,spread,s)  K.grass(g,n,x0,x1,z0,z1)  K.water(g,x,z,w,d,y) (גלים זזים)
   ── בנייה ──  K.house(g,x,z,w,d,h,{ry,col,y})  K.town(g,{x,z,r,n,seed,y,keep:[x,z,r] שטח פנוי})  K.wall(g,[[x,z],...],{h,t,col,towers:true})
     K.tent(g,x,z,s,col)  K.column(g,x,z,h,col)  K.hall(g,{w,d,h,col,floor})  (אולם בלי קיר קדמי בצד +z)
   ── אש ותנועה ──  K.fire(g,x,y,z,s)  K.smoke(g,x,y,z,{h,s,col,n})  K.flag(g,x,y,z,col,h)  K.torch(g,x,y,z)  K.birds(n,r,y)
   ── חפצים ──  K.prop(g,kind,x,y,z,s)  kind: table scroll jug sack gold chain wagon chair candle shofar horn well pot crown menorahGold
   ── דמויות ──  const P=K.person(g,{type,x,z,y,face,col,hold})
       type: 'man' 'elder' 'boy' 'kohen' 'kg' (כהן גדול) 'soldier' (לוחם ישראל) 'greek' 'king' 'official' 'messenger'
       hold: 'spear' 'shield' 'axe' 'fork' 'shofar' 'trumpet' 'torch' 'scroll' 'jug' 'stone' 'staff' 'sack' 'hoe' (אפשר מערך של שניים)
       P.path([[x,z],...],{speed:3,start:0,loop:false,pingpong:false,face})  – הולך מהמקום הנוכחי דרך הנקודות (start = שניות)
       P.act(gesture,from,to)  gesture: 'idle' 'talk' 'point' 'raise' (ידיים למעלה) 'bow' 'kneel' 'sit' 'work' 'dig' 'carry' 'blow' 'wave' 'cheer' 'read' 'pour'
       P.show(from,to)  (נראה רק בטווח הזמן)
     K.crowd(g,n,{x,z,w,d,y,types:[...],face,act,seed,mill:true (מסתובבים לאט)}) → מערך דמויות
   ── בעלי חיים ורכב ──  K.horse(g,{x,z,face,rider:type,col}) K.donkey(g,{x,z,face,load}) K.camel(g,{x,z,face}) K.sheep(g,x,z,s)
       K.elephant(g,{x,z,face,tower:true})  K.chariot(g,{x,z,face,rider}) K.ship(g,{x,z,face,y})   – לכולם .path(...) .show(...)
   ── צבא ──  const A=K.army(g,{n (המספר המלא – מצויר כולו), style:'greek'|'jew'|'cavalry', x,z, face, wide (רוחב ביחידות), front:כמה דמויות חיות בחזית})
       A.march([[x,z],...],{speed,start})   A.show(from,to)   A.g
   ── מפה ──  const M=K.map({kind:'land'} או {kind:'world'}, {w:רוחב המפה ביחידות})
       M.proj(lon,lat) → [x,z]    M.dot(lon,lat,name,{col,s,from}) (נקודה ושם; מופיעה בזמן from)
       M.arrow([[lon,lat],...],{col,w,from,to,token:'army'|'king'|'messenger'|'ship'})  (החץ נמתח מזמן from עד to והסמל נע בראשו)
       M.area([[lon,lat],...],{col,op,name,from})   (שטח צבוע, גבול משוער)
       land: ארץ ישראל (אורך 33.9–36.4, רוחב 30.4–33.6)   world: מיוון עד פרס (אורך 15–62, רוחב 22–46)
   ── על הדגם ({temple:true}) ── פרטים ב-src/han_jer.js (אטלס JER) וב-HAN.scene
     {temple:true,ground:true}: כל דבר שנוצר בלי y (או y=null) עומד על פני הדגם, והולכים עולים ויורדים איתם. בלי ground אפשר לדמות בודדת: {ground:true}.
     K.floor(x,z) גובה המדרך (עולם)   K.gy(x,z,g) אותו גובה בקואורדינטות הקבוצה g
     K.road(g,pts,w,col,lift) שביל/משטח שצמוד לקרקע   K.ramp(g,[x0,z0],[x1,z1],w,{y0,y1,col}) כבש/מדרגות שגם עולים עליו (ליצור לפני ההולכים)
     K.camp(g,{x,z,r,tents,fires,flags,men,style:'greek'|'jew',col,seed,keep:[x,z,r]})   K.wagon(g,{x,z,face,draft:'ox'|'donkey',load}) (.path .show)
     K.stage([x,y,z],{sky,r,from,to}) → ערכה נפרדת (S) לבמה צדדית (מפה, מקום אחר) בתוך סצנת temple; S.at([x,y,z]) / S.shot(צילום) ממירים לקואורדינטות הדגם
*/
const HANKIT=(()=>{
 const rng=seed=>{let q=(seed||7)%2147483647||7;return()=>(q=q*16807%2147483647)/2147483647};
 const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=k=>{k=clamp(k);return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2},seg=(t,a,b)=>clamp((t-a)/Math.max(.001,b-a));
 const lin=c=>new T.Color(c).convertSRGBToLinear();
 /* חומר אחד לכל הצבעים הצבועים בקודקודים + חומרים לפי צבע */
 const _m={};const mat=(c,o)=>{const k=c+'|'+(o?JSON.stringify(o):'');return _m[k]||(_m[k]=new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.88,metalness:0,emissive:lin(c).multiplyScalar(.12)},o||{})))};
 let _vm=null;const vmat=()=>_vm||(_vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,emissive:new T.Color(.035,.03,.025)}));
 const bm=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:lin(c)},o||{}));
 let _g=null;const geos=()=>_g||(_g={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,10,8),cyl:new T.CylinderGeometry(1,1,1,10),cone:new T.ConeGeometry(1,1,8),taper:new T.CylinderGeometry(.62,1,1,10),disc:new T.CircleGeometry(1,16)});
 /* מיזוג חלקים צבועים לגוף אחד (פחות קריאות ציור). parts: [geoKey|geometry, color, x,y,z, sx,sy,sz, rx,ry,rz] */
 const merge=parts=>{const pos=[],nor=[],col=[],o=new T.Object3D(),v=new T.Vector3(),nm=new T.Matrix3();
  for(const p of parts){const src=typeof p[0]=='string'?geos()[p[0]]:p[0],g=src.index?src.toNonIndexed():src,P=g.attributes.position,N=g.attributes.normal,c=lin(p[1]);
   o.position.set(p[2],p[3],p[4]);o.scale.set(p[5],p[6],p[7]);o.rotation.set(p[8]||0,p[9]||0,p[10]||0);o.updateMatrix();nm.getNormalMatrix(o.matrix);
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setAttribute('color',new T.Float32BufferAttribute(col,3));return G};
 const _mg={};const merged=(key,parts)=>_mg[key]||(_mg[key]=merge(parts()));
 const vmesh=(key,parts)=>new T.Mesh(merged(key,parts),vmat());
 const canvasTex=(w,h,f)=>{const t=cv(w,h,f,true);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t};

 /* ---------- מסלול תנועה (פונקציה של t) ---------- */
 const route=(x0,z0,pts,o)=>{const P=[[x0,z0]].concat(pts),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const len=L[L.length-1]||.001,sp=o.speed||3,start=o.start||0;
  return t=>{let d=Math.max(0,t-start)*sp,back=false;if(o.loop)d%=len;else if(o.pingpong){d%=2*len;if(d>len){d=2*len-d;back=true}}
   const moving=t>start&&(o.loop||o.pingpong||d<len);d=Math.min(d,len);let i=1;while(i<P.length-1&&L[i]<d)i++;const a=P[i-1],b=P[i],k=clamp((d-L[i-1])/Math.max(.001,L[i]-L[i-1]));
   let yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);if(back)yaw+=Math.PI;return{x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,yaw,moving,d}}};

 /* opt (רק בסצנת temple): floor(x,z) = גובה המדרך בדגם; follow = מי שבלי y עומד עליו */
 function make(root,opt){
  opt=opt||{};
  const anims=[],K={rng,clamp,ease,seg,anims,root},follow=!!opt.follow,patches=[];
  const anim=fn=>{anims.push(fn);return fn};K.anim=anim;
  const group=g=>{const x=new T.Group();(g||root).add(x);return x};K.group=group;
  /* ---------- קרקע ---------- */
  const floorW=(x,z)=>{for(let i=patches.length-1;i>=0;i--){const v=patches[i](x,z);if(v!=null)return v}return opt.floor?opt.floor(x,z):0};
  /* מקואורדינטות הקבוצה g לעולם (תזוזה, קנה מידה וסיבוב סביב y): [x,z,גובה_ראשית_הקבוצה,קנה_מידה_y] */
  const toW=(g,x,z)=>{let X=x,Z=z,Y=0,SY=1;for(let q=g;q&&q!==root;q=q.parent){const sc=q.scale,c=Math.cos(q.rotation.y),n=Math.sin(q.rotation.y),lx=X*sc.x,lz=Z*sc.z;X=c*lx+n*lz+q.position.x;Z=-n*lx+c*lz+q.position.z;Y=Y*sc.y+q.position.y;SY*=sc.y}return[X,Z,Y,SY]};
  const onGround=(x,z,g)=>{const w=toW(g||root,x,z);return(floorW(w[0],w[1])-w[2])/(w[3]||1)};
  const Y0=(y,x,z,g)=>y!=null?y:follow?onGround(x,z,g):0;   /* y שלא ניתן */
  K.floor=floorW;K.gy=(x,z,g)=>onGround(x,z,g);K.follow=follow;
  const put=(g,geo,m,x,y,z,sx,sy,sz,ry,rx,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx||0,ry||0,rz||0);(g||root).add(o);return o};
  const M=c=>typeof c=='object'?c:mat(c);
  K.box=(g,c,x,y,z,w,h,d,ry)=>put(g,geos().box,M(c),x,Y0(y,x,z,g)+h/2,z,w,h,d,ry);
  K.cyl=(g,c,x,y,z,r,h,sg)=>put(g,sg?new T.CylinderGeometry(1,1,1,sg):geos().cyl,M(c),x,Y0(y,x,z,g)+h/2,z,r,h,r);
  K.cone=(g,c,x,y,z,r,h,sg)=>put(g,sg?new T.ConeGeometry(1,1,sg):geos().cone,M(c),x,Y0(y,x,z,g)+h/2,z,r,h,r);
  K.ball=(g,c,x,y,z,rx,ry,rz)=>put(g,geos().sph,M(c),x,Y0(y,x,z,g),z,rx,ry==null?rx:ry,rz==null?rx:rz);
  K.flat=(g,c,x,y,z,w,d,ry)=>put(g,geos().box,M(c),x,y!=null?y:Y0(null,x,z,g)+(follow?.08:0),z,w,.06,d,ry);
  K.mat=mat;K.basic=bm;K.canvasTex=canvasTex;
  K.label=(g,text,x,y,z,h,col)=>{const W=768,H=128,t=canvasTex(W,H,(c)=>{c.clearRect(0,0,W,H);c.direction='rtl';c.textAlign='center';c.textBaseline='middle';c.font='700 62px Heebo,Arial,sans-serif';
     const tw=Math.min(W-8,c.measureText(text).width+48);c.fillStyle='rgba(40,28,10,.86)';c.fillRect((W-tw)/2,14,tw,100);c.strokeStyle='#e8c068';c.lineWidth=4;c.strokeRect((W-tw)/2,14,tw,100);c.fillStyle=col||'#ffe9a8';c.fillText(text,W/2,67,W-32)});
   const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false}));s.position.set(x,y!=null?y:Y0(null,x,z,g)+5,z);s.scale.set((h||2)*6,h||2,1);s.renderOrder=30;(g||root).add(s);return s};

  /* ---------- שמיים, קרקע, נוף ---------- */
  K.sky=(o={})=>{const kind=o.kind||'day',R=o.r||420;
   const C={day:['#4f86c6','#cfe4f2'],dawn:['#4a5d99','#f4b977'],dusk:['#33406e','#e8905a'],night:['#070b1c','#202a4a'],room:['#2b2119','#4a3a2a'],cave:['#0c0907','#2a2018']}[kind];
   const g=new T.SphereGeometry(R,32,18),p=g.attributes.position,col=new Float32Array(p.count*3),a=lin(C[0]),b=lin(C[1]),c=new T.Color();
   for(let i=0;i<p.count;i++){const k=clamp(p.getY(i)/R*1.8);c.copy(b).lerp(a,k);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
   g.setAttribute('color',new T.BufferAttribute(col,3));const d=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:!!o.solid}));d.renderOrder=-10;root.add(d);   /* solid: הכיפה מסתירה את מה שמחוצה לה (את הדגם שמתחת) */
   const r=rng(31);
   if(kind=='night'){const n=260,P=[];for(let i=0;i<n;i++){const a1=r()*6.283,e=.08+r()*1.4;P.push(Math.cos(a1)*Math.cos(e)*R*.96,Math.sin(e)*R*.96,Math.sin(a1)*Math.cos(e)*R*.96)}
    const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(P,3));root.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.8,sizeAttenuation:false,fog:false})))}
   if(kind=='day'||kind=='dawn'||kind=='dusk'){const tc=canvasTex(256,128,(x)=>{[[70,78,46],[110,60,52],[150,70,56],[190,80,42],[128,86,60],[90,88,40]].forEach(([u,v,rr])=>{const gr=x.createRadialGradient(u,v,0,u,v,rr);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,256,128)})});
    const cm=new T.SpriteMaterial({map:tc,transparent:true,depthWrite:false,fog:false,opacity:kind=='day'?.75:.5,color:kind=='day'?0xffffff:0xffcfa8});
    const cl=[];for(let i=0;i<9;i++){const s=new T.Sprite(cm),a1=i/9*6.283+r(),h=R*(.2+r()*.25),w=R*(.25+r()*.2);s.scale.set(w,w*.4,1);root.add(s);cl.push({s,a1,h})}
    anim(t=>cl.forEach(q=>{const a2=q.a1+t*.006;q.s.position.set(Math.cos(a2)*R*.82,q.h,Math.sin(a2)*R*.82)}))}
   if(kind=='dawn'||kind=='dusk'){const s=K.ball(null,bm('#ffd9a0',{fog:false}),R*.7,R*.1,-R*.4,R*.04);if(kind=='dawn')anim(t=>s.position.y=R*(.05+.12*clamp(t/12)))}};
  K.ground=(col,size,o={})=>{const s=size||420;const m=put(null,geos().box,mat(col||'#b7a071'),0,-.5,0,s,1,s);
   const r=rng(o.seed||5),L=[];for(let i=0;i<220;i++)L.push([(r()-.5)*s*.8,(r()-.5)*s*.8,1+r()*5,r()*3]);
   const im=new T.InstancedMesh(geos().disc,mat(o.patch||'#a58f62'),L.length),q=new T.Object3D();L.forEach((a,i)=>{q.position.set(a[0],.015+i*1e-5,a[1]);q.rotation.set(-Math.PI/2,0,a[3]);q.scale.set(a[2],a[2]*.6,1);q.updateMatrix();im.setMatrixAt(i,q.matrix)});root.add(im);return m};
  K.mountain=(g,x,z,r,h,col)=>{const geo=new T.ConeGeometry(1,1,11,4),p=geo.attributes.position,R=rng(Math.abs(x*7+z*13|0)+3);for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<.49&&y>-.49){const k=1+(R()-.5)*.28;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}geo.computeVertexNormals();return put(g,geo,mat(col||'#9c8a5e'),x,h/2-.5,z,r,h,r,R()*6)};
  K.hills=(o={})=>{const R=rng(o.seed||17),n=o.n||22,r=o.r||150,H=o.h||34;for(let i=0;i<n;i++){const a=i/n*6.283+R()*.2,d=r+R()*40;K.mountain(null,Math.cos(a)*d,Math.sin(a)*d,26+R()*30,H*(.5+R()*.8),i%2?(o.col||'#9c8a5e'):'#8c8258')}};
  K.tree=(g,kind,x,z,s=1)=>{const key='tree-'+kind,parts=kind=='palm'?()=>{const a=[['taper','#7a5a36',0,3,0,.35,6,.35]];for(let i=0;i<7;i++){const an=i*.9;a.push(['sph','#4f7a34',Math.cos(an)*1.5,5.8,Math.sin(an)*1.5,1.7,.14,.45,0,-an,-.3])}return a}
     :kind=='cypress'?()=>[['cyl','#6a4a2c',0,.5,0,.2,1,.2],['cone','#3f5a30',0,3.6,0,.9,5.6,.9]]
     :()=>[['taper','#6a5030',0,.9,0,.45,1.8,.45],['sph','#708650',0,2.7,0,1.6,1.2,1.5],['sph','#61783f',.9,2.3,.3,1,.8,1],['sph','#7d915a',-.8,2.4,-.4,1.1,.9,1]];
   const m=vmesh(key,parts);m.position.set(x,Y0(null,x,z,g),z);m.scale.setScalar(s);m.rotation.y=(x*3+z)%6;(g||root).add(m);return m};
  K.rocks=(g,n,x,z,spread,s=1)=>{const R=rng(Math.abs(x*11+z*5|0)+9);for(let i=0;i<n;i++){const k=s*(.3+R()*1.1),X=x+(R()-.5)*spread,Z=z+(R()-.5)*spread;K.ball(g,i%2?'#a99b80':'#8f836b',X,Y0(null,X,Z,g)+k*.3,Z,k,k*.6,k*.85).rotation.y=R()*6}};
  K.grass=(g,n,x0,x1,z0,z1)=>{const R=rng(23),im=new T.InstancedMesh(geos().cone,mat('#66752f'),n),o=new T.Object3D(),L=[];for(let i=0;i<n;i++){const h=.4+R()*1;const X=x0+R()*(x1-x0),Z=z0+R()*(z1-z0);L.push([X,Y0(null,X,Z,g)+h/2,Z,.12+R()*.14,h,R()*6])}
   const set=t=>{L.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[3]);o.rotation.set(Math.sin(t*1.4+a[5])*.12,a[5],0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true};set(0);im.frustumCulled=false;(g||root).add(im);anim(set);return im};
  K.water=(g,x,z,w,d,y=.05)=>{K.box(g,mat('#2f7494',{roughness:.25,metalness:.2}),x,y-1,z,w,1,d);const R=rng(41),L=[];for(let i=0;i<60;i++)L.push([x+(R()-.5)*w*.94,z+(R()-.5)*d*.94,1+R()*3,R()*6]);
   const ws=L.map(a=>K.box(g,bm('#bfe0ea',{transparent:true,opacity:.45}),a[0],y,a[1],a[2],.04,.18));anim(t=>ws.forEach((m,i)=>{m.position.x=L[i][0]+Math.sin(t*.8+L[i][3])*1.4;m.scale.x=L[i][2]*(.7+.3*Math.sin(t*1.7+L[i][3]))}))};

  /* ---------- בנייה ---------- */
  K.house=(g,x,z,w=7,d=6,h=5,o={})=>{const c=o.col||'#d3c19c',k='house-'+[w,d,h,c].join('_'),m=vmesh(k,()=>[['box',c,0,h/2,0,w,h,d],['box','#b7a37e',0,h+.28,-d/2+.2,w+.2,.56,.4],['box','#b7a37e',0,h+.28,d/2-.2,w+.2,.56,.4],['box','#b7a37e',-w/2+.2,h+.28,0,.4,.56,d],['box','#b7a37e',w/2-.2,h+.28,0,.4,.56,d],
     ['box','#4a3320',-w*.18,1.5,d/2+.04,1.5,3,.1],['box','#2c2418',w*.22,h*.65,d/2+.04,.9,.9,.1],['box','#2c2418',w/2+.04,h*.65,0,.1,.9,.9]]);m.position.set(x,o.y!=null?o.y:Math.min(Y0(null,x-w/2,z-d/2,g),Y0(null,x+w/2,z+d/2,g),Y0(null,x-w/2,z+d/2,g),Y0(null,x+w/2,z-d/2,g)),z);m.rotation.y=o.ry||0;(g||root).add(m);return m};
  K.town=(g,o={})=>{const R=rng(o.seed||3),n=o.n||26,r=o.r||36,placed=[];for(let i=0,tries=0;i<n&&tries<n*12;tries++){const a=R()*6.283,d=Math.sqrt(R())*r,x=(o.x||0)+Math.cos(a)*d,z=(o.z||0)+Math.sin(a)*d;
     if(o.keep&&Math.hypot(x-o.keep[0],z-o.keep[1])<o.keep[2])continue;if(placed.some(q=>Math.hypot(q[0]-x,q[1]-z)<8))continue;placed.push([x,z]);i++;
     K.house(g,x,z,5+(R()*3|0),5+(R()*2|0),4+(R()*3|0),{y:o.y,ry:(R()-.5)*.7,col:['#d3c19c','#c9b48c','#dccdaa','#bfa97f'][R()*4|0]})}return placed};
  K.wall=(g,pts,o={})=>{const h=o.h||8,t=o.t||2,c=o.col||'#c2ae86';
    if(follow){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),n=Math.max(1,Math.ceil(L/6));
      for(let j=0;j<n;j++){const k=(j+.5)/n,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,y0=onGround(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,g),y1=onGround(a[0]+(b[0]-a[0])*(j+1)/n,a[1]+(b[1]-a[1])*(j+1)/n,g),lo=Math.min(y0,y1)-1,top=Math.max(y0,y1)+h;
        K.box(g,c,x,lo,z,L/n+.15,top-lo,t,ry);K.box(g,c,x,top,z,1.3,1,t+.1,ry)}}
     if(o.towers!==false)pts.forEach(p=>{const y=onGround(p[0],p[1],g);K.box(g,'#b39e76',p[0],y-2,p[1],t+2.4,h+5,t+2.4);K.box(g,'#a8946d',p[0],y+h+3,p[1],t+3,.8,t+3)});return}
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;
     K.box(g,c,cx,0,cz,L,h,t,ry);const n=Math.floor(L/3);for(let j=0;j<n;j++){const k=(j+.5)/n;K.box(g,c,a[0]+(b[0]-a[0])*k,h,a[1]+(b[1]-a[1])*k,1.3,1,t+.1,ry)}}
    if(o.towers!==false)pts.forEach(p=>{K.box(g,'#b39e76',p[0],0,p[1],t+2.4,h+3,t+2.4);K.box(g,'#a8946d',p[0],h+3,p[1],t+3,.8,t+3)})};
  K.tent=(g,x,z,s=1,col='#c9b894')=>{const m=vmesh('tent-'+col,()=>[['cone',col,0,2,0,3,4,3,0,.78,0],['box','#3a2a1a',0,.9,2.05,1,1.8,.2,-.62,0,0],['cyl','#6a4a2c',0,4.3,0,.08,1,.08]]);m.position.set(x,Y0(null,x,z,g),z);m.scale.setScalar(s);m.userData.hk='tent';(g||root).add(m);return m};
  K.column=(g,x,z,h=10,col='#e6ddc8')=>{const m=vmesh('column-'+h+col,()=>[['box',col,0,.25,0,1.7,.5,1.7],['taper',col,0,h/2,0,.7,h,.7],['box',col,0,h+.25,0,1.8,.5,1.8]]);m.position.set(x,Y0(null,x,z,g),z);(g||root).add(m);return m};
  K.hall=(g,o={})=>{const w=o.w||60,d=o.d||44,h=o.h||18,c=o.col||'#d8ccb2';K.box(g,o.floor||'#9a8566',0,-1,0,w,1,d);K.box(g,c,0,0,-d/2,w,h,1.2);K.box(g,'#c4b696',-w/2,0,0,1.2,h,d);K.box(g,'#c4b696',w/2,0,0,1.2,h,d);
    for(let x=-w/2+6;x<=w/2-6;x+=10){K.box(g,bm('#9fc4e8'),x,h*.55,-d/2+.66,2.4,3.6,.1);K.box(g,'#6b4a2b',x,h*.55-.2,-d/2+.8,3,.25,.3)}};

  /* ---------- אש, עשן, דגלים ---------- */
  K.fire=(g,x,y,z,s=1)=>{const G=group(g);G.position.set(x,Y0(y,x,z,g),z);const f=[['#ff6a10',.62,1.6],['#ffa426',.45,1.9],['#ffe27a',.26,1.2]].map(([c,r,h],i)=>{const m=put(G,geos().cone,bm(c,{transparent:true,opacity:.86,depthWrite:false}),(i-1)*.22*s,h*s/2,(i%2)*.15*s,r*s,h*s,r*s);return[m,h*s]});
    const halo=K.ball(G,bm('#ff8a30',{transparent:true,opacity:.16,depthWrite:false}),0,.7*s,0,1.5*s);
    anim(t=>{f.forEach(([m,h],i)=>{const k=1+.2*Math.sin(t*(9+i*2.3)+i*2+x)+.1*Math.sin(t*17+i);m.scale.y=h*k;m.position.y=h*k/2;m.rotation.y=t*2+i});halo.scale.setScalar(1.5*s*(1+.08*Math.sin(t*11)))});return G};
  K.smoke=(g,x,y,z,o={})=>{const n=o.n||10,H=o.h||14,s=o.s||1;const G=group(g);G.position.set(x,Y0(y,x,z,g),z);const L=[];for(let i=0;i<n;i++)L.push(K.ball(G,bm(o.col||'#8a8680',{transparent:true,opacity:.35,depthWrite:false}),0,0,0,s));
    anim(t=>L.forEach((m,i)=>{const k=(t*.12+i/n)%1;m.position.set(Math.sin(k*7+i)*k*2.2*s+k*k*3*s,k*H,Math.cos(k*5+i)*k*1.4*s);m.scale.setScalar(s*(.5+k*2.2));m.visible=k>.03&&k<.94}));return G};
  K.flag=(g,x,y,z,col='#a02020',h=7)=>{const G=group(g);G.position.set(x,Y0(y,x,z,g),z);K.cyl(G,'#5a4022',0,0,0,.1,h);const geo=new T.PlaneGeometry(3,1.8,8,2),base=geo.attributes.position.array.slice(),m=new T.Mesh(geo,new T.MeshStandardMaterial({color:lin(col),side:T.DoubleSide,roughness:.9,emissive:lin(col).multiplyScalar(.2)}));m.position.set(1.5,h-.95,0);G.add(m);
    anim(t=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const u=(base[i*3]+1.5)/3;p.setZ(i,Math.sin(u*6-t*5+x)*.32*u)}p.needsUpdate=true});return G};
  K.torch=(g,x,y,z)=>{const G=group(g);G.position.set(x,Y0(y,x,z,g),z);K.cyl(G,'#6a4a2c',0,0,0,.09,1.3);K.fire(G,0,1.25,0,.45);return G};
  K.birds=(n=8,r=40,y=26,cx=0,cz=0)=>{const R=rng(51),L=[];for(let i=0;i<n;i++){const G=group();const w=[-1,1].map(s=>{const p=group(G);K.box(p,'#f2f0ea',s*.5,0,0,1,.06,.4);return p});K.ball(G,'#f2f0ea',0,0,0,.2,.18,.45);L.push({G,w,r:r*(.5+R()*.7),y:y+R()*8,v:(.12+R()*.1)*(i%2?1:-1),ph:R()*6})}
    anim(t=>L.forEach(b=>{const a=t*b.v+b.ph;b.G.position.set(cx+Math.cos(a)*b.r,b.y+Math.sin(t*.6+b.ph),cz+Math.sin(a)*b.r);b.G.rotation.y=Math.atan2(-Math.sin(a)*b.v,Math.cos(a)*b.v);const f=Math.sin(t*8+b.ph)*.6;b.w[0].rotation.z=f;b.w[1].rotation.z=-f}))};

  /* ---------- חפצים ---------- */
  const PROPS={
   table:()=>[['box','#7a5230',0,1.5,0,4,.2,2],...[[-1.8,-.8],[1.8,-.8],[-1.8,.8],[1.8,.8]].map(a=>['box','#6a4426',a[0],.75,a[1],.2,1.5,.2])],
   scroll:()=>[['cyl','#efe6cc',0,.5,0,.12,1.3,.12,0,0,1.5708],['box','#f4edd8',0,.5,.35,1.1,.04,.7],['cyl','#7a5230',-.72,.5,0,.07,.24,.07,0,0,1.5708],['cyl','#7a5230',.72,.5,0,.07,.24,.07,0,0,1.5708]],
   jug:()=>[['sph','#a8663a',0,.55,0,.45,.55,.45],['cyl','#a8663a',0,1.15,0,.18,.4,.18],['cyl','#8f5430',0,1.38,0,.25,.08,.25]],
   sack:()=>[['sph','#b99a6a',0,.5,0,.7,.55,.6],['cone','#b99a6a',0,1.12,0,.22,.4,.22],['sph','#f0c040',.4,.12,.55,.16,.1,.16],['sph','#f0c040',.7,.1,.3,.16,.1,.16]],
   gold:()=>{const a=[];for(let i=0;i<14;i++)a.push(['sph','#e8b838',Math.cos(i*2.4)*(i*.06),.14+(i%3)*.12,Math.sin(i*2.4)*(i*.06),.24,.14,.24]);a.push(['cyl','#f0c040',.3,.6,-.2,.28,.6,.28]);return a},
   chain:()=>{const a=[];for(let i=0;i<16;i++)a.push([new T.TorusGeometry(.2,.055,5,10),'#4a4c52',Math.sin(i*.9)*.6+(i%4)*.3,.12+(i%3)*.1,i*.14-1,1,1,1,i%2?1.57:0,i*.4,0]);return a},
   wagon:()=>[['box','#7a5230',0,1.4,0,3,.3,5],['box','#6a4426',-1.4,2,0,.2,1,5],['box','#6a4426',1.4,2,0,.2,1,5],...[[-1.7,-1.6],[1.7,-1.6],[-1.7,1.6],[1.7,1.6]].map(a=>['cyl','#3a2a1a',a[0],.9,a[1],.9,.3,.9,0,0,1.5708]),['box','#6a4426',0,1.4,3.6,.2,.2,2.4]],
   chair:()=>[['box','#d9a62e',0,1.1,0,1.4,.2,1.3],['box','#d9a62e',0,2.2,-.6,1.4,2.2,.18],['box','#b8861f',-.6,.55,.5,.18,1.1,.18],['box','#b8861f',.6,.55,.5,.18,1.1,.18],['box','#b8861f',-.6,.55,-.55,.18,1.1,.18],['box','#b8861f',.6,.55,-.55,.18,1.1,.18]],
   candle:()=>[['cyl','#a8663a',0,.1,0,.22,.2,.22],['sph','#ffc24a',0,.42,0,.09,.22,.09]],
   shofar:()=>[['cone','#d8c49a',0,.3,0,.18,1.3,.18,0,0,1.2]],
   horn:()=>[['cone','#d8c49a',0,.35,0,.35,1.5,.35,0,0,1.35],['box','#7a5230',0,.05,0,1.4,.12,.6]],
   well:()=>[['cyl','#a99b80',0,.6,0,1.3,1.2,1.3],['cyl','#1a1410',0,1.22,0,1,.05,1],['box','#6a4426',-1.2,2,0,.2,2.6,.2],['box','#6a4426',1.2,2,0,.2,2.6,.2],['box','#6a4426',0,3.3,0,2.8,.2,.2]],
   pot:()=>[['sph','#7a4a2c',0,.5,0,.65,.5,.65],['cyl','#5a361f',0,.95,0,.45,.16,.45]],
   crown:()=>[['cyl','#f0c040',0,.2,0,.4,.3,.4],...[0,1,2,3,4].map(i=>['cone','#f0c040',Math.cos(i*1.257)*.34,.5,Math.sin(i*1.257)*.34,.09,.34,.09])],
   menorahGold:()=>{const a=[['cyl','#f0c040',0,.15,0,.5,.3,.5],['cyl','#f0c040',0,1.6,0,.07,3,.07]];for(let i=1;i<=3;i++){const r=i*.34,y=3.1-i*.42;a.push([new T.TorusGeometry(r,.055,6,18,Math.PI),'#f0c040',0,y+.0,0,1,1,1,Math.PI,0,0]);[-r,r].forEach(x=>a.push(['cyl','#f0c040',x,(y+3.1)/2,0,.055,3.1-y,.055]))}for(let i=-3;i<=3;i++)a.push(['sph','#f0c040',i*.34,3.16,0,.13,.07,.1]);return a}};
  K.prop=(g,kind,x,y,z,s=1)=>{if(!PROPS[kind])throw new Error('חפץ לא מוכר: '+kind);const m=vmesh('prop-'+kind,PROPS[kind]);m.position.set(x,Y0(y,x,z,g),z);m.scale.setScalar(s);(g||root).add(m);return m};

  /* ---------- דמויות ---------- */
  const SKIN='#c99a72';
  const STYLE={man:{robe:['#4d6a8a','#7a6a4a','#5a6a52','#7a4a52','#6a5a7a'],head:'#e8dfc8',beard:'#4a3322'},elder:{robe:['#6a5c48','#51506a'],head:'#f1ece0',beard:'#e6e3dc',long:1},
   boy:{robe:['#5a7a9a','#8a7a4a','#6a8a5a'],head:'#e8dfc8',beard:null,s:.66},kohen:{robe:['#f2efe6'],head:'#f6f3ea',beard:'#4a3322',belt:'#8a2f4a',long:1},
   kg:{robe:['#2d3f8f'],head:'#f6f3ea',beard:'#e6e3dc',belt:'#d9a62e',long:1,breast:'#e8b838'},soldier:{robe:['#6f5a3a','#7a4e34','#5e6444','#6a5240'],head:'#d8cdb4',beard:'#3a281a'},
   greek:{robe:['#8a2a22','#7a2420','#943228'],helmet:'#b8923a',crest:'#c2301f',beard:null},king:{robe:['#5a2068'],head:null,beard:'#5a3a22',belt:'#e8b838',cape:'#a01c34',crown:1,long:1},
   official:{robe:['#7a3a6a','#3a6a6a'],head:'#c9a040',beard:null,belt:'#e8d080'},messenger:{robe:['#3a7a5a'],head:'#e8dfc8',beard:'#4a3322',belt:'#e8d080'}};
  const bodyParts=(st,robe)=>{const long=st.long,a=[['taper',robe,0,long?.95:1.05,0,.52,long?1.75:1.45,.42],['taper',robe,0,2.05,0,.42,.75,.34],['sph',robe,0,2.36,0,.46,.2,.3],['cyl',st.belt||'#4a3320',0,1.72,0,.41,.14,.34],
     ['cyl',SKIN,0,2.52,0,.13,.16,.13],['sph',SKIN,0,2.78,.01,.24,.27,.24],['sph','#2a1c10',-.09,2.82,.22,.032,.032,.032],['sph','#2a1c10',.09,2.82,.22,.032,.032,.032]];
    if(st.beard)a.push(['sph',st.beard,0,2.62,.14,.19,long?.28:.2,.13]);
    if(st.head)a.push(['sph',st.head,0,2.98,-.02,.29,.2,.29],['cyl',st.head,0,2.9,-.01,.27,.12,.27]);
    if(st.helmet)a.push(['sph',st.helmet,0,2.93,0,.29,.27,.29],['box',st.crest,0,3.2,-.02,.07,.2,.46],['box',st.helmet,0,2.74,.24,.06,.24,.04],['taper',st.helmet,0,2.05,.02,.45,.7,.37]);
    if(st.cape)a.push(['box',st.cape,0,1.5,-.4,.95,1.9,.08,.1,0,0]);
    if(st.crown)a.push(['sph','#5a3a22',0,2.95,-.05,.26,.18,.26],['cyl','#f0c040',0,3.12,0,.24,.16,.24],...[0,1,2,3,4].map(i=>['cone','#f0c040',Math.cos(i*1.257)*.2,3.28,Math.sin(i*1.257)*.2,.06,.2,.06]));
    if(st.breast)a.push(['box',st.breast,0,2.08,.35,.34,.34,.05]);
    return a};
  const HOLD={spear:()=>[['cyl','#6a4a2c',0,.5,0,.05,4.2,.05],['cone','#c9ced6',0,2.75,0,.12,.42,.12]],shield:()=>[['cyl','#8a5a2a',0,0,.12,.55,.1,.55,1.5708,0,0],['sph','#c9a040',0,0,.2,.16,.16,.1]],
   axe:()=>[['cyl','#6a4a2c',0,.4,0,.05,1.7,.05],['box','#8a8e96',0,1.15,.14,.07,.34,.42]],fork:()=>[['cyl','#6a4a2c',0,.5,0,.05,2.8,.05],['box','#6a4a2c',0,1.9,0,.5,.06,.06],...[-.22,0,.22].map(x=>['cyl','#8a8e96',x,2.2,0,.025,.6,.025])],
   shofar:()=>[['cone','#d8c49a',0,0,.5,.15,1.1,.15,1.5708,0,0]],trumpet:()=>[['cyl','#dde1e6',0,0,.55,.04,1.5,.04,1.5708,0,0],['cone','#dde1e6',0,0,1.4,.2,.4,.2,-1.5708,0,0]],
   torch:()=>[['cyl','#6a4a2c',0,.4,0,.06,1.4,.06],['sph','#ff8a20',0,1.25,0,.2,.32,.2],['sph','#ffe27a',0,1.18,0,.11,.2,.11]],scroll:()=>[['cyl','#efe6cc',0,0,.1,.11,.8,.11,0,0,1.5708]],
   jug:()=>[['sph','#a8663a',0,.05,.1,.26,.32,.26],['cyl','#a8663a',0,.42,.1,.1,.22,.1]],stone:()=>[['box','#e4ddcc',0,0,.2,.7,.5,.55]],staff:()=>[['cyl','#7a5a36',0,.1,0,.06,2.6,.06]],sack:()=>[['sph','#b99a6a',0,-.1,.1,.4,.36,.34]],hoe:()=>[['cyl','#6a4a2c',0,0,.4,.05,1.9,.05,1.1,0,0],['box','#55585e',0,-.4,1.2,.4,.08,.3]]};
  const LIMB=(col)=>vmesh('arm-'+col,()=>[['taper',col,0,-.5,0,.15,1,.15,Math.PI,0,0],['sph',SKIN,0,-1.06,0,.11,.12,.11]]);
  let _pn=0;
  K.person=(g,o={})=>{const n=_pn++,st=STYLE[o.type||'man']||STYLE.man,robe=o.col||st.robe[n%st.robe.length],G=group(g),body=group(G);
    body.add(vmesh('p-'+(o.type||'man')+robe,()=>bodyParts(st,robe)));
    const arm=[-1,1].map(s=>{const a=group(body);a.position.set(s*.47,2.34,0);a.add(LIMB(robe));return a});
    const foot=[-1,1].map(s=>{const f=group(G);f.position.set(s*.18,0,0);f.add(vmesh('foot',()=>[['box','#4a3018',0,.09,.08,.2,.18,.4],['cyl','#c99a72',0,.35,0,.09,.4,.09]]));return f});
    const sh=put(G,geos().disc,bm('#000000',{transparent:true,opacity:.22,depthWrite:false}),0,.04,0,.75,.75,.75,0,-Math.PI/2);
    [].concat(o.hold||[]).forEach(h=>{if(!HOLD[h])throw new Error('חפץ יד לא מוכר: '+h);const m=vmesh('hold-'+h,HOLD[h]);
      if(h=='shield'){m.position.set(0,-.8,.1);arm[0].add(m)}else{m.position.set(0,-1.02,.06);arm[1].add(m)}});
    if(st.s)G.scale.setScalar(st.s);
    const stand=o.y==null&&(o.ground!=null?!!o.ground:follow);G.userData.hk='person';G.userData.stand=stand;   /* stand: עומד על פני הדגם; P.y נשאר null */
    const P={g:G,x:o.x||0,y:stand?null:(o.y||0),z:o.z||0,face:o.face||0,_r:null,_a:[],_s:null,held:[].concat(o.hold||[])};
    P.path=(pts,po={})=>{P._r=route(P.x,P.z,pts,po);P._po=po;return P};
    P.act=(name,from=0,to=1e9)=>{P._a.push([name,from,to]);return P};
    P.show=(from=0,to=1e9)=>{P._s=[from,to];return P};
    P.reset=()=>{P._r=null;P._a=[];P._s=null;return P};
    if(typeof HANFIG!='undefined')try{HANFIG.skin(P,o,{body,arm,foot,type:o.type||'man',robe,anim,K})}catch(e){console.warn('HANFIG',e&&e.message)}   /* דמויות אמיתיות (src/han_figs.js), אם קיימות */
    const ph=(n*1.73)%6.28;
    anim(t=>{if(P._s){G.visible=t>=P._s[0]&&t<P._s[1];if(!G.visible)return}
      let x=P.x,z=P.z,yaw=P.face,mv=false,d=0;
      if(P._r){const q=P._r(t);x=q.x;z=q.z;mv=q.moving;d=q.d;yaw=mv||P._po.face==null?q.yaw:P._po.face;if(t<=(P._po.start||0))yaw=P.face}
      let act='idle',sat=false;for(const a of P._a)if(t>=a[1]&&t<a[2]){act=a[0];if(act=='sit')sat=true}   /* sat: ישיבה היא תנוחה – מחווה נוספת (דיבור, הצבעה, קריאה) לא מקימה את היושב */
      const swing=mv?Math.sin(d*2.5):0,br=Math.sin(t*1.6+ph);
      let al=swing*.6,ar=-swing*.6,lean=0,dip=0,azl=-.06,azr=.06,twist=br*.04;
      const spear=P.held[0]=='spear'||P.held[0]=='staff'||P.held[0]=='fork';if(spear)ar=-.1+(mv?swing*.12:0);
      if(!mv){al=br*.04;if(!spear)ar=-br*.04;
       switch(act){
        case 'talk':al=-.5+Math.sin(t*3+ph)*.35;ar=-.25+Math.sin(t*2.2+ph)*.2;twist=Math.sin(t*1.2+ph)*.18;break;
        case 'point':ar=-1.5+Math.sin(t*2)*.05;break;
        case 'raise':al=ar=-2.7+Math.sin(t*2+ph)*.12;lean=-.1;break;
        case 'cheer':al=-2.5+Math.sin(t*7+ph)*.4;ar=-2.5+Math.cos(t*7+ph)*.4;dip=Math.abs(Math.sin(t*6+ph))*.18;break;
        case 'bow':lean=.95*Math.max(0,Math.sin(t*1.5+ph*.3));dip=-lean*.25;break;
        case 'kneel':dip=-.85;lean=.15;al=ar=-.7;break;
        case 'sit':dip=-.75;al=ar=-.8;break;
        case 'work':{const k=Math.sin(t*3.4+ph);al=ar=-.9-k*.5;lean=.25+k*.14;break}
        case 'dig':{const k=Math.sin(t*2.8+ph);al=ar=-.7-k*.7;lean=.5+k*.25;break}
        case 'carry':al=ar=-1.25;break;
        case 'blow':ar=-1.75;al=-1.6;lean=-.12;break;
        case 'wave':ar=-2.5+Math.sin(t*6)*.45;break;
        case 'read':al=ar=-1.05;lean=.18+br*.03;break;
        case 'pour':ar=-1.6;al=-1.1;lean=.2+.1*Math.sin(t*1.4);break}
       if(sat&&act!='sit')dip=-.75}
      else if(act=='carry'){al=ar=-1.25}
      G.position.set(x,(P.y==null?onGround(x,z,G.parent):P.y)+(mv?Math.abs(Math.sin(d*2.5))*.09:0),z);G.rotation.y=yaw;
      body.position.y=dip;body.rotation.x=lean+(mv?.07:0);body.rotation.y=mv?swing*.07:twist;
      arm[0].rotation.set(al,0,azl);arm[1].rotation.set(ar,0,azr);
      foot[0].position.z=swing*.42;foot[1].position.z=-swing*.42;foot[0].position.y=Math.max(0,swing)*.16;foot[1].position.y=Math.max(0,-swing)*.16;foot[0].visible=foot[1].visible=dip>-.5});
    return P};
  K.crowd=(g,n,o={})=>{const R=rng(o.seed||61),types=o.types||['man','man','elder'],out=[],cols=Math.max(1,Math.ceil(Math.sqrt(n*(o.w||20)/(o.d||12)))),rows=Math.ceil(n/cols);
    for(let i=0;i<n;i++){const x=(o.x||0)+((i%cols+.5)/cols-.5)*(o.w||20)+(R()-.5)*1.4,z=(o.z||0)+((Math.floor(i/cols)+.5)/rows-.5)*(o.d||12)+(R()-.5)*1.4;
      const P=K.person(g,{type:types[R()*types.length|0],x,z,y:o.y,ground:o.ground,face:(o.face||0)+(R()-.5)*.5,hold:o.hold});
      if(o.mill&&i%3==0)P.path([[x+(R()-.5)*5,z+(R()-.5)*5]],{speed:.8+R(),pingpong:true,start:R()*3});else if(o.act)P.act(o.act,R()*1.5);out.push(P)}
    return out};

  /* ---------- בעלי חיים ורכב ---------- */
  const mover=(g,o,build)=>{const G=group(g),parts=build(G)||{};const sh=put(G,geos().disc,bm('#000000',{transparent:true,opacity:.2,depthWrite:false}),0,.05,0,parts.shadow||1.6,(parts.shadow||1.6)*1.6,1,0,-Math.PI/2);
    const stand=o.y==null&&(o.ground!=null?!!o.ground:follow);G.userData.hk='animal';G.userData.stand=stand;
    const A={g:G,x:o.x||0,y:stand?null:(o.y||0),z:o.z||0,face:o.face||0,_r:null,_s:null};
    A.path=(pts,po={})=>{A._r=route(A.x,A.z,pts,po);A._po=po;return A};A.show=(a=0,b=1e9)=>{A._s=[a,b];return A};
    anim(t=>{if(A._s){G.visible=t>=A._s[0]&&t<A._s[1];if(!G.visible)return}let x=A.x,z=A.z,yaw=A.face,mv=false,d=0;if(A._r){const q=A._r(t);x=q.x;z=q.z;mv=q.moving;d=q.d;if(t>(A._po.start||0))yaw=q.yaw}
      G.position.set(x,A.y==null?onGround(x,z,G.parent):A.y,z);G.rotation.y=yaw;if(parts.step)parts.step(t,mv,d)});return A};
  const legs=(G,key,col,px,pz,len,r)=>[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b],i)=>{const l=group(G);l.position.set(a*px,len,b*pz);l.add(vmesh('leg-'+key+col,()=>[['taper',col,0,-len/2,0,r,len,r,Math.PI,0,0],['box','#3a2a1a',0,-len+.1,.05,r*1.8,.2,r*2.2]]));return l});
  const gait=(L,mv,d,a)=>L.forEach((l,i)=>l.rotation.x=mv?Math.sin(d*1.6+(i==0||i==3?0:Math.PI))*a:0);
  const rider=(G,type,y,z,hold)=>{if(!type)return;const st=STYLE[type]||STYLE.man,robe=st.robe[0],b=group(G);b.position.set(0,y-1.35,z);b.add(vmesh('p-'+type+robe,()=>bodyParts(st,robe)));return b};
  K.horse=(g,o={})=>mover(g,o,G=>{const c=o.col||'#6a4a30',L=legs(G,'horse',c,.42,.95,1.6,.17),b=group(G);b.add(vmesh('horse'+c,()=>[['sph',c,0,2.1,0,.65,.7,1.5],['taper',c,0,2.85,1.25,.34,1.5,.34,.6,0,0],['sph',c,0,3.5,1.85,.3,.3,.6,.35,0,0],['cone',c,-.14,3.86,1.7,.08,.28,.08],['cone',c,.14,3.86,1.7,.08,.28,.08],['box','#2a1c10',0,3.05,1.05,.12,1.3,.4,.6,0,0],['taper','#2a1c10',0,1.8,-1.55,.2,1.2,.2,-.4,0,0],['box','#8a2a22',0,2.78,0,.9,.1,1]]));rider(b,o.rider,3.6,0);
     return{step:(t,mv,d)=>{gait(L,mv,d,.55);b.position.y=mv?Math.abs(Math.sin(d*1.6))*.16:Math.sin(t*1.5)*.02},shadow:1}});
  K.donkey=(g,o={})=>mover(g,o,G=>{const c='#8a8178',L=legs(G,'donkey',c,.34,.7,1.1,.14),b=group(G);b.add(vmesh('donkey'+(o.load?1:0),()=>{const a=[['sph',c,0,1.5,0,.5,.52,1.05],['taper',c,0,1.95,.95,.24,.9,.24,.7,0,0],['sph',c,0,2.35,1.35,.24,.24,.45,.3,0,0],['cone',c,-.14,2.82,1.2,.08,.55,.08],['cone',c,.14,2.82,1.2,.08,.55,.08],['taper','#4a4038',0,1.35,-1.1,.1,.9,.1,-.3,0,0]];if(o.load)a.push(['sph','#b99a6a',-.55,1.75,-.1,.35,.5,.6],['sph','#b99a6a',.55,1.75,-.1,.35,.5,.6],['box','#7a5230',0,2.1,-.1,1,.16,.9]);return a}));
     return{step:(t,mv,d)=>{gait(L,mv,d,.45);b.position.y=mv?Math.abs(Math.sin(d*1.6))*.08:0},shadow:.8}});
  K.camel=(g,o={})=>mover(g,o,G=>{const c='#c2a36e',L=legs(G,'camel',c,.45,1,2.3,.17),b=group(G);b.add(vmesh('camel',()=>[['sph',c,0,2.9,0,.7,.75,1.45],['sph',c,0,3.65,-.1,.5,.55,.65],['taper',c,0,3.6,1.45,.24,1.8,.24,.55,0,0],['sph',c,0,4.55,2.05,.25,.24,.5],['box','#8a2a22',0,4.2,-.1,1,.12,.9]]));
     return{step:(t,mv,d)=>{gait(L,mv,d,.4);b.position.y=mv?Math.sin(d*1.6)*.12:0},shadow:1}});
  K.sheep=(g,x,z,s=1,o={})=>{const a=mover(g,{x,z,y:o.y,ground:o.ground,face:(x*5+z)%6},G=>{const b=group(G);G.scale.setScalar(s);b.add(vmesh('sheep',()=>[['sph','#f1ece0',0,.9,0,.55,.5,.8],['sph','#d2bc96',0,1.15,.85,.25,.25,.34],['box','#4a3a2a',-.25,.25,.4,.14,.5,.14],['box','#4a3a2a',.25,.25,.4,.14,.5,.14],['box','#4a3a2a',-.25,.25,-.4,.14,.5,.14],['box','#4a3a2a',.25,.25,-.4,.14,.5,.14]]));return{step:t=>{b.rotation.x=Math.max(0,Math.sin(t*.7+x))*.12},shadow:.6}});return a};
  K.elephant=(g,o={})=>mover(g,o,G=>{const c='#8d8780',L=legs(G,'eleph',c,1.15,1.7,2.6,.6),b=group(G);
     b.add(vmesh('elephant',()=>[['sph',c,0,4,0,1.9,1.95,2.7],['sph',c,0,4.9,2.7,1.2,1.25,1.1],['box','#b8923a',0,5.9,2.7,1.5,.3,1.2],['box','#8a2a22',0,5.4,-.1,3.9,.18,3.4],['cone','#f2ecdc',-.55,3.9,3.9,.14,1.5,.14,1.9,0,0],['cone','#f2ecdc',.55,3.9,3.9,.14,1.5,.14,1.9,0,0],['taper',c,0,3,-2.7,.12,2,.12,-.3,0,0]]));
     const ears=[-1,1].map(s=>{const e=group(b);e.position.set(s*1.1,5.1,2.4);e.add(vmesh('ear',()=>[['sph','#7f7971',0,0,0,.18,1.15,.95]]));return e});
     const trunk=group(b);trunk.position.set(0,4.6,3.65);trunk.add(vmesh('trunk',()=>[['taper',c,0,-1.1,.15,.45,2.3,.45,Math.PI-.14,0,0],['taper',c,0,-2.6,.35,.28,1.2,.28,Math.PI-.4,0,0]]));
     if(o.tower!==false){const tw=group(b);tw.add(vmesh('tower',()=>[['box','#7a5230',0,6.8,-.2,2.8,2.2,2.8],['box','#6a4426',0,8.1,-1.5,3,.5,.3],['box','#6a4426',0,8.1,1.1,3,.5,.3],['box','#6a4426',-1.4,8.1,-.2,.3,.5,2.8],['box','#6a4426',1.4,8.1,-.2,.3,.5,2.8],['sph','#c9a040',0,6.9,1.25,.5,.5,.12]]));
       [-.7,.7].forEach(x=>{const s=group(tw);s.position.set(x,6.2,-.2);s.scale.setScalar(.8);s.add(vmesh('p-greek#8a2a22',()=>bodyParts(STYLE.greek,'#8a2a22')))})}
     return{step:(t,mv,d)=>{L.forEach((l,i)=>l.rotation.x=mv?Math.sin(d*.8+(i==0||i==3?0:Math.PI))*.34:0);ears[0].rotation.y=-.25-Math.sin(t*1.8)*.25;ears[1].rotation.y=.25+Math.sin(t*1.8)*.25;trunk.rotation.x=Math.sin(t*1.1)*.16;trunk.rotation.z=Math.sin(t*.8)*.1;b.position.y=mv?Math.abs(Math.sin(d*.8))*.14:0},shadow:2.4}});
  K.chariot=(g,o={})=>mover(g,o,G=>{const hs=[-.9,.9].map(x=>{const h=group(G);h.position.set(x,0,3.2);const L=legs(h,'horse','#e8e0d0',.34,.8,1.6,.15);h.add(vmesh('chorse',()=>[['sph','#e8e0d0',0,2.1,0,.55,.62,1.3],['taper','#e8e0d0',0,2.8,1.1,.28,1.4,.28,.6,0,0],['sph','#e8e0d0',0,3.4,1.65,.26,.26,.5,.35,0,0]]));return L});
     G.add(vmesh('chariot',()=>[['box','#b8861f',0,1.5,-1,2.6,.24,2],['box','#d9a62e',0,2.3,0,2.6,1.4,.2],['box','#d9a62e',-1.25,2.1,-.9,.2,1,1.8],['box','#d9a62e',1.25,2.1,-.9,.2,1,1.8],['box','#6a4426',0,1.4,1.2,.16,.16,2.6]]));
     const wh=[-1.65,1.65].map(x=>{const w=group(G);w.position.set(x,1.1,-1);w.add(vmesh('wheel',()=>[[new T.TorusGeometry(1.05,.13,6,18),'#5a4022',0,0,0,1,1,1,0,1.5708,0],['box','#6a4426',0,0,0,.14,2,.14],['box','#6a4426',0,0,0,.14,.14,2]]));return w});
     if(o.rider){const r=group(G);r.position.set(0,1.62,-1);const st=STYLE[o.rider]||STYLE.king;r.add(vmesh('p-'+o.rider+st.robe[0],()=>bodyParts(st,st.robe[0])))}
     return{step:(t,mv,d)=>{hs.forEach(L=>gait(L,mv,d,.55));wh.forEach(w=>w.rotation.x=d/1.05)},shadow:1.8}});
  K.ship=(g,o={})=>{const A=mover(g,o,G=>{const b=group(G);b.add(vmesh('ship',()=>[['sph','#7a5230',0,.7,0,1.7,1.1,4.6],['box','#6a4426',0,1.35,0,2.8,.3,7],['cyl','#5a4022',0,4.2,0,.16,6,.16],['box','#e8dfc8',0,4.8,.1,4.4,3,.16],['box','#8a2a22',0,4.8,.2,4.4,.5,.1],['cone','#6a4426',0,2.2,4.4,.4,2,.4,.5,0,0]]));return{step:t=>{b.position.y=Math.sin(t*1.5+(o.x||0))*.22;b.rotation.z=Math.sin(t*1.1+(o.z||0))*.05},shadow:1}});return A};

  /* ---------- צבא במספרו: "תמונת גוש" של 100 לוחמים, מוצבת פעמים רבות; בחזית כמה עשרות דמויות חיות ---------- */
  const blockTex={};
  const soldierBlock=(style,count)=>{const key=style+count;return blockTex[key]||(blockTex[key]=canvasTex(512,256,(c,w,h)=>{c.clearRect(0,0,w,h);const rows=5,cols=20,R=rng(count*7+style.length);
     const C=style=='jew'?['#6f5a3a','#7a4e34','#5e6444']:['#8a2a22','#7a2420','#943228'];let n=0;
     for(let r=0;r<rows&&n<count;r++)for(let i=0;i<cols&&n<count;i++,n++){const x=(i+.5)*(w/cols)+(r%2?6:-2)+(R()-.5)*4,y=44+r*46+(R()-.5)*4;
       if(style=='cavalry'){c.fillStyle='#6a4a30';c.fillRect(x-11,y+8,22,14);c.fillRect(x+6,y-2,6,14);c.fillRect(x-10,y+20,4,16);c.fillRect(x+5,y+20,4,16)}
       c.fillStyle=C[n%C.length];c.beginPath();c.moveTo(x-8,y+34);c.lineTo(x-5,y);c.lineTo(x+5,y);c.lineTo(x+8,y+34);c.fill();
       c.fillStyle='#c99a72';c.beginPath();c.arc(x,y-6,6,0,6.3);c.fill();
       c.fillStyle=style=='jew'?'#d8cdb4':'#c9a040';c.beginPath();c.arc(x,y-9,6.5,Math.PI,0);c.fill();
       c.strokeStyle='#4a3320';c.lineWidth=2;c.beginPath();c.moveTo(x+10,y+30);c.lineTo(x+10,y-24);c.stroke();
       if(style!='jew'){c.fillStyle='#b8923a';c.beginPath();c.arc(x-5,y+14,7,0,6.3);c.fill()}}}))};
  K.army=(g,o={})=>{const G=group(g),stand=o.y==null&&(o.ground!=null?!!o.ground:follow),style=o.style||'greek',n=Math.max(1,Math.round(o.n||1000)),full=Math.floor(n/100),rest=n-full*100,blocks=full+(rest?1:0);
    const BW=12,BD=4.2,cols=Math.max(1,Math.min(blocks,Math.round((o.wide||90)/BW))),inner=group(G);
    const geo=new T.PlaneGeometry(BW*.98,5.4);geo.translate(0,2.7,0);
    const mk=(count,list)=>{if(!list.length)return;const m=new T.MeshBasicMaterial({map:soldierBlock(style,count),transparent:true,alphaTest:.35,side:T.DoubleSide});const im=new T.InstancedMesh(geo,m,list.length),q=new T.Object3D();list.forEach((a,i)=>{q.position.set(a[0],0,a[1]);q.updateMatrix();im.setMatrixAt(i,q.matrix)});im.frustumCulled=false;inner.add(im);IM.push({im,list})};
    const IM=[],flags=[];
    const at=i=>[((i%cols)-(cols-1)/2)*BW,-Math.floor(i/cols)*BD-3.5];const L=[];for(let i=0;i<full;i++)L.push(at(i));mk(100,L);if(rest)mk(rest,[at(full)]);
    const rows=Math.ceil(blocks/cols);if(!stand)K.box(inner,mat(style=='jew'?'#8a7a52':'#7a5a4a',{transparent:true,opacity:.55}),0,.02,-(rows*BD)/2-1.4,cols*BW,.05,rows*BD);
    const front=o.front==null?12:o.front,live=[];anim(t=>{const r=A&&A._r?A._r(t):null,mv=!!(r&&r.moving);for(let i=0;i<live.length;i++)live[i].z=mv?Math.sin(r.d*2.4+i)*.3:0});
    var A={g:G,count:n,live,_r:null,x:o.x||0,y:stand?null:(o.y||0),z:o.z||0,face:o.face||0,_s:null};
    A.march=(pts,po={})=>{A._r=route(A.x,A.z,pts,po);A._po=po;return A};A.show=(a=0,b=1e9)=>{A._s=[a,b];return A};
    /* על קרקע משופעת: כל גוש ודגל לפי הגובה שתחתיו (מתעדכן רק כשהצבא זז) */
    let fit='';const q3=new T.Object3D(),fitGround=()=>{const key=G.position.x.toFixed(2)+','+G.position.z.toFixed(2)+','+G.rotation.y.toFixed(3);if(key==fit)return;fit=key;
      IM.forEach(({im,list})=>{list.forEach((a,i)=>{const y=Math.min(onGround(a[0]-4,a[1],inner),onGround(a[0],a[1],inner),onGround(a[0]+4,a[1],inner))+inner.position.y;q3.position.set(a[0],y,a[1]);q3.updateMatrix();im.setMatrixAt(i,q3.matrix)});im.instanceMatrix.needsUpdate=true});
      flags.forEach(f=>f.position.y=onGround(f.position.x,f.position.z,inner)+inner.position.y)};
    /* תזוזת הגוש נרשמת לפני הדמויות החיות, כדי שגובהן יחושב לפי מקומו בפריים הנוכחי */
    anim(t=>{if(A._s){G.visible=t>=A._s[0]&&t<A._s[1];if(!G.visible)return}let x=A.x,z=A.z,yaw=A.face,mv=false,d=0;if(A._r){const q=A._r(t);x=q.x;z=q.z;mv=q.moving;d=q.d;if(t>(A._po.start||0))yaw=q.yaw}
      G.position.set(x,A.y==null?0:A.y,z);G.rotation.y=yaw;inner.position.y=mv?Math.abs(Math.sin(d*2.4))*.14:0;if(stand)fitGround()});
    for(let i=0;i<front;i++){const x=((i+.5)/front-.5)*cols*BW,P=K.person(inner,{type:style=='jew'?'soldier':'greek',x,z:0,ground:stand,y:stand?null:0,hold:style=='jew'?(i%3==0?'axe':i%3==1?'fork':'spear'):['spear','shield']});live.push(P)}
    if(o.flag!==false){[-cols*BW/2-1,cols*BW/2+1].forEach(x=>flags.push(K.flag(inner,x,0,0,style=='jew'?'#2a4a8a':'#a01c1c',8)))}
    return A};

  /* ---------- על פני הדגם: שביל, כבש, מחנה, עגלה, במה צדדית ---------- */
  K.road=(g,pts,w=8,col='#c9b184',lift=.25)=>{const P=[];for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let k=0;k<n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}P.push(pts[pts.length-1]);
    const pos=[],idx=[],M2=Math.max(1,Math.ceil(w/6)),row=M2+1;
    P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;for(let j=0;j<=M2;j++){const k=(j/M2-.5)*w,x=p[0]+nx*k,z=p[1]+nz*k;pos.push(x,onGround(x,z,g)+lift,z)}});
    for(let i=0;i+1<P.length;i++)for(let j=0;j<M2;j++){const a=i*row+j,b=a+row;idx.push(a,a+1,b,b,a+1,b+1)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:lin(col),roughness:1,side:T.DoubleSide,emissive:lin(col).multiplyScalar(.08),polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));(g||root).add(m);return m};
  K.ramp=(g,a,b,w=8,o={})=>{const y0=o.y0!=null?o.y0:floorW(a[0],a[1]),y1=o.y1!=null?o.y1:floorW(b[0],b[1]),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,n=Math.max(2,Math.ceil(Math.max(Math.abs(y1-y0)/.8,L/6))),ry=Math.atan2(-dz,dx),G=group(g);
    for(let i=0;i<n;i++){const k=(i+.5)/n,x=a[0]+dx*k,z=a[1]+dz*k,top=y0+(y1-y0)*k,lo=Math.min(top-1,floorW(x,z)-2,floorW(x-dz/L*w/2,z+dx/L*w/2)-2,floorW(x+dz/L*w/2,z-dx/L*w/2)-2);K.box(G,o.col||'#b9a67c',x,lo,z,L/n+.1,top-lo,w,ry)}
    patches.push((x,z)=>{const k=((x-a[0])*dx+(z-a[1])*dz)/(L*L);if(k<0||k>1||Math.abs((x-a[0])*dz-(z-a[1])*dx)/L>w/2)return null;return y0+(y1-y0)*k});return G};
  K.camp=(g,o={})=>{const G=group(g),R=rng(o.seed||77),cx=o.x||0,cz=o.z||0,r=o.r||36,n=o.tents==null?12:o.tents,tents=[],spots=[],style=o.style||'greek';
    const ok=(x,z,d)=>!spots.some(p=>Math.hypot(p[0]-x,p[1]-z)<d)&&!(o.keep&&Math.hypot(x-o.keep[0],z-o.keep[1])<o.keep[2]);
    const spot=(r0,r1,d)=>{for(let t=0;t<40;t++){const a=R()*6.283,q=r0+Math.sqrt(R())*(r1-r0),x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q;if(ok(x,z,d)){spots.push([x,z]);return[x,z]}}return null};
    for(let i=0;i<n;i++){const p=spot(r*.3,r,8.5);if(p){const m=K.tent(G,p[0],p[1],1+R()*.5,o.col||(style=='jew'?'#b9a47c':i%3?'#c9b488':'#d8c9a4'));m.position.y=onGround(p[0],p[1],G);m.rotation.y=R()*6.283;tents.push(m)}}
    const fires=o.fires==null?2:o.fires;for(let i=0;i<fires;i++){const p=spot(0,r*.55,6);if(p){const y=onGround(p[0],p[1],G);K.fire(G,p[0],y,p[1],.9);K.smoke(G,p[0],y+2,p[1],{h:16,s:.6,n:7})}}
    const nf=o.flags==null?2:o.flags;for(let i=0;i<nf;i++){const p=spot(r*.2,r*.8,5);if(p)K.flag(G,p[0],onGround(p[0],p[1],G),p[1],style=='jew'?'#2a4a8a':'#a01c1c',9)}
    for(let i=0;i<(o.men||0);i++){const p=spot(0,r*.9,3);if(p)K.person(G,{type:style=='jew'?'soldier':'greek',x:p[0],z:p[1],ground:true,face:R()*6.283,hold:i%2?'spear':null}).act(['idle','talk','work','sit'][i%4],R()*2)}
    return{g:G,tents}};
  K.wagon=(g,o={})=>mover(g,o,G=>{const b=group(G);b.add(vmesh('prop-wagon',PROPS.wagon));
    if(o.load)b.add(vmesh('wagon-load',()=>[['sph','#b99a6a',-.6,2.1,-.8,.8,.6,1],['sph','#c9a96e',.6,2.1,.6,.8,.6,1],['sph','#a8663a',0,2.3,1.6,.5,.6,.5]]));
    let L=[];if(o.draft){const ox=o.draft=='ox',c=ox?'#6b4a2b':'#8a8178',h=group(G);h.position.set(0,0,5.4);L=legs(h,'draft',c,.4,.75,1.2,.16);
      h.add(vmesh('draft-'+o.draft,()=>{const a=[['sph',c,0,1.6,0,.65,.65,1.25],['sph',c,0,2,1.4,.34,.34,.5]];if(ox)a.push(['cone','#e8dcc0',-.35,2.4,1.4,.09,.5,.09,0,0,.8],['cone','#e8dcc0',.35,2.4,1.4,.09,.5,.09,0,0,-.8]);else a.push(['cone',c,-.14,2.45,1.3,.08,.55,.08],['cone',c,.14,2.45,1.3,.08,.55,.08]);return a}))}
    return{step:(t,mv,d)=>{if(L.length)gait(L,mv,d,.45);b.position.y=mv?Math.abs(Math.sin(d*2.2))*.05:0},shadow:1.7}});
  /* במה צדדית בתוך סצנת temple (גבוה מעל הדגם): ערכה משלה. חובה from/to, אחרת כיפתה תיראה בשמי הדגם */
  K.stage=(off=[0,3000,0],o={})=>{const G=group();G.position.set(off[0],off[1],off[2]);const S=make(G);
    if(o.sky)S.sky({kind:o.sky,r:o.r,solid:true});
    S.at=v=>[v[0]+off[0],v[1]+off[1],v[2]+off[2]];
    S.shot=s=>{if(Array.isArray(s))return s.map(S.shot);const q=Object.assign({},s);if(s.pos){q.pos=S.at(s.pos);q.tgt=S.at(s.tgt)}if(s.to){q.to={};if(s.to.pos)q.to.pos=S.at(s.to.pos);if(s.to.tgt)q.to.tgt=S.at(s.to.tgt)}if(s.orbit)q.orbit=Object.assign({},s.orbit,{at:S.at(s.orbit.at)});return q};
    const from=o.from||0,to=o.to==null?1e9:o.to;anim(t=>{G.visible=t>=from&&t<to;if(G.visible)S.run(t)});return S};

  /* ---------- מפות ---------- */
  const GEO={
   land:{box:[33.9,36.4,30.4,33.6],polys:[
     ['sea',[[33.9,30.95],[34.0,31.12],[34.25,31.22],[34.55,31.55],[34.74,32.05],[34.88,32.45],[34.96,32.82],[35.07,32.93],[35.1,33.09],[35.2,33.27],[35.37,33.55],[35.4,33.6],[33.9,33.6]]],
     ['lake',[[35.52,32.88],[35.6,32.9],[35.65,32.82],[35.6,32.71],[35.55,32.72],[35.53,32.8]]],['lake',[[35.46,31.76],[35.56,31.76],[35.58,31.45],[35.5,31.15],[35.4,31.1],[35.39,31.3],[35.45,31.5]]]],
    rivers:[[[35.62,33.25],[35.61,32.9],[35.57,32.71],[35.55,32.4],[35.54,32.1],[35.52,31.76]]],hills:[[35.4,33.0],[35.3,32.9],[35.2,32.2],[35.22,32.05],[35.2,31.9],[35.15,31.75],[35.12,31.6],[35.08,31.5],[35.75,32.3],[35.75,31.9],[35.7,31.4],[35.75,33.3]]},
   world:{box:[15,62,22,46],polys:[
     ['sea',[[15,38],[16,38],[18,40],[16,41.5],[19,40],[20,39],[21,37],[23,36.5],[23.5,38],[23,40],[26,41],[29,41],[26,39.5],[27,37],[30,36.2],[36,36.8],[36,35.5],[35,33],[34,31.2],[32,31.2],[29,31],[25,31.6],[20,31],[19,30.4],[15,32]]],
     ['sea',[[28,41.2],[29,43.5],[31,46],[38,46],[41.5,42],[39,41],[32,42]]],['sea',[[48,30],[50,30],[52,27.5],[56,27],[57,25.5],[62,25],[62,22],[59,22],[56,26],[51,24],[48,28.5]]],
     ['sea',[[47,45],[53,46],[54,40],[54,37],[50,37],[49,40]]],['sea',[[32.4,30],[34,28],[37,24],[38,22],[39.2,22],[37,26],[35,28.2],[34.6,29.4],[34,28.5],[32.8,30]]]],
    rivers:[[[31.2,31.4],[31.2,30],[31,28],[32.6,25.7],[32.9,22]],[[38,37],[40,35],[43,33.5],[47.5,30.8]],[[41,38],[43,36],[44.4,33.3],[47.5,31]]],hills:[[44,36],[47,34],[50,32],[35,38],[40,39],[22,40]]}};
  K.map=(o={},oo={})=>{const kind=o.kind||'land',D=GEO[kind],[lo0,lo1,la0,la1]=o.box||oo.box||D.box,W=o.w||oo.w||(kind=='land'?70:150),kx=W/(lo1-lo0),kz=kx*(kind=='land'?1.18:1.18),H=(la1-la0)*kz;
    const proj=(lon,lat)=>[(lon-(lo0+lo1)/2)*kx,-(lat-(la0+la1)/2)*kz];
    /* המפה ממלאת את כל החלון: השטח המצויר רחב מן התיבה המבוקשת (כל העולם העתיק / כל ארץ ישראל), בלי מסגרת. proj לא משתנה. */
    const base=kind=='world'?[8,64,22,48]:[33.8,37.2,29.3,33.9],ex=[Math.min(base[0],lo0),Math.max(base[1],lo1),Math.min(base[2],la0),Math.max(base[3],la1)],[e0,e1,e2,e3]=ex;
    const TW=kind=='world'?2048:1024,TH=Math.min(2048,Math.round(TW*((e3-e2)*kz)/((e1-e0)*kx))),px=lon=>(lon-e0)/(e1-e0)*TW,py=lat=>(e3-lat)/(e3-e2)*TH;
    const tex=canvasTex(TW,TH,(c)=>{const R=rng(kind=='land'?71:73);c.fillStyle='#c9b184';c.fillRect(0,0,TW,TH);
      for(let i=0;i<2600;i++){c.fillStyle=['rgba(150,128,82,.22)','rgba(214,196,150,.25)','rgba(120,130,70,.16)'][i%3];c.beginPath();c.arc(R()*TW,R()*TH,2+R()*9,0,6.3);c.fill()}
      const line=pts=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(px(p[0]),py(p[1])):c.moveTo(px(p[0]),py(p[1])))};
      D.hills.forEach(p=>{const x=px(p[0]),y=py(p[1]);for(let i=0;i<14;i++){const u=x+(R()-.5)*70,v=y+(R()-.5)*60;c.fillStyle='rgba(122,98,58,.45)';c.beginPath();c.moveTo(u-11,v+7);c.lineTo(u,v-9);c.lineTo(u+11,v+7);c.fill()}});
      D.polys.forEach(([k,pts])=>{line(pts);c.closePath();c.fillStyle=k=='sea'?'#5a90b2':'#4f86a8';c.fill();c.strokeStyle='#e8dcc0';c.lineWidth=3;c.stroke()});
      D.rivers.forEach(pts=>{line(pts);c.strokeStyle='#4f86a8';c.lineWidth=5;c.stroke()})});
    const q0=proj(e0,e3),q1=proj(e1,e2);
    const m=new T.Mesh(new T.PlaneGeometry(q1[0]-q0[0],q1[1]-q0[1]),new T.MeshBasicMaterial({map:tex,fog:false}));m.rotation.x=-Math.PI/2;m.position.set((q0[0]+q1[0])/2,0,(q0[1]+q1[1])/2);root.add(m);
    const api={w:W,h:H,proj};const s=W/(kind=='land'?70:150);
    /* ארץ ישראל: השטח האמיתי של מודל הארץ הקיים (src/eretz.js: אותם גבהים SRTM, אותו מרקם ואותם מיקומים). נטען ברקע; עד אז (ובלי הנתונים) מוצגת המפה השטוחה */
    /* מפת העולם: אותו שטח של העולם העתיק (src/world_terrain.js), בגובה מוגזם יותר; פני הים שטוחים */
    const wt=kind=='world'&&typeof WORLDT!='undefined';
    let relief=false;const vex=o.vex||oo.vex||(kind=='world'?14:3.5),perM=kx/(kind=='world'?111000:94000)*vex;
    let il=false;   /* במפת העולם: תחום ארץ ישראל בפירוט של דגם הארץ – כדי שההגדלה אל תוך הארץ תיראה אמיתית */
    const inIL=(lon,lat)=>lon>=33.8&&lon<=37.2&&lat>=29.3&&lat<=33.9;
    const hAt=(lon,lat)=>{if(!relief)return 0;if(wt)return .12+Math.max(0,WORLDT.elev(lat,lon),il&&inIL(lon,lat)?ERETZ.elev(lat,lon):0)*perM;const e=ERETZ.elev(lat,lon);return .18+Math.max(0,(e>0?e:e*.25)+120)*perM};
    api.height=hAt;api.at=(lon,lat)=>{const q=proj(lon,lat);return[q[0],hAt(lon,lat),q[1]]};api.onRelief=[];
    /* למנוע (han.js): התיבה שבמוקד (לזיהוי צילום מפה), כל השטח המצויר (למילוי החלון), והמרת מקום לגובה – להגדלה אל תוך מקום */
    m.userData.hanMap={W,H,x0:q0[0],x1:q1[0],z0:q0[1],z1:q1[1],at:api.at};
    /* רשת תבליט על תיבה נתונה, עם מרקם דגם הארץ */
    const patchGrid=(t,bx,y,mat)=>{const tb=ERETZ.tbox,[a0,a1,b0,b1]=bx,nx=Math.min(220,Math.max(40,Math.round((a1-a0)*70))),nz=Math.min(260,Math.max(40,Math.round((b1-b0)*70)));
      const P=new Float32Array((nx+1)*(nz+1)*3),U=new Float32Array((nx+1)*(nz+1)*2),I=[];
      for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,lon=a0+(a1-a0)*i/nx,lat=b1-(b1-b0)*j/nz,q=proj(lon,lat);P[k*3]=q[0];P[k*3+1]=y(lon,lat);P[k*3+2]=q[1];U[k*2]=(lon-tb[0])/(tb[1]-tb[0]);U[k*2+1]=(lat-tb[2])/(tb[3]-tb[2]);
        if(i<nx&&j<nz){const a=k,b=k+1,c=k+nx+1,d=c+1;I.push(a,c,b,b,c,d)}}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();
      const mesh=new T.Mesh(g,new T.MeshBasicMaterial(Object.assign({map:t,fog:false},mat)));(m.parent||root).add(mesh);return mesh};
    if(kind=='land'&&typeof ERETZ!='undefined'&&ERETZ.load&&ERETZ.texture){ERETZ.load().then(()=>ERETZ.texture()).then(t=>{
       relief=true;patchGrid(t,ex,hAt);m.visible=false;api.onRelief.forEach(f=>f())}).catch(e=>console.warn('HAN relief',e&&e.message||e))}
    if(wt)WORLDT.texture().then(t=>{relief=true;
      if(typeof ERETZ!='undefined'&&ERETZ.load&&ERETZ.texture)ERETZ.load().then(()=>ERETZ.texture()).then(t2=>{il=true;patchGrid(t2,[33.8,37.2,29.3,33.9],(lon,lat)=>hAt(lon,lat)+.04,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});api.onRelief.forEach(f=>f())}).catch(e=>console.warn('HAN israel patch',e&&e.message||e));
      const mesh=new T.Mesh(WORLDT.relief({box:ex,proj,height:hAt}),new T.MeshBasicMaterial({map:t,fog:false}));(m.parent||root).add(mesh);m.visible=false;api.onRelief.forEach(f=>f())}).catch(e=>console.warn('HAN relief',e&&e.message||e));
    api.dot=(lon,lat,name,d={})=>{const[x,z]=proj(lon,lat),G=group();anim(()=>{G.position.y=hAt(lon,lat)});const sz=(d.s||1)*s;K.cyl(G,bm(d.col||'#8a2f1a'),x,0,z,.7*sz,.6*sz);K.ball(G,bm('#ffe9a8'),x,.9*sz,z,.42*sz);const L=name?K.label(G,name,x,3*sz,z,1.8*sz,d.textCol):null;
      if(d.from)anim(t=>{G.visible=t>=d.from});return{g:G,label:L}};
    api.arrow=(pts,d={})=>{const P=pts.map(p=>{const q=proj(p[0],p[1]);return new T.Vector3(q[0],.7*s,q[1])}),curve=new T.CatmullRomCurve3(P.length>1?P:[P[0],P[0]]),wd=(d.w||.5)*s;
      const col=d.col||'#b5391f',N=48,dots=[];for(let i=0;i<=N;i++){const q=curve.getPoint(i/N),b=K.ball(null,bm(col),q.x,q.y,q.z,wd,wd*.7,wd);dots.push(b)}
      const head=put(null,new T.ConeGeometry(1,1,10),bm(col),0,0,0,wd*2.6,wd*5,wd*2.6),tok=group();
      if(d.token=='army'||d.token=='king'){for(let i=0;i<9;i++){const P1=K.person(tok,{type:d.token=='king'&&i==4?'king':'greek',x:(i%3-1)*1.1,z:(Math.floor(i/3)-1)*1.1,hold:d.token=='king'&&i==4?null:'spear'})}tok.scale.setScalar(.85*s)}
      else if(d.token=='ship'){const sh=K.ship(tok,{});tok.scale.setScalar(.55*s)}
      else if(d.token=='messenger'){K.horse(tok,{rider:'messenger'});tok.scale.setScalar(.75*s)}
      const from=d.from||0,to=d.to||from+6,up=new T.Vector3(0,1,0);
      let lifted=false;const lift=()=>{if(lifted||!relief)return;lifted=true;const inv=(x,z)=>[x/kx+(lo0+lo1)/2,-z/kz+(la0+la1)/2];curve.points.forEach(v=>{const q=inv(v.x,v.z);v.y=hAt(q[0],q[1])+.7*s});curve.updateArcLengths();dots.forEach((b,i)=>{const q=curve.getPoint(i/N),g=inv(q.x,q.z);b.position.set(q.x,Math.max(q.y,hAt(g[0],g[1])+.4*s),q.z)})};
      anim(t=>{lift();const k=seg(t,from,to),n=Math.floor(k*N);dots.forEach((b,i)=>b.visible=i<=n&&k>0);const q=curve.getPoint(k),tg=curve.getTangent(Math.min(.999,Math.max(.001,k)));head.visible=k>0;head.position.copy(q);head.quaternion.setFromUnitVectors(up,tg.normalize());
        tok.visible=!!d.token&&k>0;tok.position.set(q.x-tg.x*2*s,Math.max(.2,q.y-.5*s),q.z-tg.z*2*s);tok.rotation.y=Math.atan2(tg.x,tg.z)});return{curve}};
    api.area=(pts,d={})=>{const sh=new T.Shape();pts.forEach((p,i)=>{const q=proj(p[0],p[1]);i?sh.lineTo(q[0],-q[1]):sh.moveTo(q[0],-q[1])});const mm=new T.MeshBasicMaterial({color:lin(d.col||'#8a2f6a'),transparent:true,opacity:d.op==null?.38:d.op,depthWrite:false,depthTest:kind!='land'&&!wt,side:T.DoubleSide});
      const a=new T.Mesh(new T.ShapeGeometry(sh),mm);a.rotation.x=-Math.PI/2;a.position.y=.12+(root.children.length%17)*.004;root.add(a);let L=null;
      if(d.name){let x=0,z=0;pts.forEach(p=>{const q=proj(p[0],p[1]);x+=q[0];z+=q[1]});L=K.label(null,d.name,x/pts.length,2.2*s,z/pts.length,2*s)}
      if(d.from){anim(t=>{const k=seg(t,d.from,d.from+1.5);mm.opacity=(d.op==null?.38:d.op)*k;a.visible=k>0;if(L)L.visible=k>.5})}return{mesh:a,label:L}};
    return api};

  K.run=t=>{for(let i=0;i<anims.length;i++)anims[i](t)};
  return K}
 return{make,rng,clamp,ease,seg}})();
