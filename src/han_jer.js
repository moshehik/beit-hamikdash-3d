/* ===== אטלס ירושלים לסיורי חנוכה: נקודות ציון, דרכים, חומות, גובה הקרקע וכלים להצבה על הדגם האמיתי =====
   כל המספרים בקואורדינטות הדגם (יחידה = אמה; x = מזרח, z = דרום, y = גובה) ונגזרים מ-src/jerusalem.js, jerusalem2.js, app.js
   (tools/han-check.cjs משווה את החומות, האזורים והמרפסת מול קובצי הדגם). הקובץ לא ניגש ל-T / DOM / terrH בזמן הטעינה:
   גם tools/han-load.cjs טוען אותו. מיקומים עתיקים בדגם הם משוערים.

   ── גובה ──  JER.ground(x,z) פני הקרקע כפי שהם מצוירים · JER.floor(x,z) פני המדרך (חצרות, מרפסת, גשר, קרקע) · JER.at(name,dy) → [x,y,z]
   ── מקומות ──  JER.anchors[name]={x,z,r,face,note} · JER.path(name) → [[x,z],...] · JER.shots[name] · JER.cam({at,from,dist,h,ty}) · JER.face(a,b)
               JER.spread(name|[x,z],n,{r,seed,min}) → נקודות פנויות (לא בבית ולא בחומה) · JER.free(x,z,r) · JER.solidAt(x,y,z)
   ── בתוך run(c) / update(c) (הכול משוחזר אוטומטית ביציאה מהשלב) ──
     JER.hide(c,'akra',...) / JER.show(c,'firstWall',...) / JER.vis(c,'akra',bool)  (vis לשינוי שתלוי בזמן)
     JER.clearing(c,x,z,r) / JER.clearPath(c,pts,w)  פינוי בתי הדגם (כיכר / רחוב)
     JER.openWall(c,x,z,w,'codWall')  פתח בחומה (לשער)     JER.zoom(c,fov)  עדשה צרה למבט מרחוק (55 = רגיל)  */
