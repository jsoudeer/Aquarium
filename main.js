import * as THREE from 'three';
import {Finish,Probe} from './post.js';
import {enseignes} from './grille.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {W,H,COLS,ROWS,SPECIES,ACCS,sheet,portrait,hdSheet,HS,icon,EVO,base,MOTIFS,genes} from './art.js';
import {makeVie,besoinEp,humeur,rangDe,seuil,titre,SEUIL,DUOS,DOUBLES,COMPAGNONS,CALME,jourN} from './vie.js';
import {LIST,MAXT,AMB,DUR,PRIME,RESERVE,PALIER,PLAFOND,niveaux,paliers,makeGames} from './jeux.js';
import {makeCarnet} from './carnet.js';
import {makeCoach} from './coach.js';
import {makeConseils} from './conseils.js';
import {TOYS,makeToys,dorer2} from './objets.js';
import {INSTANTS,makeInstants} from './instants.js';
import {makeRA} from './ra.js';
import {makeSons,PARTITION} from './sons.js';
import {MONDES,ORDRE,VOEU,VISITE,oeufsDe,natifs,etatMonde} from './mondes.js';
import {makeEvenement} from './evenements.js';
import {makePose} from './pose.js';
import {finir,LOCAL,uid,emballer,deballer,resume,fusion,makeNuage,rangeClaude,rangeServeur,nouveauCode,codeNet,tenirLivre} from './sauvegarde.js';
import {grand,fretin} from './grand.js';
import {makeFx} from './effets.js';
import {makeDebug,VERSION} from './debug.js';
import {buildDecor,lerp,clamp,smooth} from './decor.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {buildTele,SKINS,SIZES,D,setSize,makeEnv,span,extX,glassZ,sideX,dosZ,frontZ,LEVELGL,YB,LEVEL,setFin} from './tele.js';

const $=id=>document.getElementById(id),V=THREE.Vector3,rand=(a,b)=>a+Math.random()*(b-a),pick=l=>l[Math.floor(Math.random()*l.length)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,manual=!!window.__manual;

/* ---------- partie sauvegardée ---------- */
const KEY='aquarium-poche';
const noel=new Date().getMonth()===11;
const fresh=()=>({v:7,land:null,treats:{piment:1,gateau:1,petillant:1},tips:{},acc:['bonnet'],obj:{},size:1,view:1,night:false,music:false,egg:0,day:null,coins:40,next:5,skin:0,best:{},mo:['nature','jouet'],owned:[0,1,3,7],pending:null,fish:[
  {id:1,sp:0,adult:true,love:100,shown:true},{id:2,sp:1,adult:false,love:55,shown:true},{id:3,sp:3,adult:true,love:100,shown:true},{id:4,sp:7,adult:false,love:20,shown:true}]});
let S=fresh(),gift=false,news=false,news5=false,news6=false;
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.fish)){S=Object.assign(fresh(),d);if(!d.mo)S.mo=[...ORDRE];
  if((d.v|0)<4)news=true;if((d.v|0)<5)news5=true;if((d.v|0)<6)news6=true;S.v=7;S.treats=d.treats||{piment:1,gateau:1,petillant:1};
  if((d.v|0)<3){gift=true;S.obj={neige:true};if(noel)S.skin=3;const f=S.fish.find(f=>f.shown&&f.adult)||S.fish[0];if(f&&!f.hat)f.hat='bonnet';}
  if(!d.v){for(const sp of[3,7])if(!d.fish.some(f=>f.sp===sp)){S.fish.push({id:S.next++,sp,adult:sp===3,love:sp===3?100:0,shown:true});if(!S.owned.includes(sp))S.owned.push(sp);}}}}catch{}
// une forme que cette version ne connaît pas redevient l'évolution d'origine
const connus=S=>{for(const f of S.fish)if(!SPECIES[f.sp])f.sp=SPECIES[EVO+base(f.sp)]?EVO+base(f.sp):0;};connus(S);
// parties limitées à une minute : les anciens records, parfois faits en dix minutes, sont mis de côté
if(!S.jv){S.jv=1;S.anciens=S.best;S.best=S.best?.course?{course:S.best.course}:{};}
S.skin=clamp(S.skin|0,0,SKINS.length-1);if(!S.mo.includes(SKINS[S.skin].id))S.skin=0;delete S.vis;S.size=clamp(S.size|0||1,1,3);S.view=clamp(S.view|0||S.size,1,S.size);
// ?pose=1 : raccourci de l'appli installée ; ?pose=2 : petite fenêtre qui regarde la partie sans l'enregistrer
const PO=+(new URLSearchParams(location.search).get('pose')||0);
const save=()=>{if(PO===2)return;{const n=vie?vie.now():Date.now();S.vu=Math.max(S.vu||0,n);if(S.vu>n+2592e5)S.vu=n;}S.app??=uid();tenirLivre(S);try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}};

let vie=null,coach=null,conseils=null,instants=null,ra=null;
/* ---------- son, tout en synthèse ---------- */
// tous les bruits et la musique passent par une même sortie, réglée par le volume (0 à 10, 0 coupe tout)
let AC=null,OUT=null,vol=8;try{const v=localStorage.getItem(KEY+'-volume');vol=v!==null?clamp(+v||0,0,10):localStorage.getItem(KEY+'-muet')==='1'?0:8;}catch{}let mute=!vol;
const setVol=v=>{vol=v;mute=!v;if(OUT)OUT.gain.setTargetAtTime((v/8)**1.7,AC.currentTime,.02);try{localStorage.setItem(KEY+'-volume',v);}catch{}};
const sons=makeSons({monde:()=>SKINS[S.skin].id,muet:()=>mute});sons.loin=()=>!!poser?.win;const {tone,hiss,snd}=sons,music={set:on=>sons.musique(!!on)};
const buzz=n=>{if(S.vib===false)return;try{navigator.vibrate?.(n);}catch{}};
addEventListener('pointerdown',()=>{try{if(!OUT){AC=new (window.AudioContext||window.webkitAudioContext)();OUT=AC.sortie=AC.createGain();OUT.gain.value=(vol/8)**1.7;OUT.connect(AC.destination);sons.brancher(AC,OUT);}AC.resume();}catch{}},{capture:true});

document.addEventListener('visibilitychange',()=>{if(AC&&!window.__pose&&!poser?.win)document.hidden?AC.suspend():AC.resume();});

/* ---------- rendu ---------- */
// image opaque : le navigateur n'a pas à la mélanger avec le fond de la page. Seule l'appli de bureau peut poser l'aquarium sans rien autour
const SOURIS=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(S.q==='max')S.q=0;if(S.q==='eco')S.q=6;if(S.autoV!==2){for(const k in S.auto||{})S.auto[k]=S.auto[k]>4?Math.min(8,S.auto[k]+1):Math.min(3,S.auto[k]);S.autoV=2;}
const cv0=document.createElement('canvas'),lisse=!Object.values(S.auto||{}).some(k=>k>7)&&!(S.q>7),gl0=cv0.getContext('webgl2',{alpha:SOURIS&&!!window.claude,antialias:lisse,depth:true,stencil:false,powerPreference:'high-performance'});
const ren=new THREE.WebGLRenderer(gl0?{canvas:cv0,context:gl0,antialias:lisse}:{antialias:true});
ren.toneMapping=THREE.NeutralToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const el=ren.domElement;$('stage').append(el);
let dpr=Math.min(devicePixelRatio||1,2);ren.setPixelRatio(dpr);
// matières légères, pour les petits appareils : mêmes couleurs et mêmes lampes, mais les reflets viennent d'une formule
// (ciel, sol et une fenêtre) au lieu d'une carte d'environnement lue seize fois par pixel. Ni vernis, ni ombres.
let leger=false,pret=false;
{const L=THREE.ShaderLib.physical,i='#include <lights_physical_pars_fragment>',P='const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight';
L.fragmentShader='#ifdef LEGER\n#undef USE_CLEARCOAT\n#endif\n'+L.fragmentShader.replace(i,i+`
#ifdef LEGER
void RE_Direct_L(const in IncidentLight directLight,${P}){vec3 e=saturate(dot(geometryNormal,directLight.direction))*directLight.color;reflectedLight.directDiffuse+=e*BRDF_Lambert(material.diffuseColor);
  float s=exp2(9.*(1.-material.roughness)+1.);reflectedLight.directSpecular+=e*material.specularColor*pow(saturate(dot(geometryNormal,normalize(directLight.direction+geometryViewDir))),s)*(s+8.)*.04;}
void RE_IndirectSpecular_L(const in vec3 radiance,const in vec3 irradiance,const in vec3 clearcoatRadiance,${P}){
  #if NUM_HEMI_LIGHTS > 0
  vec3 r=reflect(-geometryViewDir,geometryNormal);float g=1.-material.roughness,f=1.-saturate(dot(geometryNormal,geometryViewDir));f*=f;f*=f*g*g;HemisphereLight h=hemisphereLights[0];
  vec3 c=mix(h.groundColor,h.skyColor,smoothstep(-.35,.55,dot(r,h.direction)))*.42;
  #if NUM_DIR_LIGHTS > 1
  c+=directionalLights[1].color*smoothstep(1.-.3*material.roughness-.05,1.-.12*material.roughness-.01,dot(r,directionalLights[1].direction))*g*g*2.2;
  #endif
  reflectedLight.indirectSpecular+=c*mix(material.specularColor,vec3(1.),f*.8);
  #endif
}
#undef RE_Direct
#define RE_Direct RE_Direct_L
#undef RE_IndirectSpecular
#define RE_IndirectSpecular RE_IndirectSpecular_L
#endif`);}
{const L=THREE.ShaderLib.points,a='scale / - mvPosition.z';if(L.vertexShader.includes(a))L.vertexShader=L.vertexShader.replace(a,'scale * ( projectionMatrix[1][1] == 0. ? - projectionMatrix[0][1] / projectionMatrix[1][0] : 1. ) / - mvPosition.z');}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.5,60),tank=new THREE.Group();scene.add(tank);
const hemi=new THREE.HemisphereLight(),key=new THREE.DirectionalLight();key.position.set(-3,5,6);scene.add(hemi,key);
const lamp=new THREE.DirectionalLight();lamp.position.set(.5,4.5,.9);lamp.target.position.set(0,-.6,0);tank.add(lamp,lamp.target);
const lant=new THREE.PointLight(0xffe2a0,0,2.6,1.5);tank.add(lant);
lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);Object.assign(lamp.shadow.camera,{left:-1.9,right:1.9,top:1.5,bottom:-1.5,near:1,far:7});lamp.shadow.bias=-.0008;lamp.shadow.normalBias=.02;lamp.shadow.radius=3;

const U={uT:{value:0},uTankInv:{value:new THREE.Matrix4()},uCamT:{value:new V()},uUpV:{value:new V(0,1,0)},uWater:{value:new THREE.Color()},uWaterTop:{value:new THREE.Color()},uDens:{value:.3},uCaus:{value:.5},uMin:{value:.6},uAg:{value:0},uNight:{value:0},uPlat:{value:S.plat!==false},uLant:{value:new THREE.Vector4(0,0,0,0)},uDisco:{value:new THREE.Vector4(0,1,0,0)},uPlane:{value:new THREE.Vector4(LEVEL,0,0,.012)},uVor:{value:new THREE.Vector4(0,0,0,9)},uRip:{value:new THREE.Vector4(0,0,9,0)},uProbe:{value:null},uPc:{value:new V()},uRt:{value:0},uCau:{value:null},uStud:{value:0},uLo:{value:new V()},uHi:{value:new V(1,1,1)}};
// reflets dansants : le motif se répète, il est donc calculé une seule fois par image dans une petite texture
const cauT=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType,format:THREE.RedFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,depthBuffer:false}),cauQ=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uT:U.uT},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform float uT;
float cau(vec2 u){vec2 p=mod(u*6.28318,6.28318)-250.,i=p;float c=1.;for(int n=0;n<3;n++){float t=uT*.55*(1.-(3.5/float(n+1)));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./max(1e-3,length(vec2(p.x*.005/(sin(i.x+t)+1e-5),p.y*.005/(cos(i.y+t)+1e-5))));}c=max(c/3.,0.);c=1.17-pow(c,1.4);return min(pow(abs(c)+1e-4,8.),1.6);}
void main(){gl_FragColor=vec4(cau(u),0.,0.,1.);}`}));U.uCau.value=cauT.texture;
const GL=`uniform sampler2D uCau;uniform vec3 uCamT,uWater,uWaterTop,uLo,uHi;uniform float uDens,uT,uCaus;
float wpath(vec3 p){vec3 d=p-uCamT;float L=length(d);d/=L;vec3 a=(uLo-uCamT)/d,b=(uHi-uCamT)/d;vec3 m=min(a,b);return max(0.,L-max(max(max(m.x,m.y),m.z),0.));}
vec3 wcol(float y){return mix(uWater,uWaterTop,smoothstep(-1.1,uHi.y+.05,y)*.8);}
float caus(vec2 u){return texture2D(uCau,u).r;}
`;
const RTGL=`varying vec3 vNt;uniform samplerCube uProbe;uniform vec3 uPc;uniform float uRt;vec3 doux(vec3 c){return c*uRt*min(1.,2.4/max(max(c.r,c.g),max(c.b,1e-3)));}vec3 pbox(vec3 p,vec3 d){d+=vec3(1e-5);vec3 m=max((uHi-p)/d,(uLo-p)/d);return p+d*max(0.,min(min(m.x,m.y),m.z))-uPc;}
`;
// matière immergée : brouillard selon l'eau traversée, reflets dansants, ondulation
function wet(m,o={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='varying vec3 vTk;'+(o.rt?'varying vec3 vNt;':'')+'uniform mat4 uTankInv;uniform float uT,uAg;\n'+(o.wave?LEVELGL+'\n':'')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      ${o.wave?'transformed.y+=floor((level(instanceMatrix[3].xz)-instanceMatrix[3].y-.02)/.018+.5)*.018;':''}
      ${o.sway?`float ph=0.;
      #ifdef USE_INSTANCING
      ph=instanceMatrix[3].x*3.+instanceMatrix[3].z*5.;
      #endif
      float yy=position.y*position.y;transformed.x+=sin(uT*1.1+ph+position.y*2.4)*yy*${o.sway.toFixed(3)}*(1.+uAg*3.);transformed.z+=cos(uT*.8+ph*1.7+position.y*2.)*yy*${(o.sway*.8).toFixed(3)}*(1.+uAg*3.);`:''}`)
      .replace('#include <project_vertex>',`#include <project_vertex>
      vec4 tk=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      tk=instanceMatrix*tk;
      #endif
      vTk=(uTankInv*modelMatrix*tk).xyz;
      ${o.rt?`vec3 nq=objectNormal;
      #ifdef USE_INSTANCING
      nq=mat3(instanceMatrix)*nq;
      #endif
      vNt=mat3(uTankInv*modelMatrix)*nq;`:''}`);
    const lit=m.isMeshStandardMaterial;
    s.fragmentShader='varying vec3 vTk;uniform vec3 uUpV;uniform vec4 uDisco;uniform float uNight;\n'+GL+(o.rt?RTGL:'')+s.fragmentShader
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      ${lit?`float up=smoothstep(-.1,.8,dot(normal,uUpV));totalEmissiveRadiance+=(diffuseColor.rgb*.9+.06)*caus(vTk.xz*.34+vTk.y*.12)*up*uCaus*(1.-uNight)*smoothstep(uHi.y+.05,uHi.y-.45,vTk.y);
      if(uDisco.w>.0){vec3 dd=normalize(vTk-uDisco.xyz);vec2 da=vec2(atan(dd.z,dd.x)+uT*.35,asin(clamp(dd.y,-1.,1.)))*4.2;vec2 dc=floor(da);float ds=smoothstep(.24,.12,length(fract(da)-.5));vec3 dk=.5+.5*cos(6.283*(fract(sin(dot(dc,vec2(12.9,78.2)))*437.5)+vec3(0.,.33,.67)));totalEmissiveRadiance+=(diffuseColor.rgb*.6+.25)*dk*ds*uDisco.w;}`:''}
      ${o.grid?`vec2 gq=vTk.xz*5.;vec2 gd=abs(fract(gq)-.5);vec2 gw=fwidth(gq)*1.2;float gl=max(smoothstep(.5-gw.x-.025,.5,gd.x),smoothstep(.5-gw.y-.025,.5,gd.y));float pulse=.35+.9*pow(clamp(.5+.5*sin(length(vTk.xz-vec2(.1,-.5))*5.-uT*1.7),0.,1.),6.);totalEmissiveRadiance+=mix(vec3(.05,.65,1.),vec3(1.,.1,.55),smoothstep(-1.2,1.2,vTk.x))*gl*pulse*1.1;`:''}`)
      .replace('#include <opaque_fragment>',`${o.rt?`if(uRt>0.){vec3 Nq=normalize(vNt)*(gl_FrontFacing?1.:-1.),Vq=normalize(vTk-uCamT),Rq=reflect(Vq,Nq);float Fq=.04+.96*pow(1.-clamp(dot(-Vq,Nq),0.,1.),5.);vec3 rq=doux(textureLod(uProbe,pbox(vTk,Rq),${((o.rough??.1)*7).toFixed(2)}).rgb);${o.metal?'outgoingLight=diffuseColor.rgb*rq*1.05+outgoingLight*.3;':o.glass?'vec3 tq=doux(textureLod(uProbe,pbox(vTk,refract(Vq,Nq,.74)),.8).rgb);outgoingLight=mix(tq*diffuseColor.rgb*1.35+diffuseColor.rgb*.14,rq,Fq)+outgoingLight*.22;':`outgoingLight+=diffuseColor.rgb*doux(textureLod(uProbe,pbox(vTk,Nq),5.).rgb)*${(o.gi??.6).toFixed(2)}+rq*Fq*.95;`}}`:''}
      ${m.isMeshStandardMaterial||m.isMeshBasicMaterial?`float wk=vTk.y<uHi.y-.03?1.-exp(-wpath(vTk)*uDens*${lit?'1.':'.55'}):0.;outgoingLight=mix(outgoingLight,wcol(vTk.y),wk);`:''}
      #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'wet'+(o.sway||0)+(o.grid?1:0)+(o.wave?'w':'')+(o.rt?'r'+(o.rough??.1)+(o.metal?'m':o.glass?'g':'p')+(o.gi??.6):'')+m.type;return m;
}
function legerize(o){o.traverse(q=>{for(const M of[q.material].flat())if(M?.isMeshStandardMaterial&&'LEGER'in M.defines!==leger){if(leger)M.defines.LEGER='';else delete M.defines.LEGER;M.needsUpdate=true;}
  // billes, graviers et bulles : des centaines de sphères, autant qu'elles soient simples
  const g=q.isInstancedMesh&&q.count>30&&(q.userData.fine??=q.geometry);if(g?.parameters&&(g.type==='SphereGeometry'||g.type==='IcosahedronGeometry'&&g.parameters.detail)){const r=g.parameters.radius;q.geometry=leger?q.userData.simple??=g.type==='SphereGeometry'?new THREE.SphereGeometry(r,7,5):new THREE.IcosahedronGeometry(r,0):g;}});}
{const add=tank.add;tank.add=function(...l){l.forEach(legerize);return add.apply(this,l);};}
let T=buildTele(tank,GL,U);T.size=1;
const amb=new THREE.Group();tank.add(amb);

// fond : dégradé et halo, plein écran
const BG={a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},g:{value:new THREE.Vector2(.5,.5)},r:{value:1},st:{value:0},rz:{value:0},uT:U.uT};
const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:BG,vertexShader:'varying vec2 u;uniform float rz;void main(){u=uv;gl_Position=vec4(rz>.5?vec2(position.y,-position.x):position.xy,1.,1.);}',
  fragmentShader:`varying vec2 u;uniform vec3 a,b,c;uniform vec2 g;uniform float r,st,uT;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 d=(u-g)*vec2(r,1.);float k=exp(-dot(d,d)*5.);vec3 o=mix(b,a,smoothstep(0.,1.,u.y));o=mix(o,c,k*.62);if(st>0.){vec2 q=u*vec2(r,1.)*46.,ce=floor(q);float n=hs(ce);vec2 sp=vec2(hs(ce+7.),hs(ce+13.))*.8+.1;float sd=length(fract(q)-sp);o+=step(.72,n)*smoothstep(.02+.07*hs(ce+3.),0.,sd)*(.55+.45*sin(uT*(1.+n*2.)+n*40.))*vec3(.85,.9,1.);}o+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.54)-.5)/200.;gl_FragColor=vec4(o,1.);
  #include <colorspace_fragment>
  }`}));backdrop.frustumCulled=false;backdrop.renderOrder=-10;scene.add(backdrop);
// posé sur le bureau de l'ordinateur : ni pièce ni fond, on voit à travers la fenêtre
// l'ombre se resserre pour ne pas toucher les bords de la petite fenêtre
let clair=false;const poserOmbre=()=>drop.scale.set(D.sx*(clair?.66:1),1,D.sz*(clair?.7:1)),aClair=on=>{clair=on;backdrop.visible=!on;poserOmbre();ren.setClearColor(0,on?0:1);document.documentElement.classList.toggle('clair',on);};
const radial=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
const drop=new THREE.Mesh(new THREE.PlaneGeometry(6.4,4.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:radial,color:0,transparent:true,opacity:.5,depthWrite:false}));drop.position.y=-2.55;scene.add(drop);

const veil=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:radial,color:0xffcf7a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));veil.position.z=.16;veil.renderOrder=12;veil.visible=false;

/* ---------- lumière, bulles, poussières ---------- */
const shaftM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{...U,k:{value:.1}},vertexShader:'varying vec2 u;varying float s;void main(){u=uv;s=modelMatrix[3].x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying float s;uniform float k,uT;uniform vec3 uWaterTop;void main(){float e=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x);gl_FragColor=vec4(mix(uWaterTop,vec3(1.),.4),e*pow(clamp(u.y,0.,1.),1.4)*k*(.65+.35*sin(uT*.7+u.x*3.+u.y)));}'});
const shafts=[-1.05,-.55,.05,.6,1.1].map((x,i)=>{const w=[.5,.34,.62,.3,.46][i],g=new THREE.PlaneGeometry(w,2.1);const p=g.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)<0)p.setX(j,p.getX(j)*1.7+.28);const o=new THREE.Mesh(g,shaftM);o.position.set(x,.36,[-.3,.25,-.1,.35,-.35][i]);o.renderOrder=2;amb.add(o);return o;});
const NB=44,bubM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,e;void main(){vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 n,e;void main(){float f=clamp(1.-abs(dot(normalize(n),e)),0.,1.);float h=smoothstep(.93,.98,dot(normalize(n),normalize(vec3(-.4,.7,.6))));gl_FragColor=vec4(vec3(.86,.97,1.),clamp(.06+pow(f,2.4)*.85+h,0.,1.));
  #include <colorspace_fragment>
  }`});
const bubs=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),bubM,NB);bubs.renderOrder=3;bubs.frustumCulled=false;tank.add(bubs);
const bub=[...Array(NB)].map((_,i)=>({x:0,y:9,z:0,r:.02,ph:rand(0,6),wait:rand(0,5),k:i}));
const motesG=new THREE.BufferGeometry(),MP=new Float32Array(110*3);for(let i=0;i<110;i++){MP[i*3]=rand(-1.5,1.5);MP[i*3+1]=rand(-.7,1.35);MP[i*3+2]=rand(-.9,1);}motesG.setAttribute('position',new THREE.BufferAttribute(MP,3));
const motes=new THREE.Points(motesG,new THREE.PointsMaterial({size:.022,map:radial,transparent:true,opacity:.5,depthWrite:false}));motes.renderOrder=3;amb.add(motes);

/* ---------- étiquettes et petits effets en pixels ---------- */
const texs=new Map(),ptex=c=>{if(texs.has(c))return texs.get(c);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;texs.set(c,t);return t;};
const spr=(c,s,front=true)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:ptex(c),transparent:true,depthTest:!front,depthWrite:false}));o.scale.setScalar(s);o.renderOrder=20;tank.add(o);return o;};
const fx=[];const pop=(kind,p,n=1,s=.17)=>{for(let i=0;i<n;i++){const o=spr(icon(kind),s);o.position.copy(p).add(new V(rand(-.15,.15),rand(0,.15),.1));fx.push({o,t:0,d:rand(.7,1.1),vx:rand(-.2,.2)});}};
const mots=new Map();function mot(t,p,s=.2){let c=mots.get(t);if(!c){c=document.createElement('canvas');const g=c.getContext('2d'),F='700 44px '+getComputedStyle(document.body).fontFamily;g.font=F;c.width=Math.ceil(g.measureText(t).width)+22;c.height=60;g.font=F;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=12;g.strokeStyle='#3a1f7a';g.strokeText(t,11,32);g.fillStyle='#fff';g.fillText(t,11,32);if(mots.size<240)mots.set(t,c);}const tex=ptex(c),o=spr(c,s);tex.minFilter=tex.magFilter=THREE.LinearFilter;o.scale.set(s*c.width/60,s,1);o.renderOrder=24;o.position.copy(p).add(new V(0,.22,.12));fx.push({o,t:0,d:1.15,vx:0});}
const ringG=new THREE.RingGeometry(.8,1,40),rings=[];function ring(p,n){for(const w of[0,.13]){const o=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));o.position.copy(p).addScaledVector(n,.015);o.lookAt(tank.localToWorld(o.position.clone().add(n)));o.renderOrder=12;tank.add(o);rings.push({o,t:-w});}}

/* ---------- poissons ---------- */
const PX=.03,EP=PX*2.2,quads={},quad=sp=>{const w=SPECIES[sp].w||W,h=SPECIES[sp].h||H;return quads[w+'x'+h]??=new THREE.BoxGeometry(w*PX,h*PX,EP);},shG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function fishMat(cv){return new THREE.ShaderMaterial({uniforms:{...U,map:{value:ptex(cv)},fr:{value:new THREE.Vector2()},k:{value:1},self:{value:0},flash:{value:0},hue:{value:0},dis:{value:0},gris:{value:0},gs:{value:new THREE.Vector2(cv.width/COLS,cv.height/ROWS)},hdMap:{value:null},hd:{value:0},hs:{value:HS},nr:{value:0},pl:{value:new THREE.Vector4(0,0,1,1)},ey:{value:new THREE.Vector4()},er:{value:new THREE.Vector2()},gz:{value:new THREE.Vector2()}},
  // de près, la profondeur est ramenée juste derrière la vitre : le poisson déborde devant le décor, jamais devant le cadre
  // et le poisson est une vraie plaque : deux pixels d'épaisseur. Le rayon la traverse case par case, on le voit donc en tranche fine de profil
  vertexShader:`varying vec3 q,e;varying vec3 p;uniform mat4 uTankInv;uniform vec3 uCamT;uniform vec4 pl;uniform vec2 gs;uniform float nr;void main(){vec3 T=vec3(gs*${PX.toFixed(3)},${EP.toFixed(4)});q=position/T+.5;e=(position-(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz)/T;p=(uTankInv*modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  if(nr>0.){vec3 d=p-uCamT;float s=(pl.w-dot(pl.xyz,uCamT))/dot(pl.xyz,d);if(s>0.){p=uCamT+d*mix(1.,s,nr);vec4 q=projectionMatrix*viewMatrix*inverse(uTankInv)*vec4(p,1.);gl_Position.z=q.z/q.w*gl_Position.w;}}}`,
  fragmentShader:`varying vec3 q,e;varying vec3 p;uniform sampler2D map;uniform vec2 fr,gs;uniform sampler2D hdMap;uniform vec4 ey;uniform vec2 er,gz;uniform float hd,hs,hue,dis,gris,k,flash,self,uNight,uStud;uniform vec4 uLant;${GL}
  vec4 iris(vec4 t,vec2 o){o.x/=er.y;vec2 d=o/vec2(1.12,er.x*.68);float r=dot(d,d);if(r<1.)t.rgb=vec3(.045,.018,.09);vec2 a=(o-vec2(-.55,-er.x*.36))/vec2(.62,.78),b=(o-vec2(.62,er.x*.42))/vec2(.34,.36);if(dot(a,a)<1.)t.rgb=vec3(1.);if(dot(b,b)<1.)t.rgb=vec3(.72,.86,1.);return t;}
  // la couleur d'une case ; c rend sa position dans la grille. Alpha nul : rien ici
  vec4 lit(vec2 u,out vec2 c){vec2 g=gs;c=u*g;vec2 ce=floor(c);if(u.x<0.||u.x>=1.||u.y<0.||u.y>=1.||dis>0.&&fract(sin(dot(ce,vec2(41.3,17.9)))*9137.31)<dis)return vec4(0.);vec4 t;
  // chaque gros pixel se divise à son tour quand le poisson approche
  if(hd>0.&&fract(sin(dot(ce,vec2(12.9898,78.233)))*43758.5453)<hd){vec2 v=u;v.y+=sin(u.x*5.-uT*4.2)*.022*(1.-u.x)*(1.-u.x)*hd;g*=hs;c=v*g;vec2 q=(floor(c)+.5)/g;t=texture2D(hdMap,(q+fr)/vec2(${COLS}.,${ROWS}.));if(t.a<.5||q.y<0.||q.y>1.)return vec4(0.);
    if(er.x>0.){vec2 e=vec2(q.x,1.-q.y)*gs-.5,l=vec2(1.72*er.y,er.x-.08),a=e-ey.xy,b=e-ey.zw;if(dot(a/l,a/l)<1.)t=iris(t,a-gz);else if(dot(b/l,b/l)<1.)t=iris(t,b-gz);}}
  else{t=texture2D(map,((ce+.5)/g+fr)/vec2(${COLS}.,${ROWS}.));if(t.a<.5)return vec4(0.);}t.a=1.;return t;}
  void main(){vec2 c;vec3 o0=q;float bas=step(min(q.z,1.-q.z),.004);vec2 u=q.xy;vec4 t=vec4(0.);float cote=0.;
  // d'abord la face touchée, puis les cases que le rayon croise dans l'épaisseur
  if(bas>.5)t=lit(u,c);
  if(t.a<.5){vec3 d=normalize(e*vec3(gs,2.2));d/=vec3(gs,2.2);vec2 g=gs*(hd>.5?2.:1.),D=d.xy*g,x=u*g+sign(D)*1e-3,ce=floor(x),st=sign(D);vec2 iv=1./max(abs(D),vec2(1e-5)),tm=(st*(ce-x)+max(st,0.))*iv;tm=mix(vec2(1e9),abs(tm),step(1e-5,abs(D)));float fin=((d.z>0.?1.:0.)-q.z)/(abs(d.z)<1e-5?1e-5:d.z),l=0.;if(bas<.5){t=lit((ce+.5)/g,c);cote=1.;}
    for(int i=0;i<44&&t.a<.5;i++){float ax=step(tm.y,tm.x);l=mix(tm.x,tm.y,ax);if(l>fin)break;if(ax>.5){ce.y+=st.y;tm.y+=iv.y;}else{ce.x+=st.x;tm.x+=iv.x;}t=lit((ce+.5)/g,c);cote=1.+ax;}
    if(t.a<.5)discard;o0=q+d*l;}
  vec2 f=cote>0.?vec2(fract(cote>1.5?o0.x*gs.x:o0.y*gs.y),fract(o0.z*2.)):fract(c);float w=cote>0.?max(fwidth(o0.x*gs.x),fwidth(o0.y*gs.y)):max(fwidth(q.x*gs.x),fwidth(q.y*gs.y))*(hd>.5?hs:1.),e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float led=mix(1.,mix(.72,1.04,smoothstep(.0,.13,e)),clamp(1.-w*3.2,0.,1.));
  if(cote>0.)led*=cote>1.5?.9:.74;
  vec3 o=t.rgb*led*k;if(uStud>0.&&cote<.5){vec2 h=f-.5;float r=length(h),b=dot(h/max(r,1e-3),vec2(-.55,.83)),a=clamp(1.-w*2.6,0.,1.),tp=smoothstep(.39,.34,r);float s=mix(.8-.22*smoothstep(-.2,-.9,b)*smoothstep(.62,.4,r),1.04,tp)+smoothstep(.27,.36,r)*tp*b*.5+smoothstep(.1,.03,length(h-vec2(-.13,.17)))*.5;s*=mix(.72,1.,smoothstep(.0,.05,e));o=t.rgb*k*mix(.97,s,a);}if(hue>0.){vec3 a=vec3(.57735);float hc=cos(hue+c.x*.06),hs=sin(hue+c.x*.06);o=max(vec3(0.),o*hc+cross(a,o)*hs+a*dot(a,o)*(1.-hc));}o=mix(o,wcol(p.y),(1.-exp(-wpath(p)*uDens*.42))*.75);vec3 ld=p-uLant.xyz;o*=mix(1.,max(self,.17+uLant.w*exp(-dot(ld,ld)*2.1)),uNight);o=mix(o,vec3(dot(o,vec3(.3,.59,.11)))*vec3(.72,.82,1.),gris);o+=flash*.6;gl_FragColor=vec4(o,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});}
const live=new Map(),B={};
let decor=null,skin=SKINS[S.skin];
const free=(p,r=.24)=>!decor||!decor.solids.some(s=>p.y-.15<s.top&&Math.hypot(p.x-s.x,p.z-s.z)<s.r+r);
// destination la plus dégagée parmi quelques-unes : le banc s'étale au lieu de s'entasser
const flane=l=>l.f.id>0&&!l.f.ac&&live.size>COMPAGNONS[D.n];
const roam=l=>{let b=null,m=-1;const fl=flane(l);for(let i=0;i<7;i++){const p=spotIn(new V());if(live.size>4&&l.f.id>0)p.z=fl?lerp(B.z0,B.z1,rand(0,.42)):lerp(B.z0,B.z1,rand(.4,1));let d=9;for(const o of live.values())if(o!==l&&!o.off)d=Math.min(d,Math.hypot(o.goal.x-p.x,(o.goal.y-p.y)*1.2,(o.goal.z-p.z)*.35)-.25*((SPECIES[o.f.sp].big||1)-1));d=Math.min(d,1.6)-.12*l.pos.distanceTo(p);if(d>m){m=d;b=p;}}l.goal.copy(b);};
const spotIn=(v,near)=>{for(let i=0;i<14;i++){if(near)v.set(clamp(near.x+rand(-.4,.4),-B.x,B.x),clamp(near.y+rand(-.3,.3),B.y0,B.y1),clamp(near.z+rand(-.3,.3),B.z0,B.z1));else v.set(rand(-B.x,B.x),rand(B.y0,B.y1),rand(B.z0,B.z1));if(free(v))break;}return v;};
const vu=f=>[f.sp,f.adult,f.tint,f.hat,f.te?[...((f.g||'')+'::').split(':').slice(0,3),f.te].join(':'):f.g];
// habitant d'un seul aquarium, ou voyageur qui te suit partout
const chez=f=>!f.m||f.m===skin.id,ici=f=>!!f.shown&&chez(f),nIci=()=>S.fish.filter(ici).length;
function spawn(f,at){
  const mat=fishMat(sheet(...vu(f))),m=new THREE.Mesh(quad(f.sp),mat);m.frustumCulled=false;tank.add(m);
  const sh=new THREE.Mesh(shG,new THREE.MeshBasicMaterial({map:radial,color:0,transparent:true,opacity:.4,depthWrite:false}));sh.renderOrder=.5;tank.add(sh);
  const pos=at?at.clone():spotIn(new V());
  mat.uniforms.k.value=skin.fish;mat.uniforms.self.value=SPECIES[f.sp].g||0;
  live.set(f.id,{f,m,mat,sh,pos,vel:new V(),goal:spotIn(new V()),wait:rand(1,4),look:Math.random()<.5?1:-1,turn:1,ph:rand(0,4),need:null,age:0,next:rand(22,50),blink:rand(1,5),open:0,puff:0,joy:0,bub:null,curio:0});
}
// ---- détail : la feuille fine se prépare en tâche de fond, pour trois poissons au plus à la fois
const fines=new Map();
function fineOf(l){const f=l.f,k=vu(f).join('|');let o=fines.get(k);if(!o){o={s:hdSheet(...vu(f)),tex:null};fines.set(k,o);if(fines.size>5)for(const[q,x]of fines){if(x===o||[...live.values()].some(a=>a.fine===x))continue;x.tex?.dispose();fines.delete(q);break;}}return o;}
let fineN=0;
function detail(l,dt){const u=l.mat.uniforms,on=(l.nk>.12||l.big>(l.fine?4.6:5.6))&&(l.fine||fineN<3||near.l===l);
  if(on&&!l.fine)l.fine=fineOf(l);if(l.fine){fineN++;const o=l.fine;if(!o.s.done){if(!fineBusy){fineBusy=true;o.s.next();}}else if(!o.tex){o.tex=ptex(o.s.canvas);texs.delete(o.s.canvas);}
    if(o.tex){u.hdMap.value=o.tex;u.hs.value=o.s.canvas.width/COLS/u.gs.value.x;}}
  u.hd.value=clamp(u.hd.value+(on&&l.fine?.tex?dt*2.2:-dt*3),0,1);if(!on&&u.hd.value===0){l.fine=null;u.hdMap.value=null;}
  if(u.hd.value>0){const fr=u.fr.value,e=l.fine?.s.eyes[(ROWS-1-fr.y)*COLS+fr.x]||[];u.er.value.set(e.length?e[0][2]:0,l.f.adult?1:.78);if(e.length){const b=e[1]||e[0];u.ey.value.set(e[0][0],e[0][1],b[0],b[1]);}}}
let fineBusy=false;
function drop1(id){if(near.l&&near.l.f.id===id)near.l=null;const l=live.get(id);if(!l)return;tank.remove(l.m,l.sh);l.mat.dispose();l.sh.material.dispose();if(l.bub)tank.remove(l.bub);live.delete(id);}
function sync(){for(const f of S.fish)if((SPECIES[f.sp].lv||1)>D.n)f.shown=false;if(!S.fish.some(ici)){const ok=f=>(SPECIES[f.sp].lv||1)<=D.n,f=S.fish.find(f=>chez(f)&&ok(f))||S.fish.find(ok);if(f){f.shown=true;if(!chez(f))delete f.m;}}
  // les voyageurs d'abord : s'il manque de la place, un habitant va se reposer
  S.fish.filter(ici).sort((a,b)=>!!a.m-!!b.m).slice(D.places).forEach(f=>f.shown=false);for(const id of[...live.keys()])if(!S.fish.some(f=>f.id===id&&ici(f)))drop1(id);for(const f of S.fish)if(ici(f)&&!live.has(f.id)&&f.id!==showId)spawn(f);hud();}
function redress(f){const l=live.get(f.id);if(l){l.fine=null;l.mat.uniforms.hd.value=0;costume(l,f.sp);}}
// montre un poisson sous une autre forme, sans toucher à ce qu'il est
function costume(l,sp){const f=l.f,c=sheet(sp,...vu(f).slice(1)),u=l.mat.uniforms;u.map.value=ptex(c);u.gs.value.set(c.width/COLS,c.height/ROWS);u.self.value=SPECIES[sp].g||0;l.m.geometry=quad(sp);}
function setNeed(l,n){if(l.need==='union'&&n!=='union'){const p=l.promis;l.promis=null;if(p&&p.need==='union'){p.promis=null;setNeed(p,null);}}l.need=n;l.age=l.bt=0;if(l.bub){tank.remove(l.bub);l.bub=null;}if(n)l.bub=spr(icon(n),.3);}
const sp=f=>SPECIES[f.sp],nom=f=>f.nom||SPECIES[f.sp].n;
function love(f,n){if(f.adult||f.id<0)return;f.love=Math.min(100,f.love+vie.pousse(f,n));if(f.love>=100){f.adult=true;gain(15);vie.xp(15);redress(f);const l=live.get(f.id);if(l){pop('heart',l.pos,6);l.mat.uniforms.flash.value=1.6;l.joy=2;}snd.win();say(nom(f)+' est adulte ! +15 pièces',4);}}
const gain=n=>{S.coins+=n;hud();tinte=1;const c=$('coins');c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');};

/* nourriture, pièces, œuf, algues */
const food=[],coins=[],dirt=[];let egg=null;
const pelG=new THREE.DodecahedronGeometry(.034,0),pelL={},pelM=()=>pelL[skin.id]??=MONDES[skin.id].plat.map(c=>wet(new THREE.MeshStandardMaterial({color:c,roughness:.6})));
let hatchT=0,hopS=null;
function feed(l){bump('nourrir');if(food.length>14+D.n*4){hatchT=1.3;say('Il reste des granulés dans l\'eau.');return;}l??=coach.k()==='repas'?coach.m.l:near.l;const pres=l&&l===near.l;
  // versé par la trémie : deux granulés attendent celui qui a faim, les autres n'y touchent pas
  const creux=l?null:[...live.values()].filter(q=>q.need==='faim'||['triste','valise'].includes(q.need)&&vie.manque(q.f)==='v').sort((a,b)=>b.age-a.age)[0];hatchT=1.3;const cr=[...live.values()].filter(l=>SPECIES[l.f.sp].m==='crab').length,N=1+D.n*3;
  // une part plus lourde coule droit au fond, réservée aux crabes
  for(let i=0;i<N+cr*2;i++){const deep=i>=N,m=new THREE.Mesh(pelG,pick(pelM()));m.castShadow=true;m.position.set(clamp(l?l.pos.x+rand(-.3,.3):D.hop.x*.62+rand(-.4,.4)*D.kx*(D.n>1?1.6:1),-B.x,B.x),LEVEL+.3+i*.06,pres&&i<3?l.pos.z:rand(-.05,.4));if(deep)m.scale.setScalar(1.35);tank.add(m);food.push({m,vy:-.9-i*.04,ph:rand(0,6),rest:0,wet:false,deep,pour:!deep&&l&&i<(pres?3:2)?l.f.id:creux&&(SPECIES[creux.f.sp].m==='crab'?deep:!deep)&&i%N<2?creux.f.id:0});}buzz(12);snd.grains();}
function coin(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.14,22,16),new THREE.MeshPhysicalMaterial({color:0,roughness:.05,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));b.renderOrder=5;const c=spr(icon('coin'),.18,false);c.renderOrder=4.5;g.add(b);tank.remove(c);g.add(c);const v=decor.vents[0];g.position.set(clamp(v[0]+rand(-.5,.5),-B.x,B.x),YB+.4,clamp(v[2]+rand(-.2,.9),B.z0,B.z1));tank.add(g);coins.push({g,ph:rand(0,6),t:0});}
// une vraie salissure : cœur épais, bord sombre, coulures ; elle doit se voir sur les dix chaînes
const algae=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),P=[[32,32,15],[21,27,9],[43,26,9],[24,41,9],[41,41,10],[32,20,8]];for(let i=0;i<7;i++){const a=i*.9+rand(0,.4);P.push([32+Math.cos(a)*22,32+Math.sin(a)*21,rand(2.4,5)]);}
  for(const[e,col]of[[2.6,'#2c3a0c'],[0,'#6d8a24'],[-3.4,'#8aa632']]){g.fillStyle=col;for(const[x,y,r]of P)if(r+e>1){g.beginPath();g.arc(x,y,r+e,0,7);g.fill();}}
  for(let i=0;i<34;i++){const[x,y,r]=pick(P),a=rand(0,6.283),d=Math.sqrt(Math.random())*Math.max(1,r-2);g.fillStyle=Math.random()<.5?'#55701a':'#a9c24a';g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,rand(.8,2),0,7);g.fill();}return c;})();
