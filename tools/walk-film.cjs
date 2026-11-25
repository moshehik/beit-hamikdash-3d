// node tools/walk-film.cjs <built.html> <outPrefix> [frames=12] [view=side|front|back|high] [dist=5]
// Frame sequence of a REAL walker inside the app (follow cam, sim time advances between shots; swiftshader ~1fps => ~0.1-0.2 s per shot).
// Follow-cam keeps the walker in place so the walk cycle / body motion is what changes between frames. view=high = 55° elevated camera.
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('C:/wt/wt-a5-pricelist/node_modules/puppeteer-core');
const file=path.resolve(process.argv[2]),pre=process.argv[3],N=+(process.argv[4]||12),view=process.argv[5]||'side',dist=+(process.argv[6]||5),ID=process.env.ID||'p-m';
const PORT=6090+((Math.random()*50)|0);
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/'+path.basename(file);const x=path.join(path.dirname(file),p);if(!fs.existsSync(x)){s.statusCode=404;return s.end('nf')}s.end(fs.readFileSync(x))}).listen(PORT,async()=>{
 const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',userDataDir:path.join(require('os').tmpdir(),'walkfilm-'+process.pid),protocolTimeout:900000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--window-size=700,520']});
 const pg=await b.newPage();await pg.setViewport({width:700,height:520});pg.on('pageerror',e=>console.log('pageerror',e.message));pg.on('console',m=>{if(/error|REALP/i.test(m.text()))console.log('con',m.text().slice(0,300))});
 await pg.goto(`http://127.0.0.1:${PORT}/?realpeople=${process.env.OFF?0:1}`,{waitUntil:'domcontentloaded',timeout:0});
 await pg.waitForFunction('window.__dbg',{timeout:0});
 console.log(await pg.evaluate(`(async()=>{const L=document.getElementById('landing');if(L)L.style.display='none';const d=document.getElementById('dayType');d.value='${process.env.DAY||'erev-pesach'}';d.dispatchEvent(new Event('change'));const q=document.getElementById('crowdQ');q.value='${process.env.Q||1}';q.dispatchEvent(new Event('change'));setTime(11);
  for(let i=0;i<80&&CROWD.count<${process.env.MINC||1500};i++)await new Promise(r=>setTimeout(r,3000));${process.env.OFF?'':'await REALP.set(true);'}await new Promise(r=>setTimeout(r,5000));return CROWD.count+' real '+REALP.on+' '+CROWD.entities().filter(e=>e.id==='${ID}').length})()`));
 await pg.evaluate(`document.querySelectorAll('body > *').forEach(e=>{if(e.tagName!=='CANVAS'&&!e.querySelector('canvas')&&!['SCRIPT','STYLE'].includes(e.tagName))e.style.visibility='hidden'});window.__f={uid:null,hd:0,px:0,pz:0}`);
 await pg.evaluate(`window.__dbg.walk&&window.__dbg.setWalk(false);window.__p0=Object.fromEntries(CROWD.entities().filter(e=>e.id==='${ID}'&&e.mode==='at').map(e=>[e.uid,[e.x,e.z]]))`);await new Promise(r=>setTimeout(r,4000));
 console.log(await pg.evaluate(`(()=>{let best=null,bm=-1;for(const e of CROWD.entities()){if(e.id!=='${ID}'||e.mode!=='at'||!window.__p0[e.uid])continue;const m=Math.hypot(e.x-window.__p0[e.uid][0],e.z-window.__p0[e.uid][1]);if(m>bm){bm=m;best=e}}if(best){window.__f.uid=best.uid;window.__f.px=best.x;window.__f.pz=best.z}return 'pick '+(best&&best.uid)+' moved '+bm.toFixed(2)})()`));
 const cam=()=>pg.evaluate(`(()=>{const D=window.__dbg,F=window.__f;let E=CROWD.entities().filter(e=>e.id==='${ID}'&&e.mode==='at');if(!E.length)return 'none';
  let e=F.uid?E.find(x=>x.uid===F.uid):null;if(!e){e=E[(E.length/2)|0];F.uid=e.uid;F.px=e.x;F.pz=e.z}
  const mv=Math.hypot(e.x-F.px,e.z-F.pz);if(mv>.02){F.hd=Math.atan2(e.x-F.px,e.z-F.pz);F.px=e.x;F.pz=e.z}
  const v='${view}',off=v==='side'?Math.PI/2:v==='front'?0:v==='back'?Math.PI:Math.PI/2,a=F.hd+off,ty=e.y+1.0,hi=v==='high';
  const r=${dist},cy=hi?ty+r*1.45:ty+.3,cr=hi?r*.7:r;
  D.controls.target.set(e.x,ty,e.z);D.camera.position.set(e.x+Math.sin(a)*cr,cy,e.z+Math.cos(a)*cr);D.controls.update();return e.uid+' hd '+(F.hd*57.3|0)+' mv '+mv.toFixed(2)})()`);
 for(let i=0;i<N;i++){const r=await cam();await new Promise(r=>setTimeout(r,i?500:3000));await cam();await new Promise(r=>setTimeout(r,250));await pg.screenshot({path:`${pre}-${String(i).padStart(2,'0')}.png`});console.log('shot',i,r)}
 await b.close();process.exit(0)});
