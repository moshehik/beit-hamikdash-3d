/* ממשק ילדים (18.11.2026): מינימום מלל, כפתורי תמונה גדולים, כל פעולה מוסברת בסמל + 2–3 מילים.
   ברירת מחדל: מצב ילדים. הכפתור ⚙️ מחזיר את כל הפאנלים (מצב מבוגרים). נטען אחרי ui.js. */
(()=>{
const $=id=>document.getElementById(id),LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let adult=false;LS.set('bh_adult','0');   /* מצב מבוגרים הוסר לגמרי (18.11.2026, בקשת משה): תמיד ממשק ילדים; הפאנלים הישנים (#side,#ctl,#mini...) נשארים בדף מוסתרים כי הקוד תלוי בהם */
const body=document.body;

/* ---------- תגית פעולה לכל שלב בסדרי העבודה: סמל + עד 3 מילים ---------- */
const TAG={
 'ketoret':['🎲 פייס לקטורת','🎲 פייס לאברים','🥄 לוקחים את הכף','🔥 גחלים מהמזבח','🔔 קול המגרפה','🧹 מוציאים אפר','🔥 גחלים על מזבח הזהב','💨 מפזרים קטורת','🌫️ מקטירים!','🕯️ נרות אחרונים','🥄 מראים את הכלים','🙌 ברכת כהנים'],
 'menorah':['🕯️ נכנסים להיכל','🧽 מנקים נרות','🕯️ חמישה נרות','🕯️ שני נרות אחרונים','🌇 מדליקים את המנורה'],
 'minchat-solet':['🌾 מביאים סלת','🥣 מערבבים שמן','🏺 בכלי שרת','🔥 מגישים למזבח','✋ קומצים','🔥 על המזבח','🍞 הכהנים אוכלים'],
 'olat-behema':['🐑 מביאים כבש','✋ סמיכה','🔪 שחיטה','🩸 זריקת דם','🩸 מתנה שנייה','🪝 מפשיטים','✂️ מחלקים נתחים','🧂 מולחים','⬆️ עולים למזבח','🔥 על האש','⬇️ יורדים'],
 'tamid-shachar':['🎲 פייס בחושך','🔑 פותחים את העזרה','💧 מקדשים ידיים','🔥 חותים גחלים','⬇️ ערימת גחלים','🏃 רצים לעבודה','🧹 מסדרים אברים','⛰️ תפוח הדשן','🪵 בונים מערכה','🔥 מדליקים אש','🎲 פייס שני','🌅 רואים את השחר','🐑 מביאים טלה','🚶 לבית המטבחיים','🗝️ פותחים היכל','🎺 תקיעות והשער','🚪 נכנסים לעזרה','🔪 שחיטה','🩸 זריקת דם','🧹 דישון מזבח הזהב','🕯️ מטיבים נרות','🪝 מפשיטים','🧼 שוטפים קרביים','🧍 כל כהן נושא נתח','🙏 קריאת שמע','🎲 עוד פייס','🔥 על האש ונסכים','✅ סיום התמיד'],
 'olat-haof':['🕊️ מביאים עוף','⬆️ עולים בכבש','↪️ הולכים בסובב','🤏 מליקה','🩸 ממצים את הדם','🔥 הראש לאש','🪶 זורקים נוצות','🔥 הגוף לאש','🔄 ממשיכים להקיף','⬇️ יורדים']
};

/* ---------- איקונים: PNG בסגנון חימר מ-UI_ICONS דרך blob: (נטפרי) עם נפילה לאימוג'י ---------- */
const toBlob=u=>{try{const i=u.indexOf(','),s=atob(u.slice(i+1)),a=new Uint8Array(s.length);for(let j=0;j<s.length;j++)a[j]=s.charCodeAt(j);return URL.createObjectURL(new Blob([a],{type:'image/png'}))}catch(e){return null}};
const _bc={};
const ico=(key,emo)=>{const i=document.createElement('i');i.textContent=emo;
 const u=typeof UI_ICONS!='undefined'&&UI_ICONS[key];
 if(u){const bu=_bc[key]||(_bc[key]=toBlob(u));if(bu){const im=new Image();im.alt='';im.draggable=false;im.onload=()=>{i.textContent='';i.classList.add('pic');i.appendChild(im)};im.src=bu}}
 return i};
if(window.KTAG_RH)TAG['rosh-hashana']=window.KTAG_RH;window.KTAG=TAG;   /* נגן הסיורים (services.js) משתמש באותן תגיות: סמל ליד הכהן ומסך הסיכום */

/* ---------- סרגל עליון: כפתורי תמונה ---------- */
const top=document.createElement('div');top.id='ktop';
const mk=(key,emo,lb,fn,id)=>{const b=document.createElement('button');if(id)b.id=id;const s=document.createElement('span');s.textContent=lb;b.appendChild(ico(key,emo));b.appendChild(s);b.onclick=fn;top.appendChild(b);return b};
/* התפריט העליון (24.11.2026, בקשת משה): רק בית · סיור · מתג מצב (ללכת / מלמעלה) · מוזיקה · בחירת יום. הכפתורים הדגם/מפות/שבטים הוסרו מהשורה (המפות נפתחות מדף הבית) */
mk('home','🏠','בית',()=>$('bHome').click());
mk('tours','🕎','סיור',()=>$('bSvc').click(),'kTour');
const inWalk=()=>document.documentElement.dataset.walk==='1';
const modeBox=document.createElement('div');modeBox.id='kmode';modeBox.setAttribute('role','group');modeBox.setAttribute('aria-label','מצב תצוגה');top.appendChild(modeBox);
modeBox.appendChild(mk('walk','🚶','ללכת',()=>{if(!inWalk())$('bWalk').click()},'kWalk'));
modeBox.appendChild(mk('har','🕍','מלמעלה',()=>{try{openMap(false)}catch(e){}try{openKids(false)}catch(e){}try{SV.show(false)}catch(e){}try{if($('about'))$('about').style.display='none'}catch(e){}if(inWalk())$('bWalk').click();else overView()},'kModel'));
const mkMus=mk('music','🎵','מוזיקה',()=>$('bMus').click(),'kMus');
/* ---------- איזה יום? (בחירת סוג היום לפעילות בעזרה; בא במקום הבורר מהפאנל הישן) ---------- */
const DAYS=[['chol','🗓️','יום חול'],['shabbat','🕯️','שבת'],['rc','🌙','ראש חודש'],['erev-pesach','🐑','ערב פסח'],['pesach','🍞','פסח'],['shavuot','🌾','שבועות'],['rh','📯','ראש השנה'],['yk','🤍','יום כיפור'],['sukkot','🌿','סוכות']];
const dayPop=document.createElement('div');dayPop.id='kdays';
DAYS.forEach(([v,e,l])=>{const b=document.createElement('button');b.dataset.v=v;const i=document.createElement('i');i.textContent=e;const s=document.createElement('span');s.textContent=l;b.appendChild(i);b.appendChild(s);
 b.onclick=()=>{const d=$('dayType');if(d){d.value=v;d.dispatchEvent(new Event('change'))}dayPop.classList.remove('on');const kb=$('kDay');if(kb){kb.querySelector('i').textContent=e;kb.querySelector('span').textContent=l}};dayPop.appendChild(b)});
body.appendChild(dayPop);
const dayBtn=mk('','🗓️','יום',()=>dayPop.classList.toggle('on'),'kDay');
body.appendChild(top);

/* ---------- שעון מכני עגול + תצוגה דיגיטלית במרכז: לחיצה עוצרת/ממשיכה את הזמן; גרירה סביב השעון מסובבת את הזמן ---------- */
const NS='http://www.w3.org/2000/svg',kt=document.createElement('div');kt.id='ktime';kt.setAttribute('role','button');kt.setAttribute('aria-label','שעון: לחצו לבחירת שעה ומהירות, גררו כדי לסובב');kt.setAttribute('aria-haspopup','dialog');kt.setAttribute('aria-expanded','false');
const sv=(tag,at,par)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);(par||svg).appendChild(e);return e};
const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 120 120');kt.appendChild(svg);
{const df=sv('defs',{});const g1=sv('linearGradient',{id:'kcB',x1:0,y1:0,x2:1,y2:1},df);sv('stop',{offset:0,'stop-color':'#ffe9a0'},g1);sv('stop',{offset:.5,'stop-color':'#d9a83a'},g1);sv('stop',{offset:1,'stop-color':'#8a6420'},g1);
 const g2=sv('radialGradient',{id:'kcF',cx:.5,cy:.45,r:.6},df);sv('stop',{offset:0,'stop-color':'#2c2862'},g2);sv('stop',{offset:1,'stop-color':'#14123a'},g2)}