const TEMOINS=[];for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(i*i+j*j<6)TEMOINS.push([i*.15,j*.15]);// points de la tache, en fraction de sa taille
// une tache pousse sur n'importe quelle paroi, devant le plus souvent. Elle se voit de partout, voilée par l'eau qu'on regarde à travers
const PAROI={avant:[()=>[D.x(rand(-1.1,1.1)),D.y(rand(-.45,1.25))],(a,b,q=.012)=>new V(a,b,glassZ(a,b)+q),0],dos:[()=>[D.x(rand(-.72,.72)),D.y(rand(-.2,1.1))],(a,b,q=.012)=>new V(a,b,dosZ(a,b)-q),Math.PI],
  droite:[()=>[D.z(rand(-.5,.5)),D.y(rand(-.3,1.15))],(a,b,q=.012)=>new V(sideX(a,b)+q,b,a),-Math.PI/2],gauche:[()=>[D.z(rand(-.5,.5)),D.y(rand(-.3,1.15))],(a,b,q=.012)=>new V(-sideX(a,b)-q,b,a),Math.PI/2]};
function stain(ou='avant'){const[tire,pos,face]=PAROI[ou];let a,b,k=0;do{[a,b]=tire();}while(++k<12&&dirt.some(d=>d.ou===ou&&d.o.position.distanceTo(pos(a,b))<.62));const s=rand(.52,.7),cv=document.createElement('canvas');cv.width=cv.height=64;const cx=cv.getContext('2d');cx.drawImage(algae,0,0);const mp=new THREE.CanvasTexture(cv);mp.colorSpace=THREE.SRGBColorSpace;
  const o=new THREE.Mesh(new THREE.PlaneGeometry(s,s),wet(new THREE.MeshBasicMaterial({map:mp,transparent:true,depthWrite:false,opacity:.9,side:THREE.DoubleSide}))),P=pos(a,b),e=.05,n=pos(a+e,b).sub(pos(a-e,b)).cross(pos(a,b+e).sub(pos(a,b-e))).normalize(),dehors=new V(-Math.sin(face),0,Math.cos(face));if(n.dot(dehors)<0)n.negate();
  o.position.copy(P);tank.add(o);o.lookAt(tank.localToWorld(P.clone().add(n)));o.rotateZ(rand(0,6));o.renderOrder=13;const d={o,ou,n,face,hp:1,s,cx,mp,w:TEMOINS.map(()=>1),fin:0,vu:0};dirt.push(d);return d;}
// l'œuf arrive dans un sachet suspendu au-dessus de la télé ; quatre touches le font éclater
function layEgg(spc,quick,e){trayOff();vie.abrege();S.pending={sp:spc,k:0,e:e||{},u:quick&&S.pending?.u||uid()};if(near.l)leave(near.l);stopFollow();const t=e?.m&&!e.par?7+ORDRE.indexOf(e.m):vie.oeufType(spc),o=new THREE.Sprite(new THREE.SpriteMaterial({map:ptex(icon('egg',t*4)),alphaTest:.5,toneMapped:false}));egg={t,o,hd:hdSheet(spc,false,e?.tint,undefined,e?.g)};fxs.show(o,t,quick,t>6?MONDES[e.m].oeuf[1]:0);zoomT=Math.min(zoomT,1);if(game)fxs.hide(true);}
// le petit poisson du sachet, dans tout son détail : sa plaque, sa taille à l'écran, et ce qui l'anime
function petit(f){while(!egg.hd.done)egg.hd.next(true);const tex=ptex(egg.hd.canvas);texs.delete(egg.hd.canvas);const K=SPECIES[f.sp],W0=K.w||W,mat=fishMat(sheet(...vu(f))),m=new THREE.Mesh(quad(f.sp),mat),eyes=egg.hd.eyes,u=mat.uniforms;u.hdMap.value=tex;u.hs.value=egg.hd.canvas.width/COLS/u.gs.value.x;u.hd.value=1;u.self.value=1;m.renderOrder=22;m.frustumCulled=false;
  return{m,tex,big:Math.min(2.5,1.75/(Math.max(W0,(K.h||H)*1.05)*PX*.7)),tick(dt,t,dive){const c=dive?0:Math.floor(t*7)%COLS,r=dive?2:t%2.7<.13?1:0;u.fr.value.set(c,ROWS-1-r);const e=eyes[r*COLS+c]||[];u.er.value.set(e.length?e[0][2]:0,.78);if(e.length){const b=e[1]||e[0];u.ey.value.set(e[0][0],e[0][1],b[0],b[1]);}u.gz.value.set(Math.sin(t*2)*.25,.05);u.flash.value*=Math.exp(-dt*3);}};}
function tapEgg(){const p=S.pending;if(!p||!egg){fxs.skip();return;}p.k++;snd.knock();buzz(15);fxs.poke(p.k);
  if(p.k<4){egg.o.material.map=ptex(icon('egg',egg.t*4+p.k));say(p.k<3?'Encore !':'Le sachet va craquer…',2);save();return;}
  const jumeau=vie.double(p);if(jumeau){etoile(p,jumeau);return;}
  // le poisson est acquis dès maintenant, même si l'appli se ferme pendant le spectacle
  const f={id:S.next++,u:p.u||uid(),sp:p.sp,adult:false,love:0,h:80,...p.e,shown:(SPECIES[p.sp].lv||1)<=D.n&&nIci()<D.places};if(f.m&&f.m!==skin.id)delete f.m;S.fish.push(f);const neu=vie.vuEspece(p.sp),mot=vie.vuMotif(f);S.pending=null;
  const P=petit(f);egg=null;showId=f.id;fxs.burst({...P,f,neu,mot,mats:[P.m.material],small:.95});save();}
let showId=0;
/* une espèce déjà connue : on voit d'abord le poisson, il tourbillonne de plus en plus vite et devient une étoile souriante, qui plonge et fait briller son jumeau */
let feuilleE=null;
function feuilleEtoile(){return feuilleE??=(()=>{const n=27,c=document.createElement('canvas');c.width=n*COLS;c.height=n*ROWS;const g=c.getContext('2d'),m=(n-1)/2,dans=(x,y,R)=>{const X=x-m,Y=y-m-1.2,a=Math.atan2(X,-Y),r=Math.hypot(X,Y),k=TAU/5,q=Math.abs(((a%k)+k*1.5)%k-k/2);const A=[0,R],B=[Math.sin(k/2)*R*.56,Math.cos(k/2)*R*.56],px=Math.sin(q)*r,py=Math.cos(q)*r;return(B[0]-A[0])*(py-A[1])-(B[1]-A[1])*(px-A[0])<=0;};
  // un vrai visage : deux grands yeux, un sourire, des joues roses
  const joue='#ff8f8a',V=[],pose=(x,y,c)=>V.push([x,y,c]);for(const s of[-1,1]){for(let a=0;a<3;a++)for(let b=0;b<4;b++)pose(m+s*4-1+a,11+b,a===(s<0?1:1)&&b<1||a===0&&b===1?'#ffffff':'#2a1430');for(let a=0;a<3;a++)for(let b=0;b<2;b++)pose(m+s*7-1+a,15+b,joue);}for(const[x,y]of[[-2,16],[-1,17],[0,17],[1,17],[2,16]])pose(m+x,y,'#7a3208');
  for(let r=0;r<ROWS;r++)for(let f=0;f<COLS;f++){for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(!dans(x,y,14.4))continue;let col='#5c3306';if(dans(x,y,12.4)){const h=(x-m)*.7+(y-m);col=h<-6?'#fff3b0':h<2?'#ffdc4d':h<9?'#fbbf24':'#e8950f';if((x+y*1.4-f*11+60)%44<2.4)col='#fffbe6';}g.fillStyle=col;g.fillRect(f*n+x,r*n+y,1,1);}
    for(const[x,y,c]of V){g.fillStyle=c;g.fillRect(f*n+x,r*n+y,1,1);}}
  return c;})();}
function etoile(p,f){S.pending=null;if(p.u)finir(S,p.u);const r=vie.etoiler(f,p),P=petit({sp:p.sp,adult:false,...p.e}),mat=fishMat(feuilleEtoile()),E=new THREE.Mesh(new THREE.BoxGeometry(27*PX,27*PX,EP*1.5),mat),u=mat.uniforms,m=new THREE.Group(),big=2.05,k0=P.big/big,A=1.7,V=3.15,N=TAU*5;u.self.value=1;E.renderOrder=22;E.frustumCulled=false;E.visible=false;m.add(P.m,E);egg=null;let v0=0;
  // A : il se met à tourner ; V : il est devenu étoile. L'élan se perd ensuite en deux tours
  const tour=(q,t)=>q<A?Math.sin(t*1.1)*.22*(1-smooth(A-.3,A,q)):q<V?N*((q-A)/(V-A))**2:q<V+1?N+TAU*2*(1-(V+1-q)**3):Math.sin(t*1.6)*.5*smooth(V+1,V+1.4,q);
  fxs.burst({m,f,sp:p.sp,etoile:r,T:5,vire:V,tour,big,small:.7,mats:[P.m.material,mat],geo:E.geometry,tex:P.tex,tick(dt,t,dive,q){const U1=P.m.material.uniforms;
    if(q<V){P.tick(dt,t,false);const w=clamp((q-A)/(V-A),0,1);P.m.scale.setScalar(k0*(1+.12*Math.sin(w*Math.PI)-.45*w*w));if(w>0)U1.flash.value=w*w*3;if(w>0&&!v0){v0=1;tone(260,1500,V-A,'sine',.06,.1);buzz([12,60,12,50,12,40,12,30,12,20,12]);}return;}
    const z=q-V;E.scale.setScalar(z<.5?1+1.6*Math.pow(z/.5-1,3)+.6*Math.pow(z/.5-1,2):1);u.fr.value.set(Math.floor(t*9)%COLS,ROWS-1);u.flash.value*=Math.exp(-dt*3);
    if(v0<2){v0=2;P.m.visible=false;E.visible=true;u.flash.value=2.4;snd.win();buzz([30,30,60]);say(r.plein?`Une étoile filante ! ${nom(f)} brille déjà au maximum : +40 pièces`:`Il devient une étoile pour ${nom(f)} !`+(r.m?' Et un nouveau motif au Carnet':''),3.4);return true;}}});save();}
const eggOut=st=>{const f=st.fish.f;st.fish.mats[0].uniforms.flash.value=2;if(st.fish.etoile){say(`Encore ${SPECIES[st.fish.sp].n} ! Tu l'as déjà…`,2);return;}const g=genes(f.g).m,q=g?' '+MOTIFS[g][0].toLowerCase():'';say(st.fish.neu?`Nouvelle espèce\u00a0: ${sp(f).n}${q}, ${sp(f).r}`:st.fish.mot?`${sp(f).n}${q}\u00a0: nouveau motif au Carnet`:`Un petit ${sp(f).n}${q}, unique en son genre`,3.4);};
const eggIn=st=>{const f=st.fish.f;showId=0;for(const q of st.fish.mats)q.dispose();st.fish.tex.dispose();if(st.fish.etoile){st.fish.geo.dispose();agit=Math.min(1,agit+.4);U.uRip.value.set(D.hole.x,D.hole.z,0,.12);snd.plop();carnet.choisir(f.id);const l=live.get(f.id),plein=st.fish.etoile.plein;
    if(l){redress(f);l.wake=6;l.joy=2.4;l.mat.uniforms.flash.value=2.4;pop('star',l.pos,9,.2);pop('etincelle',l.pos,8,.16);snd.win();buzz([20,40,60]);if(!l.need&&!near.l)visit(l,9);}else pop('star',new V(D.hole.x,LEVEL-.3,D.hole.z),8,.2);
    if(!plein)say(`${nom(f)} a ${f.et} étoile${f.et>1?'s':''}`+(DOUBLES[base(f.sp)]!==undefined&&!S.owned.includes(DOUBLES[base(f.sp)])&&f.et<3?'. À trois, une surprise…':f.et===5?' : il ne peut pas briller plus !':', et grandit un peu'),4);promesseT=5;save();return;}carnet.choisir(f.id);agit=Math.min(1,agit+.5);U.uRip.value.set(D.hole.x,D.hole.z,0,.12);snd.plop();if(f.shown){spawn(f,new V(D.hole.x,LEVEL-.3,D.hole.z));const l=live.get(f.id);l.joy=2;l.vel.set(0,-1.6,0);l.goal.set(rand(-.4,.4),lerp(YB,LEVEL,.45),D.z(.3));l.wait=4;pop('heart',l.pos,4);for(let i=0;i<8;i++)pop('bulle',l.pos,1,.09);}else say('Bac plein : il attend en réserve, dans Poissons',4);sync();save();};

// trois étoiles : le poisson rapporte un œuf qu'on ne trouve pas en boutique
let promesseT=20;function tenirPromesse(dt){if((promesseT-=dt)>0||game||sheetOpen()||posee||vie.sc||pend>=0||S.night)return;promesseT=30;const q=vie.promesse();if(!q)return;layEgg(q.z,false,{});say(`Trois étoiles ! ${nom(q.f)} rapporte un œuf introuvable ailleurs`,5.5);save();}

/* ---------- changer de chaîne ---------- */
let finish=null,probe=null,expo=1,noRT=false;
const decors=[],envs=[],mats=[],env={wet,span,burst:false,cam:()=>U.uCamT.value};
let vari='',mul=1,dbg={on:false,span:(n,f)=>f()};
let statik=0,pend=-1,dialA=(3.5-S.skin)*.42,dialV=0;
const glassM=new THREE.MeshPhysicalMaterial({forceSinglePass:true,color:0,roughness:.04,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide});
// le décor est modelé pour le petit bac, puis étiré ; les grandes pièces s'ajoutent aux tailles 2 et 3
// petits voisins : combien traînent dans le bac, réglage gardé pour chaque taille
const VMAX=[0,12,28,100],VDEF=[0,0,14,50],voisins=()=>Math.min(S.vois?.[D.n]??VDEF[D.n],VMAX[D.n]);
function place(raw,id){const{k,rx,kx,ky,kz,oz,n,wide}=D,g=raw.group,s=rx-1;g.scale.set(k,ky,kz);g.position.set(0,YB*(1-ky),oz);
  raw.base??=g.children.map(o=>({o,x:o.position.x,m:o.isInstancedMesh?o.instanceMatrix.array.slice():null}));raw.more??={};
  // en panoramique, chaque objet garde ses proportions et s'écarte ; seul le sol s'étire
  for(const{o,x,m}of raw.base){const u=o.userData;if(u.stretch||u.path)o.scale.x=rx;else if(m&&u.ax===undefined){const a=o.instanceMatrix.array;for(let i=12,j=0;i<a.length;i+=16,j++)a[i]=m[i]+(u.anchors?u.anchors[j]:m[i])*s;o.instanceMatrix.needsUpdate=true;}else o.position.x=x+(u.ax??x)*s;}
  const w=wide?'w':'v',on=[];for(const key in raw.more){const q=raw.more[key];q.group.visible=q.free.visible=false;}
  if(n>1){const q=raw.more['f'+n+w]??=fillers(raw,rx,n);if(!q.group.parent)g.add(q.group);on.push(q);}
  const fret=raw.more['p'+n+w]??=fretin(id,n,{wet,U});on.push(fret);fret.nombre(voisins());
  for(let l=2;l<=n;l++){const key=l+w+n;if(!raw.more[key]){raw.more[key]=grand(id,l,{wet,raw,G,rx});g.add(raw.more[key].group);}on.push(raw.more[key]);}
  on.forEach(q=>{q.group.visible=q.free.visible=true;tank.add(q.free);});raw.fit?.(D,LEVEL,extX,frontZ,tank);
  const sol=raw.solids.concat(...on.map(m=>m.solids));
  return{maigre:raw.maigre,fret,group:g,loose:raw.loose.concat(...on.map(m=>m.loose||[])),free:on.map(m=>m.free).concat(raw.surf||[]),solids:sol.map(q=>({x:(q.x+(q.ax??q.x)*s)*k,z:q.z*kz+oz,r:q.r*(k+kz)/2,top:YB+ky*(q.top-YB)})),floor:(x,z)=>YB+ky*(raw.floor(x/kx,(z-oz)/kz)-YB),vents:raw.vents.map(v=>[v[0]*kx,YB+ky*(v[1]-YB),v[2]*kz+oz,v[3]]),tick:(t,dt,a,dY)=>{raw.tick(t,dt,a);for(const m of on)m.tick(t,dt,a,dY);}};}
// copies de petits éléments du décor pour meubler la largeur gagnée
function fillers(raw,rx,lvl){const group=new THREE.Group(),solids=[],loose=[];let h=97;const R=()=>(h=(h*16807)%2147483647)/2147483647,all=raw.solids.map(q=>({x:q.x+(q.ax??q.x)*(rx-1),z:q.z,r:q.r}));
  // encombrement d'un élément, dans le repère du décor
  const bb=o=>{const B3=new THREE.Box3(),go=(q,M)=>{q.updateMatrix();const N=M.clone().multiply(q.matrix);if(q.isMesh){let b;if(q.isInstancedMesh){q.computeBoundingBox();b=q.boundingBox;}else{q.geometry.computeBoundingBox();b=q.geometry.boundingBox;}if(isFinite(b.min.x))B3.union(b.clone().applyMatrix4(N));}q.children.forEach(e=>go(e,N));},x=o.position.x,e=raw.base.find(b=>b.o===o);if(e)o.position.x=e.x;go(o,new THREE.Matrix4());o.position.x=x;return B3;};
  const cand=[],sets=new Map();
  for(const{o,x,m}of raw.base){const u=o.userData;if(u.stretch||u.solo||u.path||u.sol||u.anchors)continue;
    if(u.ax!==undefined){let key=[...sets.keys()].find(k=>Math.abs(k-u.ax)<.13);if(key===undefined)sets.set(key=u.ax,[]);sets.get(key).push(o);continue;}
    if(m||!(o.isGroup||o.castShadow)||raw.brick&&!o.isGroup)continue;const b=bb(o),w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z);if(w>.09&&w<(lvl>2?.95:.75)&&b.max.y-b.min.y>.03)cand.push({l:[o],b,w});}
  // les compositions (arbre et ses fleurs, sapin et ses boules) sont copiées d'un bloc
  const big=[];for(const l of sets.values()){const b=new THREE.Box3();l.forEach(o=>b.union(bb(o)));const w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z);if(w>.15&&w<1.5)big.push({l,b,w});}
  const add=(c,X,z,q,ry)=>{const cx=(c.b.min.x+c.b.max.x)/2,cz=(c.b.min.z+c.b.max.z)/2,y0=c.big?c.b.min.y+.02:raw.floor(cx,cz),y1=raw.floor(clamp(X/rx,-1.6,1.6),z),e=new THREE.Group(),f=new THREE.Group();f.position.set(-cx,-y0,-cz);
    for(const o of c.l){const k=o.clone(true),B=raw.base.find(b=>b.o===o);k.position.x=B.x;if(o.isInstancedMesh&&B.m)k.instanceMatrix.array.set(B.m);f.add(k);if(raw.loose.includes(o))loose.push(k);}
    e.add(f);e.position.set(X,y1,z);e.rotation.y=ry;e.scale.setScalar(q);group.add(e);const r=c.w/2*q;all.push({x:X,z,r:r*.9});if(c.b.max.y-y0>.2)solids.push({x:X,z,r:r*(c.big?.5:.75),top:y1+(c.b.max.y-y0)*q,ax:0});};
  const fit=(r,z0,z1,gap)=>{let best=null,m=-1;for(let i=0;i<60;i++){const X=(R()*2-1)*1.46*rx,z=z0+R()*(z1-z0);if(Math.abs(X)+r>1.62*rx)continue;let d=9;for(const q of all)d=Math.min(d,Math.hypot(q.x-X,q.z-z)-q.r-r);if(d>m){m=d;best=[X,z];}if(d>gap*3)break;}return m>gap?best:null;};
  const NB=raw.brick?0:lvl>2?(rx>1.8?4:2):rx>1.4?2:1;for(let i=0,k=0;i<20&&k<NB&&big.length;i++){const c=big[(i+Math.floor(R()*2))%big.length],q=(.72+R()*.4),p=fit(c.w/2*q*.75,-.75,.1,-.08);if(!p)continue;c.big=true;add(c,p[0],p[1],q,0);k++;}
  const N=Math.round(((rx-1)*20+(lvl-1)*7)*(raw.brick?.45:1));for(let i=0,k=0;i<120&&k<N&&cand.length;i++){const c=cand[Math.floor(R()*cand.length)],tall=c.b.max.y-c.b.min.y,q=(.78+R()*.34)*(lvl>2&&tall>c.w*1.1?1+R()*.5:1),p=fit(c.w/2*q*.9,-.82,tall<.2?.8:.45,.03);if(!p)continue;add(c,p[0],p[1],q,c.l[0].rotation.x||c.l[0].rotation.z||raw.flat?0:raw.brick?Math.floor(R()*4)*Math.PI/2:R()*6);k++;}
  for(const{o,m}of raw.base){const u=o.userData;if(!m||u.ax!==undefined||u.anchors||u.path)continue;const c=new THREE.InstancedMesh(o.geometry,o.material,o.count),a=c.instanceMatrix.array;a.set(m);for(let i=0;i<a.length;i+=16){const x=m[i+12],z=m[i+14],y=raw.floor(-x,z)-raw.floor(x,z);a[i+12]=-x*rx+.05;a[i+13]+=y;if(all.some(q=>q.r>.12&&Math.hypot(q.x-a[i+12],q.z-z)<q.r*.8))for(let j=0;j<12;j++)a[i+j]=0;}c.instanceColor=o.instanceColor;c.castShadow=o.castShadow;c.receiveShadow=true;c.frustumCulled=false;group.add(c);if(raw.loose.includes(o))loose.push(c);}
  return{group,free:new THREE.Group(),solids,loose,tick(){}};}
// première visite d'une chaîne ou d'une taille : la carte graphique prépare ses programmes derrière la neige, sans figer la page
// une visite : trois minutes dans un aquarium qu'on n'a pas encore, puis retour à la maison
function visite(dt){const v=S.vis;if(!v||v.k!==skin.id||pend>=0||v.t<=0&&(game||vie.sc||fxs.state))return;const a=Math.ceil(v.t/60);v.t-=dt;if(v.t<=0){if(game||vie.sc||fxs.state)return;const k=v.k;delete S.vis;closeSheet();channel(v.d);if(!posee)setTimeout(()=>vitrine(k,true),manual?0:1600);return;}const b=Math.ceil(v.t/60);if(b<a&&b>0&&!posee&&!sheetOpen()&&!game)say(`Encore ${b} minute${b>1?'s':''} de visite`,2.5);}
function visiter(k){S.vj={...S.vj,[k]:vie.jour()};S.vis={k,t:VISITE,d:S.skin};closeSheet();channel(SKINS.findIndex(s=>s.id===k));setTimeout(()=>say(`Bienvenue ! Trois minutes pour découvrir ${MONDES[k].n}`,4),manual?0:1500);}
function acheter(k){const c=MONDES[k].prix;if(S.coins<c||S.mo.includes(k))return;S.coins-=c;S.mo.push(k);if(S.vis?.k===k)delete S.vis;snd.coin();snd.win();hud();save();closeSheet();if(skin.id!==k)channel(SKINS.findIndex(s=>s.id===k));setTimeout(()=>say(`${MONDES[k].n} est à toi. Ses habitants t'attendent dans la boutique`,5),manual?0:1500);}
let hold=false,gap=0,tuneN=0;const prets=new Set(),frames=n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f();});
async function tune(key,label,fn){
  if(manual||prets.has(key)){prets.add(key);fn();return;}
  const me=++tuneN,z=$('zap'),t0=performance.now();hold=true;gap=0;$('zapt').textContent=label;z.className='';z.hidden=false;await frames(3);if(me!==tuneN)return;
  fn();prets.add(key);let t1=performance.now();
  try{const bl=skin.bloom&&!noBloom&&!clair;if(bl)glow();ren.setRenderTarget(bl?comp.renderTarget2:null);const p=ren.compileAsync(scene,cam);ren.setRenderTarget(null);await Promise.race([p,new Promise(r=>setTimeout(r,6000))]);}catch(e){ren.setRenderTarget(null);console.warn(e);}
  if(me!==tuneN)return;const t2=performance.now();render();await frames(2);if(me!==tuneN)return;
  dbg.load?.({total_ms:Math.round(performance.now()-t0),construction_ms:Math.round(t1-t0),programmes_ms:Math.round(t2-t1),gel_max_ms:Math.round(gap)});hold=false;zapOff();}
{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255*(.55+.45*((i>>9)&1));d.data[i]=d.data[i+1]=v;d.data[i+2]=v*1.06;d.data[i+3]=255;}g.putImageData(d,0,0);document.querySelector('#zap i').style.backgroundImage=`url(${c.toDataURL()})`;}
// passe toute la scène en matières légères, ou l'inverse : les programmes seront recompilés, d'où la neige
function legerMode(on){if(on===leger)return;leger=on;setFin(on?.5:1);prets.clear();ren.shadowMap.enabled=!on;if(pret)refit();}
const zapOff=()=>{const z=$('zap');z.className='out';setTimeout(()=>{if(!hold)z.hidden=true;},260);};
// les cloisons baignent dans l'eau : même teinte que la coque, voilée par la profondeur
// collection complète : les moulures prennent une nacre dorée
let nacreM=null;const dorer=()=>{const on=!!S.dor?.[skin.id];if(!on||!T)return;nacreM??=new THREE.MeshPhysicalMaterial({color:0xffe2a6,metalness:1,roughness:.13,iridescence:1,iridescenceIOR:2,iridescenceThicknessRange:[260,420],clearcoat:1,clearcoatRoughness:.06});legerize({traverse:f=>f({material:nacreM})});for(const n of['trim','edge','metal','feet','knob','dark'])T.parts[n].forEach(o=>o.material=nacreM);T.grille.montre(skin.id,{...mats[S.skin],mark:nacreM,sigle:nacreM});};
const habille=m=>{const f=m.face;m.cloison=wet(new THREE.MeshStandardMaterial({color:f.color,map:f.map||null,roughness:.62,metalness:(f.metalness||0)*.4}));return m;};
function applySkin(i){instants?.fin();
  skin=SKINS[i];S.skin=i;const first=!decors[i];
  if(decor){tank.remove(decor.group);decor.free.forEach(f=>tank.remove(f));}
  if(!decors[i]){const n=D.n,w=D.wide;setSize(1);decors[i]=buildDecor(skin.id,env);setSize(n,w);}decor=place(decors[i],skin.id);tank.add(decor.group);
  legerMode(niv()>3);if(!leger)envs[i]??=makeEnv(ren,skin);scene.environment=glassM.envMap=leger?null:envs[i];scene.environmentIntensity=skin.env;glassM.envMapIntensity=skin.glass??1;
  const m=mats[i]??=habille(skin.mats());
  for(const n of['face','body','trim','edge','knob','mark','dark','metal','feet','inside','cloison','label','rivet','studs','sigle'])T.parts[n].forEach(o=>{const M=m[n]||n==='sigle'&&m.mark;o.visible=!!M;if(M)o.material=M;});
  T.grille.montre(skin.id,m);T.panes.forEach(o=>o.material=glassM);legerize(tank);
  U.uWater.value.set(skin.water);U.uWaterTop.value.set(skin.waterTop);U.uDens.value=skin.dens;U.uCaus.value=skin.caus;U.uMin.value=skin.min;
  lamp.color.set(skin.lamp[0]);lamp.intensity=skin.lamp[1];hemi.color.set(skin.hemi[0]);hemi.groundColor.set(skin.hemi[1]);hemi.intensity=skin.hemi[2];key.color.set(skin.key[0]);key.intensity=skin.key[1];
  BG.a.value.set(skin.bg[0]);BG.b.value.set(skin.bg[1]);BG.c.value.set(skin.bg[2]);BG.g.value.set(...skin.glowAt);shaftM.uniforms.k.value=skin.shaft;BG.st.value=skin.stars||0;T.top.visible=skin.id!=='briques';U.uStud.value=skin.stud||0;ren.toneMapping=skin.tone?THREE.ACESFilmicToneMapping:THREE.NeutralToneMapping;ren.toneMappingExposure=1;expo=1;U.uRt.value=0;if(skin.rt){probe??=new Probe(tank,U);probe.f=0;probe.place(0,YB+(LEVEL-YB)*.42,D.oz+.05);}drop.material.opacity=skin.id==='jouet'?.3:.6;drop.material.color.set(skin.id==='jouet'?0x8a1f45:0);
  document.body.dataset.skin=skin.id;$('themeColor').content='#'+new THREE.Color(skin.bg[0]).getHexString();
  bub.forEach(b=>{b.y=9;b.wait=rand(0,3);});for(const l of live.values()){if(!free(l.pos))spotIn(l.pos);spotIn(l.goal);l.mat.uniforms.k.value=skin.fish;}
  toySync();night(nightK);vie.poserNids();dorer();
  // les voyageurs suivent, les habitants d'ici reprennent leur place
  if(pret&&S.fish){sync();for(const l of live.values()){l.pos.y=B.y1-.05;l.vel.y=-rand(.5,1.1);l.wait=rand(1,3);}}
  sons.ambiance();quality();ren.shadowMap.needsUpdate=true;return first;
}
const setView=n=>{if(n===D.n||pendV||pend>=0||game)return;pendV=n;statik=.01;snd.chan();};
function channel(i){if(i===S.skin||pend>=0||pendV||game)return;if(!ouvert(SKINS[i].id)){vitrine(SKINS[i].id);return;}if(S.vis&&S.vis.k!==SKINS[i].id)delete S.vis;eve.fin(true);bump('chaine');pend=i;statik=1;snd.chan(SKINS[i].id);buzz([10,40,10]);}

