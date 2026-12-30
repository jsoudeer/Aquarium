// L'aquarium dans la pièce, par deux chemins, le meilleur disponible étant pris tout seul :
// 1. WebXR (Chrome et Samsung Internet sur Android) : le téléphone repère la table, on tourne autour de la télé, on s'approche, on recule.
// 2. Capteurs (Firefox et les autres) : l'image de la caméra derrière la scène et les capteurs de mouvement. La télé tient sa place quand le
//    téléphone pivote, pas quand il se déplace : ces navigateurs ne disent rien de la position.
// Rien ne quitte l'appareil : l'image n'est lue que pour l'affichage, et pour la photo quand on déclenche.
import * as THREE from 'three';
import {D} from './tele.js';
const V=THREE.Vector3,Q4=THREE.Quaternion,LONG=66*Math.PI/180,rad=Math.PI/180;// champ d'un appareil photo de téléphone, sur son grand côté
export function makeRA(G){
  const{scene,cam,tank,U,ren,lay,clamp,lerp,say,snd,buzz}=G,gl=ren.getContext(),o={on:false,xr:false,peutXR:false,dispo:false,luma:.5,yaw:0},$=id=>document.getElementById(id);let flux=null,video=null,tex=null,fond=null,halo=null,refT=0,attente=false;
  const dir=new V(0,-.06,-1).normalize(),q=new Q4(),qv=new Q4(),tour={v:.28},P0=new V(),tmp=new V(),eul=new THREE.Euler();let r=8,r0=8,lent=0;
  /* ---- disponible ? un contexte sûr, une caméra, et dans Claude l'accord de l'appli ---- */
  o.verifier=async()=>{let ok=!!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia);o.peutXR=false;if(!window.claude)try{o.peutXR=!!await navigator.xr?.isSessionSupported?.('immersive-ar');}catch{}
    if(ok&&window.claude?.use){ok=false;try{const p=await window.claude.use('permissions'),s=await p?.state?.('camera');ok=!!s&&s!=='unavailable';}catch{}}o.dispo=ok||o.peutXR;G.maj();return o.dispo;};
  /* ---- le fond : la vidéo, recadrée pour remplir l'écran, sans passer par les réglages de l'image ---- */
  const Ufond={t:{value:null},s:{value:new THREE.Vector2(1,1)}};
  function monter(){fond??=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:Ufond,vertexShader:'varying vec2 u;uniform vec2 s;void main(){u=(uv-.5)*s+.5;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}'}));fond.frustumCulled=false;fond.renderOrder=-10;fond.visible=true;
    // la lueur de l'eau sur la table
    halo??=(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(9,6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:G.radial,transparent:true,opacity:.13,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.renderOrder=-5;return m;})();
    halo.material.color.copy(U.uWaterTop.value).lerp(new THREE.Color(1,1,1),.25);scene.add(fond,halo);}

  /* ================= les capteurs =================
     Trois sources, car aucune n'est sûre partout : A l'orientation calculée par le téléphone, C la même avec la boussole,
     B le gyroscope intégré ici et redressé par la pesanteur. A d'abord ; si elle se tait ou se fige alors que le gyroscope tourne, B prend le relais. */
  const q1=new Q4(-Math.SQRT1_2,0,0,Math.SQRT1_2),q0=new Q4(),Z=new V(0,0,1),Y=new V(0,1,0),qa=new Q4(),qc=new Q4(),qb=new Q4(),dq=new Q4(),h=new V(),w=new V();
  const C=o.capteurs={source:'',A:0,B:0,C:0,gyro:false,debut:0,premier:0,tourneA:0,tourneB:0};let tB=0,poseB=false,aA=null,bT=0;
  const angle=()=>((screen.orientation?.angle??window.orientation??0)-(lay.rot&&!o.xr?-90:0))*rad;
  const euler=(e,Q)=>{eul.set(e.beta*rad,(e.alpha||0)*rad,-e.gamma*rad,'YXZ');return Q.setFromEuler(eul).multiply(q1);};
  const lireA=e=>{if(e.beta==null||e.gamma==null||!isFinite(e.beta))return;C.A++;euler(e,qa);if(aA)C.tourneA+=aA.angleTo(qa);aA=(aA||new Q4()).copy(qa);},lireC=e=>{if(e.beta==null||!isFinite(e.beta))return;C.C++;euler(e,qc);};
  function lireB(e){const a=e.accelerationIncludingGravity,g=e.rotationRate,t=e.timeStamp||performance.now(),dt=clamp((t-tB)/1000,0,.1);tB=t;if(!a||a.x==null)return;C.B++;
    h.set(a.x,a.y,a.z);const n=h.length();if(n<2)return;h.divideScalar(n);
    if(!poseB){poseB=true;qb.setFromUnitVectors(h,Y);return;}
    if(g&&g.alpha!=null&&isFinite(g.alpha)&&(g.alpha||g.beta||g.gamma)){C.gyro=true;w.set(g.alpha,g.beta||0,g.gamma||0).multiplyScalar(rad);const v=w.length()*dt;if(v>1e-6){qb.multiply(dq.setFromAxisAngle(w.normalize(),v));C.tourneB+=v;}}
    // la pesanteur remet l'horizon droit, doucement : jamais pendant une secousse
    w.copy(h).applyQuaternion(qb);const k=C.gyro?(Math.abs(n-9.81)<1.2?.02:0):.14;if(k){dq.setFromUnitVectors(w,Y);q0.identity().slerp(dq,k);qb.premultiply(q0);}qb.normalize();}
  const inscrire=on=>{for(const[k,f]of[['deviceorientation',lireA],['deviceorientationabsolute',lireC],['devicemotion',lireB]])on?addEventListener(k,f):removeEventListener(k,f);};
  function ecouter(on){inscrire(on);if(on){Object.assign(C,{source:'',A:0,B:0,C:0,gyro:false,debut:performance.now(),premier:0,tourneA:0,tourneB:0});poseB=false;aA=null;tB=0;bT=0;}}
  // choisit la source, et recale la télé quand elle change : rien ne doit sauter à l'image
  function capter(dt){const t=(performance.now()-C.debut)/1000;let s=C.source;
    if((bT+=dt)>.4){// un peu de recul : le gyroscope a tourné, l'orientation annoncée n'a pas bougé
      if(s==='A'&&C.gyro&&C.tourneB>.05&&C.tourneA<C.tourneB*.15)s='B';C.tourneA=C.tourneB=0;bT=0;}
    if(!s)s=C.A>2?'A':t>.5&&C.gyro?'B':t>.9&&C.C>2?'C':t>1.2&&C.B>4?'B':'';
    if(!s){if(t>2.5&&!C.averti){C.averti=1;say('Ce navigateur ne donne pas les mouvements du téléphone : l\'aquarium suit l\'écran',5);}return;}
    const Q=s==='A'?qa:s==='B'?qb:qc;qv.copy(Q).multiply(q0.setFromAxisAngle(Z,-angle()));
    if(s!==C.source){const e=C.source||C.bouge?ou():null;C.source=s;C.premier||=Math.round(t*1000);q.copy(qv);viser(e?e.x:0,e?e.y:-.06);}
    else q.slerp(qv,1-Math.exp(-dt*24));}
  o.lire=e=>{lireA(e);};
  // en attendant les capteurs, on suppose un téléphone tenu un peu penché
  const plat=()=>{qv.setFromEuler(eul.set(-.2,0,0,'YXZ'));q.copy(qv);};
  const champ=()=>{const v=video,W=G.IW(),H=G.IH(),w=v?.videoWidth||W,h=v?.videoHeight||H,s=Math.max(W/w,H/h),f=Math.max(w,h)/2/Math.tan(LONG/2),hv=(lay.rot?W:H)/s;Ufond.s.value.set(W/s/w,H/s/h);return 2*Math.atan(hv/2/f)*180/Math.PI;};
  // place la télé là où pointe un endroit de l'image (de -1 à 1)
  function viser(x,y){const t=Math.tan(cam.fov*Math.PI/360);dir.set(x*t*cam.aspect,y*t,-1).normalize().applyQuaternion(q);const e=clamp(dir.y,-.86,.3),k=Math.sqrt(Math.max(.02,1-e*e))/(Math.hypot(dir.x,dir.z)||1);dir.set(dir.x*k,e,dir.z*k);o.yaw=Math.atan2(-dir.x,-dir.z);}
  const taille=()=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(D.halfW/(t*cam.aspect*.66),D.halfH/(t*.62));};
  // l'image de la télé à l'écran, de -1 à 1
  const ou=()=>{tmp.copy(dir).applyQuaternion(q0.copy(q).invert());const t=Math.tan(cam.fov*Math.PI/360);return tmp.z>-.05?null:{x:-tmp.x/tmp.z/t/cam.aspect,y:-tmp.y/tmp.z/t};};

  /* ================= WebXR =================
     On garde le moteur du jeu tel quel : à chaque image, la position du téléphone est lue, convertie en unités du jeu, et donnée à sa caméra.
     m : largeur de la télé en mètres ; A : où elle est posée ; pose : elle a trouvé sa table */
  const X=o.X={s:null,m:.42,A:new V(0,-.45,-1.1),pose:false,t:0,vu:null,calme:0,photo:null,pertes:0,images:0,photoOk:false};let coucheXR=null,ref=null,hit=null,doigtsXR=null,lien=null,cible=null,texCam=null;const cibles=new Map(),nue=new THREE.Scene();
  const unite=()=>X.m/(2*D.halfW);
  async function entrerXR(){const s=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['dom-overlay','hit-test'],optionalFeatures:['camera-access'],domOverlay:{root:$('app')}});
    try{try{await gl.makeXRCompatible?.();}catch{}coucheXR=new XRWebGLLayer(s,gl,{alpha:true,depth:true,antialias:true,framebufferScaleFactor:clamp(ren.getPixelRatio()/(devicePixelRatio||1)*1.25,.5,1)});s.updateRenderState({baseLayer:coucheXR,depthNear:.05,depthFar:40});
      ref=await s.requestReferenceSpace('local');const v=await s.requestReferenceSpace('viewer');hit=await s.requestHitTestSource({space:v});try{doigtsXR=await s.requestHitTestSourceForTransientInput?.({profile:'generic-touchscreen'})||null;}catch{doigtsXR=null;}}
    catch(e){s.end().catch(()=>{});throw e;}
    try{lien=window.XRWebGLBinding?new XRWebGLBinding(s,gl):null;}catch{lien=null;}
    Object.assign(X,{s,pose:false,t:0,vu:null,calme:0,photo:null,pertes:0,images:0,photoOk:false});X.A.set(0,-.45,-1.1);X.m=.42;tour.v=0;o.xr=o.on=true;monter();fond.visible=false;
    cible=new THREE.WebGLRenderTarget(coucheXR.framebufferWidth,coucheXR.framebufferHeight,{colorSpace:THREE.SRGBColorSpace,depthBuffer:true});cible.isXRRenderTarget=true;
    s.addEventListener('end',()=>{if(X.s!==s)return;X.s=null;fin();});G.change(true);say('Montre une table ou le sol, en bougeant doucement le téléphone',6);s.requestAnimationFrame(image);}
  const vraie=m=>m[5]>.8;// une surface à plat, pas un mur
  function image(t,f){const s=X.s;if(!s)return;s.requestAnimationFrame(image);const p=f.getViewerPose(ref);X.images++;if(!p){X.pertes++;return;}const v=p.views[0],T=v.transform;X.vp=coucheXR.getViewport(v);X.v=v;X.t+=1/60;
    tmp.set(T.position.x,T.position.y,T.position.z);q.set(T.orientation.x,T.orientation.y,T.orientation.z,T.orientation.w);X.tel=(X.tel||new V()).copy(tmp);
    // la table : dès que le point visé reste au même endroit, la télé s'y pose toute seule
    if(!X.pose){const R=f.getHitTestResults(hit)[0]?.getPose(ref);if(R&&vraie(R.transform.matrix)){h.set(R.transform.position.x,R.transform.position.y,R.transform.position.z);const d=h.distanceTo(tmp);if(d>.2&&d<5){const ecart=X.vu?h.distanceTo(X.A):9;X.vu=(X.vu||new V()).copy(h);X.A.lerp(h,ecart>.5?1:.2);X.calme=ecart<.07?X.calme+1:0;face();if(X.calme>34){X.pose=true;X.A.copy(h);snd.win();buzz([15,40,20]);say('Posée ! Tourne autour, approche-toi. Un doigt la déplace, deux changent sa taille',5);}}}
      else if(!X.vu){h.set(0,0,-1).applyQuaternion(q);X.A.copy(tmp).addScaledVector(h,1.1);X.A.y-=.3;face();}}
    // un doigt qui glisse : la surface sous le doigt, sinon le même plan
    else if(d0?.n===1&&d0.g){let ok=false;if(doigtsXR)for(const r of f.getHitTestResultsForTransientInput(doigtsXR)){const P=r.results[0]?.getPose(ref);if(P&&vraie(P.transform.matrix)){h.set(P.transform.position.x,P.transform.position.y,P.transform.position.z);if(h.distanceTo(tmp)<6){X.A.lerp(h,.4);ok=true;}break;}}
      if(!ok){const m=v.projectionMatrix;h.set((d0.x/innerWidth*2-1+m[8])/m[0],(1-d0.y/innerHeight*2+m[9])/m[5],-1).applyQuaternion(q);const k=(X.A.y-tmp.y)/h.y;if(k>.1&&k*h.length()<6){h.multiplyScalar(k).add(tmp);X.A.lerp(h,.4);}}}
    G.image(t);if(X.photo&&!X.attendu)cliche(v);else if(lien&&v.camera&&X.images%90===45)eclairer(v);}
  const face=()=>{o.yaw=Math.atan2(X.tel.x-X.A.x,X.tel.z-X.A.z);};
  // ce que la caméra du jeu doit voir : la position du téléphone, ramenée aux unités du jeu autour de la télé
  function poserXR(){const u=unite(),m=X.v.projectionMatrix,n=.35,f=260;cam.quaternion.copy(q);cam.position.copy(X.tel).sub(X.A).divideScalar(u);cam.position.y+=G.sol();const E=cam.projectionMatrix.fromArray(m).elements;E[10]=-(f+n)/(f-n);E[14]=-2*f*n/(f-n);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.fov=2*Math.atan(1/m[5])*180/Math.PI;cam.aspect=m[5]/m[0];halo.position.set(0,G.sol()+.012,.4);}
  // dessine dans l'image que le téléphone pose par-dessus la pièce
  o.peindre=f=>{ren.setRenderTargetFramebuffer(cible,coucheXR.framebuffer);const v=X.vp;cible.viewport.set(v.x,v.y,v.width,v.height);cible.scissor.copy(cible.viewport);ren.setRenderTarget(cible);ren.setClearColor(0,0);f();ren.setRenderTarget(null);};
  /* ---- la photo : l'image de la caméra, puis la scène par-dessus, dans une toile à part ---- */
  const prise=v=>{if(!lien||!v.camera)return null;const T=lien.getCameraImage(v.camera);if(!T)return null;texCam??=new THREE.Texture();texCam.colorSpace=THREE.NoColorSpace;texCam.minFilter=texCam.magFilter=THREE.LinearFilter;texCam.generateMipmaps=false;ren.properties.get(texCam).__webglTexture=T;return texCam;};
  function rendre(w,h,avec){const id=w+'x'+h;let c=cibles.get(id);if(!c){c=new THREE.WebGLRenderTarget(w,h,{samples:w>64?4:0,colorSpace:THREE.SRGBColorSpace});c.texture.internalFormat='RGBA8';c.isXRRenderTarget=true;cibles.set(id,c);}
    const F=Ufond.t.value;Ufond.s.value.set(1,1);Ufond.t.value=texCam;ren.setRenderTarget(c);ren.setClearColor(0,1);
    // la pièce seule se dessine dans une scène nue : toucher aux lampes de l'aquarium referait tous ses programmes
    if(avec){fond.visible=true;G.peindre();}else{if(!nue.children.length){const m=new THREE.Mesh(fond.geometry,fond.material);m.frustumCulled=false;nue.add(m);}ren.render(nue,cam);}
    const u=new Uint8Array(w*h*4);ren.readRenderTargetPixels(c,0,0,w,h,u);ren.setRenderTarget(null);fond.visible=false;Ufond.t.value=F;return u;}
  function cliche(v){const f=X.photo;X.photo=null;let u=null,w=0,h=0;try{if(prise(v)){const c=v.camera,k=Math.min(1,1024/Math.max(c.width,c.height));w=Math.round(c.width*k);h=Math.round(c.height*k);u=rendre(w,h,true);X.photoOk=true;}}catch(e){console.warn('photo de la pièce',e);}f(u&&{u,w,h});}
  // la photo part à l'image suivante, quand la caméra est lisible ; null si Chrome n'a pas donné l'accès
  o.photo=()=>new Promise(f=>{X.photo=f;setTimeout(()=>{if(X.photo===f){X.photo=null;f(null);}},1500);});
  function eclairer(v){try{if(!prise(v))return;const u=rendre(16,12,false);teinter(u);}catch{}}

  /* ================= entrer, sortir ================= */
  o.entrer=async()=>{if(o.on||attente)return;attente=true;
    if(o.peutXR)try{await entrerXR();attente=false;return;}catch(e){o.on=o.xr=false;X.s=null;o.refus=String(e?.message||e?.name||e).slice(0,120);if(e?.name==='NotAllowedError'){attente=false;say('Autorise la réalité augmentée pour poser l\'aquarium dans ta pièce',4.5);return;}o.peutXR=false;}
    // l'accès aux mouvements d'abord, tant que le toucher compte encore ; la caméra ensuite, pour ne pas poser deux questions à la fois
    const accords=[];for(const E of['DeviceOrientationEvent','DeviceMotionEvent'])try{const p=window[E]?.requestPermission?.();if(p)accords.push(p.then(r=>{(o.accords??={})[E]=r;},e=>{(o.accords??={})[E]=String(e?.name||e);}));}catch{}
    if(accords.length)await Promise.race([Promise.allSettled(accords),new Promise(f=>setTimeout(f,20000))]);
    try{flux=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});}
    catch(e){attente=false;say(e?.name==='NotFoundError'?'Pas d\'appareil photo sur cet appareil':window.claude?'La caméra n\'est pas disponible ici : essaie la version web':'Autorise la caméra pour poser l\'aquarium dans ta pièce',4.5);if(e?.name==='NotFoundError'||window.claude){o.dispo=false;G.maj();}return;}
    video=document.createElement('video');video.playsInline=true;video.muted=true;video.srcObject=flux;try{await video.play();}catch{}attente=false;if(!G.pret()){couper();return;}
    demarrer();
};
  function demarrer(){tex=video?new THREE.VideoTexture(video):tex;if(tex){tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.colorSpace=THREE.NoColorSpace;}Ufond.t.value=tex;monter();o.on=true;tour.v=.28;C.bouge=C.averti=0;plat();cam.fov=champ();cam.updateProjectionMatrix();r=r0=taille();viser(0,-.06);
    ecouter(true);G.change(true);snd.win();say('Glisse pour la déplacer, pince pour la taille, tourne à deux doigts',5);}
  // pour les essais : une image fixe à la place de la caméra
  o.essai=c=>{video=null;tex=new THREE.CanvasTexture(c);demarrer();if(tex.image)video={videoWidth:c.width,videoHeight:c.height,readyState:4};};
  const couper=()=>{flux?.getTracks().forEach(t=>t.stop());flux=null;if(video?.srcObject)video.srcObject=null;video=null;};
  function fin(){if(o.on)o.vu=o.bilan();couper();if(!o.on)return;o.on=false;ecouter(false);X.photo?.(null);X.photo=null;if(o.xr){o.xr=false;hit=doigtsXR=lien=null;cible?.dispose();cible=null;for(const c of cibles.values())c.dispose();cibles.clear();coucheXR=null;ren.setRenderTarget(null);ren.setClearColor(0,1);}
    scene.remove(fond,halo);tex?.dispose();tex=null;Ufond.t.value=null;G.change(false);}
  o.sortir=()=>{const s=X.s;if(s){X.s=null;s.end().catch(()=>{});}fin();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&o.on&&flux)o.sortir();});
  /* ---- la caméra du jeu prend la place de celle du téléphone ---- */
  o.poser=dt=>{if(o.xr){poserXR();return;}const f=champ();if(Math.abs(f-cam.fov)>.05){cam.fov=f;cam.updateProjectionMatrix();}capter(dt);lent+=((r-lent)*(1-Math.exp(-dt*12)))||0;if(!(lent>1))lent=r;
    P0.set(0,(D.bot+D.topY)/2,0);cam.quaternion.copy(q);cam.position.copy(P0).addScaledVector(dir,-lent);halo.position.set(0,D.bot+.012,.4);
    // l'éclairage de la pièce : la télé s'assombrit avec elle
    if((refT-=dt)<0){refT=.5;mesurer();}};
  o.lacet=()=>o.yaw+tour.v;
  const cv=document.createElement('canvas');cv.width=16;cv.height=12;const cx=cv.getContext('2d',{willReadFrequently:true}),teinte=o.teinte=new THREE.Color(1,1,1);let lisse=.5;
  function teinter(d){let a=0,b=0,c=0;for(let i=0;i<d.length;i+=4){a+=d[i];b+=d[i+1];c+=d[i+2];}const n=d.length/4*255;a/=n;b/=n;c/=n;lisse+=(a*.3+b*.59+c*.11-lisse)*.35;o.luma=lisse;const m=Math.max(a,b,c,.05);teinte.lerp(new THREE.Color(a/m,b/m,c/m),.35);}
  function mesurer(){const s=video?.srcObject?video:tex?.image;if(!s||video?.srcObject&&video.readyState<2)return;try{cx.drawImage(s,0,0,16,12);teinter(cx.getImageData(0,0,16,12).data);}catch{}}
  o.expo=()=>lerp(.6,1.14,clamp((lisse-.06)/.5,0,1));
  /* ---- les doigts : un pour déplacer, deux pour la taille et l'orientation ---- */
  let d0=null;const large=k=>{if(o.xr)X.m=clamp(X.m/k,.1,2.2);else r=clamp(r*k,r0*.38,r0*4.5);};
  o.geste=(ph,pts)=>{if(ph!=='bouge'){d0=pts?.length===1?{n:1,x:pts[0].x,y:pts[0].y,g:0}:null;return;}C.bouge=1;
    if(pts.length===1){const p=pts[0];if(o.xr){d0={n:1,x:p.x,y:p.y,g:1};return;}const e=ou();if(d0?.n===1&&e)viser(e.x+(p.x-d0.x)/G.VW()*2,e.y-(p.y-d0.y)/G.VH()*2);d0={n:1,x:p.x,y:p.y};}
    else if(pts.length>1){const[a,b]=pts,l=Math.hypot(a.x-b.x,a.y-b.y)||1,g=Math.atan2(b.y-a.y,b.x-a.x);if(d0?.n===2){large(d0.l/l);let e=g-d0.g;e=Math.atan2(Math.sin(e),Math.cos(e));tour.v-=e;}d0={n:2,l,g};}};
  o.molette=k=>large(k);
  o.tourner=a=>{tour.v+=a;};
  o.etat=()=>({r,r0,dir:dir.toArray(),q:q.toArray(),fov:cam.fov,gyro:!!C.source,source:C.source,ou:ou(),A:X.A.toArray(),m:X.m,pose:X.pose});
  // pour le rapport de mesure
  o.bilan=()=>({chemin:o.xr?'WebXR':o.on?'capteurs':'',webxr_possible:o.peutXR,refus_webxr:o.refus||null,...(o.xr?{posee:X.pose,images_sans_position:X.pertes,images:X.images,camera_lisible:X.photoOk||!!X.v?.camera,toile:[coucheXR?.framebufferWidth,coucheXR?.framebufferHeight]}:{source:({A:'orientation du téléphone',B:C.gyro?'gyroscope et pesanteur':'pesanteur seule',C:'boussole'})[C.source]||'aucune',evenements_par_s:{orientation:hz(C.A),mouvement:hz(C.B),boussole:hz(C.C)},gyroscope:C.gyro,accords:o.accords||null,premier_signal_ms:C.premier,video:[video?.videoWidth||0,video?.videoHeight||0]})});const hz=n=>Math.round(n/Math.max(.1,(performance.now()-C.debut)/1000));
  return o;
}
