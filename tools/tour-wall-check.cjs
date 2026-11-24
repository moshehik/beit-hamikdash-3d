/* tools/tour-wall-check.cjs – בדיקה אוטומטית של מצלמת הסיורים מול קירות (תיבות ההתנגשות COL, אלה שבטיול ברגל חוסמות בהן).
   מריץ כל סיור (src/svc/*.js) בדפדפן headless בלי שרטוט (קפיצה מהירה, dt=1/12), ובכל פריים בודק מיקום מצלמה + הקו מצלמה->מטרה:
     inside  = המצלמה בתוך קיר/בסיס מוצק;   blocked = הקו מהמטרה (הכהן) אל המצלמה חוצה קיר (רואים קיר ולא את הכהן).
   הפרה = לפחות שנייה רצופה (--minrun=N) של: מצלמה שקועה בקיר (עומק>0.4), קיר שחוצה את הקו אל המטרה (ולא ליד המטרה עצמה), או מצלמה מתחת לרצפה; גם גגות/תקרות גלויים (ROOFS) חוסמים. צילומי מסלול רחוקים (>300 יחידות, זום־אאוט קולנועי) לא נבדקים.
   שני מצבי מצלמה:  follow = סיור רציף (ברירת מחדל, מצלמה עוקבת אחרי הכהן);  script = "מצלמת התסריט" (cam של כל שלב, כולל מעבר ביניהם).
   שימוש:
     node tools/tour-wall-check.cjs                       (בונה בעצמו ל-%TEMP% ואז בודק את כל הסיורים, שני המצבים)
     node tools/tour-wall-check.cjs --html C:/wt/out-tours/t.html   (בדיקה על בנייה קיימת; מהיר יותר)
     node tools/tour-wall-check.cjs --only=ketoret,menorah --mode=follow --verbose --json out.json
   יציאה: קוד 1 אם נמצאו הפרות. דרישות: Chrome מותקן + puppeteer-core (נתיב ב-PUP או ברירות המחדל למטה). */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const arg=n=>{const A=process.argv,i=A.findIndex(x=>x==='--'+n||x.startsWith('--'+n+'='));if(i<0)return null;const a=A[i];if(a.includes('='))return a.split('=').slice(1).join('=');return A[i+1]&&!A[i+1].startsWith('--')?A[i+1]:true};
const ROOT=path.join(__dirname,'..');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PUPS=[process.env.PUP,'puppeteer-core','C:/wt/wt-a5-pricelist/node_modules/puppeteer-core','C:/Users/moshe/Music/מדפיס בוט/print-center/node_modules/puppeteer-core'].filter(Boolean);
function loadPup(){for(const p of PUPS){try{return require(p)}catch(e){}}throw new Error('puppeteer-core not found; set PUP=<path>')}
const only=(arg('only')||'').split(',').filter(Boolean),modes=arg('mode')?[arg('mode')]:['follow','script'],verbose=!!arg('verbose'),skipHidden=arg('include-hidden')?false:true;
const MIN_RUN=+(arg('minrun')||1.0);   // שניות רצופות של הפרה כדי לספור שלב כ"מפר"
let html=arg('html');
if(!html){html=path.join(require('os').tmpdir(),'tour-wall-check.html');const r=cp.spawnSync('node',['build.js'],{cwd:ROOT,env:Object.assign({},process.env,{OUT:html}),encoding:'utf8'});if(!/syntax ok/.test(r.stdout||'')){console.log('build failed',r.stdout,r.stderr);process.exit(2)}}

