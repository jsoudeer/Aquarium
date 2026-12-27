// Effets hors du bac : gouttes qui débordent, coulures, flaque, et l'œuf dans son sachet.
import * as THREE from 'three';
import {lerp,clamp,smooth,surf,canvasTex} from './decor.js';
import {D,faceZ,glassZ,CY,HY} from './tele.js';
const V=THREE.Vector3,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a);

export function makeFx({tank,scene,U,snd,tone,hiss,buzz,burstAt}){
  // ---- eau en l'air (repère de la pièce) et coulures (repère de la télé)
  const waterM=k=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:U.uWaterTop,k:{value:k}},
    vertexShader:'varying vec3 n,e;void main(){vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader:`varying vec3 n,e;uniform vec3 c;uniform float k;void main(){vec3 N=normalize(n);float f=1.-clamp(abs(dot(N,e)),0.,1.),h=smoothstep(.9,.97,dot(N,normalize(vec3(-.4,.7,.6))));vec3 o=mix(mix(c,vec3(1.),.35),vec3(1.),pow(f,2.)*.7+h);gl_FragColor=vec4(o,clamp(k+pow(f,2.)*.5+h,0.,1.));
    #include <colorspace_fragment>
    }`});
  const N=190,M=26,drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),waterM(.45),N),runs=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,10),waterM(.3),M),d=new THREE.Object3D(),zero=new THREE.Matrix4().makeScale(0,0,0);
  for(const o of[drops,runs]){o.frustumCulled=false;o.renderOrder=13;o.visible=false;for(let i=0;i<o.count;i++)o.setMatrixAt(i,zero);}scene.add(drops);tank.add(runs);
  const A=[...Array(N)].map(()=>({on:false,p:new V(),v:new V(),r:.03,w:0,bec:0})),L=[...Array(M)].map(()=>({on:false,x:0,y:0,v:0,t:0,r:.03,ph:rnd(0,9)}));
  let lost=0,wet=0,nA=0,nL=0;const q=new V(),up=new V();
  const drop=(p,vx,vy,vz,r,w=0,bec=0)=>{for(let i=0;i<N;i++){const a=A[nA=(nA+1)%N];if(a.on)continue;a.on=true;a.p.copy(p);a.v.set(vx,vy,vz);a.r=r;a.w=w;a.bec=bec;return a;}};
  const run=(x,y)=>{const a=L[nL=(nL+1)%M];Object.assign(a,{on:true,x,y,v:rnd(.25,.8),t:0,r:rnd(.022,.045)});};
  const puddle=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:canvasTex(256,128,g=>{g.filter='blur(5px)';g.fillStyle='#fff';for(const[x,y,a,b]of[[128,64,88,34],[72,56,44,22],[186,74,46,22],[150,44,50,18],[96,86,52,17],[222,58,12,6],[30,78,13,7]]){g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill();}g.filter='none';g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,.9)';}),transparent:true,opacity:0,depthWrite:false}));puddle.renderOrder=1;puddle.visible=false;scene.add(puddle);
  // k de 0 à 1 : force du débordement ; dir : côté vers lequel l'eau part
  function spill(k,dir=0){const h=D.hole,p=new V();lost=Math.min(.2,lost+.03+.05*k);wet=Math.min(1,wet+.3+.35*k);
    for(let i=0,n=Math.round(26+72*k);i<n;i++){const a=rnd(0,TAU),r=h.r*Math.sqrt(Math.random())*.8;p.set(h.x+Math.cos(a)*r,h.y,h.z+Math.sin(a)*r);tank.localToWorld(p);drop(p,rnd(-.8,.8)+dir*rnd(.2,1.5),rnd(1.5,2.6+2.1*k),rnd(-.4,1.1),rnd(.022,.066)*(1+.35*k),i*.004);}
    for(let i=0,n=Math.round(12+20*k);i<n;i++){p.set(h.x+rnd(-.05,.05),h.y-.02,h.z+h.r);drop(p,0,0,rnd(.9,1.6),rnd(.03,.055),.08+i*.04,1);}
    hiss(.55,620,.16+.16*k);for(let i=0;i<4;i++)tone(rnd(420,700),rnd(120,220),.12,'sine',.07,.25+i*.09);buzz([25,30,45]);}
  // ---- l'œuf dans son sachet
  const smoothR=y=>{const b=y>-.545&&y<.36?.44*Math.pow(Math.max(0,1-Math.pow(Math.abs((y+.1)/(y<-.1?.445:.46)),2.5)),.44):0,n=y<.36?0:y<.47?lerp(.075,.055,(y-.36)/.11):y<.55?.055+.045*Math.sin((y-.47)/.08*Math.PI):lerp(.055,.2,(y-.55)/.2);return Math.max(b,n,y>.2&&y<.4?lerp(.2,.075,(y-.2)/.2):0);};
  const skinBag=(y0,y1,s)=>surf(56,40,(u,v,o)=>{const y=lerp(y0,y1,v),a=u*TAU,r=smoothR(y)*s,c=Math.cos(a),fold=1+smooth(.02,.4,y)*(.09*Math.cos(a*7)+.05*Math.cos(a*11+1)),k=Math.exp(-Math.pow((y+.45)/.1,2))*.13*Math.pow(Math.abs(c),3);o.set(c*(r*fold+k*s),y,Math.sin(a)*r*fold*.86);},true);
  const jig={sq:{value:0},t:U.uT},vert=`varying vec3 n,e,p;uniform float sq,t;void main(){vec3 q=position;float b=smoothstep(.45,-.2,q.y);q.xz*=1.+sq*b*.32;q.y=mix(q.y,q.y*(1.-sq*.2),b);q.x+=sin(q.y*7.+t*5.)*.012*b+sq*.04*sin(q.y*16.+t*20.);p=q;vec4 m=modelViewMatrix*vec4(q,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
  const foil=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:jig,vertexShader:vert,fragmentShader:`varying vec3 n,e,p;void main(){vec3 N=normalize(n);if(dot(N,e)<0.)N=-N;float f=1.-clamp(dot(N,e),0.,1.);float s=smoothstep(.86,.97,dot(N,normalize(vec3(-.62,.42,.66))))*.95+smoothstep(.93,.985,dot(N,normalize(vec3(.72,.1,.68))))*.55;float w=.5+.5*sin(p.x*26.+sin(p.y*19.)*3.);s+=smoothstep(.05,.4,p.y)*smoothstep(.75,1.,w)*.3;gl_FragColor=vec4(mix(vec3(.86,.96,1.),vec3(1.),s),clamp(.07+pow(f,2.2)*.62+s*.75,0.,.95));
    #include <colorspace_fragment>
    }`});
  const juice=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...jig,a:U.uWater,b:U.uWaterTop},vertexShader:vert,fragmentShader:`varying vec3 n,e,p;uniform vec3 a,b;void main(){float f=1.-clamp(abs(dot(normalize(n),e)),0.,1.);gl_FragColor=vec4(mix(mix(a,b,.75),b*1.25,smoothstep(-.5,.1,p.y)),.2+.25*f+smoothstep(.085,.105,p.y)*.4);
    #include <colorspace_fragment>
    }`});
  const raysT=canvasTex(256,256,g=>{g.translate(128,128);for(let i=0;i<14;i++){g.rotate(TAU/14);const r=g.createRadialGradient(0,0,8,0,0,126);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.5,'rgba(255,255,255,.34)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.beginPath();g.moveTo(0,0);g.lineTo(126,-13-(i%2)*9);g.lineTo(126,13+(i%2)*9);g.fill();}});
  const glowT=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);});
  const add=(t,o=0,z=true)=>new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:o,depthWrite:false,depthTest:z,blending:THREE.AdditiveBlending,toneMapped:false});
  const root=new THREE.Group(),hang=new THREE.Group(),bag=new THREE.Group(),rays=new THREE.Mesh(new THREE.PlaneGeometry(1,1),add(raysT)),glow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),add(glowT)),flash=new THREE.Mesh(new THREE.PlaneGeometry(1,1),add(glowT,0,false));
  const film=new THREE.Mesh(skinBag(-.545,.75,1),foil),liq=new THREE.Mesh(skinBag(-.53,.1,.955),juice),topG=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2),men=new THREE.Mesh(topG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.34,depthWrite:false,toneMapped:false}));men.scale.set(smoothR(.1)*.95,1,smoothR(.1)*.82);men.position.y=.1;
  const cord=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,6,8).translate(0,3,0),new THREE.MeshBasicMaterial({color:0xffe9b8,toneMapped:false})),bow=new THREE.Mesh(new THREE.TorusGeometry(.066,.022,10,28).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xe8433f,toneMapped:false}));cord.position.y=.5;bow.position.y=.47;
  bag.add(liq,men,film,cord,bow);hang.add(bag);root.add(rays,glow,hang,flash);scene.add(root);root.visible=false;rays.renderOrder=14;glow.renderOrder=14;bow.renderOrder=cord.renderOrder=16;liq.renderOrder=18;men.renderOrder=18;film.renderOrder=19;flash.renderOrder=24;
  // lambeaux de plastique
  const shM=new THREE.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}),sh=new THREE.InstancedMesh(new THREE.CircleGeometry(1,3),shM,18),SH=[...Array(18)].map(()=>({p:new V(),v:new V(),r:new V(),w:new V(),s:.1}));sh.frustumCulled=false;sh.visible=false;sh.renderOrder=20;scene.add(sh);let shT=9;
  const TON=[0xffdf9a,0x8fd2ff,0xe3a4ff,0x8ff2d2,0xffb0d8,0xffe58a,0xffffff],S=1.42;let st=null;
  const mid=()=>D.topY+.98; // hauteur du centre du sachet
  const f={get lost(){return lost;},get state(){return st;},get up(){return st?1:0;},spill,drop,run,
    size:S,mid,pos:o=>o.copy(root.position).add(q.set(Math.sin(hang.rotation.z)*2.4,-(1-Math.cos(hang.rotation.z))*2.4+hang.userData.dy,0)),
    // egg : l'image de l'œuf ; rar : rareté ; quick : déjà là au chargement
    show(egg,rar,quick){st={k:'sac',egg,rar,t:0};root.visible=true;hang.visible=bag.visible=true;hang.userData.dy=quick?0:3.4;hang.userData.v=0;hang.rotation.z=quick?.05:.32;st.w=0;st.sv=0;jig.sq.value=0;const c=TON[rar];rays.material.color.set(c);glow.material.color.set(c);flash.material.color.set(0xffffff);egg.scale.setScalar(.56);egg.center.set(.5,.5);egg.material.depthTest=true;egg.renderOrder=17;egg.position.set(0,-.17,0);hang.add(egg);if(!quick){tone(900,240,.5,'sine',.07);hiss(.3,1800,.06);}},
    poke(k){st.sv+=5.5+k;st.w+=(Math.random()<.5?-1:1)*(1.1+k*.35);f.pos(up);hiss(.12,3200,.12);for(let i=0;i<k*3;i++)drop(up,rnd(-.7,.7),rnd(-.2,.9),rnd(.2,.8),rnd(.012,.024));},
    burst(fish){f.pos(up);st={...st,k:'oeuf',t:0,fish,from:up.clone(),mid:up.clone()};bag.visible=false;st.egg.scale.setScalar(.62);
      for(const a of SH){a.p.copy(up).add(q.set(rnd(-.5,.5),rnd(-.6,.6),rnd(0,.4)));a.v.set(rnd(-2.4,2.4),rnd(-.6,2.6),rnd(-.4,1.6));a.r.set(rnd(0,6),rnd(0,6),rnd(0,6));a.w.set(rnd(-9,9),rnd(-9,9),rnd(-9,9));a.s=rnd(.07,.2);}sh.visible=true;shT=0;
      for(let i=0;i<62;i++){const a=rnd(0,TAU),r=rnd(.1,.55);q.set(up.x+Math.cos(a)*r,up.y+Math.sin(a)*r-.1,up.z+rnd(-.2,.3));drop(q,Math.cos(a)*rnd(.4,2.4),Math.sin(a)*rnd(.3,2)+.5,rnd(-.4,1.4),rnd(.02,.055));}
      wet=Math.min(1,wet+.45);tone(2200,180,.07,'square',.12);hiss(.28,1500,.34);hiss(.6,500,.2);buzz([40,20,70]);st.fl=.8;},
    skip(){if(st?.k==='oeuf')st.t=Math.max(st.t,.6);else if(st?.k==='poisson'&&st.t>.5)st.t=Math.max(st.t,2.3);},
    end(){if(!st)return;hang.remove(st.egg);if(st.fish)scene.remove(st.fish.m);st=null;root.visible=false;},
    hide(v){root.visible=!v&&!!st;if(st?.fish)st.fish.m.visible=!v;},
    tick(dt,t,cam,onOut,onDive){
      lost=Math.max(0,lost-dt*.011);
      // gouttes
      let any=false;const lip=D.topY;for(let i=0;i<N;i++){const a=A[i];if(!a.on)continue;any=true;if((a.w-=dt)>0){drops.setMatrixAt(i,zero);continue;}
        if(a.bec){a.bec+=dt*a.v.z;const e=a.bec-1,h=D.hole;q.set(h.x+Math.sin(a.r*900)*.045,lerp(h.y-.02,D.bec.y,Math.min(1,e/D.bec.l))+.02,h.z+h.r+e);if(e>D.bec.l){a.bec=0;tank.localToWorld(q);a.p.copy(q);a.v.set(0,-.15,rnd(.15,.5));if(Math.random()<.4)run(rnd(-.12,.12),CY+(lip-CY)*.93);}else{tank.localToWorld(q);a.p.copy(q);}}
        else{a.v.y-=dt*7.2;a.p.addScaledVector(a.v,dt);q.copy(a.p);tank.worldToLocal(q);
          if(q.y<lip-.02&&q.y>lip-.4&&Math.abs(q.x)<D.half&&q.z>D.lo[2]&&q.z<D.front){if(Math.random()<.32&&q.z>0)run(clamp(q.x,-D.half+.3,D.half-.3),CY+(lip-CY)*.95);if(a.r>.03&&a.v.y<-1.5){a.v.set(a.v.x*.5+rnd(-.5,.5),rnd(.4,1),a.v.z*.5+rnd(-.2,.6));a.r*=.55;a.p.y+=.05;}else a.on=false;}
          if(a.p.y<D.bot-.6)a.on=false;}
        if(!a.on){drops.setMatrixAt(i,zero);continue;}const s=a.v.length(),k=a.bec?1.1:clamp(1+s*.13,1,1.9);d.position.copy(a.p);if(!a.bec&&s>.3)d.quaternion.setFromUnitVectors(up.set(0,1,0),q.copy(a.v).divideScalar(s));else d.quaternion.identity();d.scale.set(a.r/Math.sqrt(k),a.r*k,a.r/Math.sqrt(k));d.updateMatrix();drops.setMatrixAt(i,d.matrix);}
      drops.visible=any;if(any)drops.instanceMatrix.needsUpdate=true;
      // coulures sur la façade et la vitre
      any=false;for(let i=0;i<M;i++){const a=L[i];if(!a.on)continue;any=true;a.t+=dt;const v=a.v*(.35+.65*smooth(-.2,.7,Math.sin(a.t*2.3+a.ph)));a.y-=v*dt;a.x+=Math.sin(a.y*9+a.ph)*dt*.05;if(a.y<D.bot+.35||a.t>7){a.on=false;runs.setMatrixAt(i,zero);continue;}
        const g=glassZ(a.x,a.y),z=Math.max(g>0?Math.min(g,faceZ(a.x,a.y)):0,0),inG=Math.abs(a.x)<D.half-.55&&Math.abs(a.y-HY)<HY+.7,zz=inG?Math.max(z,g):faceZ(a.x,a.y),k=smooth(0,.25,a.t)*(1-smooth(5,7,a.t));d.quaternion.identity();d.position.set(a.x,a.y,zz+.012);d.scale.set(a.r*k,a.r*(1.2+v*3.2)*k,a.r*.45*k);d.updateMatrix();runs.setMatrixAt(i,d.matrix);}
      runs.visible=any;if(any)runs.instanceMatrix.needsUpdate=true;
      wet=Math.max(0,wet-dt*.035);puddle.visible=wet>.01;if(puddle.visible){const k=smooth(0,.7,wet);puddle.position.set(.1,D.bot-.64,D.front+.35);puddle.scale.set(2.2+2.2*k,1,1+.9*k);puddle.material.opacity+=(k*.42-puddle.material.opacity)*Math.min(1,dt*2);puddle.material.color.copy(U.uWaterTop.value).lerp(q0,.35);}
      if(sh.visible){shT+=dt;for(let i=0;i<SH.length;i++){const a=SH[i];a.v.y-=dt*3.2;a.v.multiplyScalar(Math.exp(-dt*1.1));a.p.addScaledVector(a.v,dt);a.r.addScaledVector(a.w,dt);d.position.copy(a.p);d.rotation.set(a.r.x,a.r.y,a.r.z);d.scale.set(a.s,a.s*1.4,a.s);d.updateMatrix();sh.setMatrixAt(i,d.matrix);}sh.instanceMatrix.needsUpdate=true;shM.opacity=.62*(1-smooth(.8,1.8,shT));if(shT>1.8)sh.visible=false;}
      if(!st)return;st.t+=dt;root.position.set(0,mid(),1.05);root.scale.setScalar(1);hang.scale.setScalar(S);
      const spin=(k,op)=>{rays.rotation.z=t*.35;rays.scale.setScalar(k);rays.material.opacity+=(op*.8-rays.material.opacity)*Math.min(1,dt*5);glow.scale.setScalar(k*.62);glow.material.opacity=rays.material.opacity*.75;};
      st.fl=Math.max(0,(st.fl||0)-dt*3);flash.material.opacity=st.fl;flash.scale.setScalar(2.5+4*(1-st.fl));flash.visible=st.fl>0;
      if(st.k==='sac'){const h=hang.userData;h.v+=(-h.dy*42-h.v*6.5)*dt;h.dy+=h.v*dt;st.w+=(-hang.rotation.z*11-st.w*.9)*dt;hang.rotation.z+=st.w*dt;st.sv+=(-jig.sq.value*190-st.sv*7)*dt;jig.sq.value+=st.sv*dt;
        // le sachet pend à son fil : le pivot est plus haut
        const a=hang.rotation.z;hang.position.set(Math.sin(a)*2.4,(1-Math.cos(a))*2.4+h.dy,0);men.rotation.z=-a;st.egg.position.set(Math.sin(t*1.7)*.02,-.17+Math.sin(t*2.1)*.022+jig.sq.value*.05,0);rays.position.set(hang.position.x,h.dy-.1,-.62);glow.position.copy(rays.position);spin(3.5,.5);}
      else{const c=st.from;if(st.k==='oeuf'){const k=st.t/.95;hang.position.set(rnd(-1,1)*.03*k,0,0);hang.rotation.z=Math.sin(t*46)*.12*k;st.egg.position.set(0,-.1,0);st.egg.scale.setScalar(.62+.1*k);rays.position.set(0,-.12,-.62);glow.position.copy(rays.position);spin(3.6+k*1.4,.9);if(st.t>.95){st.k='poisson';st.t=0;st.fl=1;hang.remove(st.egg);scene.add(st.fish.m);snd.win();buzz([30,40,30,40,90]);onOut?.(st);}}
        if(st.k==='poisson'){const m=st.fish.m,T=2.35,u=st.t;st.fish.tick(dt,t,u>T);if(u<T){const e=u<.55?1+1.9*Math.pow(u/.55-1,3)+.9*Math.pow(u/.55-1,2):1;m.position.set(Math.sin(t*1.6)*.05,mid()-.1+Math.sin(t*2.4)*.05,1.2);m.scale.setScalar(st.fish.big*Math.max(.01,e));m.rotation.set(0,Math.sin(t*1.1)*.22,Math.sin(t*2)*.07);spin(5,.95);}
          else{const k=Math.min(1,(u-T)/.78),y0=mid()-.1;q.set(D.hole.x,D.hole.y-.12,D.hole.z);tank.localToWorld(q);m.position.set(lerp(0,q.x,k),lerp(y0,q.y,k*k)+Math.sin(k*Math.PI)*.42,lerp(1.2,q.z,smooth(.1,.8,k)));m.rotation.set(0,0,lerp(.5,-1.5,smooth(0,.75,k)));m.scale.setScalar(lerp(st.fish.big,st.fish.small,smooth(.15,.95,k)));spin(5*(1-k),.9*(1-k));
            if(k>=1){const z=st;f.end();spill(.32);tone(420,110,.22,'sine',.2);onDive(z);}}}}
    }};
  const q0=new THREE.Color(1,1,1);
  return f;
}
