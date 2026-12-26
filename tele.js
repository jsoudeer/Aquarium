// La télé-aquarium : géométrie de la coque, de la vitre et de l'eau, plus les matières de chaque chaîne.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {surf,put,join,canvasTex,lerp,clamp,smooth} from './decor.js';
const V=THREE.Vector3,TAU=Math.PI*2;
// trois tailles : la vitre et la cuve grandissent, les boutons et les moulures gardent leur taille
export const SIZES=[null,{n:'Portable',places:6},{n:'Salon',places:12,cost:300,need:6},{n:'Géant',places:20,cost:900,need:12}];
export const YB=-.93,D={};export let CY,YT,LEVEL,HY;
const IN=.07;let HN=4.2,NE=5,CS=1,F,HA,HB,FA,FB,ZF,ZB,BA,BB,BOT;
// wide : télé panoramique du mode horizontal, menton plus mince et antennes couchées
// le bac grandit vraiment (volume presque triplé à la taille 3) pendant que le décor garde son échelle : la place gagnée se remplit
const REF={};
export function setSize(n,land=false){
  const key=land?'l':'p';if(n!==3&&!REF[key]){setSize(3,land);}
  const wide=land&&n>1,sx=(land?[0,1,1.75,2.62]:[0,1,1.25,1.5])[n],sy=(land?[0,1,1.18,1.46]:[0,1,1.38,1.78])[n],sz=[0,1,1.17,1.36][n],ant=wide?.62+.06*(n-1):land?.6:1+.1*(n-1);HN=wide?5.4:4.2;NE=wide?6.6:5;CS=wide?.66:1;
  HA=1.52*sx;HB=1.33*sy;HY=-.85+HB;BOT=wide?-1.52-.03*(n-1):-1.9-.08*(n-1);const top=HY+HB+(wide?.3:.35);FA=HA+.43;FB=(top-BOT)/2;CY=(top+BOT)/2;
  ZF=.82*sz;F=ZF+.52;ZB=-1.05*sz;BA=FA-.09;BB=FB-.11;YT=HY+HB+.03;LEVEL=YT-.42;
  const kz=(ZF+.13-ZB-.05)/1.95,hi=CY+BB+(wide?1:1.22),lo=BOT-.2,kx=(BA-IN)/1.79,ky=(land?[0,1,1.06,1.16]:[0,1,1.13,1.27])[n],k=n===1?kx:ky*.98;
  Object.assign(D,{n,wide:land,pano:wide,sx,sy,sz,ant,kx,ky,k,rx:kx/k,kz,oz:ZB+.05+kz,lo:[-(BA-.11),YB,ZB+.03],hi:[BA-.11,LEVEL+.03,ZF+.3],bot:BOT,halfW:FA*1.108,halfH:(hi-lo)/2+.075,eye:(hi+lo)/2-.255,places:SIZES[n].places});D.topY=CY+FB;D.fen={x:HA,y:HB,cy:HY,z:F};D.half=FA;D.front=F+.05;D.hole={x:0,y:CY+FB+.09,z:.14,r:.36};D.bec={y:CY+FB+.05,l:F+.04-.14-.36};D.mat={x:Math.min(BA*.56,1.62),z:-.3};D.hop={x:-Math.min(BA*.56,1.62),y:0,z:.18};if(n===3)REF[key]={w:D.halfW,h:D.halfH,s:sz};D.ref=REF[key];
  // passage des repères du petit bac à ceux du bac courant
  D.x=x=>x*D.kx;D.z=z=>z*D.kz+D.oz;D.y=y=>YB+(y-YB)*(LEVEL-YB)/2.35;
}
setSize(1);
const se=(t,a,b,n)=>{const c=Math.cos(t),s=Math.sin(t),r=(Math.abs(c/a)**n+Math.abs(s/b)**n)**(-1/n);return[r*c,r*s];};
const back=z=>smooth(0,1,(ZF-z)/(ZF-ZB)); // le corps s'affine vers l'arrière
const bodyA=z=>BA*(1-.12*back(z)),bodyB=z=>BB*(1-.04*back(z));
const curv=(x,y)=>.13*((x/FA)**2+((y-CY)/FB)**2);
export const faceZ=(x,y)=>F-curv(x,y);
const holeR=(x,y,a,b)=>(Math.abs(x/a)**HN+Math.abs((y-HY)/b)**HN)**(1/HN);
export const glassZ=(x,y)=>faceZ(x,y)-.16+.26*D.sx*(1-Math.min(1,holeR(x,y,HA,HB))**2);
const waterZ=(x,y)=>ZF+.13+.36*D.sx*Math.max(0,1-holeR(x,y,HA+.08,HB+.07)**2);
export const extX=(z,y)=>(bodyA(z)-IN)*Math.max(0,1-Math.abs((y-CY)/(bodyB(z)-IN))**NE)**(1/NE);
export const frontZ=(x,y)=>waterZ(x,y);
export function span(v,u,y){const k=u*2-1;let z=lerp(ZB+.05,ZF+.13,v),x=k*extX(z,y);z=lerp(ZB+.05,waterZ(x,y),v);x=k*extX(z,y);return{x,z};}
const angAt=(z,y,ins)=>{let a=-1.5,b=1.5;for(let i=0;i<30;i++){const m=(a+b)/2;if(se(m,bodyA(z)-ins,bodyB(z)-ins,NE)[1]+CY<y)a=m;else b=m;}return a;};
// finesse du maillage : 1 pour la télé complète, moins pour les petits appareils
let fin=1;export const setFin=k=>{fin=k;};const Q=(n,min=5)=>Math.max(min,Math.round(n*fin));
// chiffres du compteur, 6 × 8 pixels
const CHIF=Object.fromEntries(['0:30,51,51,51,51,51,51,30','1:12,28,12,12,12,12,12,30','2:30,51,3,6,12,24,48,63','3:30,51,3,14,3,3,51,30','4:6,14,30,54,54,63,6,6','5:63,48,62,3,3,3,51,30','6:30,48,48,62,51,51,51,30','7:63,3,6,6,12,12,12,12','8:30,51,51,30,51,51,51,30','9:30,51,51,51,31,3,3,30','k:48,48,54,60,56,60,54,51'].map(l=>[l[0],l.slice(2).split(',').map(Number)]));
const loopTube=(f,r,n=Q(150),m=Q(10,5))=>surf(n,m,(u,v,o)=>{const p=f(u*TAU),q=f(u*TAU+.01),tx=q[0]-p[0],ty=q[1]-p[1],l=Math.hypot(tx,ty),a=v*TAU;o.set(p[0]+ty/l*Math.cos(a)*r,p[1]-tx/l*Math.cos(a)*r,p[2]+Math.sin(a)*r);},true);

