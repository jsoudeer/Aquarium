// La grille du haut-parleur : une myriade de trous sur tout le bas de la façade, contournant le nom, le compteur et le bouton.
// Chaque aquarium a son motif : flocons à Noël, pétales à Sakura, ruche dans l'Espace…
import * as THREE from 'three';
import {canvasTex} from './decor.js';
const TAU=Math.PI*2,V=THREE.Vector3;
const forme=pts=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new THREE.ShapeGeometry(s,3);};
const etoile=(r,n,k,f=0)=>forme([...Array(n*2)].map((_,i)=>{const a=i/n*Math.PI+Math.PI/2+f,q=i%2?r*k:r;return[Math.cos(a)*q,Math.sin(a)*q];}));
const fleur=r=>forme([...Array(30)].map((_,i)=>{const a=i/30*TAU+Math.PI/2,q=r*(.62+.38*Math.abs(Math.cos(a*2.5-Math.PI*1.25)));return[Math.cos(a)*q,Math.sin(a)*q];}));
const barre=(w,h)=>{const q=Math.min(w,h),p=[],n=5;for(const[sx,sy,a0]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=n;i++){const a=(a0+i/n)*Math.PI/2;p.push([sx*(w-q)+Math.cos(a)*q,sy*(h-q)+Math.sin(a)*q]);}return forme(p);};
// motif, écart entre les trous, forme, rayon pris par un trou
const MOTIFS={
  nature:['quinconce',.082,()=>new THREE.CircleGeometry(.025,12),.027],
  jouet:['cercles',.088,()=>new THREE.CircleGeometry(.028,14),.03],
  neon:['lignes',.06,()=>barre(.042,.011),.044],
  noel:['quinconce',.112,()=>etoile(.044,6,.42),.046],
  abysses:['quinconce',.096,()=>new THREE.CircleGeometry(.033,14),.036],
  sakura:['quinconce',.112,()=>fleur(.043),.045],
  espace:['quinconce',.084,()=>new THREE.CircleGeometry(.036,6,Math.PI/6),.038],
  atlantide:['vagues',.08,()=>new THREE.CircleGeometry(.024,12),.026],
  hd2d:['carre',.076,()=>new THREE.PlaneGeometry(.046,.046),.034],
  briques:['fentes',.08,()=>barre(.016,.07),.07]};
function places(motif,pas,B){const L=[],{x0,x1,y0,y1,cx,cy}=B;
  if(motif==='cercles'){L.push([cx,cy,1]);for(let r=pas;r<Math.hypot(x1-x0,y1-y0);r+=pas){const n=Math.round(TAU*r/pas);for(let i=0;i<n;i++)L.push([cx+Math.cos(i/n*TAU)*r,cy+Math.sin(i/n*TAU)*r,1]);}return L;}
  const px={quinconce:pas,vagues:pas,carre:pas,lignes:pas*2,fentes:pas}[motif],py={quinconce:pas*.866,vagues:pas*.92,carre:pas,lignes:pas,fentes:pas*2.3}[motif],nj=Math.ceil((y1-y0)/py/2)+1,ni=Math.ceil((x1-x0)/px/2)+1;
  for(let j=-nj;j<=nj;j++)for(let i=-ni;i<=ni;i++){const dec=(motif==='quinconce'||motif==='lignes')&&j%2?.5:0;L.push([cx+(i+dec)*px,cy+j*py+(motif==='vagues'?Math.sin((i+dec)*px*7)*.028:0),1]);}return L;}
const FONTE='600 150px Fredoka,ui-rounded,sans-serif';
// le nom en lettres de métal rapportées : ombre portée, tranche, reflet du dessus
export function enseigne(ink,glow){return canvasTex(1024,232,(g,w,h)=>peins(g,w,h,ink,glow));}
export const enseignes=[];
function peins(g,w,h,ink,glow){g.clearRect(0,0,w,h);g.font=FONTE;g.textAlign='center';g.textBaseline='middle';const y=h/2+8,t='Bullovision',k=Math.min(1,(w-40)/g.measureText(t).width);g.save();g.translate(w/2,y);g.scale(k,k);
  const c=new THREE.Color(ink),m=(q,v)=>'#'+c.clone().lerp(new THREE.Color(q),v).getHexString();
  if(glow){g.shadowColor=glow;g.shadowBlur=30;g.fillStyle=ink;g.fillText(t,0,0);g.fillText(t,0,0);}
  else{g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=9;g.shadowOffsetY=8;g.fillStyle=m('#000000',.45);g.fillText(t,0,5);g.shadowColor='transparent';for(let i=5;i>0;i--)g.fillText(t,0,i);const d=g.createLinearGradient(0,-62,0,58);d.addColorStop(0,m('#ffffff',.55));d.addColorStop(.42,ink);d.addColorStop(1,m('#000000',.22));g.fillStyle=d;g.fillText(t,0,0);g.globalAlpha=.5;g.lineWidth=2;g.strokeStyle=m('#ffffff',.7);g.strokeText(t,0,-1);}
  g.restore();}
