// Décors des chaînes. Chaque fonction rend { group, solids, floor(x,z), vents, tick(t,dt,agit) }.
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const V=THREE.Vector3,V2=THREE.Vector2,TAU=Math.PI*2;
export const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};

// hasard reproductible : le décor est le même à chaque ouverture
let seed=7;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const u=seed/2147483647;return b===undefined?u*a:a+u*(b-a);};
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};
export function noise(x,y=0,z=0){
  const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z);
  let r=0;for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2;r+=h3(X+a,Y+b,Z+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);}return r*2-1;
}
// surface paramétrique avec normales lisses
export function surf(nu,nv,f,closed){
  const p=[],uv=[],ix=[],o=new V(),cols=closed?nu:nu+1;
  for(let j=0;j<=nv;j++)for(let i=0;i<cols;i++){f(i/nu,j/nv,o);p.push(o.x,o.y,o.z);uv.push(i/nu,j/nv);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*cols+i,b=j*cols+(i+1)%cols,c=a+cols,d=b+cols;ix.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
// tube effilé le long d'une courbe, bouts arrondis
export function limb(pts,r0,r1,seg=16,rad=10,bump=0){
  const c=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),fr=c.computeFrenetFrames(seg+2,false),q=new V();
  return surf(rad,seg+2,(u,v,o)=>{
    const k=Math.round(v*(seg+2)),t=clamp((k-1)/seg,0,1);c.getPointAt(t,q);
    let r=lerp(r0,r1,t)*(k===0||k===seg+2?.02:1);if(bump)r*=1+bump*noise(q.x*7+u*5,q.y*7,q.z*7+u*3);
    if(k===seg+2)q.addScaledVector(fr.tangents[k],r1*.7);
    const a=u*TAU;o.copy(q).addScaledVector(fr.normals[k],Math.cos(a)*r).addScaledVector(fr.binormals[k],Math.sin(a)*r);
  },true);
}
export const put=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{g=g.clone();g.applyMatrix4(new THREE.Matrix4().compose(new V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?new V(s,s,s):new V(...s)));return g;};
export function tint(g,f){const p=g.attributes.position,n=g.attributes.normal,a=[],c=new THREE.Color();for(let i=0;i<p.count;i++){const r=typeof f==='function'?f(p.getX(i),p.getY(i),p.getZ(i),n?n.getY(i):0):f;c.set(r);a.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g;}
const bare=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);return g;};
export const join=l=>mergeGeometries(l.map(bare));
const mixc=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(t,0,1));
export function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);}return t;}

