// Les objets qui vivent dans le bac : canard, sous-marin, boule à facettes, neige. Et la musique de chaque chaîne.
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
  for(const k in T){T[k].on=false;T[k].g.visible=false;tank.add(T[k].g);}
  return{set(k,on){const o=T[k];if(o.on===on)return;o.on=on;o.g.visible=on;if(on)o.start?.();if(!on)o.off?.();},tick(dt,t,dY,ag){for(const k in T)if(T[k].on)T[k].tick(dt,t,dY,ag);},T};
}

// musique générative : une gamme, un tempo et un timbre par chaîne
const TUNES={nature:{s:[0,2,4,7,9],b:220,q:.52,w:'sine',r:.34,pad:[0,-5,-3,-7]},jouet:{s:[0,2,4,7,9],b:392,q:.27,w:'triangle',r:.62,pad:[0,5,7,5]},neon:{s:[0,3,5,7,10],b:220,q:.19,w:'sawtooth',r:.72,pad:[0,-4,3,-2],f:900},sakura:{s:[0,2,3,7,8],b:294,q:.44,w:'triangle',r:.42,pad:[0,-4,0,-5]},hd2d:{s:[0,2,3,5,7,10],b:294,q:.3,w:'square',r:.5,pad:[0,-4,-2,3],f:1400},briques:{s:[0,2,4,7,9,11],b:330,q:.24,w:'triangle',r:.6,pad:[0,5,-3,2]},espace:{s:[0,2,4,6,9],b:262,q:.36,w:'sine',r:.5,pad:[0,2,-3,-5],bell:1},atlantide:{s:[0,2,4,5,7,9],b:294,q:.4,w:'triangle',r:.46,pad:[0,5,-3,2]},noel:{s:[0,2,4,5,7,9,11],b:523,q:.3,w:'sine',r:.55,pad:[0,5,-3,7],bell:1},abysses:{s:[0,2,3,7,8],b:147,q:.8,w:'sine',r:.4,pad:[0,-4,-7,-5]}};
export function makeMusic(ac,skin){
  let bus=null,id=0,at=0,n=0,last=2;
  const voice=(A,f,t,d,v,w,cut)=>{const o=A.createOscillator(),g=A.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.02,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);if(cut){const q=A.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;o.connect(q).connect(g);}else o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.05);};
  const beat=()=>{const A=ac();if(!A||document.hidden)return;if(!bus){bus=A.createGain();bus.gain.value=.5;const d=A.createDelay(1),f=A.createGain();d.delayTime.value=.37;f.gain.value=.36;bus.connect(A.sortie||A.destination);bus.connect(d);d.connect(f).connect(d);f.connect(A.sortie||A.destination);}
    if(at<A.currentTime)at=A.currentTime+.05;while(at<A.currentTime+.3){const T=TUNES[skin()],bar=Math.floor(n/16)%4,root=T.b*2**(T.pad[bar]/12);
      if(n%16===0)for(const i of[0,7,12])voice(A,root/2*2**(i/12),at,T.q*17,.028,'triangle',700);
      if(Math.random()<T.r*(n%4===0?1.3:n%2?.6:1)){last=Math.max(0,Math.min(T.s.length*2-1,last+Math.round((Math.random()-.5)*4)));const f=T.b*2**(T.s[last%T.s.length]/12+Math.floor(last/T.s.length));voice(A,f,at,T.bell?1.3:.5,.05,T.w,T.f);if(T.bell)voice(A,f*2.76,at,.5,.014,'sine');}
      at+=T.q;n++;}};
  return{set(on){clearInterval(id);id=0;if(on)id=setInterval(beat,110);else if(bus){bus.disconnect();bus=null;}}};
}
