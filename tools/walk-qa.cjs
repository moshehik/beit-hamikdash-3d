// node tools/walk-qa.cjs <built.html> <outPrefix> [phases=0,0.8,1.57,2.4] [dist=6] [yawDeg=0,90]   — walking close-ups (REALP.freeze) via headless swiftshader (slow ~1fps)
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('C:/wt/wt-a5-pricelist/node_modules/puppeteer-core');
const file=path.resolve(process.argv[2]),pre=process.argv[3],phases=(process.argv[4]||'0,0.8,1.57,2.4').split(',').map(Number),dist=+(process.argv[5]||6),yaws=(process.argv[6]||'0,90').split(',').map(Number),pop=process.env.POP||'Y';
const PORT=5890+((Math.random()*50)|0);
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/'+path.basename(file);const x=path.join(path.dirname(file),p);if(!fs.existsSync(x)){s.statusCode=404;return s.end('nf')}s.end(fs.readFileSync(x))}).listen(PORT,async()=>{
 const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',userDataDir:path.join(require('os').tmpdir(),'walkqa-'+process.pid),protocolTimeout:900000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--window-size=1100,700']});
 const pg=await b.newPage();await pg.setViewport({width:1100,height:700});pg.on('pageerror',e=>console.log('pageerror',e.message));pg.on('console',m=>{if(/error|REALP/i.test(m.text()))console.log('con',m.text().slice(0,300))});
 await pg.goto(`http://127.0.0.1:${PORT}/?realpeople=1`,{waitUntil:'domcontentloaded',timeout:0});
 await pg.waitForFunction('window.__dbg',{timeout:0});
 console.log(await pg.evaluate(`(async()=>{const L=document.getElementById('landing');if(L)L.style.display='none';const d=document.getElementById('dayType');d.value='erev-pesach';d.dispatchEvent(new Event('change'));const q=document.getElementById('crowdQ');q.value='1';q.dispatchEvent(new Event('change'));setTime(11);
  for(let i=0;i<80&&CROWD.count<1500;i++)await new Promise(r=>setTimeout(r,3000));await REALP.set(true);await new Promise(r=>setTimeout(r,6000));return CROWD.count+' real '+REALP.on})()`));
 const place=(off)=>pg.evaluate(`(async()=>{const pick=()=>{const E=CROWD.entities().filter(e=>(e.pop==='${pop}'||e.pop==='man')&&e.mode!=='seated'&&!e.seated).sort((a,b)=>String(a.uid).localeCompare(String(b.uid),'en',{numeric:true}));return E[${process.env.K||40}]};
  let e0=pick();if(!e0)return 'none';const uid=e0.uid;const get=()=>CROWD.entities().find(e=>e.uid===uid)||e0;const a0={x:get().x,z:get().z};await new Promise(r=>setTimeout(r,1500));const a1=get();
  let hd=Math.atan2(a1.x-a0.x,a1.z-a0.z);if(Math.hypot(a1.x-a0.x,a1.z-a0.z)<.02)hd=window.__hd||0;window.__hd=hd;
  const D=window.__dbg;if(D.walk)D.setWalk(false);const a=hd+${off}*Math.PI/180,ty=(a1.y||0)+1.0;
  window.__cam={uid,ty,dx:Math.sin(a)*${dist},dz:Math.cos(a)*${dist}};D.controls.target.set(a1.x,ty,a1.z);D.camera.position.set(a1.x+Math.sin(a)*${dist},ty+.35,a1.z+Math.cos(a)*${dist});D.controls.update();
  document.querySelectorAll('body > *').forEach(e=>{if(e.tagName!=='CANVAS'&&!e.querySelector('canvas')&&!['SCRIPT','STYLE'].includes(e.tagName))e.style.visibility='hidden'});return uid+' mode '+a1.mode+' hd '+(hd*57.3|0)+' moved '+Math.hypot(a1.x-a0.x,a1.z-a0.z).toFixed(2)})()`);
 for(const yaw of yaws){await place(yaw);await new Promise(r=>setTimeout(r,2000));console.log('place',yaw,await place(yaw));
  for(const ph of phases){await pg.evaluate(`REALP.freeze(${ph})`);await new Promise(r=>setTimeout(r,3500));
   const setcam=`(()=>{const D=window.__dbg,c=window.__cam;const e=CROWD.entities().find(e=>e.uid===c.uid);if(!e)return -1;D.controls.target.set(e.x,c.ty,e.z);D.camera.position.set(e.x+c.dx,c.ty+.35,e.z+c.dz);D.controls.update();return Math.hypot(D.camera.position.x-e.x,D.camera.position.z-e.z)})()`;
   let dd=await pg.evaluate(setcam);await new Promise(r=>setTimeout(r,2500));dd=await pg.evaluate(setcam);await new Promise(r=>setTimeout(r,2500));
   await pg.screenshot({path:`${pre}-y${yaw}-p${ph}.png`});console.log('shot',yaw,ph)}}
 await b.close();process.exit(0)});
