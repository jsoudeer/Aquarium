// Réalité augmentée, version expérience : l'image de la caméra derrière la télé, posée à plat dans la pièce.
// Pas de bibliothèque : la caméra du navigateur, le capteur d'orientation du téléphone et un peu de géométrie. Marche dans Chrome comme dans Firefox.
// La télé reste à sa place quand on tourne le téléphone ; elle ne suit pas les pas, faute de repérer la table (ce que seul WebXR sait faire, dans Chrome).
// Rien ne quitte l'appareil : l'image n'est lue que pour l'affichage, et pour la photo quand on déclenche.
import * as THREE from 'three';
import {D} from './tele.js';
const V=THREE.Vector3,Q4=THREE.Quaternion,LONG=66*Math.PI/180;// champ d'un appareil photo de téléphone, sur son grand côté
export function makeRA(G){
  const{scene,cam,tank,U,ren,lay,clamp,lerp,say,snd,buzz}=G,o={on:false,dispo:false,luma:.5,yaw:0},$=id=>document.getElementById(id);let flux=null,video=null,tex=null,fond=null,halo=null,gyro=null,vuGyro=false,refT=0,attente=false;
  const dir=new V(0,-.06,-1).normalize(),q=new Q4(),qv=new Q4(),tour={v:.28},P0=new V(),tmp=new V(),eul=new THREE.Euler();let r=8,r0=8,lent=0;
  /* ---- disponible ? un contexte sûr, une caméra, et dans Claude l'accord de l'appli ---- */
  o.verifier=async()=>{let ok=!!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia);if(ok&&window.claude?.use){ok=false;try{const p=await window.claude.use('permissions'),s=await p?.state?.('camera');ok=!!s&&s!=='unavailable';}catch{}}o.dispo=ok;G.maj();return ok;};
  /* ---- le fond : la vidéo, recadrée pour remplir l'écran, sans passer par les réglages de l'image ---- */
  const Ufond={t:{value:null},s:{value:new THREE.Vector2(1,1)}};
  function monter(){fond??=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:Ufond,vertexShader:'varying vec2 u;uniform vec2 s;void main(){u=(uv-.5)*s+.5;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}'}));fond.frustumCulled=false;fond.renderOrder=-10;
    // la lueur de l'eau sur la table
    halo??=(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(9,6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:G.radial,transparent:true,opacity:.13,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.renderOrder=-5;return m;})();
    halo.material.color.copy(U.uWaterTop.value).lerp(new THREE.Color(1,1,1),.25);scene.add(fond,halo);}
  /* ---- le capteur : l'orientation du téléphone dans la pièce, la gravité vers le bas ---- */
  const q1=new Q4(-Math.SQRT1_2,0,0,Math.SQRT1_2),q0=new Q4(),Z=new V(0,0,1),rad=Math.PI/180;
  const angle=()=>(screen.orientation?.angle??window.orientation??0)*rad;
  function lire(e){if(e.beta==null||e.gamma==null)return;eul.set(e.beta*rad,(e.alpha||0)*rad,-e.gamma*rad,'YXZ');qv.setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(Z,-angle()));if(lay.rot)qv.multiply(q0.setFromAxisAngle(Z,-Math.PI/2));
    if(!vuGyro){vuGyro=true;q.copy(qv);viser(0,-.06);}}
  o.lire=lire;
  // sans capteur, on suppose un téléphone tenu un peu penché
  const plat=()=>{qv.setFromEuler(eul.set(-.2,0,0,'YXZ'));q.copy(qv);};
  const champ=()=>{const v=video,W=G.IW(),H=G.IH(),w=v?.videoWidth||W,h=v?.videoHeight||H,s=Math.max(W/w,H/h),f=Math.max(w,h)/2/Math.tan(LONG/2),hv=(lay.rot?W:H)/s;Ufond.s.value.set(W/s/w,H/s/h);return 2*Math.atan(hv/2/f)*180/Math.PI;};
  // place la télé là où pointe un endroit de l'image (de -1 à 1)
  function viser(x,y){const t=Math.tan(cam.fov*Math.PI/360);dir.set(x*t*cam.aspect,y*t,-1).normalize().applyQuaternion(q);const e=clamp(dir.y,-.86,.3),k=Math.sqrt(Math.max(.02,1-e*e))/(Math.hypot(dir.x,dir.z)||1);dir.set(dir.x*k,e,dir.z*k);o.yaw=Math.atan2(-dir.x,-dir.z);}
  const taille=()=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(D.halfW/(t*cam.aspect*.66),D.halfH/(t*.62));};
  // l'image de la télé à l'écran, de -1 à 1
  const ou=()=>{tmp.copy(dir).applyQuaternion(q0.copy(q).invert());const t=Math.tan(cam.fov*Math.PI/360);return tmp.z>-.05?null:{x:-tmp.x/tmp.z/t/cam.aspect,y:-tmp.y/tmp.z/t};};
  /* ---- entrer, sortir ---- */
  o.entrer=async()=>{if(o.on||attente)return;attente=true;
    // la demande d'accès au capteur doit partir du même toucher, avant la caméra
    try{const p=window.DeviceOrientationEvent?.requestPermission?.();p?.catch?.(()=>{});}catch{}
    try{flux=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});}
    catch(e){attente=false;say(e?.name==='NotFoundError'?'Pas d\'appareil photo sur cet appareil':window.claude?'La caméra n\'est pas disponible ici : essaie la version web':'Autorise la caméra pour poser l\'aquarium dans ta pièce',4.5);if(e?.name==='NotFoundError'||window.claude){o.dispo=false;G.maj();}return;}
    video=document.createElement('video');video.playsInline=true;video.muted=true;video.srcObject=flux;try{await video.play();}catch{}attente=false;if(!G.pret()){couper();return;}
    demarrer();};
  function demarrer(){tex=video?new THREE.VideoTexture(video):tex;if(tex){tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.colorSpace=THREE.NoColorSpace;}Ufond.t.value=tex;monter();o.on=true;vuGyro=false;tour.v=.28;plat();cam.fov=champ();cam.updateProjectionMatrix();r=r0=taille();viser(0,-.06);
    gyro=lire;addEventListener('deviceorientation',gyro);G.change(true);snd.win();say('Glisse pour la déplacer, pince pour la taille, tourne à deux doigts',5);}
  // pour les essais : une image fixe à la place de la caméra
  o.essai=c=>{video=null;tex=new THREE.CanvasTexture(c);demarrer();if(tex.image)video={videoWidth:c.width,videoHeight:c.height,readyState:4};};
  const couper=()=>{flux?.getTracks().forEach(t=>t.stop());flux=null;if(video?.srcObject)video.srcObject=null;video=null;};
  o.sortir=()=>{couper();if(!o.on)return;o.on=false;removeEventListener('deviceorientation',gyro);scene.remove(fond,halo);tex?.dispose();tex=null;Ufond.t.value=null;G.change(false);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&o.on&&flux)o.sortir();});
  /* ---- la caméra du jeu prend la place de celle du téléphone ---- */
  o.poser=dt=>{const f=champ();if(Math.abs(f-cam.fov)>.05){cam.fov=f;cam.updateProjectionMatrix();}if(vuGyro)q.slerp(qv,1-Math.exp(-dt*22));lent+=((r-lent)*(1-Math.exp(-dt*12)))||0;if(!(lent>1))lent=r;
    P0.set(0,(D.bot+D.topY)/2,0);cam.quaternion.copy(q);cam.position.copy(P0).addScaledVector(dir,-lent);halo.position.set(0,D.bot+.012,.4);
    // l'éclairage de la pièce : la télé s'assombrit avec elle
    if((refT-=dt)<0){refT=.5;mesurer();}};
  o.lacet=()=>o.yaw+tour.v;
  const cv=document.createElement('canvas');cv.width=16;cv.height=12;const cx=cv.getContext('2d',{willReadFrequently:true}),teinte=o.teinte=new THREE.Color(1,1,1);let lisse=.5;
  function mesurer(){const s=video?.srcObject?video:tex?.image;if(!s||video?.srcObject&&video.readyState<2)return;try{cx.drawImage(s,0,0,16,12);const d=cx.getImageData(0,0,16,12).data;let a=0,b=0,c=0;for(let i=0;i<d.length;i+=4){a+=d[i];b+=d[i+1];c+=d[i+2];}const n=d.length/4*255;a/=n;b/=n;c/=n;const l=a*.3+b*.59+c*.11;lisse+=(l-lisse)*.35;o.luma=lisse;const m=Math.max(a,b,c,.05);teinte.lerp(new THREE.Color(a/m,b/m,c/m),.35);}catch{}}
  o.expo=()=>lerp(.6,1.14,clamp((lisse-.06)/.5,0,1));
  /* ---- les doigts : un pour déplacer, deux pour la taille et l'orientation ---- */
  let d0=null;
  o.geste=(ph,pts)=>{if(ph!=='bouge'){d0=pts?.length===1?{n:1,x:pts[0].x,y:pts[0].y}:null;return;}
    if(pts.length===1){const p=pts[0],e=ou();if(d0?.n===1&&e){viser(e.x+(p.x-d0.x)/G.VW()*2,e.y-(p.y-d0.y)/G.VH()*2);}d0={n:1,x:p.x,y:p.y};}
    else if(pts.length>1){const[a,b]=pts,l=Math.hypot(a.x-b.x,a.y-b.y)||1,g=Math.atan2(b.y-a.y,b.x-a.x);if(d0?.n===2){r=clamp(r*d0.l/l,r0*.38,r0*4.5);let e=g-d0.g;e=Math.atan2(Math.sin(e),Math.cos(e));tour.v-=e;}d0={n:2,l,g};}};
  o.molette=k=>{r=clamp(r*k,r0*.38,r0*4.5);};
  o.tourner=a=>{tour.v+=a;};
  o.etat=()=>({r,r0,dir:dir.toArray(),q:q.toArray(),fov:cam.fov,gyro:vuGyro,ou:ou()});
  return o;
}