sv('circle',{cx:60,cy:60,r:58,fill:'url(#kcB)'});sv('circle',{cx:60,cy:60,r:53,fill:'url(#kcF)'});
const gear=sv('circle',{cx:60,cy:60,r:47,fill:'none',stroke:'#4a4488','stroke-width':5,'stroke-dasharray':'3.2 3.4',class:'kgear'});   /* גלגל שיניים מסתובב כשהזמן רץ */
for(let i=0;i<60;i++){const a=i*6*Math.PI/180,m=i%5==0,r1=m?42:45,r2=50;sv('line',{x1:60+Math.sin(a)*r1,y1:60-Math.cos(a)*r1,x2:60+Math.sin(a)*r2,y2:60-Math.cos(a)*r2,stroke:m?'#ffd66b':'#8d86c8','stroke-width':m?2.2:1})}
[[12,0],[3,90],[6,180],[9,270]].forEach(([n,d])=>{const a=d*Math.PI/180,x=60+Math.sin(a)*34,y=60-Math.cos(a)*34;const tx=sv('text',{x:x,y:y+4,'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#ffe9a0'});tx.textContent=String(n)});
const sunI=sv('text',{x:60,y:34,'text-anchor':'middle','font-size':12});
const hH=sv('path',{d:'M-3.2 6 L0 -27 L3.2 6 Z',fill:'#ffe9a0',stroke:'#8a6420','stroke-width':.8,transform:'translate(60 60)'});
const hM=sv('path',{d:'M-2.2 8 L0 -41 L2.2 8 Z',fill:'#ffffff',stroke:'#8a6420','stroke-width':.8,transform:'translate(60 60)'});
const hS=sv('line',{x1:60,y1:60,x2:60,y2:22,stroke:'#ff6b5a','stroke-width':1.2,'stroke-linecap':'round',class:'ksec'});
sv('rect',{x:34,y:49,width:52,height:22,rx:7,fill:'#0c0a26','fill-opacity':.88,stroke:'#d9a83a','stroke-width':1.4});
const dig=sv('text',{x:60,y:65.5,'text-anchor':'middle','font-size':16,'font-weight':800,fill:'#9fffd0','font-family':'ui-monospace,Consolas,monospace',class:'kdig'});dig.textContent='00:00';
const pause=sv('text',{x:60,y:92,'text-anchor':'middle','font-size':11,fill:'#ff9a8a',class:'kpause'});pause.textContent='⏸';
body.appendChild(kt);
const pad=n=>(n<10?'0':'')+n;
const showH=h=>{h=((h%24)+24)%24;const hh=Math.floor(h),mm=Math.floor((h-hh)*60);
 hH.setAttribute('transform','translate(60 60) rotate('+(((hh%12)+mm/60)*30)+')');hM.setAttribute('transform','translate(60 60) rotate('+(mm*6+((h*60)%1)*6)+')');
 hS.setAttribute('transform','rotate('+(((h*3600)%60)*6)+' 60 60)');dig.textContent=pad(hh)+':'+pad(mm);sunI.textContent=(h>=6&&h<18)?'☀️':'🌙'};
