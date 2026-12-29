// La grille du haut-parleur : une myriade de trous bien rangés autour de Bullovision, entre le compteur et le bouton. Dessous, le nom de l'aquarium.
// Chaque aquarium a son motif : flocons à Noël, pétales à Sakura, ruche dans l'Espace…
import * as THREE from 'three';
import {canvasTex} from './decor.js';
const TAU=Math.PI*2,V=THREE.Vector3;
const forme=pts=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new THREE.ShapeGeometry(s,3);};
const etoile=(r,n,k,f=0)=>forme([...Array(n*2)].map((_,i)=>{const a=i/n*Math.PI+Math.PI/2+f,q=i%2?r*k:r;return[Math.cos(a)*q,Math.sin(a)*q];}));
const fleur=r=>forme([...Array(30)].map((_,i)=>{const a=i/30*TAU+Math.PI/2,q=r*(.62+.38*Math.abs(Math.cos(a*2.5-Math.PI*1.25)));return[Math.cos(a)*q,Math.sin(a)*q];}));
const barre=(w,h)=>{const q=Math.min(w,h),p=[],n=5;for(const[sx,sy,a0]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=n;i++){const a=(a0+i/n)*Math.PI/2;p.push([sx*(w-q)+Math.cos(a)*q,sy*(h-q)+Math.sin(a)*q]);}return forme(p);};
// motif, écart entre les trous, forme, demi-largeur et demi-hauteur d'un trou
const MOTIFS={
  nature:['quinconce',.066,()=>new THREE.CircleGeometry(.021,12),.022,.022],
  jouet:['contours',.074,()=>new THREE.CircleGeometry(.024,14),.025,.025],
  neon:['lignes',.05,()=>barre(.036,.0095),.037,.01],
  noel:['quinconce',.086,()=>etoile(.035,6,.42),.036,.036],
  abysses:['quinconce',.078,()=>new THREE.CircleGeometry(.027,14),.028,.028],
  sakura:['quinconce',.086,()=>fleur(.034),.035,.035],
  espace:['quinconce',.07,()=>new THREE.CircleGeometry(.03,6,Math.PI/6),.031,.031],
  atlantide:['vagues',.064,()=>new THREE.CircleGeometry(.02,12),.021,.021],
  hd2d:['carre',.062,()=>new THREE.PlaneGeometry(.038,.038),.02,.02],
  briques:['fentes',.062,()=>barre(.0125,.046),.013,.047]};
// distance signée au bord d'un rectangle arrondi : négative dedans
const rond=(x,y,w,h,r)=>{const a=Math.abs(x)-w+r,b=Math.abs(y)-h+r;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-r;};
/* Le panneau est un rectangle arrondi, le mot un rectangle arrondi plus petit au milieu. L'écart est ajusté pour que rangées et
   colonnes tombent juste d'un bord à l'autre : le motif est symétrique, sans trou orphelin ni bande vide. */
function places(motif,pas,P,C,rx,ry){const L=[],W=P.w-rx,H=P.h-ry,ok=(x,y)=>{if(rond(x,y,W+.001,H+.001,Math.min(.07,H*.4))<=0&&rond(x,y,C.w+rx,C.h+ry,Math.min(.07,C.h))>=0)L.push([x,y]);};
  if(motif==='contours'){for(let k=0;k<40;k++){const d=rx+.006+k*pas,w=C.w+d,h=C.h+d,r=Math.min(.07,C.h)+d;if(w>W*1.6&&h>H*1.6)break;const a=2*(w-r),b=2*(h-r),q=r*Math.PI/2,T=2*(a+b)+4*q,n=Math.round(T/pas/4)*4;
      for(let i=0;i<n;i++){let t=(i+.5)/n*T-a/2;if(t<0)t+=T;let x,y;const c=[[a,(u)=>[-a/2+u,h]],[q,u=>[a/2+Math.sin(u/r)*r,b/2+Math.cos(u/r)*r]],[b,u=>[w,b/2-u]],[q,u=>[a/2+Math.cos(u/r)*r,-b/2-Math.sin(u/r)*r]],[a,u=>[a/2-u,-h]],[q,u=>[-a/2-Math.sin(u/r)*r,-b/2-Math.cos(u/r)*r]],[b,u=>[-w,-b/2+u]],[q,u=>[-a/2-Math.cos(u/r)*r,b/2+Math.sin(u/r)*r]]];t=(t+a/2)%T;for(const[l,f]of c){if(t<=l){[x,y]=f(t);break;}t-=l;}if(x===undefined)continue;if(rond(x,y,W+.001,H+.001,.07)<=0)L.push([x,y]);}}return L;}
  const px={lignes:pas*2}[motif]||pas,py={quinconce:pas*.866,vagues:pas*.92,fentes:pas*2.05}[motif]||pas,dec=motif==='quinconce'||motif==='lignes',nx=Math.max(3,Math.round(2*W/px)),dx=2*W/nx;let ny=Math.max(2,Math.round(2*H/py));if(dec&&ny%2)ny++;const dy=2*H/ny;
  for(let j=0;j<=ny;j++){const o=dec&&j%2?.5:0;for(let i=0;i<=nx-2*o;i++){const x=-W+(i+o)*dx,y=-H+j*dy;ok(x,motif==='vagues'?y+Math.sin(x*7)*.014*(1-Math.abs(y)/H):y);}}return L;}
