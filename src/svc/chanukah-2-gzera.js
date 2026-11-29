/* ===== סיור ב: "הגזירה" – תחנות 9, 10, 11, 11א, 12, 13, 15, 15א (docs/chanukah/script.md).
   כל מה שקורה בירושלים קורה על הדגם עצמו (9, 10, 11, 11א, 12, 13, ופתיחת 15), בקואורדינטות הדגם ובנקודות של JER.
   בבמה צדדית (K.stage) רק מה שאינו נוף ירושלים: פנים בית (11), מפה וכפרים/יער/מערה (15). 15א בסצנה נפרדת. כל תנועה היא פונקציה של זמן השלב בלבד.
   בלי פגיעה בגוף, בלי צלמים, בלי כתב על חפצים; גברים ונערים בלבד. ===== */
{
const PI=Math.PI,ANY=1e9;
const lookAt=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
/* דמות שמשנה מעשה במהלך התחנה: כל קטע הוא דמות זהה הנראית רק בזמנו.
   קטע: {t, at:[x,z] או go:[[x,z],...], arrive, look:[x,z], act, hold, y} */
const actor=(K,g,o,segs)=>segs.map((s,i)=>{
 const to=i+1<segs.length?segs[i+1].t:(o.end||ANY),a=s.go?s.go[0]:s.at,face=s.look?lookAt(s.go?s.go[s.go.length-1]:a,s.look):null;
 const P=K.person(g,{type:o.type,col:o.col,x:a[0],z:a[1],y:s.y!=null?s.y:o.y!=null?o.y:(K.follow?null:0),face:face!=null?face:(s.go?lookAt(s.go[0],s.go[1]):0),hold:s.hold!==undefined?s.hold:o.hold});
 if(s.go){let L=0;for(let j=1;j<s.go.length;j++)L+=Math.hypot(s.go[j][0]-s.go[j-1][0],s.go[j][1]-s.go[j-1][1]);
  const arrive=s.arrive!=null?s.arrive:(to<ANY?to:s.t+4);P.path(s.go.slice(1),{start:s.t,speed:L/Math.max(.4,arrive-s.t),face})}
 if(s.act)P.act(s.act,s.t,to);
 if(o.scale)P.g.scale.setScalar(o.scale);
 P.show(s.t,to);return P});
/* בדגם: הרגליים על הרצפה (מדרגות) */
const onFloor=list=>list.forEach(P=>{if(P.g.visible)P.g.position.y=floorY(P.g.position.x,P.g.position.z)});
const gold=K=>K.mat('#f0c040',{metalness:.55,roughness:.34,emissive:new T.Color(.16,.1,.01)});
/* תווית שמופיעה בזמן מסוים */
const timed=(K,obj,from,to)=>K.anim(t=>{obj.visible=t>=from&&t<(to==null?ANY:to)});
const tl=(K,g,text,x,y,z,h,from,to)=>{const s=K.label(g,text,x,y,z,h);timed(K,s,from||0,to);return s};
/* חדר פתוח לצד המצלמה (+z): רצפה, קיר אחורי עם חלון, קירות צד */
const room=(K,x,z,w,d,h,col)=>{const g=K.group();g.position.set(x,0,z);
 K.box(g,'#8f7650',0,0,0,w,.25,d);K.box(g,col||'#cdb892',0,0,-d/2,w,h,1);K.box(g,'#bda67e',-w/2,0,0,1,h,d);K.box(g,'#bda67e',w/2,0,0,1,h*.55,d);
 K.box(g,K.basic('#26315c'),-w*.22,h*.5,-d/2+.52,3,2.4,.08);K.box(g,'#6b4a2b',-w*.22,h*.5-.25,-d/2+.7,3.6,.25,.4);
 K.box(g,'#6b4a2b',w*.2,h*.6,-d/2+.8,5,.2,.9);K.prop(g,'jug',w*.2-1.4,h*.6+.2,-d/2+.8,.8);K.prop(g,'pot',w*.2+1,h*.6+.2,-d/2+.8,.8);
 K.box(g,'#a8946d',0,h,-d/2,w+1,.6,1.8);return g};

/* =================== 9: כלי ההיכל נלקחים (בדגם) =================== */
HAN.scene('b-vessels',K=>{
 const root=K.group(),F=YH+.12;
 const KING='#5a2068',SERV=['#7a3a6a','#3a6a6a'];
 /* מחוץ: המלך ואנשיו עולים אל האולם */
 const outside=[];
 outside.push(...actor(K,root,{type:'king',col:KING,end:4},[{t:0,go:[[-40,-74],[-52,-63],[-68,-57.5]],arrive:4.6}]));
 [[-35,-76],[-34,-71],[-30,-79],[-29,-73]].forEach(([x,z],i)=>outside.push(...actor(K,root,{type:'official',col:SERV[i%2],hold:'sack',end:4},[{t:0,go:[[x,z],[x-14,-62-(i%2)*2],[x-30,-57.5-(i%2)*2]],arrive:4.6}])));
 tl(K,root,'המלך אנטיוכוס',-50,25,-63,1.7,0,4);
 /* בהיכל: המלך עומד סמוך לפתח */
 actor(K,root,{type:'king',col:KING,y:F,end:15.2},[
  {t:4,go:[[-85,-57.5],[-93,-60.5]],arrive:5.6,look:[-119,-57]},
  {t:6.6,at:[-93,-60.5],look:[-118,-52],act:'point'},
  {t:9,at:[-93,-60.5],look:[-119,-60],act:'talk'},
  {t:13,go:[[-93,-60.5],[-88,-58],[-74,-57.5]],arrive:15.6}]);
 /* כלים נישאים (העתקים פשוטים; הכלי של הדגם נעלם ברגע הנטילה) */
 const mk=()=>K.group(root),gm=gold(K);
 const pMen=mk();K.prop(pMen,'menorahGold',0,0,0,.8);
 const pAlt=mk();K.box(pAlt,gm,0,0,0,.9,1.7,.9);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.box(pAlt,gm,a*.36,1.7,b*.36,.18,.2,.18));K.box(pAlt,'#6a4426',0,.7,-.55,.14,.14,4);K.box(pAlt,'#6a4426',0,.7,.55,.14,.14,4);
 const pTab=mk();K.box(pTab,gm,0,.9,0,1.2,.18,2);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.box(pTab,gm,a*.45,0,b*.82,.14,.9,.14));
 const pCur=mk();K.cyl(pCur,'#6a1c2c',0,-2.6,0,.55,5.2).rotation.x=PI/2;K.box(pCur,gm,0,.35,-1.6,.9,.2,.3);K.box(pCur,gm,0,.35,1.6,.9,.2,.3);
 /* שני נושאים לכל כלי: נכנסים, מתעסקים, ויוצאים עם הכלי */
 const jobs=[
  {prop:pMen,t0:2,take:7.6,a:[-117.2,-52.4],b:[-117.2,-50],lift:1.2,col:0},
  {prop:pAlt,t0:3.5,take:9.2,a:[-113,-58.6],b:[-113,-56.4],lift:1.2,col:1},
  {prop:pTab,t0:4.5,take:10.8,a:[-117.3,-63.6],b:[-117.3,-61.4],lift:1.2,col:0},
  {prop:pCur,t0:4.8,take:12.2,a:[-124,-62.2],b:[-124,-53],lift:2.1,col:1}];
 jobs.forEach(J=>{J.who=[J.a,J.b].map((p,i)=>{const z=-57.5+(i?1.1:-1.1),vx=p[0]>-122?p[0]:-118;
   return actor(K,root,{type:'official',col:SERV[(J.col+i)%2],y:F,end:J.take+4.8},[
    {t:J.t0,go:[[-80,z],[-90,z],[-104,i?-55.5:-59.5],p],arrive:J.take-.5,look:[p[0]-3,p[1]]},
    {t:J.take-.5,at:p,look:[p[0]-3,p[1]],act:'work'},
    {t:J.take,go:[p,[vx+6,z],[-98,z],[-86,z],[-76,z]],act:'carry'}])})});
 tl(K,root,'ההיכל ריק',-120,30,-57.5,1.6,15.4);
 return c=>{const t=c.t;
  c.set(HANP.menorah,'visible',t<jobs[0].take);c.set(HANP.goldAlt,'visible',t<jobs[1].take);
  c.set(HANP.table,'visible',t<jobs[2].take);c.set(HANP.parochet,'visible',t<jobs[3].take);
  onFloor(outside);
  jobs.forEach(J=>{const on=t>=J.take&&t<J.take+4.8;J.prop.visible=on;
   if(on){const a=J.who[0][2].g.position,b=J.who[1][2].g.position;J.prop.position.set((a.x+b.x)/2,F+J.lift+Math.sin(t*7)*.05,(a.z+b.z)/2)}
   else J.prop.position.set(J.a[0],F,J.a[1])})}},{temple:true});

