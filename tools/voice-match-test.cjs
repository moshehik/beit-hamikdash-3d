/* בדיקת התאמת פקודות קול – בלי דפדפן. הרצה: node tools/voice-match-test.cjs
   מוציא את הבלוק MATCH-BEGIN..MATCH-END מ-src/remote.js ומריץ עליו דוגמאות "מה שהמזהה שמע" -> הפקודה הצפויה.
   להוסיף דוגמה: שורה חדשה ב-SAMPLES (null = לא פקודה). לדוגמאות של כמה פקודות במשפט: MULTI. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','src','remote.js'),'utf8');
const a=src.indexOf('//MATCH-BEGIN'),b=src.indexOf('//MATCH-END');
if(a<0||b<0){console.error('MATCH block not found');process.exit(2)}
const M=new Function(src.slice(a,b)+';return{VOCAB,VIDX,vMatch,vScore,vNorm,vVariants}')();
const first=t=>{const h=M.vMatch(t).hits;return h.length?h[0].name:null};
const all=t=>M.vMatch(t).hits.map(h=>h.name).join(',');
const SAMPLES=[
 /* קדימה */
 ['קדימה','forward'],['קדימה!','forward'],['קדימה לך','forward'],['תתקדם','forward'],['תתקדם קצת','forward'],['להתקדם','forward'],['ישר','forward'],['לך ישר','forward'],['הלאה','forward'],['קדימא','forward'],['קדמה','forward'],['קדי','null'],['תלך','forward'],['סע','forward'],['תלך קדימה','forward'],['וקדימה','forward'],['בקדימה','forward'],
 /* אחורה */
 ['אחורה','back'],['אחורה לך','back'],['אחורנית','back'],['תחזור','back'],['תחזור אחורה','back'],['לאחור','back'],['אחור','back'],['אחורא','back'],['תלך אחורה','back'],['חזור','back'],
 /* ימינה */
 ['ימינה','right'],['ימין','right'],['ימנה','right'],['ימיני','right'],['ימינה לך','right'],['פנה ימינה','right'],['סובב ימינה','right'],['תסתובב ימינה','right'],['תפנה ימינה','right'],['מימין','right'],['לימין','right'],['ימים','right'],['מינה','right'],
 /* שמאלה */
 ['שמאלה','left'],['שמאל','left'],['משמאל','left'],['שמאלי','left'],['פנה שמאלה','left'],['סובב שמאלה','left'],['שמלה','left'],['סמאלה','left'],['שמאלה שמאלה','left'],['תפנה שמאלה','left'],
 /* עצור */
 ['עצור','stop'],['עצור שם','stop'],['תעצור','stop'],['סטופ','stop'],['stop','stop'],['Stop!','stop'],['די','stop'],['די כבר','stop'],['עוצר','stop'],['אצור','stop'],['עצרו','stop'],['עצירה','stop'],['מספיק','stop'],['עצור!','stop'],['תעצור עכשיו','stop'],
 /* מעלה / מטה */
 ['למעלה','up'],['מעלה','up'],['תסתכל למעלה','up'],['למעלא','up'],['למטה','down'],['מטה','down'],['תסתכל למטה','down'],['למתה','down'],['תרד','down'],
 /* מהירות */
 ['מהר','fast'],['מהר יותר','fast'],['יותר מהר','fast'],['תרוץ','fast'],['מחר','fast'],['לאט','slow'],['לאט יותר','slow'],['לעט','slow'],['לאט לאט','slow'],['רגיל','slow'],['הליכה רגילה','slow'],
 /* סיור */
 ['הבא','next'],['השלב הבא','next'],['הבאה','next'],['הקודם','prev'],['השלב הקודם','prev'],['קודם','prev'],['הקדום','prev'],['השהה','pause'],['תשהה','pause'],['הפסק','pause'],['המשך','play'],['תמשיך','play'],['נגן','play'],['התחל','play'],
 /* טיול / מבט על */
 ['טיול','walkOn'],['טיול ברגל','walkOn'],['הליכה','walkOn'],['לטייל','walkOn'],['מבט על','walkOff'],['מבט־על','walkOff'],['מבטעל','walkOff'],['מבטל','walkOff'],['מבט עליון','walkOff'],['יציאה','walkOff'],['צא','walkOff'],
 /* סיבוב */
 ['הסתובב','around'],['תסתובב','around'],['סובב','around'],['חצי סיבוב','around'],['סיבוב פרסה','around'],['פנית פרסה','around'],
 /* ניקוד */
 ['קָדִימָה','forward'],['עֲצוֹר','stop'],['יָמִינָה','right'],
 /* לא פקודה */
 ['שלום','null'],['מה שלומך','null'],['זה נראה יפה מאוד','null'],['אני רוצה לראות את המזבח','null'],['בית המקדש','null'],['תודה רבה','null'],['מה זה','null'],['',"null"],['   ','null'],['כן','null'],['לא','null'],['אבא','null'],['שמלה אדומה','left'],['הכל טוב','null'],['אחרי זה','null'],['ואחר כך','null'],['עכשיו','null'],['מה קורה','null'],['איפה אנחנו','null'],['זה המזבח','null'],['הכהן הגדול','null'],['כמה זמן','null'],['יש אנשים','null'],['הכל בסדר','null'],['לך הביתה','null'],['מחשב','null'],['אור','null'],['ראש','null'],['שער','null'],['חצר','null'],['עזרה','null'],['עוד אחד','null'],['הרבה','null'],['נהדר','null'],['מזבח','null'],['הר הבית','null']
].map(([t,e])=>[t,e=='null'?null:e]);
/* כמה פקודות במשפט אחד: [טקסט, "a,b,c"] */
const MULTI=[
 ['ימינה ימינה','right,right'],['קדימה עצור','forward,stop'],['קדימה ימינה','forward,right'],['תלך ישר','forward'],['תחזור אחורה','back'],['תסתובב שמאלה','left'],
 ['עצור ואחר כך שמאלה','stop,left'],['שמאלה קדימה','left,forward'],['הסתובב','around']
];
let bad=0,n=0;
for(const [t,e] of SAMPLES){n++;const g=first(t);if(g!==e){bad++;console.log('FAIL  "'+t+'" -> '+g+' (expected '+e+')')}}
for(const [t,e] of MULTI){n++;const g=all(t);if(g!==e){bad++;console.log('FAIL  multi "'+t+'" -> '+g+' (expected '+e+')')}}
/* מילות אוצר המילים עצמן (כולל כל ההטיות עם קידומות) לא יתנגשו בין פקודות שונות */
let conflicts=0;const ok=new Set(['next,forward','forward,next']);
for(const E of M.VIDX)for(const F of M.VIDX){if(E.name==F.name)continue;
 for(const v of M.vVariants(E.w)){const d=M.vScore(v,F,1);
  if(d<9){
   /* משפט דו-מילי יכול להכיל מילה שהיא פקודה אחרת (למשל "תחזור אחורה") – מקובל רק אם הפקודה האחרונה/הכוללת נבחרת ע"י vMatch */
   const g=first(E.w);if(g!==E.name){conflicts++;n++;bad++;console.log('CONFLICT vocab "'+E.w+'" ('+E.name+') heard as '+g+' via "'+v+'" ~ "'+F.w+'" ('+F.name+') d='+d)}break}}}
n++;if(conflicts)console.log(conflicts+' vocab conflicts');
console.log((n-bad)+'/'+n+' passed');process.exit(bad?1:0);
