// Aide sans lecture : une main montre le geste, une éponge suit le doigt, une « envie » guide vers l'évolution.
import {SPECIES,EVO,base} from './art.js';
import {ESP,besoinEp} from './vie.js';
import {D,LEVEL,YB} from './tele.js';
import * as THREE from 'three';
const V=THREE.Vector3;
// geste montré, consigne courte, et ce qu'on prépare pour que rien d'autre ne gêne
export const ENVIES={
  toc:['tape','Toque sur la vitre'],calin:['tape','Caresse-le'],tour:['tape','Touche-le : il fait un tour'],repas:['tape','Donne-lui à manger'],guide:['glisse','Promène-le du doigt'],surface:['tape','Touche l\'eau par le dessus'],
  algue:['frotte','Frotte les taches'],piece:['tape','Attrape les bulles à pièce'],paix:['tape','Sépare les bagarreurs'],chaine:['tape','Change d\'aquarium'],tourbillon:['tourne','Fais tourner la télé très vite'],deborde:['secoue','Secoue la télé'],
  nuit:['tape','Dodo, lampe éteinte'],neige:['','Il regarde la neige'],habit:['','Il porte sa tenue'],jeu:['','Joue une partie'],balle:['tape','Relance la balle'],piment:['tape','Lance un piment'],gateau:['tape','Lance un gâteau'],petillant:['tape','Lance un sucre']};
