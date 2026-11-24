// node tools/walk-sheet.cjs <real_people.js> <outPrefix> [kinds=man,woman,kohen]  — contact sheet of walkers (6 instances, phases 0..3.5 rad) in profile/front/back + standing, no app needed.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const puppeteer=require('C:/wt/wt-a5-pricelist/node_modules/puppeteer-core');
const root=path.join(__dirname,'..'),rp=fs.readFileSync(path.resolve(process.argv[2]),'utf8'),pre=process.argv[3],kinds=(process.argv[4]||'man,woman,kohen').split(',');
const people=fs.readFileSync(path.join(root,'assets/people/people.json'),'utf8');
const html=`<!doctype html><meta charset=utf8><body style="margin:0;background:#cfd6dd"><script>${fs.readFileSync(path.join(root,'lib/three.min.js'),'utf8')}</script>
<script>window.REAL_PEOPLE=${people};const T=THREE;const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputEncoding=T.sRGBEncoding;renderer.setSize(1600,500);renderer.setClearColor(0xcfd6dd);document.body.appendChild(renderer.domElement);
const scene=new T.Scene();const camera=new T.PerspectiveCamera(28,1600/500,.1,100);const hemi=new T.HemisphereLight(0xffffff,0xffffff,1),sun=new T.DirectionalLight(0xffffff,1);
const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshBasicMaterial({color:0xb9b3a4}));floor.rotation.x=-Math.PI/2;scene.add(floor);
const LITE=false;</script>
<script>${rp}</script>
<script>
let P=null;const N=6;
window.setup=async(kind,yawDeg,phase)=>{await REALP.set(true);
 if(P){scene.remove(P.real);scene.remove(P.robe);P.real=null;REALP.list.length=0}
 const g=new T.BoxGeometry(.1,.1,.1),m=new T.MeshBasicMaterial({visible:false});
 const robe=new T.InstancedMesh(g,m,N),head=new T.InstancedMesh(g,m,N);scene.add(robe);
 const mt=new T.Matrix4(),q=new T.Quaternion();for(let i=0;i<N;i++){q.setFromAxisAngle(new T.Vector3(0,1,0),yawDeg*Math.PI/180);mt.compose(new T.Vector3((i-(N-1)/2)*1.35,0,0),q,new T.Vector3(1,1,1));robe.setMatrixAt(i,mt);head.setMatrixAt(i,mt)}
 robe.count=head.count=N;robe.instanceMatrix.needsUpdate=true;
 P={robe,head,cap:N};REALP.attach(P,kind);
 REALP.freeze(phase);camera.position.set(0,1.0,7.5);camera.lookAt(0,.9,0);
 window.__P=P;return !!P.real};
(function loop(){requestAnimationFrame(loop);renderer.render(scene,camera)})();
</script>`;
fs.writeFileSync(path.join(os.tmpdir(),'walksheet.html'),html);
http.createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(html)}).listen(0,async function(){
 const port=this.address().port;
 const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',userDataDir:path.join(os.tmpdir(),'walksheet-'+process.pid),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--window-size=1600,500']});
 const pg=await b.newPage();await pg.setViewport({width:1600,height:500});pg.on('pageerror',e=>console.log('pageerror',e.message));pg.on('console',m=>{if(/error|REALP/i.test(m.text()))console.log('con',m.text().slice(0,300))});
 await pg.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load',timeout:0});
 for(const kind of kinds)for(const [view,yaw] of [['side',90],['front',0],['back',180]])for(const [tag,ph] of [['walk',0],['stand',null]]){
  const ok=await pg.evaluate(`setup('${kind}',${yaw},${ph})`);await new Promise(r=>setTimeout(r,1800));
  if(process.env.DBG)console.log(await pg.evaluate(`JSON.stringify([Array.from(__P.rpM.array),__P.real.visible,__P.real.count,__P.real.material.uniforms.uSide.value])`));
  await pg.screenshot({path:`${pre}-${kind}-${view}-${tag}.png`});console.log('shot',kind,view,tag,ok);}
 await b.close();process.exit(0)});