const FONTE='600 150px Fredoka,ui-rounded,sans-serif';
// Bullovision en lettres de métal rapportées, et le nom de l'aquarium dessous, plus petit
const CW=1024,CH=350,bloc=k=>[k*.84,k*CH/CW*.72];// part du dessin vraiment occupée par les deux lignes
export const enseignes=[];
function peins(g,w,h,ink,glow,sous){g.clearRect(0,0,w,h);const c=new THREE.Color(ink),m=(q,v)=>'#'+c.clone().lerp(new THREE.Color(q),v).getHexString();
  const ligne=(t,y,px,max,fort)=>{g.save();g.font=FONTE.replace('150px',px+'px');g.textAlign='center';g.textBaseline='middle';if('letterSpacing'in g)g.letterSpacing=fort?'0px':'5px';const k=Math.min(1,max/g.measureText(t).width),e=px/150;g.translate(w/2,y);g.scale(k,k);
    if(glow){g.shadowColor=fort?glow:'#14d9ff';g.shadowBlur=30*e+6;g.fillStyle=ink;g.fillText(t,0,0);g.fillText(t,0,0);}
    else{g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=9*e+2;g.shadowOffsetY=8*e;g.fillStyle=m('#000000',.45);g.fillText(t,0,5*e);g.shadowColor='transparent';for(let i=Math.ceil(5*e);i>0;i--)g.fillText(t,0,i);const d=g.createLinearGradient(0,-62*e,0,58*e);d.addColorStop(0,m('#ffffff',.55));d.addColorStop(.42,ink);d.addColorStop(1,m('#000000',.22));g.fillStyle=d;g.fillText(t,0,0);if(fort){g.globalAlpha=.5;g.lineWidth=2;g.strokeStyle=m('#ffffff',.7);g.strokeText(t,0,-1);}}
    g.restore();};
  ligne('Bullovision',116,160,w*.84,true);ligne(sous,258,112,w*.72,false);}
export function nomTex(ink,glow,sous=''){const t=canvasTex(CW,CH,(g,w,h)=>peins(g,w,h,ink,glow,sous));enseignes.push(()=>{peins(t.image.getContext('2d'),CW,CH,ink,glow,sous);t.needsUpdate=true;});return t;}
/* zone : le panneau, entre le compteur et le bouton ; z(x,y) la façade */
export function makeGrille({par,zone,z,fin}){const faits=new Map();let vu=null;
  const PAN={x:(zone.x0+zone.x1)/2,y:(zone.y0+zone.y1)/2,w:(zone.x1-zone.x0)/2,h:(zone.y1-zone.y0)/2},nw=Math.min(PAN.w*2*(PAN.w>.62?.8:1.13),PAN.h*2*(PAN.w>PAN.h*3?2.45:1.75),1.6),nh=nw*CH/CW,[bw,bh]=bloc(nw),CAR={w:bw/2+.045,h:bh/2+.03};
  const g=new THREE.PlaneGeometry(nw,nh,28,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,z(PAN.x+p.getX(i),PAN.y+p.getY(i))-z(PAN.x,PAN.y)+.014);
  const mot=new THREE.Mesh(g);mot.position.set(PAN.x,PAN.y,z(PAN.x,PAN.y));par.add(mot);
  function fais(id,m){const[motif,pas0,geo,rx,ry]=MOTIFS[id]||MOTIFS.nature,L=places(motif,pas0*(fin<1?1.15:1)*(PAN.w>.9?1.12:1),PAN,CAR,rx,ry).map(([x,y])=>[x+PAN.x,y+PAN.y]);
    const base=geo(),neon=id==='neon',trou=new THREE.Color(neon?0xffffff:m.dark.color).multiplyScalar(neon?1:.55),clair=new THREE.Color(m.body.map?0xb98a58:m.face.color).lerp(new THREE.Color(0xffffff),.35);
    // chaque trou : un fond sombre, et la lumière du haut qui accroche sa lèvre du bas
    const levre=base.clone().scale(1.2,1.2,1).translate(0,-ry*.13,-.0022),out=new THREE.BufferGeometry(),n0=levre.attributes.position.count,n1=base.attributes.position.count,PO=new Float32Array((n0+n1)*3),N=new Float32Array((n0+n1)*3),C=new Float32Array((n0+n1)*3);
    PO.set(levre.attributes.position.array);PO.set(base.attributes.position.array,n0*3);for(let i=0;i<n0+n1;i++){N[i*3+2]=1;const c=i<n0&&!neon?clair:trou;C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;}
    out.setAttribute('position',new THREE.BufferAttribute(PO,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));out.setAttribute('color',new THREE.BufferAttribute(C,3));out.setIndex([...(neon?[]:levre.index.array),...[...base.index.array].map(i=>i+n0)]);
    const mat=neon?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.5}),o=new THREE.InstancedMesh(out,mat,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),k=new V(),n=new V(),av=new V(0,0,1),e=.02,A=new THREE.Color(0x14d9ff),B=new THREE.Color(0xff2a9d),c=new THREE.Color();
    L.forEach(([x,y],i)=>{n.set(-(z(x+e,y)-z(x-e,y))/(2*e),-(z(x,y+e)-z(x,y-e))/(2*e),1).normalize();q.setFromUnitVectors(av,n);k.set(1,1,1);o.setMatrixAt(i,M.compose(new V(x,y,z(x,y)).addScaledVector(n,.006),q,k));if(neon)o.setColorAt(i,c.lerpColors(A,B,(x-zone.x0)/(zone.x1-zone.x0)).multiplyScalar(1.15));});
    o.frustumCulled=false;par.add(o);return o;}
  return{mot,vus:()=>[mot,vu].filter(Boolean),montre(id,m){if(vu)vu.visible=false;if(!faits.has(id))faits.set(id,fais(id,m));vu=faits.get(id);vu.visible=true;mot.visible=!!m.plate;if(m.plate)mot.material=m.plate;return vu;},
    // les lettres changent quand la police arrive : seul le dessin est refait, les trous ne bougent pas
    refais(id,m){return this.montre(id,m);}};}