/* ---- רץ בתוך הדף ---- */
const PAGE=function(id,mode,SKIP){
 const D=1/12,CAP=7200;
 SV.show(true);try{AUD.setNarr(false);AUD.setMusic(false)}catch(e){}
 SV.open(id);
 if(mode==='script'){const r=document.querySelector('input[name=svcm][value=script]');r.checked=true;r.dispatchEvent(new Event('change'));SV.goTo(0)}
 const vd=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
 const cols=COL.slice();ROOFS.forEach(m=>{const g=m.geometry&&m.geometry.type;if(g!=='BoxGeometry'&&g!=='SphereGeometry')return;m.updateWorldMatrix(true,false);const bx=new T.Box3().setFromObject(m);if(isFinite(bx.min.x))cols.push([bx.min.x,bx.max.x,bx.min.z,bx.max.z,bx.min.y,bx.max.y,m,1])});   // + גגות/תקרות גלויים (תיבות חוסמות קו מבט)
 const n0=SV.S.sc.steps.length,out=[];for(let i=0;i<n0;i++)out.push({i,n:0,inside:0,blocked:0,run:0,maxRun:0,ex:null,roof:0});
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function test(cx,cy,cz,tx,ty,tz,floorRef){
  let ins=null,blk=null,bd=1e9;const dx=cx-tx,dy=cy-ty,dz=cz-tz,L=Math.hypot(dx,dy,dz);
  const o=[tx,ty,tz],d=[dx,dy,dz];
  for(let k=0;k<cols.length;k++){const c=cols[k],rf=c[7];if(c[6]&&!(rf?vd(c[6]):c[6].visible))continue;
   if(!rf&&cx>c[0]+.4&&cx<c[1]-.4&&cz>c[2]+.4&&cz<c[3]-.4&&cy>c[4]+.1&&cy<c[5]-.1){if(!ins||c[5]-c[4]>ins[5]-ins[4])ins=c}
   if(L<1)continue;
   if(tx>c[0]&&tx<c[1]&&tz>c[2]&&tz<c[3]&&ty>c[4]&&ty<c[5])continue;   // המטרה עצמה בתוך הקופסה (למשל כהן על המזבח)
   const lo=[c[0],c[4],c[2]],hi=[c[1],c[5],c[3]];let a=0,b=1,ok=true;
   for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-6){if(o[i]<lo[i]||o[i]>hi[i]){ok=false;break}}else{let u=(lo[i]-o[i])/d[i],v=(hi[i]-o[i])/d[i];if(u>v){const q=u;u=v;v=q}if(u>a)a=u;if(v<b)b=v;if(a>b){ok=false;break}}}
   if(ok&&b<1&&a*L<bd&&(a*L>1.5||(b-a)*L>2.5)&&L<300){bd=a*L;blk=c}}
  let under=false;try{const f=floorY(cx,cz,floorRef);under=cy<f+.4}catch(e){}
  return{ins,blk,bd,under}}
 let TT=0;
 const sample=()=>{const S=SV.S;if(!S)return;const st=out[S.idx];if(!st)return;
  const p=camera.position,t=controls.target,A=S.actors[S.follow],floorRef=A?A.y+.5:undefined;
  const r=test(p.x,p.y,p.z,t.x,t.y,t.z,floorRef);st.n++;
  const bad=!!(r.ins||r.blk||r.under);if(r.ins)st.inside++;if(r.blk)st.blocked++;if(r.under)st.under=(st.under||0)+1;
  if(bad){st.run+=D;if(st.run>st.maxRun){st.maxRun=st.run;st.ex={t:+TT.toFixed(1),cam:[p.x,p.y,p.z].map(v=>+v.toFixed(1)),tgt:[t.x,t.y,t.z].map(v=>+v.toFixed(1)),kind:r.ins?'inside':r.blk?(r.blk[7]?'roof':'blocked'):'underfloor',box:(r.ins||r.blk||[]).slice(0,6).map(v=>+(+v).toFixed(1)),d:+r.bd.toFixed(1)}}}
  else st.run=0};
 while(TT<CAP){const S=SV.S;if(!S||S.err||S.phase==='end')break;SV.update(D);controls.update();TT+=D;sample()}
 const S=SV.S,res={id,mode,T:+TT.toFixed(0),err:S&&S.err?String(S.err.message||S.err):null,steps:out};SV.show(false);return res};

