/* מחולל מקורות ההקראה לסיורי חנוכה: src/svc/chanukah-*.js → tools/narr-sources/<id>.json (המפתח = <id>-<אינדקס שלב>).
   ext:true – הקליפים נשמרים כקבצים נפרדים (כמו ביום הכיפורים), כדי ש-narr.js לא יגדל.
   hold:true – tools/narration.cjs מדלג. להסיר רק אחרי שמשה אישר את הטקסטים (ומומלץ שרב יעבור עליהם): node tools/gen-han.cjs --approved */
const fs=require('fs'),p=require('path');const d=p.join(__dirname,'..');
const {loadTours}=require('./han-load.cjs');
const hold=!process.argv.includes('--approved');
fs.mkdirSync(p.join(d,'tools/narr-sources'),{recursive:true});
for(const t of loadTours().tours){
 const out={id:t.id,ext:true,hold,steps:t.steps.map((s,i)=>({idx:i,station:s.n,text:s.text}))};
 fs.writeFileSync(p.join(d,'tools/narr-sources/'+t.id+'.json'),JSON.stringify(out,null,1));
 console.log('נוצר tools/narr-sources/'+t.id+'.json –',out.steps.length,'הקראות',hold?'(מוחזק עד אישור)':'(מאושר להפקה)')}