/* ---------- la prise en main ---------- */
// le doigt pousse une cible ; la télé la rattrape sans à-coups, quel que soit le rythme de l'écran tactile
let shk=0,spT=0,spN=0;
let pushY=0,pushP=0,restY=0,restP=0,wS=0,wP=0;
let roll=0,yaw=calm?.35:-2.7,pitch=.13,vy=0,vp=0,zoom=1,zoomT=1,intro=calm||manual?1:0,idle=0,agit=0,sx=0,sz=0,vsx=0,vsz=0,lastYaw=0,follow=null;
if(manual)yaw=.35;
const ray=new THREE.Raycaster(),nd=new THREE.Vector2(),lay={wide:false,rot:false,land:null},IW=()=>(poser?.win||window).innerWidth,IH=()=>(poser?.win||window).innerHeight,VW=()=>lay.rot?IH():IW(),VH=()=>lay.rot?IW():IH();
// en mode horizontal forcé, l'interface est tournée d'un quart de tour : on ramène le doigt dans son repère
const pt=e=>lay.rot?{x:e.clientY,y:IW()-e.clientX}:{x:e.clientX,y:e.clientY};
const aim=(x,y)=>ray.setFromCamera(nd.set(x/VW()*2-1,1-y/VH()*2),cam);
const toPx=p=>{const q=tank.localToWorld(p.clone()).project(cam);return{x:(q.x+1)/2*VW(),y:(1-q.y)/2*VH()};};
// la vitre est aux poissons, le cadre et le fond servent à tourner
const onGlass=(x,y)=>{aim(x,y);const h=ray.intersectObjects([...T.panes,...T.parts.face,...T.parts.body,...T.parts.trim,T.dial,T.hopper,T.btn.menu.g,T.btn.lamp.g],true)[0];return!!h&&T.panes.includes(h.object);};
const nearest=(list,x,y,max,f)=>{let b=null,d=max;for(const o of list){const q=toPx(f(o)),e=Math.hypot(q.x-x,q.y-y);if(e<d){d=e;b=o;}}return b;};
const unit=()=>{const a=toPx(new V(0,.3,0)),b=toPx(new V(0,1.3,0));return Math.hypot(a.x-b.x,a.y-b.y);};
const ptr=new Map();let mode=null,start=null,pinch=0,mid=null,lure=null,lureT=0,lureS=null,vor=0,vorD=1,spin=0,pendV=0,grow=1,growV=0;
// laver : l'éponge est large, efface là où elle passe et mousse dès le premier contact. Toucher suffit, frotter va plus vite
const local=(d,x,y)=>{aim(x,y);const n=new V(0,0,1).transformDirection(d.o.matrixWorld),q=ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n,d.o.getWorldPosition(new V())),new V());return q?d.o.worldToLocal(q):null;};
const portee=()=>Math.max(.15,24/unit());
const deFace=d=>U.uCamT.value.clone().sub(d.o.position).normalize().dot(d.n)>.12;
const tache=(x,y,loin)=>{const R=portee();return dirt.find(d=>{if(d.fin||deFace(d)===!!loin)return false;const q=local(d,x,y);return q&&Math.hypot(q.x,q.y)<d.s*.4+R;});};
let vise=null;const viser=a=>{const T=2*Math.PI;vise=a+Math.round((yaw-a)/T)*T;vy=vp=pushY=pushP=restY=restP=0;pitch=lerp(pitch,.12,.3);};
const tacheLoin=(x,y)=>{const d=tache(x,y,true);if(!d)return false;viser(d.face);say('Elle est de l\'autre côté : je te tourne le bac',2.5);return true;};
let motT=0;
function frotte(x,y,x0=x,y0=y,fort=false){const R=portee()*(fort?1.5:1);let touche=false;
  for(const d of[...dirt]){if(d.fin||!deFace(d))continue;const b=local(d,x,y),a=local(d,x0,y0);if(!a||!b)continue;const vx=b.x-a.x,vy=b.y-a.y,L=Math.hypot(vx,vy),au=(px,py)=>{const k=L?clamp(((px-a.x)*vx+(py-a.y)*vy)/(L*L),0,1):0;return Math.hypot(a.x+vx*k-px,a.y+vy*k-py);};
    if(au(0,0)>d.s*.42+R)continue;touche=d;d.vu=1;const f=fort?.55:Math.min(.5,.05+.42*L/R),g=d.cx,n=Math.max(1,Math.ceil(L/(R*.6))),r=R/d.s*64;let h=0;TEMOINS.forEach(([u,v],i)=>{const e=au(u*d.s,v*d.s);d.w[i]*=e<R?1-f:.985;h+=d.w[i];});d.hp=h/TEMOINS.length;
    g.globalCompositeOperation='destination-out';for(let i=1;i<=n;i++){const X=32+(a.x+vx*i/n)/d.s*64,Y=32-(a.y+vy*i/n)/d.s*64,q=g.createRadialGradient(X,Y,r*.35,X,Y,r);q.addColorStop(0,`rgba(0,0,0,${f})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}d.mp.needsUpdate=true;
    if(d.hp<.28){d.fin=.001;propre(d);}}
  if(touche){const P=performance.now();coach.eponge(x,y,x-x0);if(P-motT>85){motT=P;const p=local(touche,x,y);if(p)for(let i=0;i<(fort?8:4);i++){const a=rand(0,6.283),r=rand(.1,.34);pop('mousse',tank.worldToLocal(touche.o.localToWorld(new V(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.8-.05,.04))).add(new V(0,0,-.1)),1,rand(.15,.29));}buzz(5);}sons.frotte(.25+Math.hypot(x-x0,y-y0)/24);}return touche;}
function propre(d){gain(2);bump('laver');vie.fait('algue');for(const l of vie.vifs())vie.soin(l,10,'propre');pop('mousse',d.o.position,5,.15);pop('etincelle',d.o.position,3,.15);snd.bulles(3);snd.note(4,.024,.08);buzz([10,30,14]);
  const reste=dirt.filter(q=>!q.fin);if(reste.length&&!reste.some(deFace)){say('Il en reste une ailleurs : tourne le bac, ou touche-la',4);return;}
  if(!reste.length){say('Vitre impeccable !');for(let i=0;i<7;i++)setTimeout(()=>{if(!game)pop('etincelle',new V(D.x(rand(-1,1)),D.y(rand(-.3,1.2)),D.z(1)),1,.2);},i*110);[2,4,7].forEach((n,i)=>snd.note(n,.026,.2+i*.13));save();}}
/* ---------- la télé est l'interface : bouton de chaîne, trémie, compteur de pièces, lumière ---------- */
const TV={dial:()=>T.dial,hopper:()=>T.hopper,menu:()=>T.btn.menu.g,lamp:()=>T.btn.lamp.g},anc={dial:()=>T.dial.position,hopper:()=>T.hopper.position.clone().add(new V(0,.42,.2)),menu:()=>T.btn.menu.g.position,lamp:()=>T.btn.lamp.g.position};
// quel organe est sous le doigt ? d'abord le toucher exact, puis une marge confortable pour les petits boutons
function hotspot(x,y){if(game)return'';aim(x,y);const l=Object.keys(TV),h=ray.intersectObjects([...l.map(k=>TV[k]()),...T.panes,...T.parts.face,...T.parts.body,...T.parts.trim],true)[0];
  if(h)for(const k of l){const g=TV[k]();for(let o=h.object;o;o=o.parent)if(o===g)return k;}
  if(h&&T.panes.includes(h.object))return'';const c=U.uCamT.value,u=unit();let b='',d=1;for(const[k,dx]of[['menu',-.6],['menu',0],['menu',.6],['lamp',0],['dial',0]]){const p=anc[k]().clone();if(dx)p.x+=dx*T.btn.menu.w;if(c.z-p.z<.35*Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z))continue;const q=toPx(p),r=Math.max(27,(k==='dial'?.36:T.btn[k].r)*u*1.25),e=Math.hypot(q.x-x,q.y-y)/r;if(e<d){d=e;b=k;}}return b;}
const press={k:'',t:0,id:0,long:false,was:''};
const suivante=()=>{let i=S.skin;do i=(i+1)%SKINS.length;while(!ouvert(SKINS[i].id));return i;};
function act(k,was=''){if(k==='dial'){const i=suivante();if(i===S.skin)openSheet('chaine');else channel(i);}else if(k==='hopper'){S.tr=(S.tr|0)+1;feed();}else if(k==='lamp')$('b-lamp').onclick();else if(!was){if(cadeaux()>0){rayon='oeufs';openSheet('oeufs');}else openSheet('poissons');}}
const unhold=()=>{clearTimeout(press.id);$('hold').hidden=true;};
// appui long : l'anneau se remplit sous le doigt, puis la fenêtre s'ouvre
function holdOn(k){const q=toPx(anc[k]()),o=$('hold');press.id=setTimeout(()=>{o.style.left=q.x+'px';o.style.top=q.y+'px';o.hidden=false;press.id=setTimeout(()=>{unhold();press.long=true;press.k='';vy=vp=0;buzz([12,40,20]);S.appui=1;if(k==='dial')openSheet('chaine');else tray();},460);},160);}
// friandises : un plateau s'ouvre à côté de la trémie ; on peut glisser le doigt dessus sans le lever
// Il reste ouvert tant qu'on se sert. La première case dit qui va manger : la toucher passe au poisson suivant
let trayT=0,trayL=0;const mangeur=()=>trayL&&live.get(trayL)?.f||null;
function trayDraw(){const o=$('tray'),L=[...live.values()].filter(l=>l.f.id>0).sort((a,b)=>!!b.f.ac-!!a.f.ac||a.f.id-b.f.id),f=mangeur();
  o.replaceChildren(h('button',{cls:'mange','aria-label':f?`Pour ${nom(f)}, toucher pour changer`:'Pour tout le monde, toucher pour choisir',on:()=>{const i=L.findIndex(l=>l.f.id===trayL);trayL=i+1<L.length?L[i+1].f.id:0;snd.blip();const l=live.get(trayL);if(l){l.joy=1;l.wake=4;pop('heart',l.pos,1,.14);}trayDraw();}},f?tete(...vu(f)):thumb(icon('snack',0)),h('b',{textContent:f?nom(f):'Pour tous'})),
    ...Object.keys(TREATS).map(k=>{const n=S.treats[k]||0,c=TREATS[k][2];return h('button',{disabled:!n&&S.coins<c,'aria-label':TREATS[k][0]+(n?`, ${n} en réserve`:`, ${c} pièces`),on:()=>{if(!S.treats[k]){if(S.coins<c)return;S.coins-=c;S.treats[k]=1;snd.coin();}giveTreat(k,mangeur()?.id||0);trayDraw();}},thumb(icon(k)),h('b',{textContent:TREATS[k][0].replace('Sucre p','P')}),n?h('i',{textContent:'× '+n}):h('i',{},thumb(icon('coin')),String(c)));}));trayT=9;}
function tray(){const o=$('tray');if(near.l)trayL=near.l.f.id;else if(!live.has(trayL))trayL=0;trayDraw();
  o.hidden=false;document.body.classList.add('plateau');const q=toPx(anc.hopper()),w=o.offsetWidth,H=o.offsetHeight,x=clamp(q.x-w*.3,Math.min(10,(VW()-w)/2),VW()-w-10),up=q.y-H-34>8;o.style.left=x+'px';o.style.top=clamp(up?q.y-H-30:q.y+34,8,VH()-H-8)+'px';o.classList.toggle('bas',!up);o.style.setProperty('--n',clamp(q.x-x,26,w-26)+'px');tone(500,900,.1,'triangle',.07);}
const trayOff=()=>{$('tray').hidden=true;document.body.classList.remove('plateau');},overTray=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#tray button');return b&&!b.disabled?b:null;};
el.addEventListener('contextmenu',e=>e.preventDefault());
// une fenêtre ouverte au lever du doigt recevrait le clic qui suit, à un bouton au hasard : on l'avale
let leve=0;addEventListener('pointerdown',e=>{leve=0;idle=0;if(dbg.on)dbg.toucher(e.timeStamp);},{capture:true});addEventListener('click',e=>{if(e.isTrusted&&leve&&performance.now()-leve<400&&!el.contains(e.target)){e.stopPropagation();e.preventDefault();}leve=0;},{capture:true});
el.addEventListener('pointerdown',e=>{
  if(posee)poser.montrer();finOff();press.was=sheetKind;const ouvert=!$('tray').hidden;trayOff();aideOff();
  closeSheet();el.setPointerCapture(e.pointerId);const P=pt(e);Object.assign(P,{x0:P.x,y0:P.y,t:performance.now(),far:0});ptr.set(e.pointerId,P);idle=0;if(intro<1){intro=1;}
  if(ptr.size>1&&!game&&(mode==='scrub'||tache(P.x,P.y))){if(mode==='lure')lure=null;mode='scrub';start??={x:P.x,y:P.y,t:P.t,moved:0};frotte(P.x,P.y);return;}
  vise=null;
  if(ra.on){ra.geste('bas',[...ptr.values()]);mode='ra';start=null;return;}
  // le carillon répond dès que le doigt se pose, et à plusieurs doigts
  if(game?.ctl==='touche'){gameTap(P.x,P.y,unit());mode='touche';start=null;return;}
  if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};lure=null;unhold();press.k='';mode='pinch';return;}
  start={x:P.x,y:P.y,t:performance.now(),moved:0};vy=vp=0;restY=restP=0;press.long=false;const org=press.k=ouvert?'':hotspot(P.x,P.y);if(org){press.t=.14;if(org==='dial'||org==='hopper')holdOn(org);snd.tick();}
  mode=game?.ctl==='manche'?'manche':game?.ctl==='steer'?'steer':game?.ctl==='tilt'?'tilt':org?'turn':!game&&(tache(P.x,P.y)&&onGlass(P.x,P.y))&&frotte(P.x,P.y)?'scrub':!(game&&game.cam==='libre')&&onGlass(P.x,P.y)?'glass':'turn';if(mode==='glass'&&!coach.m)start.l=onNear(P.x,P.y)?near.l:nearest(live.values(),P.x,P.y,Math.max(26,unit()*.26),l=>l.pos);if(mode==='steer'){game.aim={...P};EX[game.k].down?.(game);}if(mode==='manche')mancheA(P,true);if(mode==='tilt')game.t0={...P};el.style.cursor=mode==='turn'?'grabbing':'';
});
el.addEventListener('pointermove',e=>{
  const p=ptr.get(e.pointerId);if(!p)return;const Q=pt(e),dx=Q.x-p.x,dy=Q.y-p.y;p.x=Q.x;p.y=Q.y;p.far=Math.max(p.far,Math.hypot(p.x-p.x0,p.y-p.y0));idle=0;if(ra.on){ra.geste('bouge',[...ptr.values()]);return;}
  if(mode==='pinch'&&ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(!fige())zoomT=clamp(zoomT*d/pinch,.7,2.2);pinch=d;const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(!fige()){pushY+=(m.x-mid.x)*.0085;pushP+=(m.y-mid.y)*.005;}mid=m;return;}
  if(press.long){const b=overTray(e);for(const o of $('tray').children)o.classList.toggle('vise',o===b);return;}
  if(!start)return;start.moved+=Math.abs(dx)+Math.abs(dy);if(press.k&&start.moved>10){unhold();press.k='';}
  if(!game&&(mode==='glass'||mode==='lure')&&p.far>6&&tache(p.x,p.y)){mode='scrub';lure=null;}
  if(mode==='scrub'){frotte(p.x,p.y,p.x-dx,p.y-dy);coach.eponge(p.x,p.y,dx);}else if(mode==='steer'&&game)game.aim={x:p.x,y:p.y};else if(mode==='manche'&&game)mancheA(p);else if(mode==='tilt'&&game?.t0){game.tx=clamp((p.x-game.t0.x)/95,-1,1);game.ty=clamp((p.y-game.t0.y)/95,-1,1);}
  else if(mode==='turn'&&start.moved>6&&!fige()){const k=.0085/zoom**.5;pushY+=dx*k;pushP+=dy*k*.6;}
});
const mou=()=>clamp(Math.min(VW(),VH())*.04,15,30),court=(p,e)=>e.type==='pointerup'&&p.far<mou()&&performance.now()-p.t<650;
const up=e=>{const p=ptr.get(e.pointerId);if(!ptr.delete(e.pointerId))return;leve=performance.now();
  if(ra.on){ra.geste('haut');if(!ptr.size)mode=start=null;return;}
  if(game?.ctl==='touche'){if(!ptr.size)mode=start=null;return;}
  if(mode==='scrub'){if(court(p,e)){frotte(p.x,p.y,p.x,p.y,true);const q=pressant(p.x,p.y);if(q)pet(q);}if(!ptr.size){coach.pose();mode=null;start=null;}return;}
  // l'autre main tient la tablette, un pouce sur l'écran : le toucher compte quand même
  if((mode==='pinch'||mode==='wait')&&ptr.size&&court(p,e)){tap(p.x,p.y);mode='wait';return;}
  if(mode==='manche'&&!ptr.size)mancheOff();
  unhold();press.k='';if(press.long){press.long=false;const b=e.type==='pointerup'&&overTray(e);if(b)b.click();mode=null;start=null;return;}if(mode==='lure'){lure=null;for(const l of live.values())if(l.pos.distanceTo(lt)<.9)l.joy=.5;}if((mode==='turn'||mode==='glass'||mode==='lure')&&start&&court(p,e)){vy=vp=0;tap(p.x,p.y);}if(mode==='steer'&&game&&e.type==='pointerup')EX[game.k].up?.(game);if(!ptr.size){if(mode==='tilt'&&game)game.tx=game.ty=0;mode=null;start=null;}else mode='wait';};
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();if(ra.on){ra.molette(Math.exp(e.deltaY*.0012));return;}if(fige())return;zoomT=clamp(zoomT*Math.exp(-e.deltaY*.0012),.7,2.2);idle=0;},{passive:false});
addEventListener('keyup',e=>{delete fleches[e.key];});addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.key==='Escape')closeSheet();if(k&&game?.ctl==='manche'){fleches[e.key]=1;idle=0;e.preventDefault();return;}if(k&&!sheetOpen()&&!fige()){vy+=k[0]*1.6;vp+=k[1]*.8;idle=0;e.preventDefault();}});

const pressant=(x,y)=>{const u=unit(),L=[...live.values()].filter(l=>l.need);return nearest(L,x,y,Math.max(30,u*.22),l=>l.bub?.position||l.pos)||nearest(L,x,y,Math.max(30,u*.28),l=>l.pos);};
function tap(x,y){
  const u=unit();
  if(game){gameTap(x,y,u);return;}
  if(fxs.state){const q=fxs.pos(new V()).project(cam),X=(q.x*.5+.5)*VW(),Y=(-q.y*.5+.5)*VH();if(Math.hypot(X-x,(Y-y)*.8)<Math.max(46,u*.85)){tapEgg();return;}}
  {const k=hotspot(x,y);if(k){act(k,press.was);return;}}
  if(tagT>0&&performance.now()-petT>1000&&x>tagR[0]&&x<tagR[0]+tagR[2]&&y>tagR[1]&&y<tagR[1]+tagR[3]&&!nearest(live.values(),x,y,Math.max(26,u*.24),l=>l.pos)){carnet.choisir(tagL.f.id);versPage('poissons');snd.blip();return;}
  if(eve.tap(x,y)||instants.tap(x,y))return;
  const M=coach.k();
  // pendant une envie, la vitre entière sert au geste demandé
  if(M==='toc'){aim(x,y);const h=ray.intersectObjects(T.panes)[0];if(h){knock(tank.worldToLocal(h.point.clone()),h);return;}}
  if(onNear(x,y)){near.d=Math.max(near.d,near.t+4);if(M==='tour'&&near.l===coach.m.l)trick(near.l);else pet(near.l);return;}
  if(M==='surface'){aim(x,y);if(surface())return;const q=toPx(new V(D.hole.x,D.hole.y,D.hole.z));if(Math.hypot(q.x-x,q.y-y)<Math.max(70,u*.6)){aim(q.x,q.y);if(surface())return;}}
  // un poisson qui demande quelque chose passe avant tout le reste, et sa bulle compte autant que lui
  {const q=pressant(x,y);if(q){pet(q);return;}}
  const c=nearest(coins,x,y,Math.max(32,u*.22),c=>c.g.position);
  if(c){pop('coin',c.g.position,3,.13);tank.remove(c.g);coins.splice(coins.indexOf(c),1);gain(10);bump('piece');vie.fait('piece');snd.coin();save();return;}
  {const q=nearest(vie.nids,x,y,Math.max(32,u*.28),q=>q.oe.position);if(q){vie.touchNid(q);return;}}
  const l=nearest(live.values(),x,y,Math.max(38,u*.4),l=>l.pos);
  // un poisson visé de près passe avant la surface de l'eau, sinon l'eau répond d'abord
  {const q=balle&&toPx(balle.p);if(q&&Math.hypot(q.x-x,q.y-y)<Math.max(34,u*.28)){tapeBalle();return;}}
  const hit=l&&(q=>Math.hypot(q.x-x,q.y-y)<Math.max(24,u*.22))(toPx(l.pos));
  if(hit){pet(l);return;}
  if(tacheLoin(x,y))return;
  aim(x,y);if(surface())return;if(l){pet(l);return;}
  const h=ray.intersectObjects(T.panes)[0];if(h)knock(tank.worldToLocal(h.point.clone()),h);
}
let lastPet=null,petT=0,tagR=[0,0,0,0];
function pet(l){const f=l.f,now=performance.now();if(l.ctrl)return;petT=now;if(!sheetOpen())carnet.sel=f.id;if(vie.toucher(l))return;if(lastPet&&lastPet.l===l&&now-lastPet.t<600&&!l.need&&!l.trick&&(l.f.adult||now-lastPet.t<420)){lastPet=null;trick(l);if(!l.f.adult)return;}else lastPet={l,t:now};
  {const T=U.uT.value,b=l.need==='amour';if(!(l.petT>T)){love(f,b?8:3);l.petT=T+2.5;}vie.soin(l,l.petC>T?8:15,'calin');l.petC=T+.4;vie.fait('calin',l);}
  bump('calin');l.joy=1.4;l.open=.6;pop('heart',l.pos,3);snd.love();buzz(8);tag(l);save();}
// tours, friandises, surface de l'eau
function trick(l){if(l.trick)return;if(!l.f.adult){say('Trop petit pour les tours : fais-le grandir',2.5);return;}const k=(l.tk=((l.tk??l.f.id)+1)%3);l.trick={k,t:0,d:[.85,1,1.1][k]};l.open=.5;l.wake=4;tone(500,1200,.18,'triangle',.1);buzz([8,30,8]);if(k===2){const n=U.uCamT.value.clone().sub(l.pos).normalize();ring(l.pos.clone(),n);pop('heart',l.pos,4,.13);}tip('tour');bump('tour');vie.fait('tour',l);vie.soin(l,14,'tour');if(!(l.paid>U.uT.value)){l.paid=U.uT.value+12;setTimeout(()=>{gain(2);snd.coin();},700);}}
const TREATS={piment:['Piment','Une fusée pendant 9 secondes',15,9],gateau:['Gâteau','Un géant pendant 40 secondes',20,40],petillant:['Sucre pétillant','Arc-en-ciel pendant 25 secondes',20,25]};
function giveTreat(k,pour=0){if(game||!(S.treats[k]>0))return;if(coach.k()===k)pour=coach.m.f.id;S.treats[k]--;vides.add(k);hatchT=1.1;const m=spr(icon(k),.22,false);m.renderOrder=0;m.material.alphaTest=.5;m.position.set(rand(-.2,.2),LEVEL+.4,rand(.05,.35));food.push({m,vy:-.9,ph:rand(0,6),rest:0,wet:false,kind:k,pour});tone(700,400,.08,'triangle',.08);tip('friandise');hud();save();}
// le même goûter plusieurs fois de suite : l'effet grandit et dure, jusqu'à quatre fois
function effect(l,k){const b=l.boost?.k===k?l.boost:null,n=b?Math.min(4,b.n+1):1;l.boost={k,n,t:Math.min(TREATS[k][3]*3,(b?.t||0)+TREATS[k][3])};l.mat.uniforms.flash.value=1.5;l.joy=1.5;love(l.f,25);vie.soin(l,45,'friandise');vie.fait(k,l);bump('friandise');snd.win();say(nom(l.f)+(n>3?{piment:' est une comète !',gateau:' est un vrai ballon !',petillant:' est un feu d\'artifice !'}[k]:{piment:' prend feu !',gateau:' gonfle, gonfle…',petillant:' voit la vie en couleurs'}[k])+(n>1?` × ${n}`:''),2.5);}
function surface(){const c=U.uCamT.value;if(c.y<LEVEL+.1)return false;const n=new V(0,1,0).transformDirection(tank.matrixWorld),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,tank.localToWorld(new V(0,LEVEL,0))),w=ray.ray.intersectPlane(pl,new V());if(!w)return false;const p=tank.worldToLocal(w.clone());
  // par l'ouverture du toit, l'eau est à portée de main : la coque, pleine pour le calcul, ne compte pas
  const o=tank.worldToLocal(ray.ray.origin.clone()),v=tank.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(o),k=(D.hole.y-o.y)/v.y;
  if(k>0&&Math.hypot(o.x+v.x*k-D.hole.x,o.z+v.z*k-D.hole.z)<D.hole.r*1.2){p.x=clamp(p.x,-B.x,B.x);p.z=clamp(p.z,D.z(-.7),D.z(.9));}
  else{if(p.z<D.z(-.95)||p.z>D.z(1.05)||Math.abs(p.x)>extX(clamp(p.z,D.z(-.95),D.z(.9)),LEVEL)-.04)return false;const d=w.distanceTo(cam.position),h=ray.intersectObjects([...T.parts.face,...T.parts.body,...T.parts.inside],true)[0];if(h&&h.distance<d-.02)return false;}
  U.uRip.value.set(p.x,p.z,0,.085);snd.plop();buzz(10);agit=Math.min(1,agit+.12);pop('goutte',p,5,.1);toys.T.canard.push?.(p.x,p.z,.9);tip('surface');bump('surface');vie.fait('surface');[...live.values()].filter(l=>!l.need||l.need!=='bagarre').sort((a,b)=>Math.hypot(a.pos.x-p.x,a.pos.z-p.z)-Math.hypot(b.pos.x-p.x,b.pos.z-p.z)).slice(0,3).forEach(l=>{l.curio=2.6;l.wake=4;l.goal.set(clamp(p.x+rand(-.25,.25),-B.x,B.x),B.y1,clamp(p.z+rand(-.15,.15),B.z0,B.z1));});return true;}
/* ---------- la balle : un poisson qui s'ennuie en réclame une, une touche la relance, et tout le monde court après ---------- */
let balle=null;
function lancerBalle(l){if(!balle){const o=spr(icon('balle',S.skin),.3,false);o.renderOrder=0;o.material.alphaTest=.5;o.material.depthWrite=true;balle={o,p:o.position,v:new V(),t:0,r:0,w:0};}l??=near.l;const c=l?l.pos:new V(0,lerp(YB,LEVEL,.5),D.z(.3)),s=c.x>0?-1:1;balle.p.set(clamp(c.x+s*.3,-B.x,B.x),Math.min(B.y1,c.y+.35),clamp(c.z,B.z0,B.z1));balle.v.set(s*rand(.7,1.2),.9,rand(-.2,.2));balle.t=22;balle.w=s*4;if(l){l.joy=1;l.rest=0;}snd.plop();buzz(8);bump('balle');}
function tapeBalle(){const b=balle;b.v.set(rand(-1.3,1.3),rand(1,1.7),rand(-.5,.5));b.w=rand(-9,9);b.t=Math.max(b.t,14);snd.blip();buzz(8);pop('bulle',b.p,3,.09);for(const l of live.values())if(l.pos.distanceTo(b.p)<1.2){l.wake=4;vie.soin(l,3,'balle');}}
function stepBalle(dt,t){const b=balle;if(!b)return;b.t-=dt;b.o.visible=!game;if(b.t<=0||game){pop('bulle',b.p,4,.1);tank.remove(b.o);b.o.material.dispose();balle=null;return;}
  // collé à la vitre, il joue sans bouger : la balle revient vers lui
  if(near.l&&near.l.nk>.4){dir.subVectors(near.l.pos,b.p);b.v.addScaledVector(dir,dt*1.5);}
  b.v.y+=(-.55+Math.sin(t*1.3)*.12)*dt;b.v.multiplyScalar(Math.exp(-dt*.62));b.p.addScaledVector(b.v,dt);const fl=decor.floor(b.p.x,b.p.z)+.16;if(b.p.y<fl){b.p.y=fl;b.v.y=Math.abs(b.v.y)*.72+.12;}if(b.p.y>B.y1+.12){b.p.y=B.y1+.12;b.v.y*=-.4;}
  if(Math.abs(b.p.x)>B.x){b.p.x=Math.sign(b.p.x)*B.x;b.v.x*=-.8;}if(b.p.z<B.z0||b.p.z>B.z1){b.p.z=clamp(b.p.z,B.z0,B.z1);b.v.z*=-.8;}
  for(const s of decor.solids){if(b.p.y>s.top+.1)continue;const x=b.p.x-s.x,z=b.p.z-s.z,e=Math.hypot(x,z)||.01,q=s.r+.13;if(e<q){b.p.x=s.x+x/e*q;b.p.z=s.z+z/e*q;b.v.x+=x/e*.4;b.v.z+=z/e*.4;}}
  for(const l of live.values()){if(l.off||l.ctrl||SPECIES[l.f.sp].m==='crab'&&b.p.y-l.pos.y>.4)continue;const d=l.pos.distanceTo(b.p);if(d<(near.l===l?.62:.3)*(SPECIES[l.f.sp].big||1)+.06&&!(l.balT>t)){l.balT=t+.9;dir.subVectors(b.p,l.pos).normalize();b.v.set(dir.x*rand(.9,1.4),rand(.7,1.25),dir.z*.5);b.w=dir.x*8;l.joy=.6;l.open=.2;vie.soin(l,12,'balle');vie.fait('balle',l);snd.blip();pop('bulle',b.p,2,.08);}}
  b.w*=Math.exp(-dt*.8);b.r+=b.w*dt;b.o.material.rotation=-b.r;b.o.scale.setScalar(.3+(b.t<.4?-.3*(1-b.t/.4):0));}
let serie=0;const appel={t:0,l:null,x:0};
function knock(p,h){tip('toc');vie.fait('toc');snd.knock();buzz(12);const n=h.face.normal.clone();if(n.dot(tank.worldToLocal(cam.position.clone()).sub(p))<0)n.negate();ring(p,n);
  let calmed=false;for(const l of live.values()){if(l.need==='bagarre'){setNeed(l,null);calmed=true;}if(base(l.f.sp)===2)l.puff=2.4;if(!(l.tocT>U.uT.value)){l.tocT=U.uT.value+2;vie.soin(l,4,'toc');}l.wake=5;l.curio=rand(2,3.4);l.goal.set(clamp(p.x*.78+rand(-.3,.3),-B.x,B.x),clamp(p.y+rand(-.25,.25),B.y0,B.y1),clamp(p.z*.72+rand(-.12,.12),B.z0,B.z1));}
  {const T0=U.uT.value;serie=T0-knockT<1.5?serie+1:1;knockT=T0;appel.t=0;if(!calmed&&serie===2&&!near.l&&!coach.m){const n=[...live.values()].filter(l=>l.need!=='bagarre').sort((a,b)=>a.pos.distanceTo(p)-b.pos.distanceTo(p))[0];if(n){appel.l=n;appel.x=clamp(p.x/D.hi[0],-1,1)*.7;appel.t=.7;}}}
  if(calmed){gain(5);vie.fait('paix');vie.xp(1);say('Toc toc : la bagarre est finie. +5 pièces');save();}}

/* ---------- de près : un poisson vient se coller à la vitre ---------- */
const near={l:null,t:0,d:0,k:0,next:50,ox:0,oy:0,ax:new THREE.Vector4(0,0,1,1),w:1,h:1,dir:new V(),spot:new V(),sc:1};
// 0 jamais, 1 de temps en temps, 2 souvent
const rest0=()=>[1e9,rand(40,75),rand(14,28)][S.prox??1];let knockT=-9;
function visit(l,d=8){if(!l||fxs.state||vie.sc||l.need==='bagarre'||l.off||l.ctrl)return false;if(near.l===l){near.d=Math.max(near.d,near.t+d);return true;}if(near.l)leave(near.l);Object.assign(near,{l,t:0,d,ox:rand(-.6,.6),oy:rand(-.4,.4),next:rest0(),dir:new V()});l.wake=d+3;l.rest=0;l.trick=null;l.joy=Math.max(l.joy,.4);tone(320,760,.35,'sine',.05);pane(true);return true;}
function leave(l){if(near.l===l)near.l=null;l.curio=0;spotIn(l.goal);l.goal.z=l.pos.z>0?B.z0:B.z1*.4;l.wait=rand(3,6);}
// face du bac tournée vers le joueur, et la place qu'on y a
function pane(force){const c=U.uCamT.value,x=c.x,z=c.z-D.oz,hx=D.hi[0],hz=(D.hi[2]-.32-D.lo[2])/2,o=near.ax,side=Math.abs(x)*hz>Math.abs(z)*hx*1.25,n=side?[Math.sign(x),0]:[0,Math.sign(z)||1];
  if(!force&&(n[0]!==o.x||n[1]!==o.z))return false;const w=side?hx-.05:n[1]>0?D.hi[2]-.34:-(D.lo[2]+.02);o.set(n[0],0,n[1],w);const l=Math.hypot(c.x,c.z)||1,cs=Math.abs(side?c.x:c.z)/l;near.w=(side?hz*1.7:D.hi[0]*1.86)*clamp(cs,.5,1);near.h=LEVEL-YB-.1;return true;}
function stepNear(dt,t){
  if(near.l&&!live.has(near.l.f.id))near.l=null;const l=near.l;
  // l'heure de la prochaine visite spontanée ; c'est le chef d'orchestre (vie.js) qui choisit le bon moment
  if(!l){if(!game&&!vie.sc&&!sheetOpen()&&nightK<.4&&intro>=1&&mode!=='turn'&&!lure&&!coach.m&&!fxs.state)near.next-=dt;return;}
  near.t+=dt;if(game&&!game.free||l.need==='bagarre'||!pane()||near.t>near.d&&!game&&!(lure&&near.t<40)){leave(l);return;}
  const K=SPECIES[l.f.sp],o=near.ax,w=(K.w||W)*PX*(l.f.adult?.86:.62),h=(K.h||H)*PX*(l.f.adult?.86:.62);near.sc=Math.max(1.3,Math.min(near.w*.84/w,near.h*[0,.94,.88,.74][D.n]/h,7));
  const fx_=Math.max(0,near.w-w*near.sc)/2,fy=Math.max(0,near.h-h*near.sc)/2,mid=(LEVEL+YB)/2+(K.m==='crab'?.2:.05)*near.h/2;let a=near.ox*fx_,b=near.oy*fy;
  // le doigt sur la vitre le promène, en grand
  const rx=o.z,rz=-o.x;if(lure){a=clamp(lure.x*rx+(lure.z-(o.x?D.oz:0))*rz,-fx_*1.15,fx_*1.15);b=clamp(lure.y-mid,-fy*1.1,fy*1.1);near.ox=fx_?clamp(a/fx_,-1,1):0;near.oy=fy?clamp(b/fy,-1,1):0;}
  const dep=o.w-.16;near.spot.set(o.x*dep+rx*a,mid+b,o.z*dep+rz*a+(o.x?D.oz:0));}
// vrai quand le doigt touche le poisson en gros plan
const onNear=(x,y)=>{const l=near.l;if(!l||!(l.nk>.5))return false;const q=toPx(l.m.position),K=SPECIES[l.f.sp],k=l.big*(l.f.adult?.4:.3);return Math.abs(q.x-x)<(K.w||W)*k&&Math.abs(q.y-y)<(K.h||H)*k;};

/* ---------- mini-jeux ---------- */
let game=null;const GAMES=LIST;
// jeu où le doigt ne doit pas faire tourner le bac
const fige=()=>!!game&&!game.free&&game.cam!=='libre';
const effet=m=>{const A=AMB[skin.id];return m.a.split(' ').some(k=>k in A)?A.m:'';};
// niveau choisi pour un jeu, et la case où son record est rangé
const nivo=m=>{const d=S.dif?.[m.k]|0;return niveaux(m).includes(d)?d:0;},clef=(k,d)=>k+(d||'');
function play(k,snap){if(game||pend>=0||pendV)return;vie.abrege();if(!snap)instants.fin();lure=null;closeSheet();finOff();stopFollow();if(near.l&&!snap)leave(near.l);if(!snap)for(const l of live.values())l.nk=l.nv=0;const m=GAMES.find(g=>g.k===k),d=snap?0:nivo(m);
  eve.fin(true);if(balle)balle.t=0;game={k,kind:k,d:d===3?0:d,t:snap||d===3&&m.inf.libre?1e9:d===3?RESERVE:Math.min(MAXT,m.t+(m.tp?.[d]||0)),m,nv:d,inf:d===3,pal:0,sv:0,co:snap?0:PRIME[d]*(maison(k)?1.5:1)*Math.max(.1,frais(k)*forme()),e:0,score:0,items:[],next:0,aim:null,ctl:m.ctl||'turn',cam:m.cam,cad:snap?0:m.cad,free:!!snap,A:EX.ici(m),penombre:0};document.body.classList.add('playing');document.body.classList.toggle('inf',game.inf);$('gname').textContent=snap?'Photo':d===3?'Palier 1':d?DUR[d]:nomJeu(m);$('ask').textContent=snap?'Tourne, zoome à deux doigts, déclenche':'';if(snap){mini2();ra.verifier();}$('quit').textContent=snap?'Fermer':'Quitter';$('b-regle').hidden=!!snap;conseils.sansEtiquette();
  // on part toujours sans élan ni zoom, et sans les petits voisins qui brouillent la lecture
  if(!snap){zoomT=1;vy=vp=pushY=pushP=restY=restP=0;decor.fret.free.visible=false;const e=effet(m),a=[d===3?'Sans fin : '+m.go[0].toLowerCase()+m.go.slice(1):d?`${DUR[d]} : ${m.dur[d-1]}`:m.go,e&&`Ici, ${e}`].filter(Boolean),dit=()=>say(a.join('. '),a.length>1||d?4.2:3);
    // première partie, ou premier essai d'un niveau : les règles d'abord, le jeu attend
    if((!manual||window.__conseils)&&!dbg.tour&&!((S.reg?.[k]|0)&1<<d))regler(dit);else dit();}
  dirt.forEach(d=>d.o.visible=false);coins.forEach(c=>c.g.visible=false);fxs.hide(true);ray.camera=cam;EX[k].start(game);
  if(game.hero&&k!=='nuit'){game.mark=spr(icon('fleche'),.2);}}
// les règles en images : le jeu s'arrête tant qu'elles sont ouvertes
function regler(f){const g=game;if(!g||g.free||conseils.regleOn())return;const m=GAMES.find(m=>m.k===g.k);g.attend=true;mancheOff();g.aim=null;ptr.clear();mode=start=null;$('msg').classList.remove('on');conseils.regles({...m,titre:nomJeu(m),plafond:PLAFOND},g.nv,DUR[g.nv],()=>{if(game===g)g.attend=false;f?.();save();});}
// rejouer dix fois de suite au même jeu rapporte moins ; il se repose en un quart d'heure. Et la journée a une limite douce
const FRAIS=[1,.75,.55,.4],usure=k=>{const e=S.fr?.[k];return e?Math.max(0,e[0]-Math.max(0,vie.now()-e[1])/9e5):0;},frais=k=>FRAIS[Math.min(3,Math.round(usure(k)))],caisse=()=>{const j=vie.jour();if(S.gj?.j!==j)S.gj={j,c:0};return S.gj;},forme=()=>{const c=caisse().c;return c<600?1:c<1000?.5:c<1400?.25:.1;};
// ce qu'une partie rapporte. En sans fin, le compte s'arrête au plafond, annoncé avant de commencer et affiché pendant le jeu
const pieces=(g,s=Math.max(0,g.score))=>!s?0:Math.max(1,Math.round(g.inf?Math.min(PLAFOND,s*g.m.x*g.co):Math.min(100,s*g.m.x)*g.co));
/* ---------- trophées : trois par jeu. Bronze des pièces, argent un chapeau, or une statuette à poser dans le bac ---------- */
const unite=(m,v)=>(m.u||['point','points'])[+(v>1)],tro=k=>S.tro?.[k]|0,nbTro=()=>GAMES.reduce((a,m)=>a+[1,2,4].filter(b=>tro(m.k)&b).length,0),chapeau=k=>ACCS.find(a=>a.tr===k),
  // le prochain à gagner, en clair
  prochain=m=>{const i=paliers(m).findIndex((_,i)=>!(tro(m.k)&1<<i));if(i<0)return null;const[d,v]=paliers(m)[i];return{i,d,v,t:m.k==='course'?`gagne en ${DUR[d]}`:`${v} ${unite(m,v)}${m.dur?' en '+DUR[d]:''}`};};
function couronner(m,g,s){if(g.won===false||!s)return[];const L=[];paliers(m).forEach(([d,v],i)=>{if(g.nv<d||s<v||tro(m.k)&1<<i)return;(S.tro??={})[m.k]=tro(m.k)|1<<i;L.push(i);vie.xp([15,30,60][i]);
    if(i===0)gain(20);if(i===1){const a=chapeau(m.k);if(a&&!S.acc.includes(a.id))S.acc.push(a.id);}if(i===2){(S.stat??={})[skin.id]=m.k;statuer(true);}});return L;}
// la statuette d'or de cet aquarium
const statuer=neuf=>toys?.statue(S.stat?.[skin.id]||'',neuf);
function endGame(done){mancheOff();const g=game;if(!g)return;if(!g.free)dbg.jeu?.({jeu:g.k,niveau:DUR[g.nv],points:g.score,duree_s:Math.round(g.e*10)/10,...(g.inf?{palier:g.pal+1}:{}),fini:!!done});conseils.sansEtiquette();conseils.finRegles();const D=EX[g.k];D.end?.(g);g.items.forEach(o=>tank.remove(o.o));if(g.mark)tank.remove(g.mark);game=null;document.body.classList.remove('playing','inf');for(const id of[...live.keys()])if(id<0)drop1(id);for(const l of live.values()){l.ctrl=null;l.off=false;l.mat.uniforms.k.value=skin.fish;l.vel.multiplyScalar(.3);spotIn(l.goal);}dirt.forEach(d=>d.o.visible=true);coins.forEach(c=>c.g.visible=true);decor.fret.free.visible=true;fxs.hide(false);
  if(!done)return;const m=GAMES.find(m=>m.k===g.k),s=Math.max(0,g.score),ma=maison(g.k),fr=frais(g.k),jr=forme(),n=pieces(g),sv=ma&&s?fr<.6?1:Math.min(9,2+Math.floor(n/16)):0,q=clef(g.k,g.nv),av=S.best[q]||0,rec=s>av;if(rec)S.best[q]=s;gain(n);caisse().c+=n;if(s)(S.fr??={})[g.k]=[Math.min(3,usure(g.k)+1),vie.now()];bump('jeu');bump('s:'+g.k,s,true);vie.fait('jeu');vie.xp(4+2*Math.min(2,g.nv)+(rec?4:0));const tro=couronner(m,g,s);for(const l of vie.vifs())vie.soin(l,30,'jeu');if(sv)eve.gagner(skin.id,sv);save();if(s)snd.win();fin(m,s,n,rec&&av,[D.result?.(g),jr<1?'Les jeux ont déjà beaucoup donné aujourd\'hui.':fr<1?'Un autre jeu rapporterait plus.':''].filter(Boolean).join(' '),av,g.nv,g.won??s>=(m.ok?.[Math.min(1,g.nv)]??1e9),sv,tro);}
// fin de partie : le score, et de quoi rejouer aussitôt. Les boutons se réveillent après un instant, pour ne pas avaler le dernier toucher du jeu
let finT=0;function finOff(){$('fin').hidden=true;clearTimeout(finT);}
// bien joué : on propose le niveau du dessus. Trop dur : celui du dessous
function fin(m,s,n,rec,mot,av,d,reussi,sv,L=[]){const N=niveaux(m),i=N.indexOf(d),up=d===3?0:reussi&&i+1<N.length?1:m.dur&&d&&s<m.ok[Math.min(1,d-1)]*.4?-1:0,b=$('finup'),vers=N[i+up];b.hidden=!up;b.dataset.d=vers;b.textContent=up<0?'Plus facile':vers===3?'Mode sans fin':'Plus difficile';b.classList.toggle('go',up>0);$('finre').classList.toggle('go',up<1);$('fin').classList.toggle('trois',!!up);
  // les trophées gagnés, avec ce qu'ils offrent ; sinon, le prochain à viser
  {const p=prochain(m);$('fintro').replaceChildren(...(L.length?L.map(i=>{const a=chapeau(m.k);return h('span',{cls:'gagne'},thumb(icon('coupe',i)),h('b',{textContent:`Trophée ${i===2?'d\'or':i?'d\'argent':'de bronze'}`}),h('small',{textContent:i===0?'+20 pièces':i===1?`Chapeau gagné : ${a?.n||''}`:'Sa statuette d\'or est posée dans le bac'}));}):p?[h('span',{},thumb(icon('coupe',3)),h('small',{textContent:`Trophée ${p.i===2?'d\'or':p.i?'d\'argent':'de bronze'} : ${p.t}`}))]:[]));}
  {const n=(S.nj??={})[m.k]=(S.nj[m.k]|0)+1,faible=s<(m.ok?.[0]??3)*.4;$('finreg').hidden=!(faible||n%7===0);$('finreg').textContent=faible?'Revoir les règles et rejouer':'Tu connais toutes les règles ?';}
  $('fint').textContent=nomJeu(m)+(m.dur||d?', '+DUR[d]:'');$('finsv').replaceChildren(...(sv?[thumb(eve.image(skin.id)),'+'+sv]:[]));$('fins').textContent=s;$('finr').textContent=[mot,rec?'Nouveau record !':av?`Record : ${Math.max(av,s)}`:''].filter(Boolean).join(' ');$('finn').textContent='+'+n+(d===3&&n>=PLAFOND?', le maximum':'');const f=$('fin');f.hidden=false;f.classList.add('attend');finT=setTimeout(()=>f.classList.remove('attend'),650);f.dataset.k=m.k;}
// ce qui cache vraiment la vue : ni les halos ni les reflets, et une feuille dessinée au pixel ne cache que là où elle est peinte
const hard=()=>{const l=[...T.parts.face,...T.parts.body];decor.group.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material.depthWrite!==false)l.push(o);});return l;};
const alphas=new WeakMap(),troue=h=>{const t=h.object.material.alphaTest&&h.object.material.map,i=t&&t.image;if(!i?.getContext||!h.uv)return false;let d=alphas.get(i);if(!d)alphas.set(i,d=i.getContext('2d').getImageData(0,0,i.width,i.height).data);const u=t.transformUv(h.uv.clone());return d[(Math.min(i.height-1,u.y*i.height|0)*i.width+Math.min(i.width-1,u.x*i.width|0))*4+3]<128;};
function seen(p,from,objs){const a=tank.localToWorld(from.clone()),b=tank.localToWorld(p.clone()).sub(a),L=b.length();ray.camera=cam;ray.set(a,b.normalize());ray.far=L-.08;const n=ray.intersectObjects(objs,false).some(h=>!troue(h));ray.far=Infinity;return!n;}
function gameTap(x,y,u){EX[game.k].tap?.(game,x,y,u);}
// sans fin : chaque point rend du temps, de moins en moins, chaque point perdu en reprend ; à chaque palier, tout va un peu plus vite.
// Un jeu sans chrono change de palier au score, jamais au temps : on peut y réfléchir autant qu'on veut
function infini(g){const I=g.m.inf,ds=g.score-g.sv;if(ds){g.sv=g.score;if(!I.libre)g.t=ds>0?Math.min(RESERVE,g.t+ds*I.r*.86**g.pal):g.t+ds*I.r*(I.m??.5);}
  const p=I.pas?Math.floor(g.score/I.pas):Math.floor(g.e/PALIER);if(p>g.pal&&!I.sans){g.pal=p;g.d=Math.min(I.dm??2,p+1>>1);g.A.v*=1.045;EX[g.k].monte?.(g);$('gname').textContent='Palier '+(p+1);say('Palier '+(p+1),1.1);snd.fil('palier',.03,2,true);}}
function stepGame(dt){if(game.attend)return;const g=game,libre=g.inf&&g.m.inf.libre,s0=Math.ceil(g.t);if(!libre)g.t-=dt;g.e+=dt;g.next-=dt;if(!g.free&&!g.inf&&g.t>MAXT-g.e)g.t=Math.max(0,MAXT-g.e);EX[g.k].step(g,dt);if(game!==g)return;if(!g.free)conseils.jeu(g,EX[g.k],dt);if(g.inf)infini(g);
  if(g.mark){const h=g.hero.pos,on=g.k==='course'||g.e<4;g.mark.visible=on;g.mark.position.set(h.x,h.y+.44+.04*Math.sin(U.uT.value*6),h.z);}
  const s1=Math.max(0,Math.ceil(g.t));if(!g.free&&s1<s0&&s1<6&&s1>0)snd.tick();
  const[ha,hb]=EX[g.k].hud?.(g)||[g.score+(g.score>1?' pts':' pt')],b=hb??(libre?'':s1+' s');if($('ga').textContent!==ha)$('ga').textContent=ha;if($('gb').textContent!==b)$('gb').textContent=b;
  if(g.inf){const n=pieces(g),t=n+'/'+PLAFOND;if($('gp').lastChild.textContent!==t){$('gp').lastChild.textContent=t;$('gp').classList.toggle('plein',n>=PLAFOND);}}
  if(!g.free){$('gt').style.transform=`scaleX(${clamp(libre?pieces(g)/PLAFOND:g.t/(g.inf?RESERVE:MAXT),0,1).toFixed(3)})`;$('hudgame').classList.toggle('presse',s1<6);}if(g.t<=0)endGame(true);}

/* ---------- services partagés avec les jeux ---------- */
let gid=-1;const guest=sp=>{const f={id:gid--,sp,adult:true,love:100,shown:true};spawn(f);return live.get(f.id);};
// le manche : il naît sous le doigt, n'importe où, et le suit s'il s'éloigne. Le poisson part dans la direction poussée, l'image reste dégagée
const MR=52,fleches={},mancheVu=(on,p,q)=>{const m=$('manche');m.hidden=!on;if(!on)return;m.style.transform=`translate(${p.x}px,${p.y}px)`;m.firstElementChild.style.transform=`translate(${q.x-p.x}px,${q.y-p.y}px)`;};
function mancheA(p,neuf){const g=game;if(neuf||!g.m0)g.m0={x:p.x,y:p.y};let dx=p.x-g.m0.x,dy=p.y-g.m0.y;const d=Math.hypot(dx,dy);if(d>MR){const k=(d-MR)/d;g.m0.x+=dx*k;g.m0.y+=dy*k;dx-=dx*k;dy-=dy*k;}const v=Math.min(d,MR)/MR,z=v<.12?0:(v-.12)/.88;g.st=z?{x:dx/Math.max(1,Math.min(d,MR))*z,y:dy/Math.max(1,Math.min(d,MR))*z}:{x:0,y:0};mancheVu(true,g.m0,p);}
const mancheOff=()=>{if(game){game.m0=null;game.st=null;}mancheVu(false);};
function steer(g,off){if(!g.aim&&g.ctl==='manche'){const c=U.uCamT.value.clone().setY(0).normalize(),R=new V(c.z,0,-c.x),h=g.hero.pos,kx=(fleches.ArrowRight?1:0)-(fleches.ArrowLeft?1:0),ky=(fleches.ArrowDown?1:0)-(fleches.ArrowUp?1:0),s=g.st||(kx||ky?{x:kx/Math.hypot(kx,ky),y:ky/Math.hypot(kx,ky)}:null);g.n=c;g.R=R;
    if(!s){if(g.pousse){g.pousse=false;g.goal=h.clone();}return;}g.pousse=true;const L=.36*Math.sqrt(D.rx);g.goal=h.clone().addScaledVector(c,off-h.dot(c)).addScaledVector(R,s.x*L);g.goal.y=h.y-s.y*L;return;}
  const n=U.uCamT.value.clone().setY(0).normalize(),R=new V(n.z,0,-n.x);g.n=n;g.R=R;if(!g.aim)return;aim(g.aim.x,g.aim.y);const wn=n.clone().transformDirection(tank.matrixWorld),h=ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(wn,tank.localToWorld(n.clone().multiplyScalar(off))),new V());if(h)g.goal=tank.worldToLocal(h);}
// piste qui fait le tour du bac en survolant les décors
function trail(a,k=1){const x=D.x(1.1*Math.cos(a)*k),z=D.z(.06+.66*Math.sin(a)*k),y0=B.y0;let y=y0;for(const s of decor.solids){const d=Math.hypot(x-s.x,z-s.z)-s.r;y=Math.max(y,lerp(y0,Math.min(s.top+.27,LEVEL-.38),smooth(.36,.12,d)));}return{x,y,z};}
let album=[];try{album=JSON.parse(localStorage.getItem(KEY+'-album'))||[];}catch{}
const saveAlbum=()=>{
  // l'album ne prend jamais toute la place : la partie doit toujours pouvoir s'enregistrer
  while(album.length>1&&album.reduce((a,p)=>a+p.d.length,0)>2.2e6)album.pop();
  for(;;){try{localStorage.setItem(KEY+'-album',JSON.stringify(album));return;}catch{if(album.length<2)return;album.pop();}}};
/* L'image est relue point par point dans la carte graphique, dans la même suite d'ordres que le dessin : toujours celle qu'on vient de peindre.
   Demander au navigateur de recopier la toile (drawImage) donnait, sur certains téléphones, la photo d'avant, et du noir pour la première.
   Tout le reste se fait hors de la carte graphique (willReadFrequently). x, y, w, h en points d'écran couché ou debout, L et H la taille du tirage */
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return[c,c.getContext('2d',{willReadFrequently:true})];};
function developper(x,y,w,h,L,H,q){const t0=performance.now();render();const gl=ren.getContext(),W0=gl.drawingBufferWidth,H0=gl.drawingBufferHeight,k=W0/IW();
  // en image couchée, le rectangle tourne avec elle
  let[a,b,c,d]=lay.rot?[(VH()-y-h)*k,x*k,h*k,w*k]:[x*k,y*k,w*k,h*k];a=clamp(Math.round(a),0,W0-1);b=clamp(Math.round(b),0,H0-1);c=clamp(Math.round(c),1,W0-a);d=clamp(Math.round(d),1,H0-b);
  const t1=performance.now(),u=new Uint8Array(c*d*4),av=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels(a,H0-b-d,c,d,gl.RGBA,gl.UNSIGNED_BYTE,u);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,av);const t2=performance.now(),r=tirer(u,c,d,L,H,q,lay.rot);
  dbg.photo?.({rendu_ms:t1-t0,lecture_ms:t2-t1,tirage_ms:performance.now()-t2,lu:[c,d],tirage:[Math.round(L),Math.round(H)],noire:vide(u)});return r;}
// la carte graphique compte les lignes depuis le bas
function tirer(u,c,d,L,H,q,rot){const[A,X]=toile(c,d),I=X.createImageData(c,d),n=c*4;for(let l=0;l<d;l++)I.data.set(u.subarray((d-1-l)*n,(d-l)*n),l*n);for(let i=3;i<I.data.length;i+=4)I.data[i]=255;X.putImageData(I,0,0);
  const[B,Y]=toile(L,H);Y.imageSmoothingQuality='high';if(rot){Y.setTransform(0,-1,1,0,0,B.height);Y.drawImage(A,0,0,B.height,B.width);}else Y.drawImage(A,0,0,B.width,B.height);return B.toDataURL('image/jpeg',q);}
const vide=u=>{for(let i=0;i<u.length;i+=4*97)if(u[i]>5||u[i+1]>5||u[i+2]>5)return false;return true;};
// en réalité augmentée complète, la photo attend l'image suivante, la seule où la caméra est lisible
const cliche=async(cap,k)=>{const t0=performance.now(),r=await ra.photo();if(!r){dbg.photo?.({rendu_ms:performance.now()-t0,echec:true});return null;}const t1=performance.now(),d=tirer(r.u,r.w,r.h,r.w,r.h,.84);dbg.photo?.({rendu_ms:t1-t0,tirage_ms:performance.now()-t1,lu:[r.w,r.h],tirage:[r.w,r.h],noire:vide(r.u)});return coller({d,c:cap,i:k,ra:1});};
const keep=(r,cap,k)=>coller({d:developper(r.left,r.top,r.width,r.height,360,360,.84),c:cap,i:k});
const coller=a=>{if(dbg.tour)return a.d;if(!a.i)delete a.i;album.unshift({...a,t:new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long'})});album.length=Math.min(album.length,24);saveAlbum();bump('photo');return a.d;};
// la pièce entière, avec l'aquarium dedans
const keepRA=(cap,k)=>{const q=Math.min(1,1024/(Math.max(VW(),VH())*el.width/IW()))*el.width/IW();return coller({d:developper(0,0,VW(),VH(),VW()*q,VH()*q,.84),c:cap,i:k,ra:1});};
// une seule fois : les photos toutes noires laissées par ce défaut s'en vont
(async()=>{const M=KEY+'-sansnoir';await new Promise(r=>setTimeout(r,2500));try{if(localStorage.getItem(M))return;}catch{return;}const noire=d=>new Promise(f=>{const i=new Image();i.onerror=()=>f(false);i.onload=()=>{const[,x]=toile(16,16);x.drawImage(i,0,0,16,16);f(x.getImageData(0,0,16,16).data.every((v,n)=>n%4===3||v<6));};i.src=d;});
  const N=new Set();for(const a of album.slice())if(await noire(a.d))N.add(a);if(N.size){album=album.filter(a=>!N.has(a));saveAlbum();}await instants.nettoyer(noire);try{localStorage.setItem(M,'1');}catch{}if(N.size&&sheetOpen()&&sheetKind==='album')draw();})();
/* ---------- la photo sort de l'appareil : un tirage, puis il file vers l'album ---------- */
let tirT=0;function tirage(d,n,R){const t=$('tirage'),e=t.querySelector('em');t.querySelector('img').src=d;t.querySelector('b').textContent=n;e.replaceChildren(...(R?.or?[thumb(icon('coin')),'+'+R.or]:[]));t.querySelector('small').textContent=R?.neuf?`Nouvel instant, ${R.c} sur ${INSTANTS.length}`:'';t.hidden=false;t.classList.remove('part');void t.offsetWidth;clearTimeout(tirT);tirT=setTimeout(()=>{t.classList.add('part');tirT=setTimeout(()=>{t.hidden=true;},420);},R?.neuf?2900:1900);mini2();}
$('tirage').onclick=()=>{$('tirage').hidden=true;if(game)endGame(false);shot=0;openSheet('album');};
const mini2=()=>{const m=$('mini');m.hidden=!album.length;if(album.length)m.style.backgroundImage=`url(${album[0].d})`;};$('mini').onclick=()=>{endGame(false);openSheet('album');};
const eclair=r=>{const e=$('eclair');e.hidden=false;Object.assign(e.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});e.classList.remove('go');void e.offsetWidth;e.classList.add('go');setTimeout(()=>{e.hidden=true;},380);};
const pose={get yaw(){return yaw;},set yaw(v){yaw=v;},get pitch(){return pitch;},set pitch(v){pitch=v;},get roll(){return roll;},set roll(v){roll=v;}};
const jeuxIci=()=>[MONDES[skin.id].jeu,MONDES[skin.id].jeu2].filter(Boolean),maison=k=>jeuxIci().some(j=>j[0]===k),nomJeu=m=>jeuxIci().find(j=>j[0]===m.k)?.[1]||m.n;
// le point du plan de jeu sous le doigt
const surPlan=(x,y,z)=>{aim(x,y);const a=tank.worldToLocal(ray.ray.origin.clone()),b=tank.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(a),k=(z-a.z)/b.z;return k>0?a.addScaledVector(b,k):null;};
const G={id:()=>skin.id,jeu:()=>game,face:(...a)=>face(...a),tete:(...a)=>tete(...a),imageJeu:k=>{const m=GAMES.find(m=>m.k===k);return m&&icon(...m.i);},connus:()=>S.owned.filter(i=>SPECIES[i]&&(SPECIES[i].w||W)<60),surPlan,sons,ptex,VW,VH,lay,tank,U,live,spr,icon,pop,snd,buzz,rand,pick,clamp,lerp,SP:SPECIES,wet,pose,tone,toPx,unit,nearest,free,hard,guest,steer,trail,keep,keepRA:(...a)=>keepRA(...a),cliche:(...a)=>cliche(...a),tirage:(...a)=>tirage(...a),instants:()=>instants,ra:()=>ra,radial,seen:(...a)=>seen(...a),say:(...a)=>say(...a),decor:()=>decor};
const fxs=makeFx({tank,scene,U,snd,tone,hiss,buzz});
vie=makeVie({S:()=>S,live,say:(...a)=>say(...a),snd,buzz,pop,spr,icon,tank,U,fxs,tone,hiss,B,near,leave,spotIn,ring,gain,save,sync,spawn,drop1,setNeed,love,redress,costume,layEgg,dirt,ACCS,hud:()=>hud(),skin:()=>skin.id,chaineNom:k=>SKINS.find(s=>s.id===k).name,decor:()=>decor,jeu:()=>game,nuit:()=>nightK,idle:()=>idle,sheetOpen:()=>sheetOpen(),lure:()=>lure,tmpv:new V(),compte:(l,e,a,b)=>{const p=near.l===l?l.m.position:l.pos;if(e.n>=60){const x=Math.floor(b/e.n*10);if(x>Math.floor(a/e.n*10))mot(x*10+' %',p,.19);}else{mot(b+'/'+e.n,p,.22);tone(420+520*b/e.n,520+640*b/e.n,.13,'triangle',.07);}},balle:l=>lancerBalle(l),pose:()=>posee,ouvert:k=>ouvert(k),montreFaim:l=>{l.joy=.4;l.open=.6;hatchT=.5;coach.tremie();say('Il a le ventre vide : touche la trémie pour verser des granulés',3.2);},feed:l=>feed(l),calmer:l=>{const h=ray.intersectObjects(T.panes)[0];if(h)knock(tank.worldToLocal(h.point.clone()),h);else for(const q of live.values())if(q.need==='bagarre')setNeed(q,null);},channel:k=>channel(SKINS.findIndex(s=>s.id===k)),envie:l=>coach.lancer(l),enEnvie:()=>coach.m,neige:v=>{statik=Math.max(statik,v);},agite:v=>{agit=Math.min(1,agit+v);},libreMsg:()=>sayT<=0&&!sheetOpen(),conseilPret:()=>!!conseils?.pret(),conseil:()=>conseils.proposer(),conseilOn:()=>!!conseils?.on(),visit:(l,d)=>visit(l,d),eve:()=>!!eve.e,instantOn:()=>!!instants?.on(),instantPret:()=>!!instants?.pret(),instant:()=>instants.lancer(),evePret:()=>eve.pret(),lancerEve:()=>eve.lancer(),appelDoux:()=>tone(520,760,.24,'sine',.035),
  // les algues : une ou deux taches, de temps en temps
  tachePrete:()=>dirtT<=0&&dirt.length<2&&!coach.m,salir:()=>{dirtT=rand(150,260);for(let i=0;i<(D.n>1?2:1);i++)stain(i?pick(['avant','droite','gauche','dos']):'avant');vie.lecon('algue','Des algues sur la vitre : frotte-les du doigt',4);},alerte:(l,s)=>alerte(l,s),
  prepare:(f,v)=>{const q=vu(f).slice(1);sheet(v,...q);hdSheet(v,...q).next();},redress:f=>redress(f),nIci,dorer:()=>dorer()});
const EX=makeGames(G),toys=makeToys(G);
const eve=makeEvenement({...G,B,gain,save,S:()=>S,monde:()=>skin.id,fait:k=>vie.fait(k),soin:(l,n,k)=>vie.soin(l,n,k),hud:()=>hud(),arrive:M=>{if(M.neige)statik=Math.max(statik,M.neige);if(M.houle||M.vent)agit=Math.min(1,agit+.6);U.uRip.value.set(0,0,0,.1);},
  calme:()=>!game&&!vie.sc&&!fxs.state&&!sheetOpen()&&!coach.m&&!S.night&&!posee&&!aide.on&&pend<0&&!pendV&&intro>=1&&idle<15&&![...live.values()].some(l=>l.need==='valise'||l.need==='evo')});
const ringM=new THREE.MeshPhysicalMaterial({color:0xd8f4ff,emissive:0x5fbfff,emissiveIntensity:.3,roughness:.05,clearcoat:1,transparent:true,opacity:.5,depthWrite:false});
instants=makeInstants({...G,near,B,fx,gain,save,S:()=>S,vie:()=>vie,hud:()=>hud(),cle:KEY,peau:()=>S.skin,bulle:ringM,nuit:()=>nightK,temps:()=>U.uT.value,posee:()=>posee,sheetOpen:()=>sheetOpen(),hautLibre:()=>lay.wide?12:92,eclair,garder:keep,
  pretRegard:()=>!dbg.tour&&!vie.sc&&!fxs.state&&pend<0&&!pendV&&intro>=1});
if(manual&&!window.__instants)instants.t=1e9;
/* ---------- l'aquarium dans la pièce ---------- */
const ciel=new THREE.Color(),sol=()=>{let y=9;for(const f of T.parts.feet||[]){f.geometry.computeBoundingBox();y=Math.min(y,f.geometry.boundingBox.min.y);}return y<9?y:D.bot;};
ra=makeRA({scene,cam,tank,U,ren,lay,clamp,lerp,say:(...a)=>say(...a),snd,buzz,radial,VW,VH,IW,IH,pret:()=>!!game?.free,sol,image:n=>image(n),peindre:()=>ren.render(scene,cam),maj:()=>{$('ra').hidden=!ra?.dispo;},
  change(on){document.body.classList.toggle('ra',on);document.body.classList.toggle('xr',on&&ra.xr);$('ra').setAttribute('aria-pressed',String(on));backdrop.visible=!on&&!clair;
    if(on){ciel.copy(hemi.color);drop.position.y=sol()+.008;drop.scale.set(D.sx*.92,1,D.sz*.8);drop.material.opacity=.95;}
    else{hemi.color.copy(ciel);drop.rotation.y=0;drop.position.y=D.bot-.65;drop.material.opacity=skin.id==='jouet'?.3:.6;poserOmbre();ren.toneMappingExposure=1;expo=1;ptr.clear();mode=start=null;resize();}}});
// dans la réalité augmentée complète, la toile du jeu n'est plus à l'écran : une feuille transparente reçoit les doigts
{const e=$('doigts'),M=new Map(),L=()=>[...M.values()],lache=v=>{if(M.delete(v.pointerId))ra.geste('haut',L());};e.onpointerdown=v=>{e.setPointerCapture(v.pointerId);M.set(v.pointerId,{x:v.clientX,y:v.clientY});ra.geste('bas',L());idle=0;};e.onpointermove=v=>{if(M.has(v.pointerId)){M.set(v.pointerId,{x:v.clientX,y:v.clientY});ra.geste('bouge',L());idle=0;}};e.onpointerup=e.onpointercancel=lache;}
$('ra').onclick=()=>{if(ra.on){ra.sortir();$('ask').textContent='Tourne, zoome à deux doigts, déclenche';}else{ra.entrer().then(()=>{if(ra.on){$('ask').textContent='';chrome();}});}};
// tourner autour demande Chrome : on propose d'y emporter la partie, une seule ligne, et seulement là où ça sert
function chrome(){if(ra.xr||window.claude||!/Android/.test(navigator.userAgent)||/Chrome\//.test(navigator.userAgent))return;const b=h('button',{cls:'lien',textContent:'Ouvrir dans Chrome',on:async()=>{save();const u=location.href.split('#')[0].replace(/^https?:\/\//,'');location.href=`intent://${u}#partie=${encodeURIComponent(await emballer(S))}#Intent;scheme=https;package=com.android.chrome;end`;}});$('ask').replaceChildren(fr('Pour en faire le tour, il faut Chrome. '),b);}
const toySync=()=>{statuer();for(const t of TOYS)toys.set(t.id,S.obj[t.id]===true||t.id===skin.flakes);for(const k of['petales','etoiles','lucioles'])toys.set(k,skin.flakes===k);};
// la nuit : la lampe s'éteint, seuls les poissons lumineux éclairent
// sans carte d'environnement, le ciel éclaire seul : gain réglé chaîne par chaîne pour retrouver la même clarté
const LEG={nature:1.95,jouet:3.4,neon:3.6,noel:2.6,abysses:2.4,sakura:3.2,espace:3.8,atlantide:2.7,hd2d:2.6,briques:4.4};
// posé : l'aquarium vit tout seul, sans rien réclamer
let posee=false;const poser=makePose({$,el,S:()=>S,save,cle:KEY,clair:on=>aClair(on),large:()=>lay.wide,ouverte:()=>sheetOpen()&&sheetKind==='pose'&&draw(),say:(...a)=>say(...a),fermer:()=>closeSheet(),relancer:()=>tourner(),taille:()=>{vuW='';relay();resize();},
  debut(){if(game)endGame(false);closeSheet();finOff();trayOff();aideOff();stopFollow();coach.fin();lure=null;mode=start=null;zoomT=1;posee=true;idle=20;for(const l of live.values()){if(l.need)setNeed(l,null);l.mal=0;}$('msg').classList.remove('on');for(const l of live.values())for(const g of'vcj')l.f[g]=Math.max(l.f[g]??70,62);},
  fin(){posee=false;idle=0;coinT=9;dirtT=70;save();}});
const ouvert=k=>!!S.tout||S.mo.includes(k)||S.vis?.k===k;
let nightK=0;const cM=new THREE.Color(0x6f93ff);
function night(n){U.uNight.value=n;lamp.intensity=skin.lamp[1]*(1-.93*n);lamp.color.set(skin.lamp[0]).lerp(cM,n*.7);hemi.intensity=skin.hemi[2]*(leger?LEG[skin.id]||3:1)*(1-.86*n);key.intensity=skin.key[1]*(1-.8*n);scene.environmentIntensity=skin.env*(1-.74*n);glassM.envMapIntensity=(skin.glass??1)*(1-.7*n);shaftM.uniforms.k.value=skin.shaft*(1-n);
  U.uWater.value.set(skin.water).multiplyScalar(1-.72*n);U.uWaterTop.value.set(skin.waterTop).multiplyScalar(1-.84*n);[['a',0],['b',1],['c',2]].forEach(([u,i])=>BG[u].value.set(skin.bg[i]).multiplyScalar(1-(i===2?.86:.8)*n));}
function lantern(){let b=game?.k==='nuit'?game.hero:null;if(!b)for(const l of live.values())if(SPECIES[l.f.sp].g&&(!b||SPECIES[l.f.sp].g>SPECIES[b.f.sp].g))b=l;const L=U.uLant.value;if(!b){L.w=0;lant.intensity=0;return;}const c=base(b.f.sp)===5,a=Math.atan2(U.uCamT.value.x-b.pos.x,U.uCamT.value.z-b.pos.z),d=c?.3*b.look:0;L.set(b.pos.x+Math.cos(a)*d,b.pos.y+(c?.3:.05),b.pos.z-Math.sin(a)*d+.02,(c?1.05:.75)*nightK);lant.color.set(c?0xffe2a0:base(b.f.sp)===14?0x9ff5ff:0xa8d8ff);lant.position.set(L.x,L.y,L.z+.08);{const f=game?.lampe??1;L.w*=f;lant.intensity=(c?2.6:1.7)*nightK*f*(1+.06*Math.sin(U.uT.value*7));};}
const fxz=l=>{const o=spr(icon('zzz'),.16);o.position.copy(l.pos).add(new V(.1,.25,.05));fx.push({o,t:0,d:1.6,vx:.08});};

/* ---------- défis du jour ---------- */
const MIS={nourrir:[6,'Nourris les poissons 6 fois'],calin:[8,'Fais 8 câlins'],laver:[3,'Efface 3 taches d\'algues'],piece:[4,'Attrape 4 bulles à pièce'],photo:[2,'Range 2 photos dans l\'album'],chaine:[3,'Change 3 fois d\'aquarium'],guide:[2,'Guide tes poissons au doigt 2 fois'],tour:[4,'Fais faire 4 tours à tes adultes'],surface:[5,'Touche 5 fois la surface de l\'eau'],tourbillon:[1,'Déclenche un tourbillon'],jeu:[3,'Termine 3 mini-jeux'],'s:bulles':[10,'Marque 10 points à Bulles d\'or'],'s:cache':[5,'Trouve Zouzou 5 fois en une partie'],'s:tri':[4,'Remplis 4 bocaux d\'une seule espèce'],'s:fusion':[100,'Marque 100 points à Bulles jumelles'],'s:festin':[12,'Marque 12 points au Festin'],'s:maree':[3,'Rentre 3 perles à Marée'],'s:nuit':[8,'Retrouve 8 trésors à Nuit noire'],'s:course':[12,'Gagne une Course'],'s:echo':[5,'Retiens 5 notes à Écho'],'s:photo':[3,'Réussis 3 commandes de Reporter'],'s:banc':[24,'Fais sortir 24 poissons du banc'],'s:mosaique':[5,'Efface 5 lignes à Mosaïque'],'s:carillon':[50,'Marque 50 points au Carillon'],'s:pixels':[1,'Colorie un poisson en entier']};
function day(){const J=vie.jour();if(S.day&&S.day.j===undefined){const n=new Date();if(S.day.d===[n.getFullYear(),n.getMonth()+1,n.getDate()].join('-'))S.day.j=J;}if(S.day?.j>J)S.day.j=J;
  if(!(S.day?.j>=J)){const n=new Date(J*864e5),d=[n.getUTCFullYear(),n.getUTCMonth()+1,n.getUTCDate()].join('-');let h=0;for(const c of d+'bullo')h=(h*31+c.charCodeAt(0))>>>0;const p=l=>l[(h=(h*16807+11)%2147483647)%l.length];S.day={d,j:J,m:[p(['nourrir','calin','laver','piece']),p(['photo','chaine','jeu','guide','tour','surface','tourbillon']),p(Object.keys(MIS).filter(k=>k[1]===':'))].map(k=>({k,p:0,ok:false}))};}return S.day;}
const TIPS={toc:'Touche la vitre : ils viennent voir',guide:'Glisse le doigt sur la vitre : ils te suivent',pres:'Toque deux fois à la vitre : le plus proche vient te voir de tout près',deborde:'Attrape le cadre et secoue de gauche à droite : ça déborde',tour:'Touche deux fois un adulte : il fait un tour',surface:'Penche le bac et touche l\'eau par le dessus',tourbillon:'Attrape le cadre et fais tourner très vite',friandise:'Lance une friandise de la boutique'};
function tip(k){if(S.tips[k])return;S.tips[k]=1;const n=Object.keys(S.tips).length;setTimeout(()=>{gain(10);say(`Geste découvert, ${n} sur ${Object.keys(TIPS).length} ! +10 pièces`,3.5);save();},1700);}
function bump(k,n=1,max){const D=day(),m=D.m.find(m=>m.k===k);if(!m||m.ok)return;m.p=max?Math.max(m.p,n):m.p+n;if(m.p<MIS[k][0])return;m.ok=true;const all=D.m.every(m=>m.ok);if(all)S.egg++;setTimeout(()=>{gain(25);vie.xp(all?25:10);snd.win();say(all?'Trois défis réussis : un œuf rare offert dans la boutique !':'Défi réussi ! +25 pièces',5);save();},1300);}

/* ---------- interface ---------- */
let sayT=0;const say=(t,d=3)=>{const m=$('msg');m.textContent=fr(t);m.classList.add('on');sayT=d;};
const thumb=(c,sx=0,sy=0,w=c.width,h=c.height)=>{const d=document.createElement('canvas');d.width=w;d.height=h;d.getContext('2d').drawImage(c,sx,sy,w,h,0,0,w,h);return d;};
const face=(...a)=>thumb(portrait(...a));
// le même, rogné au plus près : dans les menus, tous les poissons remplissent leur case
const boite=new Map(),rogner=c=>{let b=boite.get(c);if(!b){const{width:w,height:H}=c,d=c.getContext('2d').getImageData(0,0,w,H).data;let x0=w,x1=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}b=x1<x0?[0,0,w,H]:[x0,y0,x1-x0+1,y1-y0+1];boite.set(c,b);}return thumb(c,...b);},tete=(...a)=>rogner(portrait(...a));
// le compteur de la télé : les chiffres défilent jusqu'au bon total, la touche tressaute à chaque gain
let compte=-1,tinte=0;const piece=icon('coin');
function compter(dt){const b=T.btn.menu,d=S.coins-compte;if(d&&(compte<0||calm||Math.abs(d)>400))compte=S.coins;else if(d)compte+=Math.sign(d)*Math.min(Math.abs(d),Math.max(1,Math.round(Math.abs(d)*dt*9)));const c=cadeaux()>0,k=compte+(c?'!':'');if(b.vu!==k){b.vu=k;b.ecran(compte,piece,c);}tinte=Math.max(0,tinte-dt*2.6);b.cap.scale.setScalar(1+(calm?0:.09*Math.sin(tinte*Math.PI)));}
function hud(){$('nb').textContent=S.coins;$('solde').setAttribute('aria-label',`${S.coins} pièces`);$('b-oeufs').classList.toggle('cadeau',cadeaux()>0);const b=$('treats');document.body.classList.toggle('treats',Object.values(S.treats).some(n=>n>0));b.replaceChildren(...Object.keys(TREATS).filter(k=>S.treats[k]>0||b.childElementCount&&vides.has(k)).map(k=>h('button',{cls:'ico'+(S.treats[k]>0?'':' vide'),'aria-label':S.treats[k]>0?'Lancer : '+TREATS[k][0]:TREATS[k][0]+' : en racheter',title:TREATS[k][0],on:()=>S.treats[k]>0?giveTreat(k,near.l?.f.id||0):tray()},thumb(icon(k)),h('i',{textContent:S.treats[k]||0}))));}
const vides=new Set();
$('coins').prepend(thumb(icon('coin')));
$('finp').prepend(thumb(icon('coin')));$('gp').prepend(thumb(icon('coin')));$('fin').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=$('fin').dataset.k;finOff();if(b.id==='finup'){(S.dif??={})[k]=+b.dataset.d;save();}if(b.id==='finreg'){play(k);regler();}else if(b.id!=='finj')play(k);else if(b.id==='finj')openSheet('jeux');};
// trois jauges avec leur petite image : ventre, cœur, jeu. Celle qui manque clignote
const jauges=(f,box=h('div',{cls:'j3'}))=>{vie.jauges(f);if(!box.firstChild)box.append(...[['v','snack'],['c','heart'],['j','balle']].map(([k,i])=>h('p',{cls:k,role:'img'},thumb(icon(i,k==='j'?1:0)),h('u',{},h('i')))));[['v','Ventre'],['c','Câlins'],['j','Jeu']].forEach(([k,n],i)=>{const p=box.children[i],v=Math.round(f[k]);p.className=k+(v<SEUIL[k]?' bas':'');p.setAttribute('aria-label',n+' '+v+' %');p.lastChild.firstChild.style.width=v+'%';});return box;};
let tagL=null,tagT=0;const tagDit=l=>{const f=l.f,t=$('tag'),e=f.adult&&f.sp<EVO;jauges(f,t.querySelector('.j3'));const u=t.querySelector('u.evo');u.hidden=!e&&f.adult;const i=u.firstChild;i.className=e?'evo':'';i.style.width=(e?Math.min((f.ep||0)/besoinEp(f.sp),1)*100:f.love)+'%';const v=t.querySelector('span'),k=humeur(f);if(v.dataset.k!==String(k)){v.dataset.k=k;v.replaceChildren(thumb(icon('visage',k)));}};
const tag=l=>{if(coach.m?.l===l){$('tag').hidden=true;tagT=0;return;}tagL=l;tagT=2.6;const t=$('tag');t.querySelector('b').textContent=nom(l.f);tagDit(l);t.hidden=false;};
// valise bouclée : un raccourci amène le poisson contre la vitre, à portée de câlin
let alT='',alL=null;function alerte(l,s){alL=l;const a=$('alerte'),t=l&&!sheetOpen()&&near.l!==l?l.f.id+'|'+s:'';if(t===alT)return;const n=t.split('|')[0]!==alT.split('|')[0];alT=t;a.hidden=!t;if(!t)return;if(n){a.querySelector('span').replaceChildren(face(...vu(l.f)));a.querySelector('b').textContent=nom(l.f)+' s\'en va';}a.querySelector('em').textContent=s+' s';}
$('alerte').onclick=()=>{if(alL&&live.has(alL.f.id)){stopFollow();visit(alL,20);say(({v:'Il a le ventre vide : verse à manger !',c:'Il manque de câlins : caresse-le !',j:'Il s\'ennuie : joue avec lui !'})[vie.manque(alL.f)],3.5);}};
const sheetOpen=()=>$('sheet').classList.contains('on');let sheetKind='';
// cinq onglets ; chaque autre page sait d'où elle vient : la vitrine d'un aquarium sort de la liste des aquariums, l'album de Plus
const ONG=['poissons','chaine','jeux','oeufs','plus'],MERE={vitrine:'chaine',espece:'vitrine',album:'plus',reglages:'plus',sauve:'plus',pose:'plus',essais:'plus',mesures:'reglages',rapport:'mesures'},onglet=k=>{while(MERE[k])k=MERE[k];return k;};
function closeSheet(){$('sheet').classList.remove('on');$('sheet').inert=true;sheetKind='';shot=-1;document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-expanded','false'));}
// en français, les signes doubles ne vont jamais seuls à la ligne
const fr=t=>String(t).replace(/ ([:!?;»%])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
const h=(t,o={},...c)=>{const e=document.createElement(t);for(const k in o)k==='on'?e.onclick=o.on:k==='cls'?e.className=o.cls:k==='textContent'?e.textContent=fr(o[k]):k in e?e[k]=o[k]:e.setAttribute(k,o[k]);e.append(...c.flat().filter(x=>x!=null&&x!==false&&x!==0));return e;};
// le même bouton ouvre puis referme ; d'une page à l'autre, la fenêtre reste en place
function openSheet(kind){$('tirage').hidden=true;finOff();const again=sheetKind===kind;closeSheet();if(!again)versPage(kind);}
function versPage(kind){sheetKind=kind;$('sheet').inert=false;$('sheet').classList.add('on');$('b-'+onglet(kind))?.setAttribute('aria-expanded','true');$('tag').hidden=true;tagT=0;draw();$('list').scrollTop=0;}
const buy=(n,f)=>()=>{if(S.coins<n)return;S.coins-=n;snd.coin();f();save();hud();};
const H3=t=>h('h3',{textContent:t}),bar=(p,m)=>h('u',{},h('i',{style:`width:${Math.min(100,p/m*100)}%`}));
/* ---------- la boutique ---------- */
let rayon='oeufs',defisO=false;const RAYONS=[['oeufs','Œufs'],['gouters','Goûters'],['vestiaire','Vestiaire'],['bac','Bac']],cadeaux=()=>(S.egg|0)+(S.bon?.[skin.id]|0),complet=()=>S.fish.length>=200,occupe=()=>!!S.pending||!!fxs.state||complet();
const oeufI=k=>icon('egg',(7+ORDRE.indexOf(k))*4),mystere=(i,...a)=>{const c=tete(i,true,...a);if(!S.owned.includes(i))c.className='no';return c;};
// don : 'defi' un œuf rare gagné, 'sv' un œuf de souvenirs ; sinon il s'achète
const enVisite=()=>S.vis?.k===skin.id&&!S.mo.includes(skin.id)&&!S.tout;
function prendre(q,don){if(occupe()||enVisite())return;if(don==='defi')S.egg--;else if(don==='sv')S.bon[q.k]--;else{if(S.coins<q.c)return;S.coins-=q.c;snd.coin();}hud();closeSheet();const[i,e]=vie.tirage(q);layEgg(i,false,e);say('Tapote le sachet pour le faire éclater',5);save();}
const oeufRow=(q,don)=>{const n=q.l.filter(i=>!S.owned.includes(i)).length;return h('button',{cls:'row oeufL'+(don?' don':''),disabled:occupe()||enVisite()||!don&&S.coins<q.c,on:()=>prendre(q,don)},h('span',{cls:'oe'},thumb(oeufI(q.k)),q.g>0&&h('i',{},...Array.from({length:q.g},()=>thumb(icon('star'))))),h('span',{},h('b',{textContent:q.n}),h('span',{cls:'dedans'},...q.l.map(i=>mystere(i))),h('small',{textContent:n?`${n} à découvrir`:'Tout trouvé : chaque œuf donne une étoile'})),h('em',{textContent:don?'Offert':q.c+' pièces'}));};
const ICO={canard:'M3 13c0 4.500 3.500 7 9 7s9-3 9-8c-3 2-6 1-7-2M3 13c3 1.500 6 1 8-1.500M14 10a4.300 4.300 0 1 0-6.500-3.500M7.500 6.500l-4 1 4 2.500c1 1 2 1.500 3.500 1.500M11.500 6.500v.01',sousmarin:'M3 14a5 5 0 0 1 5-5h9a5 5 0 0 1 0 10H8a5 5 0 0 1-5-5zM10 9V5h4v4M12 5V2h3M2 11v6M9 14v.01M13 14v.01M17 14v.01',disco:'M12 2v3M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 13h16M5.500 9h13M5.500 17h13M12 5c-5 4-5 12 0 16M12 5c5 4 5 12 0 16',neige:'M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 4l3 3 3-3M9 20l3-3 3 3'};
const svg=d=>{const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',d);s.append(p);return s;};
let shot=-1,dl=null;try{window.claude?.use?.('downloads').then(d=>{dl=d;}).catch(()=>{});}catch{}
// hors de Claude : feuille de partage du téléphone, sinon téléchargement classique
if(!window.claude)dl={async save({filename,data}){
  const file=new File([data],filename,{type:data.type});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});}catch(e){if(e.name!=='AbortError')throw e;}return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}};
async function savePic(a){const b=atob(a.d.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);try{await dl.save({filename:'aquarium-photo.jpg',data:new Blob([u],{type:'image/jpeg'})});}catch{say('Photo non enregistrée');}}
const tip2=()=>{if(!S.tips.friandise)say(S.ui==='epure'?'Garde le doigt sur la trémie pour la lancer':'Lance-la avec le petit bouton sous le pot',3);};
function growCard(){const n=S.size+1,z=SIZES[n];if(!z)return h('section',{cls:'day'},H3('Bac au maximum'),h('small',{textContent:'Taille 3, Géant : 20 places. La taille se change en haut de la page Aquariums.'}));const a=Math.min(S.coins,z.cost),b=Math.min(S.owned.length,z.need),ok=a>=z.cost&&b>=z.need;
  return h('section',{cls:'day'},H3(`Agrandir : taille ${n}, ${z.n}`),h('small',{textContent:`${z.places} poissons au lieu de ${SIZES[n-1].places}, de petits voisins sauvages, bien plus de décor${n===2?', et la raie Zeste':', et Titan la baleine'}`}),h('div',{cls:a>=z.cost?'ok':''},h('span',{textContent:'Pièces'}),h('em',{textContent:a+'/'+z.cost}),bar(a,z.cost)),h('div',{cls:b>=z.need?'ok':''},h('span',{textContent:'Espèces trouvées'}),h('em',{textContent:b+'/'+z.need}),bar(b,z.need)),h('button',{cls:'plain go',textContent:ok?'Agrandir le bac':'Pas encore',disabled:!ok,on:()=>{S.coins-=z.cost;S.size=n;hud();closeSheet();setView(n);save();}}));}
const RAYON={
  // les œufs d'ici d'abord ; ceux d'ailleurs donnent envie d'y aller
  oeufs:()=>{const L=oeufsDe(skin.id,S.size);return[complet()?h('p',{textContent:'Ta réserve déborde : confie des poissons à l\'océan pour faire de la place.'}):enVisite()?h('p',{textContent:`Tu es en visite. Ouvre ${MONDES[skin.id].n} pour emporter ses œufs.`}):null,
    S.egg>0&&oeufRow({...(L[1]||L[0]),n:(L[1]||L[0]).n+(S.egg>1?' × '+S.egg:'')},'defi'),(S.bon?.[skin.id]|0)>0&&oeufRow({...L[0],n:L[0].n+(S.bon[skin.id]>1?' × '+S.bon[skin.id]:'')},'sv'),...L.map(q=>oeufRow(q)),
    H3('Dans les autres aquariums'),h('div',{cls:'ailleurs'},...ORDRE.filter(k=>k!==skin.id).map(k=>{const e=etatMonde(S,k),o=ouvert(k);return h('button',{cls:o?'':'ferme','aria-label':`${MONDES[k].oeuf[0]}, ${MONDES[k].n}`,on:()=>vitrine(k)},thumb(oeufI(k)),h('b',{textContent:MONDES[k].n}),o?h('small',{textContent:`${e.a}/${e.n}`}):h('em',{},thumb(icon('coin')),String(MONDES[k].prix)));})),
    H3('Pour les nids'),h('button',{cls:'row',disabled:S.coins<150,on:buy(150,()=>{S.algue=(S.algue|0)+1;draw();say('Le petit de la prochaine union aura un motif',3.5);})},thumb(icon('algue')),h('span',{},h('b',{textContent:'Algue arc-en-ciel'+(S.algue?' × '+S.algue:'')}),h('small',{textContent:'La prochaine union donne un petit à motif, avec plus de chances qu\'il soit rare'})),h('em',{textContent:'150 pièces'})),
    h('button',{cls:'row',disabled:S.coins<80||!vie.nids.some(q=>vie.reste(q.n)>0),on:buy(80,()=>{for(const q of vie.nids)q.n.d=Math.max(0,vie.now()-q.n.t0+vie.reste(q.n)/2);draw();say('Les œufs au nid gagnent la moitié du temps',3.5);})},thumb(icon('nid')),h('span',{},h('b',{textContent:'Couveuse'}),h('small',{textContent:'Divise par deux l\'attente des œufs au nid'})),h('em',{textContent:'80 pièces'}))];},
  gouters:()=>[...Object.entries(TREATS).map(([k,[n,d,c]])=>h('button',{cls:'row',disabled:S.coins<c,on:buy(c,()=>{S.treats[k]=(S.treats[k]||0)+1;tip2();draw();})},thumb(icon(k)),h('span',{},h('b',{textContent:n+(S.treats[k]?' × '+S.treats[k]:'')}),h('small',{textContent:d})),h('em',{textContent:c+' pièces'}))),h('p',{textContent:'Plusieurs d\'affilée pour le même poisson ? L\'effet s\'ajoute, jusqu\'à quatre.'}),h('button',{cls:'plain go',textContent:'Les donner maintenant',disabled:!Object.values(S.treats).some(n=>n>0),on:()=>{closeSheet();tray();}})],
  vestiaire:()=>{const q=S.fish.find(f=>f.id===carnet.sel&&f.adult)||S.fish.find(f=>ici(f)&&f.adult);return[q&&h('p',{textContent:`Un accessoire acheté va tout de suite à ${nom(q)}.`}),h('div',{cls:'grid'},...ACCS.map(a=>{const o=S.acc.includes(a.id);return h('button',{disabled:!o&&(a.rg||a.tr||S.coins<a.c),'aria-pressed':String(!!q&&q.hat===a.id),'aria-label':a.n+(o?', à toi':a.rg?', au rang '+a.rg:a.tr?', trophée d\'argent à '+jeuDe(a.tr).n:', '+a.c+' pièces'),on:()=>mettre(q,a)},rogner(icon('acc',a.id)),h('small',{textContent:a.n}),h('em',{textContent:o?'À toi':a.rg?'Rang '+a.rg:a.tr?'':String(a.c)},!o&&a.tr&&thumb(icon('coupe',1)),!o&&a.tr&&thumb(icon(...jeuDe(a.tr).i))));})),h('p',{textContent:'Une coupe et un jeu : ce chapeau se gagne avec le trophée d\'argent de ce jeu.'})];},
  bac:()=>[growCard(),H3('Objets'),...TOYS.map(t=>{const o=t.id in S.obj,on=S.obj[t.id]===true;return h('button',{cls:'row',disabled:!o&&S.coins<t.c,'aria-pressed':String(on),on:()=>{if(o)S.obj[t.id]=!on;else{if(S.coins<t.c)return;S.coins-=t.c;snd.coin();S.obj[t.id]=true;}toySync();save();hud();draw();}},svg(ICO[t.id]),h('span',{},h('b',{textContent:t.n}),h('small',{textContent:t.d})),h('em',{textContent:o?(on?'Dans le bac':'Rangé'):t.c+' pièces'}));}),
    H3('Statuettes d\'or'),statuettes()]};
// une statuette par trophée d'or, une seule à la fois dans chaque aquarium
function statuettes(){const L=GAMES.filter(m=>tro(m.k)&4);return L.length?h('div',{cls:'grid'},...L.map(m=>{const on=S.stat?.[skin.id]===m.k;return h('button',{'aria-pressed':String(on),'aria-label':m.n+(on?', dans le bac':''),on:()=>{(S.stat??={})[skin.id]=on?'':m.k;statuer(true);snd.blip();save();draw();}},thumb(orne(m)),h('small',{textContent:m.n}));})):h('p',{textContent:'Chaque trophée d\'or donne une statuette à poser ici.'});}
// un accessoire : à lui s'il est à toi, acheté puis posé d'un seul toucher sinon
function mettre(q,a){if(!S.acc.includes(a.id)){if(a.rg||a.tr||S.coins<a.c)return;S.coins-=a.c;S.acc.push(a.id);snd.coin();hud();}else snd.love();if(q){if(q.hat===a.id)delete q.hat;else q.hat=a.id;redress(q);}save();draw();}
function peindre(q){if(S.coins<30)return;S.coins-=30;snd.coin();hud();q.tint=new THREE.Color().setHSL(Math.random(),.8,.58).getHex();redress(q);const l=live.get(q.id);if(l)l.mat.uniforms.flash.value=1.4;save();draw();}
const sw=(b,t,on,f)=>h('button',{cls:'row set',role:'switch','aria-checked':String(!!on),on:()=>{f();save();draw();}},h('span',{},h('b',{textContent:b}),h('small',{textContent:t})),h('i',{cls:'sw'}));
const seg=(t,l,v,f)=>h('div',{cls:'seg'},h('span',{textContent:t}),...l.map(([k,n])=>h('button',{'aria-pressed':String(v===k),textContent:n,on:()=>{f(k);save();draw();}})));
// curseur tactile. Le navigateur ne sait pas en faire glisser un pivoté : le doigt est suivi à la main
function glisseur({t,max:M,v:v0,dit,vu=v=>String(v),live,fini}){let v=v0;const o=h('output',{}),s=h('small',{}),i=h('input',{type:'range',min:'0',max:String(M),step:'1',value:String(v),'aria-label':t}),p=h('div',{},i),
  voir=()=>{i.value=v;o.textContent=vu(v);s.textContent=[dit(v)].flat().pop();i.setAttribute('aria-valuetext',vu(v));p.style.setProperty('--p',v/M*100+'%');},set=x=>{x=clamp(Math.round(x),0,M);if(x===v)return;v=x;buzz(4);live?.(v);voir();};voir();i.oninput=()=>set(+i.value);i.onchange=()=>fini(v);
  const go=e=>{const r=p.getBoundingClientRect(),[a,L]=lay.rot?[e.clientY-r.top,r.height]:[e.clientX-r.left,r.width];set((a-15)/(L-30)*M);};
  p.onpointerdown=e=>{p.setPointerCapture(e.pointerId);go(e);};p.onpointermove=e=>{if(p.hasPointerCapture(e.pointerId))go(e);};p.onpointerup=p.onpointercancel=()=>{snd.blip();fini(v);};
  return h('div',{cls:'vois'},h('span',{},h('b',{textContent:t}),s),o,p);}
const voisView=()=>glisseur({t:'Petits voisins',max:VMAX[D.n],v:voisins(),dit:()=>'Les poissons sans nom qui traînent autour',live:v=>{(S.vois??={})[D.n]=v;decor.fret.nombre(v);},fini:save});
let carnet=null;const mini=k=>h('span',{cls:'mini',style:`background-position:${k%4/3*100}% ${Math.floor(k/4)*50}%`});
function vitrine(k,fin){carnet.monde=k;if(fin)say(`La visite est finie. ${MONDES[k].n} t'attend`,4);if(!sheetOpen())finOff();versPage('vitrine');}
const jeuDe=k=>GAMES.find(m=>m.k===k),orne=m=>dorer2(icon(...m.i));
const tuile=(d,t,m,f)=>h('button',{cls:'tuile',on:f},svg(d),h('b',{textContent:t}),h('small',{textContent:m}));
// un jeu : le toucher lance la partie, la pastille change le niveau
const BARRES=i=>i===3?h('i',{cls:'inf'}):h('i',{cls:'n'+i},h('u'),h('u'),h('u')),changer=(g,d)=>{(S.dif??={})[g.k]=d;snd.blip();save();draw();},
  // ce que change le niveau choisi
  detail1=(g,d)=>d===3?`${g.inf.sans?'Sans chrono, à ton rythme':g.inf.libre?'Sans chrono, de plus en plus dur':'Chaque point redonne du temps, de moins en moins'}. ${PLAFOND} pièces au plus.`:d?g.dur[d-1][0].toUpperCase()+g.dur[d-1].slice(1)+'.':g.d;
// un jeu d'ici, en grand : le toucher lance la partie ; dessous, le niveau et les trois trophées
const carteJeu=g=>{const d=nivo(g),N=niveaux(g),r=S.best[clef(g.k,d)];return h('div',{cls:'cj maison',on:e=>{if(!e.target.closest('.nivs'))play(g.k);}},h('button',{cls:'lance','aria-label':'Jouer à '+nomJeu(g)},thumb(icon(...g.i)),h('b',{textContent:nomJeu(g)}),h('small',{textContent:detail1(g,d)})),
  N.length>1&&h('div',{cls:'nivs'},...N.map(i=>h('button',{'aria-pressed':String(i===d),on:()=>changer(g,i)},DUR[i]))),
  h('div',{cls:'tro'},...paliers(g).map(([q,v],i)=>{const o=tro(g.k)&1<<i;return h('span',{cls:o?'ok':''},thumb(icon('coupe',o?i:3)),h('small',{textContent:o?['Bronze','Argent','Or'][i]:g.k==='course'?'Gagner':`${v} ${g.u?unite(g,v):v>1?'pts':'pt'}`}),!o&&g.dur&&h('small',{textContent:DUR[q]}));}),h('span',{cls:'rec'},h('b',{textContent:r||'0'}),h('small',{textContent:'Record'}))));};
// un jeu d'ailleurs : une vignette, ses trophées, et son niveau dans le coin
const vigJeu=g=>{const d=nivo(g),N=niveaux(g);return h('div',{cls:'vj',on:e=>{if(!e.target.closest('.dif'))play(g.k);}},h('button',{cls:'lance','aria-label':'Jouer à '+g.n},thumb(icon(...g.i)),h('b',{textContent:g.n})),h('span',{cls:'pts'},...[0,1,2].map(i=>h('i',{cls:tro(g.k)&1<<i?'c'+i:''}))),
  N.length>1&&h('button',{cls:'dif','aria-label':`Niveau ${DUR[d]}, toucher pour changer`,title:DUR[d],on:()=>changer(g,N[(N.indexOf(d)+1)%N.length])},BARRES(d)));};
/* ---------- la partie, ailleurs : copie, fichier, reprise, et le nuage quand il y en a un ---------- */
const NUAGE='';// adresse du serveur (dossier serveur/), une fois déployé
let recu=null,recuT='';const AVANT=KEY+'-avant',avant=()=>{try{return JSON.parse(localStorage.getItem(AVANT)||'null');}catch{return null;}},bref=S=>{const r=resume(S);return`${r.poissons} poissons, ${r.especes} espèces trouvées, ${r.evolues} évoluées, rang ${rangDe(r.xp)}, ${r.pieces} pièces`;};
// remplace la partie en cours ; les réglages de l'appareil restent. Celle d'avant est gardée de côté
function reprendre(N,msg,garde=true){vie.abrege();if(game)endGame(false);eve.fin(true);stopFollow();coach.fin();lure=null;save();if(garde)try{localStorage.setItem(AVANT,JSON.stringify(S));}catch{}
  const loc={};for(const k of LOCAL)if(k in S)loc[k]=S[k];S=Object.assign(fresh(),structuredClone(N),{v:7,nv:6,cpt:1,aide:1},loc);connus(S);if(!Array.isArray(S.mo)||!S.mo.length)S.mo=['nature','jouet'];S.size=clamp(S.size|0||1,1,3);S.view=clamp(S.view|0||S.size,1,S.size);S.skin=clamp(S.skin|0,0,SKINS.length-1);if(!ouvert(SKINS[S.skin].id))S.skin=0;delete S.vis;
  egg=null;showId=0;fxs.end();[...live.keys()].forEach(drop1);dirt.splice(0).forEach(d=>tank.remove(d.o));coins.splice(0).forEach(c=>tank.remove(c.g));food.splice(0).forEach(p=>tank.remove(p.m));if(balle)balle.t=0;carnet.sel=0;compte=-1;
  if(D.n!==S.view){setSize(S.view,lay.wide);refit();}applySkin(S.skin);if(S.pending)layEgg(S.pending.sp,true,S.pending.e);sync();hud();lampUi();music.set(S.music);sons.ambiance(S.amb!==false);save();if(msg)say(msg,4.5);}
let nuage=null;const nuageMot=()=>!nuage?'':nuage.occupe?'Synchronisation…':nuage.erreur?nuage.erreur:nuage.dernier?`À jour à ${new Date(nuage.dernier).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}`:'',nuageDit=()=>{const e=$('nuageT');if(e)e.textContent=nuageMot();};
async function nuageOn(code){let r=null,e='';try{r=window.claude?await rangeClaude():NUAGE&&await rangeServeur(NUAGE,code);}catch(x){e=x.message;}if(!r){say(e||'La sauvegarde en ligne ne répond pas ici',3.5);return false;}
  S.app??=uid();nuage=makeNuage({...r,S:()=>S,cle:KEY+'-nuage',etat:nuageDit,reprendre:f=>reprendre(f,'Ta partie a retrouvé celle de ton autre appareil',false)});nuage.actif=true;S.nuage=code||1;save();const ok=await nuage.synchro(true);if(!ok)say(nuage.erreur,3.5);if(sheetKind==='sauve')draw();return ok;}
function nuageOff(){if(nuage)nuage.actif=false;nuage=null;delete S.nuage;try{localStorage.removeItem(KEY+'-nuage');}catch{}save();}
async function copier(t,b){let ok=true;try{await navigator.clipboard.writeText(t);}catch{const a=h('textarea',{value:t,readOnly:true,style:'position:fixed;opacity:0'});$('list').append(a);a.focus();a.select();a.setSelectionRange(0,t.length);ok=document.execCommand('copy');a.remove();}b.textContent=ok?'Copiée':'Copie refusée';}
async function lire(t){recuT=t;try{recu=t.trim()?await deballer(t):null;if(recu)snd.blip();}catch(e){recu=null;if(t.trim().length>30)say(e.message,3.5);}draw();}
const fichierIn=()=>{const i=h('input',{type:'file',accept:'.txt,.aquarium,text/plain',onchange:async()=>{const f=i.files[0];if(f)lire(await f.text());}});i.click();};
const sauveVue=()=>{const A=avant(),two=(...c)=>h('div',{cls:'two'},...c),bt=(t,f,c='')=>h('button',{cls:'plain'+c,textContent:t,on:f}),sur=(t,q,f)=>bt(t,e=>{const b=e.currentTarget;if(b.dataset.ok)f();else{b.dataset.ok=1;b.textContent=q;}});
  if(recu)return[h('section',{cls:'day'},H3('La partie reçue'),h('p',{textContent:bref(recu)+(recu.vu?`, du ${new Date(recu.vu).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}.`:'.')})),h('section',{cls:'day'},H3('La tienne, ici'),h('p',{textContent:bref(S)+'.'})),
    bt('Réunir les deux parties',()=>{save();const f=fusion(S,recu);recu=null;recuT='';closeSheet();reprendre(f,'Les deux parties n\'en font plus qu\'une');},' go'),h('p',{textContent:'Rien ne se perd : tous les poissons, toutes les espèces et le meilleur de chaque compteur.'}),sur('Prendre la partie reçue à la place','Sûr ? La tienne sera mise de côté',()=>{const f=recu;recu=null;recuT='';closeSheet();reprendre(f,'Bienvenue dans ta partie');}),bt('Annuler',()=>{recu=null;recuT='';draw();})];
  return[h('section',{cls:'day'},H3('Ta partie'),h('p',{textContent:bref(S)+'.'}),h('small',{textContent:'Elle s\'enregistre toute seule sur cet appareil.'})),
    window.claude?sw('Sauvegarde en ligne','Dans ton compte Claude, la même partie sur tous tes appareils',!!nuage?.actif,()=>{if(nuage?.actif)nuageOff();else nuageOn();}):NUAGE&&(S.nuage?h('section',{cls:'day'},H3('En ligne'),h('div',{},h('span',{textContent:'Code de ta partie'}),h('em',{textContent:S.nuage})),h('small',{textContent:'Tape ce code sur un autre appareil pour y retrouver la même partie.'}),bt('Ne plus sauvegarder en ligne ici',()=>{nuageOff();draw();})):h('section',{cls:'day'},H3('En ligne'),bt('Créer un code de partie',()=>nuageOn(nouveauCode()),' go'),h('input',{cls:'code',placeholder:'ou tape un code',maxLength:14,autocapitalize:'characters',autocomplete:'off','aria-label':'Code de partie',oninput:e=>{const c=codeNet(e.target.value);if(c.length===12)nuageOn(c.replace(/(.{4})(?=.)/g,'$1-'));}}))),
    nuage&&h('p',{id:'nuageT',textContent:nuageMot()}),
    H3('L\'emporter ailleurs'),two(bt('Copier ma partie',async e=>copier(await emballer(S),e.currentTarget),' go'),dl&&bt('Dans un fichier',async()=>{try{await dl.save({filename:'partie-aquarium.txt',data:new Blob([await emballer(S)],{type:'text/plain'})});}catch{say('Fichier non enregistré : utilise Copier');}})),h('p',{textContent:'Envoie-toi ce texte, puis colle-le ci-dessous sur l\'autre appareil.'}),
    H3('En reprendre une'),h('textarea',{cls:'json court',placeholder:'Colle ici le texte d\'une partie',value:recuT,spellcheck:false,'aria-label':'Texte d\'une partie',oninput:e=>lire(e.target.value)}),two(navigator.clipboard?.readText&&bt('Coller',async()=>{try{lire(await navigator.clipboard.readText());}catch{say('Colle le texte à la main dans le cadre',3);}}),bt('Choisir un fichier',fichierIn)),
    A&&bt('Revenir à la partie d\'avant',()=>{closeSheet();reprendre(A,'Ta partie d\'avant est revenue');}),
    H3('Repartir de zéro'),sur('Recommencer la partie','Tout effacer ? Touche encore',()=>{nuageOff();closeSheet();reprendre(fresh(),'Nouvelle partie');})];};
const VIEWS={
  poissons:['Poissons',()=>carnet.poissons()],
  vitrine:[()=>MONDES[carnet.monde].n,()=>carnet.vitrine()],
  espece:[()=>S.owned.includes(carnet.esp)?SPECIES[carnet.esp].n:'Espèce à découvrir',()=>carnet.espece()],
  // appui long sur le gros bouton : l'écran et le son d'abord, puis les aquariums en vignettes tirées du vrai rendu
  chaine:['Aquariums',()=>{const choix=(l)=>h('div',{cls:'choix'},...l.map(([t,on,f,o={}])=>h('button',{'aria-pressed':String(on),cls:o.off?'off':'','aria-label':o.dit||t,on:()=>{if(on)return;closeSheet();f();}},o.i&&h('i',{cls:o.i}),t)));
    return[h('div',{cls:'pan'},
      h('b',{textContent:'Format'}),choix([['Vertical',!lay.wide,()=>$('b-rot').onclick(),{i:'fv'}],['Horizontal',lay.wide,()=>$('b-rot').onclick(),{i:'fh'}]]),
      h('b',{textContent:'Taille'}),choix(SIZES.slice(1).map((z,i)=>[z.n,D.n===i+1,()=>{if(i+1>S.size){rayon='bac';openSheet('oeufs');}else setView(i+1);},{off:i+1>S.size,dit:z.n+(i+1>S.size?', à débloquer dans la boutique':`, ${z.places} places`)}])),
      h('b',{textContent:'Petits voisins'}),voisView(),
      h('b',{textContent:'Volume'}),glisseur({t:'Volume',max:10,v:vol,dit:()=>'',vu:v=>v?v*10+' %':'Muet',live:setVol,fini:()=>{}}),
      h('b',{textContent:'Fond sonore'}),h('div',{cls:'choix'},...[['Rien',0],['Ambiance',1],['Et musique',2]].map(([t,k])=>h('button',{'aria-pressed':String((S.music?2:S.amb!==false?1:0)===k),textContent:t,on:()=>{S.music=k===2;S.amb=k>0;if(k&&!vol)setVol(6);music.set(S.music);sons.ambiance(S.amb);save();draw();}})))),
    h('div',{cls:'mondes'},...carnet.casesMondes(),h('button',{cls:'hasard',on:()=>{const l=SKINS.map((_,i)=>i).filter(i=>i!==S.skin&&ouvert(SKINS[i].id));closeSheet();channel(pick(l));}},svg('M5 3.500h14a1.500 1.500 0 0 1 1.500 1.500v14a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 19V5A1.500 1.500 0 0 1 5 3.500zM8 8v.01M16 8v.01M12 12v.01M8 16v.01M16 16v.01'),h('b',{textContent:'Au hasard'}))),h('claude-share')];}],
  // les jeux de l'aquarium où l'on est, en grand ; ceux des autres tiennent en une petite grille
  jeux:['Jeux',()=>{const D=day(),M=MONDES[skin.id],ici=jeuxIci().map(j=>jeuDe(j[0])),ok=D.m.filter(m=>m.ok).length;return[
    ...ici.map(carteJeu),h('p',{textContent:`Ici, ${AMB[skin.id].m}. Et les jeux de ${M.n} paient une fois et demie, avec des ${M.sv[1]}.`}),
    h('details',{cls:'day',open:defisO,ontoggle:e=>{defisO=e.target.open;}},h('summary',{},h('span',{textContent:'Défis du jour'}),h('em',{textContent:ok+' sur 3'})),...D.m.map(m=>h('div',{cls:m.ok?'ok':''},h('span',{textContent:MIS[m.k][1]}),h('em',{textContent:m.ok?'Réussi':Math.min(m.p,MIS[m.k][0])+'/'+MIS[m.k][0]}),bar(m.p,MIS[m.k][0]))),h('small',{textContent:ok===3?'Tout est fait, reviens demain !':'25 pièces chacun, un œuf rare pour les trois'})),
    h('div',{cls:'titre2'},H3('Les jeux d\'ailleurs'),h('span',{},thumb(icon('coupe',2)),`${nbTro()}/${GAMES.length*3}`)),
    h('div',{cls:'vjs'},...GAMES.filter(g=>!ici.includes(g)).map(vigJeu))];}],
  oeufs:['Boutique',()=>[h('div',{cls:'choix rayons'},...RAYONS.map(([k,t])=>h('button',{'aria-pressed':String(rayon===k),textContent:t,on:()=>{rayon=k;snd.blip();draw();$('list').scrollTop=0;}}))),...RAYON[rayon]()]],
  plus:['Plus',()=>{const x=S.xp||0,r=rangDe(x),a=seuil(r),b=seuil(r+1),c=vie.carnet(),n=Object.keys(S.tips).length,N=Object.keys(TIPS).length;return[
    h('section',{cls:'day'},H3(`Rang ${r}, ${titre(r)}`),h('div',{},h('span',{textContent:'Vers le rang '+(r+1)}),h('em',{textContent:`${x-a}/${b-a}`}),bar(x-a,b-a)),h('div',{cls:'ok'},h('span',{textContent:'Trophées des jeux'}),h('em',{textContent:`${nbTro()}/${GAMES.length*3}`}),bar(nbTro(),GAMES.length*3)),h('div',{cls:'ok'},h('span',{textContent:'Ma collection'}),h('em',{textContent:`${c}/${vie.carnetMax}`}),bar(c,vie.carnetMax))),
    h('div',{cls:'tuiles'},tuile('M3 6h11a1 1 0 0 1 1 1v13H4a1 1 0 0 1-1-1zM8 3l11 1.500a1.500 1.500 0 0 1 1.300 1.700L18.500 18M3 16l4-4 3 3 2-2 3 3','Album',album.length?`${album.length} photo${album.length>1?'s':''}`:'Prendre une photo',()=>versPage('album')),
      tuile('M4 7h9M19 7h1M4 17h1M11 17h9M16 4.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400zM8 14.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z','Réglages','Image, main, exigence',()=>versPage('reglages')),
      tuile('M7 18a4.500 4.500 0 0 1-.6-9A6 6 0 0 1 18 8.500a4.800 4.800 0 0 1-.6 9.500M12 21v-9M8.500 15l3.500-3.500 3.500 3.500','Sauvegarde','Copier, reprendre ailleurs',()=>versPage('sauve')),
      tuile('M4 4h16v13H4zM9 21h6M12 17v4M8 10.500c1-1.800 2.300-2.500 3.700-2.500 1.500 0 2.600 1.100 3.300 2.500-.7 1.400-1.800 2.500-3.300 2.500-1.400 0-2.700-.7-3.700-2.500zM8 10.500L6 9v3z','Mode posé','L\'aquarium vit tout seul',()=>versPage('pose')),
      tuile('M9 11V5.500a1.500 1.500 0 0 1 3 0V11M12 10.500a1.500 1.500 0 0 1 3 0V12M15 11.500a1.500 1.500 0 0 1 3 0V16a5.500 5.500 0 0 1-5.500 5.500c-3 0-4-1.500-5.500-4l-2-3.500a1.500 1.500 0 0 1 2.500-1.500L9 14','Gestes',`${n} trouvé${n>1?'s':''} sur ${N}`,()=>{gestesO=!gestesO;draw();}),
      tuile('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.300 9.300a2.800 2.800 0 1 1 4 2.600c-.9.5-1.300 1-1.300 2M12 17v.01','Explique-moi','Ce qui se voit à l\'écran',()=>{closeSheet();conseils.tout();}),
      S.essai&&tuile('M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.800 3h10.400a2 2 0 0 0 1.800-3l-5-9V3M7.500 15h9','Essais','Pour tester le jeu',()=>versPage('essais'))),
    gestesO&&h('section',{cls:'day'},H3('Gestes à découvrir'),...Object.keys(TIPS).map(k=>h('div',{cls:S.tips[k]?'ok':''},h('span',{textContent:TIPS[k]}),h('em',{textContent:S.tips[k]?'Fait':'+10'}))),h('button',{cls:'plain',textContent:'Montrer les boutons de la télé',on:()=>{closeSheet();aideOn();}}))];}],
  album:['Album',()=>{const a=album[shot];
    if(a)return[h('figure',{cls:'pola one'+(a.ra?' ra1':'')},h('img',{src:a.d,alt:a.c}),h('figcaption',{},h('b',{textContent:a.c}),h('small',{textContent:a.t}))),dl&&h('button',{cls:'plain go',textContent:'Enregistrer l\'image',on:()=>savePic(a)}),h('button',{cls:'plain',textContent:'Supprimer cette photo',on:()=>{album.splice(shot,1);shot=-1;saveAlbum();draw();}})];
    const vus=INSTANTS.filter(i=>S.ins?.[i.k]).length;return[h('button',{cls:'plain go',textContent:'Prendre une photo',on:()=>play('photo',true)}),
      h('div',{cls:'titre2'},H3('Les instants'),h('span',{textContent:`${vus}/${INSTANTS.length}`})),!vus&&h('p',{textContent:'Parfois, les poissons font quelque chose ensemble. Un appareil photo apparaît alors : touche vite !'}),
      h('div',{cls:'insts'},...INSTANTS.map(i=>{const n=S.ins?.[i.k],d=n&&instants.image(i.k);return h('figure',{cls:n?'':'non'},d?h('img',{src:d,alt:''}):h('div',{},thumb(icon(n?'cam':'mystere',0))),h('figcaption',{textContent:n?i.n:i.d}));})),
      H3('Tes photos'),album.length?h('div',{cls:'polas'},...album.map((a,i)=>h('button',{cls:'pola',on:()=>{shot=i;draw();$('list').scrollTop=0;}},h('img',{src:a.d,alt:''}),h('b',{textContent:a.c})))):h('p',{textContent:'Tes photos s\'accrochent ici. L\'album garde les 24 dernières, sur cet appareil.'})];}],
  reglages:['Réglages',()=>[
    seg('Exigence des poissons',[[0,'Zen'],[1,'Normale'],[2,'Forte']],S.exi??1,k=>{S.exi=k;}),h('p',{textContent:['Très peu de demandes, et personne ne s\'en va jamais.','Une demande à la fois, de loin en loin. Un poisson vraiment oublié finit par faire sa valise.','Les demandes se suivent de près et la patience est courte : pour les grands soigneurs.'][S.exi??1]}),
    seg('Interface',[['','Complète'],['epure','Épurée']],S.ui||'',k=>setUi(k)),h('p',{textContent:S.ui==='epure'?'Plus rien à l\'écran : le compteur de pièces de la télé ouvre ce menu.':'Le mode épuré retire tous les boutons de l\'écran, la télé fait tout.'}),
    H3('Image'),sw('Qualité automatique','S\'adapte à l\'appareil, aquarium par aquarium',!man(),()=>{S.q=man()?'auto':niv();cran=null;lock[qk()]=false;if(!man())cranA(niv(),()=>{});}),
    glisseur({t:'Finesse de l\'image',max:8,v:8-niv(),dit:v=>NIV[8-v],vu:v=>NIV[8-v][0],fini:v=>{if(man()&&S.q===8-v)return;cranA(8-v,()=>{S.q=8-v;});}}),sw('Poissons plats','De profil, on n\'en voit que la tranche',S.plat!==false,()=>{S.plat=S.plat===false;U.uPlat.value=S.plat!==false;}),
    seg('Gros plans spontanés',[[0,'Jamais'],[1,'Rares'],[2,'Souvent']],S.prox??1,k=>{S.prox=k;near.next=rest0();}),
    H3('Sensations'),sw('La main qui montre','Une main montre où toucher quand un poisson attend',S.main!==0,()=>{S.main=S.main===0?1:0;}),
    sw('Conseils','De temps en temps, proposer d\'expliquer ce qui se voit',S.cons!==false,()=>{S.cons=S.cons===false;S.cnon=0;}),
    sw('Vibrations','Sur les téléphones qui le permettent',S.vib!==false,()=>{S.vib=S.vib===false;buzz(20);}),
    window.DeviceMotionEvent&&!window.claude&&seg('Pencher le téléphone fait pencher l\'eau',[[0,'Non'],[1,'Doucement'],[2,'Vite']],+(S.mvt||0),k=>phone.set(k)),
    h('button',{cls:'row set',on:()=>versPage('mesures')},h('span',{},h('b',{textContent:'Mesures et FPS'}),h('small',{textContent:'Voir la fluidité, tester les jeux et les photos'})),h('em',{textContent:'Ouvrir'})),
    // sept touchers sur la version ouvrent l'atelier : pas à la portée d'un joueur pressé
    h('button',{cls:'version',textContent:'Aquarium de poche, version '+VERSION,on:()=>{if(S.essai)return;if(++septT>=7){S.essai=1;save();snd.win();say('L\'atelier est ouvert, dans Plus',3.5);}}})]],
  pose:['Mode posé',()=>poser.page(h,sw,draw)],
  sauve:['Sauvegarde',sauveVue],
  // à la portée de tous, sans rien débloquer
  mesures:['Mesures',()=>{const b=(t,m,f,c='')=>h('button',{cls:'row set'+c,on:f},h('span',{},h('b',{textContent:t}),h('small',{textContent:m})),h('em',{textContent:'Lancer'}));return[
    sw('Afficher les FPS','Images par seconde, en direct, même pendant les jeux',S.fps,()=>{S.fps=!S.fps;fpsUi();}),
    dbg.on?h('button',{cls:'plain go',textContent:'Arrêter et voir le rapport',on:()=>dbg.stop()}):null,
    ...(dbg.on?[]:[b('Enregistrer pendant que je joue','Jeux, photos et pièce : tout est noté, scène par scène',()=>{closeSheet();dbg.start();dbgUi();say('Joue, prends des photos, puis touche Arrêter',4.5);}),
      b('Tester tous les jeux','Un robot joue à chacun, puis prend des photos : 1 min 40',bancJeux),b('Tester les aquariums','Les dix, puis tous les niveaux de finesse : 2 min 30',banc)]),
    !dbg.on&&lastRep()&&h('button',{cls:'plain',textContent:'Revoir le dernier rapport',on:()=>versPage('rapport')}),
    h('p',{textContent:'Le rapport donne les images par seconde, le processeur, la carte graphique, le délai entre le doigt et l\'image, et la durée de chaque photo. Rien n\'est envoyé : tu copies le texte si tu veux me le montrer.'})];}],
  essais:['Essais',()=>{const f=S.fish.find(f=>f.id===carnet.sel&&live.has(f.id))||S.fish.find(ici),l=f&&live.get(f.id),fais=(t,g,o)=>h('button',{cls:'plain',textContent:t,disabled:!!o,on:()=>{closeSheet();g();}});return[
    H3('Raccourcis d\'essai'),h('p',{textContent:f?`Le poisson concerné est ${nom(f)}. Choisis-en un autre dans Poissons.`:''}),
    sw('Tous les aquariums ouverts','Pour les visiter sans payer',S.tout,()=>{S.tout=!S.tout;}),
    h('button',{cls:'plain',textContent:'Refermer l\'atelier',on:()=>{delete S.essai;delete S.tout;septT=0;save();versPage('plus');}}),
    h('div',{cls:'two'},fais('Répétition de son départ',()=>vie.partir(l,true),!l||vie.sc),fais('Le rendre triste',()=>{Object.assign(f,{v:4,c:4,j:4,h:12});},!l),fais('Le faire évoluer',()=>{if(!f.adult){f.adult=true;f.love=100;redress(f);}f.ep=1e6;f.dc=1e6;if(f.sp>=EVO){const x=vie.reste1(f)[0];if(x)f.pr={[x.v]:40};}},!f||f.sp>=EVO&&!vie.reste1(f).length),fais('Événement d\'ici',()=>eve.lancer(),!!eve.e),fais('500 pièces',()=>{gain(500);save();}),fais('Un œuf offert',()=>{S.egg++;hud();save();}))];}],
};
let gestesO=false,septT=0;
carnet=makeCarnet({peut:f=>coach.peut(f),mission:f=>{closeSheet();if(!live.has(f.id))return;if(!coach.lancer(live.get(f.id)))say('Pas maintenant',2);},S:()=>S,h,face:tete,rogner,icon,thumb,H3,vie,live,draw:()=>draw(),save,say,snd,SKINS,ACCS,hud,channel,close:closeSheet,visit,stopFollow:()=>stopFollow(),suivre:id=>{follow=id;document.body.classList.add('follow');},
  vu,ici,chez,places:()=>D.places,taille:()=>D.n,voisins:()=>voisins(),curseurVoisins:()=>voisView(),ouvrir:versPage,skin:()=>skin.id,tag,feed,balle:l=>lancerBalle(l),grand:f=>(sp(f).lv||1)>D.n,svg,sync,redress,ouvert,vitrine,souvenir:k=>eve.image(k),mini,acheter,visiter,partition:k=>PARTITION[k],extrait:k=>sons.extrait(k),mettre,peindre});
// la télé se remet de face, le temps d'une explication
const deface=dt=>{const f=1-Math.exp(-dt*5);yaw=((yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=(.12-yaw)*f;pitch+=(.12-pitch)*f;vy=vp=0;if(!calm)lastYaw=yaw;};
conseils=makeConseils({S:()=>S,$,h,thumb,icon,live,toPx,anc,vie,say,snd,near,coins,pt,unit,VW,VH,fr,save,deface,yaw:()=>yaw,temps:()=>U.uT.value,
  actif:()=>!(manual&&!window.__conseils)&&idle<60&&!S.night&&!!S.aide&&S.fish.length>1,
  // rien d'autre en cours ; pendant la leçon, on ne bouge plus
  calme:tenu=>{if(tenu)idle=Math.min(idle,1);return!game&&!sheetOpen()&&!posee&&!vie.sc&&!fxs.state&&!aide.on&&!coach.m&&pend<0&&!pendV&&(tenu||mode!=='turn');},
  seul:()=>{if(near.l)leave(near.l);stopFollow();trayOff();zoomT=1;}});
coach=makeCoach({S:()=>S,$,live,toPx,icon,thumb,face,vu,nom,say,snd,pop,vie,anc,near,dirt,coins,stain,coin,setNeed,visit:(l,d)=>visit(l,d),leave,feed,stopFollow:()=>stopFollow(),jeu:()=>game,skin:()=>skin.id,chaine:k=>channel(SKINS.findIndex(s=>s.id===k)),ouvrir:k=>versPage(k),habiller:id=>{carnet.choisir(id);carnet.hab=id;versPage('poissons');},lampe:()=>$('b-lamp').onclick(),sheetOpen,idle:()=>idle,doigt:()=>ptr.size>0,occupe:()=>intro<1||aide.on||conseils.on()||pend>=0||!!pendV||poser.on,
  oeuf:()=>{if(!S.pending||!fxs.state)return null;const q=fxs.pos(new V()).project(cam);return{x:(q.x*.5+.5)*VW(),y:(-q.y*.5+.5)*VH()};},
  penche:(v,dt)=>{pitch+=(v-pitch)*(1-Math.exp(-dt*4));vp=0;restP=0;},
  balle:l=>lancerBalle(l),laBalle:()=>balle?.p,tacheVue:()=>dirt.find(d=>!d.fin&&deFace(d)),viser:a=>viser(a),
  bagarre:l=>{const q=[...live.values()].find(q=>q!==l&&!q.need&&!q.off&&SPECIES[q.f.sp].m!=='crab');if(q&&!l.need&&near.l!==l){setNeed(l,'bagarre');setNeed(q,'bagarre');l.foe=q;q.foe=l;}},
  friandise:(k,id)=>{if(!(S.treats[k]>0)){const c=TREATS[k][2];if(S.coins<c){say(`Il te faut ${c} pièces pour ${TREATS[k][0].toLowerCase()}`,3.5);snd.bad();return;}S.coins-=c;S.treats[k]=1;snd.coin();}giveTreat(k,id);}});
function onglets(){const a=onglet(sheetKind),o=$('onglets');$('sheet').dataset.k=sheetKind;if(!o.firstChild)o.append(...ONG.map(k=>h('button',{role:'tab','data-k':k,on:()=>{if(k!==sheetKind)versPage(k);}},$('b-'+k).querySelector('svg').cloneNode(true),h('span',{textContent:VIEWS[k][0]}))));
  for(const b of o.children){b.setAttribute('aria-selected',String(b.dataset.k===a));b.classList.toggle('cadeau',b.dataset.k==='oeufs'&&cadeaux()>0);}}
function draw(){const v=VIEWS[sheetKind];if(!v)return;const t=typeof v[0]==='function'?v[0]():v[0],m=MERE[sheetKind],l=v[1]().filter(Boolean);$('title').textContent=t;onglets();$('list').classList.toggle('pano',!!(lay.wide&&D.pano));
  if(m){const s=(i,d,n)=>h('button',{cls:'fleche','aria-label':n,on:()=>{vitrine(ORDRE[(ORDRE.indexOf(carnet.monde)+i+ORDRE.length)%ORDRE.length]);snd.blip();}},svg(d));l.unshift(h('div',{cls:'retour'},h('button',{'aria-label':'Retour',on:()=>{if(shot>=0){shot=-1;draw();}else versPage(m);}},svg('M14.500 5l-7 7 7 7'),h('b',{textContent:t})),sheetKind==='vitrine'&&s(-1,'M14.500 6l-6 6 6 6','Aquarium précédent'),sheetKind==='vitrine'&&s(1,'M9.500 6l6 6-6 6','Aquarium suivant')));}
  $('list').replaceChildren(...l);carnet.apres();}
for(const k in VIEWS){const b=$('b-'+k);if(b)b.onclick=()=>openSheet(k);}
/* ---------- mode épuré, et repères posés sur la télé ---------- */
const uiCls=()=>document.body.classList.toggle('epure',S.ui==='epure');
function setUi(k){if((S.ui||'')===k)return;S.ui=k;uiCls();resize();save();if(sheetOpen())draw();}
const aide={on:false,l:[]};
function aideOn(choix){aide.on=true;trayOff();yaw=((yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(!calm)lastYaw=yaw;$('aide').hidden=false;document.body.classList.add('aidant');$('aide').classList.toggle('choix',!!choix);aideStep(0);}
function aideOff(){if(!aide.on)return;aide.on=false;$('aide').hidden=true;document.body.classList.remove('aidant');zoomT=1;idle=0;if(!S.aide){S.aide=1;save();}}
// chaque étiquette est reliée à son organe, même pendant que la télé se remet de face
function aideStep(dt){const f=1-Math.exp(-dt*5);yaw+=(.12-yaw)*f;pitch+=(.12-pitch)*f;zoomT=lay.wide?[1,1,.92,.76][D.n]:1;vy=vp=0;idle=0;for(const p of $('aide').querySelectorAll('p[data-a]')){const l=$('l-'+p.dataset.a),b=toPx(anc[p.dataset.a]()),x=p.offsetLeft+p.offsetWidth/2,y=p.offsetTop+(b&&b.y<p.offsetTop?0:p.offsetHeight);if(!b||!l)continue;const X=clamp(b.x,p.offsetLeft+14,p.offsetLeft+p.offsetWidth-14),dedans=b.y>p.offsetTop&&b.y<p.offsetTop+p.offsetHeight,x0=dedans?(b.x<x?p.offsetLeft:p.offsetLeft+p.offsetWidth):X,y0=dedans?p.offsetTop+p.offsetHeight/2:y;const c=l.nextElementSibling;
  // le compteur est allongé : un cadre arrondi au lieu d'un cercle
  if(p.dataset.a==='menu'){const m=T.btn.menu,u=unit(),w=m.w*u+9,H=m.r*u+9,q=Math.abs(b.x-x0)/w>Math.abs(b.y-y0)/H?[b.x-Math.sign(b.x-x0)*w,b.y]:[b.x,b.y-Math.sign(b.y-y0)*H];for(const[k,v]of[['x1',x0],['y1',y0],['x2',q[0]],['y2',q[1]]])l.setAttribute(k,v.toFixed(1));for(const[k,v]of[['x',b.x-w],['y',b.y-H],['width',w*2],['height',H*2],['rx',H]])c.setAttribute(k,v.toFixed(1));continue;}
  const R=p.dataset.a==='lamp'?20:26,L=Math.hypot(b.x-x0,b.y-y0)||1;c.setAttribute('r',R);for(const[k,v]of[['x1',x0],['y1',y0],['x2',b.x-(b.x-x0)/L*R],['y2',b.y-(b.y-y0)/L*R]])l.setAttribute(k,v.toFixed(1));c.setAttribute('cx',b.x.toFixed(1));c.setAttribute('cy',b.y.toFixed(1));}}
$('aide').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.ui!==undefined&&b.dataset.ui!=='ok')setUi(b.dataset.ui);aideOff();};
/* ---------- mode debug ---------- */
let rep=null;const REP=KEY+'-debug',lastRep=()=>{if(!rep)try{rep=JSON.parse(localStorage.getItem(REP)||'null');}catch{}return rep;},repText=r=>{const deep=JSON.stringify(r,(k,v)=>['segments','a_coups','evenements'].includes(k)?v.map(x=>'§'+JSON.stringify(x)):k==='valeurs'?'§'+JSON.stringify(v):v,1);return deep.replace(/"§((?:[^"\\]|\\.)*)"/g,(_,x)=>JSON.parse('"'+x+'"'));};
dbg=makeDebug({ren,
  state:()=>({sc:ra?.on?ra.xr?'pièce WebXR':'pièce capteurs':game?game.free?'photo':'jeu '+game.k+' '+DUR[game.nv]:sheetOpen()?'menu':instants?.e?'instant '+instants.e.k:'aquarium',skin:skin.id,n:D.n,wide:lay.wide,def:ren.getPixelRatio(),q:man()?'manuelle':'auto',lvl:niv(),vari,game:game?.k||'',near:near.l?SPECIES[near.l.f.sp].n:'',egg:fxs.state?.k||'',sheet:sheetKind,night:!!S.night,fish:live.size}),
  piece:()=>ra?.on?ra.bilan():ra?.vu||null,
  info:()=>({interface:S.ui||'complete',voisins:voisins(),qualite:man()?'cran '+S.q:'auto',puce_modeste:faible,cadence_30:demi,lissage:!!ren.getContext().getContextAttributes().antialias,taille:D.n,horizontal:lay.wide,pivote:!!lay.rot,dessin_direct:true,musique:!!S.music,volume:vol,mouvements:!!S.mvt,gros_plans:S.prox??1,nuit:!!S.night,poissons:S.fish.length,niveaux_auto:{...lvl}}),
  save:()=>{const b={skin:S.skin,q:S.q,lvl:{...lvl},yaw,pitch,zoom:zoomT};S.q='auto';for(const k in lvl)delete lvl[k];return b;},
  restore:b=>{if(game)endGame(false);tuneN++;hold=false;zapOff();mul=1;force=-1;S.q=b.q;adapt=false;for(const k in b.lvl)lvl[k]??=b.lvl[k];keepLvl();allSeen();vari='';applySkin(b.skin);quality();yaw=lastYaw=b.yaw;pitch=b.pitch;zoom=zoomT=b.zoom;wS=wP=0;near.next=rest0();save();},
  set:s=>{if(game)endGame(false);const go=()=>{allSeen();if(s.jeu)play(s.jeu==='libre'?'photo':s.jeu,s.jeu==='libre');mul=s.mul||1;adapt=!!s.auto;force=s.niv??-1;cran=null;bad=bon=0;win=[];vari=(s.niv!=null?'cran '+s.niv:s.vari||'')+(mul>1?', rendu x'+mul:'');if(S.skin!==s.skin)applySkin(s.skin);else quality();if(vari.startsWith('sans décor'))decor.group.visible=false;if(vari.startsWith('sans petits voisins'))decor.free.forEach(o=>{if(o.name==='fretin')o.visible=false;});};
    const f0=force;force=s.niv??-1;const chg=niv(s.skin)>3!==leger;force=f0;if(chg)prets.clear();if(S.skin!==s.skin||chg||(s.vari||'').startsWith('sans finition'))tune(s.skin+'|'+D.n+'|'+lay.wide+((s.vari||'').startsWith('sans finition')?'|nu':''),s.nom,go);else go();},
  look:t=>{if(game){robot(t);return;}yaw=.55*Math.sin(t*.5);pitch=.14+.05*Math.sin(t*.37);zoom=zoomT=1;vy=vp=0;near.next=1e6;},
  panel:p=>{const g=p.gpu==null?'GPU non mesurable':`GPU ${p.gpu.toFixed(1)} ms`;$('dbgt').textContent=dbgCourt?`${Math.round(p.fps)} FPS\npire ${Math.round(p.worst)} ms`:`${Math.floor(p.t/60)}:${String(Math.floor(p.t%60)).padStart(2,'0')}   ${Math.round(p.fps)} FPS\npire image ${Math.round(p.worst)} ms\nCPU ${(p.cs+p.cr).toFixed(1)} ms\n${g}\n${p.calls} appels, ${Math.round(p.tri/1000)}k tri\ndéf. ${p.s.def.toFixed(2)}, niveau ${p.s.lvl}`;if(p.tour){$('banct').textContent=`Test ${p.tour.i} sur ${p.tour.n} : ${p.tour.name}`;$('bancb').style.width=p.tour.i/p.tour.n*100+'%';}},
  done:r=>{rep=r;try{localStorage.setItem(REP,JSON.stringify(r));}catch{}dbgUi();closeSheet();openSheet('rapport');}});
const allSeen=()=>{if(decor){decor.group.visible=true;decor.free.forEach(o=>{if(o.name==='fretin')o.visible=true;});}};
function dbgUi(){$('dbg').hidden=!dbg.on||dbg.tour;$('banc').hidden=!(dbg.on&&dbg.tour);if(dbg.on){$('dbgt').textContent='Mesure en cours…';$('banct').textContent='Préparation…';$('bancb').style.width='0';}fpsUi();}
// pendant le test des jeux, un robot joue à peu près : il touche, vise, penche et déclenche, pour que chaque jeu travaille vraiment
let robT=0;function robot(t){const g=game;if(!g.free)g.t=Math.max(g.t,g.inf?30:20);const w=VW(),H=VH(),bout=robT<t-.45||robT>t;if(bout)robT=t;
  if(g.ctl==='manche'){if(bout)mancheA({x:w/2,y:H/2},true);mancheA({x:w/2+60*Math.cos(t*1.7),y:H/2+60*Math.sin(t*2.300)});}
  else if(g.ctl==='tilt'){g.tx=Math.sin(t*1.3);g.ty=Math.cos(t*1.1);}
  else if(g.ctl==='steer'){const p=toPx(new V(D.fen.x*.8*Math.sin(t*1.9),lerp(YB+.5,LEVEL-.4,.5+.5*Math.sin(t*2.700)),D.z(.84)));g.aim=p;if(bout){EX[g.k].up?.(g);EX[g.k].down?.(g);dbg.toucher(performance.now());}}
  else if(bout){dbg.toucher(performance.now());if(g.k==='photo'){if(t%2<.5)EX.photo.shoot(g);yaw+=.3;}else{const L=[...(g.items||[]).map(o=>o.o?.position),...(g.P||[]).filter(p=>!p.go).map(p=>p.s?.position),...(g.B||[]).filter(b=>b?.o).map(b=>b.o.position)].filter(Boolean),q=L.length?toPx(pick(L)):{x:w/2,y:H/2};gameTap(q.x,q.y,unit());}if(g.cam==='libre')vy=1.2;}}
// chaque jeu quelques secondes, puis la photo : une minute et demie
function bancJeux(){if(game||pend>=0||pendV||dbg.on)return;closeSheet();stopFollow();if(near.l)leave(near.l);const b=(nom,s,o)=>({skin:S.skin,auto:!man(),s,nom,...o});dbg.start([b('l\'aquarium',5),...GAMES.map(m=>b(m.n,6,{jeu:m.k})),b('les photos',6,{jeu:'libre'})]);dbgUi();}
// en jouant, le relevé tient en deux lignes ; le toucher montre tout
let dbgCourt=true;$('dbgt').onclick=()=>{dbgCourt=!dbgCourt;$('dbg').classList.toggle('long',!dbgCourt);};
$('dbgx').onclick=$('bancx').onclick=()=>dbg.stop();
function banc(){if(game||pend>=0||pendV||dbg.on)return;closeSheet();stopFollow();if(near.l)leave(near.l);
  // les dix chaînes comme on les vit, qualité auto comprise ; ce qu'elle trouve reste réglé après le test
  const L=SKINS.map((k,i)=>({skin:i,auto:!man(),s:7,nom:k.name}));
  // puis les crans un par un sur une chaîne simple et sur la plus lourde, enfin chaque image dessinée deux ou trois fois :
  // l'écran plafonne à 60, c'est ce qui révèle la marge restante
  for(const i of[0,9]){for(const n of[0,3,4,5,6,7,8])L.push({skin:i,niv:n,s:4.2,nom:SKINS[i].name+', cran '+n+' sur 8'});for(const n of[4,6])L.push({skin:i,niv:n,mul:3,s:4.2,nom:SKINS[i].name+', cran '+n+', rendu x3'});}dbg.start(L);dbgUi();}
VIEWS.rapport=['Rapport',()=>{const r=lastRep();if(!r)return[h('p',{textContent:'Aucun rapport.'})];const txt=repText(r),area=h('textarea',{cls:'json',readOnly:true,value:txt,spellcheck:false}),nm=k=>SKINS.find(s=>s.id===k)?.name||k;
  return[h('p',{textContent:`${r.type}, ${Math.round(r.duree_s)} s : ${r.resume.fps} FPS en moyenne, ${r.resume.fps_1pc_bas} sur les images les plus lentes. ${r.resume.images_plus_de_33ms} à-coups.`}),
    h('div',{cls:'two'},h('button',{cls:'plain go',textContent:'Copier le JSON',on:async e=>{const b=e.currentTarget;let ok=true;try{await navigator.clipboard.writeText(txt);}catch{area.focus();area.select();area.setSelectionRange(0,txt.length);ok=document.execCommand('copy');}b.textContent=ok?'Copié':'Copie refusée : sélectionne le texte';}}),
      dl&&h('button',{cls:'plain',textContent:'Enregistrer',on:async()=>{try{await dl.save({filename:'aquarium-debug-'+r.date.slice(0,16).replace(/[-:]/g,'').replace('T','-')+'.json',data:new Blob([txt],{type:'application/json'})});}catch{say('Fichier non enregistré : utilise Copier');}}})),
    r.scenes&&h('div',{cls:'mes'},...r.scenes.map(s=>h('div',{},h('b',{textContent:s.scene[0].toUpperCase()+s.scene.slice(1)}),h('em',{textContent:s.fps+' FPS'}),h('small',{textContent:`lent ${s.fps_1pc_bas}, CPU ${s.cpu_ms} ms${s.gpu_ms?', GPU '+s.gpu_ms+' ms':''}${s.toucher_ms?', doigt '+Math.round(s.toucher_ms.moy)+' ms':''}`})))),
    r.photos?.length?h('p',{textContent:`${r.photos.length} photo${r.photos.length>1?'s':''}, ${Math.round(r.photos.reduce((a,p)=>a+p.total_ms,0)/r.photos.length)} ms en moyenne${r.photos.some(p=>p.noire||p.echec)?', dont '+r.photos.filter(p=>p.noire||p.echec).length+' ratée(s)':''}.`}):null,
    r.piece&&h('p',{textContent:`Dans la pièce : ${r.piece.chemin}${r.piece.source?', '+r.piece.source:''}.`}),
    h('div',{cls:'mes'},...(r.type==='test automatique'||!r.scenes?r.segments:[]).map(s=>h('div',{},h('b',{textContent:nm(s.chaine)+(s.variante?', '+s.variante:'')+(s.niveau?` (niveau ${s.niveau})`:'')}),h('em',{textContent:s.fps+' FPS'}),h('small',{textContent:`lent ${s.fps_1pc_bas}, CPU ${r2_(s.cpu_ms.logique.moy+s.cpu_ms.rendu.moy)} ms${s.gpu_ms?', GPU '+s.gpu_ms.total+' ms':''}, ${s.appels.moy} appels`})))),
    area];}];
const r2_=x=>Math.round(x*10)/10;
$('close').onclick=closeSheet;$('feed').onclick=()=>{feed();const b=$('feed');b.classList.remove('go');void b.offsetWidth;b.classList.add('go');};
$('b-regle').onclick=()=>{snd.blip();regler();};
$('quit').onclick=()=>{const f=game?.free,g=game?.inf&&game.score>0;endGame(g);if(!f&&!g)say('Partie arrêtée');};
$('shut').onclick=()=>{if(game?.k==='photo')EX.photo.shoot(game);};$('b-cam').onclick=()=>play('photo',true);$('b-rot').onclick=()=>{if(game||pend>=0||pendV)return;closeSheet();S.land=!lay.wide;snd.chan();statik=.9;layout();say(lay.wide?(lay.rot?'Tourne ton téléphone sur le côté':'Format panoramique'):'Format vertical',3);save();};
function lampUi(){$('b-lamp').setAttribute('aria-pressed',String(!!S.night));}
$('b-lamp').onclick=()=>{S.night=!S.night;snd.tick();buzz(8);lampUi();say(S.night?"Bonne nuit. Ils dorment et n'ont besoin de rien":'Bonjour !',3);save();};
const stopFollow=()=>{follow=null;document.body.classList.remove('follow');};$('unfollow').onclick=stopFollow;

/* ---------- boucle ---------- */
let comp=null,bloom=null,fit=12,jeuFit=10;
// reconstruit tout ce qui dépend de la taille du bac
function refit(){if(T.size!==D.n+(D.wide?'w':'')+(leger?'l':'')){tank.remove(T.root);T.root.traverse(o=>o.geometry?.dispose());T=buildTele(tank,GL,U);T.size=D.n+(D.wide?'w':'')+(leger?'l':'');}
  T.btn.lamp.g.add(veil);veil.scale.setScalar(T.btn.lamp.r*4.6);
  U.uLo.value.set(...D.lo);U.uHi.value.set(...D.hi);amb.scale.set(D.kx,(LEVEL-YB)/2.35,D.kz);amb.position.set(0,YB*(1-amb.scale.y),D.oz);
  Object.assign(B,{x:1.52*D.sx-.3,y0:YB+D.ky*.13+.38,y1:LEVEL-.3,z0:D.z(-.62),z1:D.z(.8)});
  lamp.position.set(.5,LEVEL+3.1,.9);const c=lamp.shadow.camera;c.left=-1.9*D.kx;c.right=1.9*D.kx;c.top=1.5*D.kz;c.bottom=-1.5*D.kz;c.far=4.6+LEVEL-YB;c.updateProjectionMatrix();const ms=D.wide?2048:1024;if(lamp.shadow.mapSize.x!==ms){lamp.shadow.mapSize.set(ms,1024);lamp.shadow.map?.dispose();lamp.shadow.map=null;}
  drop.position.y=D.bot-.65;poserOmbre();resize();}
// vertical ou horizontal : suit l'écran, sauf si le bouton impose un format
function layout(){const land=IW()>IH()*1.12;if(poser?.win)lay.land=null;else{if(lay.land!==null&&lay.land!==land)S.land=null;lay.land=land;}const wide=poser?.win?land:S.land??land;lay.wide=wide;lay.rot=wide&&!land;document.body.classList.toggle('wide',wide);document.body.classList.toggle('large',!wide&&VW()>=680);document.body.classList.toggle('rot',lay.rot);
  document.body.style.setProperty('--w',VW()+'px');document.body.style.setProperty('--h',VH()+'px');$('b-rot').setAttribute('aria-pressed',String(wide));
  if(D.wide!==wide&&decor){if(game)endGame(false);reshape(D.n);}else resize();}
// un bac plus grand accueille d'office les poissons qui attendaient
function fill(){let n=nIci();for(const f of S.fish)if(n<D.places&&!f.shown&&chez(f)&&(SPECIES[f.sp].lv||1)<=D.n){f.shown=true;n++;}}
function reshape(n){vie.abrege();instants?.fin();const up=n>D.n;lure=null;setSize(n,lay.wide);refit();[dirt,coins,food].forEach(l=>l.splice(0).forEach(d=>tank.remove(d.o||d.g||d.m)));if(balle)balle.t=0;applySkin(S.skin);if(up)fill();sync();for(const l of live.values()){spotIn(l.goal);l.pos.x=clamp(l.pos.x,-B.x,B.x);}camL.y=D.eye;}
function resize(){const w=VW(),hh=VH();ren.setPixelRatio(dpr);ren.setSize(IW(),IH());BG.rz.value=+lay.rot;cam.aspect=w/hh;cam.fov=lay.wide?30:cam.aspect<.8?44:34;BG.r.value=cam.aspect;const t=Math.tan(cam.fov*Math.PI/360),net=S.ui==='epure'||posee,free=lay.wide?Math.max(.8,1-22/hh):Math.max(.6,1-(poser.win||poser.bureau?26:net?110:190)/hh),side=lay.wide?Math.max(.7,1-(net?40:172)/w):poser.bureau?1.12:1;// une seule échelle pour les trois tailles : le petit bac paraît petit, le géant remplit l'écran
  const dist=(a,b,c)=>Math.max(a*(lay.wide?.95:1)/(t*cam.aspect*side),b/(t*free))+1.1*c,r=D.ref;{const a=D.topY+2.0,b=lay.wide?lerp(D.bot,D.topY,.3):lerp(D.bot,D.topY,.06),c=(a-b)/2;eggEye=(a+b)/2-(lay.wide?0:.35);eggFit=dist(D.halfW*(lay.wide?.8:1),c,D.sz);}fit=lerp(dist(r.w,r.h,r.s),dist(D.halfW,D.halfH,D.sz),.2);// en jeu, on s'approche jusqu'à ce que la vitre remplisse l'écran
  jeuFit=Math.min(fit,D.fen.z+Math.max((D.fen.x+(lay.wide?.5:.2))/(t*cam.aspect),(D.fen.y+(lay.wide?.3:.5))/t));cam.updateProjectionMatrix();
  if(comp)sizeComp();}
// les halos sont calculés en demi-définition : même douceur, quatre fois moins de pixels
function sizeComp(){const w=IW(),h=IH();comp.setPixelRatio(dpr);comp.setSize(w,h);bloom.setSize(w*dpr/2,h*dpr/2);}
function glow(){if(!comp){comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4)}));{const a=comp.renderTarget1;a.samples=0;a.depthTexture=null;a.depthBuffer=false;}comp.addPass(new RenderPass(scene,cam));finish=new Finish();comp.addPass(finish);bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.5,.42,.95);comp.addPass(bloom);comp.addPass(new OutputPass());sizeComp();['scene','finition','halos','sortie'].forEach((n,i)=>{const p=comp.passes[i],f=p.render;p.render=(...a)=>dbg.span(n,()=>f.apply(p,a));});}{const n=dpr>=1.4||niv()>1?2:4,a=comp.renderTarget2;if(a.samples!==n){a.dispose();a.samples=n;}}bloom.strength=skin.bloom;bloom.threshold=skin.thr||.95;const p=skin.post;finish.enabled=!!p&&!noFin;if(p){const u=finish.u,t=Math.tan(cam.fov*Math.PI/360);u.nf.value.set(cam.near,cam.far);u.rz.value=+lay.rot;if(lay.rot)u.asp.value.set(t,t*cam.aspect);else u.asp.value.set(t*cam.aspect,t);u.foc.value=cam.position.distanceTo(camL);u.band.value=D.sz;u.dof.value=(p.dof||0)*dpr*(1-.9*Math.max(eggK,game?1:0));u.tilt.value=(p.tilt||0)*(lay.wide?.75:.45)*(1-Math.max(eggK,game?1:0));u.ao.value=p.ao||0;u.vig.value=p.vig||0;u.warm.value=p.warm||0;}return comp;}

