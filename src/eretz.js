/* ---------- ארץ ישראל בתלת־ממד בימי בית שני (ERETZ) ----------
   מודל שטח של כל הארץ (יהודה, שומרון, הגליל, הגולן, עבר הירדן, השפלה, השרון, הנגב, ים המלח) מנתוני גובה אמיתיים (SRTM) + צבעוניות לפי אקלים + נהרות, דרכים וערים.
   קנה המידה: כמו src/world3d.js (קולנועי, לא קנה המידה של דגם המקדש): מעלה אחת = 1000 יחידות, ירושלים (35.2E, 31.8N) = הראשית; x=(lon-35.2)*1000, z=-(lat-31.8)*1000. יחידה ≈ 111 ק״מ/1000.
   גובה: y=(מ'−740)*EY+YOFF (הגזמה ×5.5) – ירושלים מתחת למודל המקומי כדי לא להצטלב איתו.
   הנתונים (מפת גבהים PNG + מרקם WebP, יוצרו ע"י tools/make-eretz.py) נמצאים ב-src/eretz_data.js: נטענים עצלנית (ERETZ.load()) – לא נכללים בטעינה הראשונית.
   ה-API (לסיורים): ERETZ.show({fly}) / hide({restore}) / on / loaded / load() / pos(lat,lon) -> {x,y,z} / elev(lat,lon) מ' / kmUnit / place(id) / places / camAt(id,height,tiltDeg,azDeg) / flyTo(id,opt)
   העולם שמסביב גם ברקע הקבוע: בהתרחקות מלמעלה ("כל הארץ מלמעלה" ומעבר לו) ובהליכה (שטח רחוק + שמות כיוון) – ראו BW / DIR בהמשך.
   העולם שמסביב (WORLDT, src/world_terrain.js): בתצוגת ארץ ישראל, בהתרחקות מעל WLD.show (או בכפתור "העולם העתיק") נטען ומופיע שטח תלת־ממד מאיטליה עד פרס; ביציאה הכול חוזר.
   כשהמודל מוצג והמצלמה גבוהה (>CUTY) המודל המקומי של ירושלים מוסתר (הסולמות שונים פי 222). מקורות והערכות: docs/land-israel.md.
   רקע קבוע (BACKDROP, 22.11.2026): בכל מצב רגיל (לא בתצוגת ארץ ישראל המפורשת) הארץ כולה מצוירת כאופק רחוק מאחורי המודל המקומי, בקנה מידה אמיתי (מטרים) – מעבר ציור נפרד: סצנה+מצלמה משלה (אותו כיוון ומיקום כמו המצלמה הראשית, אמות→מטרים ×0.5), ואז clearDepth וציור המודל המקומי מעל.
   ui.js קורא ל-ERETZ.bdDraw() במקום renderer.render; אם הוא מחזיר false מציירים רגיל. נטען ברקע אחרי העלייה; כל כשל = אין רקע (בלי שגיאות). כבוי ב-LITE, ב-?backdrop=0 וב-localStorage bh_backdrop=0. */