const auto=()=>{const a=$('autoDay');return !a||a.checked};
const setAuto=on=>{const a=$('autoDay');if(a){a.checked=on;a.dispatchEvent(new Event('change'))}};
const curH=()=>(typeof LIFE!='undefined'&&LIFE.hour!=null)?LIFE.hour:(+($('tm')||{}).value||11);
let cdrag=null;
const ang=e=>{const r=kt.getBoundingClientRect();return Math.atan2(e.clientX-(r.left+r.width/2),-(e.clientY-(r.top+r.height/2)))*180/Math.PI};
kt.addEventListener('pointerdown',e=>{cdrag={a0:ang(e),h0:curH(),moved:false,last:ang(e),acc:0};try{kt.setPointerCapture(e.pointerId)}catch(x){}});
kt.addEventListener('pointermove',e=>{if(!cdrag)return;const a=ang(e);let d=a-cdrag.last;if(d>180)d-=360;if(d<-180)d+=360;cdrag.last=a;cdrag.acc+=d;
 if(!cdrag.moved&&Math.abs(cdrag.acc)<4)return;cdrag.moved=true;if(auto())setAuto(false);   /* גרירה: זמן ידני – 30° = שעה */
 const h=((cdrag.h0+cdrag.acc/30)%24+24)%24;const tm=$('tm');if(tm){tm.value=h;tm.dispatchEvent(new Event('input'))}showH(h)});
const end=e=>{if(!cdrag)return;const c=cdrag;cdrag=null;try{kt.releasePointerCapture(e.pointerId)}catch(x){}if(!c.moved)toggleTP()};   /* לחיצה: חלונית שעה ומהירות (עצירה/המשך בתוכה) */
kt.addEventListener('pointerup',end);kt.addEventListener('pointercancel',()=>{cdrag=null});
kt.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();toggleTP()}else if(e.key=='Escape')closeTP()});kt.tabIndex=0;
/* ---------- חלונית שעה ומהירות: צפה, מחוברת לשעון (חץ), נפתחת בלחיצה ---------- */
const pop=document.createElement('div');pop.id='ktpop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','בחירת שעה ומהירות הזמן');
pop.innerHTML='<div class="tph"><b>🕐 שעה ומהירות</b><button type="button" id="ktpx" aria-label="סגור">✕</button></div>'
 +'<div class="tpnow"><span class="tpd" id="ktpd">00:00</span><span class="tpl" id="ktpl"></span><span class="tps" id="ktps"></span></div>'
 +'<div class="tpctl"><div class="tpsec">בחרו שעה ביום</div><input type="range" id="ktpr" min="0" max="23.99" step="0.05" aria-label="שעה ביום"><div class="tpscale"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>'
 +'<div class="tpgrid" id="ktpg"></div><div class="tpstep"><button type="button" id="ktpm"><i>⏪</i>שעה אחורה</button><button type="button" id="ktpp"><i>⏩</i>שעה קדימה</button></div>'
 +'<div class="tpsec">מהירות הזמן</div><div class="tpsp" id="ktpsp"></div></div>'
 +'<div class="tpn" id="ktpn">בסיור סדרי העבודה הזמן נקבע לפי שלב הסיור. אחרי שיוצאים מהסיור אפשר לבחור שוב.</div>';
body.appendChild(pop);pop.addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape')closeTP()});
const HRS=[['🌌','חצות',0],['🌅','שחר',5],['🌄','זריחה',6],['☀️','בוקר',9],['🌞','צהריים',12],['🌤️','אחה״צ',15],['🌇','שקיעה',18],['🌙','לילה',21]];
const SPD=[['stop','⏸️','עצור',0],['s','🐢','איטי',.05],['n','▶️','רגיל',.1],['f','⏩','מהיר',.3],['x','🚀','מהיר מאוד',1]];
const part=h=>h<4.5?'לילה':h<6?'עלות השחר':h<11?'בוקר':h<14?'צהריים':h<17?'אחר הצהריים':h<18.5?'שקיעה':h<20?'ערב':'לילה';
const hhmm=h=>{h=((h%24)+24)%24;const a=Math.floor(h),m=Math.floor((h-a)*60);return pad(a)+':'+pad(m)};
const rng=$('ktpr'),chips=[],spChips=[];let sliding=false,tpOpen=false;
const setHr=h=>{if(typeof LIFE!='undefined'&&LIFE.setHour)LIFE.setHour(h);else{const tm=$('tm');if(tm){tm.value=((h%24)+24)%24;tm.dispatchEvent(new Event('input'))}}};
HRS.forEach(([e,l,h])=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i>'+e+'</i>'+l+'<small>'+hhmm(h)+'</small>';b.onclick=()=>setHr(h);$('ktpg').appendChild(b);chips.push([b,h])});
SPD.forEach(([id,e,l,r])=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i>'+e+'</i>'+l;
 b.onclick=()=>{if(id=='stop'){setAuto(false);return}const s=$('dayRate');if(s){s.value=String(r);s.dispatchEvent(new Event('change'))}setAuto(true)};$('ktpsp').appendChild(b);spChips.push([b,id,r])});
$('ktpm').onclick=()=>setHr(curH()-1);$('ktpp').onclick=()=>setHr(curH()+1);
rng.addEventListener('pointerdown',()=>{sliding=true});addEventListener('pointerup',()=>{sliding=false});addEventListener('pointercancel',()=>{sliding=false});
rng.addEventListener('input',()=>setHr(+rng.value));
$('ktpx').onclick=()=>closeTP();
function tpSync(){
 const h=curH(),held=typeof LIFE!='undefined'&&LIFE.held,run=auto()&&!held;
 $('ktpd').textContent=hhmm(h);$('ktpl').textContent=part(h);$('ktps').textContent=held?'לפי הסיור':run?'רץ':'עצור';
 pop.classList.toggle('stopped',!run);pop.classList.toggle('held',held);
 if(!sliding)rng.value=((h%24)+24)%24;
 chips.forEach(([b,x])=>{const d=Math.abs(h-x);b.classList.toggle('on',Math.min(d,24-d)<.26)});
 const rate=$('dayRate')?+$('dayRate').value:.1;
 spChips.forEach(([b,id,r])=>b.classList.toggle('on',id=='stop'?!auto():auto()&&Math.abs(r-rate)<.001))}
