/* ---------- שלט מצגות + פקודות קול (בלי AI: זיהוי הדיבור המובנה של כרום/אדג') ----------
   השלט של משה (דונגל USB, נמדד 20.11.2026): חץ למטה = PageDown, חץ למעלה = PageUp (כפולה = פעמיים, ארוכה: B / Esc),
   כפתור ריבוע = Tab (כפולה = Enter). לייזר – חומרה בלבד, לא שולח מקש.
   מצבים:
   • טיול ברגל: PageUp/PageDown פונים שמאלה/ימינה (30°), Tab – מתחיל/עוצר הליכה קדימה, Enter – הליכה אחורה, B – עצירה, Esc – יציאה (קיים).
   • סיור (סדרי עבודה): PageDown = הבא, PageUp = הקודם, Tab או B = הפעלה/השהיה.
   • מבט־על: PageUp/PageDown מסובבים את המבט, Tab/Enter מקרבים/מרחיקים.
   • דף הכניסה ותפריט הסיורים: PageDown/PageUp מזיזים סימון בין הכרטיסים, Tab/Enter (ריבוע) – בוחרים; B – סוגר את תפריט הסיורים.
   • מפות / שבטים / 'על הדגם': PageUp/PageDown גוללים כרגיל, ריבוע (Tab) או B – סוגרים וחוזרים לדגם.
   פקודות קול (אוצר המילים והסלחנות: VOCAB בבלוק הקול; בדיקה: node tools/voice-match-test.cjs): קדימה · אחורה · ימינה · שמאלה · עצור · הסתובב · למעלה · למטה · מהר · לאט · הבא · הקודם · המשך · טיול · מבט על. */
