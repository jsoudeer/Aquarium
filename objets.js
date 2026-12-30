// Les objets qui vivent dans le bac : canard, sous-marin, boule à facettes, neige. La musique est dans sons.js.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {put,join} from './decor.js';
import {D,LEVEL,YB,extX} from './tele.js';
export const TOYS=[
  {id:'neige',n:'Neige',c:60,d:'Secoue le bac, elle tourbillonne'},
  {id:'canard',n:'Canard',c:80,d:'Il flotte et suit la pente de l\'eau'},
  {id:'sousmarin',n:'Sous-marin',c:120,d:'Il patrouille, phare allumé'},
  {id:'disco',n:'Boule à facettes',c:150,d:'Des éclats de couleur partout'},
];
// la petite image d'un jeu, coulée dans l'or : la même sert à la boutique et à la statuette
const OR=[[74,38,6],[150,86,14],[226,146,28],[255,196,52],[255,226,120],[255,250,214]],versOr=l=>{const t=Math.min(4.999,Math.max(0,l*5)),i=t|0,f=t-i;return OR[i].map((a,k)=>a+(OR[i+1][k]-a)*f);};
const coules=new WeakMap();
export function dorer2(c){let d=coules.get(c);if(d)return d;d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.drawImage(c,0,0);const I=x.getImageData(0,0,c.width,c.height),a=I.data;for(let i=0;i<a.length;i+=4){if(a[i+3]<128)continue;const l=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255,[r,g,b]=versOr(.34+.64*l);a[i]=r;a[i+1]=g;a[i+2]=b;}x.putImageData(I,0,0);coules.set(c,d);return d;}
export function makeToys(G){
  const {tank,U,wet,clamp,lerp,rand,radial}=G,TAU=Math.PI*2;
  const gloss=(c,o={})=>wet(new THREE.MeshPhysicalMaterial({color:c,roughness:.22,clearcoat:1,clearcoatRoughness:.08,...o}));
  const M=(p,g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
  const wave=(x,z)=>{const p=U.uPlane.value,t=U.uT.value,vo=U.uVor.value,ri=U.uRip.value;return p.x+p.y*x+p.z*z+p.w*(Math.sin(x*4.3+t*2.3)*.5+Math.sin(z*5.1-t*2.9+x*2)*.35+Math.sin((x+z)*9-t*4.1)*.15)-vo.z*Math.exp(-((x-vo.x)**2+(z-vo.y)**2)*4.5)+ri.w*Math.exp(-ri.z*1.4)*Math.sin((Math.hypot(x-ri.x,z-ri.y)-ri.z*1.15)*17)*Math.exp(-((Math.hypot(x-ri.x,z-ri.y)-ri.z*1.15)**2)*16);};
  G.wave=wave;
  const T={};
  T.canard=(()=>{const g=new THREE.Group(),S=(r,x,y,z,s)=>put(new THREE.SphereGeometry(r,26,18),x,y,z,0,0,0,s);
    M(g,join([S(.13,0,.05,0,[1.25,.78,.95]),S(.085,.1,.17,0,1),put(new THREE.ConeGeometry(.055,.13,16),-.165,.1,0,0,0,.95),S(.07,-.02,.075,.105,[1.15,.6,.35]),S(.07,-.02,.075,-.105,[1.15,.6,.35])]),gloss(0xffd21f));
    M(g,join([S(.04,.195,.16,0,[1.1,.38,1]),S(.032,.19,.148,0,[1,.3,.9])]),gloss(0xff7a1a));M(g,join([S(.014,.155,.2,.05,1),S(.014,.155,.2,-.05,1)]),gloss(0x15121f));
    let x=.6,z=.3,vx=0,vz=0,a=.4,w=0;return{g,push(a,b,k){const d=Math.hypot(x-a,z-b)||.01;if(d<1.1){vx+=(x-a)/d*k*(1.1-d);vz+=(z-b)/d*k*(1.1-d);w+=k*2;}},tick(dt,t,dY,ag){const p=U.uPlane.value,V=U.uVor.value;if(V.z>.02){const s=Math.sign(V.w)*V.z*5;vx+=(-(z-V.y)*s-(x-V.x)*2)*dt;vz+=((x-V.x)*s-(z-V.y)*2)*dt;w+=s*dt*2;}vx+=(-p.y*2.6+Math.sin(t*.37)*.03)*dt;vz+=(-p.z*2.6+Math.cos(t*.29)*.03)*dt;vx*=Math.exp(-dt*.7);vz*=Math.exp(-dt*.7);x+=vx*dt;z+=vz*dt;const X=extX(clamp(z,D.z(-.8),D.z(.7)),LEVEL)-.24;if(Math.abs(x)>X){x=Math.sign(x)*X;w+=vx*1.2;vx*=-.5;}if(z>D.z(.72)||z<D.z(-.76)){z=clamp(z,D.z(-.76),D.z(.72));w-=vz*1.2;vz*=-.5;}w+=(Math.sin(t*.23)*.25-w)*dt;a+=w*dt-dY*.6;
      const e=.1;g.position.set(x,wave(x,z)-.012,z);g.rotation.set((wave(x,z-e)-wave(x,z+e))/(2*e)*-1,0,(wave(x+e,z)-wave(x-e,z))/(2*e),'XYZ');g.rotateY(a);g.rotateZ(Math.sin(t*2.2)*.05*(1+ag*3));}};})();
  T.sousmarin=(()=>{const g=new THREE.Group(),red=gloss(0xe8412f),cream=gloss(0xfff1dc),brass=wet(new THREE.MeshStandardMaterial({color:0xe0b055,metalness:1,roughness:.25}));g.scale.setScalar(.78);
    M(g,join([put(new THREE.CapsuleGeometry(.105,.2,10,26),0,0,0,0,0,Math.PI/2),put(new THREE.CylinderGeometry(.055,.068,.1,20),.02,.125,0)]),red);
    M(g,join([put(new THREE.TorusGeometry(.107,.014,8,30),-.09,0,0,0,Math.PI/2),put(new THREE.TorusGeometry(.107,.014,8,30),.09,0,0,0,Math.PI/2),put(new RoundedBoxGeometry(.09,.19,.018,2,.008),-.2,0,0),put(new RoundedBoxGeometry(.09,.018,.19,2,.008),-.2,0,0),put(new THREE.CylinderGeometry(.06,.06,.016,20),.02,.18,0)]),cream);
    M(g,join([-.045,.045].flatMap(x=>[.101,-.101].map(z=>put(new THREE.TorusGeometry(.03,.009,8,22),x,.015,z))).concat([put(new THREE.CylinderGeometry(.009,.009,.11,8),.04,.23,0),put(new THREE.CylinderGeometry(.011,.011,.05,8),.056,.285,0,0,0,Math.PI/2)])),brass);
    const w=new THREE.MeshBasicMaterial({color:0xfff0b0});M(g,join([-.045,.045].flatMap(x=>[.099,-.099].map(z=>put(new THREE.CircleGeometry(.028,18),x,.015,z,0,z<0?Math.PI:0))).concat(put(new THREE.SphereGeometry(.03,14,10),.195,-.02,0))),wet(w));
    const pr=new THREE.Group();pr.position.x=-.262;g.add(pr);M(pr,join([0,1,2].map(i=>put(new RoundedBoxGeometry(.012,.1,.032,2,.005),0,Math.cos(i*TAU/3)*.05,Math.sin(i*TAU/3)*.05,i*TAU/3,.5,0))),brass);
    const cone=new THREE.Mesh(put(new THREE.ConeGeometry(.2,.75,24,1,true),.6,-.03,0,0,0,Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:.2}},vertexShader:'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;uniform float k;void main(){gl_FragColor=vec4(1.,.92,.62,clamp(v*v*k,0.,1.));}'}));cone.renderOrder=2;g.add(cone);
    let a=2,y=.6;return{g,tick(dt,t){a+=dt*.17;const p=G.trail(a,.9),q=G.trail(a+.04,.9);y=lerp(y,clamp(p.y+.16+.12*Math.sin(t*.4),p.y,LEVEL-.42),1-Math.exp(-dt*.9));g.position.set(p.x,y+Math.sin(t*1.4)*.012,p.z);g.rotation.set(Math.sin(t*1.1)*.05,Math.atan2(-(q.z-p.z),q.x-p.x),Math.sin(t*.9)*.05,'YXZ');pr.rotation.x=t*9;cone.material.uniforms.k.value=.2+U.uNight.value*.5;}};})();
  T.disco=(()=>{const g=new THREE.Group();const s=M(g,new THREE.IcosahedronGeometry(.16,3),new THREE.MeshPhysicalMaterial({color:0xf4f7ff,metalness:1,roughness:.05,flatShading:true,iridescence:.7,iridescenceIOR:1.8,emissive:0x2a3350}));M(g,join([put(new THREE.CylinderGeometry(.005,.005,.58,6),0,.44,0),put(new THREE.CylinderGeometry(.03,.036,.04,16),0,.16,0)]),wet(new THREE.MeshStandardMaterial({color:0xc8ccd8,metalness:1,roughness:.3})));
    return{g,tick(dt,t){g.position.set(-.55*D.kx,LEVEL-.3,.05);s.rotation.y=t*.5;U.uDisco.value.set(g.position.x,g.position.y,g.position.z,.75+U.uNight.value*.9);},off(){U.uDisco.value.w=0;}};})();
  const flakes=(N,tex,size,fall,col)=>{const P=new Float32Array(N*3),W=new Float32Array(N*3),R=new Float32Array(N),ge=new THREE.BufferGeometry();const drop=(i,top)=>{const z=D.z(rand(-.9,.95));P[i*3]=rand(-1,1)*(extX(z,0)-.08);P[i*3+1]=top?LEVEL-.04:rand(-.7,LEVEL-.05);P[i*3+2]=z;R[i]=0;};for(let i=0;i<N;i++)drop(i);ge.setAttribute('position',new THREE.BufferAttribute(P,3));
    const m=new THREE.PointsMaterial({size,map:tex,transparent:true,opacity:.95,depthWrite:false,blending:col?THREE.AdditiveBlending:THREE.NormalBlending}),g=new THREE.Points(ge,m);g.frustumCulled=false;g.renderOrder=3;
    return{g,off(){},start(){for(let i=0;i<N;i++)drop(i);},tick(dt,t,dY,ag){const d=G.decor(),up=ag>.16?ag:0,c=Math.cos(dY*.6),s=Math.sin(dY*.6);m.color.setScalar(col?1.1+.3*Math.sin(t*2):1-U.uNight.value*.55);for(let i=0;i<N;i++){const k=i*3;if(R[i]>0){R[i]-=dt;if(up&&Math.random()<up*dt*9){R[i]=0;W[k+1]=rand(.3,1)*up*1.5;W[k]=rand(-.6,.6)*up;W[k+2]=rand(-.6,.6)*up;}else{if(R[i]<=0)drop(i,true);continue;}}
      const f=Math.exp(-dt*1.6);W[k]=W[k]*f+Math.sin(t*.8+i*1.7)*dt*.05+(up?rand(-1,1)*up*dt*2.4:0);W[k+2]=W[k+2]*f+Math.cos(t*.7+i*2.3)*dt*.05+(up?rand(-1,1)*up*dt*2.4:0);W[k+1]=W[k+1]*f-(fall+(i%5)*fall*.12)*(1-f)+(up?rand(-.3,1)*up*dt*1.6:0);
      const x=P[k],z=P[k+2];P[k]=x*c-z*s+W[k]*dt;P[k+2]=z*c+x*s+W[k+2]*dt;P[k+1]=Math.min(LEVEL-.03,P[k+1]+W[k+1]*dt);const zz=P[k+2]=clamp(P[k+2],D.z(-.94),D.z(.98)),X=extX(Math.min(zz,D.z(.88)),0)-.05;P[k]=clamp(P[k],-X,X);const fl=d.floor(P[k],zz)+.02;if(P[k+1]<fl){P[k+1]=fl;R[i]=rand(3,9);W[k]=W[k+1]=W[k+2]=0;}}ge.attributes.position.needsUpdate=true;}};};
  const ptx=(w,f)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
  T.neige=flakes(190,radial,.05,.1);
  T.petales=flakes(90,ptx(32,g=>{g.translate(16,16);g.rotate(.7);g.fillStyle='#ffc4d9';g.beginPath();g.moveTo(0,13);g.bezierCurveTo(-13,4,-9,-12,-2,-12);g.lineTo(0,-8);g.lineTo(2,-12);g.bezierCurveTo(9,-12,13,4,0,13);g.fill();g.strokeStyle='#ff8fb5';g.lineWidth=1.5;g.beginPath();g.moveTo(0,10);g.lineTo(0,-5);g.stroke();}),.085,.07);
  T.lucioles=flakes(110,ptx(8,g=>{g.fillStyle='rgba(255,190,90,.35)';g.fillRect(1,1,6,6);g.fillStyle='#ffe9a8';g.fillRect(2,2,4,4);g.fillStyle='#fff';g.fillRect(3,3,2,2);}),.05,.014,1);
  T.etoiles=flakes(120,ptx(32,g=>{const r=g.createRadialGradient(16,16,0,16,16,15);r.addColorStop(0,'#fff');r.addColorStop(.2,'#cfe0ff');r.addColorStop(1,'rgba(120,150,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);g.fillStyle='rgba(255,255,255,.9)';g.fillRect(15,2,2,28);g.fillRect(2,15,28,2);}),.06,.012,1);
  /* ---- la statuette d'un trophée d'or : l'image du jeu en cubes dorés, sur un socle posé dans le sable ---- */
  const orM=wet(new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,metalness:.12,roughness:.3,clearcoat:1,clearcoatRoughness:.15,emissive:0xb87a10,emissiveIntensity:.42})),
    socleM=wet(new THREE.MeshPhysicalMaterial({color:0x7a3b2a,roughness:.35,clearcoat:.8})),plaqueM=wet(new THREE.MeshStandardMaterial({color:0xffd76a,metalness:.8,roughness:.3}));let st=null;
  function cubes(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,P=[],N=[],C=[],I=[],s=.62/w,e=s*1.7,plein=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>128,col=new THREE.Color();let y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(plein(x,y))y1=y;
    const face=(n,q)=>{const b=P.length/3;for(const v of q){P.push(...v);N.push(...n);C.push(col.r,col.g,col.b);}I.push(b,b+1,b+2,b,b+2,b+3);};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!plein(x,y))continue;const i=(y*w+x)*4;col.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,THREE.SRGBColorSpace);const a=(x-w/2)*s,b=a+s,q=(y1+1-y)*s,p=q-s;
      face([0,0,1],[[a,p,e],[b,p,e],[b,q,e],[a,q,e]]);face([0,0,-1],[[b,p,-e],[a,p,-e],[a,q,-e],[b,q,-e]]);if(!plein(x-1,y))face([-1,0,0],[[a,p,-e],[a,p,e],[a,q,e],[a,q,-e]]);if(!plein(x+1,y))face([1,0,0],[[b,p,e],[b,p,-e],[b,q,-e],[b,q,e]]);if(!plein(x,y-1))face([0,1,0],[[a,q,e],[b,q,e],[b,q,-e],[a,q,-e]]);if(!plein(x,y+1))face([0,-1,0],[[a,p,-e],[b,p,-e],[b,p,e],[a,p,e]]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g;}
  // une place dégagée, devant, d'un côté ou de l'autre
  function lieu(){const d=G.decor();let b=null,m=-9;for(let i=0;i<60;i++){const x=D.x((i%2?1:-1)*(.25+.95*(i*.618%1))),z=D.z(.2+.62*(i*.382%1)),e=Math.min(.5,...d.solids.map(s=>Math.hypot(s.x-x,s.z-z)-s.r)),v=e*4+z*.35-Math.abs(Math.abs(x)-D.x(.72))*.3;if(e>.12&&v>m){m=v;b=[x,z];}}return b||[D.x(.8),D.z(.75)];}
  const statue=(k,neuf)=>{if(st){tank.remove(st.g);st.o.geometry.dispose();st=null;}const c=k&&G.imageJeu(k);if(!c)return;const g=new THREE.Group(),o=M(g,cubes(dorer2(c)),orM),[x,z]=lieu();o.position.y=.13;
    M(g,join([put(new RoundedBoxGeometry(.46,.07,.26,3,.02),0,.035,0),put(new RoundedBoxGeometry(.37,.07,.2,3,.02),0,.1,0)]),socleM);M(g,put(new RoundedBoxGeometry(.18,.034,.012,2,.005),0,.036,.131),plaqueM);
    g.position.set(x,G.decor().floor(x,z)-.01,z);g.rotation.y=-x*.22;tank.add(g);st={g,o,t:neuf?0:9,k};if(neuf)G.pop('etincelle',g.position.clone().setY(g.position.y+.5),7,.16);};
  for(const k in T){T[k].on=false;T[k].g.visible=false;tank.add(T[k].g);}
  return{statue,get orne(){return st;},set(k,on){const o=T[k];if(o.on===on)return;o.on=on;o.g.visible=on;if(on)o.start?.();if(!on)o.off?.();},tick(dt,t,dY,ag){for(const k in T)if(T[k].on)T[k].tick(dt,t,dY,ag);if(st&&st.t<2){st.t+=dt;const k=Math.min(1,st.t*1.6);st.g.scale.setScalar(k*(1+.35*Math.sin(k*Math.PI)));st.o.rotation.y=(1-Math.min(1,st.t/1.6))**2*6.283;}},T};
}