(async()=>{
 const puppeteer=loadPup(),PAR=Math.max(1,+(arg('par')||3));
 const b=await puppeteer.launch({executablePath:CHROME,headless:'new',protocolTimeout:3600000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--window-size=1100,700']});
 const mkPage=async()=>{const p=await b.newPage();p.on('pageerror',e=>console.log('pageerror',e.message));
  await p.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>0});   // בלי לולאת רינדור: הסימולציה מונעת ידנית
  await p.goto('file:///'+html.split(String.fromCharCode(92)).join('/'),{waitUntil:'load',timeout:600000});return p};
 const p0=await mkPage();
 const ids=await p0.evaluate(()=>SERVICES.map(s=>[s.id,s.steps.length,!!s.hidden]));
 const jobs=[],lines={};
 for(const [id,,hid] of ids){if(only.length&&!only.includes(id))continue;if(skipHidden&&(hid||id==='rosh-hashana')){continue}for(const mode of modes)jobs.push([id,mode])}
 jobs.sort((a,b)=>(ids.find(x=>x[0]==b[0])[1])-(ids.find(x=>x[0]==a[0])[1]));   // הגדולים קודם
 const results={};
 const NL=String.fromCharCode(10),save=()=>{if(arg('json'))fs.writeFileSync(arg('json'),JSON.stringify(Object.values(results),null,1))};
 const worker=async(slot)=>{for(let j;(j=jobs.shift());){const [id,mode]=j;
   for(let tryN=0;tryN<2;tryN++){try{results[id+'|'+mode]=await pages[slot].evaluate(`(${PAGE.toString()})(${JSON.stringify(id)},${JSON.stringify(mode)})`);process.stderr.write('done '+id+' '+mode+NL);save();break}
    catch(e){process.stderr.write('FAILED '+id+' '+mode+' try'+tryN+': '+String(e.message).slice(0,120)+NL);try{await pages[slot].close()}catch(e2){}pages[slot]=await mkPage()}}}};
 const pages=[p0];for(let i=1;i<Math.min(PAR,jobs.length+1);i++)pages.push(await mkPage());
 await Promise.all(pages.map((_,k)=>worker(k)));
 let total=0,bad=0;const all=[],out=[];
 for(const [id] of ids)for(const mode of modes){const r=results[id+'|'+mode];if(!r){if(only.length&&!only.includes(id))continue;if(skipHidden&&(id==='rosh-hashana'||ids.find(x=>x[0]==id)[2]))out.push('-- '+id+' (מוסתר/בטיפול סוכן אחר, דילוג; --include-hidden לבדיקה)');else out.push('== '+id+' ['+mode+'] FAILED (הדפדפן קרס)');continue}all.push(r);
   let nb=0;const rows=[];
   r.steps.forEach(s=>{total++;const viol=s.maxRun>=MIN_RUN;if(viol){bad++;nb++}if(viol||verbose&&(s.inside||s.blocked)){const e=s.ex||{};rows.push(`   step ${String(s.i).padStart(3)} ${viol?'VIOL':'minor'}: samples=${s.n} inside=${s.inside} blocked=${s.blocked} under=${s.under||0} longest=${s.maxRun.toFixed(1)}s ${e.kind||''} t=${e.t} cam=${JSON.stringify(e.cam)} tgt=${JSON.stringify(e.tgt)} box=${JSON.stringify(e.box)}`)}});
   out.push(`== ${id} [${mode}] steps=${r.steps.length} violating=${nb} simulated=${r.T}s${r.err?' ERR '+r.err:''}`);rows.forEach(x=>out.push(x))}
 console.log(out.join(String.fromCharCode(10)));console.log(`
TOTAL step-checks=${total} violating=${bad} (violation = >=${MIN_RUN}s consecutive inside-wall / wall-between-camera-and-target / below-floor)`);
 if(arg('json'))fs.writeFileSync(arg('json'),JSON.stringify(all,null,1));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e);process.exit(2)});