let noBloom=false,noFin=false,shN=0;
const raw3=()=>decor?.maigre||[];
// à l'horizontale sur un écran tenu droit, l'image est dessinée directement couchée : le navigateur n'a plus rien à faire pivoter à chaque image
const QUART=new THREE.Matrix4().set(0,1,0,0,-1,0,0,0,0,0,1,0,0,0,0,1),PM=new THREE.Matrix4(),PI_=new THREE.Matrix4();
function render(){if(!leger||shN%3===0){ren.setRenderTarget(cauT);cauQ.render(ren);ren.setRenderTarget(null);}
  if(!lay.rot||ra.xr){paint();return;}PM.copy(cam.projectionMatrix);PI_.copy(cam.projectionMatrixInverse);cam.projectionMatrix.premultiply(QUART);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  try{paint();}finally{cam.projectionMatrix.copy(PM);cam.projectionMatrixInverse.copy(PI_);}}
function paint(){if(shN++%(skin.post?4:3)===0&&!leger)ren.shadowMap.needsUpdate=true;
  if(skin.rt){if(noRT)U.uRt.value=0;else{const hide=[...raw3(),T.hopper,...T.antennas,...['studs','face','knob','edge','dark','mark','metal','feet','label','rivet','sigle','ecran'].flatMap(n=>T.parts[n]||[]),...T.grille.vus(),...T.panes,...T.parts.snow,...fx.map(e=>e.o),...[...live.values()].map(l=>l.bub).filter(Boolean),bubs,motes,amb,...[...live.values()].filter(l=>l.nk>.02).map(l=>l.m)];if(!U.uRt.value||shN&1)dbg.span('reflets',()=>probe.step(ren,scene,hide,U.uRt.value?1:12));}
    // l'œil s'adapte : la pose baisse quand le phare éblouit
    expo+=((1-.38*(D.n>1?G.glare||0:0))*(1-.12*nightK)-expo)*.07;ren.toneMappingExposure=expo*1.12;}if(ra.on)ren.toneMappingExposure=(skin.rt?expo*1.12:1)*ra.expo();if(ra.xr)ra.peindre(()=>ren.render(scene,cam));else if(skin.bloom&&!noBloom&&!clair&&!ra.on){const c=glow();c.writeBuffer=c.renderTarget1;c.readBuffer=c.renderTarget2;c.render();}else dbg.span('scene',()=>ren.render(scene,cam));}
