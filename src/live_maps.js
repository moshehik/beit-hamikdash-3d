/* ---------- המפות החיות (LIVEMAP): נתוני שתי מפות הדו־ממד על שטח התלת־ממד ----------
   1. נגיעה בשם עיר / אזור / מדינה במפה החיה (תצוגת ארץ ישראל, "כל הארץ מלמעלה" והעולם שמסביב) – טיסה אליו, שם מוגדל, כרטיס קצר וכפתור חזרה.
      נגיעה = לחיצה קצרה בלי גרירה ובלי צביטה; בטיול ברגל ובמבט הר הבית הקרוב זה לא פעיל.
   2. בחירת תקופה: חלוקת המעצמות (מ-src/map.js + src/regions.js) או חלוקת הארץ (מ-src/kids.js) צבועה על מרקם השטח, עם שמות וערי התקופה.
   אין כאן נתונים חדשים: כל הגבולות, השמות והמשפטים באים משתי המפות הקיימות (והגבולות שם משוערים).
   API: open(kind:'emp'|'land', i) / off() / goCity(c) / cities(kind,i) / allCities() / periods(kind) / frame() (נקרא מ-ERETZ.bdDraw) / state */
const LIVEMAP=(()=>{
 const WEST=['italyPen','romeIt','carth','carthIs','romeAfr'];   /* צורות מ-regions.js שממערב לתחום החלוקה של מפת המדינות (איטליה, קרתגו) */
 const KM_CITY=45,KM_FAR_CITY=220,KM_REGION=130,KM_COUNTRY=900;
 let failCb=null;
 let sel=null,pick=null,els=null,items=[],skin=null,seen=false,lost=0,tLast=0,job=0,bound=false,lastBar='';
 const $$=id=>document.getElementById(id);
 const walking=()=>typeof walk!='undefined'&&!!walk;
 const tourNow=()=>{try{return !!window.TOUR_ACTIVE||(typeof window.tourOn=='function'&&window.tourOn())||document.body.classList.contains('han')}catch(e){return false}};
 const inIsrael=(lon,lat)=>lon>33.8&&lon<37.2&&lat>29.3&&lat<33.9;
 const short=n=>n.replace(/\s*\(.*$/,'');
 /* ---------- נתונים ---------- */
 const periods=kind=>kind=='emp'?PERIODS.map((p,i)=>({i,he:p.n,yr:p.yr,short:typeof MSH!='undefined'?MSH[i]:p.n})):KL.map((l,i)=>({i,he:l.n,yr:'',short:KLS[i]}));
 /* ערי התקופה משני מקורות הנתונים, בלי כפילויות (אותו שם בלי סוגריים ובמרחק פחות מחצי מעלה), מסוננות לפי שנות העיר */
 function cities(kind,i){const out=[],add=c=>{const k=short(c.n);if(!out.some(o=>short(o.n)==k&&Math.abs(o.lon-c.lon)<.5&&Math.abs(o.lat-c.lat)<.5))out.push(c)};
  const fromAll=(p,filter)=>CITIES.forEach(c=>{if(cityOn(c,p)&&(!filter||filter(c)))add({n:c[0],lon:c[1],lat:c[2],rank:c[5],t:c[7]||'',src:RGSRC,to:c[4]})});
  const fromKids=li=>kCities(li).forEach(c=>add({n:c.n,lon:c.lon,lat:c.lat,rank:c.n=='ירושלים'?3:2,t:c.t||'',src:c.src}));
  if(kind=='emp'){fromAll(i);KL.forEach((l,li)=>{if(KLP[li]===i)fromKids(li)})}
  else{fromKids(i);if(KLP[i]!=null)fromAll(KLP[i],c=>inIsrael(c[1],c[2]))}
  return out.sort((a,b)=>b.rank-a.rank)}
 function allCities(){const out=[];[['emp',PERIODS.length],['land',KL.length]].forEach(([k,n])=>{for(let i=0;i<n;i++)cities(k,i).forEach(c=>{if(!out.some(o=>short(o.n)==short(c.n)&&Math.abs(o.lon-c.lon)<.5&&Math.abs(o.lat-c.lat)<.5))out.push(c)})});
  return out.sort((a,b)=>short(a.n).localeCompare(short(b.n),'he'))}
 /* החלוקה: [{name, short, color, rings:[[lon,lat,...]], outline, labels:[{lon,lat}], bb, text}] */
 const bbOf=rings=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;rings.forEach(r=>{for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);b=Math.max(b,r[i]);c=Math.min(c,r[i+1]);d=Math.max(d,r[i+1])}});return[a,b,c,d]};
 const midOf=r=>{let x=0,y=0,n=r.length/2;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1]}return{lon:x/n,lat:y/n}};
 function parts(kind,i){
  if(kind=='emp'){const P0=PERIODS[i];return rgPols(i).map((q,j)=>{const atoms=q.atoms.map(a=>MGEOM.atoms[a].ring),west=(EMP[i][j].slice(2)[0]||[]).filter(k=>WEST.indexOf(k)>=0).map(k=>Z[k]),rings=atoms.concat(west);
    let lb=atoms.length?rgLbls(q).slice(0,1):[];if(!lb.length&&rings.length)lb=[midOf(rings[0])];else if(west.length&&!atoms.length)lb=[midOf(west[0])];
    return{name:q.nm,full:q.name,sym:q.sym,color:q.col,rings,atoms,west,labels:lb,bb:rings.length?bbOf(rings):null,text:rgSent(q,P0),sub:P0.n+' · '+P0.yr}}).filter(p=>p.rings.length)}
  const L=KL[i];return kRegs(i).map(r=>({name:r.name,full:r.name,sym:r.tribe?r.t[1]:'',color:r.col,rings:r.rings,outline:r.outline,dash:r.dash,labels:r.name?r.lbl:[],bb:bbOf(r.rings),text:r.tribe?r.t[5]:L.txt[0],sub:L.n}))}
 /* ---------- צביעת החלוקה על מרקם השטח (עותק של המרקם; המקור לא משתנה) ---------- */
 function paint(base,box,kind,i,list,scale){const img=base.img,w=Math.max(2,Math.round(img.width*scale)),h=Math.max(2,Math.round(img.height*scale)),
   c=document.createElement('canvas'),o=document.createElement('canvas');c.width=o.width=w;c.height=o.height=h;const x=c.getContext('2d'),v=o.getContext('2d');
  const X=lon=>(lon-box[0])/(box[1]-box[0])*w,Y=lat=>(box[3]-lat)/(box[3]-box[2])*h;
  const trace=(g,r,close)=>{for(let k=0;k<r.length;k+=2){if(k)g.lineTo(X(r[k]),Y(r[k+1]));else g.moveTo(X(r[k]),Y(r[k+1]))}if(close!==false)g.closePath()};
  const land=kind=='emp'?MGEOM.land.concat([MGEOM.casp]):[KGEOM.land],lakes=kind=='emp'?MGEOM.lakes:KGEOM.lakes;
  const clipLand=g=>{g.beginPath();land.forEach(r=>trace(g,r));g.clip('evenodd')};
  x.drawImage(img,0,0,w,h);
  const lw=Math.max(1,(w/(box[1]-box[0]))*(kind=='emp'?.07:.012));
  v.save();clipLand(v);v.lineJoin='round';
  list.forEach(p=>{v.fillStyle=p.color;v.strokeStyle=p.color;v.lineWidth=1.5;p.rings.forEach(r=>{v.beginPath();trace(v,r);v.fill();v.stroke()})});
  v.restore();
  v.globalCompositeOperation='destination-out';for(const k in lakes){v.beginPath();trace(v,lakes[k]);v.fill()}v.globalCompositeOperation='source-over';
  x.globalAlpha=.5;x.drawImage(o,0,0);x.globalAlpha=1;
  x.save();clipLand(x);x.lineJoin='round';x.lineCap='round';
  const stroke=(draw,dash)=>{[[lw*2.2,'rgba(255,255,255,.9)'],[lw*.8,'rgba(90,60,10,.95)']].forEach(([wd,col])=>{x.lineWidth=wd;x.strokeStyle=col;x.setLineDash(dash?[lw*6,lw*4]:[]);x.beginPath();draw();x.stroke()});x.setLineDash([])};
  if(kind=='emp'){const am=rgAM(i);stroke(()=>{for(const k in MGEOM.edges){const e=MGEOM.edges[k],a=am[e.atoms[0]],b=e.atoms.length>1?am[e.atoms[1]]:undefined;if(a!==b)trace(x,e.pts,false)}list.forEach(p=>(p.west||[]).forEach(r=>trace(x,r)))})}
  else list.forEach(p=>stroke(()=>{if(p.outline)p.outline.forEach(r=>trace(x,r,false));else p.rings.forEach(r=>trace(x,r))},p.dash));
  x.restore();
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.isLiveSkin=true;return t}
 const weak=()=>{try{return(typeof LITE!='undefined'&&LITE)||Math.min(screen.width,screen.height)<700||(navigator.deviceMemory||8)<=4}catch(e){return false}};
 function dropSkin(){if(!skin)return;try{ERETZ.skin(null)}catch(e){}[skin.il,skin.w].forEach(t=>{try{t&&t.dispose()}catch(e){}});skin=null}
 /* ---------- כניסה / יציאה ---------- */
 function open(kind,i,o){o=o||{};if(typeof ERETZ=='undefined')return false;
  failCb=o.onFail||null;
  try{
   if(walking()&&typeof setWalk=='function')setWalk(false);
   const same=sel&&sel.kind==kind,my=++job;
   const list=parts(kind,i);
   sel={kind,i,list,cities:cities(kind,i)};closeCard();ERETZ.quiet(true);ui();bar();build();bind();
   if(!same){seen=false;lost=0}
   if(!same||o.fly)ERETZ.overview(kind);
   ERETZ.textures().then(tx=>{if(my!==job||!sel)return;try{const s={il:null,w:null},f=weak();
       if(tx.il)s.il=paint(tx.il,tx.il.box,kind,i,list,f?.7:1);if(tx.w)s.w=paint(tx.w,tx.w.box,kind,i,list,f?.6:1);
       dropSkin();skin=s;ERETZ.skin(s)}catch(e){fail(e)}},fail);
   return true}catch(e){fail(e);return false}}
 function fail(e){try{console.warn('LIVEMAP',e&&e.message||e)}catch(x){}const cb=failCb;failCb=null;off();if(cb)setTimeout(cb,0)}
 function off(){job++;sel=null;dropSkin();closeCard();items=[];if(els){els.layer.textContent='';els.pool=[];els.bar.style.display='none'}try{ERETZ.quiet(false)}catch(e){}lastBar=''}
 /* ---------- ממשק ---------- */
 function ui(){if(els)return;const st=document.createElement('style');
  st.textContent='#lmL{position:fixed;inset:0;pointer-events:none;z-index:6;overflow:hidden}.lmN{position:absolute;left:0;top:0;display:none;white-space:nowrap;direction:rtl;font:700 12px/1.3 Heebo,Arial,sans-serif;color:#fff;text-shadow:0 1px 2px #000;background:rgba(24,16,6,.62);border:1px solid rgba(232,192,104,.7);border-radius:10px;padding:1px 7px}.lmN.t{font-size:16px;padding:3px 12px;border-width:3px;color:#fff4cf}.lmN.sel{font-size:24px;padding:6px 18px;border-width:3px;background:rgba(60,40,8,.92);color:#ffe9a8;z-index:2}'
   +'#lmBar{position:fixed;left:50%;bottom:44px;transform:translateX(-50%);z-index:9;display:none;direction:rtl;width:min(760px,calc(100% - 16px));background:rgba(14,22,38,.9);border:1px solid #c9a24a;border-radius:14px;padding:6px 8px;color:#f6e6bd;font:600 13px Heebo,Arial,sans-serif}#lmBar .r{display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:thin;padding:2px 0}#lmBar button,#lmCard button{flex:none;border:1px solid #6b5a30;border-radius:16px;background:#1d2a40;color:#f6e6bd;font:inherit;padding:6px 11px;cursor:pointer;white-space:nowrap}#lmBar button.on{background:linear-gradient(90deg,#b8863a,#e8c068);color:#241a05;border-color:#ffe9a8}#lmBar .n{font-size:11px;opacity:.75;text-align:center}'
   +'#lmCard{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:10;display:none;direction:rtl;text-align:right;width:min(430px,calc(100% - 20px));max-height:40vh;overflow:auto;background:rgba(40,28,10,.95);border:2px solid #e8c068;border-radius:16px;padding:10px 14px;color:#f6e6bd;font:400 14px/1.5 Heebo,Arial,sans-serif}#lmCard h3{margin:0;font-size:22px;color:#ffe9a8}#lmCard .s{font-size:12px;opacity:.8}#lmCard p{margin:6px 0}#lmCard .b{display:flex;gap:8px}body.kbusy #lmL,body.kbusy #lmBar,body.kbusy #lmCard,body:has(#landing:not(.out)) #lmL,body:has(#landing:not(.out)) #lmBar,body:has(#landing:not(.out)) #lmCard{visibility:hidden}';
  document.head.appendChild(st);
  const layer=document.createElement('div');layer.id='lmL';const barEl=document.createElement('div');barEl.id='lmBar';const card=document.createElement('div');card.id='lmCard';card.setAttribute('role','dialog');
  document.body.appendChild(layer);document.body.appendChild(barEl);document.body.appendChild(card);
  els={layer,bar:barEl,card,pool:[]};
  addEventListener('keydown',e=>{if(e.key!='Escape')return;if(pick)back();else if(sel)off()})}
 const btn=(par,text,fn,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=text;if(cls)b.className=cls;b.onclick=fn;par.appendChild(b);return b};
 function bar(){if(!els)return;const el=els.bar;if(!sel){el.style.display='none';return}
  const key=sel.kind+sel.i;if(lastBar!==key){lastBar=key;el.textContent='';
   const top=document.createElement('div');top.className='r';el.appendChild(top);
   btn(top,'מעצמות',()=>{if(sel.kind!='emp')open('emp',4)},sel.kind=='emp'?'on':'');btn(top,'ארץ ישראל',()=>{if(sel.kind!='land')open('land',0)},sel.kind=='land'?'on':'');
   btn(top,'✕ כיבוי החלוקה',off);
   const row=document.createElement('div');row.className='r';el.appendChild(row);let cur=null;
   periods(sel.kind).forEach(p=>{const b=btn(row,p.he,()=>open(sel.kind,p.i),p.i==sel.i?'on':'');if(p.i==sel.i)cur=b});
   const n=document.createElement('div');n.className='n';const p=periods(sel.kind)[sel.i];n.textContent=p.he+(p.yr?' · '+p.yr:'')+' · הגבולות ומיקומי הערים משוערים';el.appendChild(n);
   if(cur&&cur.scrollIntoView)try{cur.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}}
  el.style.display='block'}
 /* ---------- שמות על המפה ---------- */
 function build(){items=[];if(!sel)return;sel.list.forEach(p=>(p.labels||[]).forEach(l=>{if(p.name)items.push({kind:'territory',text:(p.sym?p.sym+' ':'')+p.name,lon:l.lon,lat:l.lat,p,pri:0})}));
  sel.cities.forEach(c=>items.push({kind:'city',text:'● '+short(c.n),lon:c.lon,lat:c.lat,c,pri:4-c.rank}))}
 const el_=k=>{let e=els.pool[k];if(!e){e=document.createElement('div');e.className='lmN';els.layer.appendChild(e);els.pool[k]=e}return e};
 const _v={a:null,b:null};
 function place(view){if(!els)return;const cam=view.cam,r=renderer.domElement,W=r.clientWidth||innerWidth,H=r.clientHeight||innerHeight,small=W<700,max=small?18:45,used=[];
  if(!_v.a){_v.a=new THREE.Vector3();_v.b=new THREE.Vector3()}cam.updateMatrixWorld();
  const all=(pick&&!pick.hidden?[{kind:'sel',text:pick.he,lon:pick.lon,lat:pick.lat,pri:-1}]:[]).concat(items);let n=0,shown=0;
  all.forEach(it=>{if(shown>=max)return;const p=view.at(it.lat,it.lon);_v.b.copy(p).applyMatrix4(cam.matrixWorldInverse);if(_v.b.z>=0)return;_v.a.copy(p).project(cam);
   if(Math.abs(_v.a.x)>1||Math.abs(_v.a.y)>1)return;const x=(_v.a.x+1)/2*W,y=(1-_v.a.y)/2*H,fs=it.kind=='sel'?24:it.kind=='territory'?16:12,w=it.text.length*fs*.6+(it.kind=='city'?16:34),h=fs*1.3+(it.kind=='city'?4:14);
   const q=[x-w/2,x+w/2,y-h/2,y+h/2];if(q[2]<70||q[3]>H-(sel?150:60))return;if(used.some(u=>q[0]<u[1]&&q[1]>u[0]&&q[2]<u[3]&&q[3]>u[2]))return;used.push(q);shown++;
   const e=el_(n++),cls='lmN'+(it.kind=='territory'?' t':it.kind=='sel'?' sel':'');if(e.className!==cls)e.className=cls;if(e._t!==it.text){e._t=it.text;e.textContent=it.text}
   const bc=it.kind=='territory'?it.p.color:'';if(e._c!==bc){e._c=bc;e.style.borderColor=bc}
   e.style.display='block';e.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';e._item=it;e._rect=q});
  for(let k=n;k<els.pool.length;k++){els.pool[k].style.display='none';els.pool[k]._item=null}}
 const hideNames=()=>{if(els)els.pool.forEach(e=>{e.style.display='none';e._item=null})};
 /* ---------- בחירה בנגיעה ---------- */
 const infoOf=it=>{
  if(it.kind=='city'){const c=it.c;return{he:short(c.n),sub:'עיר',text:c.t,note:'מיקום משוער. '+c.src+(c.to!=null&&c.to<70?' קיימת עד '+Math.abs(c.to)+' לפנה״ס.':''),lon:c.lon,lat:c.lat,km:inIsrael(c.lon,c.lat)?KM_CITY:KM_FAR_CITY}}
  const p=it.p,b=p.bb,span=Math.max((b[1]-b[0])*95,(b[3]-b[2])*111);
  return{he:p.full,sub:p.sub,text:p.text,note:'גבולות משוערים.',lon:it.lon,lat:it.lat,km:Math.max(60,Math.min(2500,span*1.1))}};
 function viewInfo(h){return{he:h.he,sub:h.kind=='city'?'עיר':h.kind=='region'?'אזור':'ארץ בעולם העתיק',text:h.note||'',note:h.est?'הזיהוי או המיקום משוער.':h.kind=='city'?'':'המיקום כללי.',lon:h.lon,lat:h.lat,
   km:h.kind=='city'?(inIsrael(h.lon,h.lat)?KM_CITY:KM_FAR_CITY):h.kind=='region'?KM_REGION:KM_COUNTRY}}
 function choose(info,o){o=o||{};ui();bind();const from=pick&&pick.from||{p:camera.position.clone(),t:controls.target.clone()};pick=Object.assign({},info,{from:o.noBack?null:from});
  const c=els.card;c.textContent='';const add=(tag,text,cls)=>{if(!text)return;const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;c.appendChild(e)};
  add('h3',info.he);add('div',info.sub,'s');add('p',info.text);add('p',info.note,'s');
  const row=document.createElement('div');row.className='b';c.appendChild(row);if(pick.from)btn(row,'↩ חזרה',back);btn(row,'✕ סגירה',closeCard);c.style.display='block';
  ERETZ.flyGeo(info.lat,info.lon,info.km)}
 function closeCard(){pick=null;if(els){els.card.style.display='none';if(!sel)hideNames()}}   /* בלי תקופה פעילה אין ציור נוסף: מסירים מיד את השם המוגדל */
 function back(){const f=pick&&pick.from;closeCard();if(f)ERETZ.flyBack(f.p,f.t)}
 /* x,y = מיקום הנגיעה בתוך הקנבס */
 function tap(x,y){const view=ERETZ.mapView();if(!view||walking()||tourNow())return false;
  if(sel&&els){let best=null,bd_=1e9;els.pool.forEach(e=>{if(!e._item||e._item.kind=='sel')return;const q=e._rect,pad=8;if(x<q[0]-pad||x>q[1]+pad||y<q[2]-pad||y>q[3]+pad)return;const d=Math.hypot(x-(q[0]+q[1])/2,y-(q[2]+q[3])/2);if(d<bd_){bd_=d;best=e._item}});
   if(best){choose(infoOf(best));return true}return false}
  const h=ERETZ.hit(x,y);if(h){choose(viewInfo(h));return true}return false}
 function bind(){if(bound)return;if(typeof renderer=='undefined'||!renderer.domElement.addEventListener)return;bound=true;const cv=renderer.domElement;let d=null,n=0;
  cv.addEventListener('pointerdown',e=>{n++;if(n>1){if(d)d.multi=true;return}d={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,multi:false,btn:e.button}},true);
  const up=e=>{n=Math.max(0,n-1);const s=d;if(!s||e.pointerId!==s.id)return;d=null;if(e.type!='pointerup'||s.multi||s.btn>0||Math.hypot(e.clientX-s.x,e.clientY-s.y)>8||performance.now()-s.t>600)return;
   try{const r=cv.getBoundingClientRect?cv.getBoundingClientRect():{left:0,top:0};tap(e.clientX-r.left,e.clientY-r.top)}catch(err){console.warn('LIVEMAP tap',err&&err.message||err)}};
  cv.addEventListener('pointerup',up,true);cv.addEventListener('pointercancel',up,true)}
 /* ---------- עיר מתוך הרשימה ---------- */
 function goCity(c){if(typeof ERETZ=='undefined')return false;if(walking()&&typeof setWalk=='function')setWalk(false);off();ui();bind();const my=++job;
  ERETZ.overview(inIsrael(c.lon,c.lat)?'land':'emp',()=>{if(my===job)choose(infoOf({kind:'city',c}),{noBack:true})});return true}
 /* ---------- כל פריים ---------- */
 function frame(){const now=performance.now(),dt=Math.min(.2,(now-tLast)/1000);tLast=now;
  if(!bound&&typeof renderer!='undefined')bind();
  if(!sel&&!pick)return;
  if(walking()||tourNow()){off();return}
  const view=ERETZ.mapView();
  if(view){seen=true;lost=0}else{hideNames();if(seen){lost+=dt;if(lost>1.5){off();seen=false}}return}
  if(sel){ERETZ.skin(skin);bar()}
  if(els)place(view)}
 return{open,off,tap,goCity,cities,allCities,periods,parts,frame,paint,get state(){return{kind:sel&&sel.kind,i:sel&&sel.i,pick:pick&&pick.he,skin:!!skin,names:els?els.pool.filter(e=>e._item).length:0}}}})();