export function buildDecor(kind,env){
  seed=7;env.fit=env.surfG=env.brick=null;const {wet,span}=env,group=new THREE.Group(),solids=[],vents=[],ticks=[],loose=[];
  const add=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;group.add(o);return o;};
  const mat=(o,w)=>wet(new THREE.MeshStandardMaterial({roughness:.8,...o}),w);
  const gloss=(c,o={})=>wet(new THREE.MeshPhysicalMaterial({color:c,roughness:.32,clearcoat:.9,clearcoatRoughness:.12,...o}));
  const solid=(x,z,r,top,ax)=>solids.push({x,z,r,top,ax});
  // sol : relief qui épouse la cuve, avec une tranche visible contre la vitre
  let floor=()=>-.76;
  const ground=(h,m,col)=>{floor=h;m.side=THREE.DoubleSide;const g=surf(56,40,(u,v,o)=>{const e=u===0||u===1||v===0||v===1,z0=clamp((v-.02)/.96,0,1),u0=clamp((u-.02)/.96,0,1);const s=span(z0,u0,-.8);o.set(s.x,e?-.93:h(s.x,s.z),s.z);});if(col)tint(g,col);const q=add(g,m,0,0,0,false);q.userData.stretch=true;return q;};
  const inst=(g,m,n,f,colors)=>{const o=new THREE.InstancedMesh(g,m,n),d=new THREE.Object3D(),c=new THREE.Color();for(let i=0;i<n;i++){d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.set(1,1,1);f(d,i);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(colors)o.setColorAt(i,c.set(colors(i)));}o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;group.add(o);return o;};
  const spot=(x0,x1,z0,z1,clear=.05)=>{for(let k=0;k<30;k++){const x=R(x0,x1),z=R(z0,z1);if(!solids.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+clear))return[x,z];}return[R(x0,x1),z0];};

  if(kind==='nature'){
    const h=(x,z)=>-.79+.05*noise(x*1.6,z*1.6)+.02*noise(x*5,z*5)+.13*smooth(.5,-.9,z);
    const grain=canvasTex(256,256,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let i=0;i<9000;i++){const v=R(120,255)|0;g.fillStyle=`rgb(${v},${v*.95|0},${v*.86|0})`;g.fillRect(R(w),R(w),R(1,2.6),R(1,2.6));}},[7,5]);
    ground(h,mat({vertexColors:true,map:grain,bumpMap:grain,bumpScale:1.2,roughness:.95}),(x,y,z)=>mixc(0xd9c096,0xa98a5f,.45+.6*noise(x*2.3,1,z*2.3)));
    const rock=(x,z,r,sy,k)=>{let g=mergeVertices((()=>{const q=new THREE.IcosahedronGeometry(1,5);q.deleteAttribute('uv');q.deleteAttribute('normal');return q;})(),1e-3);const p=g.attributes.position,v=new V();
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.3*noise(v.x*1.3+k,v.y*1.3,v.z*1.3)+.12*noise(v.x*3+k,v.y*5,v.z*3)+.045*noise(v.x*8,v.y*13+k,v.z*8);v.multiplyScalar(n);v.y=Math.max(v.y,-.5);p.setXYZ(i,v.x*r,v.y*r*sy,v.z*r*.85);}
      g.computeVertexNormals();tint(g,(X,Y,Z,ny)=>{const b=mixc(0x7b756c,0x47433f,.5+.7*noise(X*5+k,Y*11,Z*5));return b.lerp(new THREE.Color(0x5d7a35),smooth(.45,.9,ny+.35*noise(X*9,Y*9,Z*9+k))*.8);});
      const o=add(g,mat({vertexColors:true,roughness:.92}),x,h(x,z)+r*sy*.38,z);o.rotation.y=k;solid(x,z,r*.95,h(x,z)+r*sy*1.3);};
    rock(-.78,-.34,.4,1.25,1.3);rock(-.27,-.58,.25,.95,4.2);rock(-1.18,.12,.17,.8,2.6);rock(1.12,.38,.17,.75,5.1);rock(.32,.52,.1,.7,3.3);
    const bark=mat({vertexColors:true,roughness:.95}),y0=h(.7,-.4);
    const wood=[limb([[.35,y0-.05,-.5],[.62,y0+.12,-.42],[.85,y0+.42,-.3],[1.22,y0+.72,-.18],[1.3,y0+1.02,-.05]],.13,.035,34,12,.5),
      limb([[.8,y0+.35,-.32],[.62,y0+.68,-.12],[.35,y0+.9,.02]],.07,.02,20,9,.5),limb([[1.08,y0+.6,-.22],[1.12,y0+.85,-.42],[.98,y0+1.12,-.55]],.05,.016,18,8,.5),limb([[.62,y0+.1,-.42],[.78,y0-.02,-.1],[1.0,y0-.06,.12]],.08,.025,18,9,.5)];
    add(tint(join(wood),(x,y,z,n)=>mixc(0x6b4a30,0x3a271b,.5+.8*noise(x*14,y*5,z*14)).lerp(new THREE.Color(0x6e8f3a),smooth(.55,.95,n)*.45)),bark).userData.ax=.85;
    solid(.62,-.42,.2,y0+.4,.85);solid(.95,-.28,.2,y0+.75,.85);solid(1.2,-.15,.14,y0+1.05,.85);
    // herbes : un ruban, des centaines d'instances
    const blade=(w,seg=9,curl=.12)=>surf(2,seg,(u,v,o)=>{const k=w*(1-v*v)*(.55+.9*v*(1-v)*2);o.set((u-.5)*k,v,curl*v*v+Math.abs(u-.5)*w*.25);});
    const green=mat({side:THREE.DoubleSide,roughness:.55},{sway:.11}),low=mat({side:THREE.DoubleSide,roughness:.7},{sway:.05});
    inst(blade(.075,12),green,78,(d,i)=>{const L=i%5<3;const x=L?R(-1.42,-.98):R(.0,.5),z=L?R(-.82,-.4):R(-.86,-.72);d.position.set(x,h(x,z)-.03,z);d.rotation.set(R(-.12,.12),R(TAU),R(-.12,.12));d.scale.set(1,R(.75,L?1.68:1.35),1);},()=>mixc(0x3f8f3a,0x9ac14b,R()));
    inst(blade(.16,8,.5),mat({side:THREE.DoubleSide,roughness:.5},{sway:.05}),26,(d,i)=>{const c=i<14?[-.45,-.22]:[1.33,-.42];d.position.set(c[0]+R(-.05,.05),h(...c)-.02,c[1]+R(-.05,.05));d.rotation.set(R(.25,.8),R(TAU),0,'YXZ');d.scale.setScalar(R(.24,.42));},()=>mixc(0x2c6b36,0x5fa446,R()));
    loose[0]=inst(blade(.05,6,.25),low,340,(d)=>{const c=R()<.5?[-.55,.42]:R()<.5?[.75,.22]:[.1,-.2];const a=R(TAU),r=Math.sqrt(R())*.34,x=clamp(c[0]+Math.cos(a)*r*1.5,-1.45,1.45),z=clamp(c[1]+Math.sin(a)*r,-.85,.9);d.position.set(x,h(x,z)-.015,z);d.rotation.set(R(-.35,.35),R(TAU),R(-.35,.35));d.scale.set(1,R(.09,.2),1);},()=>mixc(0x5fa53a,0xb5d765,R()));
    // tiges rouges
    const leaf=blade(.34,5,.2);inst(leaf,mat({side:THREE.DoubleSide,roughness:.5},{sway:.0}),110,(d,i)=>{const s=i%5,l=Math.floor(i/5),x=[1.3,1.42,1.36,1.22,1.46][s],z=[-.66,-.5,-.78,-.78,-.68][s];d.position.set(x,h(x,z)+.05+l*.042*(1+s*.06),z);d.rotation.set(1.05,l*2.4+s,0,'YXZ');d.scale.setScalar(.15-.002*l);},i=>mixc(0x7d2b35,0xe0605a,Math.floor(i/5)/22));
    solid(-1.2,-.62,.2,.55);solid(1.34,-.66,.16,.2);
    inst(new THREE.IcosahedronGeometry(1,1),mat({roughness:.75}),46,d=>{const[x,z]=spot(-1.45,1.45,-.3,.95);const s=R(.018,.05);d.position.set(x,h(x,z)+s*.3,z);d.scale.set(s*R(.8,1.4),s*.75,s);d.rotation.y=R(TAU);},()=>mixc(0x8d8375,0xc7b79c,R()));
    vents.push([-.52,h(-.5,-.3)+.02,-.12]);
  }

  if(kind==='jouet'){
    const h=(x,z)=>-.8+.05*Math.sin(x*2.1+.6)*Math.cos(z*2)+.1*smooth(.4,-.9,z);
    ground(h,gloss(0xffe3b3,{clearcoat:.2,roughness:.6}));
    const pal=[0xff5a5f,0xffc93c,0x2ec4b6,0xffffff,0xff8fb1,0x4d8dff];
    solid(-.82,-.36,.44,.42);solid(.88,.22,.3,-.42);solid(.72,-.6,.3,.2);solid(-1.28,.34,.2,-.1);solid(.06,-.74,.16,.35);
    const gravel=inst(new THREE.SphereGeometry(1,11,7),gloss(0xffffff),560,(d,i)=>{const[x,z]=spot(-1.5,1.5,-.92,1.02,-.12);const s=R(.03,.052);d.position.set(x,h(x,z)+s*.45+(i%7===0?s:0),z);d.scale.setScalar(s);},()=>pal[Math.floor(R(pal.length))]);gravel.castShadow=false;loose.push(gravel);
    // château
    const cy=(r,q,a,s=24)=>new THREE.CylinderGeometry(r,q,a,s),cream=[],red=[],dark=[];
    const tower=(x,z,r,a)=>{cream.push(put(cy(r,r*1.08,a),x,a/2,z));cream.push(put(cy(r*1.22,r*1.12,.07),x,a,z));for(let i=0;i<8;i++){const t=i/8*TAU;cream.push(put(new RoundedBoxGeometry(.055,.07,.045,2,.014),x+Math.cos(t)*r*1.1,a+.06,z+Math.sin(t)*r*1.1,0,-t+Math.PI/2));}
      red.push(put(new THREE.LatheGeometry([[0,.36],[.03,.33],[.1,.2],[r*1.02,.02],[r*1.02,0],[0,0]].map(p=>new V2(...p)),24),x,a+.03,z));red.push(put(new THREE.SphereGeometry(.035,12,10),x,a+.4,z));
      for(const t of[.5,-.6,2.4])dark.push(put(new RoundedBoxGeometry(.06,.11,.03,3,.014),x+Math.sin(t)*r*1.02,a*.68,z+Math.cos(t)*r*1.02,0,t));};
    tower(-.28,.06,.13,.72);tower(.28,-.02,.12,.56);tower(.02,-.2,.15,.95);
    cream.push(put(new RoundedBoxGeometry(.56,.4,.2,4,.05),0,.2,.04));for(let i=0;i<4;i++)cream.push(put(new RoundedBoxGeometry(.07,.08,.08,2,.018),-.15+i*.1,.42,.11));
    dark.push(put(cy(.1,.1,.05),0,.16,.13,Math.PI/2));dark.push(put(new RoundedBoxGeometry(.2,.18,.05,2,.01),0,.08,.13));
    const G=new THREE.Group();G.position.set(-.82,h(-.82,-.36)-.03,-.36);G.rotation.y=.35;group.add(G);
    for(const[l,m]of[[cream,gloss(0xfff1d6)],[red,gloss(0xff4f64)],[dark,gloss(0x3a4a8c)]]){const o=new THREE.Mesh(join(l),m);o.castShadow=o.receiveShadow=true;G.add(o);}
    const flag=new THREE.Mesh(surf(8,3,(u,v,o)=>o.set(u*.2,.12*v*(1-u*.75)+u*.045,Math.sin(u*5)*.018)),wet(new THREE.MeshPhysicalMaterial({color:0xffc93c,roughness:.3,clearcoat:1,side:THREE.DoubleSide}),{}));flag.position.set(.02,1.38,-.2);G.add(flag);
    ticks.push(t=>{flag.rotation.y=Math.sin(t*1.7)*.5;});
    // coffre qui s'ouvre et lâche des bulles
    const C=new THREE.Group();C.position.set(.88,h(.88,.22)-.01,.22);C.rotation.y=-.45;group.add(C);
    const half=(s)=>{const g=new THREE.CylinderGeometry(.15,.15,s,20,1,false,0,Math.PI);g.rotateZ(Math.PI/2);return g;};
    const wood=gloss(0xb8622c),gold=gloss(0xffc22e,{metalness:.25});
    const box=(l,m,par)=>{const o=new THREE.Mesh(l.length>1?join(l):l[0],m);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
    box([put(new RoundedBoxGeometry(.46,.2,.3,3,.03),0,.1,0)],wood,C);box([-.17,.17].map(x=>put(new RoundedBoxGeometry(.045,.215,.32,2,.015),x,.1,0)).concat(put(new RoundedBoxGeometry(.09,.1,.04,3,.015),0,.17,.155)),gold,C);
    box([...Array(26)].map(()=>put(new THREE.CylinderGeometry(.032,.032,.012,14),R(-.17,.17),R(.185,.23),R(-.1,.1),R(-.7,.7),0,R(-.7,.7))),gold,C);
    const lid=new THREE.Group();lid.position.set(0,.2,-.15);C.add(lid);
    const L=new THREE.Group();L.position.z=.15;lid.add(L);
    const dome=s=>surf(18,1,(u,v,o)=>{const a=u*Math.PI;o.set((v-.5)*s,Math.sin(a)*.13,Math.cos(a)*.152);});
    const wd=wet(new THREE.MeshPhysicalMaterial({color:0xb8622c,roughness:.32,clearcoat:.9,side:THREE.DoubleSide}));
    box([dome(.46),put(new THREE.CircleGeometry(.15,20,0,Math.PI),.23,0,0,0,Math.PI/2,0,[1,.87,1]),put(new THREE.CircleGeometry(.15,20,0,Math.PI),-.23,0,0,0,-Math.PI/2,0,[1,.87,1])],wd,L);
    box([-.17,.17].map(x=>put(dome(.045),x,.004,0,0,0,0,[1,1.05,1.04])),wet(new THREE.MeshPhysicalMaterial({color:0xffc22e,roughness:.3,clearcoat:1,side:THREE.DoubleSide})),L);
    let open=0;ticks.push((t)=>{const c=t%11;open+=((c<3.2?1:0)-open)*.09;lid.rotation.x=-open*.95;env.burst=c<2.8;});vents.push([.86,h(.88,.22)+.24,.2,'coffre']);
    // corail bonbon
    const branch=(o,a,b,r,n,l)=>{const e=[o[0]+Math.sin(b)*Math.cos(a)*l,o[1]+Math.cos(b)*l,o[2]+Math.sin(b)*Math.sin(a)*l],m=[lerp(o[0],e[0],.5)+R(-.03,.03),lerp(o[1],e[1],.45),lerp(o[2],e[2],.5)+R(-.03,.03)];const g=[limb([o,m,e],r,r*.86,8,12),put(new THREE.SphereGeometry(r*1.05,14,10),...e)];if(n)for(let i=0;i<2;i++)g.push(...branch(e,a+i*Math.PI+R(-.4,.4),clamp(b*.3+.55,0,.8),r*.82,n-1,l*.74));return g;};
    const cor=(x,z,c,s,k)=>{seed=k;const o=add(join([...branch([0,-.05,0],.3,.1,.085,2,.36),...branch([.05,-.05,.05],2.5,.75,.07,1,.26)]),gloss(c),x,h(x,z),z);o.scale.setScalar(s);};
    cor(.74,-.6,0xff6f91,1.18,99);cor(1.24,-.3,0xffa94d,.72,1234);cor(-.25,-.72,0x8f7bff,.7,555);seed=77;
    // plantes dodues
    const plant=(x,z,n,c,s)=>{const G=new THREE.Group();G.position.set(x,h(x,z)-.02,z);G.scale.setScalar(s);group.add(G);const parts=[limb([[0,0,0],[.02,.3,0],[-.02,.62,.01],[0,.12*n+.1,0]],.045,.03,14,10)];
      for(let i=0;i<n;i++){const y=.13+i*.12,a=i*2.4,l=.2*(1-i/n*.45);parts.push(put(new THREE.SphereGeometry(1,16,10),Math.cos(a)*l*.95,y+.05,Math.sin(a)*l*.95,0,-a,.5,[l,.045,l*.42]));}parts.push(put(new THREE.SphereGeometry(.07,14,10),0,.12*n+.14,0,0,0,0,[.8,1.5,.8]));
      const o=new THREE.Mesh(join(parts),gloss(c));o.castShadow=o.receiveShadow=true;G.add(o);const ph=R(TAU);ticks.push((t,dt,ag)=>{G.rotation.z=Math.sin(t*1.2+ph)*(.05+ag*.12);G.rotation.x=Math.cos(t*.9+ph)*(.04+ag*.1);});};
    plant(-1.3,.34,6,0x35c46a,.9);plant(.06,-.76,9,0x18b89a,1);plant(-1.36,-.62,10,0x7ed957,1);plant(1.38,-.66,8,0x35c46a,1);
    // étoile, champignons
    const star=surf(60,8,(u,v,o)=>{const a=u*TAU,r=v*.17*(1+.42*Math.cos(a*5));o.set(Math.cos(a)*r,.055*Math.sqrt(Math.max(0,1-v*v)),Math.sin(a)*r);},true);
    const S=add(star,wet(new THREE.MeshPhysicalMaterial({color:0xff8a3d,roughness:.4,clearcoat:.8,side:THREE.DoubleSide})),-.2,h(-.2,.66)+.05,.66);S.rotation.y=.4;
    for(const[x,z,s,c]of[[.3,-.35,1,0xff4f64],[.44,-.28,.65,0xffc93c]]){const cap=new THREE.SphereGeometry(.12,20,10,0,TAU,0,Math.PI*.55);add(put(cap,0,.17,0,0,0,0,s),wet(new THREE.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:1,side:THREE.DoubleSide})),x,h(x,z),z);
      add(join([put(new THREE.CapsuleGeometry(.045,.12,6,12),0,.1*s,0,0,0,0,s),...[[0,.1,0],[.075,.055,.05],[-.06,.06,.07],[-.03,.06,-.08]].map(p=>put(new THREE.SphereGeometry(.024,10,8),p[0]*s,(.182+p[1]*.98)*s,p[2]*s,0,0,0,s))]),gloss(0xffffff),x,h(x,z),z);}
    solid(.34,-.32,.12,-.45);
  }

  if(kind==='neon'){
    const h=()=>-.8;const glow=(c,k=1)=>{const m=wet(new THREE.MeshBasicMaterial({color:c,toneMapped:true}));m.color.multiplyScalar(k);return m;};
    const metal=(c,o={})=>mat({color:c,metalness:.7,roughness:.35,...o});
    const gm=mat({color:0x0b0d20,metalness:.6,roughness:.22},{grid:true});ground(h,gm);
    // immeubles à fenêtres allumées
    const face=(hue)=>{const lit=canvasTex(64,128,(g,w,H)=>{g.fillStyle='#000';g.fillRect(0,0,w,H);for(let y=3;y<H-3;y+=6)for(let x=4;x<w-4;x+=7){const r=R();if(r<.52)continue;g.fillStyle=r>.93?'#ffffff':r>.75?hue[0]:hue[1];g.globalAlpha=R(.35,1);g.fillRect(x,y,4,3);}g.globalAlpha=1;});lit.magFilter=THREE.NearestFilter;return lit;};
    const mats=[['#ff3fae','#7a2cff'],['#27e8ff','#2f6bff'],['#ffd166','#ff5a3c']].map(c=>wet(new THREE.MeshStandardMaterial({color:0x14162e,metalness:.5,roughness:.4,emissive:0xffffff,emissiveMap:face(c),emissiveIntensity:1.25})));
    const edge=[0xff2fa0,0x18d8ff,0xffa23c].map(c=>glow(c,1.5)),tip=[],tipM=glow(0xff3355,2);
    const tower=(x,z,w,d,a,k)=>{const g=new THREE.BoxGeometry(w,a,d),uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const side=i<16&&i>=8;uv.setXY(i,side?0:uv.getX(i)*Math.max(1,Math.round(w*4))*.5,side?0:uv.getY(i)*a*.8);}
      add(g,mats[k],x,-.8+a/2,z);add(new RoundedBoxGeometry(w*1.12,.035,d*1.12,1,.01),metal(0x1b1f3d),x,-.8+a+.015,z);
      add(join([[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,j])=>put(new THREE.CylinderGeometry(.008,.008,a,6),i*w/2,-.8+a/2,j*d/2))),edge[k],x,0,z,false);
      if(a>.8){tip.push(add(new THREE.SphereGeometry(.022,10,8),tipM,x,-.8+a+.26,z,false));add(new THREE.CylinderGeometry(.007,.012,.24,6),metal(0x3a3f66),x,-.8+a+.14,z);}};
    tower(-1.05,-.55,.3,.26,1.5,0);tower(-.72,-.62,.26,.24,1.12,1);tower(-1.22,-.2,.22,.22,.8,2);tower(-.82,-.3,.24,.2,.62,0);
    tower(.92,-.6,.28,.26,1.34,1);tower(1.24,-.42,.24,.26,1.0,0);tower(.98,-.3,.2,.18,.55,2);tower(.62,-.68,.2,.2,.72,2);
    solid(-1.05,-.5,.28,.75);solid(-.75,-.52,.25,.4);solid(-1.2,-.18,.17,.05);solid(.92,-.52,.27,.6);solid(1.24,-.4,.2,.25);solid(.62,-.68,.15,.0);
    ticks.push(t=>tip.forEach(o=>{o.visible=t%1.4<.8;}));
    // coraux en tubes de néon
    const tube=(pts,c,k=1.7,r=.02)=>{const[X,,Z]=pts[0];return add(limb(pts.map(p=>[p[0]-X,p[1],p[2]-Z]),r,r*.9,22,8),glow(c,k),X,0,Z,false);};
    for(const[x,z,c,s]of[[1.15,.32,0xff2fa0,1],[-1.18,.42,0x2bf5c0,.85]])for(let i=0;i<5;i++){const a=i/5*TAU+x,l=(.42+.16*(i%3))*s;tube([[x,-.82,z],[x+Math.cos(a)*.05,-.8+l*.4,z+Math.sin(a)*.05],[x+Math.cos(a)*.17*s,-.8+l*.78,z+Math.sin(a)*.17*s],[x+Math.cos(a+.7)*.2*s,-.8+l,z+Math.sin(a+.7)*.2*s]],c);}
    for(const[x,z]of[[1.15,.32],[-1.18,.42]]){add(new THREE.CylinderGeometry(.1,.13,.05,20),metal(0x20244a),x,-.79,z);solid(x,z,.17,-.25);}
    // enseigne : un poisson en néon sur son mât
    const E=new THREE.Group();E.position.set(.08,-.8,-.62);group.add(E);
    const M=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;E.add(o);return o;};
    M(join([put(new THREE.CylinderGeometry(.016,.022,.7,10),-.2,.35,-.03),put(new THREE.CylinderGeometry(.016,.022,.7,10),.2,.35,-.03),put(new RoundedBoxGeometry(.78,.42,.03,2,.012),0,.78,-.035)]),metal(0x15183a));
    const pts=[];for(let i=0;i<=40;i++){const a=i/40*TAU;pts.push(new V(Math.cos(a)*.24*(1-.0*Math.sin(a))+.05,.78+Math.sin(a)*Math.sin(a/2)*.16,0));}
    const f1=M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0,40),true),90,.011,6,true),glow(0x18e4ff,2)),f2=M(join([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.26,.78],[.36,.9],[.33,.78],[.36,.66]].map(p=>new V(p[0],p[1],0)),true,'catmullrom',.1),40,.011,6,true),put(new THREE.TorusGeometry(.022,.009,6,14),-.1,.81,0)]),glow(0xff2fa0,2));
    ticks.push(t=>{f2.visible=!(t%7>6.2&&Math.sin(t*60)>0);f1.visible=!(t%9<.25&&Math.sin(t*80)>0);});solid(.08,-.62,.18,.25);
    // circulation : points lumineux entre les tours
    const cars=inst(new THREE.CapsuleGeometry(.011,.05,3,6),glow(0xffffff,1.6),26,()=>{},i=>i%2?0xff4d6d:0x8fefff),d=new THREE.Object3D();cars.castShadow=false;cars.userData.path=true;
    const lanes=[[1.32,.8,-.1],[1.05,.62,.25],[.5,.34,-.42]].map(([a,b,y])=>t=>{const s=Math.sin(t),c=Math.cos(t),k=Math.pow(Math.abs(c)**4+Math.abs(s)**4,-.25);return new V(c*k*a,y+.05*Math.sin(t*2),s*k*b+.05);});
    ticks.push(t=>{for(let i=0;i<26;i++){const l=lanes[i%3],dir=i%2?1:-1,a=dir*(t*(.14+.02*(i%5))+i*1.7),p=l(a),q=l(a+dir*.02);d.position.copy(p);d.up.set(0,1,0);d.lookAt(q);d.rotateX(Math.PI/2);d.updateMatrix();cars.setMatrixAt(i,d.matrix);}cars.instanceMatrix.needsUpdate=true;});
    // dôme holographique
    const ho=add(new THREE.IcosahedronGeometry(.17,1),wet(new THREE.MeshBasicMaterial({color:0x18e4ff,wireframe:true,transparent:true,opacity:.75})),.42,-.5,.4,false);add(new THREE.CylinderGeometry(.09,.12,.06,20),metal(0x20244a),.42,-.78,.4);add(new THREE.TorusGeometry(.095,.008,6,28).rotateX(Math.PI/2),glow(0xff2fa0,1.8),.42,-.745,.4,false);ticks.push(t=>{ho.rotation.y=t*.5;ho.rotation.x=t*.23;ho.position.y=-.5+Math.sin(t)*.03;});solid(.42,.4,.16,-.3);
    vents.push([-.3,-.78,-.3]);vents.push([1.15,-.76,.32]);
  }
  if(kind==='noel'){
    const h=(x,z)=>-.78+.06*noise(x*1.3+3,z*1.4)+.12*smooth(.5,-.9,z);
    const snow=gloss(0xf6fbff,{roughness:.55,clearcoat:.3,sheen:1,sheenColor:new THREE.Color(0xbfe0ff)});ground(h,mat({color:0xf3f9ff,roughness:.7}));
    solid(-1.02,-.42,.3,.75);solid(1.08,-.52,.28,.55);solid(.36,-.62,.3,-.25);solid(-.34,-.5,.18,.05);solid(-1.12,.36,.2,-.2);solid(.98,.3,.24,-.42);
    // sapins : jupes festonnées, neige sur chaque étage, guirlande
    const skirt=(r0,r1,a,wv)=>surf(44,6,(u,v,o)=>{const t=u*TAU,r=lerp(r1,r0,v)*(1+wv*(1-v)*Math.cos(t*9));o.set(Math.cos(t)*r,a*v-(1-v)*.03*Math.cos(t*9),Math.sin(t)*r);},true);
    const pine=wet(new THREE.MeshPhysicalMaterial({color:0x1f9d61,roughness:.45,clearcoat:.5,side:THREE.DoubleSide})),frost=wet(new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.5,clearcoat:.4,side:THREE.DoubleSide})),bark=gloss(0x7a4a2c);
    const bulbs=[];const tree=(x,z,s,n)=>{const g=[],f=[],y0=h(x,z);for(let i=0;i<n;i++){const r=.32*(1-i/n*.72),y=.16+i*.25;g.push(put(skirt(.02,r,.4,.07),0,y,0));f.push(put(skirt(.015,r*.62,.25,.16),0,y+.168,0));for(let k=0;k<7-i;k++){const a=k/(7-i)*TAU+i*.8;bulbs.push([x+Math.cos(a)*r*.97*s,y0+(y+.035)*s,z+Math.sin(a)*r*.97*s,x]);}}
      const G=new THREE.Group();G.position.set(x,y0-.02,z);G.scale.setScalar(s);group.add(G);for(const[l,m]of[[g,pine],[f,frost],[[put(new THREE.CylinderGeometry(.05,.07,.22,14),0,.08,0)],bark]]){const o=new THREE.Mesh(join(l),m);o.castShadow=o.receiveShadow=true;G.add(o);}
      const st=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?.035:.085;st.push(new V2(Math.cos(a)*q,Math.sin(a)*q));}const sg=new THREE.ExtrudeGeometry(new THREE.Shape(st),{depth:.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.012,bevelSegments:2});sg.translate(0,0,-.01);const so=new THREE.Mesh(sg,wet(new THREE.MeshPhysicalMaterial({color:0xffc52e,emissive:0xff9a00,emissiveIntensity:.55,roughness:.25,clearcoat:1})));so.position.y=.16+(n-1)*.25+.46;G.add(so);ticks.push(t=>so.rotation.y=t*.7);};
    tree(-1.02,-.42,1,5);tree(1.08,-.52,.86,5);tree(-.34,-.55,.6,4);
    const cols=[0xff3b4f,0xffc72e,0x3fa9ff,0xff7ad0];const sets=[0,1].map(k=>{const l=bulbs.filter((_,i)=>i%2===k),m=new THREE.MeshBasicMaterial({color:0xffffff});const o=inst(new THREE.SphereGeometry(.026,10,8),wet(m),l.length,(d,i)=>d.position.set(l[i][0],l[i][1],l[i][2]),i=>cols[(i*2+k)%4]);o.castShadow=false;o.userData.anchors=l.map(p=>p[3]);return m;});ticks.push(t=>sets.forEach((m,k)=>m.color.setScalar(1.0+1.1*Math.max(0,Math.sin(t*2.6+k*Math.PI)))));
    // igloo en blocs
    const bl=[];for(let j=0;j<5;j++){const e0=j*.3,n=[13,12,10,7,4][j];for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*TAU;const w=TAU/n*.92,az=Math.atan2(Math.sin(a-Math.PI/2),Math.cos(a-Math.PI/2));if(j<2&&Math.abs(az)<.42)continue;bl.push(surf(4,3,(u,v,o)=>{const A=a+(u-.5)*w,E=e0+v*.275,b=.31+.018*Math.sin(u*Math.PI)*Math.sin(v*Math.PI);o.set(Math.cos(A)*Math.cos(E)*b,Math.sin(E)*b,Math.sin(A)*Math.cos(E)*b);}));}}
    const ig=new THREE.Group();ig.position.set(.36,h(.36,-.62)-.01,-.6);ig.rotation.y=-.15;group.add(ig);const addG=(g,m,G)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;G.add(o);return o;};
    addG(join(bl),frost,ig);addG(new THREE.SphereGeometry(.295,26,14,0,TAU,0,Math.PI/2),gloss(0xa9d4f2,{side:THREE.DoubleSide}),ig);addG(join([put(new THREE.TorusGeometry(.12,.035,10,24,Math.PI),0,0,.34),put(new THREE.TorusGeometry(.12,.035,10,24,Math.PI),0,0,.4)]),snow,ig);addG(put(new THREE.CircleGeometry(.115,24,0,Math.PI),0,0,.335),wet(new THREE.MeshBasicMaterial({color:0xffb84d})),ig);
    // bonhomme de neige
    const B=new THREE.Group();B.position.set(-1.12,h(-1.12,.36)-.03,.36);B.rotation.y=.55;group.add(B);addG(join([put(new THREE.SphereGeometry(.17,24,18),0,.14,0,0,0,0,[1,.92,1]),put(new THREE.SphereGeometry(.125,24,18),0,.36,0),put(new THREE.SphereGeometry(.095,24,18),0,.54,0)]),snow,B);
    addG(put(new THREE.ConeGeometry(.02,.12,12),0,.54,.14,Math.PI/2),gloss(0xff7a1f),B);addG(join([[-.034,.57,.086],[.034,.57,.086],[0,.4,.123],[0,.34,.124],[0,.2,.168]].map(p=>put(new THREE.SphereGeometry(.014,10,8),...p)).concat([put(new THREE.CylinderGeometry(.1,.1,.014,24),0,.62,0),put(new THREE.CylinderGeometry(.062,.068,.12,24),0,.68,0)])),gloss(0x22263c),B);
    addG(join([put(new THREE.TorusGeometry(.086,.028,10,26).rotateX(Math.PI/2),0,.455,0),put(new RoundedBoxGeometry(.05,.15,.025,2,.01),.06,.38,.1,-.15,0,.15)]),gloss(0xe0263c),B);addG(join([limb([[.1,.38,0],[.2,.45,.02],[.27,.52,.02]],.011,.007,8,6),limb([[-.1,.38,0],[-.2,.42,.03],[-.28,.4,.05]],.011,.007,8,6)]),bark,B);
    // cadeaux
    const gift=(x,z,s,c,r,a)=>{const G=new THREE.Group();G.position.set(x,h(x,z)-.01,z);G.rotation.y=a;G.scale.setScalar(s);group.add(G);addG(join([put(new RoundedBoxGeometry(.28,.2,.28,3,.02),0,.1,0),put(new RoundedBoxGeometry(.31,.06,.31,3,.02),0,.21,0)]),gloss(c),G);addG(join([put(new RoundedBoxGeometry(.05,.245,.318,2,.012),0,.123,0),put(new RoundedBoxGeometry(.318,.245,.05,2,.012),0,.123,0),put(new THREE.TorusGeometry(.05,.017,8,20),-.05,.285,0,0,0,.5,[1.2,1,1]),put(new THREE.TorusGeometry(.05,.017,8,20),.05,.285,0,0,0,-.5,[1.2,1,1]),put(new THREE.SphereGeometry(.026,10,8),0,.262,0)]),gloss(r),G);};
    gift(.9,.28,1,0xe0263c,0xffd24a,.4);gift(1.18,.38,.72,0x2f7de0,0xffffff,-.3);gift(1.0,.56,.55,0x25a86b,0xe0263c,.9);
    // sucres d'orge
    const stripe=canvasTex(32,128,(g,w,H)=>{g.fillStyle='#fff';g.fillRect(0,0,w,H);g.fillStyle='#e0263c';for(let i=-2;i<6;i++){g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32+32);g.lineTo(w,i*32+48);g.lineTo(0,i*32+16);g.fill();}},[1,3]);const cane=wet(new THREE.MeshPhysicalMaterial({map:stripe,roughness:.25,clearcoat:1}));
    for(const[x,z,s,r]of[[-.62,.5,.8,.5],[-.5,.58,.6,-.7],[1.38,-.12,1,2.6],[.62,-.3,.75,-.3]]){const o=add(limb([[0,-.05,0],[0,.25,0],[0,.42,0],[.04,.52,0],[.12,.53,0],[.16,.44,0]],.026,.026,26,12),cane,x,h(x,z),z);o.scale.setScalar(s);o.rotation.y=r;}
    // cristaux de glace
    const ice=wet(new THREE.MeshPhysicalMaterial({color:0x9fdcff,roughness:.06,metalness:.1,clearcoat:1,flatShading:true,emissive:0x2a86c8,emissiveIntensity:.35}));for(const[x,z,s]of[[-.7,-.78,1],[1.4,-.75,1.2],[.0,-.82,.8]])add(join([0,1,2,3].map(i=>put(new THREE.ConeGeometry(.06,.34-.05*i,6),Math.cos(i*2)*.07,.1,Math.sin(i*2)*.05,Math.sin(i*2)*.4,i,-Math.cos(i*2)*.4,s))),ice,x,h(x,z),z);
    vents.push([-.55,h(-.5,-.1),.05]);
  }

  if(kind==='abysses'){
    const h=(x,z)=>-.79+.06*noise(x*1.5+9,z*1.6)+.025*noise(x*5,z*5)+.13*smooth(.5,-.9,z);
    const grain=canvasTex(256,256,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let i=0;i<8000;i++){const v=R(110,255)|0;g.fillStyle=`rgb(${v*.92|0},${v},${v})`;g.fillRect(R(w),R(w),R(1,2.6),R(1,2.6));}},[6,4]);
    ground(h,mat({vertexColors:true,map:grain,roughness:.95}),(x,y,z)=>mixc(0x7d8f8c,0x46585c,.45+.6*noise(x*2,2,z*2)));
    solid(-.5,-.42,.34,.05,-.42);solid(-.02,-.42,.3,-.05,-.42);solid(-.95,-.45,.26,.3,-.42);solid(1.1,-.45,.24,.2);solid(.95,.42,.2,-.35);solid(-1.15,.42,.18,-.35);
    // épave : une coque échouée, planches et mât brisé
    const plank=canvasTex(256,256,(g,w)=>{for(let j=0;j<10;j++){const y=j*25.6;g.fillStyle=`hsl(${24+R(8)},${30+R(10)}%,${23+R(9)}%)`;g.fillRect(0,y,w,25.6);g.fillStyle='rgba(10,8,8,.75)';g.fillRect(0,y,w,2.4);for(let k=0;k<4;k++)g.fillRect(R(w),y,2,25);for(let k=0;k<30;k++){g.fillStyle=`rgba(0,0,0,${R(.18)})`;g.fillRect(R(w),y+R(25),R(10,50),1);}for(let k=0;k<5;k++){g.fillStyle='rgba(80,150,110,.28)';g.beginPath();g.arc(R(w),y+R(25),R(3,12),0,7);g.fill();}}},[2,1.6]);
    const wood=wet(new THREE.MeshStandardMaterial({map:plank,roughness:.9,side:THREE.DoubleSide})),W=new THREE.Group();W.position.set(-.42,h(-.42,-.4)+.13,-.44);W.rotation.set(.32,.16,.2);group.add(W);const aw=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;W.add(o);return o;};
    const half=u=>.27*Math.pow(Math.max(0,1-Math.abs(u)**2.4),.6)+.004,keel=u=>-.3+.12*u*u,rail=u=>.12+.17*u*u;
    aw(surf(44,18,(a,b,o)=>{const u=a*1.98-.99,t=(b*2-1),w=half(u),k=Math.abs(t);const y=lerp(keel(u),rail(u),Math.pow(k,1.5));o.set(u*.92,y,Math.sign(t)*w*Math.pow(k,.6));}),wood);
    aw(surf(30,2,(a,b,o)=>{const u=a*1.5-.85;o.set(u*.92,rail(u)-.09,(b*2-1)*half(u)*.94);}),wood);
    const beams=[];for(let i=-4;i<=4;i++){const u=i*.2;beams.push(limb([[u*.92,rail(u)+.02,-half(u)],[u*.92,keel(u)+.05,-half(u)*.62],[u*.92,keel(u)-.012,0],[u*.92,keel(u)+.05,half(u)*.62],[u*.92,rail(u)+.02,half(u)]],.016,.016,16,6));}
    for(const e of[-1,1])beams.push(limb([-.95,-.5,0,.5,.95].map(u=>[u*.92,rail(u)+.01,e*half(u)]),.017,.017,22,7));beams.push(limb([[.86,.24,0],[1.08,.38,0],[1.3,.46,0]],.028,.014,10,8));beams.push(limb([[-.1,-.1,0],[-.12,.4,0],[-.16,.92,.02]],.036,.026,12,10));beams.push(limb([[-.5,.66,.02],[-.14,.7,.03],[.24,.62,.02]],.018,.014,10,8));beams.push(put(new RoundedBoxGeometry(.24,.17,.34,2,.012),-.66,.24,0,0,0,.02));
    aw(join(beams),mat({color:0x5a4030,roughness:.9}));
    const sail=aw(surf(18,14,(u,v,o)=>{const x=-.46+u*.66,rag=.05*Math.sin(u*23)+.04*Math.sin(u*51);o.set(x,.66-u*.03-v*(.42+rag),.03+.09*Math.sin(v*2.4)+.02*Math.sin(u*9));}),wet(new THREE.MeshStandardMaterial({color:0xb9b49c,roughness:.95,side:THREE.DoubleSide}),{}));ticks.push((t,dt,a)=>{sail.rotation.x=Math.sin(t*.7)*(.03+a*.1);});
    const lant=aw(new THREE.SphereGeometry(.035,14,10),wet(new THREE.MeshBasicMaterial({color:0xffc45a})));lant.position.set(1.16,.33,0);lant.material.color.multiplyScalar(1.7);
    // cheminée qui fume des bulles
    const ch=limb([[0,-.1,0],[.03,.25,0],[-.03,.6,.02],[.02,.92,0]],.2,.085,34,22,.5);add(tint(ch,(x,y,z)=>mixc(0x2c3438,0x8a5a3c,.4+.6*noise(x*9,y*6,z*9)).lerp(new THREE.Color(0xe0a03c),smooth(.7,1.0,y)*.6)),mat({vertexColors:true,roughness:.9}),1.1,h(1.1,-.45),-.45);add(limb([[0,-.05,0],[-.03,.2,0],[.02,.46,0]],.12,.055,20,16,.5),mat({color:0x4a4644,roughness:.9}),.86,h(.86,-.62),-.62);
    vents.push([1.12,h(1.1,-.45)+.96,-.45]);vents.push([1.12,h(1.1,-.45)+.96,-.45]);vents.push([.88,h(.86,-.62)+.48,-.62]);
    // ancre et chaîne
    const met=mat({color:0x7d6a55,metalness:.55,roughness:.6});const an=[limb([[0,.02,0],[0,.5,0]],.026,.022,8,10),limb([[-.2,.17,0],[-.13,.04,0],[0,0,0],[.13,.04,0],[.2,.17,0]],.02,.02,22,10),put(new THREE.ConeGeometry(.045,.09,4),-.21,.2,0,0,0,.45),put(new THREE.ConeGeometry(.045,.09,4),.21,.2,0,0,0,-.45),limb([[-.13,.42,0],[.13,.42,0]],.016,.016,4,8),put(new THREE.TorusGeometry(.05,.013,8,20),0,.56,0)];
    const ao=add(join(an),met,.95,h(.95,.42)+.02,.42);ao.rotation.set(-.35,.5,.35);for(let i=0;i<9;i++){const x=.75-i*.075,z=.5+.09*Math.sin(i*.9);add(put(new THREE.TorusGeometry(.036,.01,6,16),0,0,0,i%2?1.3:.4,i%2?.6:0,0,[1.3,1,1]),met,x,h(x,z)+.03,z);}
    // jardins lumineux
    const glowM=(c,k)=>{const m=wet(new THREE.MeshBasicMaterial({color:c}),{sway:.0});m.color.multiplyScalar(k);return m;};
    const garden=(x,z,n,c,s)=>{const G=new THREE.Group();G.position.set(x,h(x,z)-.03,z);group.add(G);const st=[],tp=[];for(let i=0;i<n;i++){const a=i*2.4,r=.05+.11*Math.sqrt(i/n),l=(.26+R(.36))*s,ex=Math.cos(a)*r*1.9,ez=Math.sin(a)*r*1.5;st.push(limb([[Math.cos(a)*r*.6,0,Math.sin(a)*r*.6],[Math.cos(a)*r,l*.5,Math.sin(a)*r],[ex,l,ez]],.012,.008,12,6));tp.push(put(new THREE.SphereGeometry(.032,12,10),ex,l+.02,ez,0,0,0,[1,1.35,1]));}
      const o=new THREE.Mesh(join(st),mat({color:0x2d6f78,roughness:.5}));o.castShadow=true;G.add(o);const m=glowM(c,2.1),b=new THREE.Mesh(join(tp),m),base=m.color.clone();G.add(b);const ph=R(TAU);ticks.push((t,dt,a)=>{m.color.copy(base).multiplyScalar(.7+.45*Math.sin(t*1.1+ph));G.rotation.z=Math.sin(t*.9+ph)*(.05+a*.12);G.rotation.x=Math.cos(t*.7+ph)*.04;});};
    garden(-1.15,.42,9,0x35f0d8,1);garden(-1.3,-.15,7,0x6fa8ff,1.3);garden(1.32,.02,9,0xff7ad9,1);garden(.42,-.74,8,0x35f0d8,1.35);garden(-.3,.62,5,0x6fa8ff,.6);
    // jarre renversée et pièces
    const jar=new THREE.LatheGeometry([[0,0],[.06,.0],[.12,.08],[.135,.18],[.1,.28],[.055,.33],[.055,.38],[.075,.4],[.06,.4],[.042,.37]].map(p=>new V2(...p)),28);add(put(jar,0,0,0,0,0,1.35),wet(new THREE.MeshPhysicalMaterial({color:0xb8623c,roughness:.6,clearcoat:.2,side:THREE.DoubleSide})),.42,h(.4,.3)+.1,.28);
    add(join([...Array(20)].map(()=>{const x=R(-.02,.18)-.24,z=R(-.12,.12);return put(new THREE.CylinderGeometry(.027,.027,.009,14),x,R(0,.03),z,R(-.5,.5),0,R(-.5,.5));})),gloss(0xffc22e,{metalness:.4}),.3,h(.1,.3)+.02,.3);
    inst(new THREE.IcosahedronGeometry(1,1),mat({roughness:.9}),40,d=>{const[x,z]=spot(-1.45,1.45,-.8,.95);const s=R(.02,.06);d.position.set(x,h(x,z)+s*.25,z);d.scale.set(s*1.3,s*.75,s);d.rotation.y=R(TAU);},()=>mixc(0x34464a,0x6f8582,R()));
  }
  if(kind==='sakura'){
    const h=(x,z)=>-.79+.035*noise(x*1.4+5,z*1.5)+.14*smooth(.2,-.9,z)+.05*smooth(.9,1.5,Math.abs(x));
    // sable ratissé : cercles autour des pierres, lignes ailleurs
    const isl=[[-.42,.28,.3],[.92,.32,.34]],rake=canvasTex(1024,640,(g,w,H)=>{const im=g.createImageData(w,H);for(let j=0;j<H;j++)for(let i=0;i<w;i++){const x=(i/w-.5)*3.2,z=1-j/H*2;let d=z*1,best=9;for(const[a,b,r]of isl){const q=Math.hypot(x-a,z-b);if(q<r*1.75&&q<best){best=q;d=q;}}const s=.5+.5*Math.sin(d*62),n=(h3(i,j,1)-.5)*16,k=(i+j*w)*4;im.data[k]=236+s*19+n-22;im.data[k+1]=224+s*22+n-22;im.data[k+2]=206+s*22+n-22;im.data[k+3]=255;}g.putImageData(im,0,0);});
    const m=mat({map:rake,bumpMap:rake,bumpScale:2.4,roughness:.95});ground(h,m);
    solid(-.42,.28,.16,-.55);solid(.92,.32,.18,-.42);solid(-.92,-.5,.3,-.1);solid(1.0,-.42,.3,.55);solid(.1,-.7,.14,.1);solid(.52,-.7,.1,.1);
    const rock=(x,z,r,sy,k)=>{const q=new THREE.IcosahedronGeometry(1,4);q.deleteAttribute('uv');q.deleteAttribute('normal');const g=mergeVertices(q,1e-3),p=g.attributes.position,v=new V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+.3*noise(v.x*1.2+k,v.y*1.2,v.z*1.2)+.08*noise(v.x*4,v.y*4+k,v.z*4));p.setXYZ(i,v.x*r,Math.max(v.y,-.5)*r*sy,v.z*r*.85);}g.computeVertexNormals();tint(g,(X,Y,Z,n)=>mixc(0x8b8893,0x4d4a57,.5+.6*noise(X*6+k,Y*6,Z*6)).lerp(new THREE.Color(0x7fa650),smooth(.55,.95,n+.3*noise(X*10,Z*10,k))*.8));add(g,mat({vertexColors:true}),x,h(x,z)+r*sy*.35,z).rotation.y=k;};
    rock(-.42,.28,.15,1.1,1.2);rock(-.27,.36,.07,.8,3);rock(.92,.32,.1,1,2.1);rock(1.12,.42,.08,.8,4);rock(-1.3,.1,.12,.8,2.8);rock(1.36,-.1,.13,.8,1.9);
    // torii
    const ver=gloss(0xe0442a),blk=gloss(0x1f1a20),tx=.31,tz=-.7,ty=h(tx,tz),G=new THREE.Group();G.position.set(tx,ty,tz);group.add(G);const tm=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;G.add(o);return o;};
    const beam=(w,a,b,c,up)=>surf(30,8,(u,v,o)=>{const t=v*TAU,q=Math.pow(Math.abs(Math.cos(t))**6+Math.abs(Math.sin(t))**6,-1/6),x=(u*2-1);o.set(x*w,b+up*x*x+Math.sin(t)*q*a,Math.cos(t)*q*c);});
    tm(join([limb([[-.27,-.05,0],[-.235,.5,0],[-.22,.98,0]],.042,.034,14,18),limb([[.27,-.05,0],[.235,.5,0],[.22,.98,0]],.042,.034,14,18),beam(.35,.024,.8,.03,0),beam(.43,.028,.99,.045,.035),put(new RoundedBoxGeometry(.06,.14,.04,2,.006),0,.895,0)]),ver);tm(join([beam(.47,.022,1.04,.062,.045),put(new THREE.CylinderGeometry(.052,.056,.09,20),-.268,.02,0),put(new THREE.CylinderGeometry(.052,.056,.09,20),.268,.02,0)]),blk);
    const rope=tm(join([limb([[-.2,.76,.04],[-.1,.7,.05],[0,.68,.05],[.1,.7,.05],[.2,.76,.04]],.016,.016,22,8,.3),...[-.11,0,.11].map(x=>put(new THREE.ConeGeometry(.018,.08,8),x,.64+Math.abs(x)*.25,.05,Math.PI))]),gloss(0xf5e6c0));
    // cerisier : tronc sinueux et nuages de fleurs
    const cx=1.0,cz=-.42,cy=h(cx,cz),br=[limb([[0,-.08,0],[.07,.2,.02],[-.05,.48,.03],[-.12,.78,0],[-.02,1.02,-.04]],.09,.035,30,12,.35),limb([[-.05,.46,.03],[-.24,.68,.12],[-.46,.8,.16]],.045,.014,16,9,.3),limb([[-.1,.74,0],[.12,.92,-.06],[.28,1.04,-.02]],.036,.013,14,9,.3),limb([[.03,.32,.02],[.2,.5,.1],[.3,.64,.12]],.032,.012,12,8,.3)];
    add(tint(join(br),(X,Y,Z)=>mixc(0x5d4038,0x35242a,.5+.7*noise(X*12,Y*5,Z*12))),mat({vertexColors:true,roughness:.95}),cx,cy,cz).userData.ax=cx;
    const cl=[[-.46,.84,.16,.17],[-.3,.78,.1,.13],[-.02,1.1,-.04,.21],[-.2,1.02,.05,.17],[.18,1.02,-.04,.16],[.31,1.08,-.02,.12],[.3,.7,.12,.13],[-.1,.94,.1,.12]];
    const petal=new THREE.IcosahedronGeometry(1,1);inst(petal,mat({roughness:.7,emissive:0xff9ec4,emissiveIntensity:.12},{}),620,(d,i)=>{const[a,b,c,r]=cl[i%cl.length],u=R()*2-1,t=R(TAU),q=r*Math.cbrt(R(.35,1)),k=Math.sqrt(1-u*u);d.position.set(cx+a+Math.cos(t)*k*q,cy+b+u*q*.75,cz+c+Math.sin(t)*k*q);d.scale.setScalar(R(.02,.04));d.rotation.set(R(3),R(3),0);},()=>mixc(0xffb3d1,0xfff2f6,R())).userData.ax=cx;
    // bambous
    const bam=[],lf=[];for(let i=0;i<9;i++){const x=-1.44+R(.34),z=-.84+R(.2),H=R(1.1,1.85),t=R(-.03,.03),n=Math.round(H/.17);for(let k=0;k<n;k++){bam.push(put(new THREE.CylinderGeometry(.021,.021,.162,10),x+t*k,h(x,z)+.08+k*.17,z),put(new THREE.TorusGeometry(.021,.005,6,14).rotateX(Math.PI/2),x+t*k,h(x,z)+.165+k*.17,z));if(k>3&&R()<.7)lf.push([x+t*k,h(x,z)+.17+k*.17,z]);}}
    add(join(bam),gloss(0x7db04a,{clearcoat:.4})).userData.ax=-1.27;const bl=surf(2,5,(u,v,o)=>o.set((u-.5)*.16*Math.sin(v*Math.PI),v,.25*v*v));inst(bl,mat({side:THREE.DoubleSide,roughness:.5},{sway:.05}),lf.length*4,(d,i)=>{const p=lf[i%lf.length];d.position.set(...p);d.rotation.set(R(1,1.9),R(TAU),0,'YXZ');d.scale.setScalar(R(.13,.24));},()=>mixc(0x5d9a3a,0xb3d65a,R())).userData.ax=-1.27;
    // lanterne de pierre et bols
    const st=mat({color:0x9d9aa3,roughness:.9}),lx=-.08,lz=.02,L=new THREE.Group();L.position.set(-1.0,h(-1,-.02)-.01,-.02);group.add(L);const lm=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;L.add(o);};
    lm(join([put(new THREE.CylinderGeometry(.09,.11,.05,6),0,.025,0),put(new THREE.CylinderGeometry(.036,.045,.2,14),0,.14,0),put(new THREE.CylinderGeometry(.1,.06,.05,6),0,.26,0),...[0,1,2,3,4,5].map(i=>put(new RoundedBoxGeometry(.022,.1,.022,1,.004),Math.cos(i*TAU/6)*.066,.33,Math.sin(i*TAU/6)*.066)),put(new THREE.CylinderGeometry(.03,.15,.075,6),0,.415,0),put(new THREE.SphereGeometry(.028,12,10),0,.47,0)]),st);lm(put(new THREE.CylinderGeometry(.05,.05,.09,6),0,.33,0),(()=>{const m=wet(new THREE.MeshBasicMaterial({color:0xffc766}));m.color.multiplyScalar(1.5);return m;})());solid(-1.0,-.02,.13,-.35);
    vents.push([.62,h(.6,-.1)+.02,-.05]);
  }

  if(kind==='espace'){
    const cr=[[-.62,.38,.3],[.35,.62,.2],[.95,-.05,.27],[-.1,-.2,.24],[-1.25,-.05,.18],[.55,-.62,.2],[1.3,.55,.16]];
    const h=(x,z)=>{let y=-.79+.05*noise(x*1.8+2,z*1.8)+.02*noise(x*6,z*6)+.12*smooth(.4,-.9,z);for(const[a,b,r]of cr){const d=Math.hypot(x-a,z-b)/r;if(d<1.5)y+=.05*Math.exp(-((d-1)**2)*22)-.055*smooth(1,.5,d);}return y;};
    const dust=canvasTex(256,256,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let i=0;i<7000;i++){const v=R(150,255)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R(w),R(w),R(1,2.4),R(1,2.4));}},[7,5]);ground(h,mat({vertexColors:true,map:dust,roughness:.98}),(x,y,z)=>mixc(0xb4b2c4,0x767489,.45+.6*noise(x*2,1,z*2)));
    solid(-.86,-.48,.24,.62);solid(.86,-.5,.27,-.3);solid(.12,.3,.16,-.5);solid(-1.28,.45,.13,-.45);
    const wh=gloss(0xf5f6fa),org=gloss(0xff6b2c),dk=gloss(0x2a2d44),grp=(x,z,ry=0)=>{const G=new THREE.Group();G.position.set(x,h(x,z),z);G.rotation.y=ry;group.add(G);return(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;G.add(o);return o;};};
    // fusée
    const r=grp(-.86,-.48,.5);r(put(new THREE.LatheGeometry([[0,1.18],[.03,1.14],[.09,1.0],[.145,.78],[.16,.55],[.15,.32],[.115,.16],[.1,.14],[0,.14]].map(p=>new V2(...p)),36),0,0,0),wh);r(join([put(new THREE.LatheGeometry([[0,1.2],[.032,1.142],[.092,1.0],[.094,.998]].map(p=>new V2(...p)),36),0,.006,0,0,0,0,1.0),...[0,1,2].map(i=>{const s=new THREE.Shape();s.moveTo(.12,.46);s.quadraticCurveTo(.3,.34,.3,0);s.lineTo(.25,0);s.quadraticCurveTo(.22,.14,.11,.2);return put(new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2}),0,0,0,0,i*TAU/3+.4,0);}),put(new THREE.TorusGeometry(.156,.012,8,40).rotateX(Math.PI/2),0,.42,0)]),org);
    r(join([put(new THREE.TorusGeometry(.058,.014,10,30),0,.7,.15,-.06),put(new THREE.CylinderGeometry(.08,.105,.07,24,1,true),0,.11,0)]),gloss(0xc9ccdb,{metalness:.8,side:THREE.DoubleSide}));const pw=wet(new THREE.MeshBasicMaterial({color:0x7fe3ff}));r(put(new THREE.CircleGeometry(.052,24),0,.7,.153,-.06),pw);
    // serre sous dôme
    const d=grp(.86,-.5,-.2);d(join([put(new THREE.CylinderGeometry(.3,.33,.07,40),0,.03,0),put(new RoundedBoxGeometry(.17,.17,.16,3,.03),0,.09,.3)]),wh);d(join([put(new THREE.TorusGeometry(.295,.014,8,50).rotateX(Math.PI/2),0,.07,0),put(new RoundedBoxGeometry(.1,.12,.02,2,.02),0,.09,.385)]),org);const gl=d(put(new THREE.SphereGeometry(.285,34,16,0,TAU,0,Math.PI/2),0,.07,0),wet(new THREE.MeshPhysicalMaterial({color:0xbfe9ff,transparent:true,opacity:.22,roughness:.03,clearcoat:1,depthWrite:false})));gl.castShadow=false;gl.renderOrder=2;
    d(join([[0,0,1],[-.13,.06,.7],[.13,.05,.75],[.04,-.14,.6]].flatMap(([x,z,s])=>[put(new THREE.ConeGeometry(.075*s,.14*s,9),x,.07+.09*s,z),put(new THREE.ConeGeometry(.055*s,.12*s,9),x,.07+.16*s,z)])),gloss(0x43c46a));
    // astromobile
    const v0=grp(.12,.3,.6),w=[];for(const x of[-.12,0,.12])for(const z of[-.085,.085])w.push(put(new THREE.CylinderGeometry(.045,.045,.035,20),x,.04,z,Math.PI/2));v0(join(w),dk);v0(join([put(new RoundedBoxGeometry(.3,.055,.12,3,.015),0,.1,0),put(new THREE.CylinderGeometry(.008,.008,.17,8),.1,.2,0),put(new RoundedBoxGeometry(.055,.04,.05,2,.01),.1,.29,0)]),wh);const so=v0(put(new RoundedBoxGeometry(.17,.008,.2,1,.002),-.05,.15,0,0,0,.18),wet(new THREE.MeshPhysicalMaterial({color:0x2348a8,metalness:.6,roughness:.15,clearcoat:1})));const eye=v0(join([-.012,.012].map(z=>put(new THREE.SphereGeometry(.011,10,8),.128,.292,z))),wet(new THREE.MeshBasicMaterial({color:0x7ff5ff})));
    // cristaux et fanion
    const cry=(x,z,c,s)=>add(join([0,1,2,3,4].map(i=>put(new THREE.CylinderGeometry(0,.045,.3-.04*i,6),Math.cos(i*1.9)*.07,.1,Math.sin(i*1.9)*.06,Math.sin(i*1.9)*.45,i,-Math.cos(i*1.9)*.45,s))),wet(new THREE.MeshPhysicalMaterial({color:c,emissive:c,emissiveIntensity:.55,roughness:.08,clearcoat:1,flatShading:true})),x,h(x,z),z);cry(-1.28,.45,0xb06bff,1);cry(1.4,-.72,0x4ff0e0,1.25);cry(.2,-.8,0xff6bc8,.95);cry(1.35,.22,0xb06bff,.7);
    const f=grp(-.3,.05);f(put(new THREE.CylinderGeometry(.007,.007,.42,8),0,.2,0),gloss(0xdfe2ee));const fl=f(surf(12,6,(u,v,o)=>o.set(u*.24,.4-v*.15,Math.sin(u*6)*.014)),wet(new THREE.MeshPhysicalMaterial({color:0xffc93c,roughness:.4,side:THREE.DoubleSide})));ticks.push(t=>{fl.rotation.y=.25*Math.sin(t*.9);});
    inst(new THREE.IcosahedronGeometry(1,1),mat({roughness:.95,flatShading:true}),46,q=>{const[x,z]=spot(-1.45,1.45,-.85,.95);const s=R(.015,.05);q.position.set(x,h(x,z)+s*.3,z);q.scale.set(s*1.2,s*.8,s);q.rotation.set(R(3),R(3),0);},()=>mixc(0x8d8ba0,0x5b5970,R()));
    // astéroïdes en suspension
    const as=[[-.3,.95,-.5,.09],[1.1,.75,-.3,.07],[-1.15,1.05,.1,.06],[.45,1.1,-.6,.05]].map(([x,y,z,s],i)=>{const q=new THREE.IcosahedronGeometry(1,3);q.deleteAttribute('uv');q.deleteAttribute('normal');const g=mergeVertices(q,1e-3),p=g.attributes.position;for(let k=0;k<p.count;k++){const n=1+.3*noise(p.getX(k)*1.5+i*4,p.getY(k)*1.5,p.getZ(k)*1.5)-.1*smooth(.2,.6,noise(p.getX(k)*4,p.getY(k)*4+i,p.getZ(k)*4));p.setXYZ(k,p.getX(k)*n*s,p.getY(k)*n*s,p.getZ(k)*n*s);}g.computeVertexNormals();return add(g,mat({color:0x8f8aa6,roughness:.95}),x,y,z);});ticks.push(t=>as.forEach((o,i)=>{o.rotation.set(t*.12+i,t*.17,0);o.position.y+=Math.cos(t*.5+i*2)*.0006;}));
    vents.push([-.86,h(-.86,-.48)+.03,-.4]);vents.push([.35,h(.35,.62)+.02,.62]);
  }

  if(kind==='atlantide'){
    const h=(x,z)=>-.79+.05*noise(x*1.5+7,z*1.6)+.018*noise(x*5,z*5)+.11*smooth(.45,-.9,z);
    const grain=canvasTex(256,256,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let i=0;i<8000;i++){const v=R(165,255)|0;g.fillStyle=`rgb(${v},${v*.97|0},${v*.9|0})`;g.fillRect(R(w),R(w),R(1,2.4),R(1,2.4));}},[7,5]);ground(h,mat({map:grain,color:0xf6e6c2,roughness:.95}));
    const vein=canvasTex(256,256,(g,w)=>{g.fillStyle='#f7f3ea';g.fillRect(0,0,w,w);for(let i=0;i<14;i++){let x=R(w),y=R(w);g.strokeStyle=`rgba(${R()<.3?'205,165,90':'150,150,165'},${R(.15,.45)})`;g.lineWidth=R(.6,2.6);g.beginPath();g.moveTo(x,y);for(let k=0;k<12;k++){x+=R(-26,30);y+=R(-14,26);g.lineTo(x,y);}g.stroke();}},[1,1]);
    const mar=wet(new THREE.MeshPhysicalMaterial({map:vein,roughness:.4,clearcoat:.45,side:THREE.DoubleSide})),gold=wet(new THREE.MeshStandardMaterial({color:0xe6b84a,metalness:1,roughness:.24})),lap=gloss(0x1f4fb0);
    solid(-1.05,-.45,.15,.75);solid(-.68,-.66,.15,.2);solid(.95,-.52,.15,.55);solid(.62,.1,.24,-.5);solid(-1.1,.42,.2,-.42);
    const col=(H,r=.085,brk=0)=>surf(56,14,(u,v,o)=>{const a=u*TAU,q=(r-.012*v)*(1-.09*Math.abs(Math.sin(a*9)));o.set(Math.cos(a)*q,v*H+(v===1?brk*(.5*Math.sin(a*2)+.3*Math.sin(a*5+1)):0),Math.sin(a)*q);},true),base=r=>join([put(new RoundedBoxGeometry(r*2.7,.045,r*2.7,2,.008),0,.02,0),put(new THREE.TorusGeometry(r*1.12,.02,10,40).rotateX(Math.PI/2),0,.06,0)]),cap=(r,y)=>join([put(new THREE.CylinderGeometry(r*1.35,r*.9,.06,40),0,y+.03,0),put(new RoundedBoxGeometry(r*2.8,.045,r*2.8,2,.008),0,y+.08,0)]);
    const pil=(x,z,H,br,r=.085)=>{const y=h(x,z)-.02,l=[put(base(r),0,0,0),put(col(H,r,br?.05:0),0,.06,0)];if(!br)l.push(cap(r,H+.06));add(join(l),mar,x,y,z);if(!br)add(put(new THREE.TorusGeometry(r*1.0,.012,8,40).rotateX(Math.PI/2),0,H+.05,0),gold,x,y,z);else add(new THREE.CircleGeometry(r*.86,30).rotateX(-Math.PI/2),mar,x,y+H+.055,z);};
    pil(-1.05,-.45,1.35);pil(-.68,-.66,.8,1);pil(.95,-.52,1.15);pil(1.32,-.68,.42,1);
    // colonne tombée, tambours
    const fy=h(.6,.1);add(put(col(.52,.08,.04),0,0,0,Math.PI/2,0,0),mar,.62,fy+.06,-.12).rotation.y=.95;add(put(new THREE.CylinderGeometry(.08,.082,.13,40),0,0,0,Math.PI/2-.1,0,0),mar,.38,h(.38,.36)+.06,.38).rotation.y=.4;
    // mosaïque
    const mos=canvasTex(512,512,(g,w)=>{const c=w/2,C=['#1f4fb0','#f6efdd','#e2ad3e','#38a7b5','#c9543a'];g.fillStyle='#efe4c8';g.fillRect(0,0,w,w);for(let r=242;r>10;r-=15){const n=Math.max(6,Math.round(r*TAU/15)),k=Math.round((242-r)/15);for(let i=0;i<n;i++){const a=i/n*TAU,s=Math.sin(a*8)*.5+.5;g.fillStyle=k<1||k===3?C[0]:k===2?C[i%2?2:0]:k===1?C[1]:s>.5+(k-9)*.05?C[k%2?3:0]:C[(k+i)%7===0?4:k>12?2:1];g.save();g.translate(c+Math.cos(a)*r,c+Math.sin(a)*r);g.rotate(a);g.globalAlpha=R(.82,1);g.fillRect(-6,-6,12.6,12.6);g.restore();}}g.globalAlpha=1;});add(new THREE.CylinderGeometry(.36,.37,.03,60),mat({color:0xd8cdb0}),-.28,h(-.28,.36)+.01,.36);add(new THREE.CircleGeometry(.35,60).rotateX(-Math.PI/2),wet(new THREE.MeshPhysicalMaterial({map:mos,roughness:.35,clearcoat:.8})),-.28,h(-.28,.36)+.028,.36);
    // bénitier géant et sa perle
    const cl=surf(56,14,(u,v,o)=>{const a=(u-.5)*2.7,rib=Math.cos(u*Math.PI*10),r=.24*v*(1+.12*rib*v);o.set(Math.sin(a)*r,.12*Math.sin(v*2.2)+.02*rib*v,Math.cos(a)*r-.08);}),cw=wet(new THREE.MeshPhysicalMaterial({color:0xf2dfe4,roughness:.35,clearcoat:.8,side:THREE.DoubleSide})),K=new THREE.Group();K.position.set(-1.1,h(-1.1,.42)+.05,.42);K.rotation.y=.7;group.add(K);const lo=new THREE.Mesh(cl,cw),up=new THREE.Group(),hi=new THREE.Mesh(cl,cw);lo.scale.y=-.6;lo.castShadow=hi.castShadow=true;up.position.set(0,.01,-.08);hi.position.z=.08;up.add(hi);K.add(lo,up);const pe=new THREE.Mesh(new THREE.SphereGeometry(.055,26,18),wet(new THREE.MeshPhysicalMaterial({color:0xfff2f8,roughness:.1,clearcoat:1,iridescence:1,emissive:0xffb0d8,emissiveIntensity:.2})));pe.position.set(0,.03,.03);K.add(pe);ticks.push(t=>{up.rotation.x=-.75-.3*Math.sin(t*.5);});
    // coraux, herbes, amphore
    const cor=(x,z,c,s,k)=>{seed=k;const f=(o,a,b,r,n,l)=>{const e=[o[0]+Math.sin(b)*Math.cos(a)*l,o[1]+Math.cos(b)*l,o[2]+Math.sin(b)*Math.sin(a)*l],q=[limb([o,[lerp(o[0],e[0],.5)+R(-.02,.02),lerp(o[1],e[1],.45),lerp(o[2],e[2],.5)],e],r,r*.8,7,9)];if(n)for(let i=0;i<3;i++)q.push(...f(e,a+i*2.1+R(-.4,.4),clamp(b*.3+.5,0,.8),r*.76,n-1,l*.74));return q;};const o=add(join(f([0,-.04,0],.4,.08,.045,3,.2)),mat({color:c,roughness:.7}),x,h(x,z),z);o.scale.setScalar(s);};cor(1.18,-.12,0xff7a4d,1,41);cor(-.3,-.8,0xff9cc0,1.05,87);cor(.42,-.78,0xffd06a,.8,131);cor(-1.38,-.05,0xfff0e2,.8,19);seed=33;
    const blade=surf(2,10,(u,v,o)=>{const k=.06*(1-v*v)*(.55+.9*v*(1-v)*2);o.set((u-.5)*k,v,.12*v*v);});inst(blade,mat({side:THREE.DoubleSide,roughness:.55},{sway:.12}),64,(d,i)=>{const L=i%2;const x=L?R(1.2,1.46):R(-.2,.2),z=L?R(-.5,-.2):R(-.88,-.76);d.position.set(x,h(x,z)-.03,z);d.rotation.set(R(-.12,.12),R(TAU),R(-.12,.12));d.scale.set(1,R(.4,L?.85:1.1),1);},()=>mixc(0x2fa287,0x9be06a,R()));
    const jar=new THREE.LatheGeometry([[0,0],[.05,0],[.1,.08],[.115,.18],[.09,.27],[.045,.32],[.045,.38],[.065,.4],[.05,.4],[.034,.36]].map(p=>new V2(...p)),30);const A=add(jar,gloss(0xc96a3c,{side:THREE.DoubleSide,clearcoat:.4}),.98,h(.98,.5)+.1,.5);A.rotation.set(1.2,0,.8);add(join([put(new THREE.TorusGeometry(.106,.01,8,34).rotateX(Math.PI/2),0,.13,0),put(new THREE.TorusGeometry(.1,.01,8,34).rotateX(Math.PI/2),0,.235,0)]),lap,.98,h(.98,.5)+.1,.5).rotation.set(1.2,0,.8);
    add(surf(60,8,(u,v,o)=>{const a=u*TAU,r=v*.14*(1+.45*Math.cos(a*5));o.set(Math.cos(a)*r,.045*Math.sqrt(Math.max(0,1-v*v)),Math.sin(a)*r);},true),wet(new THREE.MeshPhysicalMaterial({color:0xff6a4a,roughness:.5,clearcoat:.5,side:THREE.DoubleSide})),.2,h(.2,.75)+.03,.75);
    vents.push([-.68,h(-.68,-.66)+.84,-.66]);vents.push([.62,h(.6,0)+.02,.2]);
  }
  if(kind==='hd2d'){
    // tout est en volume, mais chaque texture est peinte en gros pixels de la taille de ceux des poissons
    const PXL=.03,pix=(w,H,f,rep=true)=>{const t=canvasTex(w,H,f);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
    const speck=(cs,seams)=>(g,w,H)=>{for(let y=0;y<H;y++)for(let x=0;x<w;x++){const n=.5+.5*noise(x*.23+cs.length,y*.23,3)+(R()-.5)*.55;g.fillStyle=cs[clamp(Math.floor(n*cs.length),0,cs.length-1)];g.fillRect(x,y,1,1);}seams?.(g,w,H);};
    const grass=pix(64,64,speck(['#3f7d4a','#4c9150','#5aa558','#79bd62','#a5d673'])),sand=pix(64,64,speck(['#a88458','#bd9a68','#cfae78','#dcc08c','#ead4a4'])),
      stone=pix(64,64,speck(['#5d5a72','#6c6a80','#7b7a8e','#8e8d9e'],(g)=>{for(let j=0;j<8;j++){g.fillStyle='#3c3a52';g.fillRect(0,j*8,64,1);for(let i=0;i<5;i++)g.fillRect((i*13+j*7)%64,j*8,1,8);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,j*8+1,64,1);}})),
      dirt=pix(64,64,speck(['#5a4036','#6b4c3c','#7d5a45','#8f6a4e'],(g)=>{for(let i=0;i<26;i++){g.fillStyle=i%2?'#a98a68':'#46312c';g.fillRect(R(62)|0,R(62)|0,2+R(2)|0,1+R(2)|0);}for(let x=0;x<64;x++){const d=2+R(4)|0;g.fillStyle='#5aa558';g.fillRect(x,0,1,d);g.fillStyle='#3f7d4a';g.fillRect(x,d,1,1);}})),
      roofT=pix(32,32,g=>{for(let j=0;j<8;j++)for(let i=0;i<9;i++){const x=i*4-(j%2)*2;g.fillStyle=['#b8452f','#c9563a','#a33a2c','#d86a44'][(i*3+j*5)%4];g.fillRect(x,j*4,4,4);g.fillStyle='#6f231f';g.fillRect(x,j*4+3,4,1);g.fillRect(x,j*4,1,4);}}),
      wallT=pix(32,32,(g,w,H)=>{speck(['#d9c7a2','#e4d4b0','#eee0c0'])(g,w,H);g.fillStyle='#6b4530';for(const x of[0,15,30])g.fillRect(x,0,2,32);for(const y of[0,16,30])g.fillRect(0,y,32,2);for(let i=0;i<14;i++)g.fillRect(2+i,15-i,2,1);}),
      wood=pix(32,32,(g,w,H)=>{speck(['#70492f','#7f5536','#8f6340'])(g,w,H);g.fillStyle='#4a2d20';for(let y=0;y<32;y+=6)g.fillRect(0,y,32,1);});
    const M=t=>mat({map:t,roughness:.92}),mg=M(grass),ms=M(stone),md=M(dirt),mr=M(roofT),mw=M(wallT),mb=M(wood);
    // boîte dont les pixels gardent la même taille sur toutes les faces
    const bx=(w,H,d)=>{const g=new THREE.BoxGeometry(w,H,d),u=g.attributes.uv,dim=[[d,H],[d,H],[w,d],[w,d],[w,H],[w,H]];for(let f=0;f<6;f++)for(let i=0;i<4;i++)u.setXY(f*4+i,u.getX(f*4+i)*dim[f][0]/PXL/64,1-(1-u.getY(f*4+i))*dim[f][1]/PXL/64);return g;};
    // deux morceaux (côtés, dessus) au lieu de six : trois fois moins d'appels de dessin
    const duo=g=>{const a=[...g.index.array],s=a.slice(0,12).concat(a.slice(18)),t=a.slice(12,18);g.setIndex(s.concat(t));g.clearGroups();g.addGroup(0,30,0);g.addGroup(30,6,1);return g;};
    const box=(w,H,d,side,top,x,y,z,par)=>{const o=new THREE.Mesh(top?duo(bx(w,H,d)):bx(w,H,d),top?[side,top]:side);o.position.set(x,y+H/2,z);o.castShadow=o.receiveShadow=true;(par||group).add(o);return o;};
    const plate=[[-1.06,-.5,.86,.7,.74],[-.5,-.62,.42,.36,.5],[1.12,-.6,.66,.5,.54]];
    const h=(x,z)=>-.8+.045*noise(x*1.6,z*1.6)+.07*smooth(.4,-.9,z);
    sand.repeat.set(1.67,1.05);ground(h,M(sand));
    plate.forEach(([x,z,w,H,d],i)=>{box(w,H,d,i===1?ms:md,mg,x,-.86,z).userData.solo=true;solid(x,z,Math.min(w,d)*.62,-.86+H+.02);});
    const top=i=>-.86+plate[i][3];
    // cascade de lumière
    const fallT=pix(16,64,g=>{for(let y=0;y<64;y++)for(let x=0;x<16;x++){const n=noise(x*.7,y*.16,9)+R(-.35,.35);g.fillStyle=n>.35?'#ffffff':n>.05?'#bdf4ff':n>-.3?'#6fd8f2':'#3aa8dc';g.fillRect(x,y,1,1);}});const fm=wet(new THREE.MeshBasicMaterial({map:fallT,transparent:true,opacity:.92}));fm.color.multiplyScalar(1.25);fallT.repeat.set(.7,.36);
    const fall=add(new THREE.PlaneGeometry(.3,.68),fm,-.98,-.5,-.125,false);ticks.push(t=>{fallT.offset.y=Math.floor(t*22)/64;});const pool=add(new THREE.CircleGeometry(.3,24).rotateX(-Math.PI/2),(()=>{const m=wet(new THREE.MeshBasicMaterial({map:pix(24,24,g=>{for(let y=0;y<24;y++)for(let x=0;x<24;x++){const d=Math.hypot(x-12,y-12),n=Math.sin(d*1.3)+R(-.5,.5);g.fillStyle=n>.8?'#ffffff':n>0?'#8fe6f7':'#4bb9e2';g.fillRect(x,y,1,1);}})}));return m;})(),-.98,h(-.98,.06)+.03,.04,false);pool.scale.z=.7;ticks.push(t=>{pool.rotation.y=Math.floor(t*5)*.35;});
    // images de pixels dressées, toujours face à la caméra
    const boards=[],board=(cv,s,x,y,z,sway=0)=>{const t=pix(cv.width,cv.height,g=>g.drawImage(cv,0,0),false);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;const m=wet(new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.9})),g=new THREE.PlaneGeometry(cv.width*PXL*s,cv.height*PXL*s);g.translate(0,cv.height*PXL*s/2-.02,0);const o=add(g,m,x,y,z);o.userData.solo=true;boards.push([o,sway,R(6)]);return o;};
    const paint=(w,H,f)=>{const c=document.createElement('canvas');c.width=w;c.height=H;const g=c.getContext('2d');f((x,y,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),1,1);},g);return c;};
    const tree=(cs,s)=>paint(34,42,(p)=>{for(let y=24;y<42;y++)for(let x=-2-(y>38?1:0);x<=1+(y>38?1:0);x++)p(17+x+Math.round(Math.sin(y*.3)),y,x<-1?'#3a2430':x<1?'#7a4c3a':'#573447');for(let i=0;i<9;i++){const k=i*.09+.1;for(const e of[-1,1])p(17+e*i,28-i*k*4,'#573447');}
      for(const[a,b,r]of[[17,12,10],[9,16,7],[25,16,7],[12,8,6],[23,9,6],[17,20,6]])for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y*1.1);if(d>r+R(-1,.4))continue;const l=(-y*.8-x*.35)/r+R(-.45,.45);p(a+x,b+y,cs[l>.62?3:l>.1?2:l>-.45?1:0]);}});
    const A=['#7a2f3a','#c2502f','#ee8a36','#ffd06a'],PK=['#6f2f63','#b94f8c','#ee86b4','#ffd0e0'],TE=['#1f4f5a','#2f8576','#58bd8a','#b8eda2'];
    board(tree(A),.95,-1.28,top(0),-.55);board(tree(PK),.8,-.8,top(0),-.68);board(tree(TE),.72,1.36,top(2),-.7);board(tree(A),.62,.98,top(2),-.76);board(tree(PK),.85,.3,h(.3,-.74),-.74);solid(.3,-.74,.12,.1);
    const weed=(cs)=>paint(12,30,p=>{for(const[b,l,f]of[[3,22,0],[6,29,1.4],[9,18,2.6]])for(let y=0;y<l;y++){const x=b+Math.sin(y*.32+f)*1.8;p(x,29-y,cs[y%5===0?2:1]);p(x+1,29-y,cs[0]);if(y%4===1){p(x-1,29-y,cs[2]);p(x+2,29-y-1,cs[1]);}}});
    for(const[x,z,s,c]of[[1.38,.3,1,TE],[1.22,.42,.75,['#4a2f7a','#7a55c8','#b89cff']],[-1.36,.55,.9,TE],[.1,-.45,.6,TE],[-.25,.72,.5,['#7a2f3a','#e0563f','#ffa066']],[.62,.62,.55,TE]])board(weed(c),s,x,h(x,z),z,.09);
    const flower=c=>paint(9,10,p=>{for(let y=4;y<10;y++)p(4,y,'#3f7d4a');p(3,7,'#5aa558');p(5,6,'#5aa558');for(const[x,y]of[[3,2],[5,2],[4,1],[4,3],[3,3],[5,3],[3,1],[5,1]])p(x,y,c);p(4,2,'#fff3b0');});
    for(let i=0;i<15;i++){const[x,z]=spot(-1.3,1.3,-.1,.85,.04);board(flower(['#ff8fb0','#ffe06a','#ffffff','#9fc4ff'][i%4]),.8,x,h(x,z),z);}for(let i=0;i<5;i++)board(flower(['#ffffff','#ffd06a'][i%2]),.7,-1.3+i*.13,top(0),-.2-R(.2));
    // maison aux fenêtres allumées
    const H=new THREE.Group();H.position.set(.72,h(.72,-.05)-.01,-.1);H.rotation.y=-.35;group.add(H);solid(.72,-.1,.3,-.12);box(.46,.09,.4,ms,null,0,0,0,H);box(.42,.3,.36,mw,null,0,.08,0,H);
    const pr=new THREE.BufferGeometry(),rw=.29,rd=.235,ry=.3;{const v=[-rw,0,rd,rw,0,rd,rw,ry,0,-rw,ry,0, rw,0,-rd,-rw,0,-rd,-rw,ry,0,rw,ry,0],u=[];for(let i=0;i<2;i++)u.push(0,0,.58/PXL/32,0,.58/PXL/32,.38/PXL/32,0,.38/PXL/32);pr.setAttribute('position',new THREE.Float32BufferAttribute(v,3));pr.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));pr.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);const f=pr.toNonIndexed();f.computeVertexNormals();mr.side=THREE.DoubleSide;const o=new THREE.Mesh(f,mr);o.position.y=.37;o.castShadow=o.receiveShadow=true;H.add(o);
      const s=new THREE.Shape([new V2(-.18,0),new V2(.18,0),new V2(0,.23)]);for(const e of[-.205,.205]){const q=new THREE.Mesh(new THREE.ShapeGeometry(s),(()=>{const m=M(wood);m.side=THREE.DoubleSide;return m;})());q.position.set(e,.37,0);q.rotation.y=Math.PI/2;H.add(q);}}
    box(.07,.24,.07,ms,null,.13,.48,-.06,H);box(.1,.17,.02,mb,null,-.09,.08,.18,H);const lit=wet(new THREE.MeshBasicMaterial({color:0xffc45e}));lit.color.multiplyScalar(2.1);const wn=(x,y,z,r)=>{const o=new THREE.Mesh(join([-1,1].flatMap(a=>[-1,1].map(b=>put(new THREE.PlaneGeometry(.036,.045),a*.022,b*.027,0)))),lit);o.position.set(x,y,z);o.rotation.y=r;H.add(o);};wn(.09,.235,.182,0);wn(.212,.23,.04,Math.PI/2);wn(-.212,.23,.0,-Math.PI/2);wn(.0,.47,.06,0);
    // pont de pierre
    const Br=new THREE.Group();Br.position.set(-.12,h(-.1,.25)-.02,.3);Br.rotation.y=.25;group.add(Br);solid(-.12,.3,.12,-.55);for(let i=0;i<13;i++){const u=(i+.5)/13,x=lerp(-.42,.42,u),y=.2*Math.sin(u*Math.PI);box(.068,.075,.24,ms,null,x,y,0,Br);for(const z of[-.115,.115])if(i%2===0)box(.05,.07,.035,ms,null,x,y+.07,z,Br);}for(const e of[-1,1])box(.12,.12,.26,ms,null,e*.44,-.05,0,Br);
    // réverbères et halo
    const halo=canvasTex(32,32,g=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++){const d=Math.hypot(x-15.5,y-15.5)/16,a=Math.max(0,1-d);g.fillStyle=`rgba(255,196,110,${Math.floor(a*a*7)/7*.8})`;g.fillRect(x,y,1,1);}});halo.magFilter=THREE.NearestFilter;
    for(const[x,z,y]of[[-.62,.42],[.36,.12],[1.22,-.38,top(2)],[-.72,-.22,top(0)]]){const G=new THREE.Group();G.position.set(x,(y??h(x,z))-.01,z);group.add(G);box(.03,.3,.03,mb,null,0,0,0,G);box(.09,.02,.09,mb,null,0,.29,0,G);box(.09,.02,.09,mb,null,0,.4,0,G);const l=new THREE.Mesh(new THREE.BoxGeometry(.065,.09,.065),lit);l.position.y=.355;G.add(l);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.65}));s.position.y=.355;s.scale.setScalar(.55);s.renderOrder=2;G.add(s);ticks.push(t=>{s.material.opacity=.55+.12*Math.sin(t*5+x*9);});}
    // tonneaux, caisses, ruines
    for(const[x,z,s,a]of[[.4,.42,.12,.3],[.5,.36,.1,.9],[.43,.4,.09,.1,.11]])box(s,s,s,mb,null,x,h(x,z)-.01+(s===.09?.12:0),z).rotation.y=a;for(const[x,z,H]of[[-.18,-.34,.52],[.12,-.2,.24],[-1.36,.1,.34]]){box(.13,.05,.13,ms,null,x,h(x,z)-.01,z);box(.085,H,.085,ms,null,x,h(x,z)+.03,z);if(H>.3)box(.13,.05,.13,ms,null,x,h(x,z)+H+.03,z);solid(x,z,.08,h(x,z)+H);}
    for(const o of group.children)if(!o.userData.stretch&&o.userData.ax===undefined)plate.forEach(([x,z,w,,d])=>{if(Math.abs(o.position.x-x)<w/2+.03&&Math.abs(o.position.z-z)<d/2+.03&&o.position.y>-.5)o.userData.ax=x;});fall.userData.ax=pool.userData.ax=-1.06;fall.userData.solo=pool.userData.solo=true;
    ticks.push(t=>{const c=env.cam();for(const[o,s,p]of boards){const k=D0(o);o.rotation.y=Math.atan2(c.x-k.x,c.z-k.z);if(s)o.rotation.z=Math.round(Math.sin(t*1.3+p)*3)/3*s;}});const D0=o=>({x:o.position.x*o.parent.scale.x,z:o.position.z*o.parent.scale.z});
    vents.push([.86,.02,-.17]);vents.push([-.3,h(-.3,.5)+.02,.5]);
  }

  if(kind==='briques'){
    // pas de la grille : un tenon tous les .1 ; une plaque fait .04 de haut, une brique .12
    const P=.1,HP=.04,maigre=env.maigre=[];group.userData.brick=true;
    const cham=(w,H,d,c=.007)=>{const x=w/2-.0012,z=d/2-.0012,X=x-c,Z=z-c,h0=H-c,p=[],q=(...v)=>{const[a,b,e,f]=v;p.push(...a,...b,...e,...a,...e,...f);};q([-X,H,Z],[X,H,Z],[X,H,-Z],[-X,H,-Z]);q([-X,h0,z],[X,h0,z],[X,H,Z],[-X,H,Z]);q([X,h0,-z],[-X,h0,-z],[-X,H,-Z],[X,H,-Z]);q([x,h0,Z],[x,h0,-Z],[X,H,-Z],[X,H,Z]);q([-x,h0,-Z],[-x,h0,Z],[-X,H,Z],[-X,H,-Z]);q([-X,0,z],[X,0,z],[X,h0,z],[-X,h0,z]);q([X,0,-z],[-X,0,-z],[-X,h0,-z],[X,h0,-z]);q([x,0,Z],[x,0,-Z],[x,h0,-Z],[x,h0,Z]);q([-x,0,-Z],[-x,0,Z],[-x,h0,Z],[-x,h0,-Z]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;};
    const disc=(a,b,H,n)=>mergeGeometries([bare(new THREE.CylinderGeometry(a,b,H,n,1,true).translate(0,H/2,0)),bare(new THREE.CircleGeometry(a,n).rotateX(-Math.PI/2).translate(0,H,0))]),studG=()=>disc(.0295,.0305,.02,11);
    const gl=(o={},w={})=>wet(new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.17,...o}),{rt:1,rough:.1,gi:.75,...w});
    const mats={plastic:gl({vertexColors:true}),gold:gl({color:0xffc23a,metalness:1,roughness:.16},{metal:1,rough:.12}),chrome:gl({color:0xffffff,metalness:1,roughness:.03},{metal:1,rough:0}),clear:gl({vertexColors:true},{glass:1}),glow:(()=>{const m=wet(new THREE.MeshBasicMaterial({vertexColors:true}));m.color.multiplyScalar(3.4);return m;})()},plasticI=gl(),clearI=gl({},{glass:1}),glowI=(()=>{const m=wet(new THREE.MeshBasicMaterial({color:0xffffff}));m.color.multiplyScalar(3.4);return m;})();
    const instM={plastic:plasticI,gold:mats.gold,chrome:mats.chrome,clear:clearI,glow:glowI},sg=studG();
    // un modèle = une liste de briques ; les tenons couverts par une autre brique disparaissent
    const model=(x,z,ry,f,o={})=>{const G=new THREE.Group();G.position.set(x,o.y??h(x,z),z);G.rotation.y=ry;group.add(G);const L=[],occ=new Set();
      f((X,Y,Z,w,d,H,c,m='plastic',k={})=>{L.push({X,Y,Z,w,d,H,c,m,...k});for(let i=0;i<w;i++)for(let j=0;j<d;j++)for(let y=0;y<H;y++)occ.add((X+i)+'|'+(Y+y)+'|'+(Z+j));});
      const by={},st={};for(const b of L){const g=b.round?bare(put(new THREE.CylinderGeometry(b.w*P/2*(b.top??.96),b.w*P/2*.96,b.H*HP-.002,b.w>1?28:18),0,b.H*HP/2,0)):cham(b.w*P,b.H*HP,b.d*P);if(b.round)g.deleteAttribute('uv');(by[b.m]??=[]).push(tint(put(g,(b.X+b.w/2)*P,b.Y*HP,(b.Z+b.d/2)*P),b.c));if(b.flat)continue;for(let i=0;i<b.w;i++)for(let j=0;j<b.d;j++)if(!occ.has((b.X+i)+'|'+(b.Y+b.H)+'|'+(b.Z+j))){if(b.round&&b.w>2&&Math.hypot(i+.5-b.w/2,j+.5-b.d/2)>b.w/2-.35)continue;(st[b.m]??=[]).push([(b.X+i+.5)*P,(b.Y+b.H)*HP,(b.Z+j+.5)*P,b.c]);}}
      for(const m in by){const q=new THREE.Mesh(mergeGeometries(by[m]),mats[m]);q.castShadow=m!=='glow';q.receiveShadow=true;G.add(q);}
      for(const m in st){const q=new THREE.InstancedMesh(sg,instM[m],st[m].length),d=new THREE.Object3D(),c=new THREE.Color();st[m].forEach(([a,b,e,k],i)=>{d.position.set(a,b,e);d.updateMatrix();q.setMatrixAt(i,d.matrix);q.setColorAt(i,c.set(m==='gold'||m==='chrome'?0xffffff:k));});q.castShadow=false;q.receiveShadow=true;q.computeBoundingSphere();maigre.push(q);G.add(q);}
      return G;};
    env.brick={model,mats,P,HP};
    const RED=0xd01a12,BLU=0x0a55c4,YEL=0xffc400,GRN=0x1f9a3c,LIM=0x9ccc1f,WHT=0xf4f4f0,GRY=0x9aa1a6,DGR=0x565d63,BLK=0x14161a,ORG=0xff7300,PNK=0xff7fb0,TAN=0xe2c994,BRN=0x6b3a1f,AZU=0x37b6f0;
    // relief en escalier de plaques
    const raw0=(x,z)=>.13+.05*noise(x*1.5+4,z*1.6)+.12*smooth(.1,-.8,z)+.09*smooth(.95,1.4,Math.abs(x)),patio=(x,z)=>x>-.36&&x<.56&&z>-.16&&z<.52,h=(x,z)=>-.93+(patio(x,z)?.12:Math.round(raw0(x,z)/HP)*HP);floor=h;
    solid(-1.0,-.42,.26,.25);solid(-.28,-.62,.2,.0);solid(1.05,-.48,.3,.35);solid(.62,-.62,.16,-.05);solid(-1.12,.38,.18,-.45);solid(1.05,.34,.22,-.48);solid(.08,.14,.17,-.42);solid(-.62,.02,.1,-.2);
    // grande arche et vitrail
    model(-1.0,-.42,.3,b=>{for(let y=0;y<6;y++){const c=y%2?GRY:0xb9bfc3;b(-3,y*3,-1,2,2,3,c);b(1,y*3,-1,2,2,3,c);}b(-3,18,-1,6,2,3,DGR);b(-2,21,-1,4,2,3,GRY);b(-1,24,-1,2,2,1,BLU);for(let y=0;y<6;y++)for(let i=0;i<2;i++)b(-1+i,y*3,0,1,1,3,[0x2fd0ff,0xff3b5c,0xffd23a,0x54e07a][(i+y*3)%4],'clear',{flat:true});b(-3,24,0,1,1,3,YEL);b(2,24,0,1,1,3,YEL);b(-3,27,0,1,1,2,0xffb02e,'glow',{round:true,top:.5});b(2,27,0,1,1,2,0xffb02e,'glow',{round:true,top:.5});});
    // coraux de briques rondes
    const cor=(x,z,c,n,k)=>{seed=k;model(x,z,R(TAU),b=>{for(const[i,j]of[[0,0],[1,0],[0,1],[-1,0],[1,1],[0,-1]].slice(0,n)){const H=2+Math.floor(R(5));for(let y=0;y<H;y++)b(i,y*3,j,1,1,3,y%2?c:new THREE.Color(c).offsetHSL(0,0,.07).getHex(),'plastic',{round:true});b(i,H*3,j,1,1,2,i%2?0xff5a3c:0xffd36a,R()<.4?'glow':'plastic',{round:true,top:.62});}});};
    cor(-.28,-.62,RED,6,41);cor(.62,-.62,ORG,5,77);cor(1.36,.12,PNK,4,15);cor(-1.4,-.02,0x8a3fd0,4,93);seed=21;
    // tour rouge et tour verte : leur couleur déteint sur les voisines
    model(1.05,-.48,-.25,b=>{for(let y=0;y<8;y++)b(-2+(y%2),y*3,-2,3,3,3,y%2?RED:0xe02a1e);b(-2,24,-2,4,4,1,WHT);b(-1,25,-1,2,2,3,0x2fd0ff,'clear');b(-1,28,-1,2,2,1,YEL);for(let y=0;y<5;y++)b(2,y*3,-1,2,2,3,y%2?GRN:0x27ab48);b(2,15,-1,2,2,1,WHT);b(2,16,-1,1,1,2,0x54ff8a,'glow',{round:true});});
    // plantes de plaques croisées
    const pl=(x,z,n,c)=>model(x,z,.4*n,b=>{for(let i=0;i<n;i++){b(0,i*2,0,1,1,1,BRN,'plastic',{round:true,flat:true});i%2?b(-1,i*2+1,0,3,1,1,i%4===1?c:LIM):b(0,i*2+1,-1,1,3,1,i%4===0?c:GRN);}b(0,n*2,0,1,1,2,PNK,'plastic',{round:true,top:.6});});pl(-.62,.02,8,GRN);pl(1.4,-.72,13,GRN);pl(-1.42,-.72,14,LIM);pl(.28,-.76,9,GRN);pl(-1.38,.62,6,LIM);
    // coffre et lingots
    model(-1.12,.38,.55,b=>{b(-2,0,-1,4,3,1,DGR);b(-2,1,-1,4,3,3,BRN);b(-2,4,-1,4,1,3,BRN);b(-1,4,0,2,2,1,0,'gold');b(-1,5,1,1,1,1,0,'gold',{round:true});b(0,5,0,1,1,1,0,'gold',{round:true});b(0,1,2,1,1,2,0,'gold',{flat:true});});
    model(1.05,.34,-.4,b=>{for(let y=0;y<4;y++)b(-2+Math.ceil(y/2),y*2,-2+Math.ceil(y/2),4-y,4-y,2,0,'gold',{flat:y<3});});
    // la sphère chromée et la sphère de verre des démonstrations de lancer de rayons
    const ped=model(.08,.14,0,b=>{b(-1,0,-1,2,2,3,BLK,'plastic',{flat:true});},{y:-.81});const ball=new THREE.Mesh(new THREE.SphereGeometry(.15,48,32),mats.chrome);ball.position.set(0,.27,0);ball.castShadow=true;ped.add(ball);const gb=new THREE.Mesh(new THREE.SphereGeometry(.09,36,26),gl({color:0xbff0ff},{glass:1}));gb.castShadow=true;gb.position.set(-.3,.09,.2);ped.add(gb);
    // lampes : de la vraie surintensité, pour l'éblouissement
    const lampB=(x,z,c)=>model(x,z,0,b=>{b(0,0,0,1,1,3,BLK);b(0,3,0,1,1,3,DGR,'plastic',{round:true});b(0,6,0,1,1,3,DGR,'plastic',{round:true});b(0,9,0,1,1,3,c,'glow',{round:true,flat:true});b(0,12,0,1,1,1,BLK);});lampB(-.5,.42,0xffa63a);lampB(.72,.2,0x3fb4ff);lampB(-.62,-.42,0xff4fa0);
    for(let i=0;i<9;i++){const[x,z]=spot(-1.35,1.35,-.3,.85,.1);if(patio(x,z))continue;model(x,z,R(TAU),b=>{const c=[RED,BLU,YEL,WHT,ORG,AZU][i%6];b(0,0,0,1+i%3,1,i%2?3:1,c);});}
    // sol et surface de l'eau : posés à la taille exacte du bac
    const blk=cham(P,.2,P,.006),flatG=disc(.034,.036,.022,6),tile=mergeGeometries([cham(P,.02,P,.005),flatG].map(g=>{g.deleteAttribute('uv');return g;}));let made=null;const wm=wet(new THREE.MeshPhysicalMaterial({color:0x3fb8ff,transparent:true,opacity:.62,roughness:.08,side:THREE.DoubleSide}),{wave:true,rt:1,rough:.05,gi:.3});
    const surfG=env.surfG=new THREE.Group();env.fit=(D,L,extX,frontZ,tank)=>{const key=D.n+(D.wide?'w':'');tank.add(surfG);if(made===key)return;made=key;group.children.filter(o=>o.userData.sol).forEach(o=>{group.remove(o);o.dispose();});surfG.clear();const A=[],T=[],S=[],W=[],col=new THREE.Color(),d=new THREE.Object3D(),mx=Math.ceil(1.75*D.rx/P);
      for(let j=-11;j<=13;j++)for(let i=-mx;i<=mx;i++){const x=(i+.5)*P,z=(j+.5)*P,X=x*D.k,Z=z*D.kz+D.oz,bx=x/D.rx;if(Math.abs(X)>extX(clamp(Z,D.lo[2]+.05,D.hi[2]-.2),-.7)-.03||Z<D.lo[2]+.06||Z>frontZ(X,-.7)-.05)continue;const y=h(bx,z),pt=patio(bx,z),n=noise(bx*2.1+3,z*2.1)+.3*h3(i,j,2);const c=pt?((i+j)&1?0x0d0f13:0x1b1e25):n>.5?0x2fa84a:n>.38?0x57bd4a:h3(i,j,5)>.9?0xf0dcae:h3(i,j,7)>.85?0xcdb27c:0xe2c994;A.push([x,y-.2,z,c]);if(!pt)S.push([x,y,z,c]);}
      const mk=(geo,m,l,par,cast)=>{const o=new THREE.InstancedMesh(geo,m,l.length);l.forEach(([x,y,z,c],i)=>{d.position.set(x,y,z);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,col.set(c));});o.receiveShadow=true;o.castShadow=cast;o.frustumCulled=false;o.userData.sol=true;par.add(o);return o;};mk(blk,plasticI,A,group,false);maigre.push(mk(sg,plasticI,S,group,false));
      const q=.105;for(let j=-20;j<=24;j++)for(let i=-40;i<=40;i++){const x=(i+.5)*q,z=(j+.5)*q;if(z<D.lo[2]+.07||z>frontZ(x,L)-.04||Math.abs(x)>extX(clamp(z,D.lo[2]+.05,D.hi[2]-.2),L)-.05)continue;W.push([x,L-.02,z,h3(i,j,3)>.8?0x7fd6ff:h3(i,j,4)>.75?0xffffff:0x4fc0ff]);}const w=mk(tile,wm,W,surfG,false);w.renderOrder=4;};
    vents.push([-.98,-.1,-.42]);vents.push([.9,h(.9,.6)+.03,.6]);
  }
  return{group,solids,floor,vents,loose,flat:kind==='hd2d',fit:env.fit,surf:env.surfG,brick:env.brick,maigre:env.maigre,tick:(t,dt,a)=>ticks.forEach(f=>f(t,dt,a))};
}