function tpLoop(){if(!tpOpen)return;tpSync();requestAnimationFrame(tpLoop)}
function openTP(){if(tpOpen)return;tpOpen=true;pop.classList.add('on');kt.setAttribute('aria-expanded','true');tpLoop()}
function closeTP(){if(!tpOpen)return;tpOpen=false;pop.classList.remove('on');kt.setAttribute('aria-expanded','false')}
function toggleTP(){tpOpen?closeTP():openTP()}
document.addEventListener('pointerdown',e=>{if(tpOpen&&!pop.contains(e.target)&&!kt.contains(e.target))closeTP()},true);
(function tick(){showH(curH());const run=auto()&&!(typeof LIFE!='undefined'&&LIFE.held);kt.classList.toggle('stop',!run);requestAnimationFrame(tick)})();

/* ---------- מעגן מקומות: תמונה + מילה ---------- */
const dock=document.createElement('div');dock.id='kdock';
const PL=[['har','🕍','הר הבית','מבט על'],['mizbeach','🔥','המזבח','המזבח והכבשים'],['kiyor','💧','הכיור','הכיור'],['heichal','✨','ההיכל','ההיכל מצד מערב'],['inside','🕎','בתוך ההיכל','בתוך ההיכל'],['kodesh','📦','קודש הקדשים','קודש הקדשים'],['kohanim','🧔','הכהנים','כהן וכהן גדול'],['yerushalayim','🏙️','ירושלים','ירושלים כולה']];
let cur=null;
PL.forEach(([key,ic,lb,pf])=>{const p=P.find(x=>x[0]!='sec'&&x[0].indexOf(pf)==0);if(!p)return;
 const b=document.createElement('button');const sp=document.createElement('span');sp.textContent=lb;b.appendChild(ico(key,ic));b.appendChild(sp);
 b.onclick=()=>{if(cur)cur.classList.remove('on');cur=b;b.classList.add('on');goto(p)};dock.appendChild(b)});

/* ---------- כל המקומות: רשת אריחי תמונה (לחיצה = טיסה למקום) ---------- */
const ALLP=[['מבט על','har','הר הבית'],['הר הבית וחומותיו','p_walls','החומות'],['שערי ההר','p_hulda','שערי חולדה'],['הסטיו המלכותי','p_stoa','הסטיו'],['שער שושן','p_shushan','שער שושן'],
 ['ירושלים כולה','yerushalayim','ירושלים'],['עיר דוד','p_irdavid','עיר דוד'],['העיר העליונה','p_upper','ארמון הורדוס'],['אנטוניה','p_antonia','אנטוניה'],['קשת וילסון','p_wilson','הקשת'],
 ['החיל והסורג','p_chel','החיל'],['עזרת נשים','p_nashim','עזרת נשים'],['שער ניקנור','p_nikanor','שער ניקנור'],['עזרת ישראל','p_yisrael','עזרת ישראל'],['המזבח והכבשים','mizbeach','המזבח'],['בית המטבחיים','p_slaughter','בית המטבחיים'],['הכיור','kiyor','הכיור'],
 ['בתי כנסת','j_syn','בתי כנסת'],['אולמות לאכילת','j_eat','אולמות אכילה'],['מקוואות לפני','j_mikveh','מקוואות'],['שוק הבהמות','j_market','שוק הבהמות'],['מפעלי מנחות','j_minchah','מפעלי מנחות'],['בארות, בריכות','j_water','בארות ומים'],['לשכות העזרה – צפון','p_north','לשכות צפון'],['בית הטבילה','p_mikveh','בית הטבילה'],['המסיבה','p_tunnel','המסיבה'],['לשכות העזרה – דרום','p_south','לשכות דרום'],
 ['כהן וכהן גדול','kohanim','הכהנים'],['האולם','p_ulam','האולם'],['ההיכל מצד מערב','heichal','ההיכל'],['חתך – בתוך ההיכל','p_cutin','חתך ההיכל'],['חתך – תאי הלשכות','p_cutsouth','תאים בדרום'],['חתך – תאי המערב','p_cutwest','תאים במערב'],['בתוך ההיכל','inside','בתוך ההיכל'],['קודש הקדשים','kodesh','קודש הקדשים']];
const pw=document.createElement('div');pw.id='kplaces';pw.innerHTML='<div class="kph"><b>לאן נלך?</b><button id="kpx" aria-label="סגור">✕</button></div><div class="kpg"></div>';body.appendChild(pw);
const pg=pw.querySelector('.kpg');
ALLP.forEach(([pf,key,lb])=>{const p=P.find(x=>x[0]!='sec'&&x[0].indexOf(pf)==0);if(!p)return;
 const b=document.createElement('button'),s=document.createElement('span');s.textContent=lb;b.appendChild(ico(key,'📍'));b.appendChild(s);
 b.onclick=()=>{pw.classList.remove('on');goto(p)};pg.appendChild(b)});