const REMOTE=(()=>{
 const $$=id=>document.getElementById(id);
 const menuItems=m=>[...document.querySelectorAll(m=='landing'?'#landing .ldc':'#svKGrid .kcard,#svList .svc-it')].filter(b=>b.offsetParent!==null);
 const mode=()=>{if(typeof mapOpen!='undefined'&&mapOpen||typeof kidOpen!='undefined'&&kidOpen)return 'overlay';
  const ab=$$('about');if(ab&&getComputedStyle(ab).display!='none')return 'overlay';
  const L=$$('landing');if(L&&getComputedStyle(L).display!='none'&&!L.classList.contains('out'))return 'landing';
  if(typeof SV!='undefined'&&SV.isOpen){if(SV.S)return 'tour';if(menuItems('menu').length)return 'menu'}return walk?'walk':'orbit'};
 /* ----- תנועה ----- */
 let auto=0;   /* 1 קדימה, -1 אחורה */
 const hold=(code,ms)=>{keys[code]=1;setTimeout(()=>{keys[code]=0},ms)};
 function setAuto(d){auto=d;keys.KeyW=d>0?1:0;keys.KeyS=d<0?1:0}
 function stopAuto(){setAuto(0)}
 setInterval(()=>{if(auto&&!walk)stopAuto()},300);
 const orbitTurn=(deg)=>{const t=controls.target,a=deg*Math.PI/180;let n=0;const N=12,da=a/N;(function st(){const v=camera.position.clone().sub(t),c=Math.cos(da),s=Math.sin(da);camera.position.set(t.x+v.x*c-v.z*s,camera.position.y,t.z+v.x*s+v.z*c);controls.update();if(++n<N)requestAnimationFrame(st)})()};
 const orbitZoom=k=>{const t=controls.target,v=camera.position.clone().sub(t);camera.position.copy(t.clone().add(v.multiplyScalar(k)));controls.update()};
 function turn(dir){   /* dir: +1 ימינה, -1 שמאלה (30°) */
  const m=mode();if(m=='walk')walkTurn(dir*30);else if(m=='orbit')orbitTurn(dir>0?-30:30)}
 let wtTok=0,wtTgt=null;   /* פנייה בטיול: ממשיכים מהיעד הקודם, בזמן (לא בפריימים) – עובד גם במחשב איטי */
 function walkTurn(deg){const a0=yaw,a1=(wtTgt==null?yaw:wtTgt)+deg*Math.PI/180,t0=performance.now(),D=260,tok=++wtTok;wtTgt=a1;(function st(){if(tok!=wtTok)return;const u=Math.min(1,(performance.now()-t0)/D);yaw=a0+(a1-a0)*(1-(1-u)*(1-u));if(u<1)requestAnimationFrame(st);else wtTgt=null})()}
 function say(t){const b=$$('rmChip');if(!b)return;b.textContent=t;b.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>{b.style.opacity=0},2200)}
 /* ----- פקודות (משותפות לקול ולשלט) ----- */
 const A={
  forward(){const m=mode();if(m=='walk')setAuto(auto>0?0:1);else if(m=='orbit')orbitZoom(.75);else if(m=='tour')A.next()},
  back(){const m=mode();if(m=='walk')setAuto(auto<0?0:-1);else if(m=='orbit')orbitZoom(1.33);else if(m=='tour')A.prev()},
  left(){turn(-1)},right(){turn(1)},
  stop(){const m=mode();if(auto)stopAuto();else if(m=='tour')A.pause()},
  around(){if(mode()=='walk')walkTurn(180);else orbitTurn(180)},
  up(){if(mode()=='walk')hold('KeyR',400)},down(){if(mode()=='walk')hold('KeyF',400)},
  fast(){keys.ShiftLeft=1;say('מהר')},slow(){keys.ShiftLeft=0;say('רגיל')},
  next(){const b=$$('svNext');if(b&&mode()=='tour')b.click()},prev(){const b=$$('svPrev');if(b&&mode()=='tour')b.click()},
  pause(){if(mode()=='tour'&&SV.S&&SV.S.playing)$$('svPP').click()},
  play(){if(mode()=='tour'&&SV.S&&!SV.S.playing)$$('svPP').click()},
  toggle(){if(mode()=='tour')$$('svPP').click()},
  walkOn(){if(!walk)setWalk(true)},walkOff(){if(walk){stopAuto();setWalk(false)}}};
 /* ----- תפריטים (דף הכניסה / רשימת הסיורים): סימון עם החיצים, בחירה עם הריבוע ----- */
 let selEl=null;
 function menuMove(m,d){const it=menuItems(m);if(!it.length)return;let i=it.indexOf(selEl);if(selEl)selEl.classList.remove('rmSel');i=i<0?(d>0?0:it.length-1):(i+d+it.length)%it.length;selEl=it[i];selEl.classList.add('rmSel');try{selEl.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}
 function menuGo(m){const it=menuItems(m);if(!it.length)return;const el=it.indexOf(selEl)>=0?selEl:it[0];if(selEl)selEl.classList.remove('rmSel');selEl=null;el.click()}
 function closeOverlay(){if(typeof mapOpen!='undefined'&&mapOpen)openMap(false);else if(typeof kidOpen!='undefined'&&kidOpen)openKids(false);else{const a=$$('about');if(a)a.style.display='none'}}
 /* ----- מקשי שלט ----- */
 let lastTab=0;
 const typing=e=>{const t=e.target;return t&&(t.tagName=='INPUT'||t.tagName=='TEXTAREA'||t.tagName=='SELECT'||t.isContentEditable)};
 addEventListener('keydown',e=>{
  if(typing(e)||e.ctrlKey||e.altKey||e.metaKey)return;
  const m=mode(),c=e.code;let h=true;
  if(m=='landing'||m=='menu'){if(c=='PageDown')menuMove(m,1);else if(c=='PageUp')menuMove(m,-1);
   else if(c=='Tab'||c=='Enter'){if(performance.now()-lastTab>=700){lastTab=performance.now();menuGo(m)}}
   else if(c=='KeyB'&&m=='menu')SV.show(false);else h=false;
   if(h){e.preventDefault();e.stopImmediatePropagation()}return}
  if(m=='overlay'){if((c=='Tab'||c=='KeyB')&&performance.now()-lastTab>=700){lastTab=performance.now();closeOverlay();e.preventDefault();e.stopImmediatePropagation()}else if(c=='Tab'){e.preventDefault()}return}
  if(c=='PageDown'){if(m=='tour')A.next();else A.right()}
  else if(c=='PageUp'){if(m=='tour')A.prev();else A.left()}
  else if(c=='Tab'){if(performance.now()-lastTab>=700){lastTab=performance.now();if(m=='tour')A.toggle();else A.forward()}}   /* לחיצה ארוכה על הריבוע שולחת Tab חוזר – מתעלמים מהחזרות */
  else if(c=='Enter'){if(m=='tour')A.toggle();else A.back()}
  else if(c=='KeyB'){if(m=='tour')A.toggle();else A.stop()}
  else h=false;
  if(h){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 /* ----- קול ----- */
//VOICE-BEGIN
 /* ===== אוצר המילים של פקודות הקול – כאן מוסיפים ניסוחים (כל שורה: [פקודה, תווית, [ניסוחים…]]) =====
    • ההשוואה סלחנית: בלי ניקוד/פיסוק, אותיות סופיות, אותיות דומות בצליל (ע=א, ט=ת, ק=כ=ח, ש=ס), הבדל של אות אחת,
      וקידומות ו/ה/ל/ב/מ/ת מוסרות אוטומטית – לכן מספיק לרשום את הצורה הנכונה, ואת ה"שגיאות הקבועות" של המזהה אפשר להוסיף ידנית.
    • '~' בתחילת ניסוח = פועל חלש ("תלך", "סובב"): אם מיד אחריו בא כיוון ("תלך אחורה") – רק הכיוון נחשב.
    • '=' בתחילת ניסוח = התאמה מדויקת בלבד (בלי סלחנות). מילים של 3 אותיות ופחות תמיד מדויקות.
    • לבדיקה בלי דפדפן: node tools/voice-match-test.cjs (מוציא את הבלוק MATCH-BEGIN..END מהקובץ הזה). */
 //MATCH-BEGIN
 const VOCAB=[
  ['stop','עצירה',['עצור','עצרו','תעצור','תעצרי','לעצור','עצירה','עצור שם','עצור כאן','עצר','עוצר','אצור','סטופ','סטוף','stop','מספיק','=די','די כבר']],
  ['around','הסתובבות',['~הסתובב','~הסתובבי','~תסתובב','~תסתובבי','~סובב','~תסובב','סיבוב','חצי סיבוב','סיבוב פרסה','פנית פרסה','פרסה','הסתובבות']],
  ['left','שמאלה',['שמאלה','שמאל','שמאלי','שמאלית','משמאל','שמלה','שמאלא','תפנה שמאלה','פנה שמאלה']],
  ['right','ימינה',['ימינה','ימין','ימני','ימנית','ימנה','ימיני','ימינא','מימין','ימינה לך','תפנה ימינה','פנה ימינה']],
  ['back','אחורה',['אחורה','אחורנית','לאחור','=אחור','אחורא','אחורה לך','~תחזור','~תחזרי','~חזור','תחזור אחורה','תלך אחורה','רברס','reverse']],
  ['forward','קדימה',['קדימה','קדימא','קדימו','קדמה','קדימה לך','ישר קדימה','=ישר','הלאה','~תתקדם','~תתקדמי','~התקדם','~התקדמו','להתקדם','~תלך','~תלכי','=סע','תמשיך קדימה']],
  ['up','מבט למעלה',['למעלה','מעלה','למעלא','תסתכל למעלה','גבוה','תעלה','להסתכל למעלה']],
  ['down','מבט למטה',['למטה','מטה','למטא','תסתכל למטה','=רד','תרד','להסתכל למטה']],
  ['fast','מהר',['מהר','מהר יותר','יותר מהר','מהר מהר','=מחר','מהיר','=רוץ','תרוץ']],
  ['slow','לאט',['לאט','לאט יותר','יותר לאט','לאט לאט','איטי','רגיל','הליכה רגילה','לאת']],
  ['next','הבא',['הבא','הבאה','השלב הבא','הבא בתור','דלג']],
  ['prev','הקודם',['הקודם','הקודמת','קודם','השלב הקודם','הקדום']],
  ['pause','השהיה',['השהה','תשהה','השהיה','הפסק','תפסיק','פאוז','pause']],
  ['play','המשך',['המשך','תמשיך','תמשיכי','להמשיך','נגן','התחל','תתחיל','להתחיל','פליי','play']],
  ['walkOn','טיול',['טיול','טיול ברגל','הליכה','ללכת','לטייל','תטייל','בטיול']],
  ['walkOff','מבט על',['מבט על','מבטעל','מבטל','מבט עליון','מבט מלמעלה','יציאה','=צא','מצב מבט על']]];
 const vNorm=s=>String(s||'').toLowerCase().replace(/[֑-ׇ]/g,'').replace(/[^א-תa-z0-9]+/g,' ').trim();
 const SKEL={'ם':'מ','ן':'נ','ץ':'צ','ף':'פ','ך':'כ','ע':'א','ט':'ת','ק':'כ','ח':'כ','ש':'ס'};
 const vSkel=w=>w.replace(/[םןץףךעטקחש]/g,c=>SKEL[c]);
 const vNoMat=w=>w.replace(/[וי]/g,'');
 const VIDX=[];for(const [name,label,list] of VOCAB)for(let p of list){let weak=0,ex=0;while(p[0]=='~'||p[0]=='='){if(p[0]=='~')weak=1;else ex=1;p=p.slice(1)}
  const w=vNorm(p).replace(/ /g,'');const k1=vSkel(w);VIDX.push({name,w,k1,k2:vNoMat(k1),weak,ex})}
 /* הבדל של אות אחת: החלפה / הוספה / השמטה / החלפת סדר */
 function ed1(a,b){if(a==b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;let i=0;while(i<la&&i<lb&&a[i]==b[i])i++;
  if(la==lb)return a.slice(i+1)==b.slice(i+1)||(a[i]==b[i+1]&&a[i+1]==b[i]&&a.slice(i+2)==b.slice(i+2));
  return i>0&&(la>lb?a.slice(i+1)==b.slice(i):b.slice(i+1)==a.slice(i))}   /* הוספה/השמטה – לא באות הראשונה ("מה קורה" ≠ אחורה) */
 /* ציון: 0 זהה (אחרי איחוד אותיות דומות), .5 זהה בלי ו/י, 1 הבדל של אות, 9 אין התאמה */
 function vScore(c,E,n){const k=vSkel(c);if(k==E.k1)return 0;
  if(c.length>=5&&E.w.length>=4){const m=vNoMat(k);if(m.length>=3&&m==E.k2)return .5}
  if(!E.ex&&k.length>=4&&E.k1.length>=4&&(n==1||k.length>=6)&&ed1(k,E.k1))return 1;return 9}
 function vVariants(w){const out=[w];let cur=[w];for(let r=0;r<2;r++){const nx=[];for(const x of cur)if(x.length>=4&&'והלבמת'.includes(x[0]))nx.push(x.slice(1));out.push(...nx);cur=nx}return out}
 /* מחזיר את כל הפקודות בטקסט (מהמילה from ואילך): {hits:[{name,s,e,d}],count} */
 function vMatch(text,from){const T=vNorm(text).split(' ').filter(Boolean),hits=[];
  for(let s=from||0;s<T.length;){let best=null;
   for(let n=1;n<=3&&s+n<=T.length;n++){const w=T.slice(s,s+n).join('');if(n>1&&w.length<5)continue;
    for(const v of vVariants(w))for(const E of VIDX){const d=vScore(v,E,n);if(d<9&&(!best||d<best.d||(d==best.d&&n>best.n)))best={name:E.name,d,n,weak:E.weak}}}
   if(best){hits.push({name:best.name,s,e:s+best.n-1,d:best.d,weak:best.weak});s+=best.n}else s++}
  return{hits:hits.filter((h,i)=>!(h.weak&&hits[i+1]&&hits[i+1].s==h.e+1)),count:T.length}}
 //MATCH-END
 const LBL={};for(const [n,l] of VOCAB)LBL[n]=l;
 /* ----- הפעלת פקודה (קול בלבד: "קדימה"/"אחורה" לא מחליפות הליכה↔עצירה כמו הריבוע בשלט) ----- */
 function vRun(n){const m=mode();
  if(m=='landing'||m=='menu'){if(n=='next'||n=='forward'||n=='right'||n=='down')menuMove(m,1);else if(n=='prev'||n=='back'||n=='left'||n=='up')menuMove(m,-1);else if(n=='play'||n=='walkOn')menuGo(m);return}
  if(m=='walk'&&(n=='forward'||n=='play'))setAuto(1);else if(m=='walk'&&n=='back')setAuto(-1);else A[n]&&A[n]()}
 function cmd(text){const h=vMatch(text).hits;if(!h.length)return null;vRun(h[0].name);return h[0].name}
 /* ----- תווית "מה שמעתי" ----- */
 function vShow(kind,main,sub,ms){let el=$$('rmHeard');
  if(!el){const st=document.createElement('style');st.textContent='#rmHeard{position:fixed;left:12px;bottom:100px;z-index:45;border-radius:12px;padding:6px 14px;font:15px system-ui,sans-serif;direction:rtl;text-align:right;opacity:0;transition:opacity .25s;pointer-events:none;max-width:78vw;background:rgba(0,0,0,.78);color:#fff}#rmHeard b{display:block;font-size:19px}#rmHeard small{display:block;font-size:13px;opacity:.85}#rmHeard.ok{background:rgba(22,110,52,.92)}#rmHeard.live{background:rgba(0,0,0,.6);color:#e6e6e6}#rmHeard.no{background:rgba(60,60,60,.6);color:#a8a8a8}#rmHeard.err{background:rgba(150,32,20,.94)}';document.head.appendChild(st);
   el=document.createElement('div');el.id='rmHeard';el.setAttribute('role','status');el.innerHTML='<b></b><small></small>';document.body.appendChild(el)}
  el.className=kind;el.firstChild.textContent=main||'';el.lastChild.textContent=sub||'';el.lastChild.style.display=sub?'block':'none';el.style.opacity=1;clearTimeout(vShow.t);vShow.t=setTimeout(()=>{el.style.opacity=0},ms||2600)}
 const vTail=t=>{t=(t||'').trim();return t.length>70?'…'+t.slice(-70):t};
 /* ----- זיהוי הדיבור ----- */
 const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
 let rec=null,want=false,VS={},VL={},vStartT=0,vFast=0;   /* VS: כמה מילים בכל תוצאה כבר טופלו · VL: מתי כל פקודה בוצעה לאחרונה (מניעת כפילות) */
 function startVoice(){if(!SRC)return;want=true;if(rec)return;
  const me=rec=new SRC();me.lang='he-IL';me.continuous=true;me.interimResults=true;me.maxAlternatives=5;
  me.onstart=()=>{vStartT=Date.now();sync()};
  me.onresult=ev=>{const now=Date.now(),fired=[];let seen='',blocked=0,fin=false,old=0;
   for(let i=ev.resultIndex;i<ev.results.length;i++){const r=ev.results[i],st=VS[i]||(VS[i]={n:0}),alts=[];
    for(let j=0;j<r.length;j++)alts.push(r[j].transcript||'');
    if(alts[0])seen=alts[0];if(st.n)old=1;
    for(let j=0;j<alts.length;j++){const m=vMatch(alts[j],st.n);if(!m.hits.length)continue;
     for(const h of (j?m.hits.slice(0,1):m.hits)){st.n=h.e+1;if(VL[h.name]&&now-VL[h.name]<450)blocked++;else fired.push(h.name)}break}
    if(r.isFinal){fin=true;delete VS[i]}}
   for(const n of fired){VL[n]=now;vRun(n)}
   if(fired.length)vShow('ok','✓ '+fired.map(n=>LBL[n]||n).join(' ← '),'שמעתי: '+vTail(seen),2400);
   else if(!blocked&&!old&&seen)vShow(fin?'no':'live','שמעתי: '+vTail(seen),fin?'לא זוהתה פקודה':'',fin?3200:2000)};
  me.onerror=e=>{const c=e.error;
   if(c=='not-allowed'||c=='service-not-allowed'){want=false;vShow('err','🎤 המיקרופון חסום','אשרו גישה למיקרופון (סמל המנעול/המיקרופון בשורת הכתובת) ואז לחצו שוב על "פקודות קול"',10000)}
   else if(c=='audio-capture'){want=false;vShow('err','לא נמצא מיקרופון','חברו מיקרופון, או סגרו תוכנה אחרת שתופסת אותו',8000)}
   else if(c=='language-not-supported'){want=false;vShow('err','הדפדפן לא תומך בזיהוי דיבור בעברית','',8000)}
   else if(c=='network')vShow('err','זיהוי הדיבור דורש חיבור לרשת','מנסה שוב…',4000)};   /* no-speech / aborted: כרום עוצר אחרי שקט – onend מפעיל מחדש */
  me.onend=()=>{if(rec===me)rec=null;VS={};if(!want){sync();return}
   vFast=Date.now()-vStartT<1500?vFast+1:0;
   if(vFast>=6){want=false;vShow('err','הזיהוי נעצר שוב ושוב','לחצו על "פקודות קול" כדי לנסות שוב',8000);sync();return}
   if(document.hidden)return;   /* הלשונית ברקע – visibilitychange יפעיל מחדש */
   setTimeout(()=>{if(want&&!rec)startVoice()},vFast>2?1500:250)};
  try{me.start()}catch(e){if(!(e&&e.name=='InvalidStateError'))rec=null}sync()}
 function stopVoice(){want=false;if(rec){try{rec.stop()}catch(e){}}sync()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&want&&!rec){vFast=0;startVoice()}});
 function sync(){const b=$$('rmMic');if(!b)return;b.classList.toggle('on',want);b.setAttribute('aria-pressed',want?'true':'false');b.querySelector('span').textContent=want?'מקשיב… אמרו: קדימה / אחורה / ימינה / שמאלה / עצור':'פקודות קול'}
//VOICE-END
 /* ----- כפתור ----- */
 const css=document.createElement('style');css.textContent='#rmMic{position:fixed;left:12px;bottom:12px;z-index:45;display:flex;align-items:center;gap:8px;background:rgba(32,24,12,.82);color:#f6e6bd;border:1px solid #c9a24a;border-radius:22px;padding:8px 14px;font:600 14px system-ui,sans-serif;cursor:pointer;direction:rtl}#rmMic.on{background:#9a2a1a;border-color:#ff9a7a;color:#fff}#rmMic i{font-style:normal;font-size:18px}#landing .ldc.rmSel,.svc-it.rmSel,.kcard.rmSel{outline:4px solid #ffd66b;outline-offset:3px;box-shadow:0 0 22px 6px rgba(255,214,107,.75)!important;transform:translateY(-3px) scale(1.03)}#rmChip{position:fixed;left:12px;bottom:58px;z-index:45;background:rgba(0,0,0,.75);color:#fff;border-radius:12px;padding:6px 12px;font:14px system-ui,sans-serif;direction:rtl;opacity:0;transition:opacity .3s;pointer-events:none;max-width:70vw}@media(max-width:600px){#rmMic span{display:none}}';document.head.appendChild(css);
 const chip=document.createElement('div');chip.id='rmChip';chip.setAttribute('role','status');document.body.appendChild(chip);
//VOICE-BEGIN
 if(SRC){const b=document.createElement('button');b.id='rmMic';b.type='button';b.setAttribute('aria-label','פקודות קול');b.innerHTML='<i>🎤</i><span>פקודות קול</span>';b.onclick=()=>want?stopVoice():startVoice();document.body.appendChild(b)}
//VOICE-END
 return{A,mode,get cmd(){return typeof cmd=='function'?cmd:null},get startVoice(){return typeof startVoice=='function'?startVoice:null},get stopVoice(){return typeof stopVoice=='function'?stopVoice:null},get auto(){return auto},get listening(){return typeof want!='undefined'&&want}}})();