/* =================== 10: שלוש עשרה פרצות בסורג (בדגם) =================== */
HAN.scene('b-soreg',K=>{
 const root=K.group(),items=HANP.soreg.items,N=items.length,STEP=14/13,walkers=[];
 const OUT={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
 for(let k=1;k<=N;k++){const it=items[N-k],o=OUT[it.side]||[0,1],al=[-o[1],o[0]],tb=k*STEP,x=it.x,z=it.z;
  const P=(out,along)=>[x+o[0]*out+al[0]*along,z+o[1]*out+al[1]*along];
  /* שני פועלים של המלך מכים בסבכה מבחוץ, ונסוגים כשהקטע נשבר */
  [-1.5,1.5].forEach((d,i)=>walkers.push(...actor(K,root,{type:'greek',col:i?'#8a2a22':'#7a2420',hold:'axe'},[
    {t:0,at:P(1.9,d),look:P(0,d*.6),act:tb>3?'idle':'dig'},
    {t:Math.max(.05,tb-2.6),at:P(1.9,d),look:P(0,d*.6),act:'dig'},
    {t:tb,go:[P(1.9,d),P(6.5,d*2.6)],arrive:tb+1.1,look:P(0,0)}])));
  const dust=K.smoke(root,x,0,z,{h:6,s:.9,n:6,col:'#cbb98f'});timed(K,dust,tb-.15,tb+2.4);
  tl(K,root,String(k),x+o[0]*1,8.5,z+o[1]*1,4.2,tb);
  /* נכרים נכנסים דרך הפרצה */
  if([1,3,4,5,8,10,12].includes(k))[0,1].forEach(i=>walkers.push(...actor(K,root,{type:i?'official':'greek',col:i?'#3a6a6a':'#943228',hold:i?null:'spear'},[
    {t:tb+.9+i*.8,go:[P(9+i*2,(i-.5)*1.2),P(1,(i-.5)),P(-3.2-i*1.4,(i-.5)*2.4)],arrive:tb+5.5+i,act:'point'}])));
 }
 /* מבפנים: יהודים רואים ומצטערים */
 [[161,-50],[160,-65],[158,-57],[88,17],[80,18],[-30,17],[-60,18],[80,-133],[-45,-134]].forEach(([x,z],i)=>{
  const to=i<3?[170,-57]:z>0?[x,30]:[x,-150];
  walkers.push(...actor(K,root,{type:i%3==2?'elder':'man',col:['#4d6a8a','#7a6a4a','#5a6a52'][i%3]},[{t:0,at:[x,z],look:to,act:'idle'},{t:1.4+(i%4)*.5,at:[x,z],look:to,act:i%2?'raise':'point'},{t:5+(i%3),at:[x,z],look:to,act:'idle'}]))});
 tl(K,root,'הסורג',167,6,-30,3.4,0,3);
 tl(K,root,'שלוש עשרה פרצות',-8,48,-57,13,14.4);
 return c=>{onFloor(walkers)}},{temple:true});

/* =================== 11: הגזירות (בדגם; פנים הבתים בבמה צדדית) =================== */
HAN.scene('b-decrees',K=>{
 /* --- א. הכיכר שבעיר דוד: כרוז המלך קורא את הגזירה; מאחור בתי העיר, החקרא וההר --- */
 const HX=40,HZ=538,top=JER.floor(HX,HZ)+1.8,lo=JER.floor(HX,HZ+5)-1;
 K.box(null,'#8d7a58',HX,lo,HZ,11,top-lo,7);K.box(null,'#a39070',HX,lo,HZ+4.4,6,top-lo-.9,1.8);
 actor(K,null,{type:'official',col:'#7a3a6a',y:top,hold:'scroll'},[{t:0,at:[HX,HZ+1],look:[HX,HZ+14],act:'read'},{t:2.4,at:[HX,HZ+1],look:[HX,HZ+14],act:'raise'},{t:5.4,at:[HX,HZ+1],look:[HX,HZ+14],act:'read'}]);
 [-4.4,4.4].forEach(d=>{K.person(null,{type:'greek',x:HX+d,z:HZ,y:top,face:0,hold:['spear','shield']});K.flag(null,HX+d*1.7,null,HZ-2,'#a01c1c',11)});
 [-9,9].forEach(d=>{K.box(null,'#8d7a58',HX+d,null,HZ+7,.6,2,.6);K.torch(null,HX+d,JER.floor(HX+d,HZ+7)+2,HZ+7)});
 /* סיור יווני בשולי הכיכר */
 K.person(null,{type:'greek',x:HX-17,z:HZ+8,hold:['spear','shield']}).path([[HX-9,HZ+2],[HX-18,HZ+18]],{speed:3,pingpong:true});
 K.person(null,{type:'greek',x:HX+16,z:HZ+4,hold:['spear','shield']}).path([[HX+14,HZ+22]],{speed:2.4,pingpong:true,start:.8});
 /* אנשי העיר נאספים מן הרחובות, שומעים ומצטערים */
 [[-7,11],[-4,13.5],[-1,11.4],[2.6,13],[5.5,11],[8,13.6],[-9.6,14.4],[.6,15.6],[4.6,16],[-5,16.4],[-2.5,19],[7,18.5]].forEach(([x,z],i)=>
  actor(K,null,{type:['man','elder','man','boy'][i%4],col:['#4d6a8a','#7a6a4a','#5a6a52','#7a4a52','#6a5a7a'][i%5]},[
   {t:0,go:[[HX+x*2.1,HZ+z+10+(i%3)*2],[HX+x,HZ+z]],arrive:1.6+(i%4)*.25,look:[HX,HZ]},
   {t:2.5+(i%3)*.3,at:[HX+x,HZ+z],look:[HX,HZ],act:i%3?'idle':'talk'},
   {t:4.6+(i%4)*.25,at:[HX+x,HZ+z],look:[HX,HZ],act:i%2?'raise':'bow'}]));
 K.donkey(null,{x:HX-22,z:HZ+30,load:true}).path([[HX+20,HZ+26]],{speed:5});
 K.birds(8,34,-18,HX,HZ+10);
 tl(K,null,'גזרת המלך',HX,top+8.6,HZ,1.5,.4,6.5);
 tl(K,null,'שבת',HX+7,top+5.2,HZ+2,1.4,2.8,6.5);tl(K,null,'קידוש החודש',HX,top+6.4,HZ+1,1.4,3.8,6.5);tl(K,null,'ברית מילה',HX-7,top+5.2,HZ+2,1.4,4.8,6.5);
 /* --- ב. ראש חודש: עדים על הר המשחה רואים את הלבנה בחידושה, במערב, מעל המקדש --- */
 const sh=new T.Shape();sh.absarc(0,0,1,-PI/2,PI/2,false);sh.absellipse(0,0,.55,1,PI/2,-PI/2,true);
 const moon=new T.Mesh(new T.ShapeGeometry(sh,24),K.basic('#fff2c8',{fog:false,side:T.DoubleSide,depthWrite:false}));moon.scale.setScalar(46);moon.rotation.set(0,PI/2,-.5);K.root.add(moon);
 K.anim(t=>{moon.visible=t>=6.4&&t<8.7;moon.position.set(-1225,440+Math.min(40,Math.max(0,t-6.5)*22),-300)});
 [[1150,-37.5,'#4d6a8a'],[1149,-29.5,'#7a6a4a']].forEach(([x,z,col],i)=>actor(K,null,{type:'man',col,end:8.7},[
   {t:0,at:[x,z],look:[-1225,-300],act:'idle'},{t:6.9+i*.3,at:[x,z],look:[-1225,-300],act:'point'}]));
 tl(K,null,'ראש חודש: הלבנה בחידושה',1118,137.5,-35,1.7,6.9,8.6);
 /* ובאים להעיד לפני בית דין בעיר (מקום בית הדין משוער) */
 const BX=40,BZ=712,by=JER.floor(BX,BZ);
 K.box(null,'#7a5230',BX,by-.4,BZ,6,2,2.2);K.prop(null,'candle',BX,by+1.6,BZ,1.8);K.prop(null,'scroll',BX-1.8,by+1.6,BZ+.2,1.2);
 [[-3,-2.6],[0,-3],[3,-2.6]].forEach(([dx,dz],i)=>actor(K,null,{type:'elder',col:['#6a5c48','#51506a','#6a5c48'][i]},[{t:0,at:[BX+dx,BZ+dz],look:[BX,BZ+4],act:'sit'},{t:9.7,at:[BX+dx,BZ+dz],look:[BX,BZ+4],act:i==1?'raise':'talk'}]));
 [[-1.6,'#4d6a8a'],[1.8,'#7a6a4a']].forEach(([dx,col],i)=>actor(K,null,{type:'man',col},[
   {t:0,at:[BX+dx+8,BZ+12],look:[BX,BZ]},{t:8.6+i*.1,go:[[BX+dx+7,BZ+11],[BX+dx,BZ+3.6]],arrive:9.9+i*.2,look:[BX,BZ-3],act:'talk'}]));
 [[-10,2],[11,-3],[9,9]].forEach(([dx,dz],i)=>K.person(null,{type:i?'man':'boy',x:BX+dx,z:BZ+dz,face:lookAt([BX+dx,BZ+dz],[BX,BZ])}));
 tl(K,null,'קידוש החודש בבית דין',BX,by+8,BZ-3,1.4,8.8,10.5);
 /* --- ג–ד. פנים בתים (במה צדדית) --- */
 const S=K.stage([0,3000,0],{sky:'room',r:200,from:10.5});
 S.ground('#5a4a36',130,{patch:'#52422f'});
 /* ג. קרן השור: הפקיד מניח, האב מרחיק */
 const hx=0;room(S,hx,0,22,14,10);
 S.box(null,'#7a5230',hx-1,.25,-.5,4.4,1.4,2.4);S.box(null,'#6b4a2b',hx+6.2,3.9,-5.9,3.4,.25,1.4);
 const horn=S.prop(null,'horn',hx-1,1.65,-.5,1.5),cup=S.prop(null,'jug',hx-2.4,1.65,-.3,.9);
 const bringer=actor(S,null,{type:'official',col:'#3a6a6a',end:12.8},[{t:10.5,go:[[hx+7,11],[hx+.4,1.5]],arrive:11.2,look:[hx-1,-.5],act:'point'},{t:11.8,go:[[hx+.4,1.5],[hx+9,11]],arrive:12.8}]);
 S.box(null,'#a8794a',hx-4.6,.25,.8,1.8,.7,1.8);
 actor(S,null,{type:'boy',col:'#8a7a4a',y:.9,scale:.45},[{t:0,at:[hx-4.6,.8],look:[hx-1,0],act:'idle'},{t:11.4,at:[hx-4.6,.8],look:[hx-1,0],act:'wave'},{t:13.2,at:[hx-4.6,.8],look:[hx-3,5],act:'idle'},{t:14.2,at:[hx-4.6,.8],look:[hx-3,5],act:'cheer'}]);
 const dad=actor(S,null,{type:'man',col:'#4d6a8a'},[
  {t:0,at:[hx-8,-2],look:[hx-1,0],act:'idle'},
  {t:11.9,go:[[hx-8,-2],[hx-5,2],[hx-1,1.6]],arrive:13,look:[hx-1,-.5],act:'work'},
  {t:13.1,go:[[hx-1,1.6],[hx+3,1.4],[hx+5.6,-3.6]],arrive:14.2,look:[hx+6,-6],act:'carry'},
  {t:14.3,go:[[hx+5.6,-3.6],[hx+3,2.2],[hx-2.6,2.4],[hx-6.4,1.8]],arrive:15.2,look:[hx-4.6,.8],act:'bow'}]);
 /* מוצב בכל פריים אחרי תנועת הדמויות (נרשם אחריהן) */
 S.anim(t=>{horn.visible=t>=10.5;const carry=(P)=>{const q=P.g.position,a=P.g.rotation.y;horn.position.set(q.x+Math.sin(a)*.9,1.9,q.z+Math.cos(a)*.9)};
  if(t<11.2)carry(bringer[0]);else if(t<13.1)horn.position.set(hx-1,1.65,-.5);else if(t<14.2)carry(dad[2]);else horn.position.set(hx+6.2,4.15,-5.9);
  const k=S.ease(S.seg(t,14.7,15.3));cup.visible=t>=14.2;cup.position.set(hx-2.4-1.6*k,1.65+.35*k,-.3+1.2*k)});
 tl(S,null,'קרן השור – ממנה שתו התינוקות',hx,8.8,-4,1.05,11.3,15.6);
 /* ד. ההורים שומרים: לימוד בסתר, ונער על המשמר */
 const sx=-70;room(S,sx,0,24,15,10,'#c4ad84');
 S.box(null,'#7a5230',sx-2,.25,0,6,1.3,2.8);S.prop(null,'scroll',sx-2.4,1.55,.2,1.8);
 const light=S.group();light.position.set(sx-.2,1.55,-.4);S.prop(light,'candle',0,0,0,2.2);const fl=S.fire(light,0,.8,0,.32);
 S.anim(t=>{fl.visible=t<17.3||t>=19.4});
 actor(S,null,{type:'man',col:'#7a6a4a'},[{t:0,at:[sx-2,-2.4],look:[sx-2,2],act:'read'},{t:15.8,at:[sx-2,-2.4],look:[sx-2,2],act:'talk'},{t:17,at:[sx-2,-2.4],look:[sx+12,0],act:'point'},{t:18,at:[sx-2,-2.4],look:[sx-2,2],act:'idle'},{t:19.4,at:[sx-2,-2.4],look:[sx-2,2],act:'read'}]);
 [[-5.8,-.6,'#5a7a9a'],[-5.4,1.8,'#8a7a4a'],[1.8,1.2,'#6a8a5a']].forEach(([dx,z,col],i)=>actor(S,null,{type:'boy',col},[{t:0,at:[sx+dx,z],look:[sx-2,0],act:'sit'},{t:19.8+i*.2,at:[sx+dx,z],look:[sx-2,0],act:'talk'}]));
 actor(S,null,{type:'boy',col:'#8a7a4a'},[{t:0,at:[sx+10.2,3.4],look:[sx+22,3],act:'idle'},{t:16.6,at:[sx+10.2,3.4],look:[sx-2,-2],act:'wave'},{t:17.6,at:[sx+10.2,3.4],look:[sx+22,3],act:'idle'}]);
 tl(S,null,'לומדים בסתר',sx-2,8.6,-4,1.3,15.6);
 /* ובחוץ, ברחוב האמיתי של עיר דוד, עובר סיור */
 [[-1,846],[-4.5,839],[1,834]].forEach(([x,z],i)=>K.person(null,{type:'greek',x,z,hold:['spear','shield']}).path([[x-13,z+50]],{speed:8,start:17.2+i*.1}));
 tl(K,null,'ובחוץ עובר סיור',-3,JER.floor(-3,852)+9,852,1.5,17.4,19.2);
 return c=>{JER.clearing(c,HX,HZ+16,50);JER.clearing(c,12,592,24);JER.clearing(c,BX,BZ+4,24);JER.clearing(c,58,732,18);
  JER.clearPath(c,[[10,800],[2,832],[-16,900],[-19,916]],20)}},{temple:true,ground:true});

/* =================== 11א: אלעזר הכהן (בדגם: כיכר בעיר דוד, ומאחור החקרא, ההר והמקדש) =================== */
HAN.scene('b-elazar',K=>{
 const CX=60,CZ=820,W=(x,z)=>[CX+x,CZ+z],fl=(x,z)=>JER.floor(CX+x,CZ+z);
 K.tree(null,'palm',CX-27,CZ-8,1.3);K.tree(null,'olive',CX+27,CZ-9,1.5);K.birds(7,30,fl(0,0)+26,CX,CZ);
 /* בימת הפקיד */
 const top=fl(11,-5)+1.4,lo=fl(11,-1)-1;
 K.box(null,'#9a8566',CX+11,lo,CZ-5,10,top-lo,8);K.box(null,'#b7a37e',CX+5.4,lo,CZ-5,1.2,top-lo-.7,6);K.box(null,'#8a2a22',CX+11,top,CZ-5,7,.08,5);
 K.prop(null,'chair',CX+13,top+.05,CZ-5,1.25).rotation.y=-PI/2+.25;
 const off=[{t:0,at:W(12.8,-4.9),look:W(0,0),act:'sit'},{t:5,at:W(10,-4.2),look:W(1,0),act:'point'},{t:6.4,at:W(10,-4.2),look:W(1,0),act:'talk'},{t:10.4,at:W(10,-4.2),look:W(1,0),act:'raise'},{t:12.6,at:W(10,-4.2),look:W(1,0),act:'idle'}];
 actor(K,null,{type:'official',col:'#7a3a6a',y:top+.05},off);
 [[15,-8],[15,-1.8]].forEach(([x,z])=>{K.person(null,{type:'greek',x:CX+x,z:CZ+z,y:top,face:-PI/2,hold:['spear','shield']})});
 K.flag(null,CX+17.5,null,CZ-10,'#a01c1c',11);K.flag(null,CX+17.5,null,CZ+1,'#a01c1c',11);
 /* אלעזר יורד ברחוב אל הכיכר */
 const el={type:'elder',col:'#e8e2d2'};
 actor(K,null,el,[
  {t:0,go:[W(-17,5),W(-6,2),W(1,0)],arrive:4.2,look:W(11,-4.6)},
  {t:4.2,at:W(1,0),look:W(11,-4.6),act:'idle'},
  {t:7.6,at:W(1,0),look:W(3.4,2.2),act:'idle'},
  {t:9,at:W(1,0),look:W(-5,9),act:'talk'},
  {t:13,at:W(1,0),look:W(-3,12),act:'idle'},
  {t:14.6,at:W(1,0),look:W(-3,12),act:'raise'}]);
 tl(K,null,'אלעזר הכהן – בן תשעים',CX+1,fl(1,0)+5.4,CZ,.9,1.2);
 /* שליח הפקיד מציע לו בלחש "רק להעמיד פנים" */
 actor(K,null,{type:'man',col:'#6a5a7a'},[
  {t:0,at:W(8,2.6),look:W(1,0),act:'idle'},
  {t:5,go:[W(8,2.6),W(3.2,1.8)],arrive:6.2,look:W(1,0),act:'talk'},
  {t:8.4,at:W(3.2,1.8),look:W(1,0),act:'point'},
  {t:10,go:[W(3.2,1.8),W(8.6,3.4)],arrive:11.6,look:W(1,0)}]);
 tl(K,null,'מציעים: רק להעמיד פנים',CX+3.6,fl(3.6,1.8)+6.8,CZ+1.8,.8,6.2,9);
 tl(K,null,'אלעזר מסרב',CX-.5,fl(0,0)+6.9,CZ,.9,9.2,12.8);
 /* הצעירים מסתכלים ולומדים ממנו */
 [[-9,6],[-7,8.4],[-4.6,10],[-10.6,9.4],[-8,11.6],[-12,6.8],[-2.6,12]].forEach(([x,z],i)=>actor(K,null,{type:i%3==1?'man':'boy',col:['#5a7a9a','#8a7a4a','#6a8a5a','#4d6a8a'][i%4]},[
  {t:0,go:[W(x-8-i%3,z+4),W(x,z)],arrive:3+(i%4)*.4,look:W(1,0)},
  {t:3+(i%4)*.4,at:W(x,z),look:W(1,0),act:i%3?'idle':'talk'},
  {t:9.4,at:W(x,z),look:W(1,0),act:'idle'},
  {t:15+i*.2,go:[W(x,z),W(x+(1-x)*.2,z-z*.2)],arrive:17+i*.2,look:W(1,0)}]));
 tl(K,null,'הצעירים',CX-8,fl(-8,9.4)+6,CZ+9.4,.85,10,14);
 actor(K,null,{type:'man',col:'#7a4a52'},[{t:0,at:W(-5,-9),look:W(1,0),act:'idle'},{t:9,at:W(-5,-9),look:W(1,0),act:'talk'},{t:14.6,at:W(-5,-9),look:W(1,0),act:'bow'}]);
 actor(K,null,{type:'elder',col:'#51506a'},[{t:0,at:W(-8,-8),look:W(1,0),act:'idle'},{t:14.6,at:W(-8,-8),look:W(1,0),act:'raise'}]);
 /* עוברים ברחוב שמצפון נעצרים להביט; חייל מסייר */
 [[-30,-18,-12,-14],[30,-22,20,-15],[-24,22,-18,10]].forEach(([x0,z0,x1,z1],i)=>actor(K,null,{type:i==1?'boy':'man',col:['#5a6a52','#7a6a4a','#4d6a8a'][i]},[{t:0,go:[W(x0,z0),W(x1,z1)],arrive:5+i,look:W(1,0)}]));
 K.person(null,{type:'greek',x:CX+24,z:CZ+8,hold:['spear','shield']}).path([W(20,-22)],{speed:2.6,pingpong:true});
 K.donkey(null,{x:CX-32,z:CZ-20,load:true}).path([W(30,-26)],{speed:3.4,start:2});
 tl(K,null,'על קידוש ה\'',CX+1,fl(1,0)+9,CZ,1.4,15.2);
 return c=>{JER.clearing(c,CX,CZ,50);JER.clearing(c,66,886,30);JER.clearing(c,52,906,26)}},{temple:true,ground:true});

/* =================== 12: החקרא נבנית (בדגם) – בונים בדיוק את החקרא של הדגם, ובסוף היא עצמה עומדת =================== */
/* תיבת אבן בחומרי הדגם ובאותו מרצוף (app.js: M, scaleUV); בלי הדגם (בבדיקה) צבע דומה */
const stoneBox=(K,g,key,cx,y0,cz,w,h,d)=>{const m=typeof M!='undefined'&&M[key]?M[key]:K.mat(key=='stone'?'#c8b894':'#b9ab8c'),geo=new T.BoxGeometry(w,h,d);
 if(m.map&&typeof scaleUV=='function')scaleUV(geo,w,h,d,m.userData.tile||8);
 const o=new T.Mesh(geo,m);o.position.set(cx,y0+h/2,cz);o.receiveShadow=true;g.add(o);return o};
HAN.scene('b-akra',K=>{
 /* המידות של gAkr ב-jerusalem.js: גוף תחתון 130×50×70 מ-ay-6, ומעליו 100×24×40 */
 const root=K.group(),CX=60,CZ=420,ay=terrH(CX,CZ),y0=ay-6,mid=y0+50,top=mid+24;
 const LOW=8,NC=12,DONE=11.4,wood='#6a4a2c';
 const hAt=i=>i<=LOW?i*50/LOW:50+(i-LOW)*24/(NC-LOW);
 const courses=[];for(let i=0;i<NC;i++){const low=i<LOW,g=K.group(root),w=low?130:100,d=low?70:40;
  stoneBox(K,g,low?'stoneRaw':'stone',CX,y0+hAt(i),CZ,w,hAt(i+1)-hAt(i),d);
  K.box(g,'#8d8068',CX,y0+hAt(i+1)-.25,CZ,w+.3,.3,d+.3);courses.push(g)}                      // קו הנדבך
 /* פיגומים בצד מערב ובצד צפון: עמודים שגדלים עם הבניין, וקרשים בכל קומה */
 const sc=K.group(root),poles=[],planks=[];
 [387,400,413,426,439,452].forEach(z=>poles.push({m:K.box(sc,wood,-8.4,0,z,.9,1,.9),g:JER.floor(-8.4,z)-1}));
 [10,28,46,64,82,100,118].forEach(x=>poles.push({m:K.box(sc,wood,x,0,381.6,.9,1,.9),g:JER.floor(x,381.6)-1}));
 for(let j=1;j<=LOW;j++){const g=K.group(sc),y=y0+hAt(j)-.5;K.box(g,'#8a6438',-7,y,CZ,4,.5,70);K.box(g,'#8a6438',CX,y,383,130,.5,4);planks.push(g)}
 /* עגורן ואבן */
 const crane=K.group(root);K.box(crane,wood,0,0,0,1.6,17,1.6);K.box(crane,wood,-8,16,0,18,1.2,1.2);const rope=K.box(crane,'#d8c8a0',-16,6,0,.25,10,.25),block=K.box(crane,'#d4c7a2',-16,3,0,5,3,4);
 /* פועלים (מוגדלים מעט כדי שיראו מרחוק) */
 const worker=(i,act,hold,x,y,z)=>{const P=K.person(root,{type:i%4==3?'greek':'man',col:['#7a6a4a','#5a6a52','#6a5240','#8a2a22'][i%4],hold,x,y,z,face:i%2?PI/2:-PI/2}).act(act);P.g.scale.setScalar(1.6);return P};
 const onTop=[[20,408],[33,432],[47,414],[63,434],[74,406],[88,428],[100,410],[28,422]].map(([x,z],i)=>worker(i,i%3==2?'carry':i%2?'dig':'work',i%3==2?'stone':'hoe',x,mid,z));
 const onScaf=[394,408,422,436,448].map((z,i)=>{const P=worker(i,i%2?'work':'carry',i%2?null:'stone',-7,y0,z);P.face=PI/2;return P});
 /* על הקרקע: נושאי אבנים, ערמה, ועגלה שמביאה אבנים */
 const carriers=[0,1,2,3,4,5].map(i=>{const x=-30-(i%2)*4,z=392+i*11,P=worker(i,'carry','stone',x,null,z);P.path([[-13,z+(i%2?-6:6)]],{speed:3+i%3,pingpong:true,start:i*.3});return P});
 const stones=K.group(root);for(let i=0;i<18;i++){const x=-30+(i%3)*3.4,z=462+(Math.floor(i/3)%3)*4.4;K.box(stones,i%2?'#d4c7a2':'#b9a984',x,JER.floor(x,z)+Math.floor(i/9)*2.1-.3,z,3,2.2,3.8)}
 const wagon=K.wagon(root,{x:-18,z:530,draft:'ox',load:true,face:PI});wagon.path([[-28,478]],{speed:6,start:.4});
 const dusts=[[-9,404],[-9,444],[40,382]].map(([x,z])=>K.smoke(root,x,JER.floor(x,z),z,{h:16,s:1.1,n:7,col:'#cbb98f'}));
 /* אחרי הבנייה: משמר על המדרגה ועל הגג */
 const guards=[];
 [[8,392,34,392],[44,392,72,392],[84,392,112,392],[2,404,2,424],[2,432,2,450]].forEach(([x,z,x1,z1],i)=>{const P=K.person(root,{type:'greek',x,z,y:mid,face:x==x1?-PI/2:PI,hold:['spear','shield']});P.g.scale.setScalar(1.7);if(i!=3)P.path([[x1,z1]],{speed:2.6,pingpong:true,start:DONE});P.show(DONE+.3);guards.push(P)});
 guards[3].act('point',15.8,19);
 [[15,404],[105,404],[15,436],[105,436]].forEach(([x,z],i)=>{const P=K.person(root,{type:'greek',x,z,y:top,face:i%2?PI/2:-PI/2,hold:['spear','trumpet']});P.g.scale.setScalar(1.7);P.show(DONE+.3).act('blow',12.1,13.4)});
 const flags=K.group(root);[[12,401],[108,401],[12,439],[108,439]].forEach(([x,z])=>K.flag(flags,x,top,z,'#a01c1c',12));
 tl(K,root,'בונים מצודה',CX-20,top+22,CZ,10,.4,7);
 tl(K,root,'החקרא – מקומה משוער',CX,top+26,CZ,8,11.4,13.4);
 /* ומשם מציקים: אנשים עולים בדרך אל המקדש, חיילים יוצאים מן המצודה וחוסמים */
 const way=[];
 [[-33,448,'man','#4d6a8a','sack'],[-27,451,'elder','#6a5c48','staff'],[-30,456,'boy','#8a7a4a',null],[-36,458,'man','#5a6a52','jug'],[-24,461,'man','#7a4a52','sack']].forEach(([x,z,type,col,hold],i)=>
  way.push(...actor(K,root,{type,col,hold},[
   {t:12.8,go:[[x+5,z+4],[x,z-31]],arrive:15.9+(i%3)*.15,look:[x,300]},
   {t:16.2,at:[x,z-31],look:[x,300],act:i%2?'idle':'talk'},
   {t:17.2+(i%3)*.2,go:[[x,z-31],[x+3,z-6]],arrive:19.9}])));
 [[-7,398,-37,408],[-7,403,-31,405],[-7,408,-25,408],[-7,396,-33,401]].forEach(([x0,z0,x1,z1],i)=>
  way.push(...actor(K,root,{type:'greek',col:i%2?'#8a2a22':'#943228',hold:['spear','shield']},[
   {t:13.2,go:[[x0,z0],[x1,z1]],arrive:15.4+i*.15,look:[x1,460]},
   {t:15.8,at:[x1,z1],look:[x1,460],act:i%2?'point':'idle'},
   {t:17.2,go:[[x1,z1],[x1,z1+11]],arrive:18.8,look:[x1,460],act:'point'}])));
 [[-30,466],[-23,468]].forEach(([x,z],i)=>{K.sheep(root,x+4,z,1).path([[x,z-26]],{speed:8,start:13}).show(12.8,17.3);
  K.sheep(root,x,z-26,1).path([[x+2,z]],{speed:9,start:17.3+i*.2}).show(17.3)});
 const l1=K.label(root,'באים אל המקדש',-28,JER.floor(-28,436)+8,436,1.9),l2=K.label(root,'המשמר מציק וחוסם',-29,JER.floor(-29,406)+9.5,406,1.9);
 return c=>{const t=c.t,done=t>=DONE;
  JER.vis(c,'akra',done);
  JER.clearing(c,-20,428,36);JER.clearPath(c,[[-8,540],[-30,455],[-31,390],[-24,340]],26);JER.clearing(c,-72,482,32);
  const p=K.seg(t,.8,DONE-.2),n=Math.floor(p*NC+1e-6),yTop=y0+hAt(n);
  courses.forEach((g,i)=>g.visible=!done&&i<n);
  sc.visible=!done;poles.forEach(q=>{const h=Math.max(1,Math.min(mid,yTop)+4-q.g);q.m.scale.y=h;q.m.position.y=q.g+h/2});planks.forEach((g,j)=>g.visible=j<n&&y0+hAt(j+1)>ay+2);
  crane.visible=!done&&n>=1;crane.position.set(52,yTop,CZ-6);const lift=(Math.sin(t*1.7)+1)/2;block.position.y=2+lift*10;rope.position.y=(block.position.y+17.5)/2;rope.scale.y=Math.max(.2,14.5-block.position.y);
  onTop.forEach(P=>{P.g.visible=!done&&n>=2;P.g.position.y=yTop});
  const lv=y0+hAt(Math.max(2,Math.min(LOW,n)));onScaf.forEach((P,i)=>{P.g.visible=!done&&n>=2;P.g.position.y=i%2?lv:Math.max(y0+hAt(2),lv-12.5)});
  carriers.forEach(P=>{P.g.visible=!done});stones.visible=!done;wagon.g.visible=!done;dusts.forEach(d=>d.visible=!done);
  flags.visible=done;l1.visible=t>=13.4&&t<16.4;l2.visible=t>=16.4}},{temple:true,ground:true});

/* =================== 13: הבית המחולל (בדגם) =================== */
HAN.scene('b-desolate',K=>{
 const root=K.group(),AX=-26,AZ=-43,R=K.rng(131);
 /* כיסוי אפור היורד על ראש המזבח (בלי צלם ובלי בהמה) */
 const cover=K.group(root),cm='#77726a';
 K.box(cover,cm,AX,YA+9.36,AZ,27.2,.22,27.2);[-1,1].forEach(s=>{K.box(cover,cm,AX,YA+6.6,AZ+s*14.12,28.4,2.85,.16);K.box(cover,cm,AX+s*14.12,YA+6.6,AZ,.16,2.85,28.4)});
 const dust=K.group(root);[[-14,-14],[14,-14],[-14,14],[14,14],[14,0],[0,14]].forEach(([a,b])=>K.smoke(dust,AX+a,YA+6,AZ+b,{h:7,s:.9,n:6,col:'#b8ad96'}));
 tl(K,root,'המזבח חולל',AX,YA+16,AZ,2.6,4.6);
 /* עשן דק משרידי השערים השרופים */
 [[-116,14],[-43,14],[-27,14],[-11,14],[13,-57.5]].forEach(([x,z],i)=>K.smoke(root,x,floorY(x,z)+1,z,{h:20+i*2,s:.8,n:9,col:'#6a645c'}));
 /* העבודה בטלה: כהנים ואנשים עוזבים, והחצר מתרוקנת */
 const gone=[];
 [[-8,-30,-11,'kohen',0],[-2,-22,-11,'kohen',.8],[-5,-12,-11,'kohen',.2],[-38,-18,-43,'kohen',1.2],[-40,-8,-43,'kohen',.4],[-49,-24,-43,'elder',.9],[-47,-14,-43,'man',1.6],[3,-18,-11,'man',1.8],[-14,-8,-11,'kohen',2.4]].forEach(([x,z,gx,type,d],i)=>
  gone.push(...actor(K,root,{type,col:type=='kohen'?'#f2efe6':type=='elder'?'#6a5c48':'#4d6a8a',end:11.4},[
   {t:0,at:[x,z],look:[AX,AZ],act:i%2?'idle':'raise'},
   {t:3.6+d,at:[x,z],look:[AX,AZ],act:'bow'},
   {t:5+d,go:[[x,z],[gx,7],[gx,18],[gx+(i%3-1)*2,34]],arrive:10.4+d*.4}])));
 /* עשבים שצומחים בין המרצפות */
 const tufts=[];for(let i=0;i<42;i++){let x=-6+R()*16,z=-60+R()*56;if(i%2){x=-58+R()*52;z=-22+R()*30;if(x>-34&&x<-18)x-=18}
  const g=K.group(root);g.position.set(x,floorY(x,z),z);for(let k=0;k<3;k++){const m=K.cone(g,k==1?'#7a8a34':'#5f6b2e',(k-1)*.5,0,(k%2)*.35,.2,1.4+R()*1.2,5);m.rotation.z=(k-1)*.28}tufts.push([g,2+R()*8])}
 /* עלים יבשים נסחפים ברוח */
 const leaves=[];for(let i=0;i<46;i++)leaves.push({m:K.box(root,i%2?'#9a7a34':'#7a6a30',0,0,0,.55,.07,.4),x:-60+R()*72,z:-100+R()*108,v:2+R()*3,ph:R()*6});
 K.anim(t=>leaves.forEach(L=>{let x=L.x+t*L.v;x=-62+((x+62)%74+74)%74;const z=L.z+Math.sin(t*.9+L.ph)*3,y=floorY(x,z)+.15+Math.max(0,Math.sin(t*1.7+L.ph))*1.6;L.m.position.set(x,y,z);L.m.rotation.set(t*L.v+L.ph,L.ph+t,0)}));
 /* עורבים מעל החצר הריקה */
 const crows=[];for(let i=0;i<9;i++){const g=K.group(root),w=[-1,1].map(s=>{const p=K.group(g);K.box(p,'#26242a',s*.9,0,0,1.8,.1,.8);return p});K.ball(g,'#26242a',0,0,0,.35,.3,.8);crows.push({g,w,r:12+R()*24,y:YA+14+R()*18,v:(.2+R()*.18)*(i%2?1:-1),ph:R()*6})}
 K.anim(t=>crows.forEach(b=>{const a=t*b.v+b.ph;b.g.position.set(AX+Math.cos(a)*b.r,b.y+Math.sin(t*.7+b.ph)*1.5,AZ+Math.sin(a)*b.r);b.g.rotation.y=Math.atan2(-Math.sin(a)*b.v,Math.cos(a)*b.v);const f=Math.sin(t*7+b.ph)*.55;b.w[0].rotation.z=f;b.w[1].rotation.z=-f}));
 tl(K,root,'שוממה: אין עבודה ואין איש',AX,YA+34,AZ,5,11.6);
 return c=>{const t=c.t,k=K.ease(K.seg(t,1,4.4));
  cover.visible=t>=1;cover.position.y=(1-k)*15;
  dust.visible=t>=4.1&&t<7;
  tufts.forEach(a=>{const g=K.ease(K.seg(t,a[1],a[1]+5));a[0].visible=g>0;a[0].scale.setScalar(.15+.95*g)});
  onFloor(gone)}},{temple:true});

/* =================== 15: להרים ולמערות (הפתיחה בדגם; המפה, הכפרים, היער והמערה בבמה צדדית) =================== */
HAN.scene('b-hills',K=>{
 /* --- א. ירושלים: המשפחות (אבות ובנים) יוצאות בפתח שבחומת עיר דוד המערבית (פתיחה זמנית) ועולות אל ההר --- */
 const GX=-180,GZ=1000,gy=JER.floor(GX,GZ);
 [-10.5,10.5].forEach(d=>{K.box(null,'#6a4a2c',GX+7,gy-1.5,GZ+d,8,14,.9);K.box(null,'#4a3320',GX+7,gy+3,GZ+d,8.1,.6,1);K.box(null,'#4a3320',GX+7,gy+9,GZ+d,8.1,.6,1)});
 const routes=[
  [[-204,998],[-234,984],[-292,948]],
  [[-176,1000],[-198,999],[-232,1004],[-296,1016]],
  [[-146,1000],[-182,1000],[-212,992],[-266,950]],
  [[-114,996],[-148,1000],[-184,1000],[-214,1004],[-272,1034]]];
 routes.forEach((r,f)=>{const cols=[['#4d6a8a','#5a7a9a','#8a7a4a'],['#7a6a4a','#6a8a5a','#5a7a9a'],['#7a4a52','#8a7a4a','#6a8a5a'],['#5a6a52','#5a7a9a','#8a7a4a']][f];
  ['man','boy','boy'].forEach((type,i)=>{const side=(i-1)*1.3,x0=r[0][0]+i*3.4,z0=r[0][1]+side;
   K.person(null,{type,col:cols[i],x:x0,z:z0,hold:i==0?'staff':i==1?'sack':null}).path(r.slice(1).map(p=>[p[0]+i*1.2,p[1]+side]),{speed:8.5-i*.3,start:i*.15})});
  if(f%2)K.donkey(null,{x:r[0][0]+11,z:r[0][1],face:-PI/2,load:true}).path(r.slice(1),{speed:8})});
 [[-262,962],[-270,968],[-256,1052],[-264,1046],[-300,985]].forEach(([x,z])=>K.sheep(null,x,z,1.2));
 /* החקרא של הדגם, ועליה משמר */
 const roof=terrH(60,420)+68;
 [[20,404,28,52],[100,436,92,64]].forEach(([x,z,x0,x1],i)=>{K.flag(null,x,roof,z,'#a01c1c',14);const P=K.person(null,{type:'greek',x:x0,z,y:roof,face:-PI/2,hold:['spear','shield']});P.g.scale.setScalar(2);P.path([[x1,z]],{speed:3,pingpong:true,start:i})});
 K.birds(8,44,gy+62,-190,990);
 tl(K,null,'ירושלים',-150,gy+36,985,4.5,.3,6);
 tl(K,null,'יוצאים מן העיר',-212,gy+16,998,2.4,3.2,6);
 /* --- ב. מפה: מירושלים אל ההרים. השטח האמיתי של מודל הארץ (K.map land), מוגדל על יהודה --- */
 const MK=K.stage([0,3000,0],{sky:'dawn',r:300,from:6,to:10}),M=MK.map({kind:'land',box:[34.65,35.75,31.4,32.2],w:60});
 const J=[35.2345,31.7785],MD=[35.101,31.851];                    /* ירושלים ומודיעים: כמו ברשימת המקומות של src/eretz.js */
 M.dot(J[0],J[1],'ירושלים',{s:1.6});M.dot(MD[0],MD[1],'מודיעים',{from:6.8,s:1.4});M.dot(35.10,31.59,'הרי יהודה',{from:7.4,s:1.4,col:'#4a6a2a'});M.dot(35.36,31.66,'מדבר יהודה',{from:8.1,s:1.4,col:'#6a4a2a'});
 /* החצים: נקודות צפופות, כדי שיעלו וירדו עם ההרים */
 const via=(m,d)=>{const o=[];for(let i=0;i<=12;i++){const u=i/12;o.push([0,1].map(k=>(1-u)*(1-u)*J[k]+2*u*(1-u)*(2*m[k]-(J[k]+d[k])/2)+u*u*d[k]))}return o};
 M.arrow(via([35.18,31.84],[35.105,31.85]),{col:'#2f5a8a',w:.75,from:6.2,to:7.8});
 M.arrow(via([35.17,31.69],[35.11,31.6]),{col:'#2f5a8a',w:.75,from:6.5,to:8.4});
 M.arrow(via([35.3,31.74],[35.36,31.67]),{col:'#2f5a8a',w:.75,from:6.9,to:9});
 M.arrow(via([35.22,31.92],[35.2,32.02]),{col:'#2f5a8a',w:.75,from:7.3,to:9.4});
 const m0=M.proj(0,0),m1=M.proj(1,1),mapY=(x,z)=>M.height((x-m0[0])/(m1[0]-m0[0]),(z-m0[1])/(m1[1]-m0[1])),walkers=[];
 [[35.105,31.85],[35.11,31.6],[35.36,31.67]].forEach((d,i)=>{const a=M.proj(J[0],J[1]),b=M.proj(d[0],d[1]);for(let j=0;j<3;j++){const P=MK.person(null,{type:j?'boy':'man',x:a[0]+j*.6,z:a[1]+j*.6,y:0});P.g.scale.setScalar(j?.65:.85);P.path([[b[0]+(j-1)*1.3,b[1]+1.5]],{speed:Math.hypot(b[0]-a[0],b[1]-a[1])/2.6,start:6.2+i*.3+j*.2});P.show(6.2+i*.3);walkers.push(P)}});
 /* יישובים ברקע (בלי שמות), במקומם ברשימת eretz.js: חברון, בית לחם, תקוע, עמאוס, יריחו, גזר */
 [[35.0998,31.5326],[35.2,31.704],[35.2294,31.6347],[34.9906,31.8394],[35.4411,31.8686],[34.92,31.86]].forEach(p=>{const q=M.proj(p[0],p[1]),G=MK.group();G.position.set(q[0],0,q[1]);MK.box(G,'#efe4c8',0,-.4,0,.8,1.9,.7);MK.box(G,'#8a6a42',0,1.5,0,1,.3,.9);MK.anim(()=>{G.position.y=M.height(p[0],p[1])})});
 /* --- ג. בכפרים, בהרים, ביער ובמערה (הרחק מן העיר) --- */
 const V=K.stage([0,3000,0],{sky:'dawn',r:540,from:10});
 V.ground('#a89363',420,{patch:'#8f8a52'});
 [[-95,-95,45,40],[-45,-115,55,48],[10,-100,48,36],[55,-120,60,50],[120,-85,50,38],[150,-20,45,34],[-130,-30,40,30],[130,60,38,26],[-100,80,36,22]].forEach(([x,z,r,h],i)=>V.mountain(null,x,z,r,h,i%2?'#9c8a5e':'#87825a'));
 /* הדרך */
 [[-30,1,34,6,0],[0,0,28,5,.12],[24,-4,24,5,.28],[46,-9,22,5,.1],[12,10,5,16,.2]].forEach(([x,z,w,d,ry])=>V.flat(null,'#c6ae7c',x,.03,z,w,d,ry));
 /* כפר */
 [[-14,-22,7,6,5],[-3,-27,8,6,4],[8,-22,6,6,5],[-9,-35,6,5,4],[4,-37,7,6,5]].forEach(([x,z,w,d,h],i)=>V.house(null,x,z,w,d,h,{ry:(i%3-1)*.3,col:i%2?'#c9b48c':'#d3c19c'}));
 V.prop(null,'well',-1,0,-17,1);[[-18,-16],[13,-28],[-21,-30]].forEach(([x,z])=>V.tree(null,'olive',x,z,1.3));
 [[-5,-17],[3,-18]].forEach(([x,z],i)=>V.person(null,{type:i?'man':'elder',x,z,face:i?-.8:.3}).act('wave',11,13.5).act('talk',13.5));
 /* יער */
 const R=V.rng(151);for(let i=0;i<38;i++){const x=19+R()*20,z=-34+R()*24;V.tree(null,i%3==0?'cypress':'olive',x,z,1+R()*.7)}
 /* מערה בהר */
 const cx=58,cz=-26;V.mountain(null,cx+2,cz-28,24,28,'#8c7d58');
 [[-6,1,0,3.4,4.6],[6,1,0,3.6,4.4],[-4.2,6,0,3.4,2.6],[4.2,6,0,3.4,2.8],[0,8,0,5,2.4],[-10,.5,1,4,3],[10,.5,1,4,3.4],[0,10.5,-2,7,3]].forEach(([a,y,b,rx,ry])=>V.ball(null,'#8f8064',cx+a,y,cz+b,rx,ry,4));
 V.box(null,V.basic('#120d09'),cx,0,cz-1.4,8.4,6.4,1);V.rocks(null,14,cx,cz+5,22,.9);
 V.fire(null,cx+2.6,0,cz-.4,.5);V.smoke(null,cx+2.6,1,cz-.4,{h:9,s:.4,n:6});
 V.birds(7,30,22);V.grass(null,260,-40,70,8,34);
 [[22,14],[26,17],[19,18],[25,12],[-16,16],[-20,19]].forEach(([x,z])=>V.sheep(null,x,z,1.1));
 /* המשפחות מגיעות ומתפזרות */
 const vr=[
  {t:8.4,end:[-3,-14],pts:[[-30,1],[-14,-2],[-8,-12]],a:12.6},
  {t:9.2,end:[16,-46],pts:[[-26,0],[-2,-3],[12.5,-14],[16,-31]],a:15},
  {t:9.6,end:[28,-18],pts:[[-22,1],[4,0],[18,-5]],a:13.8},
  {t:10.2,end:[cx,cz],pts:[[-18,1],[10,0],[32,-6],[48,-14],[cx-2,cz+7]],a:16.6},
  {t:9,end:[cx,cz],pts:[[-8,2],[16,0],[36,-7],[50,-15],[cx+3,cz+6]],a:15.2}];
 vr.forEach((r,f)=>{const cols=[['#4d6a8a','#5a7a9a','#8a7a4a'],['#7a6a4a','#6a8a5a','#5a7a9a'],['#7a4a52','#8a7a4a','#6a8a5a']][f%3];
  ['man','boy','boy'].forEach((type,i)=>{const side=(i-1)*1.1,pts=r.pts.map(p=>[p[0]+side*.5,p[1]+side]),last=r.pts[r.pts.length-1];pts.push([last[0]+(i-1)*1.8,last[1]-1.5+i*.4]);
   actor(V,null,{type,col:cols[i],hold:i==0?'staff':i==1?'sack':null},[{t:r.t+i*.35,go:pts,arrive:r.a+i*.3,look:r.end,act:i==0&&f%2?'point':null}])});
  if(f==0||f==3){const a=[r.pts[0][0]-3,r.pts[0][1]],q=r.pts.slice(1,-1).concat([[r.pts[r.pts.length-1][0]-4,r.pts[r.pts.length-1][1]+3]]);let L=0,p=a;q.forEach(n=>{L+=Math.hypot(n[0]-p[0],n[1]-p[1]);p=n});
   V.donkey(null,{x:a[0],z:a[1],face:PI/2,load:true}).path(q,{speed:L/(r.a-r.t),start:r.t+.8}).show(r.t+.8)}});
 /* ליד פי המערה יושבים ולומדים: כדי לשמור על המצוות */
 actor(V,null,{type:'elder',col:'#e8e2d2',end:99},[{t:15,at:[cx+7,cz+4],look:[cx+10,cz+8],act:'read'}]);
 [[cx+9.4,cz+6.4],[cx+11,cz+3.6]].forEach(([x,z],i)=>actor(V,null,{type:'boy',col:i?'#6a8a5a':'#5a7a9a',end:99},[{t:15+i*.3,at:[x,z],look:[cx+7,cz+4],act:'sit'}]));
 tl(V,null,'לכפרים',-5,11,-27,2,10.2);tl(V,null,'להרים',10,24,-62,3,11.2);tl(V,null,'ליערות',29,11.5,-22,2,12.4);tl(V,null,'ולמערות',cx,15,cz,2,13.8);
 return c=>{const t=c.t;
  JER.openWall(c,GX,GZ,18,'codWall');JER.clearPath(c,[[-70,985],[-112,996],[GX,GZ],[-215,1000]],16);
  if(t>=6&&t<10)walkers.forEach(P=>{if(P.g.visible){const p=P.g.position;p.y+=mapY(p.x,p.z)+.1}})}},{temple:true,ground:true});

/* =================== 15א: במערה =================== */
HAN.scene('b-cave',K=>{
 K.sky({kind:'cave'});
 /* ---- פנים המערה: כיפת סלע, הפתח למזרח (+x) ---- */
 K.cyl(null,'#4a3a28',0,-1,0,24,1,28);
 const R=K.rng(151),rock=K.mat('#5a4530',{side:T.BackSide,flatShading:true,roughness:1});
 [[0,PI*2,0,1.15,40,11],[PI+.34,PI*2-.68,1.15,PI/2-1.15,36,4]].forEach(([ps,pl,ts,tl2,ws,hs])=>{const geo=new T.SphereGeometry(1,ws,hs,ps,pl,ts,tl2),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.07*Math.sin(x*11+y*7)*Math.cos(z*13+y*5);p.setXYZ(i,x*k,y*k,z*k)}
  geo.computeVertexNormals();const shell=new T.Mesh(geo,rock);shell.scale.set(23,17,19);K.root.add(shell)});
 for(let i=0;i<30;i++){const a=.55+i/29*(PI*2-1.1),r=17+R()*2.5;K.ball(null,i%2?'#6a5238':'#54402c',Math.cos(a)*r*1.1,.6+R(),Math.sin(a)*r*.88,2+R()*2.4,1.6+R()*3,2+R()*2)}
 [[-12,13,-6],[-4,15.4,4],[7,14.6,-5],[2,16,0],[-9,13.6,8]].forEach(([x,y,z])=>K.cone(null,'#4a3826',x,y-2.6,z,1,3.4,6).rotation.x=PI);
 /* אור היום בפתח, וצללי החוץ */
 const glow=new T.Mesh(new T.CircleGeometry(7,20),K.basic('#f3dcae',{fog:false,side:T.DoubleSide}));glow.position.set(23.4,2,0);glow.rotation.y=-PI/2;K.root.add(glow);
 [[22,0,-7.4,3.4,6],[22,0,7.4,3.4,6],[22,9.6,0,3,3]].forEach(([x,y,z,rx,ry])=>K.ball(null,'#4a3826',x,y,z,rx,ry,3.6));
 /* שולחן, נרות שבת ומגילה */
 K.box(null,'#6a4a2c',-3,0,-1,5,1.2,2.6);K.prop(null,'scroll',-3.4,1.2,-.8,1.6);
 [-.9,-4.9].forEach(x=>{K.prop(null,'candle',x,1.2,-1.4,2.2);K.fire(null,x,2.1,-1.4,.34)});
 [[-14,-6],[9,-12]].forEach(([x,z])=>{K.box(null,'#6a5238',x,0,z,1.4,2.2,1.4);K.torch(null,x,2.2,z)});
 [[-12,6,'jug'],[-10.6,7.4,'sack'],[-13.6,3.6,'sack'],[6,-10,'jug'],[7.6,-9,'pot'],[-8,-10,'sack']].forEach(([x,z,k])=>K.prop(null,k,x,0,z,1.3));
 /* האב ובניו, ועוד אבות ובנים */
 const stay=(type,col,x,z,look,first,more)=>actor(K,null,{type,col},[
  {t:0,at:[x,z],look,act:first},
  ...(more||[]),
  {t:13.2+Math.abs(x%1.3),at:[x,z],look:[24,0],act:'idle'},
  {t:18.2+Math.abs(z%1.1),at:[x,z],look,act:first}]);
 stay('man','#4d6a8a',-3,-3.4,[-3,2],'read',[{t:7,at:[-3,-3.4],look:[-3,2],act:'talk'}]);
 [[-6.6,.6,'#5a7a9a'],[-3.8,2.2,'#8a7a4a'],[-.4,1.4,'#6a8a5a'],[.8,-1.6,'#5a7a9a']].forEach(([x,z,col],i)=>stay('boy',col,x,z,[-3,-1.6],'sit',i==1?[{t:7.6,at:[x,z],look:[-3,-1.6],act:'talk'}]:null));
 [[-11,-3,'man','#7a6a4a'],[-10,1,'elder','#51506a'],[-7.4,-7,'man','#5a6a52'],[2.6,-7,'man','#7a4a52'],[4.4,-5.4,'boy','#8a7a4a'],[-8,6,'man','#6a5a7a'],[-5.8,7.4,'boy','#6a8a5a'],[3,7,'man','#4d6a8a']].forEach(([x,z,type,col],i)=>stay(type,col,x,z,[-3,-1],i%4==0?'read':'sit'));
 actor(K,null,{type:'elder',col:'#e8e2d2'},[
  {t:0,at:[2,3],look:[-3,0],act:'sit'},
  {t:13.1,go:[[2,3],[10,1]],arrive:14.5,look:[24,0],act:'talk'},
  {t:16.4,at:[10,1],look:[24,0],act:'raise'},
  {t:18.6,go:[[10,1],[1,2.6]],arrive:20.4,look:[-3,0],act:'sit'}]);
 tl(K,null,'שבת במערה',-3,7.4,-2,1.1,4.4,9.4);
 tl(K,null,'לא יעברו על מצוות מלכו של עולם',7,8,0,.8,14.2,18.2);
 tl(K,null,'נהרגו על קדושת השם',-3,7.6,-2,1.15,19);
 /* ---- בחוץ (בצד): פי המערה, המלשין והחיילים ---- */
 const X=200,out=K.group();
 const sg=new T.SphereGeometry(92,24,12),sp=sg.attributes.position,col=new Float32Array(sp.count*3),lo=new T.Color('#e7d9b8').convertSRGBToLinear(),hi=new T.Color('#6f9ccc').convertSRGBToLinear(),cc=new T.Color();
 for(let i=0;i<sp.count;i++){cc.copy(lo).lerp(hi,K.clamp(sp.getY(i)/60));col.set([cc.r,cc.g,cc.b],i*3)}sg.setAttribute('color',new T.BufferAttribute(col,3));
 const dome=new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false}));dome.position.set(X,0,0);out.add(dome);
 K.cyl(out,'#a89468',X,-1.6,0,90,1.6,40);
 /* המצוק: פי המערה פונה לדרום (+z) */
 K.mountain(out,X-24,-24,22,34,'#8c7d58');K.mountain(out,X+24,-26,24,30,'#9c8a5e');K.mountain(out,X,-48,28,40,'#857656');
 [[-8,2,-12,4.6,6],[8,2,-12,4.6,6.4],[-6,9,-12.6,5,4],[6,9,-12.6,5,4.4],[0,12,-13,7,4],[-14,1,-11,5,4],[14,1,-11,5,5],[0,16,-17,10,5]].forEach(([x,y,z,rx,ry])=>K.ball(out,'#8f7d5c',X+x,y,z,rx,ry,5));
 K.box(out,K.basic('#140e08'),X,0,-14,9.6,8.4,1);K.rocks(out,16,X-12,2,12,1.3);K.rocks(out,8,X+19,-5,8,1);
 [[-22,6],[22,4],[-28,-4]].forEach(([x,z])=>K.tree(out,'olive',X+x,z,1.4));K.grass(out,90,X-30,X+30,4,24);
 /* נכנסים אל המערה */
 [['man','#4d6a8a','sack'],['boy','#5a7a9a',null],['man','#7a6a4a','jug'],['boy','#8a7a4a','sack'],['elder','#51506a','staff'],['boy','#6a8a5a',null]].forEach(([type,col2,hold],i)=>
  actor(K,out,{type,col:col2,hold,end:3.6+i*.12},[{t:0,go:[[X+6+i*1.9,5+i*1.5],[X+1,-4],[X+(i%2?1:-1),-13]],arrive:3+i*.28}]));
 /* המלשין מסתתר, רואה, ומביא את החיילים */
 actor(K,out,{type:'man',col:'#3a3430'},[
  {t:0,at:[X-14,4.6],look:[X,-12],act:'kneel'},
  {t:2.8,at:[X-14,4.6],look:[X,-12],act:'point'},
  {t:9.4,go:[[X-14,4.6],[X-15,10]],arrive:10.2,look:[X-30,16],act:'wave'},
  {t:10.6,at:[X-15,10],look:[X,-12],act:'point'}]);
 tl(K,out,'מלשין',X-14.6,5.4,7,.9,9.6,13.2);
 [[0,0],[1,1.8],[2,-1.8],[3,.6],[4,-1],[5,2.4]].forEach(([i,d])=>actor(K,out,{type:'greek',col:i%2?'#8a2a22':'#943228',hold:['spear','shield']},[
  {t:9.2,go:[[X-30-i*1.6,16+d],[X-12+i*3.2,6+(i%2)*2.6]],arrive:11.4+i*.1,look:[X,-12]}]));
 actor(K,out,{type:'official',col:'#7a3a6a'},[{t:9.2,go:[[X-33,14],[X-2,1.6]],arrive:11.6,look:[X,-12],act:'wave'}]);
 tl(K,out,'קוראים להם לצאת',X-1,6.8,0,1,11.6,13.2)});