/* ---------- אירועים לפי שעה: קפיצה אל המקום ואל השעה (שעון הדגם; זריחה ב-6:00) ---------- */
{const byName=pf=>P.find(x=>x[0]!='sec'&&x[0].indexOf(pf)==0),roofsOff={k:'',cut:'',v:0,roofs:false},
  spot=(name,desc,src,cam,tg,cut)=>[name,desc,src,cam,tg,null,cut];
 const EV=[   /* [שעה, שם, מקום (שם קיים או נקודת מבט), תיאור, מקור, זמן ממשיך לרוץ, סיור] */
  [3.85,'הפייס על תרומת הדשן',spot('','','',[-50,YA+36,-98],[-74,YA+3,-117],roofsOff),'הכהנים טבלו ומתכנסים בבית המוקד להפיס מי יתרום את הדשן.','משנה תמיד א:ב'],
  [3.6,'העלאת הכיור מן הבור','הכיור','בבוקר מרימים את הכיור מבור המים, מסובבים את זרוע המנוף ומניחים אותו על מושבו.','משנה תמיד א:ד, ג:ח',1],
  [4.4,'בדיקת העזרה באבוקות','המזבח והכבשים','שתי כתות כהנים בודקות את העזרה לאור אבוקות.','משנה תמיד א:ג'],
  [4.62,'תרומת הדשן','המזבח והכבשים','הזוכה מקדש ידיו ורגליו, עולה ותורם את הדשן; אחיו ממהרים לדשן את המזבח.','משנה תמיד א:ד–ב:ב',1,'tamid-shachar'],
  [4.95,'סידור המערכה והעצים','המזבח והכבשים','מעלים את האפר לתפוח ומסדרים את המערכה הגדולה ומערכת הקטורת; אחר כך שני גזרי עצים.','משנה תמיד ב:ב–ה',1],
  [5.2,'פתיחת שער ההיכל',spot('','','',[-28,YH+16,ZC+20],[-68,YH+8,ZC],null),'פותחים את שער ההיכל, ורק אז שוחטים את התמיד.','משנה תמיד ג:ז'],
  [5.75,'שחיטת תמיד של שחר','בית המטבחיים','שחיטה בצפון המזבח, קבלת הדם וזריקתו.','משנה תמיד ג–ד',0,'tamid-shachar'],
  [6.4,'הקטרת הקטורת והטבת הנרות','בתוך ההיכל','ההקטרה על מזבח הזהב שבהיכל.','משנה תמיד ה–ו',0,'ketoret'],
  [7.7,'הנסכים ושירת הלויים','המזבח והכבשים','ניסוך היין, הסגן מניף בסודרים והלויים אומרים שירה.','משנה תמיד ז:ג'],
  [14.6,'תמיד של בין הערביים','בית המטבחיים','התמיד נשחט בשמונה שעות ומחצה וקרב בתשע ומחצה.','משנה פסחים ה:א'],
  [18.35,'הורדת הכיור אל הבור','הכיור','לפנות ערב מרימים את הכיור, מסובבים את הזרוע ומשקעים אותו בבור, שלא ייפסלו מימיו בלינה.','משנה יומא ג:י',1],
  [23,'אברים ופדרים בלילה','המזבח והכבשים','האברים מתאכלים על האש כל הלילה, והעצים הולכים וכלים.','ויקרא ו:ב']];
 const hhmm=h=>{const a=Math.floor(h),m=Math.round((h-a)*60);return pad(a)+':'+pad(m)};
 const go=e=>{const[h,name,pl,desc,src,run]=e;pw.classList.remove('on');
  try{openMap(false)}catch(x){}try{if(typeof SV!='undefined'&&SV.isOpen)SV.show(false)}catch(x){}
  const d=$('dayType');if(d&&d.value!='chol'){d.value='chol';d.dispatchEvent(new Event('change'))}
  if(run){const r=$('dayRate');if(r){r.value='0.05';r.dispatchEvent(new Event('change'))}}
  setAuto(!!run);try{LIFE.setHour(h)}catch(x){}
  try{if(typeof ERETZ!='undefined'&&ERETZ.on)ERETZ.hide({restore:false})}catch(x){}
  const p=typeof pl=='string'?byName(pl):pl;if(p)goto([name,desc,src,p[3],p[4],p[5],p[6]]);else showCard(name,desc,src)};
 const ICO=['kohanim','kiyor','p_yisrael','mizbeach','mizbeach','heichal','p_slaughter','inside','p_nikanor','p_slaughter','kiyor','mizbeach'];   // סמל לכל אירוע, לפי סדר הרשימה
 EV.forEach((e,i)=>{e.ic=ICO[i]});
 const head=t=>{const d=document.createElement('div');d.className='kevh';d.textContent=t;return d};
 const g=document.createElement('div');g.className='kpg kevg';   /* אותם אריחים כמו ברשת המקומות */
 EV.slice().sort((x,y)=>x[0]-y[0]).forEach(e=>{const c=document.createElement('div');c.className='kevc';const b=document.createElement('button');b.type='button';
  const h=document.createElement('b');h.className='kevt';h.textContent=hhmm(e[0]);const s=document.createElement('span');s.textContent=e[1];b.appendChild(ico(e.ic,'🕰️'));b.appendChild(s);b.appendChild(h);b.onclick=()=>go(e);c.appendChild(b);
  if(e[6]){const q=document.createElement('button');q.type='button';q.className='kevs';q.textContent='▶ סיור';q.setAttribute('aria-label','סיור: '+e[1]);q.onclick=()=>{pw.classList.remove('on');try{openMap(false)}catch(x){}try{SV.show(true);SV.open(e[6])}catch(x){}};c.appendChild(q)}
  g.appendChild(c)});
 pw.insertBefore(head('אירועים לפי שעה'),pg);pw.insertBefore(g,pg);pw.insertBefore(head('מקומות'),pg)}