const JER=(()=>{
 const Z0=-57.5;
 /* ---------- גובה ---------- */
 const th=(x,z)=>typeof terrH=='function'?terrH(x,z):0;
 /* משטח הקרקע כפי שהוא מצויר: PlaneGeometry 7000×7000, 220 חלוקות, שני משולשים בכל משבצת (jerusalem.js) */
 const GS=7000/220,G0=-3500,_hv=new Map();
 const vh=(i,k)=>{const key=i*4096+k;let v=_hv.get(key);if(v===undefined){v=th(G0+i*GS,G0+k*GS);if(typeof terrH=='function')_hv.set(key,v)}return v};
 const ground=(x,z)=>{const fx=(x-G0)/GS,fz=(z-G0)/GS,i=Math.floor(fx),k=Math.floor(fz),u=fx-i,v=fz-k;
  if(u+v<=1){const a=vh(i,k);return a+(vh(i+1,k)-a)*u+(vh(i,k+1)-a)*v}
  const c=vh(i+1,k+1);return c+(vh(i,k+1)-c)*(1-u)+(vh(i+1,k)-c)*(1-v)};
 /* המרפסת המרוצפת שסביב חומת ההר (app.js, pc(...)): גובה 0 */
 const TERRACE=[[-266,266,-266,-250],[-250,-42,250,266],[92,266,250,266],[-266,-250,-250,-113],[-266,-250,-87,200],[250,266,-250,-63],[250,266,-52,250]];
 const inR=(r,x,z)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3];
 /* פני המדרך. מחוץ להר לא משתמשים ב-floorY: יש בו רצפות של מבנים שמוסתרים בתקופות הקודמות להורדוס */
 const floor=(x,z)=>{
  if(Math.abs(x)<=250&&Math.abs(z)<=250)return typeof floorY=='function'?floorY(x,z):0;
  if(TERRACE.some(r=>inR(r,x,z)))return 0;
  if(x>250&&x<=800&&Math.abs(z-Z0)<=5.5)return x<=722?0:ground(800,Z0)*(x-722)/78;   /* גשר פרה אדומה */
  return ground(x,z)};

 /* ---------- חומות העיר (jerusalem.js, wallPath – כאן בקואורדינטות הדגם, כלומר כפול 2) ---------- */
 const walls={
  codWall:{grp:'pWN',h:20,t:8,periods:'0–3',name:'חומת עיר דוד',paths:[
   [[250,250],[250,400],[250,800],[220,1120],[80,1400],[-40,1440],[-120,1380]],[[-250,250],[-140,600],[-180,1000],[-120,1380]]]},
  firstWall:{grp:'pW1',h:26,t:10,periods:'4–6',name:'החומה הראשונה (חשמונאית)',paths:[
   [[-960,-60],[-760,-100],[-560,-80],[-380,-40],[-260,-60]],
   [[-960,-60],[-1080,120],[-1060,400],[-1000,700],[-840,1040],[-600,1200],[-360,1280],[-180,1360],[-80,1440],[80,1400],[240,1120],[260,800],[250,400],[250,260]]]},
  secondWall:{grp:'pW2',h:24,t:9,periods:'4–6',name:'החומה השנייה',paths:[[[-880,-80],[-880,-360],[-660,-560],[-400,-580],[-180,-400],[-140,-340]]]}};
 /* פתחי שער שהדגם משאיר בחומות (GATES ב-jerusalem.js; בתקופות 0–3 אין מגדלי שער ודלתות – רק הפתח) */
 const GATE_GAPS=[[-225,1340,13],[-1060,400,13],[220,1120,13],[0,-1520,13]];
 /* אזורי הבתים (scatter ב-jerusalem.js): [x0,x1,z0,z1,גובה מרבי כולל הגג] */
 const zones={pLow:[-120,330,330,1300,17],pUp:[-1350,-350,-300,1280,22],pOph:[-250,250,265,420,25],pNew:[-560,320,-1000,-380,19],pTyr:[-420,-275,-250,260,17]};
 const ALIAS={akra:'pAkr',birah:'pBar',codWall:'pWN',firstWall:'pW1',secondWall:'pW2',upperCity:'pUp',lowerCity:'pLow',wells:'pLfWel',pools:'pBeth',hasPalace:'pHas'};
 const grp=name=>typeof GRP!='undefined'?GRP[ALIAS[name]||name]:null;
 const shown=key=>{if(!key)return true;if(key=='altar'){const a=typeof HANP!='undefined'?HANP.altar:null;return a?a.visible!==false:true}const g=typeof GRP!='undefined'?GRP[key]:null;return g?g.visible!==false:true};

 /* ---------- גופים אטומים (בקירוב, תיבות): לבדיקת מצלמה והצבה ---------- */
 let _solids=null;
 const buildSolids=()=>{const L=[],S=(name,g,x0,x1,z0,z1,y0,y1,hole)=>L.push({name,g,x0,x1,z0,z1,y0,y1,hole});
  /* קיר לאורך ציר עם פתחים: gaps=[[מרכז,רוחב],...] */
  const W=(name,ax,fix,t,a0,a1,y0,y1,gaps=[])=>{let cur=a0;gaps.slice().sort((p,q)=>p[0]-q[0]).concat([[a1,0]]).forEach(([c,w])=>{const e=c-w/2;if(e>cur)ax=='x'?S(name,null,cur,e,fix-t/2,fix+t/2,y0,y1):S(name,null,fix-t/2,fix+t/2,cur,e,y0,y1);cur=c+w/2})};
  S('מסד הר הבית',null,-250,250,-250,250,-95,-.6);TERRACE.forEach(r=>S('מסד המרפסת',null,r[0],r[1],r[2],r[3],-95,-.6));
  W('חומת ההר (צפון)','x',-246,8,-250,250,0,22,[[-102,8]]);W('חומת ההר (דרום)','x',246,8,-250,250,0,22,[[10,12],[40,12]]);
  W('חומת ההר (מערב)','z',-246,8,-242,242,0,22,[[-100,12],[213,12]]);W('חומת ההר (מזרח)','z',246,8,-242,242,0,22,[[Z0,12]]);
  W('חומת העזרה','x',-127.5,5,-180,1,16,56,[[-151,10],[-121,10],[-76,40],[-25.5,27]]);W('חומת העזרה','x',12.5,5,-180,1,16,56,[[-116,10],[-43,10],[-27,10],[-11,10]]);
  W('חומת העזרה','z',-177.5,5,-125,10,16,56);W('חומת ניקנור','z',14.5,5,-130,15,13.5,40,[[Z0-26,18],[Z0,10],[Z0+26,18]]);
  W('חומת העזרה','x',-127.5,5,1,12,13.5,56);W('חומת העזרה','x',12.5,5,1,12,13.5,56);
  W('חומת עזרת נשים','x',-127.5,5,17,157,6,46,[[84.5,10]]);W('חומת עזרת נשים','x',12.5,5,17,157,6,46,[[84.5,10]]);W('חומת עזרת נשים','z',154.5,5,-125,10,6,30,[[Z0,10]]);
  S('ההיכל',null,-164,-80,Z0-35,Z0+35,22,122,{x0:-149,x1:-80,z0:Z0-10,z1:Z0+10,y1:62});
  S('חזית האולם',null,-69,-64,Z0-50,Z0+50,22,112,{x0:-70,x1:-63,z0:Z0-10,z1:Z0+10,y1:62});
  S('כותל האולם',null,-80,-69,Z0-50,Z0-45,22,112);S('כותל האולם',null,-80,-69,Z0+45,Z0+50,22,112);
  S('המזבח','altar',-42,-10,-59,-27,16,25);   /* מוסתר כשהמזבח של הדגם מוסתר (altar: 'build' / 'gone') */
  {const ay=th(60,420);S('החקרא','pAkr',-5,125,385,455,ay-6,ay+44);S('החקרא','pAkr',10,110,400,440,ay+44,ay+68)}
  S('הבירה','pBar',-245,-95,-330,-260,-40,10);S('הבירה','pBar',-220,-120,-315,-275,10,36);
  [[-230,-325],[-110,-325],[-230,-265],[-110,-265]].forEach(a=>S('מגדל הבירה','pBar',a[0]-7,a[0]+7,a[1]-7,a[1]+7,10,44));
  [[60,-345],[190,-345]].forEach(a=>{const y=th(a[0],a[1]);S('ברכת בית חסדא','pBeth',a[0]-59,a[0]+59,a[1]-44,a[1]+44,y-6,y)});
  {const y=th(-60,1440);S('ברכת השילוח',null,-124,4,1386,1494,y-6,y-.2)}
  {const y=th(340,660);S('מעיין הגיחון',null,332,348,652,668,y,y+8)}
  return L};
 const solids=()=>(_solids&&typeof terrH=='function')?_solids:(_solids=buildSolids());
 const segDist=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
 const opened=[],cleared=[];
 const wallAt=(x,y,z,pad,vis)=>{for(const k in walls){const w=walls[k];if(!vis(w.grp))continue;
   if(GATE_GAPS.some(g=>Math.hypot(g[0]-x,g[1]-z)<g[2])||opened.some(o=>o.wall==k&&Math.hypot(o.x-x,o.z-z)<o.w/2))continue;
   for(const P of w.paths)for(let i=0;i+1<P.length;i++)if(segDist(x,z,P[i],P[i+1])<=w.t/2+pad){const g=th(x,z);if(y>g-4&&y<g+w.h+3)return w.name}}
  return null};
 /* האם הנקודה בתוך גוף אטום. מחזיר שם או null. vis(שם_קבוצה) – אילו קבוצות מוצגות (ברירת מחדל: לפי הדגם) */
 const solidAt=(x,y,z,pad=0,vis=shown)=>{
  for(const s of solids()){if(!vis(s.g))continue;if(x<s.x0-pad||x>s.x1+pad||z<s.z0-pad||z>s.z1+pad||y<s.y0||y>s.y1)continue;
   const h=s.hole;if(h&&x>=h.x0&&x<=h.x1&&z>h.z0+pad&&z<h.z1-pad&&y<h.y1)continue;return s.name}
  return wallAt(x,y,z,pad,vis)};
 /* האם ייתכן שיש בית בנקודה (המיקום המדויק של כל בית נקבע רק בדפדפן; לכן זו הערכה לפי כללי הפיזור) */
 const houseAt=(x,y,z,vis=shown)=>{for(const k in zones){const r=zones[k];if(!vis(k)||!inR(r,x,z))continue;
   const g=th(x,z);if(k=='pLow'&&g<=-200)continue;if(y!=null&&(y>g+r[4]||y<g-3))continue;
   if(typeof EX!='undefined'&&EX.some(e=>x>e[0]+14&&x<e[1]-14&&z>e[2]+14&&z<e[3]-14))continue;
   if(typeof STREETS!='undefined'&&STREETS.some(s=>{const f=s.w/2+(s.ex||11)-14;if(f<=0)return false;for(let i=0;i+1<s.p.length;i++)if(segDist(x,z,s.p[i],s.p[i+1])<f)return true;return false}))continue;
   if(cleared.some(c=>Math.hypot(c.x-x,c.z-z)<c.r))continue;
   return k}
  return null};
 const free=(x,z,r=0,vis=shown)=>{const pts=r?[[0,0],[r,0],[-r,0],[0,r],[0,-r]]:[[0,0]];
  return pts.every(([a,b])=>{const X=x+a,Z=z+b,y=floor(X,Z)+1.5;return!solidAt(X,y,Z,0,vis)&&!houseAt(X,y,Z,vis)})};

 /* ---------- נקודות ציון ----------  face = לאן כדאי לפנות (0 = דרום, PI/2 = מזרח, PI = צפון); r = רדיוס פנוי בקירוב */
 const N=Math.PI,S=0,E=Math.PI/2,W=-Math.PI/2;
 const A=(x,z,r,face,note)=>({x,z,r,face,note});
 const anchors={
  /* הר הבית */
  mount_south:A(-30,130,80,N,'הרחבה הדרומית של הר הבית (הגדולה ביותר), מחוץ לסורג'),
  mount_east:A(205,-57,30,W,'הרחבה המזרחית, מול הסורג ושער שושן'),
  mount_north:A(-40,-195,35,S,'הרחבה הצפונית'),
  mount_west:A(-212,20,28,E,'הרחבה המערבית, מאחורי ההיכל'),
  soreg_east:A(176,-57,6,W,'מחוץ לסורג, מול המזרח'),
  womens_court:A(80,-57,40,W,'עזרת נשים'),
  azarah_east:A(-3,-57,5,W,'עזרת ישראל וכהנים (לפני המזבח, ממזרח)'),
  azarah_north:A(-60,-100,18,S,'צפון העזרה (בית המטבחיים)'),
  azarah_south:A(-50,0,6,N,'דרום העזרה'),
  hekhal:A(-108,-57.5,6,W,'בתוך ההיכל'),
  gate_hulda_w:A(10,236,5,N,'שער חולדה המערבי, מבפנים (מבחוץ: z=256)'),
  gate_hulda_e:A(40,236,5,N,'שער חולדה המזרחי, מבפנים'),
  gate_shushan:A(234,-57.5,5,W,'שער שושן, מבפנים (מבחוץ: גשר המשחה)'),
  gate_kiponus:A(-232,-100,5,E,'שער קיפונוס, מבפנים'),
  gate_tadi:A(-102,-259,4,S,'שער טדי מבחוץ (צפון; הדלת סגורה)'),
  /* החקרא וסביבתה */
  akra:A(60,420,0,N,'מרכז החקרא (מצודה בדגם, מוצגת בתקופות 3–4)'),
  akra_north:A(35,362,18,S,'הרחבה שבין ההר לחקרא: משמר מול החקרא'),
  akra_west:A(-34,420,17,E,'ממערב לחקרא'),
  akra_east:A(165,430,30,W,'ממזרח לחקרא'),
  /* עיר דוד והעיר התחתונה */
  cod_square:A(40,560,40,N,'כיכר פתוחה בעיר דוד (אין בה בתים בתקופות 0–3)'),
  cod_square2:A(60,820,38,N,'כיכר פתוחה שנייה, במורד עיר דוד'),
  cod_well:A(34,706,9,N,'באר בעיר דוד (הבאר עצמה ב-30,700)'),
  cod_gate_ein:A(220,1120,0,E,'שער העין: פתח אמיתי בחומת עיר דוד, אל נחל קדרון'),
  cod_wall_west:A(-180,1000,0,W,'כותל מערבי של עיר דוד (לשער: openWall)'),
  cod_outside_west:A(-215,1000,25,E,'מחוץ לכותל המערבי, בגיא'),
  siloam:A(-60,1440,0,N,'ברכת השילוח'),
  siloam_north:A(-72,1262,10,S,'באר מעל ברכת השילוח'),
  gihon:A(340,660,0,E,'מעיין הגיחון'),
  /* שטח פתוח מחוץ לעיר (בתקופות 0–3) – למחנות, צבאות ומצור */
  north_ridge:A(-60,-720,110,S,'רכס צפוני גבוה: רואים את כל ההר. מחנה מצפון, וגם "מצפה" במרחק מקוצר'),
  north_field:A(-330,-520,120,S,'שדה מצפון־מערב להר'),
  north_near:A(0,-440,50,S,'סמוך לצפון ההר'),
  west_slope:A(-470,780,150,E,'מדרון מערבי מול חומת עיר דוד: מצור, צופים'),
  west_hill:A(-760,200,220,E,'הגבעה המערבית (ריקה בתקופות 0–3): מחנה גדול'),
  west_plateau:A(-850,-300,160,E,'רמה מצפון־מערב'),
  tyropoeon:A(-345,160,25,E,'הגיא שממערב להר'),
  olives_top:A(1180,-60,80,W,'ראש הר המשחה (עצי זית)'),
  olives_slope:A(760,250,70,W,'מורד הר המשחה'),
  kidron:A(400,330,25,N,'נחל קדרון'),
  south_field:A(-260,2150,200,N,'מישור מדרום: צבא בדרך אל ירושלים'),
  road_beitzur:A(-310,2480,150,N,'הדרך מדרום (מבית צור; המרחק מקוצר – משוער)'),
  mitzpa_far:A(-1500,-2100,150,.95,'מישור בצפון־מערב, כיוון מצפה: ההיכל נראה באופק (המרחק מקוצר – משוער)')};

 /* ---------- דרכים (לצעידה). הרחובות עצמם מצוירים רק מתקופה 4, אבל התוואים משמשים תמיד ---------- */
 const PATHS={
  from_south:[[-330,2600],[-250,2150],[-140,1700],[-90,1520]],
  from_north:[[0,-1500],[-20,-1260],[-80,-900],[-120,-560],[-100,-380]],
  from_west:[[-1010,-110],[-700,-100],[-520,-100],[-380,-100],[-300,-100]],
  west_of_wall:[[-60,1495],[-150,1420],[-205,1100],[-200,800],[-215,600],[-290,330],[-290,150]],
  city_street:[[-72,1250],[-40,1000],[30,720],[40,560],[-30,455],[-32,365],[-15,272]],
  ein_down:[[220,1120],[262,1128],[330,1110],[380,1000],[370,780]],
  bridge:[[800,-57.5],[722,-57.5],[250,-57.5],[236,-57.5]],
  olives:[[300,0],[430,40],[580,10],[720,-60],[840,-140]],
  kidron:[[370,300],[370,620],[320,1000]],
  mount_south_walk:[[-180,150],[-60,140],[60,140],[180,150]]};
 const path=name=>{if(PATHS[name])return PATHS[name].map(p=>p.slice());const s=typeof STREETS!='undefined'&&STREETS.find(s=>s.n==name);if(s)return s.p.map(p=>p.slice());throw new Error('דרך לא מוכרת: '+name)};

 const pt=a=>{if(typeof a=='string'){const q=anchors[a];if(!q)throw new Error('נקודת ציון לא מוכרת: '+a);return[q.x,q.z]}return a.length>2?[a[0],a[2]]:[a[0],a[1]]};
 const at=(a,dy=0)=>{const[x,z]=pt(a);return[x,floor(x,z)+dy,z]};
 const face=(a,b)=>{const p=pt(a),q=pt(b);return Math.atan2(q[0]-p[0],q[1]-p[1])};
 /* צילום: at = יעד, from = מאיזה צד המצלמה (מעלות, כמו ב-orbit: 0 = מדרום, 90 = ממזרח, 180 = מצפון), dist = מרחק, h = גובה מעל היעד, ty = גובה היעד מעל המדרך */
 const cam=(o={})=>{const[x,z]=pt(o.at||[0,0]),ty=floor(x,z)+(o.ty==null?4:o.ty),a=(o.from||0)*Math.PI/180,d=o.dist==null?40:o.dist,px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d;
  return{pos:[px,Math.max(ty+(o.h==null?14:o.h),floor(px,pz)+(o.lift==null?6:o.lift)),pz],tgt:[x,ty,z]}};
 const spread=(a,n,o={})=>{const[x,z]=pt(a),r=o.r!=null?o.r:((typeof a=='string'&&anchors[a].r)||12),min=o.min!=null?o.min:Math.min(3.2,r*1.4/Math.sqrt(n||1)),out=[];
  let q=(o.seed||7)%2147483647||7;const R=()=>(q=q*16807%2147483647)/2147483647;
  for(let t=0;out.length<n&&t<n*40;t++){const an=R()*6.283,d=Math.sqrt(R())*r,X=x+Math.cos(an)*d,Z=z+Math.sin(an)*d;if(out.some(p=>Math.hypot(p[0]-X,p[1]-Z)<min)||!free(X,Z))continue;out.push([X,Z])}
  return out};

 /* ---------- צילומים מוכנים (חושבו מן הגאומטריה; לא נבדקו בעין) ---------- */
 const shots={
  azarah:{pos:[8,50,-4],tgt:[-40,18,-62]},
  azarah_from_north:{pos:[-5,47,-108],tgt:[-24,20,0]},
  hekhal_in:{pos:[-109,28,-58.5],tgt:[-119,25.2,-51]},
  mount_from_south:{orbit:{at:[0,10,0],r:600,h:300,from:-12,to:18}},
  city_overview:{orbit:{at:[0,0,250],r:900,h:480,from:40,to:60}},
  mount_south_court:{pos:[60,44,214],tgt:[-34,6,110]},
  akra_from_se:{pos:[225,70,615],tgt:[60,5,420]},
  akra_from_mount:{pos:[-20,70,225],tgt:[55,-5,420]},
  akra_guard:{pos:[-8,2,328],tgt:[40,-22,380]},
  cod_square:{pos:[98,-18,640],tgt:[32,-56,552]},
  cod_from_east:{pos:[640,60,980],tgt:[40,-90,820]},
  siege_west:{pos:[-640,60,1000],tgt:[-120,-70,640]},
  siege_north:{pos:[-190,185,-960],tgt:[-60,30,-250]},
  ein_gate:{pos:[300,-140,1175],tgt:[222,-160,1118]},
  from_olives:{pos:[1235,175,10],tgt:[-60,40,-30]},
  from_west_hill:{pos:[-1020,120,10],tgt:[-100,30,-20]},
  from_south_road:{pos:[-360,-235,2640],tgt:[-60,-60,500]},
  mitzpa_ridge:{pos:[-98,122,-800],tgt:[-60,62,-300]},
  mitzpa_far:{pos:[-1534,-140,-2124],tgt:[-90,100,-70]}};

 /* ---------- שינוי זמני בדגם (c = הפרמטר של run/update) ---------- */
 const vis=(c,name,v)=>{const g=grp(name);if(g)c.set(g,'visible',!!v)};
 const hide=(c,...names)=>names.forEach(n=>vis(c,n,false));
 const show=(c,...names)=>names.forEach(n=>vis(c,n,true));
 const dirty=()=>{try{renderer.shadowMap.needsUpdate=true}catch(e){}};
 /* מאפס מופעים (בקנה מידה 0) בכל המופעים שבקבוצה לפי תנאי על מיקומם; מחזיר פונקציית שחזור */
 const zeroWhere=(g,test)=>{const saved=[],done=new Set();if(g)g.traverse(o=>{if(!o.isInstancedMesh||done.has(o.instanceMatrix))return;done.add(o.instanceMatrix);
   const m=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0);let n=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const e=m.elements;if((e[0]||e[1]||e[2])&&test(e[12],e[14])){saved.push([o,i,m.clone()]);zero.setPosition(e[12],e[13],e[14]);o.setMatrixAt(i,zero);n++}}
   if(n)o.instanceMatrix.needsUpdate=true});
  return()=>{for(let i=saved.length-1;i>=0;i--){const[o,k,m]=saved[i];o.setMatrixAt(k,m);o.instanceMatrix.needsUpdate=true}}};
 /* פינוי בתי הדגם ברדיוס r (בית שלם: גוף, גג, דלת וחלונות) */
 const clearing=(c,x,z,r)=>c.once('clearing:'+x+','+z+','+r,()=>{const rec={x,z,r},back=[];cleared.push(rec);
   if(typeof HOUSES!='undefined')HOUSES.forEach(([g,items])=>{const hit=items.filter(q=>Math.hypot(q.x-x,q.z-z)<r+Math.max(q.sx,q.sz)*.5);if(!hit.length)return;
     back.push(zeroWhere(g,(X,Z)=>hit.some(q=>{const h=Math.max(q.sx,q.sz)*.5+2;return Math.abs(X-q.x)<h&&Math.abs(Z-q.z)<h})))});
   const o=grp('pOph');if(o)back.push(zeroWhere(o,(X,Z)=>Math.hypot(X-x,Z-z)<r+14));dirty();
   return()=>{back.reverse().forEach(f=>f());const i=cleared.indexOf(rec);if(i>=0)cleared.splice(i,1);dirty()}});
 const clearPath=(c,pts,w=12)=>{const step=Math.max(6,w*.8);for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/step));
   for(let k=0;k<=n;k++)clearing(c,Math.round(a[0]+(b[0]-a[0])*k/n),Math.round(a[1]+(b[1]-a[1])*k/n),w/2)}};
 const openWall=(c,x,z,w=16,wall='codWall')=>c.once('openWall:'+wall+x+','+z,()=>{const rec={wall,x,z,w},back=zeroWhere(grp(walls[wall].grp),(X,Z)=>Math.hypot(X-x,Z-z)<w/2+3);opened.push(rec);dirty();
   return()=>{back();const i=opened.indexOf(rec);if(i>=0)opened.splice(i,1);dirty()}});
 const zoom=(c,fov)=>{c.once('fov',()=>{const old=camera.fov;return()=>{camera.fov=old;camera.updateProjectionMatrix()}});if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}};

 return{shown,ground,floor,at,anchors,path,paths:PATHS,walls,zones,terrace:TERRACE,gateGaps:GATE_GAPS,shots,cam,face,spread,free,solidAt,houseAt,solids,
  vis,hide,show,clearing,clearPath,openWall,zoom,grp,cleared,opened}})();
