/* טוען את קובצי סיורי החנוכה בלי הדגם: רק HAN.tour / HAN.scene נאספים (הקבצים אינם ניגשים ל-T או ל-DOM בזמן הטעינה). */
const fs=require('fs'),p=require('path'),vm=require('vm');const root=p.join(__dirname,'..');
function files(only){return fs.readdirSync(p.join(root,'src/svc')).filter(f=>/^chanukah.*[.]js$/.test(f)&&(!only||f.includes(only))).sort()}
function loadTours(only){
 const tours=[],scenes={},ctx=vm.createContext({});
 ctx.__reg={tour:d=>tours.push(Object.assign({file:ctx.__file},d)),scene:(k,build,opt)=>{if(scenes[k])throw new Error('מפתח סצנה כפול: '+k+' ('+ctx.__file+')');scenes[k]={build,opt:opt||{},file:ctx.__file}}};
 vm.runInContext(fs.readFileSync(p.join(root,'src/han_data.js'),'utf8')+';const HAN=__reg;',ctx);
 if(fs.existsSync(p.join(root,'src/han_jer.js')))vm.runInContext(fs.readFileSync(p.join(root,'src/han_jer.js'),'utf8'),ctx,{filename:'han_jer.js'});   // אטלס ירושלים: תסריטים רשאים להשתמש ב-JER.shots / JER.anchors כבר בזמן הטעינה
 for(const f of files(only)){ctx.__file=f;vm.runInContext(fs.readFileSync(p.join(root,'src/svc',f),'utf8'),ctx,{filename:f})}
 return{tours,scenes}}
module.exports={loadTours,files};