/* ---------- ערי ארץ ישראל: אותם אריחים; לחיצה טסה אל העיר, בתוך אותו עולם של ירושלים ---------- */
try{if(typeof ERETZ!='undefined'&&ERETZ.places){const KINDS={city:'p_irdavid',palm:'p_irdavid',harbor:'p_wilson',fortress:'p_antonia'},
  PIC={caesarea:'d_city_caesarea',hebron:'d_city_hebron',jaffa:'d_city_jaffa',jericho:'d_city_jericho',shechem:'d_city_shechem',petra:'d_city_petra'},
  km=p=>Math.round(Math.hypot((p.lon-35.2345)*94.6,(p.lat-31.7785)*111.2));
 const g=document.createElement('div');g.className='kpg kevg kcity';
 {const c=document.createElement('div');c.className='kevc';const b=document.createElement('button');b.type='button';const s=document.createElement('span');s.textContent='כל הארץ מלמעלה';b.appendChild(ico('yerushalayim','🗺️'));b.appendChild(s);
  b.onclick=()=>{pw.classList.remove('on');try{openMap(false)}catch(x){}try{if(typeof SV!='undefined'&&SV.isOpen)SV.show(false)}catch(x){}if(!(ERETZ.goAll&&ERETZ.goAll()))ERETZ.show()};c.appendChild(b);g.appendChild(c)}
 ERETZ.places.filter(p=>KINDS[p.kind]).slice().sort((a,b)=>km(a)-km(b)).forEach(p=>{const c=document.createElement('div');c.className='kevc';const b=document.createElement('button');b.type='button';
  const s=document.createElement('span');s.textContent=p.he+(p.conf=='estimated'?' (?)':'');const d=document.createElement('b');d.className='kevt';d.textContent=km(p)+' ק״מ';
  const ic=ico(PIC[p.id]?'':KINDS[p.kind],'🏙️');
  if(PIC[p.id]){const put=()=>{const u=typeof mapPic=='function'&&mapPic(PIC[p.id]);if(!u)return;const im=new Image();im.alt='';im.draggable=false;im.onload=()=>{ic.textContent='';ic.classList.add('pic');ic.appendChild(im)};im.src=u};
   if(typeof MAP_IMG!='undefined')put();else if(typeof onMapImgs=='function')onMapImgs(put)}
  b.appendChild(ic);b.appendChild(s);b.appendChild(d);
  b.onclick=()=>{pw.classList.remove('on');try{openMap(false)}catch(x){}try{if(typeof SV!='undefined'&&SV.isOpen)SV.show(false)}catch(x){}
   if(!(ERETZ.goPlace&&ERETZ.goPlace(p.id))){ERETZ.show({fly:false});ERETZ.load().then(()=>ERETZ.flyTo(p.id,{height:700,tilt:38,dur:2.6})).catch(()=>{})}   /* אותו עולם כמו ירושלים; תצוגת הארץ הנפרדת רק כשהרקע כבוי */
   showCard(p.he,(p.note?p.note+' · ':'')+km(p)+' ק״מ מהר הבית.'+(p.conf=='estimated'?' הזיהוי או המיקום משוער.':''),'מיקום האתר הארכאולוגי המקובל')};
  c.appendChild(b);g.appendChild(c)});
 const h=document.createElement('div');h.className='kevh';h.textContent='ערי ארץ ישראל';pw.appendChild(h);pw.appendChild(g);
 /* קיצורים בראש החלון אל שלושת החלקים */
 const tabs=document.createElement('div');tabs.className='kevtabs';
 [['אירועים',0],['מקומות',1],['ערי ארץ ישראל',2]].forEach(([t,i])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{const el=pw.querySelectorAll('.kevh')[i];if(el)el.scrollIntoView({behavior:'smooth',block:'start'})};tabs.appendChild(b)});
 pw.insertBefore(tabs,pw.querySelector('.kevh'))}}catch(e){console.warn('cities menu',e&&e.message)}