const ERETZ=(()=>{
 const K=1000,J=[35.2,31.8],EY=.055,YOFF=-250,CUTY=1800,kmUnit=K/111;
 const wx=lon=>(lon-J[0])*K,wz=lat=>-(lat-J[1])*K;
 /* id, שם, lat, lon, סוג, דרגה (1 תמיד, 2 קרוב, 3 קרוב מאוד), ודאות (s = מקורות, e = משוער), הערה קצרה */
 const PL=[
  ['jerusalem','ירושלים',31.7785,35.2345,'temple',1,'s','בית המקדש'],['olives','הר המשחה',31.7785,35.2455,'mount',3,'s','משם מדליקים משואות'],
  ['bethlehem','בית לחם',31.704,35.2,'city',3,'s'],['herodium','הרודיון',31.6657,35.2413,'fortress',2,'s','מבצר וקבר הורדוס'],['hebron','חברון',31.5326,35.0998,'city',2,'s'],
  ['betar','ביתר',31.7167,35.1167,'fortress',3,'e','מרד בר כוכבא (אחרי החורבן)'],['tekoa','תקוע',31.6347,35.2294,'city',3,'s'],
  ['jericho','יריחו (הורדוס)',31.8686,35.4411,'palm',2,'s','ארמונות החשמונאים והורדוס, בקעת הדקלים'],['qumran','קומראן',31.7417,35.4589,'city',3,'s'],
  ['masada','מצדה',31.3156,35.3542,'fortress',2,'s'],['engedi','עין גדי',31.4614,35.3892,'palm',3,'s'],['machaerus','מכוור',31.5683,35.6372,'fortress',3,'s','עבר הירדן – מבצר הורדוס'],
  ['sdom','סדום (ים המלח הדרומי)',31.05,35.42,'label',3,'e'],['beersheba','באר שבע',31.2518,34.7913,'city',3,'s'],['arad','ערד',31.2833,35.1275,'city',3,'s'],
  ['mamshit','ממפסיס',31.0258,35.0678,'city',3,'s','נבטים'],['avdat','עבדת',30.7936,34.7683,'city',3,'s','נבטים'],['petra','פטרה',30.3285,35.4444,'city',3,'s','בירת הנבטים'],
  ['eleutheropolis','בית גוברין',31.6089,34.8914,'city',3,'s'],['gaza','עזה',31.5222,34.4528,'city',2,'s'],['ashkelon','אשקלון',31.6688,34.5743,'city',2,'s'],
  ['yavne','יבנה',31.8786,34.7431,'city',2,'s','בית דינו של רבן יוחנן בן זכאי (אחרי החורבן)'],['jaffa','יפו',32.0536,34.7522,'city',2,'s'],['lod','לוד',31.9519,34.8955,'city',2,'s'],
  ['emmaus','עמאוס',31.8394,34.9906,'city',3,'s'],['antipatris','אנטיפטריס',32.1058,34.9275,'city',3,'s'],['caesarea','קיסריה',32.4986,34.8929,'harbor',1,'s','נמל סבסטוס של הורדוס'],
  ['dor','דור',32.6128,34.9161,'city',3,'s'],['akko','עכו (תלמאיס)',32.9186,35.0711,'city',2,'s'],['tyre','צור',33.2733,35.1939,'city',2,'s'],
  ['sebaste','שומרון (סבסטי)',32.2778,35.1925,'city',2,'s'],['shechem','שכם',32.2136,35.2831,'city',3,'s'],['gerizim','הר גרזים',32.2,35.27,'mount',3,'s','מקדש השומרונים'],
  ['sartaba','סרטבא',32.0925,35.4283,'mount',2,'e','תחנת משואות; מבצר אלכסנדריון – מיקום משוער'],
  ['grofina','גרופינא',32.36,35.82,'mount',3,'e','תחנת משואות; הזיהוי והמיקום משוערים בלבד'],
  ['hauran','חורן',32.78,36.45,'mount',3,'e','תחנת משואות; מיקום משוער'],['beitbaltin','בית בלתין',33.0,36.95,'mount',3,'e','תחנת משואות; הכיוון בלבד, המקום המדויק לא ידוע'],
  ['beitshean','בית שאן (סקיתופוליס)',32.5016,35.5024,'city',1,'s'],['gilboa','הר הגלבוע',32.4667,35.3927,'mount',3,'s'],['tabor','הר תבור',32.6866,35.3908,'mount',3,'s'],
  ['carmel','הר הכרמל',32.7332,35.0431,'mount',2,'s'],['sepphoris','ציפורי',32.7536,35.2797,'city',2,'s'],['tiberias','טבריה',32.7922,35.5312,'city',1,'s'],
  ['magdala','מגדלא',32.8256,35.5,'city',3,'s'],['capernaum','כפר נחום',32.8803,35.575,'city',3,'s'],['gamla','גמלא',32.8944,35.7511,'fortress',3,'s'],
  ['hazor','חצור',33.0178,35.5681,'city',3,'s'],['meron','מירון',32.9876,35.4398,'mount',3,'s'],['banias','פנייס (קיסריה פיליפי)',33.2483,35.6942,'city',2,'s'],
  ['hermon','הר חרמון',33.4161,35.857,'mount',2,'s'],['gadara','גדרה',32.6567,35.6833,'city',3,'s'],['pella','פלה',32.4492,35.6175,'city',3,'s'],
  ['gerasa','גרשה (ג׳רש)',32.2814,35.8914,'city',3,'s'],['philadelphia','פילדלפיה (עמון)',31.9539,35.9106,'city',2,'s'],['heshbon','חשבון',31.8,35.8,'city',3,'s'],
  ['nebo','הר נבו',31.7678,35.7256,'mount',3,'s']];
 const RG=[['yehuda','יהודה',31.62,35.02],['shomron','שומרון',32.34,35.1],['galil_t','גליל תחתון',32.78,35.3],['galil_e','גליל עליון',33.04,35.42],['golan','גולן (גולנין)',32.98,35.8],['perea','עבר הירדן (פרעיה)',32.1,35.88],['edom','אדום (אידומיאה)',31.38,35.02],['negev','הנגב',30.7,34.95],['sharon','השרון',32.3,34.9],['shfela','השפלה',31.72,34.85],['pleshet','פלשת',31.6,34.58],['nabatea','נבטיה',30.55,35.75],['moav','מואב',31.45,35.8],['decapolis','עשר הערים',32.5,35.95],['yam','הים הגדול',32.2,34.1],['yamhamelach','ים המלח',31.45,35.47],['kineret','ים כנרת',32.83,35.59],['yarden','הירדן',32.35,35.55],['hula','אגם החולה',33.07,35.6]];
 /* מקומות סיפור חנוכה (docs/chanukah-plan.md 4.2): הקואורדינטות משוערות ומסומנות כך */
 PL.push(['modiin','מודיעים',31.851,35.101,'city',3,'e','ימי חשמונאים; המקום משוער'],['beithoron','בית חורון',31.89,35.12,'mount',3,'e','ימי חשמונאים'],['mitzpa','מצפה',31.83,35.18,'mount',3,'e','ימי חשמונאים'],
  ['adasa','חדשה (אדסה)',31.87,35.21,'city',3,'e','ימי חשמונאים'],['beitzur','בית צור',31.59,35.10,'fortress',3,'e','ימי חשמונאים'],['beitzecharia','בית זכריה',31.66,35.13,'mount',3,'e','ימי חשמונאים'],
  ['gezer','גזר',31.86,34.92,'city',3,'e'],['maresha','מרשה',31.59,34.90,'city',3,'e'],['ashdod','אשדוד',31.75,34.66,'city',3,'e'],['sidon','צידון',33.56,35.37,'city',3,'e']);
 const byId={};PL.forEach(r=>{byId[r[0]]={id:r[0],he:r[1],lat:r[2],lon:r[3],kind:r[4],rank:r[5],conf:r[6]=='s'?'sourced':'estimated',note:r[7]||''}});
 let D=null,H=null,hw=0,hh=0,box=null,loadP=null,built=false,on=false,hiddenLocal=false,saved=null,G=null,mesh=null,labels=[],marks=[],panel=null,showNames=true,etw=null,lastNF='',fog0=null,locVis=[];
 const $$=id=>document.getElementById(id);
 /* ----- גובה / מיקום ----- */
 function elev(lat,lon){if(!H)return 0;const u=(lon-box[0])/(box[1]-box[0])*(hw-1),v=(box[3]-lat)/(box[3]-box[2])*(hh-1);if(u<0||v<0||u>hw-1||v>hh-1)return 0;
  const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,i1=Math.min(hw-1,i+1),j1=Math.min(hh-1,j+1);
  return (H[j*hw+i]*(1-fu)+H[j*hw+i1]*fu)*(1-fv)+(H[j1*hw+i]*(1-fu)+H[j1*hw+i1]*fu)*fv}
 const yOf=m=>(m-740)*EY+YOFF;
 function pos(lat,lon){return{x:wx(lon),y:H?yOf(elev(lat,lon)):YOFF,z:wz(lat)}}
 function place(id){const p=byId[id];if(!p)return null;const q=pos(p.lat,p.lon);return Object.assign({},p,q)}
 /* מצלמה מעל מקום: height = גובה המצלמה מעל הקרקע (יחידות; 1000 ≈ 111 ק״מ), tilt = זווית מבט מהאנך (0 = מלמעלה, 70 = כמעט אופקי), az = כיוון המצלמה (0 = מדרום לצפון) */
 function camAt(id,height,tilt,az){const p=typeof id=='string'?place(id):id;if(!p)return null;height=height||600;tilt=tilt==null?35:tilt;az=(az||0)*Math.PI/180;const d=height*Math.tan(tilt*Math.PI/180);
  return{pos:[p.x+Math.sin(az)*d,p.y+height,p.z+Math.cos(az)*d],tgt:[p.x,p.y,p.z]}}
 /* ----- תוויות ----- */
 function label(lines,opt){opt=opt||{};const c=document.createElement('canvas'),x=c.getContext('2d'),fs=opt.fs||56,pad=22;
  x.font='800 '+fs+'px Heebo,Arial,sans-serif';let w=0;lines.forEach((l,i)=>{x.font=(i?'600 ':'800 ')+(i?fs*.6:fs)+'px Heebo,Arial,sans-serif';w=Math.max(w,x.measureText(l).width)});
  const lh=fs*1.25,h=lh+(lines.length-1)*fs*.75;c.width=Math.ceil(w+pad*2);c.height=Math.ceil(h+pad*1.1);
  const W=c.width,Hh=c.height,r=22;x.fillStyle=opt.bg||'rgba(40,28,10,.8)';x.beginPath();x.moveTo(r,0);x.arcTo(W,0,W,Hh,r);x.arcTo(W,Hh,0,Hh,r);x.arcTo(0,Hh,0,0,r);x.arcTo(0,0,W,0,r);x.fill();
  x.strokeStyle=opt.border||'#e8c068';x.lineWidth=3;x.stroke();x.direction='rtl';x.textAlign='center';x.textBaseline='middle';
  lines.forEach((l,i)=>{x.font=(i?'600 ':'800 ')+(i?fs*.6:fs)+'px Heebo,Arial,sans-serif';x.fillStyle=i?'#f1e4c4':(opt.color||'#ffe9a8');x.fillText(l,W/2,i?pad*.55+lh+(i-1)*fs*.75+fs*.3:pad*.55+lh/2)});
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false}));s.userData.ar=c.width/c.height;s.renderOrder=30;return s}
 const stoneM=()=>new THREE.MeshBasicMaterial({color:0xfff1d0,fog:false}),darkM=()=>new THREE.MeshBasicMaterial({color:0x8d7447,fog:false});
 function marker(p){const g=new THREE.Group(),b=(w,h,d,x,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||stoneM());o.position.set(x,h/2,z);g.add(o);return o};
  switch(p.kind){
   case'temple':{const gm=new THREE.MeshBasicMaterial({color:0xffd45a,fog:false});b(2.6,1.4,2.6,0,0,stoneM());b(1.5,2.4,1.5,0,0,gm).position.y=1.6;const bm=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,30,10,1,true),new THREE.MeshBasicMaterial({color:0xffd45a,transparent:true,opacity:.5,fog:false,depthWrite:false}));bm.position.y=15;g.add(bm);
    for(let i=0;i<9;i++){const a=i*.7;b(.8,.8,.8,Math.cos(a)*2.6,Math.sin(a)*2.6)}break}
   case'city':for(let i=0;i<(p.rank<3?7:4);i++){const a=i*2.3;b(.9,.7+((i*7)%3)*.3,.9,Math.cos(a)*(.4+i*.3),Math.sin(a)*(.4+i*.3))}break;
   case'fortress':{const m=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.6,1.6,14),darkM());m.position.y=.8;g.add(m);b(1.5,.6,1.5,0,0,stoneM()).position.y=1.9;break}
   case'palm':for(let i=0;i<6;i++){const a=i*1.1,r=.4+(i%3)*.5,t=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,1.5,5),darkM());t.position.set(Math.cos(a)*r,.75,Math.sin(a)*r);g.add(t);const c=new THREE.Mesh(new THREE.ConeGeometry(.5,.6,6),new THREE.MeshBasicMaterial({color:0x3f8f3a,fog:false}));c.position.set(Math.cos(a)*r,1.7,Math.sin(a)*r);g.add(c)}b(1.2,.5,1.2,0,0);break;
   case'harbor':{const m=new THREE.MeshBasicMaterial({color:0xcfc3a4,fog:false});[[-.9,.35],[.9,-.35]].forEach(([s,e])=>{const t=new THREE.Mesh(new THREE.TorusGeometry(2.2,.28,6,18,Math.PI*.85),m);t.rotation.x=-Math.PI/2;t.rotation.z=e>0?Math.PI*.65:-Math.PI*.5;t.position.set(-3.2,.2,s*1.2);g.add(t)});b(1,.8,1,0,0);b(.5,1.6,.5,-3.5,0);break}
   case'mount':{const m=new THREE.Mesh(new THREE.ConeGeometry(.9,1.5,8),new THREE.MeshBasicMaterial({color:0x7f8f55,fog:false}));m.position.y=.75;g.add(m);break}
   default:return null}
  return g}
 /* ----- בנייה ----- */
 function build(){if(built||!D)return;built=true;
  G=new THREE.Group();G.name='eretz';G.visible=false;
  const gw=Math.max(2,Math.floor(hw/1)),gh=Math.max(2,Math.floor(hh/1));
  const tb=D.tbox||box,pos_=new Float32Array(hw*hh*3),uv=new Float32Array(hw*hh*2);
  for(let j=0;j<hh;j++)for(let i=0;i<hw;i++){const k=j*hw+i,lon=box[0]+(box[1]-box[0])*i/(hw-1),lat=box[3]-(box[3]-box[2])*j/(hh-1);pos_[k*3]=wx(lon);pos_[k*3+1]=yOf(H[k]);pos_[k*3+2]=wz(lat);uv[k*2]=(lon-tb[0])/(tb[1]-tb[0]);uv[k*2+1]=(lat-tb[2])/(tb[3]-tb[2])}
  const idx=new Uint32Array((hw-1)*(hh-1)*6);let n=0;for(let j=0;j<hh-1;j++)for(let i=0;i<hw-1;i++){const a=j*hw+i,b=a+1,c=a+hw,d=c+1;idx[n++]=a;idx[n++]=c;idx[n++]=b;idx[n++]=b;idx[n++]=c;idx[n++]=d}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos_,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeBoundingSphere();
  const mat=new THREE.MeshBasicMaterial({color:0x8a8a7a,fog:false});mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;G.add(mesh);
  getTex().then(t=>{mat.map=t;mat.color.set(0xffffff);mat.needsUpdate=true},()=>{})
  PL.forEach(r=>{const p=place(r[0]);const m=marker(p);if(m){m.position.set(p.x,p.y,p.z);m.userData.p=p;G.add(m);marks.push(m)}
   if(p.kind=='label'&&0)return;const s=label([p.he].concat(p.conf=='estimated'?['משוער']:[]),{fs:p.rank==1?64:52,color:p.conf=='estimated'?'#ffd0a0':null,bg:p.rank==1?'rgba(60,40,10,.88)':null});s.userData.p=p;s.userData.big=p.rank==1;s.userData.rank=p.rank;s.userData.off=(p.rank==1?2.6:2);s.position.set(p.x,p.y+4,p.z);G.add(s);labels.push(s)});
  RG.forEach(r=>{const y0=pos(r[2],r[3]),s=label([r[1]],{fs:84,color:'#fff4cf',bg:'rgba(20,40,60,.0)',border:'rgba(0,0,0,0)'});s.userData.region=1;s.userData.rg=r;s.userData.ar2=1;s.userData.big=1;s.position.set(y0.x,y0.y+30,y0.z);G.add(s);labels.push(s)});
  scene.add(G);ui();if(on&&panel)panel.style.display='block'}
 function b64(s){if(typeof s!='string')return s;const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u}   /* מחרוזת base64 (קובץ הבנייה היחיד) או Uint8Array (מיכל .bin של האתר החי) */
 /* ----- טעינה עצלנית ----- */
 let decP=null;
 function decodeData(){if(H)return Promise.resolve();if(decP)return decP;decP=new Promise((res,rej)=>{const d=D=window.ERETZ_DATA;if(!d)return rej(new Error('no data'));box=d.box;hw=d.hw;hh=d.hh;
  const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=hw;c.height=hh;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const px=x.getImageData(0,0,hw,hh).data;const h=new Float32Array(hw*hh);for(let k=0;k<hw*hh;k++)h[k]=(px[k*4]*256+px[k*4+1])/16-600;H=h;res()}catch(e){rej(e)}};im.onerror=()=>rej(new Error('height png'));
  im.src=URL.createObjectURL(new Blob([b64(d.h)],{type:'image/png'}))});decP.catch(()=>{decP=null});return decP}
 /* נתוני הארץ: מוטמעים (window.ERETZ_DATA – קובץ הבנייה היחיד) או בייטים אטומים p/eretz.<hash>.bin (window.ERETZ_URL; gzip, octet-stream – מסנני נטפרי/אתרוג לא נוגעים) = [uint32 אורך כותרת][כותרת JSON][PNG גבהים][WebP מרקם]; פענוח ב-DecompressionStream */
 let dataP=null;
 function fetchData(){if(window.ERETZ_DATA)return Promise.resolve(window.ERETZ_DATA);if(dataP)return dataP;
  dataP=new Promise((res,rej)=>{
   if(window.ERETZ_URL){if(typeof DecompressionStream=='undefined')return rej(new Error('no DecompressionStream'));
    return fetch(window.ERETZ_URL,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.arrayBuffer()})
     .then(b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(ab=>{
      const dv=new DataView(ab),hl=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl))),o=4+hl;
      h.h=new Uint8Array(ab,o,h.hl);h.tex=new Uint8Array(ab,o+h.hl,h.tl);window.ERETZ_DATA=h;res(h)}).catch(rej)}
   const src=window.ERETZ_SRC;if(!src)return rej(new Error('ERETZ data not bundled'));   /* ישן: סקריפט חיצוני */
   const s=document.createElement('script');s.src=src;s.onload=()=>window.ERETZ_DATA?res(window.ERETZ_DATA):rej(new Error('ERETZ data empty'));s.onerror=()=>rej(new Error('ERETZ data failed to load'));document.head.appendChild(s)});
  dataP.catch(()=>{dataP=null});return dataP}
 function load(){if(loadP)return loadP;loadP=fetchData().then(()=>decodeData()).then(()=>{build();return true});
  loadP.catch(e=>{loadP=null;console.error('ERETZ',e);note('לא הצלחנו לטעון את מפת הארץ – נסו שוב')});return loadP}
 /* מרקם משותף (תצוגה מפורשת + רקע) */
 let texP=null;
 function getTex(){if(texP)return texP;texP=new Promise((res,rej)=>{if(!D||!D.tex)return rej(new Error('no tex'));const im=new Image();im.onload=()=>{const t=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;res(t)};im.onerror=()=>rej(new Error('tex decode'));im.src=URL.createObjectURL(new Blob([b64(D.tex)],{type:'image/webp'}))});texP.catch(()=>{texP=null});return texP}
 /* ----- הצגה / הסתרה ----- */
 function localHide(h){if(h===hiddenLocal)return;hiddenLocal=h;
  if(h){locVis=[];scene.children.forEach(o=>{if(o===G||o.isLight||o.name=='worldCine'||o.name=='risRoute')return;if(o.visible){locVis.push(o);o.visible=false}})}
  else{locVis.forEach(o=>{o.visible=true});locVis=[]}}
 function fly(p,t,dur){try{tw=null}catch(e){}etw={t:0,dur:Math.max(.3,dur||2.6),p0:camera.position.clone(),t0:controls.target.clone(),p1:new THREE.Vector3(p[0],p[1],p[2]),t1:new THREE.Vector3(t[0],t[1],t[2])};controls.enabled=false}
 function flyTo(id,o){o=o||{};const c=camAt(id,o.height||700,o.tilt==null?38:o.tilt,o.az||0);if(c)fly(c.pos,c.tgt,o.dur)}
 function show(o){o=o||{};if(typeof walk!='undefined'&&walk&&typeof setWalk=='function')setWalk(false);if(!on){saved={p:camera.position.clone(),t:controls.target.clone(),max:controls.maxDistance}}on=true;
  if(!built){note('טוענים את מפת הארץ…');load().then(()=>{note('');if(on&&o.fly!==false)flyTo('jerusalem',{height:2600,tilt:42,dur:3.2})},()=>{on=false})}
  else if(o.fly!==false)flyTo('jerusalem',{height:2600,tilt:42,dur:3.2});
  if(panel)panel.style.display='block';const b=$$('bEretz');if(b)b.classList.add('on')}
 function hide(o){o=o||{};on=false;etw=null;controls.enabled=true;localHide(false);wReset();if(G)G.visible=false;if(panel)panel.style.display='none';
  if(saved&&o.restore!==false){camera.position.copy(saved.p);controls.target.copy(saved.t);controls.update()}
  camera.near=.3;camera.far=8000;camera.updateProjectionMatrix();lastNF='';if(scene.fog&&fog0){scene.fog.near=fog0[0];scene.fog.far=fog0[1]}controls.maxDistance=6500;
  const b=$$('bEretz');if(b)b.classList.remove('on')}
 function note(t){let d=$$('ertzNote');if(!d){d=document.createElement('div');d.id='ertzNote';d.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:46;background:rgba(40,28,10,.9);color:#f6e6bd;border:1px solid #e8c068;border-radius:14px;padding:8px 18px;font:600 15px system-ui,sans-serif;direction:rtl;display:none';document.body.appendChild(d)}d.textContent=t;d.style.display=t?'block':'none'}
 /* ----- חלונית ושליטה ----- */
 function ui(){if(panel)return;panel=document.createElement('div');panel.id='ertzP';panel.style.cssText='position:fixed;left:12px;top:285px;z-index:46;display:none;background:rgba(14,22,38,.86);color:#f6e6bd;border:1px solid #c9a24a;border-radius:14px;padding:10px 12px;font:600 13px system-ui,sans-serif;direction:rtl;max-width:230px';
  const sel=PL.filter(r=>r[4]!='label').map(r=>'<option value="'+r[0]+'">'+r[1]+'</option>').join('');
  panel.innerHTML='<div style="font-size:15px;color:#ffe9a8;margin-bottom:6px">🗺️ ארץ ישראל בימי בית שני</div><select id="ertzSel" style="width:100%;margin-bottom:6px;font:inherit;padding:3px;background:#1d2a40;color:#f6e6bd;border:1px solid #6b5a30;border-radius:6px"><option value="">קפצו אל מקום…</option>'+sel+'</select>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="ertzAll" class="alt">כל הארץ</button>'+(haveW()?'<button id="ertzWorld" class="alt">🌍 העולם העתיק</button>':'')+'<button id="ertzNames" class="alt">שמות ✓</button><button id="ertzBack">🕍 חזרה לדגם</button></div><div style="font-size:11px;opacity:.75;margin-top:6px">קנה המידה קולנועי והגבהים מוגזמים פי 5.5. ערים ושטחים מסומנים "משוער" אינם מדויקים.'+(haveW()?' בהתרחקות מופיע העולם שמסביב: שם ההרים מוגזמים יותר, והצבעים, הנהרות והאגמים משוערים.':'')+'</div>';
  document.body.appendChild(panel);
  $$('ertzSel').onchange=e=>{if(e.target.value){flyTo(e.target.value,{height:600,tilt:38});e.target.value=''}};
  $$('ertzAll').onclick=()=>flyTo('jerusalem',{height:3400,tilt:30,dur:2.4});
  if($$('ertzWorld'))$$('ertzWorld').onclick=flyWorld;
  $$('ertzNames').onclick=()=>{showNames=!showNames;$$('ertzNames').textContent=showNames?'שמות ✓':'שמות'};
  $$('ertzBack').onclick=()=>hide({restore:true});
  const mb=$$('bMap');if(mb&&!$$('bEretz')){const b=document.createElement('button');b.id='bEretz';b.textContent='🗺️ ארץ ישראל בתלת־ממד';b.style.cssText='background:linear-gradient(90deg,#4f9a5a,#e8c068);color:#1b1405';b.onclick=()=>on?hide({restore:true}):show();mb.after(b)}}
 /* כפתור הכניסה נוצר מיד (לפני הטעינה העצלנית) */
 function earlyBtn(){const mb=$$('bMap');if(mb&&!$$('bEretz')){const b=document.createElement('button');b.id='bEretz';b.textContent='🗺️ ארץ ישראל בתלת־ממד';b.style.cssText='background:linear-gradient(90deg,#4f9a5a,#e8c068);color:#1b1405';b.onclick=()=>on?hide({restore:true}):show();mb.after(b)}}
 try{earlyBtn()}catch(e){}
 /* ===== רקע קבוע: הארץ כולה כאופק רחוק (בקנה מידה אמיתי, במטרים; ראשית = הר הבית בקואורדינטות ירושלים) ===== */
 const B_LAT=31.7785,B_LON=35.2345,B_MX=111320*Math.cos(B_LAT*Math.PI/180),B_MZ=111200,B_PIV=740;   /* ראשית המודל המקומי (0,0) = B_LAT,B_LON; x מזרח, z דרום, אמה ≈ 0.5 מ'; גובה 0 ≈ 740 מ' */
 const BD_CFG={vex:2.2,r1:1750,r2:5500,gain:1.15,seam:.18,hmax:.86,hl:34000,hide:3e6,maxZoom:1500000,m0:2600,m1:7500,near:[.80,.70,.50],nearK:.55};   /* vex: הגזמת גובה ההרים הרחוקים (נכנסת בהדרגה עם המרחק); r1/r2: מטרים מההר – עד r1 הגובה כמו השטח המקומי (terrH), ומ-r2 נתוני SRTM; seam/hmax/hl: ערפל אופק (בקצה השטח המקומי / רחוק מאוד / אורך אקספוננט, מ'); hide: גובה מצלמה (אמות) שמעליו הרקע כבוי */
 let bd=null,bdTried=false,bdTL=0;
 const bdEnabled=()=>{try{if(typeof LITE!='undefined'&&LITE)return false;if(/[?&]backdrop=0/.test(location.search))localStorage.setItem('bh_backdrop','0');if(/[?&]backdrop=1/.test(location.search))localStorage.removeItem('bh_backdrop');return localStorage.getItem('bh_backdrop')!=='0'}catch(e){return true}};
 const sm_=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
 function elevC(lat,lon){   /* גובה בספליין קטמול־רום (חלק יותר מאינטרפולציה לינארית על רשת 1.1 ק״מ) */
  const u=(lon-box[0])/(box[1]-box[0])*(hw-1),v=(box[3]-lat)/(box[3]-box[2])*(hh-1),i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j;
  const g=(a,b)=>H[Math.max(0,Math.min(hh-1,b))*hw+Math.max(0,Math.min(hw-1,a))];
  const cr=(p0,p1,p2,p3,t)=>p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)));
  const r0=cr(g(i-1,j-1),g(i,j-1),g(i+1,j-1),g(i+2,j-1),fu),r1=cr(g(i-1,j),g(i,j),g(i+1,j),g(i+2,j),fu),r2=cr(g(i-1,j+1),g(i,j+1),g(i+1,j+1),g(i+2,j+1),fu),r3=cr(g(i-1,j+2),g(i,j+2),g(i+1,j+2),g(i+2,j+2),fu);
  return cr(r0,r1,r2,r3,fv)}
 function bdAxis(a,b,nat){   /* צירי הרשת: צפוף (120 מ') ליד הר הבית ומתרחב עד פי 2 מרזולוציית הנתון; כולל את הגבולות במדויק */
  const out=[0],st=d=>Math.min(2*nat,120+.035*d);let x=0;while(x<b-1){x=Math.min(b,x+st(x));out.push(x)}x=0;while(x>a+1){x=Math.max(a,x-st(-x));out.unshift(x)}return out}
 function bdY(xx,zz){   /* גובה הרקע (מ') בנקודה: משמש גם את רשת השטח וגם את המקומות שעומדים עליה */
  const lat=B_LAT-zz/B_MZ,lon=B_LON+xx/B_MX,r=Math.max(Math.abs(xx),Math.abs(zz)),cl=v=>Math.max(-3500,Math.min(3500,v));
  const hv=(elevC(Math.max(box[2],Math.min(box[3],lat)),Math.max(box[0],Math.min(box[1],lon)))-B_PIV)*(1+(BD_CFG.vex-1)*sm_(3000,25000,r));
  if(typeof terrH=='function'&&r<BD_CFG.r2){const k=sm_(BD_CFG.r1,BD_CFG.r2,r),hl=terrH(cl(xx*2),cl(zz*2))*.5;return hl+(hv-hl)*k}
  return hv}
 /* ===== מקומות על האופק: ערים, מבצרים והרים בתלת־ממד, בכיוון ובמרחק האמיתיים מהר הבית ===== */
 const PL_CFG={minY:60,dot:.008,txt:.05,lift:.055};   /* minY: גובה מצלמה (אמות) שממנו מוצגים; dot/txt: גודל זוויתי של הסמל והשם; lift: גובה השם מעל הסמל */
 let plOn=true;try{const m=/[?&]places=([01])/.exec(location.search);if(m)localStorage.setItem('bh_places',m[1]);plOn=localStorage.getItem('bh_places')!=='0'}catch(e){}
 const plXZ=(lat,lon)=>({x:(lon-B_LON)*B_MX,z:-(lat-B_LAT)*B_MZ});
 function bdPlaces(sc){const g=new THREE.Group();g.name='eretzPlaces';g.visible=false;const list=[];
  PL.forEach(r=>{const p=byId[r[0]],q=plXZ(p.lat,p.lon),km=Math.hypot(q.x,q.z)/1000;
   if((km<5.5&&p.id!='jerusalem')||p.lat<box[2]||p.lat>box[3]||p.lon<box[0]||p.lon>box[1])return;   /* ירושלים והר המשחה כבר בדגם המקומי */
   const y=bdY(q.x,q.z),m=marker(p);if(m){m.position.set(q.x,y,q.z);g.add(m)}
   const t=label([p.he,(p.conf=='estimated'?'משוער · ':'')+Math.round(km)+' ק״מ'],{fs:84,bg:'rgba(24,14,4,.95)',border:'#ffd66b',color:p.conf=='estimated'?'#ffd0a0':'#ffffff'});g.add(t);
   list.push({id:p.id,rank:p.rank,km,farOnly:p.id=='jerusalem',base:new THREE.Vector3(q.x,y,q.z),m,t})});
  sc.add(g);return{g,list,v:new THREE.Vector3()}}
 function plButton(show){let b=$$('ertzPlaces');if(!b){if(!show)return;b=document.createElement('button');b.id='ertzPlaces';b.type='button';
   b.style.cssText='position:fixed;left:70px;bottom:12px;z-index:46;padding:7px 14px;border-radius:18px;border:1px solid #c9a24a;background:rgba(32,24,12,.82);color:#f6e6bd;font:700 14px Heebo,Arial,sans-serif;cursor:pointer;direction:rtl';
   b.onclick=()=>cities(!plOn);document.body.appendChild(b)}
  b.style.display=show?'':'none';const t=plOn?'🏙️ ערי הארץ: מוצגות':'🏙️ ערי הארץ: מוסתרות';if(b.textContent!==t)b.textContent=t}
 function cities(v){if(v===undefined)return plOn;plOn=!!v;try{localStorage.setItem('bh_places',plOn?'1':'0')}catch(e){}return plOn}
 /* בחירת השמות בלי חפיפה: לפי חשיבות ואז קרבה */
 function plDraw(c,want,fade){const P=bd.pl;bd.used=[];if(!P)return;if(quiet_){P.g.visible=false;plButton(false);return}   /* בזמן מפת תקופה: השמות שלה במקום אלה */
  const high=!!bw&&bw.k>0&&c.position.y>700000;   /* מבט על העולם כולו: מערי הארץ נשארת רק ירושלים, והסמלים לא גדלים בלי סוף */const can=want&&fade>.6&&(camera.position.y>PL_CFG.minY||onMap())&&!window.TOUR_ACTIVE;plButton(can);P.g.visible=can&&plOn;if(!P.g.visible)return;
  c.updateMatrixWorld();const el=renderer.domElement,W=el.clientWidth||innerWidth,Hh=el.clientHeight||innerHeight,px=PL_CFG.txt/(2*Math.tan(c.fov*Math.PI/360))*Hh,used=bd.used;
  P.list.forEach(o=>{o.d=c.position.distanceTo(o.base)});
  P.list.slice().sort((a,b)=>a.rank-b.rank||a.d-b.d).forEach(o=>{const d=o.d,h=d*PL_CFG.txt*(o.rank<3?1.1:.95);if(o.m)o.m.scale.setScalar(bw?Math.min(5000,d*PL_CFG.dot):d*PL_CFG.dot);
   if(high&&o.id!='jerusalem'){o.t.visible=false;if(o.m)o.m.visible=false;return}
   o.t.position.set(o.base.x,o.base.y+d*PL_CFG.lift,o.base.z);o.t.scale.set(h*o.t.userData.ar,h,1);
   P.v.copy(o.t.position).project(c);let vis=P.v.z<1&&Math.abs(P.v.x)<1.1&&Math.abs(P.v.y)<1.1;
   if(vis){const x=(P.v.x+1)/2*W,y=(1-P.v.y)/2*Hh,hh=px*(o.rank<3?1.1:.95),w=hh*o.t.userData.ar,bx=[x-w/2,x+w/2,y-hh/2,y+hh/2];
    vis=!used.some(q=>bx[0]<q[1]&&bx[1]>q[0]&&bx[2]<q[3]&&bx[3]>q[2]);if(vis)used.push(bx)}
   if(o.farOnly&&d<9000)vis=false;if(o.m)o.m.visible=!o.farOnly||d>=9000;
   o.t.visible=vis})}
 function bdBuild(){return new Promise((res,rej)=>{
  const X=bdAxis((box[0]-B_LON)*B_MX,(box[1]-B_LON)*B_MX,(box[1]-box[0])/(hw-1)*B_MX),Z=bdAxis(-(box[3]-B_LAT)*B_MZ,-(box[2]-B_LAT)*B_MZ,(box[3]-box[2])/(hh-1)*B_MZ),nx=X.length,nz=Z.length;
  const pos=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2),tb=D.tbox||box,hasT=typeof terrH=='function',cl=(v,m)=>Math.max(-m,Math.min(m,v));let j=0;
  const rows=()=>{const t0=performance.now();try{while(j<nz&&performance.now()-t0<7){const zz=Z[j],lat=B_LAT-zz/B_MZ;for(let i=0;i<nx;i++){const xx=X[i],lon=B_LON+xx/B_MX,r=Math.max(Math.abs(xx),Math.abs(zz)),k=j*nx+i;
     const y=bdY(xx,zz);
     pos[k*3]=xx;pos[k*3+1]=y;pos[k*3+2]=zz;uv[k*2]=(lon-tb[0])/(tb[1]-tb[0]);uv[k*2+1]=(lat-tb[2])/(tb[3]-tb[2])}j++}
    if(j<nz)return setTimeout(rows,0);fin()}catch(e){rej(e)}};
  const fin=()=>{try{const idx=new Uint32Array((nx-1)*(nz-1)*6);let n=0;for(let b=0;b<nz-1;b++)for(let a=0;a<nx-1;a++){const p=b*nx+a,q=p+1,r=p+nx,s=r+1;idx[n++]=p;idx[n++]=r;idx[n++]=q;idx[n++]=q;idx[n++]=r;idx[n++]=s}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e7);
   const U={uSeam:{value:BD_CFG.seam},uMax:{value:BD_CFG.hmax},uL:{value:BD_CFG.hl},uD0:{value:1750},uFade:{value:0},uFN:{value:900},uFF:{value:3100},uR:{value:new THREE.Vector2(BD_CFG.m0,BD_CFG.m1)},uNear:{value:new THREE.Vector3(...BD_CFG.near)},uNK:{value:BD_CFG.nearK},uBnd:{value:new THREE.Vector4(X[0],X[nx-1],Z[0],Z[nz-1])},uEdge:{value:1}};   /* uEdge: טשטוש קצה הארץ אל האופק; 0 כשהעולם שמסביב מוצג */
   const mat=new THREE.MeshBasicMaterial({color:0x8a8a7a,fog:true});
   mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vBdXZ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBdXZ=position.xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vBdXZ;uniform float uSeam,uMax,uL,uD0,uFade,uFN,uFF,uNK,uEdge;uniform vec4 uBnd;uniform vec2 uR;uniform vec3 uNear;').replace('#include <map_fragment>','#include <map_fragment>\n float bdR=max(abs(vBdXZ.x),abs(vBdXZ.y));diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*uNear,uNK*(1.0-smoothstep(uR.x,uR.y*1.8,bdR)));').replace('#include <fog_fragment>',
     '#ifdef USE_FOG\n float bdF=fogDepth<uD0?uSeam*fogDepth/uD0:uSeam+(uMax-uSeam)*(1.0-exp(-(fogDepth-uD0)/uL));\n bdF=max(bdF,smoothstep(uFN,uFF,fogDepth)*(1.0-smoothstep(uR.x,uR.y,bdR)));\n float bdE=min(min(vBdXZ.x-uBnd.x,uBnd.y-vBdXZ.x),min(vBdXZ.y-uBnd.z,uBnd.w-vBdXZ.y));\n bdF=max(bdF,(1.0-smoothstep(0.0,30000.0,bdE))*uEdge);bdF=mix(1.0,bdF,uFade);\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,bdF);\n#endif')};
   const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xbcd4ec,1,1e9);const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;sc.add(mesh);
   const cam=new THREE.PerspectiveCamera(camera.fov,camera.aspect,6,900000);
   bd={sc,cam,mesh,mat,U,tris:n/3,verts:nx*nz,ready:false,grid:{X,Z,pos,nx,nz},used:[]};try{bd.pl=bdPlaces(sc)}catch(e){console.warn('ERETZ places off:',e&&e.message||e)}
   getTex().then(t=>{mat.map=t;mat.color.set(0xffffff);mat.needsUpdate=true;bd.ready=true;res()},e=>{bd.ready=true;res()})}catch(e){rej(e)}};
  rows()})}
 function bdStart(){if(bdTried||!bdEnabled())return;bdTried=true;
  fetchData().then(()=>decodeData()).then(()=>bdBuild()).catch(e=>{bd=null;try{console.warn('ERETZ backdrop off:',e&&e.message||e)}catch(x){}})}
 function bdSchedule(){const go=()=>{try{const l=document.getElementById('load');if(!(typeof SV!='undefined'&&typeof renderer!='undefined')||(l&&l.style.display!='none'))return setTimeout(go,1500);if(window.requestIdleCallback)requestIdleCallback(bdStart,{timeout:6000});else setTimeout(bdStart,500)}catch(e){}};setTimeout(go,4000)}
 /* ===== העולם העתיק על האופק ובמבט מלמעלה (src/world_terrain.js) =====
    שלושה מעברי ציור: העולם (מצלמה משלו, מישור קרוב רחוק – דיוק עומק), ניקוי עומק, ארץ ישראל (כמו קודם), ניקוי עומק, המודל. לארץ ישראל יש חור ברשת העולם, כך שאין כפל שטח.
    נטען רק אחרי שהרקע מוכן, ורק כשמתרחקים מלמעלה (או בהליכה במחשב חזק). בזמן סיור לא מצויר. כל כשל = בדיוק המראה שהיה קודם. כבוי יחד עם הרקע (LITE, ?backdrop=0). */
 const BW={zoomMin:6e6,zoomMax:2.2e7,hide:5e7,loadY:2500,nearKm:450,cut:[180000,320000],namesAlt:120000};   /* zoom/hide: אמות; nearKm: בגובה נמוך מצוירים רק משולשים עד המרחק הזה; cut: מטרים שמעבר להם הולך רגל לא רואה; namesAlt: גובה (מ') שממנו שמות הארצות */
 let bw=null,bwBusy=false,bwFail=false;
 const walking=()=>typeof walk!='undefined'&&!!walk;
 const lblOn=()=>typeof lblMode=='undefined'||lblMode!='off';
 const tourNow=()=>{try{return !!window.TOUR_ACTIVE||(typeof window.tourOn=='function'&&window.tourOn())||document.body.classList.contains('han')}catch(e){return false}};
 const zoomMax=()=>bw?Math.min(BW.zoomMax,Math.max(BW.zoomMin,1.1e7/(camera.aspect||1))):BD_CFG.maxZoom;   /* טלפון לאורך צריך להתרחק יותר */
 function bwOff(e){bwFail=true;if(bw&&bd)bd.sc.remove(bw.names);bw=null;if(bd){bd.U.uEdge.value=1;bd.cam.near=6;bd.cam.far=900000;bd.cam.updateProjectionMatrix()}
  if(controls.maxDistance>BD_CFG.maxZoom)controls.maxDistance=BD_CFG.maxZoom;try{console.warn('ERETZ horizon world off:',e&&e.message||e)}catch(x){}}
 function bwLoad(){if(bw||bwBusy||bwFail||!haveW()||!bd||!bd.grid)return;bwBusy=true;
  WORLDT.load().then(()=>WORLDT.texture()).then(t=>{bwBusy=false;bwBuild(t)}).catch(e=>{bwBusy=false;bwOff(e)})}
 function bwBuild(tex){const g=bd.grid,sx=B_MX/K,sy=BD_CFG.vex/EY,sz=B_MZ/K,oy=-B_PIV*BD_CFG.vex,px=(J[0]-B_LON)*B_MX,py=oy-WORLDT.Y0*sy,pz=(B_LAT-J[1])*B_MZ;   /* יחידות העולם -> מטרים של הרקע */
  const geo=WORLDT.geometry({step:wStep(),inner:{box,hw:g.nx,hh:g.nz,lon:i=>B_LON+g.X[i]/B_MX,lat:j=>B_LAT-g.Z[j]/B_MZ,y:(i,j)=>(g.pos[(j*g.nx+i)*3+1]-oy)/sy+WORLDT.Y0}});
  const P=geo.attributes.position.array,I=geo.index.array,sub=[],R=BW.nearKm*1000;
  for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=(P[a]+P[b]+P[c])/3*sx+px,z=(P[a+2]+P[b+2]+P[c+2])/3*sz+pz;if(x*x+z*z<R*R)sub.push(I[i],I[i+1],I[i+2])}
  const ng=new THREE.BufferGeometry();['position','uv','aFade'].forEach(n=>ng.setAttribute(n,geo.attributes[n]));ng.setIndex(sub);
  const U={uK:{value:0},uCut:{value:1},uC:{value:new THREE.Vector2(BW.cut[0],BW.cut[1])},uHaze:{value:new THREE.Color(0xbcd4ec)}};['uSeam','uMax','uL','uD0','uFade'].forEach(n=>U[n]=bd.U[n]);   /* אותו אובך בדיוק כמו ארץ ישראל */
  const mat=new THREE.MeshBasicMaterial({map:tex,fog:false});
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aFade;varying float vWFade;varying float vWD;').replace('#include <project_vertex>','#include <project_vertex>\nvWFade=aFade;vWD=-mvPosition.z;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSeam,uMax,uL,uD0,uFade,uK,uCut;uniform vec2 uC;uniform vec3 uHaze;varying float vWFade;varying float vWD;').replace('#include <fog_fragment>',
    '#include <fog_fragment>\n float bwF=vWD<uD0?uSeam*vWD/uD0:uSeam+(uMax-uSeam)*(1.0-exp(-(vWD-uD0)/uL));\n bwF=max(bwF,uCut*smoothstep(uC.x,uC.y,vWD));\n bwF=mix(1.0,bwF,uFade);\n gl_FragColor.rgb=mix(uHaze,gl_FragColor.rgb,uK*(1.0-vWFade)*(1.0-bwF));')};
  const sc=new THREE.Scene(),mk=gg=>{const m=new THREE.Mesh(gg,mat);m.scale.set(sx,sy,sz);m.position.set(px,py,pz);m.frustumCulled=false;sc.add(m);return m},full=mk(geo),near=mk(ng);
  const names=new THREE.Group();names.name='eretzCountries';names.visible=false;
  const list=WORLDT.places.filter(p=>p.kind=='region'||p.id=='yamgadol').map(p=>{const water=p.kind=='water',s=label([p.he],{fs:72,color:water?'#e2f2ff':'#fff4cf',bg:water?'rgba(14,44,74,.74)':'rgba(40,28,10,.74)',border:water?'#8fc4e8':'#e8c068'}),q=plXZ(p.lat,p.lon);
   names.add(s);return{s,id:p.id,rank:p.rank,base:new THREE.Vector3(q.x,(WORLDT.height(p.lat,p.lon)-WORLDT.Y0)*sy+oy,q.z)}}).sort((a,b)=>a.rank-b.rank);
  bd.sc.add(names);
  bw={sc,cam:new THREE.PerspectiveCamera(camera.fov,camera.aspect,20000,6e6),full,near,mat,U,names,list,k:0,checked:false,v:new THREE.Vector3(),tris:geo.index.count/3,nearTris:sub.length/3}}
 /* בכל פריים: מחזיר true כשצריך לצייר את מעבר העולם */
 function bwFrame(c,dt,want){const tour=tourNow();
  if(!bw){if(want&&!tour&&(camera.position.y>BW.loadY||onMap()||(walking()&&wStep()<.3)))bwLoad();return false}   /* טלפון חלש בהליכה: רק שמות כיוון, בלי שטח */
  bw.k=want&&!tour?Math.min(1,bw.k+dt/1.5):Math.max(0,bw.k-dt/.4);bd.U.uEdge.value=1-bw.k;
  const alt=c.position.y,dist=c.position.length(),side=Math.hypot(c.position.x,c.position.z);
  const n=alt>60000?(alt-40000)*.4:6,f=dist>150000?dist+900000:900000;   /* מגבוה: מישור קרוב רחוק יותר (דיוק עומק) וטווח שמגיע עד קצה הארץ; למטה – כמו קודם */
  if(bd.cam.near!==n||bd.cam.far!==f){bd.cam.near=n;bd.cam.far=f;bd.cam.updateProjectionMatrix()}
  const namesOn=bw.k>.5&&alt>BW.namesAlt&&lblOn()&&!quiet_;bw.names.visible=namesOn;
  if(namesOn){c.updateMatrixWorld();const el=renderer.domElement,W=el.clientWidth||innerWidth,Hh=el.clientHeight||innerHeight,tn=2*Math.tan(c.fov*Math.PI/360),used=bd.pl&&bd.pl.g.visible?bd.used.slice():[];
   bw.list.forEach(o=>{const s=o.s,d=c.position.distanceTo(o.base),hk=o.rank==1?.036:.028,h=d*hk;s.position.set(o.base.x,o.base.y+d*.025,o.base.z);s.scale.set(h*s.userData.ar,h,1);
    bw.v.copy(s.position).project(c);let vis=bw.v.z<1&&Math.abs(bw.v.x)<1.1&&Math.abs(bw.v.y)<1.1;
    if(vis){const x=(bw.v.x+1)/2*W,y=(1-bw.v.y)/2*Hh,hh=hk/tn*Hh,w=hh*s.userData.ar,q=[x-w/2,x+w/2,y-hh/2,y+hh/2];vis=!used.some(r=>q[0]<r[1]&&q[1]>r[0]&&q[2]<r[3]&&q[3]>r[2]);if(vis)used.push(q)}s.visible=vis})}
  if(bw.k<=0)return false;
  const wc=bw.cam,wn=side<60000&&alt<60000?20000:Math.max(50,(alt-40000)*.4),wf=Math.ceil((dist+5.5e6)/1e5)*1e5;   /* בתוך הארץ ולמטה: העולם רחוק לפחות 75 ק״מ */
  if(wc.near!==wn||wc.far!==wf||wc.fov!==c.fov||wc.aspect!==c.aspect){wc.near=wn;wc.far=wf;wc.fov=c.fov;wc.aspect=c.aspect;wc.updateProjectionMatrix()}
  wc.position.copy(c.position);wc.quaternion.copy(c.quaternion);
  const all=dist>120000||side>60000;bw.full.visible=all;bw.near.visible=!all;
  bw.U.uK.value=bw.k;bw.U.uCut.value=1-sm_(20000,80000,alt);bw.U.uHaze.value.copy(bd.sc.fog.color);bw.mat.color.copy(bd.mat.color);return true}
 /* פעם אחת, אחרי הציור הראשון: אם ההצללה (shader) לא נבנתה בכרטיס המסך הזה – מכבים את העולם */
 function bwVerify(){if(bw.checked)return;bw.checked=true;const pr=renderer.info&&renderer.info.programs;if(pr&&pr.some(p=>p.diagnostics&&p.diagnostics.runnable===false))bwOff(new Error('shader'))}
 /* ===== חיבור למפות החיות (src/live_maps.js): צביעת תקופה על המרקם, היטל מקום, נגיעה בשם, טיסה ===== */
 let skin_=null,quiet_=false,ovSeq=0;
 const _mv=new THREE.Vector3(),_hv=new THREE.Vector3();
 /* החלפת המרקם בעותק צבוע (ובחזרה): אותם חומרים והצללות, רק המפה מתחלפת. המקור נשמר ב-userData.baseMap */
 function applySkin(){[[bd&&bd.mat,'il'],[mesh&&mesh.material,'il'],[bw&&bw.mat,'w'],[wm&&wm.material,'w']].forEach(([m,k])=>{if(!m||!m.map)return;const t=skin_&&skin_[k];
   if(t){if(m.map!==t){if(!m.map.isLiveSkin)m.userData.baseMap=m.map;m.map=t}}else if(m.userData.baseMap){m.map=m.userData.baseMap;delete m.userData.baseMap}})}
 function skin(s){skin_=s||null;applySkin()}
 function quiet(v){quiet_=!!v}
 function textures(){return fetchData().then(()=>decodeData()).then(()=>getTex()).then(t=>{const il={img:t.image,box:D.tbox||box};if(!haveW())return{il,w:null};
   return WORLDT.texture().then(w=>({il,w:{img:w.image,box:WORLDT.tbox}}),()=>({il,w:null}))})}
 const inData=(lat,lon)=>!!box&&lon>=box[0]&&lon<=box[1]&&lat>=box[2]&&lat<=box[3];
 const geoLand=(lat,lon)=>inData(lat,lon)?pos(lat,lon):{x:wx(lon),y:haveW()&&WORLDT.loaded?WORLDT.height(lat,lon):yOf(0),z:wz(lat)};   /* תצוגת ארץ ישראל: יחידות */
 function geoBd(lat,lon){const q=plXZ(lat,lon);return{x:q.x,y:inData(lat,lon)?bdY(q.x,q.z):bw?(WORLDT.height(lat,lon)-WORLDT.Y0)*BD_CFG.vex/EY-B_PIV*BD_CFG.vex:-B_PIV*BD_CFG.vex,z:q.z}}   /* רקע: מטרים */
 /* null = אין כרגע מפה חיה על המסך (מבט הר הבית הקרוב) */
 function mapView(){if(on)return built?{mode:'land',cam:camera,at:(la,lo)=>{const p=geoLand(la,lo);return _mv.set(p.x,p.y,p.z)}}:null;
  if(!(bd&&bd.ready&&bd.U.uFade.value>0&&onMap()))return null;
  const c=bd.cam;c.position.copy(camera.position).multiplyScalar(.5);c.quaternion.copy(camera.quaternion);if(c.fov!==camera.fov||c.aspect!==camera.aspect){c.fov=camera.fov;c.aspect=camera.aspect;c.updateProjectionMatrix()}c.updateMatrixWorld();
  return{mode:'horizon',cam:c,at:(la,lo)=>{const p=geoBd(la,lo);return _mv.set(p.x,p.y,p.z)}}}
 /* איזה שם (עיר / אזור / ארץ) מוצג תחת הנגיעה (x,y בפיקסלים של הקנבס) */
 function hitList(){const out=[],city=(s,c,p)=>out.push([s,c,{he:p.he,kind:'city',lat:p.lat,lon:p.lon,note:p.note,est:p.conf=='estimated'}]),land=(s,c,p)=>out.push([s,c,{he:p.he,kind:'country',lat:p.lat,lon:p.lon}]);
  if(on){labels.forEach(s=>{if(!s.visible)return;const u=s.userData;if(u.p)city(s,camera,u.p);else if(u.rg)out.push([s,camera,{he:u.rg[1],kind:'region',lat:u.rg[2],lon:u.rg[3]}])});wLab.forEach(s=>{if(s.visible&&s.userData.w)land(s,camera,s.userData.w)})}
  else if(bd){if(bd.pl&&bd.pl.g.visible)bd.pl.list.forEach(o=>{if(o.t.visible)city(o.t,bd.cam,byId[o.id])});
   if(bw&&bw.names.visible)bw.list.forEach(o=>{if(o.s.visible)land(o.s,bd.cam,WORLDT.places.find(p=>p.id==o.id))})}
  return out}
 function hit(x,y){if(!mapView())return null;const el=renderer.domElement,W=el.clientWidth||innerWidth,H=el.clientHeight||innerHeight;let best=null,bd_=1e9;
  hitList().forEach(([s,c,info])=>{c.updateMatrixWorld();_hv.copy(s.position).applyMatrix4(c.matrixWorldInverse);const depth=-_hv.z;if(depth<=0)return;_hv.copy(s.position).project(c);
   const k=H/(depth*2*Math.tan(c.fov*Math.PI/360)),hw=Math.max(22,s.scale.x*k/2+6),hh=Math.max(20,s.scale.y*k/2+8),dx=(x-(_hv.x+1)/2*W)/hw,dy=(y-(1-_hv.y)/2*H)/hh;
   if(Math.abs(dx)>1||Math.abs(dy)>1)return;const d=Math.hypot(dx,dy);if(d<bd_){bd_=d;best=info}});return best}
 /* טיסה אל מקום, km = מרחק המצלמה בק״מ */
 function flyGeo(lat,lon,km,tilt){const a=(tilt==null?30:tilt)*Math.PI/180;
  if(on){const p=geoLand(lat,lon),u=km*kmUnit;fly([p.x,p.y+u*Math.cos(a),p.z+u*Math.sin(a)],[p.x,p.y,p.z],2.2);return}
  const q=geoBd(lat,lon),X=q.x*2,Y=q.y*2,Z=q.z*2,d=Math.min(km*2000,zoomMax()*.98);controls.maxDistance=Math.max(controls.maxDistance,d*1.02);window.fly([X,Y+d*Math.cos(a),Z+d*Math.sin(a)],[X,Y,Z],2.2)}
 function flyBack(p,t){if(on)fly([p.x,p.y,p.z],[t.x,t.y,t.z],1.6);else window.fly([p.x,p.y,p.z],[t.x,t.y,t.z],1.6)}
 /* פתיחת המפה החיה: kind 'emp' = כל העולם העתיק, 'land' = ארץ ישראל. עם רקע – אותו עולם של ירושלים; בלי רקע (LITE) – תצוגת ארץ ישראל */
 function overview(kind,done){const seq=++ovSeq,g=++goSeq,v=kind=='emp'?[35,36,4900,2600]:[31.8,35.4,260,470];   /* [lat, lon, רוחב ק״מ, גובה ק״מ] */
  if(typeof walk!='undefined'&&walk&&typeof setWalk=='function')setWalk(false);let n=0;const stale=()=>seq!==ovSeq||g!==goSeq;
  const go=()=>{note('');const t=2*Math.tan(camera.fov*Math.PI/360);flyGeo(v[0],v[1],Math.max(v[2]/(t*camera.aspect),v[3]/t),20);if(done)done()};
  if(bdEnabled()){if(on)hide({restore:false});bdStart();
   const wait=()=>{if(stale())return;if(!(bd&&bd.ready)){if(++n>150){note('');return}note('טוענים את ארץ ישראל…');return setTimeout(wait,200)}
     bwLoad();if(kind=='emp'&&haveW()&&!bw&&!bwFail&&++n<150){note('טוענים את העולם העתיק…');return setTimeout(wait,200)}
     controls.maxDistance=zoomMax();go()};wait()}
  else{if(!on)show({fly:false});const wait=()=>{if(stale()||!on)return;if(!built){if(++n>150)return;return setTimeout(wait,200)}go()};wait()}}
 /* ===== בטיול ברגל: שמות הארצות הרחוקות על קו האופק, בכיוון ובמרחק האמיתיים מהר הבית (מעגל גדול). לא צריך את נתוני העולם ===== */
 const DIR={ids:['mitzrayim','aram','ashur','bavel','paras','arav','asia','yavan','roma'],list:null,shown:false,fr:0,indoor:false,off:false,rc:null};
 function dirCalc(lat,lon){const r=Math.PI/180,f1=B_LAT*r,f2=lat*r,dl=(lon-B_LON)*r;
  return{brg:Math.atan2(Math.sin(dl)*Math.cos(f2),Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl)),km:12742*Math.asin(Math.sqrt(Math.pow(Math.sin((f2-f1)/2),2)+Math.cos(f1)*Math.cos(f2)*Math.pow(Math.sin(dl/2),2)))}}
 function dirBuild(){const st=document.createElement('style');
  st.textContent='.bhdir{position:fixed;left:0;top:0;z-index:1;display:none;pointer-events:none;direction:rtl;text-align:center;white-space:nowrap;font:600 12px/1.25 Heebo,Arial,sans-serif;color:#fff4d4;text-shadow:0 1px 2px #000;background:rgba(30,22,10,.46);border-bottom:2px solid rgba(232,192,104,.85);border-radius:6px;padding:2px 7px}.bhdir small{display:block;font-weight:400;font-size:10px;opacity:.85}body.kbusy .bhdir,body.han .bhdir,body:has(#landing:not(.out)) .bhdir{visibility:hidden}';
  document.head.appendChild(st);
  DIR.list=WORLDT.places.filter(p=>DIR.ids.indexOf(p.id)>=0).map(p=>{const q=dirCalc(p.lat,p.lon),km=Math.round(q.km/50)*50,el=document.createElement('div');el.className='bhdir';
   el.innerHTML='<span>לכיוון '+p.he+'</span><small>כ־'+km+' ק״מ</small>';document.body.appendChild(el);
   return{id:p.id,he:p.he,brg:q.brg,km,el,on:false,blocked:false,dir:new THREE.Vector3(Math.sin(q.brg),0,-Math.cos(q.brg))}}).sort((a,b)=>a.km-b.km);
  DIR.rc=new THREE.Raycaster();DIR.v=new THREE.Vector3();DIR.f=new THREE.Vector3();DIR.up=new THREE.Vector3(0,1,0)}
 const dirShow=(o,v)=>{if(o.on!==v){o.on=v;o.el.style.display=v?'block':'none'}};
 function dirRay(d,far){if(typeof occHits!='function')return false;DIR.rc.set(camera.position,d);DIR.rc.far=far;return occHits(DIR.rc).length>0}
 function dirFrame(){if(DIR.off)return;
  const can=walking()&&!on&&haveW()&&bdEnabled()&&lblOn()&&!tourNow();
  if(!can){if(DIR.shown){DIR.list.forEach(o=>dirShow(o,false));DIR.shown=false;DIR.fr=0}return}
  if(!DIR.list)dirBuild();DIR.shown=true;camera.updateMatrixWorld();
  if(DIR.fr++%20==0){DIR.indoor=dirRay(DIR.up,400);DIR.list.forEach(o=>{o.blocked=!DIR.indoor&&dirRay(DIR.v.set(o.dir.x,.03,o.dir.z).normalize(),1500);if(o.on){o.w=o.el.offsetWidth;o.h=o.el.offsetHeight}});
   DIR.panels=[];['side','ctl','mini','ktime','ktop','navpad'].forEach(i=>{const p=document.getElementById(i),r=p&&p.getBoundingClientRect&&p.getBoundingClientRect();if(r&&r.width>0&&r.height>0)DIR.panels.push([r.left,r.right,r.top,r.bottom])})}
  const el=renderer.domElement,W=el.clientWidth||innerWidth,Hh=el.clientHeight||innerHeight,small=W<700,max=small?3:6,top=small?96:84,bot=small?170:130,used=(DIR.panels||[]).slice();   /* לא על החלוניות והכפתורים */
  if(typeof LBL!='undefined')for(const L of LBL)if(L.shown){const w=(L.el.textContent||'').length*7.6+14,y=L.sy-29;used.push([L.sx-w/2,L.sx+w/2,y,y+22])}   /* לא על שמות המבנים שמוצגים */
  camera.getWorldDirection(DIR.f);const fl=Math.hypot(DIR.f.x,DIR.f.z)||1;let n=0;
  DIR.list.forEach(o=>{let ok=!DIR.indoor&&n<max&&(o.dir.x*DIR.f.x+o.dir.z*DIR.f.z)/fl>.35;
   if(ok){DIR.v.copy(o.dir).multiplyScalar(1000).add(camera.position).project(camera);ok=DIR.v.z<1&&Math.abs(DIR.v.x)<.9}
   if(ok){const x=(DIR.v.x+1)/2*W,hy=(1-DIR.v.y)/2*Hh-8,w=o.w||(o.he.length+7)*7+14,h=o.h||34;ok=false;   /* מידות נקראות פעם ב-20 פריים, בלי לאלץ פריסה בכל פריים */
    for(let row=0;row<3&&!ok;row++){const b=hy-row*(h+4),q=[x-w/2,x+w/2,b-h,b];if(q[2]<top||q[3]>Hh-bot)continue;if(used.some(r=>q[0]<r[1]&&q[1]>r[0]&&q[2]<r[3]&&q[3]>r[2]))continue;
     used.push(q);ok=true;n++;o.el.style.transform='translate('+Math.round(x)+'px,'+Math.round(b)+'px) translate(-50%,-100%)';o.el.style.opacity=o.blocked?'.6':'.95'}}
   dirShow(o,ok)})}
 /* ציור רקע + מודל מקומי. מחזיר false = לא צוייר רקע (ui.js מצייר רגיל) */
 const _bq=new THREE.Quaternion(),_bp=new THREE.Vector3(),_bs=new THREE.Vector3();
 function bdDraw(){
  if(typeof LIVEMAP!='undefined'){try{LIVEMAP.frame()}catch(e){console.warn('LIVEMAP frame',e&&e.message||e);try{LIVEMAP.off()}catch(x){}}}
  try{dirFrame()}catch(e){DIR.off=true;if(DIR.list)DIR.list.forEach(o=>{o.el.style.display='none'});console.warn('ERETZ direction names off:',e&&e.message||e)}
  if(!bd||!bd.ready)return false;
  const cy=camera.position.y,want=bdEnabled()&&!on&&!(typeof WORLD!='undefined'&&(WORLD.gOn))&&cy<(bw?BW.hide:BD_CFG.hide),now=performance.now(),dt=Math.min(.2,(now-bdTL)/1000);bdTL=now;
  let f=bd.U.uFade.value;f=want?Math.min(1,f+dt/1.6):Math.max(0,f-dt/.6);bd.U.uFade.value=f;if(f<=0){if(bd.pl){bd.pl.g.visible=false;plButton(false)}return false}
  const bg=(scene.background&&scene.background.isColor)?scene.background:(scene.fog?scene.fog.color:null);if(!bg)return false;
  const ac=renderer.autoClear;
  try{
   camera.updateMatrixWorld();camera.matrixWorld.decompose(_bp,_bq,_bs);
   const c=bd.cam;if(c.fov!==camera.fov||c.aspect!==camera.aspect){c.fov=camera.fov;c.aspect=camera.aspect;c.updateProjectionMatrix()}
   c.position.set(_bp.x*.5,_bp.y*.5,_bp.z*.5);c.quaternion.copy(_bq);
   bd.sc.background=bg;bd.sc.fog.color.copy(scene.fog?scene.fog.color:bg);if(scene.fog){bd.U.uFN.value=scene.fog.near*.5;bd.U.uFF.value=scene.fog.far*.5}
   const dy=typeof day=='number'?day:1,lum=BD_CFG.gain*(.06+.94*Math.pow(dy,.85)),sc=typeof sun!='undefined'&&sun.color?sun.color:null;   /* תאורת יום/ערב/לילה: כמו השמש והשמיים */
   bd.mat.color.setRGB(lum*(sc?.55+.45*sc.r:1),lum*(sc?.55+.45*sc.g:1),lum*(sc?.55+.45*sc.b:1));
   try{plDraw(c,want,f)}catch(e){if(bd.pl)bd.pl.g.visible=false;bd.pl=null;console.warn('ERETZ places off:',e&&e.message||e)}
   if(wide()&&controls.maxDistance<zoomMax()&&!(typeof WORLD!='undefined'&&WORLD.gOn))controls.maxDistance=zoomMax();
   const zk=sm_(9000,90000,camera.position.distanceTo(controls.target));   /* 0 = ליד, 1 = מבט על ארץ שלמה: פחות אובך */
   bd.U.uMax.value=BD_CFG.hmax+(.12-BD_CFG.hmax)*zk;bd.U.uSeam.value=BD_CFG.seam*(1-zk);bd.U.uL.value=BD_CFG.hl+zk*900000;if(zk>0){bd.U.uFN.value=1e8;bd.U.uFF.value=2e8}
   const hk=Math.max(sm_(500,2500,camera.position.y),onMap()?1:0);   /* מבט מגבוה / מפה: בלי "טבעת אובך" סביב ירושלים, והארץ מוארת גם בלילה */
   if(hk>0){if(scene.fog&&zk<=0){bd.U.uFN.value=scene.fog.near*.5*(1+hk*60);bd.U.uFF.value=scene.fog.far*.5*(1+hk*60)}
    bd.U.uMax.value=Math.min(bd.U.uMax.value,BD_CFG.hmax+(.16-BD_CFG.hmax)*hk);bd.U.uSeam.value*=1-.9*hk;const floor=.62*hk,m=bd.mat.color;if(m.r<floor)m.r=floor;if(m.g<floor)m.g=floor;if(m.b<floor)m.b=floor}
   const away=Math.hypot(camera.position.x,camera.position.y,camera.position.z)>8500;
   let wPass=false;try{wPass=bwFrame(c,dt,want)}catch(e){bwOff(e)}
   renderer.autoClear=false;
   if(wPass){try{bw.sc.background=bg;renderer.render(bw.sc,bw.cam);renderer.clearDepth();bd.sc.background=null;bwVerify()}catch(e){bwOff(e);bd.sc.background=bg}}   /* קודם העולם, אחריו ארץ ישראל מעליו */
   renderer.render(bd.sc,c);renderer.clearDepth();
   const gr=window.localGround,gk=sm_(.15,.85,hk);   /* מגבוה: משטח הקרקע המקומי (ריבוע) נמוג והארץ שמתחתיו נראית ברצף; המבנים נשארים */
   if(!away){scene.background=null;const fg=scene.fog,fn=fg&&fg.near,ff=fg&&fg.far;if(fg&&hk>0){fg.near=fn*(1+hk*6);fg.far=ff*(1+hk*6)}
    if(gr){gr.material.transparent=gk>0;gr.material.opacity=1-gk;gr.visible=gk<.99}
    try{renderer.render(scene,camera)}finally{scene.background=bg;if(fg){fg.near=fn;fg.far=ff}if(gr){gr.material.transparent=false;gr.material.opacity=1;gr.visible=true}}}
  }catch(e){try{console.warn('ERETZ backdrop error, off:',e&&e.message||e)}catch(x){}bd.ready=false;bd.U.uFade.value=0;renderer.autoClear=ac;scene.background=bg;return false}
  finally{renderer.autoClear=ac}
  return true}
 /* ===== ארץ אחת: הטיסה אל עיר נעשית בתוך עולם הדגם עצמו (אמות; ירושלים במקומה), על רקע הארץ בקנה המידה האמיתי ===== */
 function spotOf(id){const p=byId[id];if(!p||!H)return null;const q=plXZ(p.lat,p.lon),X=q.x*2,Z=q.z*2,gy=bdY(q.x,q.z)*2,d=Math.hypot(X,Z)||1,ux=-X/d,uz=-Z/d;   /* q במטרים; אמה = חצי מטר */
  const tg=[X,gy+60,Z],pos=[X+ux*2400,gy+1750,Z+uz*2400];   /* המבט מצד ירושלים אל העיר */
  return{tg,pos,gy,km:d/2000}}
 let goSeq=0;
 function goPlace(id){const seq=++goSeq,p=byId[id];if(!p)return false;if(!bdEnabled())return false;
  if(on)hide({restore:false});if(typeof walk!='undefined'&&walk&&typeof setWalk=='function')setWalk(false);
  bdStart();let n=0;const wait=()=>{if(seq!==goSeq)return;if(!(bd&&bd.ready)){if(++n>150){note('');return}note('טוענים את ארץ ישראל…');return setTimeout(wait,200)}note('');
    const s=spotOf(id),far=s.km>1;
    if(!far){window.fly(s.pos,s.tg,1.8);return}
    const c=camera.position,mid=[(c.x+s.pos[0])/2,Math.min(8200,Math.max(c.y,s.pos[1])+2600),(c.z+s.pos[2])/2],mt=[(controls.target.x+s.tg[0])/2,s.tg[1],(controls.target.z+s.tg[2])/2];
    window.fly(mid,mt,1.5);setTimeout(()=>{if(seq===goSeq)window.fly(s.pos,s.tg,1.7)},1550)};
  wait();return true}
 const onMap=()=>on||(typeof controls!='undefined'&&(Math.hypot(controls.target.x,controls.target.z)>3500||camera.position.distanceTo(controls.target)>5000));   /* מצב מפה: תצוגת הארץ, או מבט רחוק מהר הבית */
 const wide=()=>!!(bd&&bd.ready)&&bdEnabled()&&!on;
 function goAll(){if(!bdEnabled())return false;goSeq++;const seq=goSeq;if(on)hide({restore:false});if(typeof walk!='undefined'&&walk&&typeof setWalk=='function')setWalk(false);bdStart();let n=0;
  const wait=()=>{if(seq!==goSeq)return;if(!(bd&&bd.ready)){if(++n>150){note('');return}note('טוענים את ארץ ישראל…');return setTimeout(wait,200)}note('');controls.maxDistance=zoomMax();bwLoad();
   const q=plXZ(31.75,35.2),X=q.x*2,Z=q.z*2;window.fly([X,980000,Z+360000],[X,0,Z],2.8)};wait();return true}
 function backdrop(v){try{if(v===undefined)return !!(bd&&bd.ready)&&bdEnabled();if(v){localStorage.removeItem('bh_backdrop');bdStart()}else localStorage.setItem('bh_backdrop','0')}catch(e){}return !!(bd&&bd.ready)}
 function backdropInfo(){return bd?{ready:bd.ready,tris:bd.tris,verts:bd.verts,fade:bd.U.uFade.value,world:bw?{k:bw.k,tris:bw.tris,nearTris:bw.nearTris}:null}:null}
 try{bdSchedule()}catch(e){}
 /* ===== העולם העתיק סביב הארץ (src/world_terrain.js): רק בתצוגת ארץ ישראל, נטען רק בהתרחקות; ילד של G ולכן נעלם איתו ===== */
 const WLD={load:3600,show:4000,hide:3600,labelsOff:7000};   /* גובה מצלמה (יחידות): טעינה / הופעה / היעלמות; labelsOff: מרחק מירושלים שממנו שמות הארץ מפנים מקום לשמות העולם */
 let wm=null,wLab=[],wBusy=null,wFail=false,wShown=false,wk=0;
 const haveW=()=>typeof WORLDT!='undefined';
 const wStep=()=>{try{if(typeof LITE!='undefined'&&LITE)return .4;if(Math.min(screen.width,screen.height)<700||(navigator.deviceMemory||8)<=4)return .3}catch(e){}return .2};   /* טלפונים: פחות משולשים */
 function wLoad(){if(wm)return Promise.resolve(true);if(wBusy)return wBusy;if(!haveW()||!built)return Promise.resolve(false);note('טוענים את העולם העתיק…');
  wBusy=WORLDT.load().then(()=>WORLDT.texture()).then(t=>{
   wm=WORLDT.mesh({step:wStep(),texture:t,inner:{box,hw,hh,y:(i,j)=>yOf(H[j*hw+i])}});wm.visible=false;G.add(wm);
   WORLDT.places.forEach(p=>{const water=p.kind=='water',s=label([p.he],{fs:72,color:water?'#e2f2ff':'#fff4cf',bg:water?'rgba(14,44,74,.72)':'rgba(40,28,10,.72)',border:water?'#8fc4e8':'#e8c068'});
    s.visible=false;s.userData.rank=p.rank;s.userData.w=p;s.position.set(wx(p.lon),WORLDT.height(p.lat,p.lon),wz(p.lat));s.userData.y0=s.position.y;G.add(s);wLab.push(s)});
   note('');return true}).catch(e=>{wFail=true;wBusy=null;console.warn('ERETZ world off:',e&&e.message||e);note('לא הצלחנו לטעון את מפת העולם');setTimeout(()=>note(''),3500);return false});
  return wBusy}
 function flyWorld(){wFail=false;wLoad().then(ok=>{if(!ok||!on)return;const t=2*Math.tan(camera.fov*Math.PI/360),d=Math.min(150000,Math.max(50000/(t*camera.aspect),27000/t)),a=20*Math.PI/180,x=wx(36),z=wz(34.6),gy=WORLDT.Y0;
   fly([x,gy+d*Math.cos(a),z+d*Math.sin(a)],[x,gy,z],3.2)})}
 const wAway=()=>{const t=controls.target,lon=J[0]+t.x/K,lat=J[1]-t.z/K;return lon<33.5||lon>37.5||lat<29||lat>34.2};   /* המבט מכוון אל מחוץ לארץ */
 const _wv=new THREE.Vector3(),_wj=new THREE.Vector3();
 /* מחזיר true כשהמבט רחוק ושמות הארץ צריכים לפנות מקום */
 function wFrame(dt){if(!haveW())return false;
  const y=camera.position.y,rh=typeof ERETZ!='undefined'&&ERETZ._rh,away=wAway();   /* בסיור ראש השנה (משואות) – בלי העולם */
  if(!rh&&!wm&&!wFail&&!etw&&y>WLD.load)wLoad();
  wShown=!rh&&!!wm&&(y>(wShown?WLD.hide:WLD.show)||away);
  wk=wShown?Math.min(1,wk+dt/.7):Math.max(0,wk-dt/.35);
  if(!wm)return false;
  wm.visible=wk>0;const U=wm.material.userData.uniforms;U.uK.value=wk;const bg=scene.background&&scene.background.isColor?scene.background:(scene.fog&&scene.fog.color);if(bg)U.uHaze.value.copy(bg);
  const j=place('jerusalem');_wj.set(j.x,j.y,j.z);return wk>0&&camera.position.distanceTo(_wj)>WLD.labelsOff}
 /* שמות אזורי העולם: גודל קבוע על המסך, בלי חפיפה (לפי סדר החשיבות); ירושלים שומרת את מקומה */
 function wLabels(){if(!wm)return;if(!(showNames&&!quiet_&&wk>.4)){wLab.forEach(s=>s.visible=false);return}
  camera.updateMatrixWorld();const el=renderer.domElement,W=el.clientWidth||innerWidth,Hh=el.clientHeight||innerHeight,tn=2*Math.tan(camera.fov*Math.PI/360),used=[];
  const rect=(p,hk,ar)=>{_wv.copy(p).project(camera);if(_wv.z>1||Math.abs(_wv.x)>1.1||Math.abs(_wv.y)>1.1)return null;const x=(_wv.x+1)/2*W,yy=(1-_wv.y)/2*Hh,h=hk/tn*Hh,w=h*ar;return[x-w/2,x+w/2,yy-h/2,yy+h/2]};
  const jl=labels.find(s=>s.userData.p&&s.userData.p.id=='jerusalem');if(jl){const q=rect(jl.position,.023,jl.userData.ar);if(q)used.push(q)}
  wLab.forEach(s=>{const u=s.userData,d=camera.position.distanceTo(s.position),hk=u.rank==1?.034:.026,h=d*hk;s.position.y=u.y0+h*.7+40;s.scale.set(h*u.ar,h,1);s.material.opacity=wk;
   let vis=d>2500;if(vis){const q=rect(s.position,hk,u.ar);vis=!!q&&!used.some(r=>q[0]<r[1]&&q[1]>r[0]&&q[2]<r[3]&&q[3]>r[2]);if(vis)used.push(q)}s.visible=vis})}
 function wReset(){wShown=false;wk=0;wFail=false;if(wm)wm.visible=false;wLab.forEach(s=>s.visible=false)}
 /* ----- כל פריים ----- */
 let tL=performance.now();
 function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=Math.min(.1,(now-tL)/1000);tL=now;if(!on||!built)return;
  const y=camera.position.y;
  if(etw){etw.t+=dt;const k=Math.min(1,etw.t/etw.dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;camera.position.lerpVectors(etw.p0,etw.p1,e);controls.target.lerpVectors(etw.t0,etw.t1,e);controls.update();if(k>=1){etw=null;controls.enabled=true}}
  G.visible=true;localHide(!(y<CUTY&&Math.hypot(controls.target.x,controls.target.z)<150));   /* המודל המקומי (פי 222 גדול יותר) מוצג רק כשהמצלמה נמוכה וממוקדת בירושלים עצמה */
  if(controls.maxDistance<160000)controls.maxDistance=160000;
  const wFar=wFrame(dt);
  const nf=(wk>0&&(y>3000||wAway()))?(Math.round(Math.max(1,(y+300)*.03))+'|'+Math.min(260000,Math.ceil(Math.max(8000,y*10,camera.position.length()+48000)/2000)*2000))   /* העולם מוצג: טווח ציור שמכסה את כולו */
   :(y>CUTY*.6)?(Math.max(.3,y*.004)+'|'+Math.max(8000,Math.min(260000,y*10))):'.3|8000';
  if(nf!==lastNF){lastNF=nf;const p=nf.split('|');camera.near=+p[0];camera.far=+p[1];camera.updateProjectionMatrix()}
  if(scene.fog){if(!fog0)fog0=[scene.fog.near,scene.fog.far];if(y>CUTY*.6){scene.fog.near=y*5;scene.fog.far=y*22}else{scene.fog.near=fog0[0];scene.fog.far=fog0[1]}}
  labels.forEach(s=>{const u=s.userData,p=s.position,d=camera.position.distanceTo(p);let vis=showNames&&!quiet_;
   if(u.region){vis=vis&&d>1300&&!wFar;const h=d*.026;s.scale.set(h*u.ar,h,1);s.material.opacity=d>2600?.8:Math.max(0,(d-1300)/1300*.8);s.visible=vis;return}
   if(u.rank>1&&d>(u.rank==2?2400:1100))vis=false;if(wFar&&u.p.id!='jerusalem')vis=false;
   const h=Math.max(d*.02*(u.big?1.15:1),.9);s.scale.set(h*u.ar,h,1);s.visible=vis});
  marks.forEach(m=>{const d=camera.position.distanceTo(m.position),k=Math.max(1.4,Math.min(36,d*.008));m.scale.setScalar(k);m.visible=!wFar||m.userData.p.id=='jerusalem'});
  wLabels()}
 requestAnimationFrame(frame);
 return{show,hide,load,skin,quiet,textures,mapView,hit,flyGeo,flyBack,overview,flyWorld,get worldShown(){return wShown},texture:()=>getTex(),get tbox(){return D&&(D.tbox||box)},bdDraw,backdrop,backdropInfo,cities,goPlace,goAll,wide,get maxZoom(){return zoomMax()},spotOf,onMap,place,pos,elev,camAt,flyTo,kmUnit,K,J,EY,YOFF,places:Object.values(byId),regions:RG.map(r=>({id:r[0],he:r[1],lat:r[2],lon:r[3]})),get on(){return on},get loaded(){return built},get hiddenLocal(){return hiddenLocal}}})();