export function nomTex(ink,glow){const t=enseigne(ink,glow);enseignes.push(()=>{peins(t.image.getContext('2d'),t.image.width,t.image.height,ink,glow);t.needsUpdate=true;});return t;}
// quels points tombent sur les lettres ? on lit le mot dessiné, un peu épaissi
function masque(){const c=document.createElement('canvas');c.width=256;c.height=58;const g=c.getContext('2d',{willReadFrequently:true});g.scale(.25,.25);peins(g,1024,232,'#ffffff');const d=g.getImageData(0,0,256,58).data;return(u,v,ru,rv)=>{for(let a=0;a<14;a++){const k=a?1:0,x=Math.round((u+Math.cos(a/13*TAU)*ru*k)*256),y=Math.round((v+Math.sin(a/13*TAU)*rv*k)*58);if(x>=0&&y>=0&&x<256&&y<58&&d[(y*256+x)*4+3]>70)return true;}return false;};}
/* zone : bornes et centre ; libre(x,y,r) dit si un trou tient là ; z(x,y) la façade ; nom : centre et taille du mot */
export function makeGrille({par,zone,libre,z,nom,fin}){const faits=new Map();let vu=null;
  const g=new THREE.PlaneGeometry(nom.w,nom.h,28,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,z(nom.x+p.getX(i),nom.y+p.getY(i))-z(nom.x,nom.y)+.014);
  const mot=new THREE.Mesh(g);mot.position.set(nom.x,nom.y,z(nom.x,nom.y));par.add(mot);
  function fais(id,m){const[motif,pas0,geo,r]=MOTIFS[id]||MOTIFS.nature,pas=pas0*(fin<1?1.18:1),dans=masque(),L=[];
    for(const[x,y]of places(motif,pas,zone)){if(!libre(x,y,r))continue;const u=(x-nom.x)/nom.w+.5,v=.5-(y-nom.y)/nom.h;if(u>-.05&&u<1.05&&v>-.2&&v<1.2&&dans(u,v,(r+.018)/nom.w,(r+.018)/nom.h))continue;
      // le motif s'éteint doucement vers les bords : les trous y sont plus petits
      const bord=Math.min(1,.62+.38*Math.min(1,zone.marge(x,y)/.2));L.push([x,y,bord]);}
    const base=geo(),neon=id==='neon',trou=new THREE.Color(neon?0xffffff:m.dark.color).multiplyScalar(neon?1:.55),clair=new THREE.Color(m.body.map?0xb98a58:m.face.color).lerp(new THREE.Color(0xffffff),.35);
    // chaque trou : un fond sombre, et la lumière du haut qui accroche sa lèvre du bas
    const levre=base.clone().scale(1.2,1.2,1).translate(0,-r*.13,-.0022),out=new THREE.BufferGeometry(),n0=levre.attributes.position.count,n1=base.attributes.position.count,P=new Float32Array((n0+n1)*3),N=new Float32Array((n0+n1)*3),C=new Float32Array((n0+n1)*3);
    P.set(levre.attributes.position.array);P.set(base.attributes.position.array,n0*3);for(let i=0;i<n0+n1;i++){N[i*3+2]=1;const c=i<n0&&!neon?clair:trou;C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;}
    out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));out.setAttribute('color',new THREE.BufferAttribute(C,3));out.setIndex([...(neon?[]:levre.index.array),...[...base.index.array].map(i=>i+n0)]);
    const mat=neon?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.5}),o=new THREE.InstancedMesh(out,mat,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),k=new V(),n=new V(),av=new V(0,0,1),e=.02,A=new THREE.Color(0x14d9ff),B=new THREE.Color(0xff2a9d),c=new THREE.Color();
    L.forEach(([x,y,s],i)=>{n.set(-(z(x+e,y)-z(x-e,y))/(2*e),-(z(x,y+e)-z(x,y-e))/(2*e),1).normalize();q.setFromUnitVectors(av,n);k.set(s,s,1);o.setMatrixAt(i,M.compose(new V(x,y,z(x,y)).addScaledVector(n,.006),q,k));if(neon)o.setColorAt(i,c.lerpColors(A,B,(x-zone.x0)/(zone.x1-zone.x0)).multiplyScalar(1.15));});
    o.frustumCulled=false;par.add(o);return o;}
  return{mot,vus:()=>[mot,vu].filter(Boolean),montre(id,m){if(vu)vu.visible=false;if(!faits.has(id))faits.set(id,fais(id,m));vu=faits.get(id);vu.visible=true;mot.visible=!!m.plate;if(m.plate)mot.material=m.plate;return vu;},
    // les lettres changent quand la police arrive : on refait les trous autour
    refais(id,m){for(const o of faits.values()){par.remove(o);o.geometry.dispose();}faits.clear();vu=null;return this.montre(id,m);}};}