/* ---------- מפות לפי תקופה: נתוני שתי מפות הדו־ממד על המפה החיה (src/live_maps.js). אותם אריחי תמונה כמו בשאר החלון; האיורים – אלה של מפות הדו־ממד (mapPic, דרך blob:) ---------- */
try{if(typeof LIVEMAP!='undefined'){const st=document.createElement('style');
 st.textContent='#kplaces .klm{width:min(980px,100%);margin-bottom:18px;color:#fff}#kplaces .klm h4{margin:12px 0 8px;font-size:16px;color:#ffe9a8}#kplaces .klm .kpg{width:100%;margin:0}#kplaces .klm summary{cursor:pointer;margin:14px 0 10px;font-weight:700;font-size:16px;color:#ffe9a8}';
 document.head.appendChild(st);
 const box=document.createElement('div');box.className='klm';
 const leave=()=>{pw.classList.remove('on');try{openMap(false)}catch(x){}try{openKids(false)}catch(x){}try{if(typeof SV!='undefined'&&SV.isOpen)SV.show(false)}catch(x){}try{if($('card'))$('card').style.display='none'}catch(x){}};
 const grid=(par,title)=>{if(title){const h=document.createElement('h4');h.textContent=title;par.appendChild(h)}const g=document.createElement('div');g.className='kpg kevg';par.appendChild(g);return g};
 /* אריח: איור (key של mapPic), ואם אין – הסמל הכללי fallback */
 const tile=(g,pic,fallback,emo,text,sub,fn)=>{const c=document.createElement('div');c.className='kevc';const b=document.createElement('button');b.type='button';
  const ic=ico(pic?'':fallback,emo),s=document.createElement('span');s.textContent=text;
  if(pic){const put=()=>{const u=typeof mapPic=='function'&&mapPic(pic);if(!u)return;const im=new Image();im.alt='';im.draggable=false;im.onload=()=>{ic.textContent='';ic.classList.add('pic');ic.appendChild(im)};im.src=u};
   if(typeof MAP_IMG!='undefined')put();else if(typeof onMapImgs=='function')onMapImgs(put)}
  b.appendChild(ic);b.appendChild(s);if(sub){const d=document.createElement('b');d.className='kevt';d.textContent=sub;b.appendChild(d)}b.onclick=()=>{leave();fn()};c.appendChild(b);g.appendChild(c)};
 const LAYER_PIC=['d_tribes','d_borders','d_davidsolomon','d_israeljudah','d_persia','d_hasmonean','d_herod','d_roman'];
 [['emp','מפות המדינות – המעצמות לאורך הזמן',typeof MDECO!='undefined'?MDECO:[],'🏛️'],['land','מפות הארץ – ארץ ישראל',LAYER_PIC,'🗺️']].forEach(([kind,title,pics,emo])=>{const g=grid(box,title);
  LIVEMAP.periods(kind).forEach(p=>tile(g,pics[p.i],'yerushalayim',emo,p.he,p.yr,()=>LIVEMAP.open(kind,p.i,{fly:true})))});
 const det=document.createElement('details'),sm=document.createElement('summary');sm.textContent='ערים מן המפות (המיקומים משוערים)';det.appendChild(sm);box.appendChild(det);
 det.addEventListener('toggle',()=>{if(!det.open||det.dataset.done)return;det.dataset.done='1';try{const g=grid(det);LIVEMAP.allCities().forEach(c=>{const name=c.n.replace(/\s*\(.*$/,''),d=typeof RGCD!='undefined'&&(RGCD[c.n]||RGCD[name]);
   tile(g,d?'d_'+d:name=='ירושלים'?'d_city_jerusalem':'','p_irdavid','🏙️',name,'',()=>LIVEMAP.goCity(c))})}catch(e){console.warn('map cities',e&&e.message)}});   /* נבנה רק כשפותחים */
 const h=document.createElement('div');h.className='kevh';h.textContent='מפות לפי תקופה';pw.appendChild(h);pw.appendChild(box);
 const tabs=pw.querySelector('.kevtabs');if(tabs){const t=document.createElement('button');t.type='button';t.textContent='מפות לפי תקופה';t.onclick=()=>h.scrollIntoView({behavior:'smooth',block:'start'});tabs.appendChild(t)}}}catch(e){console.warn('period maps menu',e&&e.message)}
const closeP=()=>pw.classList.remove('on');$('kpx').onclick=closeP;pw.onclick=e=>{if(e.target===pw)closeP()};
{const b=document.createElement('button'),s=document.createElement('span');s.textContent='כל המקומות';const i=document.createElement('i');i.textContent='🧭';b.appendChild(i);b.appendChild(s);b.onclick=()=>pw.classList.add('on');dock.insertBefore(b,dock.firstChild)}
body.appendChild(dock);
/* ---------- באנר המקומות: מופיע רק בריחוף ליד הקצה התחתון (ובמגע: ידית; במקלדת: פוקוס) ---------- */
{const zone=document.createElement('div');zone.id='kdockz';const hb=document.createElement('button');hb.id='kdockh';hb.type='button';hb.setAttribute('aria-label','הצג מקומות (מקש P)');hb.setAttribute('aria-expanded','false');hb.textContent='▲ מקומות';zone.appendChild(hb);body.appendChild(zone);
 let hov=false,ht=null;
 const dk=on=>{dock.classList.toggle('show',on);body.classList.toggle('kdk',on);hb.setAttribute('aria-expanded',on?'true':'false')};
 const enter=e=>{if(e&&e.pointerType&&e.pointerType=='touch')return;hov=true;clearTimeout(ht);dk(true)};
 const leave=e=>{if(e&&e.pointerType&&e.pointerType=='touch')return;hov=false;clearTimeout(ht);ht=setTimeout(()=>{if(!hov&&!dock.contains(document.activeElement))dk(false)},450)};
 [zone,dock].forEach(el=>{el.addEventListener('pointerenter',enter);el.addEventListener('pointerleave',leave)});
 dock.addEventListener('focusin',()=>{clearTimeout(ht);dk(true)});dock.addEventListener('focusout',()=>{ht=setTimeout(()=>{if(!hov&&!dock.contains(document.activeElement))dk(false)},250)});
 hb.onclick=()=>{const on=!dock.classList.contains('show');dk(on);if(on){const f=dock.querySelector('button');if(f&&!matchMedia('(hover:none)').matches)try{f.focus({preventScroll:true})}catch(e){}}};
 dock.addEventListener('click',()=>{if(matchMedia('(hover:none)').matches){hov=false;dk(false)}});   /* מגע: אחרי בחירת מקום הבאנר נסגר */
 document.addEventListener('pointerdown',e=>{if(dock.classList.contains('show')&&e.pointerType=='touch'&&!dock.contains(e.target)&&!zone.contains(e.target))dk(false)},true);
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&dock.classList.contains('show')){hov=false;dk(false);try{document.activeElement.blur()}catch(x){}return}
  if(e.code=='KeyP'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){const t=e.target;if(t&&(t.tagName=='INPUT'||t.tagName=='TEXTAREA'||t.tagName=='SELECT'||t.isContentEditable))return;if(getComputedStyle(zone).display=='none')return;hov=false;dk(!dock.classList.contains('show'))}},true)}   /* מקלדת: P מציג/מסתיר (Tab/Enter תפוסים ב-remote.js) */

/* ---------- כרטיס מידע קצר + "עוד" ---------- */
const card=$('card'),more=document.createElement('button');more.id='kmore';more.textContent='📖 עוד';card.appendChild(more);
const short=d=>{d=(d||'').replace(/\s+/g,' ').trim();let s=d.split(/(?<=[.!?])\s/)[0]||d;if(s.length>105){const c=s.slice(0,105),i=Math.max(c.lastIndexOf(', '),c.lastIndexOf(' – '),c.lastIndexOf(': '));s=(i>40?c.slice(0,i):c.replace(/\s\S*$/,''))+'…'}return s};
/* כרטיס המידע על המקום מופיע רק בזמן סיור (24.11.2026): בטיול חופשי/מלמעלה/ברגל הוא לא מוצג. סיור = נגן הסיורים פתוח עם סשן פעיל, או window.TOUR_ACTIVE===true (סיורי מצלמה אחרים מדליקים את הדגל) */
const tourOn=()=>{try{return !!(SV&&SV.isOpen&&SV.S)||window.TOUR_ACTIVE===true}catch(e){return false}};window.tourOn=tourOn;
const _showCard=window.showCard;
window.showCard=function(t,d,s){const to=tourOn();body.classList.toggle('ktour',to);if(!to){card.style.display='none';return}_showCard(t,d,s);if(adult)return;card.dataset.full=d;card.dataset.src=$('cS').textContent;$('cD').textContent=short(d);$('cS').style.display='none';card.classList.remove('open');more.style.display=(short(d)===d.trim()?'none':'inline-block');more.textContent='📖 עוד'};
more.onclick=()=>{const o=card.classList.toggle('open');$('cD').textContent=o?card.dataset.full:short(card.dataset.full);$('cS').style.display=o?'block':'none';more.textContent=o?'🔼 פחות':'📖 עוד'};