export function makeCoach(G){
  const{$,live,toPx,icon,thumb,face,vu,nom,say,snd,pop,vie,anc,near}=G,S=()=>G.S(),o={m:null};
  /* ---- la main ---- */
  const main=$('main'),geste=main.firstElementChild;geste.prepend(thumb(icon('main')));geste.append(thumb(icon('eponge')));
  let vue=null,vueT=0,pause=4,suite=0;
  const cacher=()=>{if(vue){vue=null;main.hidden=true;}};
  // g : tape, glisse, frotte, tourne, secoue ; ou : fonction qui rend le point à montrer
  const montre=o.montre=(g,ou,d=2.9)=>{if(!g)return;vue=ou;vueT=d;main.className=g;main.hidden=false;place();};
  function place(){const p=vue?.();if(!p){cacher();return;}main.style.transform=`translate(${p.x}px,${p.y}px)`;}
  const surL=l=>()=>live.get(l.f.id)===l?toPx(near.l===l?l.m.position:l.pos):null,surB=l=>()=>live.get(l.f.id)===l?toPx(l.need&&l.bub&&near.l!==l?l.bub.position:near.l===l?l.m.position:l.pos):null,sur3=f=>()=>{const p=f();return p&&toPx(p);};
  o.tremie=()=>montre('tape',sur3(()=>anc.hopper()),3.4);
  /* ---- l'éponge ---- */
  const ep=$('eponge');ep.append(thumb(icon('eponge')));let epT=0,ax=0,ang=0;
  o.eponge=(x,y,dx=0)=>{if(ep.hidden){ep.hidden=false;ax=x;ang=0;}ang+=(Math.max(-1,Math.min(1,dx/14))*22-ang)*.4;ep.style.transform=`translate(${x}px,${y}px) rotate(${ang}deg)`;epT=.25;cacher();};
  o.pose=()=>{epT=0;ep.hidden=true;};
  /* ---- une envie : le déclic d'un poisson, un seul geste, un compteur ---- */
  const box=$('mission');let txt='',fini=0,prep=0;
  const e=()=>ESP[base(o.m.f.sp)];
  o.k=()=>o.m&&!fini?o.m.k:'';
  o.peut=f=>{if(!f||!f.adult||f.sp>=EVO||f.id<0)return false;const q=ESP[base(f.sp)];return(f.dc||0)<q.n&&!!ENVIES[q.k];};
  o.lancer=l=>{if(!l||!o.peut(l.f)||G.jeu())return false;o.fin(true);const k=ESP[base(l.f.sp)].k;o.m={l,f:l.f,k,t:0,h:.6,p:0,long:['neige','habit','nuit','jeu'].includes(k),v:l.f.dc||0};fini=0;txt='';if(['envie','amour','faim','jouer'].includes(l.need))G.setNeed(l,null);
    G.stopFollow();if(near.l&&(near.l!==l||!['calin','tour','guide'].includes(k)))G.leave(near.l);box.querySelector('span').replaceChildren(face(...vu(l.f)));prepare();snd.love();return true;};
  function prepare(){const m=o.m,k=m.k,l=m.l,s=S();
    if(['calin','tour','guide'].includes(k))G.visit(l,600);
    else if(k==='balle')G.balle(l);
    else if(k==='algue'){if(!G.dirt.length)for(let i=0;i<3;i++)G.stain();}
    else if(k==='nuit'){if(!s.night)G.lampe();}
    else if(k==='neige'){if(G.skin()!=='noel'&&!s.obj?.neige)G.chaine('noel');}
    else if(k==='habit'){if(!m.f.hat){if(s.acc.length)G.habiller(m.f.id);else{G.ouvrir('oeufs');say('Choisis-lui d\'abord une tenue',4);}}}
    else if(k==='jeu')G.ouvrir('jeux');
    else if(k==='surface')m.p=1.6;}
  // où poser la main pour l'envie en cours
  function cible(){const m=o.m,l=m.l;switch(m.k){case'toc':return sur3(()=>new V(.1,YB+(LEVEL-YB)*.5,D.z(1)));case'calin':case'tour':case'guide':return surL(l);case'repas':case'piment':case'gateau':case'petillant':return sur3(()=>anc.hopper());case'surface':return sur3(()=>new V(D.hole.x,D.hole.y,D.hole.z));
    case'algue':return sur3(()=>G.tacheVue()?.o.position);case'piece':return sur3(()=>G.coins[0]?.g.position);case'balle':return sur3(()=>G.laBalle());case'paix':{const q=[...live.values()].find(l=>l.need==='bagarre');return q&&surB(q);}case'chaine':return sur3(()=>anc.dial());case'nuit':return S().night?null:sur3(()=>anc.lamp());case'tourbillon':case'deborde':return sur3(()=>new V(0,YB-.42,D.z(1.1)));}return null;}
  const montrer=()=>{const c=cible();if(c)montre(ENVIES[o.m.k][0],c);};
  box.querySelector('.fait').onclick=()=>{const m=o.m;if(!m||fini)return;m.t=0;const k=m.k;if(k==='repas')G.feed(m.l);else if(['piment','gateau','petillant'].includes(k))G.friandise(k,m.f.id);else if(k==='jeu'||k==='habit'&&!m.f.hat)prepare();else{if(k==='nuit'&&!S().night)G.lampe();montrer();}};
  box.querySelector('.x').onclick=()=>{snd.blip();o.fin();};
  o.fin=(vite)=>{const m=o.m;o.m=null;box.hidden=true;cacher();if(m&&near.l===m.l)near.d=near.t+(vite?0:.3);};
  function suivre(dt){const m=o.m,q=e(),f=m.f;if(!live.has(f.id)||G.jeu()&&m.k!=='jeu'){o.fin();return;}
    box.hidden=!!G.jeu()||G.sheetOpen();if(vie.sc){box.hidden=true;return;}
    const v=f.dc||0,t=q.n>=60?Math.floor(v/q.n*100)+' %':Math.floor(v)+'/'+q.n;if(t!==txt){txt=t;box.querySelector('b').textContent=ENVIES[m.k][1];box.querySelector('em').textContent=t;box.querySelector('i').style.width=v/q.n*100+'%';box.classList.remove('plus');void box.offsetWidth;box.classList.add('plus');}
    if(fini){if((fini-=dt)<=0)o.fin();return;}
    if(v>=q.n){fini=2.6;box.querySelector('b').textContent='Bravo !';box.querySelector('em').textContent='';snd.win();const p=near.l===m.l?m.l.m.position:m.l.pos;pop('star',p,6,.18);pop('etincelle',p,6,.16);const b=besoinEp(f.sp);say((f.ep||0)>=b?`${nom(f)} est prêt à évoluer !`:`Envie comblée. Encore un peu de bonheur et ${nom(f)} évolue : ${Math.floor((f.ep||0)/b*100)} %`,5);return;}
    // une envie oubliée se range toute seule : elle ne doit pas retenir le reste du bac
    if(v!==m.v||G.idle()<.3){m.v=v;m.t=0;}else if(!m.long&&(m.t+=dt)>45){o.fin();return;}
    if(m.p>0){m.p-=dt;G.penche(.62,dt);}
    prep-=dt;if(prep<0){prep=1.4;if(m.k==='algue'){if(!G.dirt.length)G.stain();else if(!G.tacheVue()&&!G.doigt())G.viser(G.dirt[0].face);}if(m.k==='piece'&&G.coins.length<3)G.coin();if(m.k==='balle'&&!G.laBalle())G.balle(m.l);if(m.k==='paix'&&![...live.values()].some(l=>l.need==='bagarre'))G.bagarre(m.l);if(['calin','tour','guide'].includes(m.k)&&near.l!==m.l&&!G.doigt())G.visit(m.l,600);}
    if(G.idle()<.4&&m.k!=='nuit')m.h=4;m.h-=dt;if(m.h<0&&!G.doigt()){m.h=5.5;montrer();}}
  /* ---- le coup de pouce : si une demande reste sans réponse, la main montre où toucher ---- */
  const ORDRE=['valise','triste','evo','union','faim','amour','jouer','bagarre','envie','chaine'];
  // un ventre vide se remplit à la trémie, le reste se règle sur le poisson
  const ou=b=>b.need==='faim'||['triste','valise'].includes(b.need)&&vie.manque(b.f)==='v'?sur3(()=>anc.hopper()):surB(b);
  function besoinVisible(){const s=S();if(G.oeuf()){const p=G.oeuf();return['oeuf','tape',()=>p&&G.oeuf()];}
    let b=null,r=99;for(const l of live.values()){const i=ORDRE.indexOf(l.need);if(l.f.id>0&&i>=0&&i<r&&(l.bt||0)>1.5){r=i;b=l;}}
    if(b&&r<4)return[b.need+b.f.id,'tape',ou(b)];
    const n=vie.nids.find(q=>vie.reste(q.n)<=0);if(n)return['nid','tape',sur3(()=>n.oe.position)];
    if(G.tacheVue())return['algue','frotte',sur3(()=>G.tacheVue()?.o.position)];
    return b?[b.need+b.f.id,'tape',ou(b)]:null;}
  o.tick=dt=>{if(epT>0&&!G.doigt()&&(epT-=dt)<=0)o.pose();
    if(o.m)suivre(dt);
    if(vue){vueT-=dt;if(vueT<=0||G.doigt()||G.sheetOpen())cacher();else place();}
    if(o.m||S().main===0||G.jeu()||G.sheetOpen()||vie.sc||G.occupe()){return;}
    // discret : après trois rappels sans réponse, la main se tait jusqu'au prochain toucher
    if(G.idle()<.3){suite=0;pause=Math.max(pause,(S().mains|0)>12?9:4.5);}
    if(vue||(pause-=dt)>0||suite>=2)return;const b=besoinVisible();if(!b){pause=1;return;}const kM=b[0].replace(/\d+$/,''),mk=S().mk??={};if((mk[kM]|0)>=4&&!['valise','oeuf'].includes(kM)){pause=3;return;}mk[kM]=(mk[kM]|0)+1;suite++;pause=9;S().mains=(S().mains|0)+1;montre(b[1],b[2]);};
  return o;
}
