/* ===== דמויות ריאליסטיות ואיקונים לסיורי חנוכה (אותו מנוע ואותה טכניקה כמו "אנשים אמיתיים", src/real_people.js) =====
   הנתונים: src/han_figs_data.js (HANFIG_DATA / HANFIG_ICONS / HANFIG_TAGS, נוצר ע"י tools/pack-han-figs.py). נטפרי: base64 גולמי → Blob → blob:, בלי data:.
   דמויות: HANKIT קורא ל-HANFIG.skin(P,opts,{body,arm,foot,type,robe,anim,K}) לכל דמות. נוסף לוח שפונה למצלמה (חזית / פרופיל בצעד / פרופיל עומד / גב לפי כיוון הדמות),
   והגוף הפשוט (גו, ידיים, רגליים) מוסתר. הצל והחפצים שביד נשארים. שום דבר לא מוזז בעץ הסצנה (תסריטים ניגשים ל-body.children ול-arm.children לפי אינדקס).
   כשל (תמונה חסומה/פענוח), מתג "אנשים אמיתיים" כבוי, ?realpeople=0 או מצב LITE → נשארות הדמויות הפשוטות. בהשתחוויה מלאה (גוף שכוב) חוזרת זמנית הדמות הפשוטה.
   איקונים: כרטיסי הסיורים ותגיות השלבים נרשמים ב-UI_ICONS (תגית שלב לפי הטקסט שלה, כך ששינוי סדר השלבים לא שובר). */
