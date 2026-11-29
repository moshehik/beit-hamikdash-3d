/* ---------- העולם העתיק בתלת־ממד סביב ארץ ישראל (WORLDT) ----------
   שטח אמיתי (נתוני גובה AWS Terrain Tiles, זום 5) מאיטליה ויוון עד פרס וממצרים עד הים השחור: אורך 8–64, רוחב 22–48. בלי גבולות ובלי שמות מודרניים.
   אותה מערכת צירים של ERETZ / world3d.js: מעלה אחת = 1000 יחידות, ירושלים (35.2E, 31.8N) = הראשית; x=(lon-35.2)*1000, z=-(lat-31.8)*1000.
   גובה (תואם ל-ERETZ): y = Y0 + מ' * EY * gain(lat,lon), כאשר Y0=(0-740)*EY+YOFF הוא פני הים של ERETZ. gain=1 בתוך תיבת ארץ ישראל (בדיוק הנוסחה של ERETZ)
   ועולה בהדרגה עד 3 במרחק 5 מעלות ממנה – כדי שההרים הרחוקים ייראו ממבט גבוה, והתפר עם מודל הארץ יישאר מדויק.
   הנתונים (גבהים PNG + צבע WebP, נוצרים ע"י tools/make-world3d.py) ב-src/world3d_data.js ונטענים עצלנית ע"י WORLDT.load(). הצבעים, הגשם, הנהרות והאגמים משוערים.
   API: load() / loaded / texture() / box / tbox / elev(lat,lon) מ' / gain(lat,lon) / y(lat,lon,מ') / height(lat,lon) / pos(lat,lon) / places
        mesh({step, inner, texture}) – כל העולם, עם חור תפור בדיוק לקצה רשת ארץ ישראל (בלי כפל שטח ובלי z-fighting)
        relief({box:[lo0,lo1,la0,la1], nx, nz, proj(lon,lat)->[x,z], height(lon,lat)->y}) – גיאומטריה למפה מוקטנת (מרקם: texture()) */
