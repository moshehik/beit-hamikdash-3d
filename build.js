// node build.js  -> ../beit-hamikdash-3d.html + עותק ב-C:/Users/moshe/Downloads (כל בנייה רגילה)
// OUT=<path> node build.js  -> כותב לנתיב אחר בלבד (לעבודה מקבילה, בלי לדרוס את הקובץ המשותף ובלי העתקה להורדות)
const fs=require('fs'),p=require('path');const d=__dirname;
const r=f=>fs.readFileSync(p.join(d,f),'utf8');
const pre=['nikud_map','geodata','regions','merge','han_data','app','lishkhot','outer','jerusalem','jerusalem2','sukkot_arava','map_images','world_img','map','kids','npcs','instruments','figures_tex','figures','people','real_people','crowd','life','personas','npc_chat','narr','story','story_olat_haof','story_rosh_hashana','landing_icons','landing_svg','ui_icons','ui_icons2','emoji_icons','audio','world3d','rh_world','eretz','eretz_data','world_terrain','world3d_data','live_maps','han_figs_data','han_figs','han_jer','han_kit','han','services'].filter(n=>fs.existsSync(p.join(d,'src',n+'.js'))).map(n=>r('src/'+n+'.js'));   // narr.js = הקראות Gemini (נוצר ע"י tools/narration.cjs; לא חובה)
const svcDir=p.join(d,'src','svc'),svc=fs.existsSync(svcDir)?fs.readdirSync(svcDir).filter(f=>/[.]js$/.test(f)).sort().map(f=>fs.readFileSync(p.join(svcDir,f),'utf8')):[];   // src/svc/*.js = תסריטי סדרי העבודה (לפי סדר א״ב)
const REALJS=process.env.REAL&&fs.existsSync(p.join(d,'assets','people','people.json'))?['window.REAL_PEOPLE='+fs.readFileSync(p.join(d,'assets','people','people.json'),'utf8')+';']:[];   // REAL=1: אטלסי אנשים אמיתיים מוטמעים בקובץ (בחבילה העצלה של האתר החי הם נטענים בנפרד – ראו site/publish.mjs)
const app=REALJS.concat(pre,svc,[r('src/ui.js'),r('src/kidui.js'),r('src/remote.js')].concat(fs.existsSync(p.join(d,'src','nikud_dom.js'))?[r('src/nikud_dom.js')]:[])).join(String.fromCharCode(10));
// חותמת גרסה: <meta name="bh-version" content="קומיט|תאריך הקומיט|יש שינויים לא שמורים"> + כיתוב קטן במסך הפתיחה. כך רואים בטלפון ובמחשב איזו גרסה פתוחה (site/sync-check.mjs קורא אותה).
const VER=(()=>{try{const g=a=>require('child_process').execFileSync('git',['-C',d].concat(a),{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 const [h,t]=g(['log','-1','--format=%h|%cd','--date=format:%d.%m.%Y %H:%M']).split('|');return{h,t,dirty:!!g(['status','--porcelain','--','src','lib','assets','audio','site','build.js'])}}catch(e){return{h:'?',t:'',dirty:true}}})();
const TPL=r('src/template.html')
 .replace('</title>',()=>'</title><meta name="bh-version" content="'+VER.h+'|'+VER.t+'|'+(VER.dirty?1:0)+'">')
 .replace('<div id="landing">',()=>'<div id="landing"><div id="bhVer" style="position:absolute;left:10px;bottom:6px;z-index:5;font:11px Arial,sans-serif;color:#f6e6bd;opacity:.7;direction:rtl;pointer-events:none">גרסה '+VER.t+' · '+VER.h+(VER.dirty?' · כולל שינויים לא שמורים':'')+'</div>');
if(!TPL.includes('name="bh-version"')||!TPL.includes('id="bhVer"')){console.log('version stamp: template markers not found');process.exit(1)}
// קובץ יחיד שנפתח מהדיסק: גם ההקראות החיצוניות ("a/<שם>.mp3" ← audio/ext) מוטמעות בו כ-base64 (הנגן הופך אותן ל-Blob). בפרסום (CHUNKS_OUT) הן נשארות קבצים נפרדים.
let extIn=0;const extMissing=[];
const embedExt=s=>s.replace(/(["'])a\/([\w.-]+\.mp3)\1/g,(m,q,f)=>{const src=p.join(d,'audio','ext',f);if(!fs.existsSync(src)){extMissing.push(f);return m}extIn++;return q+'data:audio/mpeg;base64,'+fs.readFileSync(src).toString('base64')+q});
const html=TPL.replace('{{THREE}}',()=>r('lib/three.min.js')).replace('{{ORBIT}}',()=>r('lib/orbit.js')).replace('{{APP}}',()=>process.env.CHUNKS_OUT?app:embedExt(app));
if(!process.env.CHUNKS_OUT){console.log('embedded external clips:',extIn);if(extMissing.length)console.log('MISSING external clips (not embedded):',extMissing.length,extMissing.slice(0,5).join(', '))}
// CHUNKS_OUT=<file.json> node build.js -> (לפרסום באתר החי) מפצל לקבצי JS נפרדים שנשמרים במטמון הדפדפן: vendor / img / data / app, ו-html בלי סקריפטים (<!--@CHUNKS@-->)
if(process.env.CHUNKS_OUT){
 const STAGE=process.env.STAGE==null?3:+process.env.STAGE;   // שלבי בדיקה מול הסינון (20.11.2026)
 const names=['nikud_map','geodata','regions','merge','han_data','app','lishkhot','outer','jerusalem','jerusalem2','sukkot_arava','map_images','world_img','map','kids','npcs','instruments','figures_tex','figures','people','real_people','crowd','life','personas','npc_chat','narr','story','story_olat_haof','story_rosh_hashana','landing_icons','landing_svg','ui_icons','ui_icons2','emoji_icons','audio','world3d','rh_world','eretz','world_terrain','live_maps','han_figs_data','han_figs','han_jer','han_kit','han','services'].filter(n=>fs.existsSync(p.join(d,'src',n+'.js'))&&!(STAGE<2&&['world3d','rh_world','world_img','eretz','world_terrain','live_maps'].includes(n)));
 const IMG=['landing_icons','ui_icons'],LAZY=['map_images','world_img'],DATA=['nikud_map','geodata','regions','narr','landing_svg','han_data','han_figs_data'];   // מודולים של נתונים טהורים (נבדקו: רצים לבד) – מועברים לפני הקוד
 const NLN=String.fromCharCode(10),J=a=>a.map(n=>r('src/'+n+'.js')).join(NLN);
 const code=names.filter(n=>!IMG.includes(n)&&!DATA.includes(n)&&!LAZY.includes(n)&&n!='ui_icons2');
 const mi=names.includes('map_images')?r('src/map_images.js').split(String.fromCharCode(10)):[],miMeta=mi.filter(l=>l.startsWith('const MAP_IMG_META')),miImg=mi.filter(l=>!l.startsWith('const MAP_IMG_META'));   // תמונות המפה (925KB) נטענות ברקע אחרי העלייה; המטא-דאטה הקטן נשאר ב-data
 const tail=[r('src/ui.js'),r('src/kidui.js')].concat(STAGE<1?[]:[STAGE>=3?r('src/remote.js'):r('src/remote.js').replace(/\/\/VOICE-BEGIN[\s\S]*?\/\/VOICE-END/g,'')]).concat(fs.existsSync(p.join(d,'src','nikud_dom.js'))?[r('src/nikud_dom.js')]:[]);
 const chunks=[{name:'vendor',code:r('lib/three.min.js')+NLN+r('lib/orbit.js')},{name:'img',code:J(IMG.filter(n=>names.includes(n)))},{name:'data',code:J(DATA.filter(n=>names.includes(n)))+NLN+miMeta.join(NLN)},{name:'app',code:J(code)+NLN+svc.join(NLN)+NLN+tail.join(NLN)},{name:'icons2',lazy:true,code:names.includes('ui_icons2')?r('src/ui_icons2.js')+NLN+';window.__icon2Ready&&window.__icon2Ready();':''},{name:'mapimg',lazy:true,code:miImg.join(NLN)+NLN+(names.includes('world_img')?r('src/world_img.js'):'')+NLN+';window.__mapImgsLoaded&&window.__mapImgsLoaded();'}].concat(STAGE>=2&&fs.existsSync(p.join(d,'src','eretz_data.js'))?[{name:'eretz',lazy:true,ext:true,code:r('src/eretz_data.js')}]:[]).concat(STAGE>=2&&fs.existsSync(p.join(d,'src','world3d_data.js'))?[{name:'world3d',lazy:true,ext:true,code:r('src/world3d_data.js')}]:[]);
 let shell=TPL;
 const A='<script>{{THREE}}</script>',B='<script>{{ORBIT}}</script>',C='<script>{{APP}}</script>';
 if(!shell.includes(A)||!shell.includes(B)||!shell.includes(C)){console.log('template placeholders not found');process.exit(1)}
 shell=shell.replace(A,'<!--@CHUNKS@-->').replace(B,'').replace(C,'');
 for(const c of chunks){try{new Function(c.code)}catch(e){console.log('SYNTAX ERROR in chunk',c.name,e.message);process.exit(1)}}
 fs.writeFileSync(process.env.CHUNKS_OUT,JSON.stringify({shell,chunks}));console.log('chunks ok',chunks.map(c=>c.name+' '+(c.code.length/1024|0)+'KB').join(', '));process.exit(0)
}
const out=process.env.OUT||p.join(d,'..','beit-hamikdash-3d.html');
fs.writeFileSync(out,html);
if(!process.env.OUT){try{fs.copyFileSync(out,'C:/Users/moshe/Downloads/beit-hamikdash-3d.html');console.log('copied to Downloads')}catch(e){console.log('copy failed',e.message)}}
const i=html.lastIndexOf('<script>');try{new Function(html.slice(i+8,html.lastIndexOf('</script>')));console.log('ok',(html.length/1024|0)+'KB','syntax ok')}catch(e){console.log('SYNTAX ERROR',e.message);process.exitCode=1}