/* ---------- כתוביות הסיור: תגית פעולה + משפט אחד + "עוד" ---------- */
const capT=$('svCapT'),capN=$('svCapN');let capBusy=false,lastKey=null;
if(capT){
 const cap=$('svCap'),mb=document.createElement('button');mb.id='kcapmore';mb.textContent='📖 עוד';cap.appendChild(mb);
 const render=()=>{
  const S=SV&&SV.S;if(!S||adult)return;const full=capT.dataset.full||'',tag=(TAG[S.sc.id]||[])[S.idx]||'';
  const open=cap.classList.contains('kopen');
  capBusy=true;capT.innerHTML='';
  const sp=tag.indexOf(' '),ic=sp>0?tag.slice(0,sp):'',lb=sp>0?tag.slice(sp+1):tag,key=S.sc.id+'-'+S.idx;
  if(ic){const bd=document.createElement('div');bd.className='kbadge'+(lastKey!==key?' kpop':'');bd.textContent=ic;capT.appendChild(bd)}
  const bx=document.createElement('div');bx.className='kbody';
  if(lb){const h=document.createElement('div');h.className='ktag';h.textContent=lb;bx.appendChild(h)}
  const p=document.createElement('div');p.className='ktx';p.textContent=open?full:short(full);bx.appendChild(p);capT.appendChild(bx);lastKey=key;
  capBusy=false;
  mb.style.display=(short(full)===full.trim())?'none':'inline-block';mb.textContent=open?'🔼 פחות':'📖 עוד';
  const n=$('svCapN');if(n&&S)n.textContent=(S.idx+1)+' / '+S.sc.steps.length;
  const cs=$('svCapS');if(cs)cs.style.display=open?'block':'none'};
 const obsT=new MutationObserver(()=>{if(capBusy||adult)return;if(capT.querySelector('.ktag,.ktx')){obsT.takeRecords();return}capT.dataset.full=capT.textContent;cap.classList.remove('kopen');render();obsT.takeRecords()});obsT.observe(capT,{childList:true,characterData:true,subtree:true});
 mb.onclick=()=>{cap.classList.toggle('kopen');render()};
 new MutationObserver(()=>{if(!adult&&capN&&!capBusy){const S=SV&&SV.S;if(S&&/^שלב/.test(capN.textContent))capN.textContent=(S.idx+1)+' / '+S.sc.steps.length}}).observe(capN,{childList:true,characterData:true,subtree:true});
}

/* ---------- מצב ילדים / מבוגרים ---------- */
function setAdult(on){adult=on;LS.set('bh_adult',on?'1':'0');body.classList.toggle('kid',!on);
 const lm=$('lblMode');if(lm){lm.value=on?'smart':'main';lm.dispatchEvent(new Event('change'))}
 const b=$('kAdult');if(b)b.querySelector('span').textContent=on?'לילדים':'למבוגרים';
 const nh=$('ncHint');if(nh)nh.textContent='💬 לחצו על כהן ושאלו אותו';
 if(!on&&card.style.display=='block'){const d=card.dataset.full||$('cD').textContent;if(d)window.showCard($('cT').textContent,d,(card.dataset.src||$('cS').textContent||'').replace(/^מקור: /,''))}}
setAdult(adult);
let wasTour=false;if(!tourOn())card.style.display='none';

/* ---------- חזרה לדף הבית: סיור/מפות/שבטים שנפתחו מדף הבית – בסגירה חוזרים אליו (ולא לדגם התלת־ממדי) ---------- */
let fromHome=null,ovWas=false;
{const L=$('landing');if(L)L.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.go;fromHome=k=='tours'?k:null},true))}
const ovOpen=()=>{const v=id=>{const e=$(id);return e&&getComputedStyle(e).display!=='none'};return v('mapov')||v('kidov')||v('svc')};
setInterval(()=>{const o=ovOpen();if(ovWas&&!o&&fromHome){const k=fromHome;fromHome=null;const L=$('landing');if(L&&L.style.display=='none'||(L&&L.classList.contains('out')))$('bHome').click()}if(o)ovWas=true;else ovWas=false},250);
/* ---------- מה מוצג מתי ---------- */
const busy=()=>{const v=id=>{const e=$(id);return e&&getComputedStyle(e).display!=='none'};const L=$('landing');return (L&&L.style.display!=='none'&&!L.classList.contains('out'))||v('mapov')||v('kidov')||v('about')};
setInterval(()=>{const hide=busy(),sv=$('svc')&&getComputedStyle($('svc')).display!=='none',walk=inWalk();
 body.classList.toggle('kbusy',hide);body.classList.toggle('ksv',!!sv);body.classList.toggle('kwalk',walk);
 const w=$('kWalk'),u=$('kModel');if(w){w.classList.toggle('on',walk);w.setAttribute('aria-pressed',walk?'true':'false')}if(u){u.classList.toggle('on',!walk);u.setAttribute('aria-pressed',walk?'false':'true')}
 {const t=tourOn();body.classList.toggle('ktour',t);if(t!==wasTour){wasTour=t;if(!t)card.style.display='none'}}
 const m=$('kMus'),bm=$('bMus');if(m&&bm){m.classList.toggle('off',/כבוי|הפעל/.test(bm.textContent)&&!/פועלת/.test(bm.textContent))}},300);
})();