const HANFIG=(()=>{
 const D=typeof HANFIG_DATA!='undefined'?HANFIG_DATA:null;
 /* ---------- איקונים ---------- */
 const cards=()=>{try{if(typeof UI_ICONS!='undefined'&&typeof HANFIG_ICONS!='undefined')for(const k in HANFIG_ICONS)if(!UI_ICONS[k])UI_ICONS[k]=HANFIG_ICONS[k]}catch(e){console.warn('HANFIG icons',e&&e.message)}};
 /* תגיות השלבים: רק אחרי שהסקריפט כולו רץ (SERVICES מוגדר בהמשך אותו סקריפט – גישה מוקדמת אליו זורקת שגיאה) */
 const icons=()=>{cards();try{if(typeof UI_ICONS!='undefined'&&typeof HANFIG_TAGS!='undefined'&&typeof SERVICES!='undefined')SERVICES.forEach(sv=>(sv.steps||[]).forEach((s,i)=>{const t=s.han&&s.han.tag,d=t&&(HANFIG_TAGS[sv.id+'|'+t]||HANFIG_TAGS[t]);if(d)UI_ICONS['tag_'+sv.id+'_'+i]=d}))}catch(e){console.warn('HANFIG icons',e&&e.message)}};
 /* סיפורי הדורות המאוחרים (סיור ז, חוץ מהסצנות מימי קדם): הדמויות הריאליסטיות לבושות כבימי קדם, ולכן שם נשארים עם הדמות הפשוטה.
    (בסיור ו התסריט עצמו מוותר על התמונה ומוסיף כובע, דרך P.fig.) */
 const LATER=/^g-(?!olives$|oilhome$|king$)/;
 const guard=()=>{try{if(typeof HAN=='undefined'||!HAN.scenes)return;for(const k in HAN.scenes){const d=HAN.scenes[k];if(LATER.test(k)&&!d._hanfig){const b=d.build;d._hanfig=1;d.build=K=>{K.plainFigs=1;return b(K)}}}}catch(e){console.warn('HANFIG guard',e&&e.message)}};
 cards();                                  /* כרטיסי הסיורים: לפני בניית המסך */
 if(typeof setTimeout!='undefined')setTimeout(()=>{icons();guard()},0);   /* תגיות השלבים והסצנות: אחרי שקובצי הסיורים נרשמו */

 /* ---------- מתי להציג ---------- */
 let LOW=false,on=true;
 try{LOW=typeof LITE!='undefined'&&!!LITE}catch(e){}
 try{const m=/[?&]realpeople=([01])/.exec(location.search||'');on=m?m[1]=='1':localStorage.getItem('realPplOff2')!='1'}catch(e){}

 /* ---------- טקסטורות (לפי צורך, אטלס אחד לכל סוג) ---------- */
 const TEX={},LIST=[];
 function texOf(kind){let E=TEX[kind];if(E)return E;E=TEX[kind]={tex:null,ok:false,list:[]};
  try{const d=D.kinds[kind],s=atob(d.b64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
   const url=URL.createObjectURL(new Blob([a],{type:'image/webp'})),im=new Image(),t=new T.Texture();
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;E.tex=t;
   im.onload=()=>{if(!(im.naturalWidth>=8))return;   /* מסנן שהחליף את התמונה ב-1×1: נשארים עם הדמות הפשוטה */
    t.image=im;t.needsUpdate=true;E.ok=true;E.list.forEach(apply);try{URL.revokeObjectURL(url)}catch(e){}};
   im.onerror=()=>console.warn('HANFIG image failed',kind);im.src=url}
  catch(e){console.warn('HANFIG',kind,e&&e.message)}
  return E}

 /* ---------- שיידר: לוח שפונה למצלמה (סביב ציר Y), מתקפל בירכיים בהשתחוויה, שוקע בישיבה/כריעה, צעד בחזית/גב ---------- */
 const VS=`attribute vec2 corner;
  uniform vec4 uRect;uniform vec2 uSize;uniform float uAn,uMir,uH,uDrop,uLean,uSide,uSway,uHide;
  varying vec2 vT;varying float vY;
  #include <fog_pars_vertex>
  void main(){
   vec3 c=modelMatrix[3].xyz;float sy=length(modelMatrix[1].xyz);
   if(uHide>.5){gl_Position=vec4(2.,2.,2.,1.);vT=vec2(0.);vY=-1.;return;}
   vec2 v=normalize(cameraPosition.xz-c.xz+vec2(1e-5));vec3 right=vec3(v.y,0.,-v.x);
   float h=uH*sy,w=h*uRect.z/uRect.w,an=uMir>.5?1.-uAn:uAn;
   float X=(corner.x-an)*w,Y=corner.y*h,hip=.46*h,dir=uMir>.5?-1.:1.;
   if(Y>hip){float r=Y-hip;                       /* קידה: בפרופיל פלג הגוף העליון מסתובב קדימה; מלפנים/מאחור מתקצר */
     if(uSide>.5){X+=dir*sin(uLean)*r;Y=hip+cos(uLean)*r;}else Y=hip+mix(1.,cos(uLean),.8)*r;}
   X+=uSway*sy*corner.y*corner.y;
   Y-=uDrop*sy;vY=Y/h;
   float el=atan(cameraPosition.y-(c.y+h*.5),length(cameraPosition.xz-c.xz)+1e-3),tl=clamp(el-.12,0.,1.1)*.62;
   vec3 up=vec3(0.,cos(tl),0.)+vec3(v.x,0.,v.y)*sin(tl);
   vec3 pos=c+right*X+up*Y;
   vT=vec2(corner.x,corner.y);
   vec4 mvPosition=viewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`;
 const FS=`uniform sampler2D tMap;uniform vec4 uRect;uniform vec2 uSize;uniform float uMir,uStep,uSide;uniform vec3 uLight;
  varying vec2 vT;varying float vY;
  #include <common>
  #include <fog_pars_fragment>
  void main(){
   vec2 t=vec2(uMir>.5?1.-vT.x:vT.x,vT.y);
   if(uSide<.5){float zn=1.-smoothstep(0.,.4,t.y);t.y+=.06*uStep*clamp((t.x-.5)*3.5,-1.,1.)*zn;}   /* הליכה מלפנים/מאחור: רגל אחת מורמת לסירוגין */
   float inn=(t.x<0.||t.x>1.||t.y<0.||t.y>1.)?0.:1.;
   vec2 q=clamp(t,0.,1.);
   vec4 c=texture2D(tMap,vec2((uRect.x+q.x*uRect.z)/uSize.x,1.-(uRect.y+(1.-q.y)*uRect.w)/uSize.y));
   float th=.42;
   #ifdef USE_FOG
   th=mix(.42,.15,smoothstep(45.,150.,fogDepth));
   #endif
   if(inn<.5||c.a<th||vY<-.015)discard;
   gl_FragColor=vec4(pow(c.rgb,vec3(2.2))*uLight,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
   #include <fog_fragment>
  }`;
 let _geo=null;
 const geo=()=>{if(_geo)return _geo;const N=10,pos=new Float32Array((N+1)*2*3),co=new Float32Array((N+1)*2*2),ix=[];
  for(let j=0;j<=N;j++){co.set([0,j/N,1,j/N],j*4);if(j<N){const a=j*2;ix.push(a,a+1,a+3,a,a+3,a+2)}}
  _geo=new T.BufferGeometry();_geo.setAttribute('position',new T.BufferAttribute(pos,3));_geo.setAttribute('corner',new T.BufferAttribute(co,2));_geo.setIndex(ix);
  _geo.boundingSphere=new T.Sphere(new T.Vector3(0,1.7,0),2.5);_geo.boundingBox=new T.Box3(new T.Vector3(-1.2,0,-1.2),new T.Vector3(1.2,3.5,1.2));return _geo};
 function material(tex,w,h){const u=T.UniformsUtils.merge([T.UniformsLib.fog]);   /* merge משכפל טקסטורות – לכן הטקסטורה מוצבת אחריו */
  Object.assign(u,{tMap:{value:tex},uRect:{value:new T.Vector4()},uSize:{value:new T.Vector2(w,h)},uAn:{value:.5},uMir:{value:0},uH:{value:3.2},uDrop:{value:0},uLean:{value:0},uSide:{value:0},uSway:{value:0},uStep:{value:0},uHide:{value:0},uLight:{value:new T.Vector3(1,1,1)}});
  return new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,fog:true,side:T.DoubleSide})}

 /* אותה תאורה כמו ב-REALP.light() */
 function light(v){let r=1,g=1,b=1;try{const hi=hemi.intensity,hc=hemi.color,si=sun.intensity,sc=sun.color;r=hc.r*hi*.9+sc.r*si*.42;g=hc.g*hi*.9+sc.g*si*.42;b=hc.b*hi*.9+sc.b*si*.42}catch(e){}
  v.set(Math.max(.3,r*1.55),Math.max(.3,g*1.55),Math.max(.32,b*1.55))}

 /* בחירת האדם: כשהתסריט ביקש צבע בגד – הקרוב ביותר (כך שמופעים של אותה דמות זהים); אחרת לסירוגין */
 const rgb=h=>{const n=parseInt(String(h).slice(1),16);return[n>>16&255,n>>8&255,n&255]};
 function pick(d,col,n){const V=d.v;
  if(col){const a=rgb(col);let best=0,bd=1e12;V.forEach((v,i)=>{const b=rgb(v.c),m=(a[0]+b[0])/2,dr=a[0]-b[0],dg=a[1]-b[1],db=a[2]-b[2],q=(2+m/256)*dr*dr+4*dg*dg+(2+(255-m)/256)*db*db;if(q<bd){bd=q;best=i}});return V[best]}
  const free=V.filter(v=>!v.lead);return free[n%free.length]||V[0]}

 /* ---------- מצב לכל דמות ---------- */
 const apply=S=>{const E=TEX[S.kind],show=on&&!!E&&E.ok;S.show=show;S.mesh.visible=show;const prim=!show||S.lying;S.prim.forEach(m=>{m.visible=prim})};
 let _p=null,_c=null;
 function frame(S,camera){
  const u=S.u,G=S.G,e=G.matrixWorld.elements;_p=_p||new T.Vector3();_c=_c||new T.Vector3();
  _p.setFromMatrixPosition(G.matrixWorld);_c.setFromMatrixPosition(camera.matrixWorld);
  const lean=S.body.rotation.x,dip=S.body.position.y,lying=lean>1.15;
  if(lying!==S.lying){S.lying=lying;apply(S)}
  u.uHide.value=lying?1:0;
  const fl=Math.hypot(e[8],e[10])||1,fx=e[8]/fl,fz=e[10]/fl;let vx=_c.x-_p.x,vz=_c.z-_p.z;const vl=Math.hypot(vx,vz)||1;vx/=vl;vz/=vl;
  const d=fx*vx+fz*vz,sd=fx*vz-fz*vx;   /* d: קוסינוס בין כיוון הדמות למצלמה; sd>0 = פונה ימינה במסך */
  let cat=S.cat;                          /* 0 חזית, 1 גב, 2 פרופיל – עם היסטרזה כדי שלא יהבהב */
  if(cat<0)cat=Math.abs(d)<=.7?2:d>0?0:1;else if(cat==2){if(d>.8)cat=0;else if(d<-.8)cat=1}else if(cat==0){if(d<.6)cat=d<-.6?1:2}else if(d>-.6)cat=d>.6?0:2;
  S.cat=cat;if(sd>.25)S.mir=0;else if(sd<-.25)S.mir=1;
  const swing=Math.max(-1,Math.min(1,S.foot[0].position.z/.42));   /* HANKIT: swing=sin(מרחק·2.5), 0 בעמידה */
  const view=cat==0?'f':cat==1?'b':Math.abs(swing)>.62?'s':'s2',c=S.v[view];
  u.uRect.value.set(c[0],c[1],c[2],c[3]);u.uAn.value=c[4];u.uH.value=S.H*c[3]/D.cellH;
  u.uSide.value=cat==2?1:0;u.uMir.value=cat==2?S.mir:0;u.uStep.value=cat==2?0:swing;
  u.uLean.value=Math.max(-.2,Math.min(1.1,lean));u.uDrop.value=-dip;u.uSway.value=S.body.rotation.y*.35+(cat==2?0:swing*.04);
  light(u.uLight.value)}

 /* אחרי ההנפשה של HANKIT: יד שמחזיקה חפץ לא מתרוממת הרחק מהיד שבתמונה (חוץ מתקיעה בשופר/חצוצרה) */
 const post=S=>{if(!S.show||S.lying)return;for(const h of S.hands){const r=h.arm.rotation;if(h.free)continue;r.x=Math.max(-.55,Math.min(.45,r.x))}};
 function hook(K,S){let L=K._hanfig;if(!L){L=K._hanfig=[];const run=()=>{for(let i=0;i<L.length;i++)post(L[i])};let added=false;
   K.anim(()=>{if(!added){added=true;K.anims.push(run)}})}   /* נוסף בריצה הראשונה, כך שירוץ אחרי ההנפשות של כל הדמויות */
  L.push(S)}

 let count=0;
 function skin(P,o,x){
  if(!D||LOW||!x||!x.body||(o&&o.plain)||(x.K&&x.K.plainFigs))return null;   /* o.plain / K.plainFigs: נשארים עם הדמות הפשוטה (לבוש של דורות מאוחרים) */
  const kind=x.type,d=D.kinds[kind];if(!d)return null;   /* סוג בלי תמונה – נשארים עם הדמות הפשוטה, לא מחליפים באדם אחר */
  const prim=[x.body.children[0]].concat(x.arm.map(a=>a.children[0]),x.foot.map(f=>f.children[0])).filter(Boolean);
  const held=[].concat((o&&o.hold)||[]);
  const hands=x.arm.map((arm,i)=>({arm,has:arm.children.length>1,free:i==1&&(held.includes('shofar')||held.includes('trumpet'))})).filter(h=>h.has);
  const E=texOfLazy(kind);
  const mat=material(E?E.tex:null,d.w,d.h),mesh=new T.Mesh(geo(),mat);mesh.name='hanfig';mesh.castShadow=false;mesh.receiveShadow=false;mesh.visible=false;mesh.raycast=()=>{};
  const S={kind,G:P.g,body:x.body,foot:x.foot,prim,hands,mesh,u:mat.uniforms,v:pick(d,o&&o.col,count++),H:d.H,cat:-1,mir:0,lying:false,show:false};
  const v=S.v.f;S.u.uRect.value.set(v[0],v[1],v[2],v[3]);S.u.uAn.value=v[4];S.u.uH.value=d.H*v[3]/D.cellH;
  mesh.onBeforeRender=(renderer,scene,camera)=>{try{frame(S,camera)}catch(e){if(!skin._e){skin._e=1;console.warn('HANFIG',e&&e.message)}}};
  P.g.add(mesh);P.fig=S;LIST.push(S);hook(x.K,S);
  if(E){E.list.push(S);apply(S)}
  return S}
 /* הטקסטורה מפוענחת רק כשהדמויות מוצגות */
 function texOfLazy(kind){return on?texOf(kind):null}

 function set(v){on=!!v;LIST.forEach(S=>{if(on){const E=texOf(S.kind);if(!S.u.tMap.value)S.u.tMap.value=E.tex;if(!E.list.includes(S))E.list.push(S)}apply(S)})}
 try{document.addEventListener('change',e=>{if(e.target&&e.target.id=='realPpl')set(e.target.checked)})}catch(e){}
 return{skin,set,get on(){return on},list:LIST,has:k=>!!(D&&D.kinds[k]),icons,guard}
})();
