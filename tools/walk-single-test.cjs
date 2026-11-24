// node tools/walk-single-test.cjs <real_people.js> <out.png> — SINGLE (Group skin) path compiles + draws a moving kohen
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http');
const puppeteer=require('C:/wt/wt-a5-pricelist/node_modules/puppeteer-core');
const root=path.join(__dirname,'..');
const html=`<!doctype html><meta charset=utf8><body style="margin:0"><script>${fs.readFileSync(path.join(root,'lib/three.min.js'),'utf8')}</script>
<script>window.REAL_PEOPLE=${fs.readFileSync(path.join(root,'assets/people/people.json'),'utf8')};const T=THREE;const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputEncoding=T.sRGBEncoding;renderer.setSize(900,500);renderer.setClearColor(0xcfd6dd);document.body.appendChild(renderer.domElement);
const scene=new T.Scene();const camera=new T.PerspectiveCamera(28,900/500,.1,100);const hemi=new T.HemisphereLight(0xffffff,0xffffff,1),sun=new T.DirectionalLight(0xffffff,1);const LITE=false;</script>
<script>${fs.readFileSync(path.resolve(process.argv[2]),'utf8')}</script>
<script>const gs=[];for(let i=0;i<3;i++){const g=new T.Group();const b=new T.Mesh(new T.BoxGeometry(.5,1.8,.3),new T.MeshBasicMaterial({color:0xff00ff}));b.position.y=.9;g.add(b);scene.add(g);g.rotation.y=i*Math.PI/2;g.position.set(i*1.6-1.6,0,0);REALP.skin(g,'kohen',{seed:i+1});gs.push(g)}
window.go=async()=>{await REALP.set(true);camera.position.set(0,1,7);camera.lookAt(0,.9,0)};let t0=performance.now();
(function loop(){requestAnimationFrame(loop);const t=(performance.now()-t0)/1000;gs.forEach((g,i)=>{g.position.z=Math.sin(t*1.4+i)*.9});renderer.render(scene,camera)})();</script>`;
http.createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(html)}).listen(0,async function(){
 const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',userDataDir:path.join(os.tmpdir(),'ws-'+process.pid),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const pg=await b.newPage();await pg.setViewport({width:900,height:500});pg.on('pageerror',e=>console.log('pageerror',e.message));pg.on('console',m=>console.log('con',m.text().slice(0,300)));
 await pg.goto('http://127.0.0.1:'+this.address().port+'/',{waitUntil:'load',timeout:0});await pg.evaluate('go()');await new Promise(r=>setTimeout(r,4000));await pg.screenshot({path:process.argv[3]});console.log('ok');await b.close();process.exit(0)});
