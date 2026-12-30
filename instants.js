// Les instants : de temps en temps, deux ou trois poissons font quelque chose ensemble. Rien à faire, juste à regarder.
// Un petit appareil photo apparaît au-dessus d'eux ; un toucher suffit, et la photo rejoint la collection de l'album.
import * as THREE from 'three';
import {SPECIES} from './art.js';
import {D,LEVEL,YB} from './tele.js';
const V=THREE.Vector3,TAU=Math.PI*2;
// k nom court, n titre, d ce qu'il faut pour le voir ; T durée ; q qui peut le jouer ; pas : où se tient chacun, dans le plan de l'image
export const INSTANTS=[
  {k:'bisou',n:'Le bisou',d:'Deux amis'},{k:'coeur',n:'Le cœur à deux',d:'Deux grands amis'},{k:'ronde',n:'La ronde',d:'Au moins trois'},
  {k:'train',n:'Le petit train',d:'Au moins trois'},{k:'pyramide',n:'La pyramide',d:'Trois acrobates'},{k:'saut',n:'Saute-mouton',d:'Deux joueurs'},
  {k:'miroir',n:'Le miroir',d:'Deux imitateurs'},{k:'passe',n:'Passe et va',d:'Deux et une balle'},{k:'anneau',n:'Le rond de bulle',d:'Un souffleur, un plongeur'},
  {k:'taxi',n:'Le taxi',d:'Un grand ou un crabe, et un petit'},{k:'coucou',n:'Coucou !',d:'Un grand et un petit'},{k:'sieste',n:'La sieste en tas',d:'Lampe éteinte'},
];
export function makeInstants(G){
  const{live,tank,U,spr,icon,pop,snd,say,buzz,rand,pick,clamp,lerp,toPx,B}=G,$=id=>document.getElementById(id),S=()=>G.S(),o={e:null,t:rand(45,75),paye:-1e9};
  const ease=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k);},va=x=>{const k=((x%2)+2)%2;return k<1?k:2-k;};// aller-retour entre 0 et 1
  const K=l=>SPECIES[l.f.sp],gr=l=>(l.f.adult?1:.72)*(l.sz||1),demi=l=>.4*((K(l).w||36)/36)*gr(l),haut=l=>.3*((K(l).h||34)/34)*gr(l),gros=l=>demi(l)>.52||(K(l).big||1)>1.2;
  const libres=()=>[...live.values()].filter(l=>l.f.id>0&&!l.need&&!l.ctrl&&!l.off&&!l.trick&&!l.boost&&G.near.l!==l),nage=()=>libres().filter(l=>K(l).m!=='crab'),nom=l=>G.vie().nom(l.f);
  const paire=(L,min=0)=>{let b=null,m=-1;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const v=G.vie().lien(L[i].f,L[j].f);if(v<min)continue;const q=v*.012+Math.random();if(q>m){m=q;b=[L[i],L[j]];}}return b;},melange=L=>L.slice().sort(()=>Math.random()-.5);
  const petits=()=>nage().filter(l=>!gros(l));
  // une fois par passage : f se déclenche au moment dit, sans jamais se répéter
  const fois=(e,k,oui,f)=>{const v=e.dit??={};if(!oui){v[k]=0;return;}if(!v[k]){v[k]=1;f();}},au=(e,a)=>new V().copy(a.pos).setY(a.pos.y+.1),objet=(e,ob)=>{tank.add(ob);(e.objets??=[]).push(ob);return ob;};
  const DEF={
    bisou:{T:8.6,q:()=>paire(petits()),pas(e,i,t){const c=(t%2.850)/2.850,g=c<.34?lerp(.44,0,ease(0,.34,c)):c<.6?0:lerp(0,.44,ease(.6,.8,c)),s=i?1:-1;if(!i)fois(e,'b',c>.35&&c<.6,()=>{pop('heart',e.C.clone().setY(e.C.y+.2),4,.17);snd.love();e.L.forEach(l=>{l.joy=.5;});});return{x:s*(g/2+demi(e.L[i])*.9),y:.03*Math.sin(t*3+i),r:-s,rz:c>.35&&c<.6?.1:0};}},
    coeur:{T:9,q:()=>paire(petits(),30),pas(e,i,t){const a=ease(0,6.4,t)*.35*Math.PI+clamp(t/6.4,0,1)*.65*Math.PI,s=i?1:-1,x=Math.sin(a)**3*.86,y=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17*.74+.06;
        // chacun trace sa moitié, en petits cœurs qui restent
        const n=Math.floor(t/.29),v=e.dit??={};if(t>0&&t<6.4&&v['c'+i]!==n){v['c'+i]=n;const h=objet(e,spr(icon('heart'),.12));h.renderOrder=7;h.position.copy(e.L[i].pos);h.né=t;}if(!i)fois(e,'fin',t>6.6,()=>{pop('heart',e.L[0].pos,5,.2);snd.win();});
        if(!i)for(const h of e.objets||[])h.scale.setScalar(.13*Math.min(1,(t-h.né)*4)*(t>6.6?1+.22*Math.max(0,Math.sin((t-6.6)*7)):1));return t>6.5?{x:s*demi(e.L[i])*.95,y:-.76,r:-s}:{x:s*Math.max(x,.1),y,r:t<.1?s:0};}},
    ronde:{T:8.5,q:()=>{const L=melange(petits());return L.length>2?L.slice(0,D.n>1?5:4):null;},pas(e,i,t){const n=e.L.length,a=t*1.25+i/n*TAU+.6,r=Math.min(B.x-.12,.34+.115*n);if(!i)fois(e,'r'+Math.floor(t/1.25),t>0,()=>{pop('note',e.C,1,.17);snd.fil('ronde',.022,2);});return{x:Math.cos(a)*r,y:Math.sin(a)*r*.8,rz:.45*Math.cos(a)};}},
    train:{T:9,q:()=>{const L=melange(petits());return L.length>2?L.slice(0,D.n>1?6:4):null;},pas(e,i,t){const X=B.x-.05,u=(t*.62-i*.5)/(X*2)+1.06;fois(e,'t'+i,t>1+i*.3,()=>{pop('bulle',au(e,e.L[i]),2,.08);if(!i)snd.fil('train',.02,0,true);});return{x:lerp(-X,X,va(u)),y:.15*Math.sin(t*2.300-i*1.05)+(i%2?.02:0),rz:.2*Math.cos(t*2.300-i*1.05)};}},
    pyramide:{T:8,q:()=>{const L=melange(petits());return L.length>2?(L.length>5&&D.n>1?L.slice(0,6):L.slice(0,3)).sort((a,b)=>demi(b)-demi(a)):null;},pas(e,i,t){const n=e.L.length,R=n>3?[[-1,0],[0,0],[1,0],[-.5,1],[.5,1],[0,2]]:[[-.5,0],[.5,0],[0,1]],[c,l]=R[i],w=.84,h=.54,k=ease(.5+l*.7,1.3+l*.7,t),b=t>.6+l*.8?.035*Math.sin(t*2.600)*l:0;if(!i)fois(e,'ta',t>(n>3?2.9:2.200),()=>{const p=e.C.clone();p.y+=.6;pop('star',p,6,.17);snd.win();buzz([12,40,12]);});return{x:c*w+b,y:-.42+l*h+(1-k)*(l?.7:0),r:1,rz:.05*Math.sin(t*2.600+i)*(l+.3)};}},
    saut:{T:8.4,q:()=>paire(petits()),pas(e,i,t){const T=1.35,k=Math.floor(Math.max(0,t)/T),c=clamp((Math.max(0,t)%T)/T*1.300-.15,0,1),s=k%2?-1:1;if(i)return{x:0,y:-.3-.09*Math.sin(c*Math.PI),r:-s,ky:1-.12*Math.sin(c*Math.PI)};fois(e,'s'+k,c>.12&&t>0,()=>{snd.fil('saut',.024,1);pop('bulle',e.L[0].pos,2,.09);});return{x:s*lerp(-.88,.88,ease(0,1,c)),y:-.3+.92*Math.sin(c*Math.PI),r:s,rz:1.100*Math.cos(c*Math.PI)*(c>0&&c<1?1:0)};}},
    miroir:{T:8,q:()=>paire(petits()),pas(e,i,t){const s=i?1:-1,w=t*2.1,sp=[2.4,5.4].reduce((a,q)=>a+TAU*ease(q,q+.9,t),0);if(!i)for(const q of[2.4,5.4])fois(e,'m'+q,t>q,()=>{snd.fil('miroir',.024,2,true);e.L.forEach(l=>pop('etincelle',l.pos,2,.13));});return{x:s*(.56+.07*Math.sin(w*.5)),y:.27*Math.sin(w),rz:.34*Math.cos(w)+sp,r:-s};}},
    passe:{T:8.6,q:()=>paire(petits()),pas(e,i,t){const T=1.2,k=Math.floor(Math.max(0,t)/T),c=(Math.max(0,t)%T)/T,s=k%2?-1:1,X=.92;if(!i){const b=e.balle??=objet(e,spr(icon('balle',G.peau()),.27)),n=e.n,R=e.R,x=s*lerp(-X+.42,X-.42,c);b.renderOrder=8;b.position.copy(e.C).addScaledVector(R,x);b.position.y+=.06+.72*4*c*(1-c)*.62;b.material.rotation=-t*4*s;b.visible=t>-.2;fois(e,'p'+k,t>0,()=>{snd.fil('passe',.025,1);});}
        const h=Math.max(0,1-(t%(T*2)-(i?T:0)+T*2)%(T*2)*4);return{x:(i?1:-1)*X,y:.03*Math.sin(t*2+i),r:i?-1:1,rz:.55*h};}},
    anneau:{T:8.6,q:()=>paire(petits()),pas(e,i,t){if(!i){const a=e.an??=objet(e,new THREE.Mesh(new THREE.TorusGeometry(1,.075,14,48),G.bulle)),k=ease(.7,2,t),r=.12+.34*k;a.visible=t>.7;a.scale.set(r,r,r);a.position.copy(e.C).addScaledVector(e.R,lerp(-.5,.06,k));a.position.y+=.02*Math.sin(t*2);a.rotation.y=Math.atan2(e.R.x,e.R.z)-.62;a.renderOrder=6;fois(e,'o',t>.65,()=>{snd.bulles(4);pop('bulle',a.position,4,.08);});if(t>.5&&t<1.1)e.L[0].open=.2;return{x:-1.02,y:.02,r:1,rz:t<1?.15:0};}
        const x=t<2.3?1.05:t<4.300?lerp(1.05,-.34,ease(2.3,4.1,t)):t<5?-.34:lerp(-.34,1.05,ease(5,6.8,t));for(const q of[3.1,5.9])fois(e,'x'+q,t>q,()=>{snd.fil('anneau',.026,3,true);pop('etincelle',e.L[1].pos,3,.14);});return{x,y:.02*Math.sin(t*3),r:t<4.600?-1:1};}},
    taxi:{T:9,q:()=>{const L=libres(),A=L.filter(l=>K(l).m==='crab'||gros(l)),b=pick(A);if(!b)return null;const p=L.filter(l=>l!==b&&K(l).m!=='crab'&&!gros(l)).sort((a,c)=>demi(a)-demi(c));return p.length?[b,p[0]]:null;},pas(e,i,t){const b=e.L[0],crab=K(b).m==='crab',X=Math.max(.3,B.x-demi(b)*.8),u=t*.2+.28,x=lerp(-X,X,va(u)),r=((u%2)+2)%2<1?1:-1;if(i){fois(e,'h',t>.8,()=>{snd.fil('taxi',.024,2,true);pop('heart',au(e,e.L[1]),3,.13);});return{x:x+r*.04,suit:b,h:haut(b)*(crab?.9:.86)+haut(e.L[1])*.62+.03*Math.abs(Math.sin(t*6)),r,ky:1+.05*Math.sin(t*12)};}return{x,y:crab?0:-.26+.03*Math.sin(t*2),sol:crab,r};}},
    coucou:{T:8.8,q:()=>{const L=nage().sort((a,b)=>demi(b)*haut(b)-demi(a)*haut(a)),b=L[0],p=L.at(-1);return L.length>1&&demi(b)>demi(p)*1.08?[b,p]:null;},pas(e,i,t){const b=e.L[0],T=2.2,k=Math.floor(Math.max(0,t)/T),c=(Math.max(0,t)%T)/T,f=k%3,m=ease(.12,.34,c)*(1-ease(.62,.8,c));if(!i){fois(e,'c'+k,c>.3&&t>0,()=>{snd.fil('coucou',.024,2);pop('heart',e.L[1].pos,1,.13);});return{x:0,y:.03*Math.sin(t*1.7),r:c>.55&&f<2?(f?-1:1):f?1:-1};}
        return f<2?{x:(f?-1:1)*(demi(b)*.98)*m,y:.06,z:-.34,r:f?-1:1,rz:.12}:{x:.06,y:(haut(b)*1.25+.08)*m,z:-.34,r:1,rz:.25*m};}},
    sieste:{T:10,nuit:1,q:()=>{const L=melange(petits());return L.length>1?L.slice(0,4).sort((a,b)=>demi(b)-demi(a)):null;},pas(e,i,t){{const z=Math.floor(t/1.5);if(t>0&&z%e.L.length===i)fois(e,'z'+z,true,()=>pop('zzz',au(e,e.L[i]),1,.17));}return{x:(i%2?.09:-.09)*(i?1:0),y:-.62+i*.42,row:1,r:i%2?-1:1,ky:1+.035*Math.sin(t*1.8+i),rz:.03*Math.sin(t*.9+i),dort:1};}},
  };
  const joue=(k,L)=>{const Q=DEF[k];const e=o.e={k,Q,L,t:-1.7,C:new V(),n:new V(0,0,1),R:new V(1,0,0),pris:false,vu:false};plan(e);L.forEach((l,i)=>{l.rest=0;l.trick=null;l.ctrl=(l,dt)=>mene(e,i,l,dt);});};
  // le centre de la scène, face à celui qui regarde, au plus dégagé
  function plan(e){const n=e.n.copy(U.uCamT.value).setY(0).normalize();e.R.set(n.z,0,-n.x);e.C.set(0,lerp(YB,LEVEL,.545),D.oz).addScaledVector(n,Math.min(.42,(B.z1-D.oz)*.6));}
  const w=new V();
  function mene(e,i,l,dt){const q=e.Q.pas(e,i,Math.max(0,e.t),l);w.copy(e.C).addScaledVector(e.R,q.x).addScaledVector(e.n,q.z||0);w.y+=q.y||0;if(q.sol)w.y=G.decor().floor(w.x,w.z)+(K(l).h||34)*.03/2-.045;if(q.suit){w.copy(q.suit.pos).addScaledVector(e.n,-.02);w.x+=e.R.x*q.r*.04;w.y=q.suit.pos.y+q.h;}
    w.x=clamp(w.x,-B.x-.1,B.x+.1);w.z=clamp(w.z,B.z0,B.z1);w.y=clamp(w.y,YB+.3,LEVEL-.22);
    // ils se rejoignent en douceur, puis suivent la figure de près
    const g=e.t<0?3.2:lerp(3.2,q.suit?16:9,Math.min(1,e.t*1.6));l.vel.subVectors(w,l.pos).multiplyScalar(g);const v=l.vel.length(),m=e.t<0?2.1:9;if(v>m)l.vel.multiplyScalar(m/v);l.pos.addScaledVector(l.vel,dt);l.vel.multiplyScalar(q.dort?.05:.55);
    l.regard=e.t<-.5?0:q.r||0;l.rz=e.t<0?0:q.rz||0;l.ky=q.ky||1;l.row=q.row??null;l.wake=q.dort?0:1.5;}
  const rends=l=>{l.ctrl=null;l.regard=0;l.rz=0;l.ky=1;l.row=null;l.wait=0;l.vel.multiplyScalar(.4);};
  o.fin=()=>{const e=o.e;if(!e)return;o.e=null;for(const l of e.L)if(live.get(l.f.id)===l)rends(l);for(const q of e.objets||[]){tank.remove(q);if(q.isMesh)q.geometry.dispose();else q.material.dispose();}o.t=rand(70,130);$('instant').hidden=true;};
  const possibles=()=>INSTANTS.filter(i=>{const Q=DEF[i.k];return!!Q.nuit===G.nuit()>.5&&Q.q();});
  o.pret=()=>!o.e&&o.t<=0&&possibles().length>0;
  // ceux qu'on n'a jamais vus passent plus souvent
  o.lancer=k=>{if(o.e)return false;let L=null;if(!k){const P=possibles();if(!P.length)return false;let t=P.reduce((a,i)=>a+(S().ins?.[i.k]?1:2.8),0)*Math.random();k=(P.find(i=>(t-=S().ins?.[i.k]?1:2.8)<0)||P[0]).k;}L=DEF[k].q();if(!L)return false;joue(k,L);return true;};
  // l'image se rapproche à peine, le temps de la scène
  const doux={p:null,z:1.17};Object.defineProperty(o,'approche',{get(){if(!o.e||o.e.t<-.8||o.e.t>o.e.Q.T-.6)return null;doux.p=o.e.C;return doux;}});
  o.on=()=>!!o.e;o.montre=()=>o.e&&o.e.t>.35&&o.e.t<o.e.Q.T-.2;
  /* ---- le cadre de la photo : un carré autour d'eux ---- */
  o.cadre=()=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;const u=G.unit();for(const l of o.e.L){const p=toPx(l.m.position),x=demi(l)*u*1.15,y=haut(l)*u*1.3;a=Math.min(a,p.x-x);c=Math.max(c,p.x+x);b=Math.min(b,p.y-y);d=Math.max(d,p.y+y);}if(o.e.k==='coeur'){const p=toPx(e2.copy(o.e.C));a=Math.min(a,p.x-u);c=Math.max(c,p.x+u);b=Math.min(b,p.y-u*.9);d=Math.max(d,p.y+u*.95);}const s=Math.min(Math.max(c-a,d-b,u*1.3)*1.12,Math.min(G.VW(),G.VH())*.97),x=clamp((a+c)/2-s/2,0,G.VW()-s),y=clamp((b+d)/2-s/2,0,G.VH()-s);return{left:x,top:y,width:s,height:s,right:x+s,bottom:y+s};};const e2=new V();
  const def=k=>INSTANTS.find(i=>i.k===k);
  /* ---- la récompense : la première photo d'un instant compte bien plus ---- */
  o.gagner=()=>{const e=o.e;if(!e||e.pris)return null;e.pris=true;const s=S(),neuf=!s.ins?.[e.k],T=G.temps(),or=neuf?40:T-o.paye>60?15:0;o.paye=T;(s.ins??={})[e.k]=(s.ins[e.k]|0)+1;if(or)G.gain(or);G.vie().xp(neuf?15:2);for(const l of e.L){l.joy=1.2;G.vie().soin(l,8,'calin');}
    const n=INSTANTS.filter(i=>s.ins[i.k]).length;if(neuf&&n===INSTANTS.length){s.egg++;G.vie().xp(80);setTimeout(()=>say('Les douze instants sont dans l\'album : un œuf rare offert !',5),2600);G.hud();}G.save();return{k:e.k,n:def(e.k).n,neuf,or,c:n};};
  o.photo=()=>{const e=o.e;if(!e||e.pris||!o.montre())return false;const r=o.cadre(),n=def(e.k).n;$('instant').hidden=true;G.eclair(r);snd.shutter();buzz(20);const d=G.garder(r,n,e.k),R=o.gagner();o.classer(e.k,d);G.tirage(d,n,R);return true;};
  /* ---- la collection : une petite image par instant, sur cet appareil ---- */
  const CLE=G.cle+'-instants';let C={};try{C=JSON.parse(localStorage.getItem(CLE))||{};}catch{}
  o.classer=(k,d)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=168;c.getContext('2d',{willReadFrequently:true}).drawImage(i,0,0,168,168);C[k]=c.toDataURL('image/jpeg',.8);try{localStorage.setItem(CLE,JSON.stringify(C));}catch{}};i.src=d;};
  o.image=k=>C[k];
  o.nettoyer=async noire=>{let n=0;for(const k in C)if(await noire(C[k])){delete C[k];n++;}if(n)try{localStorage.setItem(CLE,JSON.stringify(C));}catch{}};
  // toucher un des acteurs vaut l'appareil photo
  o.tap=(x,y)=>{if(!o.montre()||o.e.pris)return false;const u=G.unit();return o.e.L.some(l=>{const p=toPx(l.m.position);return Math.hypot(p.x-x,p.y-y)<Math.max(30,demi(l)*u);})&&o.photo();};
  $('instant').onclick=()=>o.photo();
  o.tick=dt=>{const e=o.e,g=G.jeu(),libre=G.posee()||g?.free;if(!e){if(o.t>0)o.t-=dt*(g?.free?2.2:1);else if(libre&&G.pretRegard())o.lancer()||(o.t=20);return;}
    e.t+=dt;if(g&&!g.free||e.t>e.Q.T||!G.pretRegard()||e.L.some(l=>live.get(l.f.id)!==l||l.off||l.need==='valise'||G.near.l===l)||!!e.Q.nuit!==G.nuit()>.5&&e.t>0){o.fin();return;}
    plan(e);
    // les autres s'écartent vers le fond : on ne voit que ceux qui jouent
    if((e.eca=(e.eca||0)-dt)<0){e.eca=.7;for(const l of live.values())if(!e.L.includes(l)&&!l.ctrl&&!l.need){const s=l.pos.x*e.R.x+l.pos.z*e.R.z<0?-1:1;l.goal.set(0,l.pos.y,D.oz).addScaledVector(e.R,s*B.x*rand(.72,1)).addScaledVector(e.n,-1);l.goal.x=clamp(l.goal.x,-B.x,B.x);l.goal.z=clamp(l.goal.z,B.z0,B.z1);l.goal.y=clamp(l.goal.y,B.y0,B.y1);l.wait=2;l.rest=0;}}
    const vis=o.montre()&&!e.pris&&!libre&&!G.sheetOpen(),b=$('instant');if(vis!==e.vu){e.vu=vis;b.hidden=!vis;if(vis){snd.note(4,.02);snd.note(6,.016,.13);G.vie().lecon?.('instant','Un instant à ne pas rater : touche l\'appareil photo',4);}}
    if(vis){const r=o.cadre(),m=34;// au-dessus de la télé ; à l'horizontale, sur son côté, là où il n'y a rien
      if(G.lay.wide)b.style.translate=`${Math.min(G.VW()-m-94,toPx(e2.set(D.half,D.eye,0)).x+m+30)}px ${clamp((r.top+r.bottom)/2,m+60,G.VH()-m-20)}px`;
      else b.style.translate=`${clamp((r.left+r.right)/2,m+8,G.VW()-m-8)}px ${clamp(Math.min(r.top-6,toPx(e2.set(0,D.topY,0)).y-m-10),G.hautLibre()+m,G.VH()-m-90)}px`;b.style.setProperty('--p',(1-clamp((e.t-.35)/(e.Q.T-.55),0,1)).toFixed(3));}};
  return o;
}
