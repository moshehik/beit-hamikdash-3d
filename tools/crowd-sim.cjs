// node tools/crowd-sim.cjs <built.html> [steps=600] [camMode=near|high|far]
// Headless crowd simulation WITHOUT rendering: steps CROWD.update(t,dt) and measures from the instance matrices
//  - yawStep: max/p99 yaw change per step (deg) of walking people (instant turns)
//  - slide: heading vs. velocity mismatch (deg) when moving (moonwalk/sliding)
//  - popOut / popIn: instances that vanish / appear while inside the view frustum (people disappearing)
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('C:/wt/wt-a5-pricelist/node_modules/puppeteer-core');
const file=path.resolve(process.argv[2]),steps=+(process.argv[3]||600),mode=process.argv[4]||'near',DT=+(process.env.DT||.05);
const PORT=5990+((Math.random()*50)|0);
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/'+path.basename(file);const x=path.join(path.dirname(file),p);if(!fs.existsSync(x)){s.statusCode=404;return s.end('nf')}s.end(fs.readFileSync(x))}).listen(PORT,async()=>{
 const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',userDataDir:path.join(require('os').tmpdir(),'crowdsim-'+process.pid),protocolTimeout:900000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--window-size=900,600']});
 const pg=await b.newPage();await pg.setViewport({width:900,height:600});pg.on('pageerror',e=>console.log('pageerror',e.message));
 await pg.goto(`http://127.0.0.1:${PORT}/?realpeople=1`,{waitUntil:'domcontentloaded',timeout:0});
 await pg.waitForFunction('window.__dbg',{timeout:0});
 console.log(await pg.evaluate(`(async()=>{const L=document.getElementById('landing');if(L)L.style.display='none';const d=document.getElementById('dayType');d.value='erev-pesach';d.dispatchEvent(new Event('change'));const q=document.getElementById('crowdQ');q.value='1';q.dispatchEvent(new Event('change'));setTime(11);
  for(let i=0;i<80&&CROWD.count<1500;i++)await new Promise(r=>setTimeout(r,3000));return CROWD.count})()`));
 const res=await pg.evaluate(`(async()=>{
  const D=window.__dbg,cam=D.camera;
  const E=CROWD.entities().filter(e=>e.pop==='Y'&&!e.seated);const e0=E[(E.length/2)|0];
  const mode='${mode}';
  if(mode==='near'){cam.position.set(e0.x+8,e0.y+3,e0.z+8);D.controls.target.set(e0.x,e0.y+1.5,e0.z)}
  else if(mode==='high'){cam.position.set(e0.x+4,e0.y+60,e0.z+4);D.controls.target.set(e0.x,e0.y,e0.z)}
  else {cam.position.set(e0.x+40,e0.y+10,e0.z+40);D.controls.target.set(e0.x,e0.y+1,e0.z)}
  D.controls.update();cam.updateMatrixWorld();
  if(${process.env.BOOST||0})CROWD.setBoost(${process.env.BOOST||1});let t=(CROWD.now||0)+1000;const ST=${steps},DT=${DT};
  const pools=Object.values(CROWD.POOLS).filter(P=>P.pop==='Y'||P.pop==='W');
  const S={};   // key -> state
  const st={yaw:[],slide:[],popOut:0,popIn:0,jump:0,n:0,turnFast:0,evt:[]};
  const FR=new THREE.Frustum(),PMx=new THREE.Matrix4(),sp=new THREE.Sphere(new THREE.Vector3(),1.5);
  for(let s=0;s<ST;s++){t+=DT;CROWD.update(t,DT);cam.updateMatrixWorld();PMx.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(PMx);
   for(const P of pools){const a=P.robe.instanceMatrix.array;for(let i=0;i<P.hi;i++){const o=i*16,key=P.key+':'+i;const on=(a[o+4]*a[o+4]+a[o+5]*a[o+5]+a[o+6]*a[o+6])>1e-8;
     const x=a[o+12],y=a[o+13],z=a[o+14],yaw=Math.atan2(a[o+8],a[o+10]);let p=S[key];
     sp.center.set(x,y+1.3,z);const vis=on&&FR.intersectsSphere(sp);
     if(!p){S[key]=p={on,x,z,yaw,vis,age:0};continue}
     if(p.on&&!on){ if(p.vis&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<80){st.popOut++;if(st.evt.length<8)st.evt.push('out '+key+' @'+s)} }
     if(!p.on&&on&&vis&&Math.hypot(x-cam.position.x,z-cam.position.z)<80){st.popIn++;if(st.evt.length<8)st.evt.push('in '+key+' @'+s)}
     if(p.on&&on){const dx=x-p.x,dz=z-p.z,v=Math.hypot(dx,dz)/DT;let dy=((yaw-p.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
       if(vis&&p.vis){st.n++;st.yaw.push(Math.abs(dy)*57.3);
        if(Math.abs(dy)*57.3>25)st.turnFast++;
        if(v>.35&&v<6){const hd=Math.atan2(dx,dz);let m=((hd-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;st.slide.push(Math.abs(m)*57.3)}
        if(v>8)st.jump++}}
     p.on=on;p.x=x;p.z=z;p.yaw=yaw;p.vis=vis}}}
  const q=(arr,f)=>{if(!arr.length)return 0;arr.sort((a,b)=>a-b);return +arr[Math.min(arr.length-1,(arr.length*f)|0)].toFixed(1)};
  return JSON.stringify({samples:st.n,yawStepDeg:{p50:q(st.yaw,.5),p99:q(st.yaw,.99),max:q(st.yaw,1)},turnFast25deg:st.turnFast,slideDeg:{n:st.slide.length,p50:q(st.slide,.5),p90:q(st.slide,.9),over45:st.slide.filter(v=>v>45).length},popOut:st.popOut,popIn:st.popIn,jumps:st.jump,evt:st.evt})})()`);
 console.log(mode,res);await b.close();process.exit(0)});
