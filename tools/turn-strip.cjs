// node tools/turn-strip.cjs <real_people.js> <outPrefix> [kind=man] — ONE person (identical cells in every instance) rotating through 12 yaws (0..330°, blend zones + identity match), and walking phases strip; no app needed.
// env CELL=<front index> picks the person; PH=<phase rad> freezes a walk phase (default: standing); LATD=<m> camera lateral offset.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const puppeteer=require('C:/wt/wt-a5-pricelist/node_modules/puppeteer-core');
const root=path.join(__dirname,'..'),rp=fs.readFileSync(path.resolve(process.argv[2]),'utf8'),pre=process.argv[3],kinds=(process.argv[4]||'man').split(',');
const people=fs.readFileSync(path.join(root,'assets/people/people.json'),'utf8');
const html=`<!doctype html><meta charset=utf8><body style="margin:0;background:#cfd6dd"><script>${fs.readFileSync(path.join(root,'lib/three.min.js'),'utf8')}</script>
<script>window.REAL_PEOPLE=${people};const T=THREE;const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputEncoding=T.sRGBEncoding;renderer.setSize(1600,420);renderer.setClearColor(0xcfd6dd);document.body.appendChild(renderer.domElement);
const scene=new T.Scene();const camera=new T.PerspectiveCamera(28,1600/420,.1,100);const hemi=new T.HemisphereLight(0xffffff,0xffffff,1),sun=new T.DirectionalLight(0xffffff,1);
const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshBasicMaterial({color:0xb9b3a4}));floor.rotation.x=-Math.PI/2;scene.add(floor);
const LITE=false;</script>
<script>${rp}</script>
<script>
let P=null;const N=12;
window.setup=async(kind,phase,mode)=>{await REALP.set(true);
 if(P){scene.remove(P.real);scene.remove(P.robe);P.real=null;REALP.list.length=0}
 const g=new T.BoxGeometry(.1,.1,.1),m=new T.MeshBasicMaterial({visible:false});
 const robe=new T.InstancedMesh(g,m,N),head=new T.InstancedMesh(g,m,N);scene.add(robe);
 const mt=new T.Matrix4(),q=new T.Quaternion();for(let i=0;i<N;i++){const yaw=mode=='yaw'?i*30:(mode=='walk'?90:mode=='walkb'?180:0);q.setFromAxisAngle(new T.Vector3(0,1,0),yaw*Math.PI/180);mt.compose(new T.Vector3((i-(N-1)/2)*.9,0,0),q,new T.Vector3(1,1,1));robe.setMatrixAt(i,mt);head.setMatrixAt(i,mt)}
 robe.count=head.count=N;robe.instanceMatrix.needsUpdate=true;
 P={robe,head,cap:N};REALP.attach(P,kind);
 const A=P.real.geometry.attributes;for(const k of ['aF','aB','aS','aV'])for(let i=1;i<N;i++)for(let j=0;j<4;j++)A[k].array[i*4+j]=A[k].array[j];
 REALP.freeze(phase);camera.fov=${process.env.FOV||5.2};camera.updateProjectionMatrix();camera.position.set(0,1.0,26);camera.lookAt(0,.9,0);
 window.__P=P;return !!P.real};
(function loop(){requestAnimationFrame(loop);renderer.render(scene,camera)})();
</script>`;
fs.writeFileSync(path.join(os.tmpdir(),'turnstrip.html'),html);
http.createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(html)}).listen(0,async function(){
 const port=this.address().port;
 const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',userDataDir:path.join(os.tmpdir(),'turnstrip-'+process.pid),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--window-size=1600,420']});
 const pg=await b.newPage();await pg.setViewport({width:1600,height:420});pg.on('pageerror',e=>console.log('pageerror',e.message));pg.on('console',m=>{if(/error|REALP/i.test(m.text()))console.log('con',m.text().slice(0,300))});
 await pg.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load',timeout:0});
 if(process.env.DBGSIG){console.log(await pg.evaluate(`(async()=>{await REALP.set(true);const K=REALP.data.kinds.man;return JSON.stringify({front:K.front.sig&&K.front.sig.slice(0,3),side:K.side.sig&&K.side.sig.slice(0,3),m:K.m&&K.m.side&&K.m.side.slice(0,6),nf:K.front.cells.length,ns:K.side.cells.length})})()`))}
 for(const kind of kinds){
  for(const [tag,mode,ph] of [['yaw','yaw',null],['yawwalk','yaw',+(process.env.PH||0.3)],['walk','walk',0],['walkf','walkf',0],['walkb','walkb',0]]){
   await pg.evaluate(`setup('${kind}',${ph},'${mode}')`);await new Promise(r=>setTimeout(r,1800));await pg.screenshot({path:`${pre}-${kind}-${tag}.png`});console.log('shot',kind,tag)}}
 await b.close();process.exit(0)});