/* =================== הסיור =================== */
/* תחנות בדגם עצמו: אחרי רגע חיתוך אל הצילום הראשון, כדי שהמצלמה לא תטוס דרך קירות מהתחנה הקודמת */
const cut=list=>[{t:0,pos:list[0].pos,tgt:list[0].tgt},Object.assign({},list[0],{t:.05}),...list.slice(1)];
HAN.tour({id:'chan-b-gzera',name:'הגזירה',src:'משנה מידות ב:ג · בראשית רבה ב:ד · "ימי החנוכה בהלכה ובאגדה" · קדמוניות יב',steps:[
 {n:'9',title:'כלי הקודש נלקחים',text:'המלך לקח את כלי הזהב של בית המקדש. ההיכל נשאר ריק.',
  src:'קדמוניות יב,ה,ד · "ימי החנוכה" עמ\' 25, 38',codes:['ב25','י6','ב38'],
  card:['המנורה, מזבח הזהב, השולחן והפרוכות (קדמוניות)','בחוברת: במקום אחד נלקח הכול, ובמקום אחר רק המנורה','המקורות חלוקים'],
  tag:'🏺 הכלים נלקחים',dur:19,era:'T4',state:{altar:'normal',soreg:'whole',menorah:'gold',table:1,goldAlt:1,parochet:1},scene:'b-vessels',
  cam:cut([{t:0,pos:[-28,37,-95],tgt:[-58,24,-64],to:{pos:[-40,34,-86],tgt:[-70,25,-58]}},
       {t:4,pos:[-105,30.5,-54],tgt:[-91,24.5,-59.5],to:{pos:[-103,30,-55]}},
       {t:7,pos:[-101.5,31,-57.5],tgt:[-119.5,23,-57.5],to:{pos:[-104,30,-57.5]}},
       {t:15,pos:[-102,30.5,-54],tgt:[-121,24.5,-58],to:{pos:[-108,28.5,-58],tgt:[-125,24.5,-57.5]}}])},
 {n:'10',title:'שלוש עשרה פרצות',text:'סביב המקדש עמדה גדר נמוכה, הסורג. מלכי יוון פרצו בו שלוש עשרה פרצות, מול השערים, כדי להראות שגם נכרים נכנסים.',
  src:'משנה מידות ב:ג · "ימי החנוכה" עמ\' 27, 39',codes:['ב27','ב39','ח10'],
  card:['הסורג: גדר עץ, גובהה עשרה טפחים (משנה)','13 פרצות "שפרצום מלכי יון" (משנה מידות ב:ג)','מקומן מול השערים לפי החוברת; בדגם משוער'],
  tag:'🧱 פרצות בסורג',dur:17.5,count:{label:'פרצות',to:13},era:'T4',state:{altar:'normal',soreg:'breaking'},scene:'b-soreg',
  cam:cut([{t:0,pos:[203,22,-30],tgt:[167,2,-57],to:{pos:[194,17,-40]}},
       {t:2.1,pos:[112,46,100],tgt:[70,2,25],to:{pos:[-80,46,102],tgt:[-90,2,25]}},
       {t:7.1,pos:[115,46,-222],tgt:[70,2,-138],to:{pos:[-165,46,-218],tgt:[-150,2,-138]}},
       {t:14.4,orbit:{at:[-6,0,-57],r:250,h:175,from:55,to:80}}])},
 {n:'11',title:'הגזירות',text:'המלך גזר לעזוב את התורה, ובמיוחד לבטל את השבת, את קידוש החודש ואת ברית המילה. בלי קידוש החודש אין חגים. גם ציוה לכתוב דברי כפירה על קרן השור, שממנה שתו התינוקות. ההורים שמרו על ילדיהם.',
  src:'בראשית רבה ב:ד · מגילת תענית · "ימי החנוכה" עמ\' 25–27, 57–58, 76–78',codes:['ב25','ב26','ב27','ב57','ב58','ב76','ב77','ב78','ח17','ח18'],
  card:['שלוש גזירות: שבת, קידוש החודש, ברית מילה','בלי קביעת החודש אין יודעים מתי חל החג','למה קרן השור? ממנה שתו התינוקות, ורצו להרגילם בכפירה מקטנותם','המקומות בעיר ובית הדין: משוער'],
  tag:'📜 הגזירות',dur:21.5,era:'T4',hour:17.6,scene:'b-decrees',
  cam:cut([{t:0,pos:[8,-42,600],tgt:[36,-48,545],to:{pos:[15,-43,590]}},
       {t:3.2,pos:[26,-44,570],tgt:[41,-50,538],to:{pos:[31,-46,563]}},
       {t:6.5,pos:[1176,138,-33],tgt:[1076,129,-37],to:{pos:[1170,136.5,-33]}},
       {t:8.6,pos:[60,-76,734],tgt:[38,-81.5,711],to:{pos:[54,-77.5,727]}},
       {t:10.5,pos:[3,3010,19],tgt:[0,3003,-1],to:{pos:[0,3007.5,13],tgt:[-.5,3002.6,-1]}},
       {t:15.6,pos:[-64,3012,23],tgt:[-69,3003,0],to:{pos:[-68,3010,19],tgt:[-70,3002.8,0]}},
       {t:17.3,pos:[-18,-112,903],tgt:[-3,-113,853],to:{pos:[-16,-111.5,897]}},
       {t:19.2,pos:[-67,3008.5,15],tgt:[-71,3002.6,-.5],to:{pos:[-70,3007.5,12]}}])},
 {n:'11א',title:'אלעזר הכהן',text:"אלעזר הכהן, בן תשעים, נדרש לעבור על התורה. הציעו לו רק להעמיד פנים, והוא סירב, כדי שהצעירים לא ילמדו ממנו לעזוב. הוא מסר את נפשו על קידוש ה'.",
  src:'"ימי החנוכה בהלכה ובאגדה" עמ\' 27–28',codes:['ב27','ב28'],
  card:['אלעזר "שר הכהנים", בן תשעים','מקור הסיפור: ספר יוסיפון, כפי שהובא בחוברת','לבוש ומקום המעמד: משוער'],
  tag:'✨ קידוש השם',dur:19,era:'T4',hour:10,scene:'b-elazar',
  cam:cut([{t:0,pos:[68,-87,890],tgt:[51,-96,806],to:{pos:[64,-92,866],tgt:[55,-99.5,812]}},
       {t:5,pos:[64,-98,834],tgt:[62.5,-102,819.5],to:{pos:[64,-98.5,832]}},
       {t:9.6,pos:[68,-97,818],tgt:[55,-103,826.5],to:{pos:[67,-98,820]}},
       {t:13.2,pos:[66,-99,833],tgt:[60,-101.4,820],to:{pos:[72,-96,846],tgt:[59,-100,818]}},
       {t:16,pos:[64,-82,878],tgt:[40,-86,700],to:{pos:[52,-62,904],tgt:[18,-60,600]}}])},
 {n:'12',title:'החקרא',text:'בעיר בנו היוונים מצודה גבוהה, החקרא, ומשם הציקו לבאים אל המקדש.',
  src:'קדמוניות יב,ה,ד · מגילת תענית כ"ג באייר',codes:['י7','ח16'],
  card:['מצודה בעיר התחתונה (קדמוניות)','מפניהם לא יכלו ישראל לצאת ולבוא ביום (מגילת תענית)','מקומה המדויק וצורתה: משוער'],
  tag:'🏰 החקרא',dur:20,era:'T4',state:{altar:'normal'},scene:'b-akra',
  cam:cut([{t:0,pos:[225,70,615],tgt:[50,2,420],to:{pos:[196,58,590]}},
       {t:5,pos:[-92,8,484],tgt:[2,-14,418],to:{pos:[-82,26,462],tgt:[12,2,416]}},
       {t:9.4,pos:[-76,52,330],tgt:[40,2,418],to:{pos:[-30,80,232],tgt:[55,-2,420]}},
       {t:13.2,pos:[-71,-13,481],tgt:[-26,-34,414],to:{pos:[-59,-21,465],tgt:[-28,-37,412]}}])},
 {n:'13',title:'הבית המחולל',text:'בט"ו בכסלו חיללו את המזבח. העבודה בטלה, ורבים עזבו את ירושלים.',
  src:'"ימי החנוכה" עמ\' 27 · קדמוניות יב,ז,ו',codes:['ב27','י9'],
  card:['ט"ו בכסלו, שנת ג\'תקצ"ג (לפי החוברת)','שערים שרופים וצמחים בחצרות (קדמוניות)','הכיסוי על המזבח: המחשה בלבד'],
  tag:'🌫️ הבית השומם',dur:16,era:'T5',state:{altar:'normal'},scene:'b-desolate',
  cam:cut([{t:0,pos:[9,48,-6],tgt:[-28,24,-45],to:{pos:[6,42,-14]}},
       {t:6,pos:[4,40,-46],tgt:[-24,17,0],to:{pos:[6,36,-34],tgt:[-22,17,6]}},
       {t:10.8,pos:[60,72,-46],tgt:[-34,18,-55],to:{pos:[100,115,-30],tgt:[-30,16,-55]}}])},
 {n:'15',title:'להרים ולמערות',text:"יראי ה' יצאו לכפרים, להרים, ליערות ולמערות, כדי לשמור על המצוות.",
  src:'"ימי החנוכה" עמ\' 27 · קדמוניות יב,ו,ב',codes:['ב27','י40'],
  card:['יצאו לכפרים בהרי יהודה, ליערות ולמערות','לפי קדמוניות: משפחות שלמות ירדו למדבר וגרו במערות','השער, הדרכים והמקומות במפה: משוער'],
  tag:'⛰️ יוצאים להרים',dur:18,era:'T5',hour:7.5,scene:'b-hills',
  cam:[{t:0,pos:[-262,-100,1100],tgt:[-175,-135,985],to:{pos:[-268,-105,1084],tgt:[-186,-137,988]}},
       {t:3.2,pos:[-232,-128,1024],tgt:[-192,-142,998],to:{pos:[-244,-127,1016],tgt:[-214,-141,992]}},
       {t:6,pos:[2,3048,43],tgt:[2,3000,1],to:{pos:[2,3034,32],tgt:[2,3000,2]},dive:[35.15,31.8],rise:[35.23,31.775]},
       {t:10,pos:[-14,3020,28],tgt:[-1,3003,-18],to:{pos:[8,3020,30],tgt:[18,3003,-18]}},
       {t:14,pos:[34,3018,26],tgt:[48,3003,-17],to:{pos:[50,3010,6],tgt:[59,3003,-23]}}]},
 {n:'15א',title:'במערה',text:'רבים הסתתרו במערה כדי לשמור את השבת. מלשין גילה אותם, והחיילים קראו להם לצאת. הם ענו שלא יעברו על מצוות מלכו של עולם, ונהרגו על קדושת השם.',
  src:'"ימי החנוכה" עמ\' 28–29 · מגילת אנטיוכוס',codes:['ב28','ב29','ש15','ש16','ש17'],
  card:['לפי החוברת: יותר מאלף נפש (בשם יוסיפון)','אמרו: טוב לנו למות במערה מלחלל את השבת (מגילת אנטיוכוס)','מקום המערה ומראה: משוער'],
  tag:'🕯️ שבת במערה',dur:22,era:'T5',hour:15,scene:'b-cave',
  cam:[{t:0,pos:[208,13,28],tgt:[199,4,-7],to:{pos:[203,9,19],tgt:[200,4,-10]}},
       {t:4,pos:[10,8.5,9],tgt:[-3,2,-1],to:{pos:[5,6.5,9],tgt:[-3,2,-1]}},
       {t:9.4,pos:[193,11,27],tgt:[190,3,3],to:{pos:[207,10,24],tgt:[197,3,-4]}},
       {t:13.2,pos:[3,7,12],tgt:[7,2.8,0],to:{pos:[7,6,10]}},
       {t:18.2,pos:[7,9,10],tgt:[-3,2,-1],to:{pos:[0,4.6,5],tgt:[-3,2.6,-1.6]}}]}
]});
}