export const LEVELGL=`uniform vec4 uPlane,uVor,uRip;float level(vec2 p){vec2 q=p-uVor.xy,r=p-uRip.xy;float e=dot(q,q),k=length(r)-uRip.z*1.15;return -uVor.z*exp(-e*4.5)+uVor.z*.05*sin(atan(q.y,q.x)*2.+sqrt(e)*9.-uT*uVor.w)*smoothstep(.02,.4,e)+uRip.w*exp(-uRip.z*1.4)*sin(k*17.)*exp(-k*k*16.)+uPlane.x+uPlane.y*p.x+uPlane.z*p.y+uPlane.w*(sin(p.x*4.3+uT*2.3)*.5+sin(p.y*5.1-uT*2.9+p.x*2.)*.35+sin((p.x+p.y)*9.-uT*4.1)*.15);}`;
// retourne une surface : son extérieur devient sa face avant. Aucune pièce de la coque n'est vue des deux côtés, inutile donc de calculer l'autre
function flip(g){const n=g.attributes.normal,ix=g.index;if(ix){const a=ix.array;for(let i=0;i<a.length;i+=3){const q=a[i];a[i]=a[i+1];a[i+1]=q;}}else for(const k in g.attributes){const{array:a,itemSize:s}=g.attributes[k];for(let i=0;i<a.length;i+=3*s)for(let j=0;j<s;j++){const q=a[i+j];a[i+j]=a[i+s+j];a[i+s+j]=q;}}for(let i=0;i<n.array.length;i++)n.array[i]*=-1;return g;}
export function buildTele(host,wetGLSL,U){
  const tank=new THREE.Group(),big=D.n-1;host.add(tank);
  const parts={},mesh=(name,g,par=tank)=>{const o=new THREE.Mesh(g);o.name=name;par.add(o);(parts[name]??=[]).push(o);return o;};
  // façade : une seule surface, de la lèvre de l'écran jusqu'au flanc
  const prof=[['h',0,ZF-.02,0],['h',0,ZF+.18,0],['h',0,F-.12,1]];
  for(let i=1;i<=6;i++){const a=i/6*Math.PI/2;prof.push(['h',.12*(1-Math.cos(a)),F-.12+.12*Math.sin(a),1]);}
  for(let i=1;i<=10;i++)prof.push(['m',i/10,F,1]);
  for(let i=1;i<=8;i++){const a=i/8*Math.PI/2;prof.push(['o',-.2+.2*Math.sin(a),F-.2+.2*Math.cos(a),1]);}
  prof.push(['o',0,ZF+.18,.6],['o',0,ZF+.08,.2],['o',-.02,ZF,0],['o',-.1,ZF-.03,0]);
  const hole=(t,d)=>{const p=se(t,HA+d,HB+d,HN);return[p[0],p[1]+HY];},outer=(t,d)=>{const p=se(t,FA+d,FB+d,NE);return[p[0],p[1]+CY];};
  const facade=mesh('face',flip(surf(Q(200),prof.length-1,(u,v,o)=>{const[k,d,z,w]=prof[Math.round(v*(prof.length-1))],t=u*TAU;let p=k==='h'?hole(t,d):k==='o'?outer(t,d):null;if(!p){const a=hole(t,.12),b=outer(t,-.2);p=[lerp(a[0],b[0],d),lerp(a[1],b[1],d)];}o.set(p[0],p[1],z-w*curv(p[0],p[1]));},true)));
  mesh('trim',loopTube(t=>{const p=hole(t,.055);return[...p,faceZ(...p)-.012];},.034));
  mesh('edge',loopTube(t=>{const p=outer(t,.0);return[...p,ZF+.11];},.026));
  // corps : dessus et dessous, prolongés par le galbe
  const arc=(z,u,top)=>{const a=top?angAt(z,YT,0):angAt(z,YB,0);return top?lerp(a,Math.PI-a,u):lerp(Math.PI-a,TAU+a,u);};
  for(const top of[true,false]){
    mesh('body',flip(surf(Q(72),Q(16,6),(u,v,o)=>{const z=lerp(ZF+.02,ZB,v),p=se(arc(z,u,top),bodyA(z),bodyB(z),NE);o.set(p[0],p[1]+CY,z);})));
    mesh('inside',(top?flip:g=>g)(surf(1,Q(16,6),(u,v,o)=>{const z=lerp(ZF+.02,ZB,v),y=top?YT:YB,p=se(top?angAt(z,YT,0):angAt(z,YB,0),bodyA(z),bodyB(z),NE);o.set(p[0]*(u*2-1),y,z);})));
    for(const e of[-1,1])mesh('edge',(e<0?flip:g=>g)(surf(Q(10),Q(16,6),(u,v,o)=>{const z=lerp(ZF+.02,ZB,v),p=se(top?angAt(z,YT,0):angAt(z,YB,0),bodyA(z),bodyB(z),NE),a=u*TAU;o.set(e*(p[0]+Math.cos(a)*.022),p[1]+CY+Math.sin(a)*.022,z);},true)));
  }
  // dos
  const oB=(t,d)=>{const p=se(t,bodyA(ZB)+d,bodyB(ZB)+d,NE);return[p[0],p[1]+CY];},hB=(t,d)=>{const p=se(t,1.16*D.sx+d,HB-.33+d,4);return[p[0],p[1]+HY];};
  const pb=[['h',0,ZB+.05],['h',0,ZB-.11]];for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;pb.push(['h',.09*(1-Math.cos(a)),ZB-.11-.09*Math.sin(a)]);}
  for(let i=1;i<=6;i++)pb.push(['m',i/6,ZB-.2]);for(let i=1;i<=7;i++){const a=i/7*Math.PI/2;pb.push(['o',-.2+.23*Math.sin(a),ZB-.2*Math.cos(a)]);}pb.push(['o',.03,ZB+.07],['o',-.06,ZB+.09]);
  const dos=mesh('face',surf(Q(170),pb.length-1,(u,v,o)=>{const[k,d,z]=pb[Math.round(v*(pb.length-1))],t=u*TAU;let p=k==='h'?hB(t,d):k==='o'?oB(t,d):null;if(!p){const a=hB(t,.09),b=oB(t,-.2);p=[lerp(a[0],b[0],d),lerp(a[1],b[1],d)];}o.set(p[0],p[1],z);},true));
  mesh('trim',loopTube(t=>[...hB(t,.045),ZB-.186],.024));
  const vent=[];for(let i=0;i<9;i++)vent.push(put(new RoundedBoxGeometry(.05,.34,.06,2,.02),-(BA*.88-.437)+i*.12,D.pano?-1.0:-1.22+(BOT+1.9)*.5,ZB-.185));mesh('dark',join(vent));
  const scr=[];for(const[x,y]of[[-1,1],[1,1],[-1,0],[1,0]].map(([a,b])=>[a*(BA*.88-.367),b?CY+BB*.96-.373:CY-BB*.96+.27])){scr.push(put(new THREE.CylinderGeometry(.045,.05,.04,18),x,y,ZB-.21,Math.PI/2));}mesh('knob',join(scr));
  const label=mesh('label',new THREE.PlaneGeometry(1.0,.5));label.position.set(BA*.88-.917,D.pano?-1.02:-1.2+(BOT+1.9)*.5,ZB-.212);if(D.pano)label.scale.setScalar(.72);label.rotation.y=Math.PI;
  const W=D.pano,nc=W?14+big*4:10+big*2,cyb=W?.42:(BOT+1.9)*.5,mid=W?FA-1.62:(-(FA-.47)+nc*.115+FA-1.2)/2+.1,gx=-(FA-(W?.4:.5))+(W?1.32:1.42),gn=(n=>n<3?0:n)(Math.min(W?nc-3:99,Math.floor((mid-.47-gx)/.115))),
    kh=2**(-1/HN),ko=2**(-1/NE),lum={x:(HA*kh+FA*ko)/2+.02,y:(HY+HB*kh+CY+FB*ko)/2+.01,r:W?.135:.155},cpt={x:-(FA-(W?.4:.5))+(W?.56:.62),y:W?-1.19:-1.38+cyb,r:W?.19:.225,w:W?.56:.62},libreL=(x,y,d)=>Math.hypot(x-lum.x,y-lum.y)>lum.r+d;
  const rv=[];for(let i=0;i<30+big*6;i++){const p=hole(i/(30+big*6)*TAU,.2);if(libreL(p[0],p[1],.1))rv.push(put(new THREE.SphereGeometry(.034,Q(14,6),Q(8,4)),p[0],p[1],faceZ(...p)-.004,0,0,0,[1,1,.55]));}for(let i=0;i<34+big*8;i++){const p=outer(i/(34+big*8)*TAU,.0);rv.push(put(new THREE.SphereGeometry(.03,Q(12,6),Q(8,4)),p[0]*.998,p[1],ZF+.24));}mesh('rivet',join(rv));
  {const L=[],q=.2,sg=join([new THREE.CylinderGeometry(.058,.06,.045,14,1,true).translate(0,.02,0),new THREE.CircleGeometry(.058,14).rotateX(-Math.PI/2).translate(0,.0425,0)]),up=new V(0,1,0),n=new V(),Q=new THREE.Quaternion(),cyc=W?-1.18:-1.38;const inO=(x,y,d)=>(Math.abs(x/(FA-d))**NE+Math.abs((y-CY)/(FB-d))**NE)<1;
    for(let i=-30;i<30;i++)for(let j=-16;j<30;j++){const x=(i+.5)*q,y=(j+.5)*q-.02;if(y>-.9||!inO(x,y,.16)||holeR(x,y,HA+.2,HB+.2)<1)continue;if(y<-.9&&(x>FA-(W?1.0:1.32)||x<gx+gn*.115+.1&&y>(W?-1.44:-1.76+cyb)&&y<(W?-.93:-1.02+cyb)||x>(W?FA-2.2:-.2)&&y>(W?-1.4:-1.62)&&y<(W?-1:-1.1)))continue;const e=.02;n.set(-(faceZ(x+e,y)-faceZ(x-e,y))/(2*e),-(faceZ(x,y+e)-faceZ(x,y-e))/(2*e),1).normalize();L.push([new V(x,y,faceZ(x,y)-.004),n.clone()]);}
    {let x0=9,y0=9;for(let i=0;i<1600;i++){const t=i/1600*TAU,a=hole(t,.0),b=outer(t,0),x=lerp(a[0],b[0],.55),y=lerp(a[1],b[1],.55);if(y<-.86||!libreL(x,y,.12)||Math.abs(x)<.26&&y>CY||Math.hypot(x-x0,y-y0)<q)continue;x0=x;y0=y;const e=.02;n.set(-(faceZ(x+e,y)-faceZ(x-e,y))/(2*e),-(faceZ(x,y+e)-faceZ(x,y-e))/(2*e),1).normalize();L.push([new V(x,y,faceZ(x,y)-.004),n.clone()]);}}
    for(let j=0;j<20;j++){const z=ZF-.1-j*q;if(z<ZB+.12)break;for(let i=-30;i<30;i++){const x=(i+.5)*q,A=bodyA(z),Bz=bodyB(z);if(Math.abs(x)>A-.42||Math.hypot(x,z-.14)<.56||(Math.abs(x)<.24&&z>.3)||(Math.abs(x-D.hop.x)<.42&&Math.abs(z-D.hop.z)<.4)||Math.hypot(x-D.mat.x,z-D.mat.z)<.3)continue;const y=CY+Bz*Math.max(0,1-Math.abs(x/A)**NE)**(1/NE),x2=x+.02,y2=CY+Bz*Math.max(0,1-Math.abs(x2/A)**NE)**(1/NE);n.set(-(y2-y)/.02,1,0).normalize();L.push([new V(x,y-.003,z),n.clone()]);}}
    const o=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial(),L.length),m=new THREE.Matrix4(),one=new V(1,1,1);L.forEach(([p,k],i)=>{Q.setFromUnitVectors(up,k);o.setMatrixAt(i,m.compose(p,Q,one));});o.frustumCulled=false;o.visible=false;tank.add(o);parts.studs=[o];}
  // boutons de façade
  const dots=[];for(let j=0;j<(W?3:5);j++)for(let i=0;i<gn;i++){const x=gx+i*.115+(j%2?.057:0),y=(W?-1.32:-1.6+cyb)+j*.11;dots.push(put(new THREE.CylinderGeometry(.031,.031,.03,Q(12,7)),x,y,faceZ(x,y)-.008,Math.PI/2));}if(dots.length)mesh('dark',join(dots));
  const ax=FA-(W?.62:.81),ay=W?-1.19:-1.38+cyb,dial=new THREE.Group();dial.position.set(ax,ay,faceZ(ax,ay)-.03);dial.rotation.set(.09,.08,0);dial.scale.setScalar(CS);tank.add(dial);
  mesh('edge',put(new THREE.TorusGeometry(.36,.03,Q(12,6),Q(60)),0,0,.04),dial);mesh('dark',put(new THREE.CylinderGeometry(.36,.36,.05,Q(48)),0,0,.01,Math.PI/2),dial);
  const turn=new THREE.Group();dial.add(turn);
  const grip=[];for(let i=0;i<26;i++){const a=i/26*TAU;grip.push(put(new THREE.CapsuleGeometry(.018,.09,fin<1?1:4,Q(8,4)),Math.cos(a)*.275,Math.sin(a)*.275,.1,Math.PI/2));}
  mesh('knob',join([put(flip(new THREE.LatheGeometry([[0,.2],[.17,.195],[.215,.18],[.235,.15],[.275,.14],[.28,.02],[.28,0]].map(p=>new THREE.Vector2(...p)),Q(48))),0,0,0,Math.PI/2),...grip]),turn);
  mesh('mark',put(new RoundedBoxGeometry(.035,.13,.03,2,.012),0,.115,.195),turn);
  parts.lamps=[0,1,2,3,4,5,6,7,8,9].map(i=>{const x=mid+(i-4.5)*.078,y=W?-1.3:-1.52+cyb,o=mesh('lamp'+i,put(new THREE.SphereGeometry(.026,Q(18,8),Q(12,6)),0,0,0));o.position.set(x,y,faceZ(x,y)+.004);return o;});
  const plate=mesh('plate',new THREE.PlaneGeometry(.86,.2));plate.position.set(mid,W?-1.13:-1.26+cyb,faceZ(mid,W?-1.13:-1.26+cyb)+.008);plate.rotation.set(.06,.02,0);
  // la lumière en haut à droite : le capuchon s'enfonce, le motif est en relief
  const bouton=({x,y,r},...motifs)=>{const g=new THREE.Group(),cap=new THREE.Group(),e=.02;g.position.set(x,y,faceZ(x,y)-.03);g.quaternion.setFromUnitVectors(new V(0,0,1),new V(-(faceZ(x+e,y)-faceZ(x-e,y))/(2*e),-(faceZ(x,y+e)-faceZ(x,y-e))/(2*e),1).normalize());tank.add(g);g.add(cap);
    mesh('edge',put(new THREE.TorusGeometry(r,.026,Q(12,6),Q(52)),0,0,.04),g);mesh('dark',put(new THREE.CylinderGeometry(r,r,.06,44),0,0,.012,Math.PI/2),g);
    const q=r*.86,p=(a,b)=>new THREE.Vector2(a,b);mesh('knob',put(flip(new THREE.LatheGeometry([p(0,.118),p(q*.72,.115),p(q*.88,.105),p(q*.97,.085),p(q,.06),p(q,0)],44)),0,0,0,Math.PI/2),cap);
    const m=motifs.map(f=>{const s=new THREE.Group();cap.add(s);const o=new THREE.ExtrudeGeometry(f(),{depth:.014/r,bevelEnabled:false,curveSegments:20});o.scale(r,r,r).translate(0,0,.112);mesh('sigle',o,s);return s;});return{g,cap,m,x,y,r};};
  const sh=f=>{const s=new THREE.Shape();f(s);return s;},soleil=()=>[sh(s=>s.absarc(0,0,.23,0,TAU)),...[...Array(8)].map((_,i)=>{const a=i/8*TAU,c=Math.cos(a),n=Math.sin(a),w=.055;return sh(s=>{s.moveTo(c*.35-n*w,n*.35+c*w);s.lineTo(c*.35+n*w,n*.35-c*w);s.lineTo(c*.57+n*w,n*.57-c*w);s.lineTo(c*.57-n*w,n*.57+c*w);});})],
    lune=()=>[sh(s=>{const f=.54,a=1.027,b=1.616;s.absarc(0,0,.5,f+a,f+TAU-a,false);s.absarc(.238,.143,.4286,f-b,f+b,true);})];
  // le compteur de pièces, en bas à gauche : une grosse touche allongée dont le dessus est un petit écran
  const compteur=({x,y,r,w})=>{const g=new THREE.Group(),cap=new THREE.Group(),e=.02,z=Math.max(faceZ(x,y),faceZ(x-w*.5,y)-.02,faceZ(x+w*.5,y)-.02);g.position.set(x,y,z-.03);g.quaternion.setFromUnitVectors(new V(0,0,1),new V(-(faceZ(x+e*8,y)-faceZ(x-e*8,y))/(16*e),-(faceZ(x,y+e)-faceZ(x,y-e))/(2*e),1).normalize());tank.add(g);g.add(cap);
    const L=w-r,pil=q=>sh(s=>{s.absarc(L,0,q,-Math.PI/2,Math.PI/2,false);s.absarc(-L,0,q,Math.PI/2,Math.PI*1.5,false);s.closePath();}),ext=(q,d,b,o={})=>new THREE.ExtrudeGeometry(pil(q),{depth:d,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:Q(4,1),curveSegments:Q(22,8),...o});
    mesh('edge',loopTube(t=>{const c=Math.cos(t);return[(c>=0?L:-L)+c*r,Math.sin(t)*r,.04];},.028,Q(72,40),Q(12,6)),g);mesh('dark',ext(r,.24,0).translate(0,0,-.2),g);
    const q=r*.88;mesh('knob',ext(q-.03,.06,.03),cap);
    const a=r*.66,G=new THREE.ShapeGeometry(pil(a),Q(20,8)),pa=G.attributes.position,u=G.attributes.uv,wx=L+a;for(let i=0;i<pa.count;i++)u.setXY(i,pa.getX(i)/wx*.5+.5,pa.getY(i)/a*.5+.5);
    const ch=96,cw=Math.round(ch*wx/a),t=canvasTex(cw,ch,c=>{c.fillStyle='#17120d';c.fillRect(0,0,cw,ch);}),o=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:t,toneMapped:false}));t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;o.position.z=.093;cap.add(o);(parts.ecran??=[]).push(o);
    // la pièce puis les chiffres, en gros pixels ; tout rétrécit un peu quand le nombre s'allonge
    const ecran=(n,piece,cadeau)=>{const c=t.image.getContext('2d'),T=n>99999?Math.floor(n/1000)+'k':String(n),W0=13+T.length*7-1,k=Math.min(ch*.72/8,(cw-ch*.62)/W0),x0=(cw-W0*k)/2,y0=ch/2-4*k,R=v=>Math.round(v);
      c.fillStyle='#17120d';c.fillRect(0,0,cw,ch);c.imageSmoothingEnabled=false;c.drawImage(piece,R(x0-1.6*k),R(ch/2-6.6*k),R(13.2*k),R(13.2*k));c.fillStyle='#ffe6b0';[...T].forEach((d,i)=>CHIF[d].forEach((l,b)=>{for(let a=0;a<6;a++)if(l>>(5-a)&1){const X=R(x0+(13+i*7+a)*k),Y=R(y0+b*k);c.fillRect(X,Y,R(x0+(14+i*7+a)*k)-X,R(y0+(b+1)*k)-Y);}}));
      if(cadeau){c.fillStyle='#ff5a7d';c.beginPath();c.arc(x0+9.5*k,y0+.2*k,2.1*k,0,7);c.fill();}t.needsUpdate=true;};
    return{g,cap,ecran,x,y,r,w};};
  const btn={menu:compteur(cpt),lamp:bouton(lum,soleil,lune)};btn.lamp.m[1].visible=false;
  // pieds
  const feet=[];for(const sg of[-1,1])for(const[z,r]of[[ZF-.12,.16+big*.02],[ZB+.3,.14+big*.02]]){const x=sg*Math.min(FA-.7,bodyA(z)*.8-r),e=Math.abs(x)+r,y1=CY-bodyB(z)*Math.max(0,1-(e/bodyA(z))**NE)**(1/NE)+.09,y0=CY-BB-.27,H=y1-y0;feet.push(put(new THREE.CylinderGeometry(r,r*.72,H,24),x,(y0+y1)/2,z,z>0?-.14:.14,0,x>0?.12:-.12));}mesh('feet',join(feet));
  // toit : une ouverture ronde avec l'eau au fond et un bec verseur vers l'avant
  const {hole:ho,bec,hop}=D,top0=CY+BB,ring=(r,y)=>new THREE.Vector2(r,y);
  mesh('knob',put(flip(new THREE.LatheGeometry([ring(ho.r,top0-.12),ring(ho.r,ho.y-.03),ring(ho.r+.03,ho.y),ring(ho.r+.07,ho.y-.02),ring(ho.r+.1,top0-.08)],56)),0,0,ho.z));
  mesh('edge',put(new THREE.TorusGeometry(ho.r+.035,.03,Q(12,6),Q(64)),0,ho.y,ho.z,Math.PI/2));
  {const U0=new THREE.Shape();U0.absarc(0,0,.115,Math.PI,TAU,false);U0.lineTo(.086,0);U0.absarc(0,0,.086,TAU,Math.PI,true);U0.closePath();const L0=bec.l+.06,g=new THREE.ExtrudeGeometry(U0,{depth:L0,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:18});g.deleteAttribute('uv');g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));mesh('edge',put(g,0,ho.y+.02,ho.z+ho.r-.04,Math.atan2(ho.y-bec.y,bec.l)));}
  const pool=new THREE.Mesh(new THREE.CircleGeometry(ho.r-.005,48).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;${wetGLSL}
    void main(){float r=length(p.xz);float c=caus(p.xz*.9+uT*.01);vec3 o=mix(mix(uWater,uWaterTop,.8),vec3(1.),clamp(c*.5,0.,.8));o*=.62+.5*smoothstep(.42,.1,r);gl_FragColor=vec4(o,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));pool.position.set(0,ho.y-.1,ho.z);tank.add(pool);
  // trémie à granulés, posée à gauche du toit : son étiquette se lit de face
  const hopper=new THREE.Group(),hy=CY+bodyB(hop.z)*Math.max(0,1-Math.abs(hop.x/bodyA(hop.z))**NE)**(1/NE)-.03;hopper.position.set(hop.x,hy,hop.z);tank.add(hopper);D.hop.y=hy;
  mesh('edge',new RoundedBoxGeometry(.64,.72,.46,fin<1?1:4,.06).translate(0,.34,0),hopper);mesh('knob',put(new RoundedBoxGeometry(.8,.1,.62,fin<1?1:4,.04),0,.72,0),hopper);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.56,.42),new THREE.MeshBasicMaterial({toneMapped:false,map:(()=>{const t=canvasTex(24,18,g=>{const r=(c,...a)=>{g.fillStyle=c;for(let i=0;i<a.length;i+=4)g.fillRect(a[i],a[i+1],a[i+2],a[i+3]);};r('#2a1c3a',1,0,22,18,0,1,24,16);r('#fff4d6',1,1,22,16);
    r('#c9562f',12,8,8,5,13,7,6,7,20,9,1,3,10,8,1,1,9,7,1,2,10,11,1,1,9,11,1,2);r('#ff9a3c',13,8,6,3,12,9,2,2);r('#2a1c3a',18,9,1,1);r('#fff4d6',20,10,1,1);r('#a8642e',4,3,2,2,8,4,2,2,5,8,2,2,3,12,2,2);r('#d98a45',4,3,1,1,8,4,1,1,5,8,1,1,3,12,1,1);});t.magFilter=THREE.NearestFilter;return t;})()}));sign.position.set(0,.44,.238);hopper.add(sign);
  const hatch=new THREE.Group();hatch.position.set(0,.765,-.29);hopper.add(hatch);mesh('knob',put(new RoundedBoxGeometry(.76,.09,.6,fin<1?1:4,.04),0,.035,.3),hatch);mesh('edge',put(new THREE.CapsuleGeometry(.03,.2,4,10),0,.11,.5,0,0,Math.PI/2),hatch);mesh('dark',put(new RoundedBoxGeometry(.64,.03,.5,2,.012),0,.765,0),hopper);
  const touch=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.15,.9));touch.position.y=.45;touch.visible=false;hopper.add(touch);
  // une seule antenne à ressort, à droite, pour répondre à la trémie de gauche
  const my=CY+bodyB(D.mat.z)*Math.max(0,1-(D.mat.x/bodyA(D.mat.z))**NE)**(1/NE);
  mesh('knob',put(new THREE.SphereGeometry(.17,28,14,0,TAU,0,Math.PI/2),D.mat.x,my-.03,D.mat.z,0,0,0,[1,.8,1]));
  const antennas=[1].map(()=>{const g=new THREE.Group();g.position.set(D.mat.x,my+.07,D.mat.z);g.scale.setScalar(D.pano?.72:.86);tank.add(g);g.userData={rest:D.pano?-.5:-.24,x:0,z:0,vx:0,vz:0};
    mesh('metal',join([put(new THREE.CylinderGeometry(.026,.03,.5,14),0,.25,0),put(new THREE.CylinderGeometry(.019,.021,.45,14),0,.7,0),put(new THREE.CylinderGeometry(.013,.014,.32,12),0,1.06,0)]),g);mesh('mark',put(new THREE.SphereGeometry(.075,20,14),0,1.24,0),g);return g;});

  for(const o of parts.face){const p=o.geometry.attributes.position,a=o.geometry.attributes.uv;for(let i=0;i<p.count;i++)a.setXY(i,(p.getX(i)+p.getZ(i)*.6)*.25,(p.getY(i)+p.getZ(i)*.35)*.25);}
  // doublures : l'envers de la façade et du dos, vus seulement à travers le bac
  const lining=[facade,dos].map(o=>mesh('face',flip(o.geometry.clone())));
  // vitres : on n'ajoute que les reflets
  const pane=surf(Q(96),Q(26,8),(u,v,o)=>{const p=hole(u*TAU,.03),x=p[0]*v,y=HY+(p[1]-HY)*v;o.set(x,y,glassZ(x,y));},true);
  const paneB=surf(Q(80),Q(12,4),(u,v,o)=>{const p=hB(u*TAU,.02),x=p[0]*v,y=HY+(p[1]-HY)*v;o.set(x,y,ZB-.08-.1*(1-v*v));},true);
  const panes=[mesh('glass',pane),mesh('glass',paneB)];
  for(const e of[-1,1])panes.push(mesh('glass',surf(Q(22,8),Q(18,8),(u,v,o)=>{const z=lerp(ZF,ZB+.05,v),a=lerp(angAt(z,YB,.01),angAt(z,YT,.01),u),p=se(a,bodyA(z)-.01,bodyB(z)-.01,NE);o.set(e*p[0],p[1]+CY,z);})));
  panes.forEach(p=>p.renderOrder=10);
  const snow=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:U.uT,k:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 p;uniform float uT,k;float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233))+uT*7.)*43758.5453);}
    void main(){vec2 c=floor(p.xy*70.);float n=h(c);float band=.6+.4*sin(p.y*9.-uT*30.);float roll=smoothstep(.96,1.,sin(p.y*2.+uT*14.));gl_FragColor=vec4(vec3(n*band+roll*.4)*vec3(.92,.97,1.05),k);
    #include <colorspace_fragment>
    }`});
  for(const g of[pane,paneB]){const o=new THREE.Mesh(g,snow);o.renderOrder=11;o.scale.setScalar(.999);o.visible=false;tank.add(o);(parts.snow??=[]).push(o);}

  // eau : volume teinté selon l'épaisseur traversée, plus la surface qui reste à l'horizontale
  const line=(t,z)=>{const p=se(t,bodyA(z)-IN,bodyB(z)-IN,NE);return[p[0],clamp(p[1]+CY,YB+.005,YT-.02)];};
  const vol=join([surf(Q(90),Q(20,8),(u,v,o)=>{const z=lerp(ZB+.05,ZF+.13,v),p=line(u*TAU,z);o.set(p[0],p[1],z);},true),surf(Q(90),Q(18,7),(u,v,o)=>{const p=line(u*TAU,ZF+.13),x=p[0]*v,y=lerp((YB+YT)/2,p[1],v);o.set(x,y,waterZ(x,y));},true),surf(Q(60),2,(u,v,o)=>{const p=line(u*TAU,ZB+.05);o.set(p[0]*v,lerp((YB+YT)/2,p[1],v),ZB+.05);},true)]);
  const glsl=wetGLSL+LEVELGL;
  const vm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 p;uniform float uMin;${glsl}
    void main(){float s=uPlane.x+uPlane.y*p.x+uPlane.z*p.z-p.y;if(s<.7||uVor.z>.01)s=level(p.xz)-p.y;if(s<0.)discard;float d=wpath(p);float a=1.-exp(-d*uDens*1.35);a=max(a,uMin*smoothstep(.15,.9,d));vec3 c=wcol(p.y)*(1.+.3*smoothstep(.55,0.,s));
    float m=smoothstep(.028,.0,s);c=mix(c,vec3(1.),m*.75);a=mix(a,1.,m*.6);gl_FragColor=vec4(c,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  const volume=new THREE.Mesh(vol,vm);volume.renderOrder=1;volume.frustumCulled=false;tank.add(volume);
  const sg=surf(Q(56),Q(42),(u,v,o)=>{const s=span(v,u,LEVEL);o.set(s.x,0,s.z);});
  const sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,
    vertexShader:`varying vec3 p;varying vec3 n;${glsl}void main(){vec3 q=position;q.y=level(q.xz);float e=.03;n=normalize(vec3(level(q.xz-vec2(e,0.))-level(q.xz+vec2(e,0.)),2.*e,level(q.xz-vec2(0.,e))-level(q.xz+vec2(0.,e))));p=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader:`varying vec3 p;varying vec3 n;${glsl}
    void main(){vec3 d=normalize(p-uCamT),N=normalize(n);float f=pow(clamp(1.-abs(dot(d,N)),0.,1.),3.);float g=caus(p.xz*.55+N.xz*.6);vec3 c=mix(uWaterTop*1.25,vec3(1.),clamp(f*.55+g*.5,0.,1.));gl_FragColor=vec4(c,clamp(.2+f*.5+g*.45,0.,.9));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  const top=new THREE.Mesh(sg,sm);top.renderOrder=4;top.frustumCulled=false;tank.add(top);
  return{root:tank,btn,lining,hopper,top,volume,parts,panes,snow,dial,turn,hatch,antennas};
}

// une « chaîne » = une ambiance complète
const label=(bg,ink,line)=>canvasTex(512,256,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle=ink;g.lineWidth=5;g.strokeRect(14,14,w-28,h-28);g.font='600 46px Fredoka,ui-rounded,sans-serif';g.fillText('Bullovision',40,78);g.font='500 27px Fredoka,ui-rounded,sans-serif';g.fillText('Aquarium 10 chaînes',40,122);g.fillText('Ne pas secouer les poissons.',40,166);g.fillStyle=line;for(let i=0;i<34;i++)g.fillRect(40+i*12.6,190,i%3?4:8,34);});
const plate=(ink,glow)=>canvasTex(512,120,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='600 78px Fredoka,ui-rounded,sans-serif';g.textAlign='center';g.textBaseline='middle';if(glow){g.shadowColor=glow;g.shadowBlur=22;}g.fillStyle=ink;g.fillText('Bullovision',w/2,h/2+4);});
const std=o=>new THREE.MeshPhysicalMaterial(o);
const glow=(c,k)=>{const m=new THREE.MeshBasicMaterial({color:c});m.color.multiplyScalar(k);return m;};
const toy=(c,o)=>std({color:c,roughness:.22,clearcoat:1,clearcoatRoughness:.06,...o});
const lampSet=(on,off)=>[0,1,2,3,4,5,6,7,8,9].map(i=>({on:glow(on[i%on.length],1.6),off:std({color:off,roughness:.3,clearcoat:1})}));

export const SKINS=[
  {id:'nature',name:'Naturel',sub:'Bac planté, bois et lumière douce',bg:[0x8c9f92,0x4d6158,0xc9cdb8],glowAt:[.5,.62],water:0x0f4a4c,waterTop:0x6db8a6,dens:.3,min:.5,caus:.85,lamp:[0xfff3da,3.1],hemi:[0xdff0ea,0x3b3526,.75],key:[0xffe6c4,1.7],env:.9,glass:.75,shaft:.13,fish:1,
    mats(){const grain=(g,w)=>{g.fillStyle='#74462a';g.fillRect(0,0,w,w);for(let i=0;i<520;i++){const y=Math.random()*w,k=Math.random();g.strokeStyle=k<.5?`rgba(48,24,10,${.1+k*.35})`:`rgba(190,120,66,${(k-.5)*.4})`;g.lineWidth=1+Math.random()*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.012+y*.03)*11+Math.sin(x*.05+i)*1.5);g.stroke();}},wood=canvasTex(512,512,grain,[2.4,1]),front=canvasTex(512,512,grain,[1,1]);
      return{face:std({map:front,roughness:.42,clearcoat:.6,clearcoatRoughness:.22}),body:std({map:wood,roughness:.45,clearcoat:.55,clearcoatRoughness:.25}),trim:std({color:0xd9c08a,metalness:1,roughness:.26}),edge:std({color:0xcbb07a,metalness:1,roughness:.3}),knob:std({color:0x24211d,roughness:.38,clearcoat:.5}),mark:std({color:0xe8dcc0,roughness:.4}),dark:std({color:0x14100c,roughness:.75}),metal:std({color:0xd8d4cb,metalness:1,roughness:.18}),feet:std({map:wood,roughness:.5}),inside:std({color:0x1c2422,roughness:.8}),label:std({map:label('#d9cfb8','#3a332a','#3a332a'),roughness:.7}),plate:std({map:plate('#ecd9ac'),transparent:true,roughness:.4,metalness:.3}),lamps:lampSet([0xffd08a,0xffd08a,0xffd08a],0x2a1c12)};},
    env3(a){a.room(0x6b6e62,0x2a231c);a.box(0xfff4e2,7,[-2.0,2.0,4.4],[.95,1.15,.1]);a.box(0xfff4e2,7,[-3.2,2.0,3.6],[.95,1.15,.1]);a.box(0xfff4e2,5,[-4.6,3.4,-1.5],[2,2,.1]);a.box(0xfff6e8,5,[3.5,5,1],[3,.1,3]);a.box(0xffc890,1.1,[5,.4,-2],[.1,3,3]);}},
  {id:'jouet',name:'Jouet',sub:'Plastique brillant et bonbons',bg:[0xff9ab5,0xff7a9c,0xffe0e8],glowAt:[.5,.55],water:0x0090c8,waterTop:0x5fe6ea,dens:.3,min:.9,caus:.65,lamp:[0xffffff,1.7],hemi:[0xffffff,0xffc7d6,.45],key:[0xffffff,1.25],env:.95,glass:.55,shaft:.1,fish:1,
    mats(){return{face:toy(0xffc400),body:toy(0xfff4e0),trim:toy(0xffffff),edge:toy(0xf5273f),knob:toy(0xf5273f),mark:toy(0xffffff),dark:toy(0x8a4a12,{clearcoat:.3,roughness:.6}),metal:toy(0xffffff),feet:toy(0x12a89b),inside:toy(0xe9fbff),label:toy(0xffffff,{map:label('#fff4e0','#d43a4c','#2bb8ac')}),plate:std({map:plate('#c8322f'),transparent:true,roughness:.3}),lamps:lampSet([0x37e0a4,0xff5a7a,0x4da6ff],0xe2a512)};},
    env3(a){a.room(0xffffff,0xffcdd6,.55);a.box(0xffffff,6.5,[-2.2,2.1,4.4],[1.4,1.0,.1]);a.box(0xffffff,7,[-1.0,1.25,4.9],[.3,.3,.1]);a.box(0xffffff,6,[4.6,2.6,2.6],[.8,3,.1]);a.box(0xffffff,3,[0,6,-1],[4,.1,2]);}},
  {id:'neon',name:'Néon',sub:'Ville cyberpunk sous l\'eau',bg:[0x140a2e,0x05040d,0x6a1a8a],glowAt:[.5,.5],water:0x0a0b34,waterTop:0x3a2a9a,dens:.3,min:.62,caus:.35,lamp:[0x8fb0ff,1.15],hemi:[0x7f6bff,0x120a2a,.75],key:[0x9fb4ff,.9],env:1,shaft:.16,fish:.86,bloom:.5,
    mats(){return{face:std({color:0x14142a,metalness:.75,roughness:.3,clearcoat:.8,clearcoatRoughness:.2}),body:std({color:0x0d0d1c,metalness:.8,roughness:.38,clearcoat:.5}),trim:glow(0xff2a9d,1.9),edge:glow(0x14d9ff,1.7),knob:std({color:0x2a2b52,metalness:.9,roughness:.25,clearcoat:1}),mark:glow(0xffe14a,1.7),dark:std({color:0x03030a,roughness:.6}),metal:std({color:0x8a90c8,metalness:1,roughness:.2}),feet:std({color:0x1b1c3a,metalness:.8,roughness:.35}),inside:std({color:0x080818,roughness:.6}),label:new THREE.MeshBasicMaterial({map:label('#0b0b1c','#14d9ff','#ff2a9d')}),plate:new THREE.MeshBasicMaterial({map:plate('#ffffff','#ff2a9d'),transparent:true}),lamps:lampSet([0x14d9ff,0xffe14a,0xff2a9d],0x1c1d3c)};},
    env3(a){a.room(0x1b1440,0x050410);a.box(0xff2a9d,7,[-5,1.5,1.5],[.1,4,1.4]);a.box(0x14d9ff,7,[5,2,1.5],[.1,4,1.4]);a.box(0xb8a6ff,5,[-2.1,2.2,4.4],[1.7,.3,.3]);a.box(0xff2a9d,5,[-2.1,1.6,4.5],[1.1,.16,.3]);a.box(0xb8a6ff,4,[0,5.5,2.5],[4,.1,.7]);a.box(0x7a3cff,3,[0,1,-5.5],[6,1,.1]);}},
  {id:'noel',name:'Noël',sub:'Neige, sapins et guirlandes',bg:[0x24594f,0x0b2622,0x58a68c],glowAt:[.5,.6],water:0x1d6fb4,waterTop:0xb6ecff,dens:.27,min:.82,caus:.5,lamp:[0xfff4e0,2],hemi:[0xe6f4ff,0x7fa8c8,.55],key:[0xfff0dc,1.4],env:.9,glass:.42,shaft:.12,fish:1,flakes:'neige',
    mats(){const st=canvasTex(64,16,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d61f36';g.beginPath();g.moveTo(0,0);g.lineTo(w/2,0);g.lineTo(w/2+16,h);g.lineTo(16,h);g.fill();},[46,1]);
      return{face:toy(0xc8142c),body:toy(0xfaf6ee),trim:toy(0xffffff,{map:st}),edge:std({color:0xe2b84e,metalness:1,roughness:.22}),knob:std({color:0xe2b84e,metalness:1,roughness:.24}),mark:toy(0xc8142c),dark:toy(0x5e0713,{clearcoat:.2,roughness:.7}),metal:std({color:0xe8cf8a,metalness:1,roughness:.2}),feet:toy(0x15724a),inside:toy(0xeef7ff),label:toy(0xffffff,{map:label('#faf6ee','#b01228','#15724a')}),plate:std({map:plate('#ffe9b0'),transparent:true,roughness:.3}),lamps:lampSet([0xffd24a,0xff6a6a,0x6affb0,0xffd24a,0x6ac8ff],0x7a0c1b)};},
    env3(a){a.room(0xf4f8f4,0x9fb8ac,.5);a.box(0xffffff,8,[-2.2,2.1,4.4],[1.4,1.0,.1]);a.box(0xffe2a8,8,[-1.0,1.25,4.9],[.3,.3,.1]);a.box(0xffe8c4,5,[4.6,2.6,2.6],[.8,3,.1]);a.box(0xffffff,3,[0,6,-1],[4,.1,2]);}},
  {id:'abysses',name:'Abysses',sub:'Épave, laiton et plantes lumineuses',bg:[0x2a3846,0x0c1219,0x6d8390],glowAt:[.5,.55],water:0x04222e,waterTop:0x2f8a94,dens:.36,min:.72,caus:.35,lamp:[0xa8e8ea,1.9],hemi:[0x8fd0d8,0x10262e,.75],key:[0xd8f0ee,1.5],env:1,glass:.8,shaft:.17,fish:.94,rivet:true,
    mats(){const brass={color:0xc9964a,metalness:1,roughness:.3};const rust=canvasTex(512,512,(g,w)=>{g.fillStyle='#2b7672';g.fillRect(0,0,w,w);for(let i=0;i<260;i++){const r=Math.random()*26+3;g.fillStyle=Math.random()<.5?`rgba(12,40,44,${Math.random()*.22})`:`rgba(70,130,124,${Math.random()*.2})`;g.beginPath();g.arc(Math.random()*w,Math.random()*w,r,0,7);g.fill();}for(let i=0;i<26;i++){g.fillStyle=`rgba(168,92,40,${Math.random()*.35})`;const x=Math.random()*w,y=Math.random()*w;g.fillRect(x,y,2+Math.random()*3,20+Math.random()*60);}},[1,1]);
      return{face:std({map:rust,metalness:.35,roughness:.48,clearcoat:.35,clearcoatRoughness:.4}),body:std({map:rust,metalness:.35,roughness:.55}),trim:std(brass),edge:std({...brass,color:0xb8823c}),rivet:std({...brass,color:0xe0b060}),knob:std(brass),mark:std({color:0x1b2a2c,roughness:.4}),sigle:std({color:0xfff0cc,roughness:.5,emissive:0x6b5a34}),dark:std({color:0x06191c,roughness:.8}),metal:std({color:0xc98a5a,metalness:1,roughness:.3}),feet:std({...brass,color:0xa87434}),inside:std({color:0x0c2a30,roughness:.8}),label:std({map:label('#c9a05a','#22180a','#22180a'),metalness:.6,roughness:.45}),plate:std({map:plate('#f0cf90'),transparent:true,metalness:.5,roughness:.35}),lamps:lampSet([0x35f0d8],0x0d2f33)};},
    env3(a){a.room(0x4a7a80,0x0c1c20);a.box(0xd8fbff,8,[-2.1,2.0,4.4],[1.1,1.1,.1]);a.box(0xffd9a0,6,[4.6,2.6,2.6],[.6,3,.1]);a.box(0xbfeef0,4,[0,6,-1],[4,.1,2]);a.box(0xffc070,3,[-5,.5,-1],[.1,2,2]);}},
  {id:'sakura',name:'Sakura',sub:'Laque noire, torii et cerisier',bg:[0xb7a3cf,0x6f5c8f,0xffe0e6],glowAt:[.5,.6],water:0x1f6f9c,waterTop:0x9fe0e6,dens:.27,min:.8,caus:.55,lamp:[0xfff2ea,2.1],hemi:[0xffeef6,0x8f86a8,.6],key:[0xffeade,1.4],env:.95,glass:.6,shaft:.13,fish:1,flakes:'petales',
    mats(){const kin=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#17131a';g.fillRect(0,0,w,w);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.lineCap='round';g.lineJoin='round';const crack=(x,y,a,n,k)=>{const p=[[x,y]];for(let i=0;i<n;i++){a+=(r()-.5)*1.1;x+=Math.cos(a)*(18+r()*34);y+=Math.sin(a)*(18+r()*34);p.push([x,y]);if(k>1.6&&r()<.22)crack(x,y,a+(r()<.5?1:-1)*(.6+r()*.7),n-i-2,k*.62);}for(const[c,q]of[['#6f4a14',k+2],['#e8b84e',k],['#ffe9a8',k*.35]]){g.strokeStyle=c;g.lineWidth=q;g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.stroke();}};for(let i=0;i<9;i++)crack(r()*w,r()*w,r()*6.28,12,5);},[1,1]);
      return{face:toy(0xffffff,{map:kin,roughness:.18}),body:toy(0x2a2029),trim:std({color:0xe2b04a,metalness:1,roughness:.22}),edge:std({color:0xd9a441,metalness:1,roughness:.26}),knob:toy(0xf7eee2),mark:toy(0xe0442a),dark:toy(0x0b080c,{clearcoat:.2,roughness:.6}),metal:std({color:0xe2b04a,metalness:1,roughness:.2}),feet:toy(0xe0442a),inside:toy(0xf2e8ec),label:toy(0xffffff,{map:label('#f7eee2','#2a2029','#e0442a')}),plate:std({map:plate('#f0c86a'),transparent:true,metalness:.4,roughness:.3}),lamps:lampSet([0xffa6c6],0x3a2c38)};},
    env3(a){a.room(0xf6eef8,0x9d8bb4,.6);a.box(0xffffff,8,[-2.2,2.1,4.4],[1.3,1.0,.1]);a.box(0xffd9e6,5,[4.6,2.6,2.6],[.8,3,.1]);a.box(0xffffff,3,[0,6,-1],[4,.1,2]);}},
  {id:'espace',name:'Espace',sub:'Fusée, cratères et étoiles',bg:[0x18204e,0x05060f,0x5038a0],glowAt:[.62,.68],stars:1,water:0x101646,waterTop:0x5a6ae0,dens:.2,min:.6,caus:.25,lamp:[0xeaf0ff,2.3],hemi:[0xaab4ff,0x1a1838,.55],key:[0xffffff,1.6],env:1,glass:.7,shaft:.09,fish:1,flakes:'etoiles',
    mats(){const pan=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#eef0f5';g.fillRect(0,0,w,w);let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<26;i++){g.fillStyle=`rgba(${150+r()*50|0},${160+r()*50|0},${185+r()*50|0},.22)`;g.fillRect(Math.floor(r()*16)*64,Math.floor(r()*16)*64,64*(1+Math.floor(r()*3)),64*(1+Math.floor(r()*2)));}g.strokeStyle='#a9aebf';g.lineWidth=3;for(let i=0;i<=16;i+=2){g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke();for(let k=0;k<6;k++){const x=Math.floor(r()*16)*64;g.beginPath();g.moveTo(x,i*64);g.lineTo(x,i*64+128);g.stroke();}}g.fillStyle='#8f95a8';for(let i=0;i<16;i+=2)for(let k=0;k<32;k++){g.beginPath();g.arc(k*32+10,i*64+10,2.6,0,7);g.fill();}g.fillStyle='#ff6b2c';g.fillRect(0,560,w,26);g.fillRect(0,596,w,8);},[1,1]);
      return{face:toy(0xffffff,{map:pan,roughness:.36,clearcoat:.5}),body:toy(0xdfe3ee,{roughness:.4,clearcoat:.4}),trim:toy(0x23263d),edge:toy(0xff6b2c),knob:toy(0x2a2d47),mark:glow(0xff8a3c,1.4),dark:std({color:0x14162a,roughness:.6}),metal:std({color:0xd5d9e6,metalness:1,roughness:.2}),feet:toy(0x2a2d47),inside:std({color:0x12142c,roughness:.8}),label:toy(0xffffff,{map:label('#eef0f5','#23263d','#ff6b2c')}),plate:std({map:plate('#23263d'),transparent:true,roughness:.35}),lamps:lampSet([0x7ff5ff],0x9aa0b4)};},
    env3(a){a.room(0x5a66b0,0x0c0d20,.7);a.box(0xffffff,9,[-2.2,2.1,4.4],[1.3,1.0,.1]);a.box(0xbcd0ff,6,[4.6,2.6,2.6],[.8,3,.1]);a.box(0xb48aff,4,[-5,0,0],[.1,3,2]);a.box(0xffffff,3,[0,6,-1],[4,.1,2]);}},
  {id:'atlantide',name:'Atlantide',sub:'Marbre, or et cité engloutie',bg:[0x8fd0e0,0x3f8fb4,0xfdf0cf],glowAt:[.5,.66],water:0x0a74aa,waterTop:0x9cf2e8,dens:.26,min:.76,caus:.8,lamp:[0xfffaf0,2.2],hemi:[0xffffff,0xa9cfd8,.6],key:[0xfff4dc,1.4],env:.95,glass:.4,shaft:.15,fish:1,
    mats(){const gold={color:0xe6b84a,metalness:1,roughness:.2};const mb=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,w,w);let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;const v=(c,q,n)=>{for(let i=0;i<n;i++){let x=r()*w,y=r()*w,a=.6+r()*.7;g.strokeStyle=c(r());g.lineWidth=q*(.3+r());g.beginPath();g.moveTo(x,y);for(let k=0;k<26;k++){a+=(r()-.5)*.8;x+=Math.cos(a)*26;y+=Math.sin(a)*26;g.lineTo(x,y);}g.stroke();}};g.filter='blur(7px)';v(k=>`rgba(120,130,150,${.12+k*.2})`,26,16);g.filter='none';v(k=>`rgba(110,115,135,${.12+k*.3})`,2.6,26);v(k=>`rgba(205,155,60,${.35+k*.5})`,3,9);},[1,1]);
      return{face:toy(0xffffff,{map:mb,roughness:.24}),body:toy(0xffffff,{map:mb,roughness:.3}),trim:std(gold),edge:std(gold),knob:toy(0x1f4fb0),mark:std(gold),sigle:toy(0xffffff),dark:toy(0x2f3a4e,{clearcoat:.2,roughness:.7}),metal:std(gold),feet:std(gold),inside:toy(0xf3f8f6),label:toy(0xffffff,{map:label('#f4f1ea','#1f4fb0','#c9962e')}),plate:std({map:plate('#a87a1c'),transparent:true,metalness:.5,roughness:.3}),lamps:lampSet([0x4fe0ff],0xcfc7b4)};},
    env3(a){a.room(0xffffff,0xa9d4dc,.55);a.box(0xffffff,7,[-2.2,2.1,4.4],[1.4,1.0,.1]);a.box(0xfff0cc,6,[4.6,2.6,2.6],[.8,3,.1]);a.box(0xffffff,3,[0,6,-1],[4,.1,2]);}},
  {id:'hd2d',name:'Rétro HD',sub:'Pixels en volume, halos et flou de maquette',bg:[0x4a4678,0x161430,0xf0985a],glowAt:[.5,.4],water:0x15405f,waterTop:0x6cc6bd,dens:.25,min:.9,caus:.85,lamp:[0xffd6a0,3.9],hemi:[0x9fb4ff,0x4a3550,.5],key:[0xffc890,1.6],env:.55,glass:.45,shaft:.36,fish:1.06,bloom:.5,thr:.95,post:{dof:4.6,tilt:.5,vig:.7,warm:.6},flakes:'lucioles',
    mats(){const R=(()=>{let s=9;return()=>(s=(s*16807)%2147483647)/2147483647;})(),pl=canvasTex(128,128,(g,w)=>{const c=['#2c3566','#35407a','#3f4c8e','#4a59a2'];for(let j=0;j<w;j++)for(let i=0;i<w;i++){const b=Math.floor(j/16),o=(b%2)*31,e=(i+o)%64===0||j%16===0,h=j%16===1;g.fillStyle=e?'#161a3a':h?'#6c7cc8':c[Math.min(3,Math.floor((Math.sin(j*1.7+b*9+Math.sin(i*.09+b)*2.4)*.5+.5)*2.6+R()*1.3))];g.fillRect(i,j,1,1);}for(let b=0;b<8;b++)for(const x of[5,59]){g.fillStyle='#e2b65a';g.fillRect((x+(b%2)*33)%128,b*16+7,2,2);g.fillStyle='#7a5420';g.fillRect((x+(b%2)*33)%128,b*16+9,2,1);}},[1,1]);pl.magFilter=THREE.NearestFilter;const gold={color:0xf0c060,metalness:1,roughness:.32};
      return{face:std({map:pl,roughness:.55,clearcoat:.25}),body:std({map:pl,roughness:.6}),trim:std(gold),edge:std({...gold,color:0xd9a548}),rivet:std(gold),knob:std(gold),mark:std({color:0x1b1f44}),sigle:glow(0xfff0c8,1),dark:std({color:0x0d0f26,roughness:.8}),metal:std(gold),feet:std({...gold,color:0xb8863a}),inside:std({color:0x1a1f45,roughness:.9}),label:std({map:label('#f3e6c4','#2c3566','#a8482f'),roughness:.8}),plate:std({map:plate('#ffe6a0'),transparent:true,metalness:.4,roughness:.4}),lamps:lampSet([0xffc45e],0x1b1f44)};},
    env3(a){a.room(0x8a86b8,0x2a2440,.7);a.box(0xffd9a8,8,[-2.1,2.0,4.4],[1.1,1.1,.1]);a.box(0xff9a5a,5,[4.6,1.6,2.6],[.8,3,.1]);a.box(0x8fb0ff,3,[0,6,-1],[4,.1,2]);}},
  {id:'briques',name:'Briques',sub:'Reflets et lumière rebondie en direct',bg:[0x27303d,0x090c11,0x56708f],glowAt:[.5,.6],water:0x04305f,waterTop:0x1f86c8,dens:.1,min:.55,caus:.5,lamp:[0xfff2dc,3.3],hemi:[0xcfe0ff,0x3a4250,.22],key:[0xffffff,1.1],env:.46,glass:.6,shaft:.08,fish:.98,bloom:.26,thr:1.35,post:{ao:.9,vig:.45},rt:1,tone:'aces',stud:1,
    mats(){const bump=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.fillStyle='#000';const u=25.6,h=30.7;for(let j=0;j*h<w;j++){g.fillRect(0,j*h,w,2.4);for(let i=-1;i<11;i++)g.fillRect(i*u*4+(j%2)*u*2,j*h,2.4,h);}},[1,1]);const pl=(c,o)=>std({color:c,roughness:.13,bumpMap:bump,bumpScale:1.6,...o}),sm=c=>std({color:c,roughness:.12});
      return{face:pl(0x0a4fc0),body:pl(0x0a4fc0),studs:sm(0x0a4fc0),trim:sm(0xffc400),edge:sm(0xf4f4f0),knob:sm(0xffc400),mark:sm(0xd01a12),dark:sm(0x14161a),metal:sm(0xf4f4f0),feet:sm(0xd01a12),inside:sm(0x9aa1a6),label:std({map:label('#ffc400','#14161a','#d01a12'),roughness:.3,clearcoat:1}),plate:std({map:plate('#ffffff'),transparent:true,roughness:.3}),lamps:lampSet([0xff3b2a,0xffc400,0x54ff8a],0x0a3f98)};},
    env3(a){a.room(0x7d8ea6,0x141920,.6);a.box(0xffffff,9,[-2.2,2.1,4.4],[1.4,.9,.1]);a.box(0xffffff,10,[4.8,2.4,2.4],[.7,3.4,.1]);a.box(0xfff1da,9,[-5,3,-1],[.1,2,3]);a.box(0xffffff,5,[0,6,-1],[5,.1,2.4]);}},
];
export function makeEnv(ren,skin){
  const s=new THREE.Scene(),trash=[];
  const add=(g,m)=>{const o=new THREE.Mesh(g,m);s.add(o);trash.push(g,m);return o;};
  skin.env3({room(t,b,k=1){const g=new THREE.SphereGeometry(12,32,20),p=g.attributes.position,c=[],A=new THREE.Color(t),B=new THREE.Color(b),q=new THREE.Color();for(let i=0;i<p.count;i++){q.lerpColors(B,A,smooth(-6,8,p.getY(i))).multiplyScalar(k);c.push(q.r,q.g,q.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));add(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide}));},
    box(c,k,p,d){const m=new THREE.MeshBasicMaterial({color:c});m.color.multiplyScalar(k);const o=add(new THREE.BoxGeometry(...d),m);o.position.set(...p);o.lookAt(0,0,0);if(d[1]<.2||d[0]<.2)o.rotation.set(0,0,0);}});
  const pm=new THREE.PMREMGenerator(ren),t=pm.fromScene(s,.02).texture;pm.dispose();trash.forEach(x=>x.dispose());return t;
}