const tmp=new V(),camL=new V(0,D.eye,0),q0=new THREE.Quaternion(),dm=new THREE.Object3D(),G0=new V();
let gK=0,eggK=0,eggFit=12,eggEye=0,coinT=9,dirtT=70,saveT=5,zoomF=1;
function step(dt){
  const t=U.uT.value+=dt;idle+=dt;
  // main qui tient l'objet : élan, léger tremblement, retour amorti
  if(intro<1){intro=Math.min(1,intro+dt/2.1);const k=1-(1-intro)**3;yaw=lerp(-2.7,.38,k);}
  else if(vise!==null){const e=vise-yaw;yaw+=e*(1-Math.exp(-dt*4.5));pitch+=(.12-pitch)*(1-Math.exp(-dt*3));if(Math.abs(e)<.02)vise=null;}
  else if(mode!=='turn'&&mode!=='pinch'&&mode!=='wait'){yaw+=vy*dt;pitch=clamp(pitch+vp*dt,-.3,.72);const f=Math.exp(-dt*2.4);vy*=f;vp*=f;}
  else{const k=1-Math.exp(-dt*13);vy=lerp(vy,pushY/dt,k);vp=lerp(vp,pushP/dt,k);restY+=pushY-vy*dt;restP+=pushP-vp*dt;yaw+=vy*dt;pitch=clamp(pitch+vp*dt,-.3,.72);}
  {const k=1-Math.exp(-dt*15),a=restY*k,b=restP*k;yaw+=a;restY-=a;pitch=clamp(pitch+b,-.3,.72);restP-=b;pushY=pushP=0;}
  if(game&&EX[game.k].view){vy=vp=0;EX[game.k].view(game,dt);}
  // caméra figée : le bac revient de face et n'en bouge plus
  else{if(game&&!game.free&&game.cam==='fixe'){vy=vp=0;const k=1-Math.exp(-dt*7);yaw+=(Math.round(yaw/(2*Math.PI))*2*Math.PI-yaw)*k;pitch+=((game.pitch??.06)-pitch)*k;}roll*=Math.exp(-dt*5);}
  if(posee&&idle>5&&!vie.sc){const a=Math.round(yaw/(2*Math.PI))*2*Math.PI+.46*Math.sin(t*.13),k=1-Math.exp(-dt*.6);yaw+=(a-yaw)*k;pitch+=(.1+.05*Math.sin(t*.09)-pitch)*k;}
  const sway=calm||game&&!game.free?0:smooth(2,6,idle)*.05;
  const Y=yaw+Math.sin(t*.45)*sway,P=pitch+Math.sin(t*.62+1)*sway*.35;
  wS=lerp(wS,clamp((Y-lastYaw)/Math.max(dt,.001),-18,18),1-Math.exp(-dt*9));lastYaw=Y;const w=wS,dY=clamp(w*dt,-.3,.3),dw=w-wP;wP=w;
  // allers-retours vifs : l'eau prend de l'élan, puis passe par l'ouverture du toit
  shk=shk*Math.exp(-dt*1.25)+(game?0:Math.abs(dw))+phone.jolt;phone.jolt=0;vsx-=dw*.05;spT-=dt;if(shk>25&&spT<0&&!game&&intro>=1){const k=clamp((shk-18)/26,.25,1);fxs.spill(k,-Math.sign(dw)*.8);agit=Math.min(1,agit+.5);shk*=.42;spT=.75;if(!spN++||spN%4===0)say(spN===1?'Oups, ça déborde !':pick(['Doucement !','Encore une serpillière','Ils ont le mal de mer']),2);for(const l of live.values()){l.wake=4;l.joy=Math.max(l.joy,.5);}tip('deborde');}
  fxs.tick(dt,t,cam,eggOut,eggIn);
  tank.rotation.set(P,Y,roll+clamp(-w*.012,-.05,.05)+Math.sin(t*.5)*sway*.25,'ZXY');tank.position.y=calm?0:Math.sin(t*.8)*.025;
  // doigt qui glisse ou reste sur la vitre : les poissons viennent et le suivent
  if(mode==='glass'&&start&&!game){const q=[...ptr.values()][0],T=performance.now()-start.t;
    if(q&&start.l&&live.has(start.l.f.id)&&!posee&&q.far<12){if(T>300&&!start.an){start.an=1;const o=$('hold');o.style.left=q.x+'px';o.style.top=q.y+'px';o.hidden=false;}if(T>680){unhold();const f=start.l.f;mode=null;start=null;buzz([12,40,20]);S.appuiP=1;carnet.choisir(f.id);versPage('poissons');}}
    else if(q&&(q.far>=12||T>420))mode='attire';}
  if(mode==='attire'){unhold();mode='lure';lureT=0;buzz(14);tone(600,900,.15,'sine',.08);}
  if(mode==='lure'){const g={aim:[...ptr.values()][0]};if(g.aim){steer(g,D.z(.5));if(g.goal){(lure??=g.goal.clone()).lerp(g.goal,1-Math.exp(-dt*14));lure.x=clamp(lure.x,-B.x,B.x);lure.y=clamp(lure.y,B.y0,B.y1);lure.z=clamp(lure.z,B.z0,B.z1);}}const o=lureT;lureT+=dt;if(o<1&&lureT>=1){tip('guide');bump('guide');}if(Math.floor(o/2.5)<Math.floor(lureT/2.5))for(const l of live.values())if(l.pos.distanceTo(lure||l.pos)<.8){love(l.f,2);if(Math.random()<.5)pop('heart',l.pos,1,.12);}}
  if(!lureS){lureS=spr(icon('doigt'),.2);lureS.visible=false;}lureS.visible=!!lure;if(lure){lureS.position.copy(lure);lureS.scale.setScalar(.17+.03*Math.sin(t*7));}
  // tourner vite et longtemps creuse un tourbillon
  if(!game){spin=Math.abs(w)>4?spin+Math.abs(w)*dt:Math.max(0,spin-dt*5);if(spin>9&&vor<.05){vor=1;vorD=-Math.sign(w);spin=0;tip('tourbillon');bump('tourbillon');say('Tourbillon !',2);snd.slosh(.25);buzz([20,40,20]);}}
  vor=vor>.02?vor*Math.exp(-dt*.42):0;{const V=U.uVor.value,a=vor*.62;V.z+=(a-V.z)*(1-Math.exp(-dt*3));V.x=0;V.y=D.oz;V.w=11*vorD;}U.uRip.value.z+=dt;
  if(grow!==1||growV){growV+=((1-grow)*130-growV*9)*dt;grow+=growV*dt;if(Math.abs(grow-1)<.001&&Math.abs(growV)<.01){grow=1;growV=0;}tank.scale.setScalar(grow);}
  agit=Math.min(1,agit*Math.exp(-dt*1.1)+Math.abs(w)*dt*.35+vor*dt*.6);U.uAg.value=agit;
  // caméra
  zoom+=(zoomT-zoom)*(1-Math.exp(-dt*9));const fl=follow&&live.get(follow);if(follow&&!fl)stopFollow();const cl=!calm&&near.l&&near.l.nk||0,cadre=!game&&!fl&&(vie.cadre||!calm&&!posee&&instants.approche);zoomF+=((fl?2.35:cadre?cadre.z:1+.07*cl)-zoomF)*(1-Math.exp(-dt*(cadre?2.2:3)));
  document.body.classList.toggle('egg',!!fxs.state&&!game);eggK+=((fxs.state&&!game&&!fl?1:0)-eggK)*(1-Math.exp(-dt*3.2));if(eggK<.001)eggK=0;gK+=((game&&!game.free?game.cad:0)-gK)*(1-Math.exp(-dt*4));if(gK<.001)gK=0;tank.updateMatrixWorld(true);tmp.set(0,lerp(lerp(D.eye,eggEye,eggK),D.fen.cy+(lay.wide?.1:.12),gK),0);if(fl)tank.localToWorld(tmp.copy(fl.pos));else if(cadre){tank.localToWorld(dir.copy(cadre.p));tmp.lerp(dir,.8);}else if(cl>0){tank.localToWorld(dir.copy(near.l.pos));tmp.lerp(dir,.16*Math.min(1,cl));}camL.lerp(tmp,1-Math.exp(-dt*3.5));
  cam.position.set(camL.x*.6,D.eye+.08+(camL.y-D.eye)*.6,lerp(lerp(fit,eggFit,eggK),jeuFit,gK)/(zoom*zoomF)+(fl?.9:0));cam.lookAt(camL);
  // dans la pièce : la télé tient d'aplomb, et la caméra du jeu suit celle du téléphone
  if(ra.on){tank.rotation.set(0,ra.lacet(),0,'ZXY');tank.position.y=0;tank.updateMatrixWorld(true);ra.poser(dt);drop.rotation.y=ra.lacet();hemi.color.copy(ciel).lerp(ra.teinte,.45);}cam.updateMatrixWorld(true);
  U.uTankInv.value.copy(tank.matrixWorld).invert();U.uCamT.value.copy(cam.position).applyMatrix4(U.uTankInv.value);U.uUpV.value.set(0,1,0).transformDirection(tank.matrixWorld).transformDirection(cam.matrixWorldInverse);
  // l'eau cherche l'horizontale, avec un temps de retard
  phone.pas(dt);G0.set(0,1,0).transformDirection(U.uTankInv.value);const gx=clamp(-G0.x/G0.y*.62+phone.tilt*Math.cos(yaw),-.26,.26),gz=clamp(-G0.z/G0.y*.62,-.36,.36);
  vsx+=((gx-sx)*46-vsx*2.6)*dt+clamp(w,-6,6)*dt*Math.sin(t*5)*.25;vsz+=((gz-sz)*46-vsz*2.6)*dt;sx=clamp(sx+vsx*dt,-.27/D.kx,.27/D.kx);sz=clamp(sz+vsz*dt,-.38/D.kz,.38/D.kz);U.uPlane.value.set(LEVEL-fxs.lost-Math.max(0,Math.abs(sx)*1.6*D.kx+Math.abs(sz)*D.kz-.26),sx,sz,.011+agit*.045);
  // bouton, trappe, antennes
  if(pendV){if((statik=Math.min(1,statik+dt*9))>=1){const n=pendV,up=n>D.n;pendV=0;tune(S.skin+'|'+n+'|'+lay.wide,'Taille '+n+', '+SIZES[n].n,()=>{reshape(n);grow=up?.7:1.25;growV=0;S.view=n;save();if(up){snd.win();buzz([30,50,30,50,60]);for(let i=0;i<4;i++)pop('star',new V(rand(-1,1)*D.kx,LEVEL-.4,.5),3,.2);}say(up?`Taille ${n}, ${SIZES[n].n} : ${D.places} places et de nouveaux décors !`:`Taille ${n}, ${SIZES[n].n}`,5);});}}
  else if(pend>=0){if((statik=Math.min(1,statik+dt*9))>=1){const p=pend;pend=-1;if(niv(p)>3!==leger)prets.clear();tune(p+'|'+D.n+'|'+lay.wide,SKINS[p].name,()=>{applySkin(p);save();{const e=etatMonde(S,SKINS[p].id),hab=S.fish.filter(f=>f.m===SKINS[p].id&&f.shown).length;say(SKINS[p].name+' : '+(e.a<e.n?`${e.a} habitant${e.a>1?'s':''} sur ${e.n} trouvé${e.a>1?'s':''}`:hab?'te revoilà chez eux':'collection complète'),3);}if(tagL)$('tag').hidden=true;vie.vuChaine();});}}else statik=Math.max(0,statik-dt*2.6);
  T.snow.uniforms.k.value=statik;T.parts.snow.forEach(o=>o.visible=statik>.01);
  const da=(3.5-(pend>=0?pend:S.skin))*.42;dialV+=((da-dialA)*180-dialV*16)*dt;dialA+=dialV*dt;T.turn.rotation.z=dialA;
  press.t=Math.max(0,press.t-dt);{const k0=press.k||press.last;if(press.k)press.last=press.k;const on=press.k||press.t>0,f=1-Math.exp(-dt*26);compter(dt);for(const k of['menu','lamp']){const c=T.btn[k].cap;c.position.z+=((on&&k0===k?-.05:0)-c.position.z)*f;}T.turn.position.z+=((on&&k0==='dial'?-.05:0)-T.turn.position.z)*f;T.btn.lamp.m[0].visible=!S.night;T.btn.lamp.m[1].visible=!!S.night;veil.visible=nightK>.02;veil.material.opacity=nightK*.55;}
  if(aide.on)aideStep(dt);
  hatchT=Math.max(0,hatchT-dt);{let hungry=false;for(const l of live.values())if(l.need==='faim')hungry=true;hungry&&=!game;
    // le couvercle claque quand quelqu'un a faim ; un doigt montre où toucher, les premières fois
    const clap=hungry&&t%2.6<.75?-.34*Math.abs(Math.sin(t%2.6/.75*Math.PI*2)):0;T.hatch.rotation.x+=((hatchT>.15?-1.15:clap)-T.hatch.rotation.x)*(1-Math.exp(-dt*(clap?22:12)));
    const on=!game&&(S.tr|0)<3&&(hungry||(S.tr|0)<1&&t>9)&&!fxs.state&&!sheetOpen();if(on&&!hopS)hopS=spr(icon('fleche'),.34);if(hopS){hopS.visible=on;hopS.position.set(D.hop.x,T.hopper.position.y+1.18+Math.abs(Math.sin(t*3.2))*.12,D.hop.z+.1);}}
  for(const a of T.antennas){const u=a.userData;u.vz+=(-u.z*150-u.vz*4.5)*dt-dY*.9;u.vx+=(-u.x*150-u.vx*4.5)*dt+vp*dt*2.4;u.z=clamp(u.z+u.vz*dt,-.5,.5);u.x=clamp(u.x+u.vx*dt,-.5,.5);a.rotation.set(u.x-.1,0,u.rest+u.z);}
  decor.tick(t,dt,agit,dY);toys.tick(dt,t,dY,agit);
  const nt=game?game.night||game.penombre||0:Math.max((posee?poser.nuit():S.night)?1:0,vie.noir,eve.noir);if(nightK!==nt){nightK=Math.abs(nt-nightK)<.004?nt:lerp(nightK,nt,1-Math.exp(-dt*3.2));night(nightK);}
  if(nightK>0)lantern();else lant.intensity=0;
  // tout ce qui est plat regarde la caméra
  const c=U.uCamT.value;shafts.forEach(s=>s.rotation.y=Math.atan2(c.x/D.kx-s.position.x,c.z/D.kz-s.position.z));
  for(const b of bub){if(b.y>LEVEL-.02){b.wait-=dt;if(b.wait<0){const v=decor.vents[b.k%decor.vents.length];if(v[3]&&!env.burst){b.wait=rand(.1,.8);}else{b.x=v[0]+rand(-.03,.03);b.y=v[1];b.z=v[2]+rand(-.03,.03);b.r=rand(.012,.034);b.wait=rand(.2,v[3]?1:4);}}dm.scale.setScalar(0);}else{b.y+=dt*(.32+b.r*9);b.x+=Math.sin(t*4+b.ph)*dt*.06-dY*b.z*.4;b.z+=Math.cos(t*3.3+b.ph)*dt*.05+dY*b.x*.4;if(vor>.02){const a=vorD*vor*dt*4,x=b.x,z=b.z-D.oz;b.x=x*Math.cos(a)-z*Math.sin(a);b.z=z*Math.cos(a)+x*Math.sin(a)+D.oz;}dm.scale.setScalar(b.r*(1+.35*smooth(-.8,1.4,b.y)));}dm.position.set(b.x,b.y,b.z);dm.updateMatrix();bubs.setMatrixAt(b.k,dm.matrix);}bubs.instanceMatrix.needsUpdate=true;
  motes.rotation.y=Math.sin(t*.05)*.12;motes.position.y=Math.sin(t*.2)*.04;
  stepBalle(dt,t);
  // la télé dorée scintille de temps en temps, sur ses moulures
  if(S.dor?.[skin.id]&&!game&&Math.random()<dt*.9){const a=rand(0,6.283),c=Math.cos(a),s=Math.sin(a),k=1/Math.max(Math.abs(c),Math.abs(s))**.8;pop('etincelle',new V(c*k*D.x(1.42),lerp(YB,LEVEL,.5)+s*k*(LEVEL-YB)*.52,D.z(1.12)),1,rand(.1,.19));}
  // nourriture
  for(const p of[...food]){const m=p.m,fl=decor.floor(m.position.x,m.position.z)+.03;if(!p.wet&&m.position.y<LEVEL){p.wet=true;snd.plop();agit=Math.min(1,agit+.05);}if(p.wet){p.vy=lerp(p.vy,p.deep?-.62:-.17,1-Math.exp(-dt*7));m.position.x+=Math.sin(t*2+p.ph)*dt*.08;}m.position.y+=p.vy*dt;m.rotation.x+=dt*1.4;m.rotation.z+=dt;if(m.position.y<fl){m.position.y=fl;if(!p.rest)for(const s of decor.solids){const dx=m.position.x-s.x,dz=m.position.z-s.z,e=Math.hypot(dx,dz)||.01,q=s.r+.16;if(e<q){m.position.x=clamp(s.x+dx/e*q,-B.x+.1,B.x-.1);m.position.z=clamp(s.z+dz/e*q,B.z0,B.z1);}}p.rest+=dt;}if(p.rest>(p.deep?30:16)){tank.remove(m);food.splice(food.indexOf(p),1);}}
  for(const k of coins){k.t+=dt;const g=k.g;g.position.y=Math.min(LEVEL-.2,g.position.y+dt*.13);g.position.x+=Math.sin(t*1.3+k.ph)*dt*.07;g.scale.setScalar(Math.min(1,k.t*2)*(1+.04*Math.sin(t*3+k.ph)));}
  if(egg&&!egg.hd.done&&t%1<.6)egg.hd.next();
  if(!game&&nightK<.5&&!vie.sc&&!posee){if((coinT-=dt)<0){coinT=rand(24,42);if(coins.length<3)coin();}dirtT-=dt;}
  for(const d of[...dirt]){if(d.fin){d.fin+=dt;d.o.material.opacity=Math.max(0,.9-d.fin*4);d.o.scale.setScalar(1+d.fin*1.2);if(d.fin>.25){tank.remove(d.o);d.mp.dispose();dirt.splice(dirt.indexOf(d),1);}}else if(!d.vu)d.o.scale.setScalar(1+.05*Math.sin(t*2.6+d.s*40));else d.o.scale.setScalar(1);}
  if(appel.t>0&&(appel.t-=dt)<=0&&!near.l&&!coach.m&&live.has(appel.l.f.id)&&visit(appel.l,9)){near.ox=appel.x;tip('pres');}
  swim(dt,t,dY);if(game)stepGame(dt);instants.tick(dt);vie.tick(dt);coach.tick(dt);conseils.tick(dt);if(!posee)eve.tick(dt);if(eve.souffle||eve.vagues)agit=Math.min(1,agit+dt*(.5*eve.souffle+.35*eve.vagues));visite(dt);
  for(const e of[...fx]){e.t+=dt;e.o.position.y+=dt*.4*(1-e.t/e.d*.6);e.o.position.x+=e.vx*dt;e.o.material.opacity=clamp((1-e.t/e.d)*2.5,0,1);if(e.t>e.d){tank.remove(e.o);e.o.material.dispose();fx.splice(fx.indexOf(e),1);}}
  for(const r of[...rings]){r.t+=dt;const k=clamp(r.t/.7,0,1);r.o.scale.setScalar(.05+.42*(1-(1-k)**2));r.o.material.opacity=r.t<0?0:(1-k)*.8;if(k>=1){tank.remove(r.o);r.o.material.dispose();rings.splice(rings.indexOf(r),1);}}
  if(sayT>0&&(sayT-=dt)<=0)$('msg').classList.remove('on');
  if(tagT>0){tagT-=dt;if(tagT<=0||!live.has(tagL.f.id))$('tag').hidden=true;else{if(tagT%.3<dt)tagDit(tagL);const p=toPx(tmp.copy(tagL.pos).setY(Math.max(YB-.12,tagL.pos.y-.34*(1+((tagL.nsc||1)-1)*(tagL.nk||0)))));const w=$('tag').offsetWidth;tagR=[p.x-w/2-6,p.y-2,w+12,$('tag').offsetHeight+12];$('tag').style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,0)`;}}
  if(!$('tray').hidden&&(trayT-=dt)<0)trayOff();tenirPromesse(dt);if((saveT-=dt)<0){saveT=6;save();}
}
const tmp2=new THREE.Vector2(),want=new V(),dir=new V(),R=new V(),lt=new V(),TAU=Math.PI*2;
function swim(dt,t,dY){
  stepNear(dt,t);fineN=0;fineBusy=false;const ppu=VH()/2/Math.tan(cam.fov*Math.PI/360);
  const all=[...live.values()],c=U.uCamT.value;
  for(const l of all){
    const f=l.f,K=SPECIES[f.sp],crab=K.m==='crab',jelly=K.m==='jelly',B1=K.big||1,big=(f.adult?1:.72)*(1+(B1-1)*.8)*(l.sz||1),mg=K.bas?Math.min(B.x*.92,Math.max(0,K.w*K.sz*PX*.55-.3)):Math.max(0,(K.w||W)*PX/2-.52)*(f.adult?.85:.4),p=l.pos,hero=game?.hero===l,nl=near.l===l;
    l.wake=Math.max(0,(l.wake||0)-dt);const zz=nightK>.6&&!game&&!K.g&&!(l.wake>0);if(zz&&Math.random()<dt*.16)fxz(l);
    const triste=!game&&(l.need==='triste'||l.need==='valise');l.gr=(l.gr||0)+((triste?.75:0)-(l.gr||0))*(1-Math.exp(-dt*2));
    let foe=null;
    if(l.ctrl)l.ctrl(l,dt);else{
    // où aller
    l.curio-=dt;let speed=(K.v||.34)*(zz?.2:1)*(triste?.4:1)*(flane(l)?.7:1),tgt=l.goal;
    if(K.bas){const g=l.goal,X=B.x-mg;g.x=clamp(g.x,-X,X);if(!crab){const a=YB+.12+K.bas*PX,b=LEVEL-.08-K.haut*PX;g.y=a>b?(a+b)/2:clamp(g.y,a,b);}}
    foe=l.need==='bagarre'&&l.foe&&live.get(l.foe.f.id)?.need==='bagarre'?l.foe:null;
    let meal=null;if(!foe&&!game&&food.length){let b=crab?99:9;for(const k of food){if(!k.wet||k.pour&&k.pour!==f.id&&k.rest<5||!crab&&k.deep&&k.rest<14)continue;const q=k.m.position,d=crab?Math.hypot(q.x-p.x,q.z-p.z)+(k.deep||k.rest?0:3)+(q.y-YB>1.2?1:0):q.distanceTo(p)-(k.pour===f.id?6:0);if(d<b){b=d;meal=k;}}}
    const bo=l.boost;if(bo?.k==='piment')speed*=2.3+.3*bo.n;
    if(nl){tgt=near.spot;speed=2.4*Math.sqrt(D.rx);}else if(lure&&!foe){l.wake=2;const a=t*.7+f.id*2.4,q=crab?.2:.2+.12*(f.id%3)+mg*.4;lt.set(lure.x+Math.cos(a)*q,lure.y+Math.sin(a)*q*.7,lure.z+Math.sin(a*.7)*.12);tgt=lt;speed=crab?.5:Math.max(speed,.8);}else if(hero&&game.goal){tgt=game.goal;speed=1.9*Math.sqrt(D.rx);}else if(meal){tgt=meal.m.position;speed=(crab?.8:.85)*(l.need==='faim'?1.35:1);}else if(balle&&!foe&&nightK<.5&&(l.need==='jouer'||(f.id+Math.floor(t/7))%3===0)&&!crab){tgt=balle.p;speed=.95;l.wake=2;}else if(foe){tgt=foe.pos;speed=.95;}else if(l.curio>0)speed=crab?.35:.75;
    else if((l.wait-=dt)<0||p.distanceTo(l.goal)<.16){if(Math.random()<.15)spotIn(l.goal,p);else roam(l);l.wait=rand(4,9);l.rest=Math.random()<.35?rand(.6,2.2):0;}
    if(l.rest>0&&!meal&&!foe&&l.curio<=0&&!hero&&!nl){l.rest-=dt;speed*=.12;}
    // un crabe bloqué par un décor finit par se faufiler
    l.hunt=crab&&meal?(l.hunt||0)+dt:0;const slip=l.hunt>2.2;
    want.subVectors(tgt,p);if(crab&&!nl)want.y=0;const d=want.length();
    if(foe&&d<.42)want.multiplyScalar(-1);
    want.setLength(Math.min(speed,d*(hero?7:2.6)+(nl?0:.03)));
    // contourner les décors, garder ses distances
    if(!hero&&!nl&&!slip)for(const s of decor.solids){if(!crab&&p.y-.14>s.top)continue;const dx=p.x-s.x,dz=p.z-s.z,e=Math.hypot(dx,dz)||.01,m=s.r+(crab?.2:.24*big);if(e<m+.22){const k=(1-(e-m)/.22)*speed*1.5;want.x+=dx/e*k;want.z+=dz/e*k;const g=Math.sign(want.x*-dz+want.z*dx)||1;want.x+=-dz/e*g*k*.6;want.z+=dx/e*g*k*.6;if(!crab&&s.top<.5)want.y+=k*.3;}}
    if(!foe&&!hero&&!nl)for(const o of all){if(o===l||o===near.l)continue;dir.subVectors(p,o.pos);dir.z*=.4;const e=dir.length()||.01,rr=.4+.17*(big+(o.f.adult?1:.72)*(SPECIES[o.f.sp].big||1));if(e<rr)want.addScaledVector(dir,(rr-e)/e*(lure?.25:.75));}
    l.vel.lerp(want,1-Math.exp(-dt*(hero?9:crab?6:2.4)));
    if(jelly&&!hero&&!nl){const q=(l.ph%4);l.vel.y+=(q>1&&q<2.6?.42:-.17)*dt;}
    p.addScaledVector(l.vel,dt);
    // l'eau reste en arrière quand on tourne le bac
    const lag=crab||nl?0:dY*.42,X=p.x,Z=p.z;p.x=X*Math.cos(lag)+Z*Math.sin(-lag);p.z=Z*Math.cos(lag)+X*Math.sin(lag);
    if(vor>.02&&!crab){const a=vorD*vor*dt*3,x=p.x,z=p.z-D.oz;p.x=x*Math.cos(a)-z*Math.sin(a);p.z=z*Math.cos(a)+x*Math.sin(a)+D.oz;l.joy=Math.max(l.joy,.2);l.vel.set(-z*vorD,Math.sin(t*3+f.id)*.2,x*vorD).multiplyScalar(vor*1.4);}
    const nk=l.nk||0;p.x=clamp(p.x,-B.x+mg*(1-nk)-nk*.3,B.x-mg*(1-nk)+nk*.3);p.z=clamp(p.z,B.z0-nk*.3,B.z1+nk*.3);if(!hero&&!nl&&!slip&&nk<.1)for(const s of decor.solids){if(!crab&&p.y-.14>s.top)continue;const dx=p.x-s.x,dz=p.z-s.z,e=Math.hypot(dx,dz)||.01,m=s.r+(crab?.12:.15);if(e<m){p.x=s.x+dx/e*m;p.z=s.z+dz/e*m;}}
    p.y=crab?lerp(decor.floor(p.x,p.z)+(K.bas?K.bas*PX-.03:(K.h||H)*PX/2-.045),p.y,nl?Math.min(1,nk*3+dt*4):nk*.9):K.bas&&!hero?((a,b)=>a>b?lerp(p.y,(a+b)/2,Math.min(1,dt*4+(1-nk)*.2)):clamp(p.y,a,b))(Math.max(nk>.3?B.y0:-9,YB+.12+K.bas*PX*(1-nk)),Math.min(B.y1,LEVEL-.08-K.haut*PX*(1-nk))):clamp(p.y,B.y0+mg*.4-(f.adult?0:.1),B.y1-mg*.3);
    if(meal&&(crab?Math.hypot(meal.m.position.x-p.x,meal.m.position.z-p.z)<.26&&Math.abs(meal.m.position.y-p.y+.2)<.42:meal.m.position.distanceTo(p)<(nl?.6:.22))){tank.remove(meal.m);food.splice(food.indexOf(meal),1);l.open=.5;snd.eat();if(meal.kind)effect(l,meal.kind);else vie.soin(l,18,'repas');if(l.rep!==(l.rep=Math.floor(t/5)))vie.fait('repas',l);love(f,9);save();}
    }
    // animation
    const sp0=l.vel.length();l.ph+=dt*(jelly?2.6:crab?(sp0>.05?7:1.2):2.2+sp0*13+(foe?8:0)+(l.joy>0?6:0));l.joy=Math.max(0,l.joy-dt);l.open=Math.max(0,l.open-dt);l.puff=Math.max(0,l.puff-dt);l.blink-=dt;if(l.blink<-.14)l.blink=rand(1.6,6);
    const chew=l.open>0&&(l.open*12%2<1.3),row=l.ctrl&&l.row!=null?l.row:chew||foe?2:l.blink<0||l.rest>1.2||zz||triste&&t%3.4<1.7?1:0;l.mat.uniforms.fr.value.set(Math.floor(l.ph)%4,ROWS-1-row);l.mat.uniforms.flash.value*=Math.exp(-dt*5);{const u=l.mat.uniforms,q=l.ctrl;u.gris.value=l.gr;u.dis.value=q?l.dis||0:0;if(q&&(l.eclat||l.flashv))u.flash.value=l.eclat||l.flashv;}
    // de loin à tout près : il grandit en approchant, bien plus que la simple optique ne le ferait
    {const D0=nl?p.distanceTo(near.spot):0,g=nl?smooth(1.5,.12,D0):0,k0=l.nk||0;l.nv=((l.nv||0)+((g-k0)*(nl?34:26)-(l.nv||0)*(nl?9.5:10))*dt);l.nk=clamp(k0+l.nv*dt,0,1.12);if(!nl&&l.nk<.004){l.nk=0;l.nv=0;}if(nl)l.nsc=near.sc;
      const u=l.mat.uniforms;u.nr.value=Math.min(1,l.nk*2.2);u.pl.value.copy(near.ax);
      // regard : le doigt d'abord, sinon toi
      const q=[...ptr.values()][0],g2=l.gz??=new THREE.Vector2(),s=toPx(p);let X=0,Y=0;if(q&&l.big>4){X=clamp((q.x-s.x)/90,-1,1);Y=clamp((q.y-s.y)/90,-1,1);if(nl&&mode==='lure'&&Math.abs(q.x-s.x)>60)l.look=Math.sign(q.x-s.x);}else{X=Math.sin(t*.9+f.id)>.75?.8:.12;Y=Math.sin(t*.63+f.id*2)>.8?-.6:.05;}g2.lerp(tmp2.set(X,Y),1-Math.exp(-dt*10));u.gz.value.set(g2.x*.5*(l.turn<0?-1:1),g2.y*.62);}
    if(!crab&&!(l.ctrl&&l.libre)){const w=U.uPlane.value;p.y=Math.min(p.y,w.x+w.y*p.x+w.z*p.z-.2);}
    // une plaque dans le bac : de face il est entier, de profil il ne reste qu'une tranche. Quand il demande, joue ou approche, il se tourne vers toi
    const ac=Math.atan2(c.x-p.x,c.z-p.z);let a=ac;{const seul=S.plat===false||game||nl||l.need||l.ctrl||l.trick||f.id<0||l.nk>.02||showId&&fxs.state;l.fl=clamp((l.fl??(seul?0:1))+(seul?-dt*2.6:dt*1.1),0,1);
      if(l.fl>0){const dos=Math.cos(ac)<(l.dos?.08:-.08);if(dos!==!!l.dos){l.dos=dos;l.look*=-1;l.turn*=-1;l.lac=-(l.lac||0);}
        // il pique un peu du nez vers où il va, sans jamais se mettre de travers
        const s=l.look*(l.dos?-1:1),v=l.vel,q=crab||jelly?0:clamp(Math.atan2(-v.z*s,Math.max(.12,Math.abs(v.x)))*Math.min(1,v.length()*4),-.42,.42);l.lac=(l.lac||0)+(q-(l.lac||0))*(1-Math.exp(-dt*3));
        const b=(l.dos?Math.PI:0)+l.lac,k=smooth(0,1,l.fl);a=ac+Math.atan2(Math.sin(b-ac),Math.cos(b-ac))*k;}else l.dos=false;}
    R.set(Math.cos(a),0,-Math.sin(a));const sv=foe?dir.subVectors(foe.pos,p).dot(R):l.vel.dot(R);if(l.ctrl&&l.regard)l.look=l.regard;else if(Math.abs(sv)>(nl?.3:.045)&&!jelly&&!crab)l.look=Math.sign(sv);
    l.turn+=(l.look-l.turn)*(1-Math.exp(-dt*11));const tx=Math.abs(l.turn)<.18?.18*(Math.sign(l.turn)||1):l.turn;
    const bk=l.boost;if(bk){bk.t-=dt;if(bk.k==='piment'){if(Math.random()<dt*9)pop('flamme',l.pos,1,.12);l.mat.uniforms.flash.value=Math.max(l.mat.uniforms.flash.value,.12+.1*Math.sin(t*20));}if(bk.t<=0)l.boost=null;}l.mat.uniforms.hue.value=l.boost?.k==='petillant'?t*(1.4+l.boost.n)+.01:l.ctrl&&l.teinte||0;l.sz=(l.sz||1)+((l.boost?.k==='gateau'?1.4+.2*l.boost.n:l.gros||(K.sz||1)*(1+.025*(f.et||0)))-(l.sz||1))*(1-Math.exp(-dt*3));
    const tr=l.trick;let trz=0,try_=0,trx=1;if(tr){tr.t+=dt/tr.d;const e=smooth(0,1,tr.t);if(tr.k===0){trz=-e*TAU*l.look;try_=Math.sin(Math.min(1,tr.t)*Math.PI)*.24;}if(tr.k===1){trx=Math.cos(e*TAU*2)||.05;try_=e*(1-e)*.6;}if(tr.k===2)trx=1+.14*Math.sin(e*TAU*3);if(tr.t>=1)l.trick=null;}
    const pf=(l.sz||1)*(l.puff>0?1+.32*smooth(0,.25,Math.min(l.puff,2.4-l.puff+.05)):1),// perspective forcée : un peu plus petit au fond, un peu plus grand devant
      dp=clamp(((p.x*c.x+(p.z-D.oz)*(c.z-D.oz))/(Math.hypot(c.x,c.z-D.oz)||1))/(B.z1-D.oz),-1,1),s=(f.adult?1:1.02)*lerp(pf*(1+.17*dp),(l.nsc||1)*(1+(pf-1)*.25),l.nk||0),bob=crab||jelly?0:Math.sin(t*1.9+l.f.id)*.014;
    l.m.visible=l.sh.visible=!l.off;if(l.bub)l.bub.visible=!game&&!l.off&&nightK<.5;
    l.m.position.set(p.x,p.y+bob*(1+(l.nk||0)*2.5)+try_+(l.joy>0?Math.abs(Math.sin(t*11))*.05:0),p.z);{const q=l.ctrl,kx=q?l.kx??1:1,ky=q?l.ky??1:1;l.m.scale.set((jelly||crab?1:tx)*s*trx*kx,s*ky,1);if(q)trz+=(l.rz||0)*(jelly||crab?1:Math.sign(l.turn)||1);l.sh.visible=!l.off&&!(q&&(l.dis>.5||p.y>LEVEL));}
    l.m.rotation.set(-Math.atan2(c.y-p.y,Math.hypot(c.x-p.x,c.z-p.z))*lerp(lerp(.55,.12,l.fl||0),1,l.nk||0),a,clamp(l.vel.y*.6,-.26,.26)*(jelly||crab?0:Math.sign(l.turn))+(foe?Math.sin(t*32)*.16:0)+trz+(triste?-.12*Math.sign(l.turn):0),'YXZ');
    const fy=decor.floor(p.x,p.z),hh=clamp((p.y-fy)/2,0,1);l.sh.position.set(p.x,fy+.045,p.z);l.sh.scale.set(.75*big*(1+hh*.5),1,.36*big*(1+hh*.5));l.sh.rotation.y=a;l.sh.material.opacity=.42*(1-hh*.75);
    l.big=PX*s*ppu/Math.max(.5,tmp.copy(c).distanceTo(p));detail(l,dt);
    if(l.bub){l.bub.position.set(p.x,Math.min(LEVEL+.1,p.y+(crab?.16:.42*big+.06)*lerp(1,l.nsc||1,(l.nk||0)*.8))+Math.sin(t*3)*.02,p.z);l.bt=(l.bt||0)+dt;l.bub.scale.setScalar((['faim','amour','bagarre','chaine'].includes(l.need)?.33:.42)*Math.min(1,l.bt*4+.01));}
  }
}
// qualité : baisse la définition, puis le halo, si l'appareil peine
let win=[],plaf=0,bad=0,bon=0,cran=null,adapt=false,force=-1,demi=false;// chaque chaîne garde son propre cran : Briques peut s'alléger sans que Naturel perde en netteté
// et chaque taille aussi. Le réglage trouvé est gardé d'une visite à l'autre ; au bout de trois jours, on retente un cran plus net.
const lvl={},lock={},monte={},qk=(i=S.skin)=>SKINS[i].id+D.n+(lay.wide?'h':'v'),keepLvl=()=>{S.auto={...lvl};S.autoM={...monte};S.autoT=Date.now();};{const vieux=Date.now()-(S.autoT||0)>2592e5;if(!vieux)Object.assign(monte,S.autoM);for(const k in S.auto||{})if(S.auto[k]>+vieux)lvl[k]=S.auto[k]-(vieux&&S.auto[k]!==4);}
const man=()=>typeof S.q==='number';
// neuf crans. De 0 à 3 la définition baisse ; dès 4 les matières passent en version légère, et la netteté revient avant de rebaisser.
// Mesuré sur une tablette d'entrée de gamme : les matières complètes et leurs ombres pèsent dix fois plus lourd que les légères
const NIV=[['Maximale','Tous les effets'],['Très fine','Tous les effets'],['Fine','Tous les effets'],['Bonne','Tous les effets, image plus douce'],['Équilibrée','Matières simples, sans ombres ni halos, image nette'],['Légère','Matières simples, image un peu plus douce'],['Très légère','Matières simples, définition réduite'],['Minimale','Comme Très légère, image adoucie'],['Extrême','Tout pour la fluidité']],
  // coût relatif de chaque cran : sert à sauter directement au bon quand l'appareil est loin du compte
  COUT=[1,.87,.76,.65,.16,.12,.095,.077,.063],
  defin=k=>{const m=devicePixelRatio||1,b=Math.min(m,SKINS[S.skin].bloom?1.75:2);return k<4?Math.max(Math.min(m,1),b*[1,.9,.8,.7][k]):Math.min(b,[1.5,1.22,1,.8,.6][k-4]);},
  pareil=(a,b)=>a>3===b>3&&defin(a)===defin(b);
// une puce d'entrée de gamme connue démarre directement en matières légères
const faible=(()=>{try{const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));return!/or similar/.test(n)&&/Adreno \(TM\) ([1-5]\d\d|6[01]\d)\b|Mali-(4|T|G31|G51|G52|G57)|PowerVR/.test(n);}catch{return false;}})();
// une chaîne jamais vue part du meilleur cran déjà trouvé, si l'appareil s'est révélé modeste
const depart=()=>{const l=Object.values(lvl);if(!l.length)return faible?6:0;const w=Math.min(...l);return w>3?w:0;},niv=(i=S.skin)=>force>=0?force:man()?S.q:lvl[qk(i)]??depart();
const quality=()=>{const k=niv(),was=dpr;dpr=defin(k);noRT=noFin=noBloom=k>3;if(vari.startsWith('définition 1'))dpr=1;if(vari.startsWith('sans finition'))noBloom=true;if(k>3!==leger){legerMode(k>3);if(decor)applySkin(S.skin);}
  motes.visible=k<7;shafts.forEach(o=>{o.visible=k<7;});T.panes.forEach((p,i)=>{p.visible=!i||k<7;});demi=false;if(was!==dpr||fit===12)resize();win=[];};
// changement de cran : derrière la neige si les matières changent, à vue sinon
function cranA(k,f){const g=()=>{f();quality();render();if(sheetKind==='reglages')draw();save();};if(k>3===leger||manual)g();else tune('m'+Math.random(),k>3?'Image allégée pour ton appareil':'Image plus belle',g);}
const fpsUi=()=>{$('fps').hidden=!S.fps||dbg.on;document.body.classList.toggle('fps',!!S.fps);};let fA=0,fB=0,fW=0;
function meter(dt){if(!S.fps||dt<=0)return;fA+=dt;fB++;fW=Math.max(fW,dt);if(fA<.5)return;$('fps').textContent=`${Math.round(fB/fA)} FPS\nmini ${Math.round(1/fW)}`;fA=fB=fW=0;}
// le vrai téléphone : l'eau reste à l'horizontale, une secousse la fait déborder (site web seulement)
const phone={tilt:0,but:0,jolt:0,g:null,async set(v,mute0){if(v){try{if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')throw 0;}catch{say('Le téléphone a refusé l\'accès aux mouvements',4);S.mvt=false;draw();return;}}S.mvt=v;phone.listen();save();draw();if(v&&!mute0)say('Penche ou secoue ton téléphone',3);},
  listen(){removeEventListener('devicemotion',phone.on);phone.but=0;if(S.mvt)addEventListener('devicemotion',phone.on);},
  /* l'eau suit la pente réelle, en douceur : rien sous 2 degrés, la moitié de la course vers 30, tout vers 70. Vif : deux fois plus.
     Le lissage se fait dans phone.pas, au rythme des images, car les téléphones n'envoient pas tous autant de mesures */
  on(e){const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const an=(screen.orientation?.angle??window.orientation??0)+(lay.rot?90:0),r=((an%360)+360)%360,X=r===90?-a.y:r===270?a.y:r===180?-a.x:a.x,Y=r===90?a.x:r===270?-a.x:r===180?-a.y:a.y,g=phone.g??={x:X,y:Y,z:a.z};const L=Math.hypot(X-g.x,Y-g.y,a.z-g.z);g.x+=(X-g.x)*.12;g.y+=(Y-g.y)*.12;g.z+=(a.z-g.z)*.12;
    const p=clamp(g.x/(Math.hypot(g.x,g.y,g.z)||9.81),-1,1),m=Math.max(0,Math.abs(p)-.035);phone.but=-Math.sign(p)*Math.min(.25,m*.27*(S.mvt===2?2:1));if(L>8)phone.jolt+=Math.min(5,(L-8)*.4);},
  pas(dt){phone.tilt+=((S.mvt?phone.but:0)-phone.tilt)*(1-Math.exp(-dt*(S.mvt===2?6:2.6)));}};
// on compte les images en retard plutôt que la moyenne : à 53 images par seconde, une sur dix saute et l'œil le voit.
// La fenêtre dure au plus une seconde, pour qu'un appareil lent n'attende pas quinze secondes avant d'être soulagé
function pace(dt){if(man()||dbg.tour&&!adapt)return;if(dt>1){win=[];return;}win.push(dt);const som=win.reduce((a,b)=>a+b);if(win.length<90&&(som<1||win.length<4))return;
  const moy=som/win.length,late=win.filter(x=>x>.0235).length/win.length,id=qk(),k=niv(),go=n=>cranA(n,()=>{lvl[id]=n;keepLvl();});win=[];
  if(document.hidden||posee||U.uT.value<2||lock[id]||plaf&&Math.abs(moy-plaf)<plaf*.06)return;
  if(cran&&cran.id!==id)cran=null;
  // on vise 60 images par seconde tant qu'un cran plus bas peut les donner ; sinon 30 bien régulières suffisent
  const soixante=moy*COUT[8]/COUT[k]<=.0168,rate=late>(k===3?.15:.07)&&(soixante||moy>.036);
  if(cran){if(cran.up){if(rate){monte[id]=k;const b=cran.k;cran=null;go(b);return;}cran=null;}
    else if(late<=cran.late*.75||moy<=cran.moy*.95)cran=null;
    // deux crans sans effet (téléphone bridé, par exemple) : on rend la netteté et on n'y touche plus
    else{const b=cran.k;if(++cran.n===1&&k<3)go(k+1);else if(cran.n>1){plaf=cran.moy;cran=null;lock[id]=true;go(b);}return;}}
  if(rate){bon=0;bad+=moy>.045||late>.25?2:1;if(bad>1&&k<8){bad=0;const but=soixante?.0168:.0333;let n=k+1;while(n<8&&(pareil(n,k)||moy*COUT[n]/COUT[k]>but))n++;if(moy<.036&&k<3)n=Math.min(n,3);monte[id]=k;cran={id,k,late,moy,n:0};go(n);}return;}
  bad=0;
  // cadence inégale entre 30 et 40 : mieux vaut 30 régulières
  if(k>3&&!demi&&moy>.0235){demi=true;return;}
  // de la marge depuis dix secondes : on essaie le cran du dessus, une seule fois, et jamais en changeant de matières
  if(k>0&&!demi&&late<.02&&!near.l&&!game){let n=k-1;while(n>0&&pareil(n,k))n--;if(n>3!==k>3||pareil(n,k)||monte[id]>=n){bon=0;return;}if(++bon>6){bon=0;cran={id,k,late,moy,up:true};go(n);}}else bon=0;}
// certains téléphones annoncent l'ancienne taille juste après une rotation : on revérifie un peu plus tard
let vuW='';const relay=()=>{const k=IW()+'x'+IH();if(k!==vuW){vuW=k;layout();}},later=()=>{relay();for(const d of[120,400,1000])setTimeout(relay,d);};
for(const e of['resize','orientationchange','pageshow'])addEventListener(e,later);visualViewport?.addEventListener('resize',later);document.addEventListener('visibilitychange',later);screen.orientation?.addEventListener?.('change',later);
fpsUi();if(S.mvt){if(window.claude||!window.DeviceMotionEvent)S.mvt=false;else if(DeviceMotionEvent.requestPermission)addEventListener('click',()=>phone.set(S.mvt,true),{once:true});else phone.listen();}
layout();setSize(S.view,lay.wide);legerMode(niv()>3);refit();pret=true;if(!S.plein){S.plein=1;fill();}
vie.reveil();applySkin(S.skin);if(S.pending){const k=Math.min(3,S.pending.k|0);layEgg(S.pending.sp,true,S.pending.e);S.pending.k=k;egg.o.material.map=ptex(icon('egg',egg.t*4+k));}
sync();hud();lampUi();closeSheet();for(let i=0;i<30;i++)swim(.05,i*.05,0);
// la police arrive parfois après la télé : le nom, l'étiquette et les trous autour sont alors redessinés
document.fonts?.load?.('600 40px Fredoka').then(()=>{enseignes.forEach(f=>f());T.grille.refais(skin.id,mats[S.skin]);}).catch(()=>{});
$('load').remove();
say(S.cpt&&(S.nv|0)<6&&!news6?'Nouveau : quatre jeux, un mode sans fin et des trophées. Et si un appareil photo apparaît, touche-le !':news6&&S.cpt?'Nouveau : tes poissons évoluent, s\'unissent et ont du caractère. Regarde le Carnet dans Poissons':S.aide&&!S.cpt?'Nouveau : touche le compteur de pièces de la télé, tout est dedans':news5&&!news?'Nouveau : attrape le cadre pour tourner, la vitre est aux poissons':news&&!gift?'Nouveau : ton bac peut grandir ! Passe à la boutique':gift?(noel?"Joyeux Noël ! Un bonnet, de la neige et un nouvel aquarium t'attendent":'Cadeau : un bonnet rouge et de la neige pour ton bac'):'Attrape le cadre pour tourner l\'aquarium',7);S.nv=6;S.cpt=1;music.set(S.music);sons.ambiance(S.amb!==false);save();setTimeout(()=>{new Image().src=`vignettes/${lay.wide&&D.pano?'couche':'debout'}.webp`;},5000);
uiCls();if(S.ui)resize();if(!manual&&!S.aide)setTimeout(()=>{if(!game&&!sheetOpen())aideOn(true);},2600);
// le bouton retour du téléphone remonte d'une page, ferme la fenêtre ou quitte le jeu, au lieu de sortir de l'aquarium
let pile=false;const couvert=()=>sheetOpen()||!!game||!$('fin').hidden||!$('tray').hidden||posee&&!poser.win;
function retour(){if(window.claude||PO)return;const c=couvert();if(c&&!pile){pile=true;history.pushState({aq:1},'');}else if(!c&&pile){pile=false;history.back();}}
addEventListener('popstate',()=>{if(!pile)return;pile=false;if(posee)poser.quitter();else if(!$('tray').hidden)trayOff();else if(!$('fin').hidden)finOff();else if(sheetOpen()){if(shot>=0){shot=-1;draw();}else if(MERE[sheetKind])versPage(MERE[sheetKind]);else closeSheet();}else if(game)$('quit').onclick();});
let last=0;
const image=n=>{const raw=Math.max(0,(n-last)/1000);if((demi||posee)&&raw<.029&&raw>0)return;const nb=clamp(Math.ceil(raw/.05),1,4),dt=Math.min(raw||.016,.2)/nb;last=n;if(hold){gap=Math.max(gap,raw*1000);return;}const a=performance.now();for(let k=0;k<nb&&!hold;k++)step(dt);const b=performance.now();for(let k=0;k<mul;k++)render();if(dbg.on)dbg.frame(raw,b-a,performance.now()-b);if(raw<1.2){pace(raw);meter(raw);}retour();};
// elle suit l'aquarium quand il part vivre dans sa petite fenêtre : l'horloge des deux pages n'a pas la même origine
function tourner(){if(manual)return;const w=poser.win||window;let un=true;const f=n=>{if((poser.win||window)!==w)return;w.requestAnimationFrame(f);if(un){un=false;last=n-16;}if(!ra.xr)image(n);};w.requestAnimationFrame(f);}
tourner();
addEventListener('pagehide',()=>{if(dbg.on)dbg.stop();save();});
if(PO)poser.plein(true);else poser.brancher();
// partie emportée d'un autre navigateur (voir chrome()) : on montre les deux, rien ne s'écrase tout seul
{const m=/^#partie=(.+)/.exec(location.hash);if(m&&!window.claude&&!PO){history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>{aideOff();if(!sheetOpen())openSheet('sauve');let t='';try{t=decodeURIComponent(m[1]);}catch{}lire(t);},900);}}
// en ligne : au démarrage, toutes les cinq minutes, et quand on quitte
if(S.nuage&&!PO&&!manual)setTimeout(()=>nuageOn(S.nuage===1?'':S.nuage),2500);
setInterval(()=>{if(nuage?.actif&&!document.hidden&&!game&&!vie.sc&&!fxs.state)nuage.synchro();},3e5);document.addEventListener('visibilitychange',()=>{if(document.hidden&&nuage?.actif){save();nuage.synchro();}});
if(manual||/^(localhost|127\.|art\.local)/.test(location.hostname)||S.essai)window.AQ={solRA:()=>sol(),get instants(){return instants;},get ra(){return ra;},INSTANTS,GAMES,niveaux,paliers,statuer,pieces,couronner,album:()=>album,reprendre,get conseils(){return conseils;},regler,fusion,emballer,deballer,get nuage(){return nuage;},nuageOn,lire,poser,get posee(){return posee;},versPage:k=>versPage(k),openSheet,closeSheet,get rayon(){return rayon;},set rayon(v){rayon=v;},MONDES,ORDRE,natifs,oeufsDe,etatMonde,eve,visiter,acheter,vitrine:(...a)=>vitrine(...a),ici,chez,vu,lancerBalle,get balle(){return balle;},sons,ray,surface,vie,viser,get vise(){return vise;},get coach(){return coach;},mission:l=>coach.lancer(l),missionFin:()=>coach.fin(true),SP:SPECIES,SIZES,DUOS,DOUBLES,rang:rangDe,B0:V,coins,pet,eveil(){idle=0;},cogne(){knock(new V(0,.3,D.z(1)),{face:{normal:new V(0,0,1)}});},get carnet(){return carnet;},get roulis(){return roll;},get monte(){return monte;},legerMode,LEG,niv,night,get leger(){return leger;},get demi(){return demi;},set force(v){force=v;},quality,aideOn,aideOff,setUi,hotspot,anc,press,tray,dbg,pace,lvl,fxs,phone,get shk(){return shk;},near,visit,leave,lay,layout,onGlass,sync,D,B,trick,giveTreat,setView,U,finOff,get mode(){return mode;},get lure(){return lure;},get vor(){return vor;},G,EX,toys,day:()=>day(),album:()=>album,ren,decor:()=>decor,say,step,render,channel,play,feed,tap,live,cam,tank,toPx,get T(){return T;},get S(){return S;},get game(){return game;},get egg(){return egg;},food,dirt,coins,stain,coin,setNeed,layEgg,tick(s,k=1/30){for(let i=0;i<s/k;i++)step(k);},pose(y,p,z=1){yaw=y;pitch=p;vy=vp=0;zoom=zoomT=z;lastYaw=y;wS=wP=restY=restP=0;}};