const WORLDT=(()=>{
 const K=1000,J=[35.2,31.8],EY=.055,YOFF=-250,Y0=(0-740)*EY+YOFF;
 const IL=[33.8,37.2,29.3,33.9],GMAX=3,GRAMP=5;   /* תיבת ארץ ישראל; הגזמת גובה מרבית ומרחק (מעלות) שבו היא מושגת */
 const HOLE=[33.6,37.4,29.1,34.1],FADE=1.6;      /* מלבן התפר סביב ארץ ישראל; רוחב ההיטשטשות בקצות העולם (מעלות) */
 const wx=lon=>(lon-J[0])*K,wz=lat=>-(lat-J[1])*K;
 const sm=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
 /* [id, שם, lat, lon, דרגה (1 תמיד, 2 כשיש מקום), סוג] */
 const PL=[['yavan','יוון',39.4,22.0,1],['mitzrayim','מצרים',27.3,29.4,1],['ashur','אשור',36.4,43.0,1],['bavel','בבל',32.3,44.7,1],['paras','פרס',31.6,53.2,1],
  ['roma','רומא (איטליה)',42.1,12.9,1],['asia','אסיה הקטנה',39.1,32.4,1],['yamgadol','הים הגדול',34.3,24.6,1,'water'],['aram','סוריה (ארם)',35.1,38.4,1],['arav','ערב',27.6,42.5,2],
  ['nile','הנילוס',25.6,32.6,2,'water'],['prat','פרת',34.9,40.5,2,'water'],['chidekel','חידקל',35.2,43.4,2,'water'],['yamsuf','ים סוף',23.8,36.8,2,'water']].map(r=>({id:r[0],he:r[1],lat:r[2],lon:r[3],rank:r[4],kind:r[5]||'region'}));
 let D=null,H=null,hw=0,hh=0,box=[8,64,22,48],loadP=null,dataP=null,texP=null;
 /* ----- גובה / מיקום ----- */
 function elev(lat,lon){if(!H)return 0;const u=(lon-box[0])/(box[1]-box[0])*(hw-1),v=(box[3]-lat)/(box[3]-box[2])*(hh-1);if(u<0||v<0||u>hw-1||v>hh-1)return 0;
  const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,i1=Math.min(hw-1,i+1),j1=Math.min(hh-1,j+1);
  return (H[j*hw+i]*(1-fu)+H[j*hw+i1]*fu)*(1-fv)+(H[j1*hw+i]*(1-fu)+H[j1*hw+i1]*fu)*fv}
 const gain=(lat,lon)=>1+(GMAX-1)*sm(0,GRAMP,Math.hypot(Math.max(0,IL[0]-lon,lon-IL[1]),Math.max(0,IL[2]-lat,lat-IL[3])));
 const y=(lat,lon,m)=>Y0+(m===undefined?elev(lat,lon):m)*EY*gain(lat,lon);
 function height(lat,lon){if(typeof ERETZ!='undefined'&&ERETZ.loaded&&lon>=IL[0]&&lon<=IL[1]&&lat>=IL[2]&&lat<=IL[3])return ERETZ.pos(lat,lon).y;return H?y(lat,lon):Y0}
 const pos=(lat,lon)=>({x:wx(lon),y:height(lat,lon),z:wz(lat)});
 /* ----- טעינה עצלנית: מוטמע (window.WORLD3D_DATA) או מיכל p/world3d.<hash>.bin (window.WORLD3D_URL) – אותו מבנה כמו של ERETZ ----- */
 function fetchData(){if(window.WORLD3D_DATA)return Promise.resolve(window.WORLD3D_DATA);if(dataP)return dataP;
  dataP=new Promise((res,rej)=>{
   if(window.WORLD3D_URL){if(typeof DecompressionStream=='undefined')return rej(new Error('no DecompressionStream'));
    return fetch(window.WORLD3D_URL,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.arrayBuffer()})
     .then(b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(ab=>{
      const dv=new DataView(ab),hl=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl))),o=4+hl;
      h.h=new Uint8Array(ab,o,h.hl);h.tex=new Uint8Array(ab,o+h.hl,h.tl);window.WORLD3D_DATA=h;res(h)}).catch(rej)}
   rej(new Error('WORLD3D data not bundled'))});
  dataP.catch(()=>{dataP=null});return dataP}
 const bytes=s=>{if(typeof s!='string')return s;const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u};
 function decode(d){return new Promise((res,rej)=>{D=d;const w=d.hw,h=d.hh,im=new Image();
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const p=x.getImageData(0,0,w,h).data,a=new Float32Array(w*h);
    for(let k=0;k<w*h;k++)a[k]=(p[k*4]*256+p[k*4+1])*8-800;box=d.box;hw=w;hh=h;H=a;res()}catch(e){rej(e)}};
  im.onerror=()=>rej(new Error('world height png'));im.src=URL.createObjectURL(new Blob([bytes(d.h)],{type:'image/png'}))})}
 function load(){if(loadP)return loadP;loadP=fetchData().then(decode).then(()=>true);loadP.catch(e=>{loadP=null;console.warn('WORLDT',e&&e.message||e)});return loadP}
 function texture(){if(texP)return texP;texP=load().then(()=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const t=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;res(t)};im.onerror=()=>rej(new Error('world tex'));
   im.src=URL.createObjectURL(new Blob([bytes(D.tex)],{type:'image/webp'}))}));texP.catch(()=>{texP=null});return texP}
 const uvOf=(lon,lat)=>{const tb=D&&D.tbox||box;return[(lon-tb[0])/(tb[1]-tb[0]),(lat-tb[2])/(tb[3]-tb[2])]};
 const buf=(pos_,uv,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(new THREE.BufferAttribute(pos_.length/3<65536?new Uint16Array(idx):new Uint32Array(idx),1));return g};
 /* ----- הרשת של כל העולם -----
    inner = {box:[lon0,lon1,lat0,lat1], hw, hh, y(i,j), ולרשת לא אחידה גם lon(i), lat(j)} : רשת ארץ ישראל הקיימת (j=0 בצפון). התאים שבתוך HOLE מושמטים, והרצועה שבין HOLE לרשת הארץ נתפרת
    משולש־משולש אל כל קודקודי הקצה שלה (אותם x,y,z בדיוק) – כך אין חפיפה ואין סדקים. */
 function geometry(o){o=o||{};const step=o.step||.2,inner=o.inner||null,P=[],U=[],F=[],I=[];
  const axis=(a,b,cuts)=>{const n=Math.ceil((b-a)/step-1e-6),out=[];for(let i=0;i<=n;i++){const v=a+(b-a)*i/n;if(!cuts.some(c=>Math.abs(c-v)<step*.45))out.push(v)}return out.concat(cuts).sort((p,q)=>p-q)};
  const lons=axis(box[0],box[1],inner?[HOLE[0],HOLE[1]]:[]),lats=axis(box[2],box[3],inner?[HOLE[2],HOLE[3]]:[]).reverse(),nx=lons.length,nz=lats.length,q=step/4;
  const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),at=(lat,lon)=>elev(cl(lat,box[2],box[3]),cl(lon,box[0],box[1]));
  const add=(lon,lat,yy)=>{P.push(wx(lon),yy,wz(lat));const t=uvOf(lon,lat);U.push(t[0],t[1]);F.push(1-sm(0,FADE,Math.min(lon-box[0],box[1]-lon,lat-box[2],box[3]-lat)));return P.length/3-1};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const lon=lons[i],lat=lats[j];add(lon,lat,y(lat,lon,(at(lat-q,lon-q)+at(lat-q,lon+q)+at(lat+q,lon-q)+at(lat+q,lon+q))/4))}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){if(inner){const mx=(lons[i]+lons[i+1])/2,mz=(lats[j]+lats[j+1])/2;if(mx>HOLE[0]&&mx<HOLE[1]&&mz>HOLE[2]&&mz<HOLE[3])continue}
   const a=j*nx+i,b=a+1,c=a+nx,d=c+1;I.push(a,c,b,b,c,d)}
  let seam=0;
  if(inner){const b=inner.box,W=inner.hw,Hn=inner.hh,lonI=inner.lon||(i=>b[0]+(b[1]-b[0])*i/(W-1)),latI=inner.lat||(j=>b[3]-(b[3]-b[2])*j/(Hn-1));   /* lon(i)/lat(j): רשת לא אחידה (רקע האופק) */
   const find=(a,v)=>a.findIndex(x=>Math.abs(x-v)<1e-6),i0=find(lons,HOLE[0]),i1=find(lons,HOLE[1]),j0=find(lats,HOLE[3]),j1=find(lats,HOLE[2]);
   const seq=(a,b_)=>Array.from({length:b_-a+1},(_,k)=>a+k);
   const tri=(a,b_,c)=>{const ax=P[a*3],az=P[a*3+2];if((P[b_*3+2]-az)*(P[c*3]-ax)-(P[b_*3]-ax)*(P[c*3+2]-az)<0){const t=b_;b_=c;c=t}I.push(a,b_,c);seam++};   /* כל המשולשים פונים למעלה */
   const zip=(A,B)=>{const tn=L=>{const a=L[0].k,z=L[L.length-1].k;return L.map(e=>(e.k-a)/(z-a))},ta=tn(A),tb=tn(B);let i=0,j=0;
    while(i<A.length-1||j<B.length-1){if(j==B.length-1||(i<A.length-1&&ta[i+1]<=tb[j+1])){tri(A[i].v,A[i+1].v,B[j].v);i++}else{tri(A[i].v,B[j+1].v,B[j].v);j++}}};
   const seen=new Map(),node=(i,j)=>{const k=j*W+i;if(!seen.has(k))seen.set(k,add(lonI(i),latI(j),inner.y(i,j)));return seen.get(k)};   /* קודקוד פינה אחד לשתי הרצועות */
   const innerRow=j=>seq(0,W-1).map(i=>({k:lonI(i),v:node(i,j)})),innerCol=i=>seq(0,Hn-1).map(j=>({k:latI(j),v:node(i,j)}));
   const outerRow=j=>seq(i0,i1).map(i=>({k:lons[i],v:j*nx+i})),outerCol=i=>seq(j0,j1).map(j=>({k:lats[j],v:j*nx+i}));
   zip(innerRow(0),outerRow(j0));zip(innerRow(Hn-1),outerRow(j1));zip(innerCol(0),outerCol(i0));zip(innerCol(W-1),outerCol(i1))}
  const g=buf(P,U,I);g.setAttribute('aFade',new THREE.Float32BufferAttribute(F,1));g.computeBoundingSphere();g.userData={tris:I.length/3,verts:P.length/3,seam};return g}
 /* חומר: כמו מודל הארץ (MeshBasic, sRGB). uK = הופעה הדרגתית; קצות העולם נמסים אל צבע השמיים (uHaze) – הכול אטום, בלי בעיות מיון */
 function material(tex){const U={uK:{value:1},uHaze:{value:new THREE.Color(0xbcd4ec)}},m=new THREE.MeshBasicMaterial({map:tex||null,color:tex?0xffffff:0x8a8a7a,fog:false});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aFade;varying float vWFade;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWFade=aFade;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uK;uniform vec3 uHaze;varying float vWFade;').replace('#include <fog_fragment>','#include <fog_fragment>\ngl_FragColor.rgb=mix(uHaze,gl_FragColor.rgb,uK*(1.0-vWFade));')};
  m.userData.uniforms=U;return m}
 function mesh(o){o=o||{};if(!H)throw new Error('WORLDT not loaded');const m=new THREE.Mesh(geometry(o),material(o.texture));m.name='worldTerrain';return m}
 /* מפה מוקטנת (ערכת הסיורים): חלון lon/lat בהיטל ובגבהים של הקורא, עם uv אל texture() */
 function relief(o){const[lo0,lo1,la0,la1]=o.box,nx=o.nx||Math.min(200,Math.max(40,Math.round((lo1-lo0)*4))),nz=o.nz||Math.min(120,Math.max(30,Math.round((la1-la0)*4))),P=[],U=[],I=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,lon=lo0+(lo1-lo0)*i/nx,lat=la1-(la1-la0)*j/nz,p=o.proj(lon,lat);P.push(p[0],o.height(lon,lat),p[1]);const t=uvOf(lon,lat);U.push(t[0],t[1]);
   if(i<nx&&j<nz){const a=k,b=k+1,c=k+nx+1,d=c+1;I.push(a,c,b,b,c,d)}}
  const g=buf(P,U,I);g.computeBoundingSphere();return g}
 return{load,texture,elev,gain,y,height,pos,mesh,geometry,material,relief,places:PL,K,J,EY,YOFF,Y0,IL,HOLE,get box(){return box},get tbox(){return D&&D.tbox||box},get loaded(){return !!H}}})();
