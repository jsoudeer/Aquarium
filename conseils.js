// Conseils : de temps en temps, le jeu propose d'expliquer une chose visible à l'écran. On peut toujours dire non.
// Et pour les jeux : les règles en images, et une étiquette sur les objets qu'on voit pour la première fois.
import {EVO,base} from './art.js';
import {COMPAGNONS} from './vie.js';
import {D,LEVEL,YB} from './tele.js';
import * as THREE from 'three';
const V=THREE.Vector3;
export function makeConseils(G){
  const{$,h,thumb,icon,live,toPx,anc,vie,say,snd,near}=G,S=()=>G.S(),o={offre:null,lecon:null,n:0};
  /* ---- où se trouve ce dont on parle : un point de l'écran et un rayon ---- */
  const page=id=>()=>{const e=$(id);if(!e||!e.offsetParent)return null;const q=e.getBoundingClientRect(),c=G.pt({clientX:(q.left+q.right)/2,clientY:(q.top+q.bottom)/2});return q.width>20&&q.height>20?{x:c.x,y:c.y,r:Math.max(q.width,q.height)/2+7}:null;};
  const point=(f,r=.3)=>()=>{const p=f();if(!p)return null;const q=toPx(p);return q&&{x:q.x,y:q.y,r:Math.max(30,G.unit()*r)};};
  const poisson=f=>{let l=null;return n=>{if(n){const L=[...live.values()].filter(l=>l.f.id>0&&!l.off&&!l.ctrl&&f(l));l=L[Math.floor(Math.random()*L.length)]||null;}if(!l||live.get(l.f.id)!==l)return null;const q=toPx(l.m.position);return{x:q.x,y:q.y,r:Math.max(34,G.unit()*.42*(l.nsc&&l.nk?1+(l.nsc-1)*l.nk:1))};};};
  const comp=()=>COMPAGNONS[D.n];
  // k : son nom ; q : la question ; t, d : l'explication ; ou : l'endroit ; si : quand en parler ; face : la télé se remet de face
  const SUJETS=[
    {k:'nid',q:'Et ce nid, au fond ?',t:'Le nid',d:'Un œuf y dort. Caresse-le pour le réchauffer, touche-le quand il bouge.',ou:point(()=>vie.nids[0]?.oe.position,.3)},
    {k:'piece',q:'Et ces bulles à pièce ?',t:'Les bulles à pièce',d:'Touche-les avant qu\'elles s\'en aillent : 10 pièces chacune.',ou:point(()=>G.coins[0]?.g.position,.2)},
    {k:'bebe',q:'Comment grandit un petit ?',t:'Les petits',d:'Nourris-le et caresse-le : il devient adulte, puis il pourra évoluer.',ou:poisson(l=>!l.f.adult)},
    {k:'voies',q:'Que va-t-il devenir ?',t:'Son évolution',d:'Ce que tu lui donnes le plus décide de sa forme : à manger, des câlins, du jeu, ou du calme lampe éteinte.',ou:poisson(l=>l.f.adult&&l.f.sp<EVO)},
    {k:'tremie',q:'À quoi sert cette boîte ?',t:'La trémie',d:'Touche-la : des granulés tombent. Garde le doigt dessus pour lancer une friandise.',ou:point(()=>anc.hopper(),.42),face:1},
    {k:'molette',q:'À quoi sert ce gros bouton ?',t:'La molette',d:'Elle change d\'aquarium. Garde le doigt dessus : tous les aquariums, le format et le volume.',ou:point(()=>anc.dial(),.42),face:1},
    {k:'compteur',q:'Et ce compteur ?',t:'Tes pièces',d:'Touche-le pour ouvrir le menu : poissons, aquariums, jeux, boutique.',ou:point(()=>anc.menu(),.62),face:1},
    {k:'lampe',q:'Et ce petit bouton rond ?',t:'La lumière',d:'Éteins : ils dorment, et certains brillent dans le noir. À force de rêver, un poisson peut changer de forme.',ou:point(()=>anc.lamp(),.22),face:1},
    {k:'fiche',q:'Comment mieux le connaître ?',t:'Sa fiche',d:'Garde le doigt sur un poisson : son humeur, ses amis, ses tenues et son évolution.',ou:poisson(()=>true)},
    {k:'vitre',q:'Que faire avec la vitre ?',t:'La vitre',d:'Toque deux fois : le plus proche vient te voir. Glisse le doigt : ils le suivent.',ou:point(()=>new V(0,YB+(LEVEL-YB)*.55,D.z(1)),.62),face:1},
    {k:'cadre',q:'Peut-on tourner la télé ?',t:'Le cadre',d:'Attrape-le et glisse pour tourner. Très vite, l\'eau fait un tourbillon.',ou:point(()=>new V(-D.half+.12,YB+(LEVEL-YB)*.3,D.z(1)),.34),face:1},
    {k:'flane',q:'Que font ceux du fond ?',t:'Les flâneurs',d:'Ils se promènent sans rien demander. Dans sa fiche, tu peux en faire ton compagnon.',ou:poisson(l=>!l.f.ac&&live.size>comp())},
    {k:'b-poissons',q:'Qu\'y a-t-il dans Poissons ?',t:'Poissons',d:'Tous tes poissons : ceux du bac, ceux qui se reposent, et leur évolution.'},
    {k:'b-jeux',q:'Qu\'y a-t-il dans Jeux ?',t:'Jeux',d:'Des jeux d\'une minute, ou sans fin. Ceux de l\'aquarium où tu es rapportent plus, et chaque jeu a trois trophées.'},
    {k:'b-chaine',q:'Qu\'y a-t-il dans Aquariums ?',t:'Aquariums',d:'Dix mondes, avec leurs habitants et leur tenue. Un aquarium fermé se visite trois minutes par jour.'},
    {k:'b-oeufs',q:'Qu\'y a-t-il dans Boutique ?',t:'Boutique',d:'Des œufs, des friandises, des chapeaux et de quoi agrandir le bac.'},
    {k:'feed',q:'Et ce gros bouton coloré ?',t:'Nourrir',d:'Il verse des granulés, comme la trémie de la télé.'},
    {k:'b-cam',q:'Et cet appareil photo ?',t:'Photo',d:'Cadre, déclenche : l\'image va dans ton album. Tu peux même poser l\'aquarium dans ta pièce.'},
    {k:'b-rot',q:'Et ce bouton avec la flèche ?',t:'Format',d:'La télé passe en large ou en haut.'},
  ];
  for(const s of SUJETS)s.ou??=page(s.k);
  const vu=s=>!!(S().su||{})[s.k],visible=s=>{const p=s.ou(1);return p&&p.x>8&&p.y>8&&p.x<G.VW()-8&&p.y<G.VH()-8?p:null;},deface=()=>Math.cos(G.yaw())>.75;
  const suivant=(sauf,tout)=>SUJETS.find(s=>s!==sauf&&!(o.faits?.has(s.k))&&(tout||!vu(s)&&(!s.face||deface()))&&visible(s));
  /* ---- la proposition : une bulle en bas, un point d'interrogation sur la chose ---- */
  const B=$('offre'),R=$('repere'),L=$('lecon');B.querySelector('span').append(thumb(icon('mystere',0)));R.append(thumb(icon('mystere',0)));let t=0,dernier=-1e9,cette=0,bas=false;
  const place=(e,p)=>{e.style.transform=`translate(${p.x}px,${p.y}px)`;};
  const range=()=>{o.offre=null;B.hidden=R.hidden=true;};
  // une à la fois, rarement, et de moins en moins si on refuse
  o.pret=()=>S().cons!==false&&G.actif()&&!o.offre&&!o.lecon&&cette<4&&G.temps()>70&&G.temps()-dernier>[230,420,800][Math.min(2,S().cnon|0)]&&!!suivant();
  o.proposer=()=>{const s=suivant();if(!s)return false;o.offre=s;t=15;cette++;dernier=G.temps();B.querySelector('b').textContent=G.fr(s.q);B.hidden=false;snd.blip();return true;};
  $('offre-oui').onclick=()=>{const s=o.offre;range();if(s){S().cnon=0;o.montrer(s);}};
  $('offre-non').onclick=()=>{const s=o.offre;range();if(s){S().cnon=(S().cnon|0)+1;snd.tick();if(S().cnon===3)say('D\'accord, je propose moins souvent. Tout est dans Plus, Explique-moi',4);G.save();}};
  /* ---- la leçon : un projecteur sur la chose, deux lignes de texte ---- */
  o.montrer=s=>{range();G.seul();o.lecon=s;(S().su??={})[s.k]=1;(o.faits??=new Set()).add(s.k);dernier=G.temps();L.querySelector('h4').textContent=s.t;L.querySelector('p').textContent=G.fr(s.d);L.hidden=false;bas=false;document.body.classList.add('lecon');
    $('lecon-autre').hidden=!suivant(s,o.visite);snd.love();G.save();o.tick(0);};
  o.fermer=()=>{if(!o.lecon)return;o.lecon=null;o.visite=false;o.faits=null;L.hidden=true;document.body.classList.remove('lecon');};
  $('lecon-ok').onclick=()=>o.fermer();$('lecon-autre').onclick=()=>{const s=suivant(o.lecon,o.visite);if(s)o.montrer(s);else o.fermer();};
  L.onclick=e=>{if(e.target===L)o.fermer();};
  // la visite demandée depuis le menu : tout ce qui est visible, l'un après l'autre
  o.tout=()=>{o.visite=true;o.faits=new Set();const s=SUJETS.find(s=>!vu(s)&&visible(s))||suivant(null,true);if(s)o.montrer(s);};
  o.on=()=>!!(o.offre||o.lecon);
  o.tick=dt=>{if(o.offre){const p=o.offre.ou();if((t-=dt)<0||!p||!G.calme()){range();return;}R.hidden=false;place(R,{x:p.x,y:p.y-p.r*.72});}
    if(o.lecon){const s=o.lecon;if(!G.calme(true)){o.fermer();return;}if(s.face)G.deface(dt);const p=s.ou()||{x:G.VW()/2,y:G.VH()/2,r:40},i=L.firstElementChild,c=i.nextElementSibling;i.style.width=i.style.height=p.r*2+'px';place(i,{x:p.x-p.r,y:p.y-p.r});
      const H=c.offsetHeight,W=c.offsetWidth;if(!bas&&p.y+p.r+H+26>G.VH())bas=true;else if(bas&&p.y-p.r-H-26<0)bas=false;const y=bas?p.y-p.r-H-16:p.y+p.r+16;place(c,{x:Math.max(12,Math.min(G.VW()-W-12,p.x-W/2)),y:Math.max(12,Math.min(G.VH()-H-12,y))});}};
  /* ---- les règles d'un jeu, en images ---- */
  const F=$('regle');let apres=null;
  o.regles=(m,d,niveau,f)=>{apres=f;F.querySelector('h4').textContent=m.titre||m.n;F.querySelector('div').replaceChildren(...(d===3&&(S().reg?.[m.k]|0)&7?m.r.slice(0,1):m.r).map(([k,n,t])=>h('p',{},thumb(icon(k,n)),h('span',{textContent:t}))),...(d===3?[[m.inf.libre?'sansfin':'chrono',m.inf.sans?'Sans fin : pas de chrono, arrête-toi quand tu veux':m.inf.libre?'Sans fin : pas de chrono, mais c\'est de plus en plus dur':'Sans fin : chaque point redonne du temps, chaque erreur en reprend'],['coin',`${m.plafond} pièces au plus par partie. Le record et les trophées, eux, n\'ont pas de limite`]]:d?[['star',`${niveau} : ${m.dur[d-1]}`]]:[]).map(([k,t])=>h('p',{},thumb(icon(k)),h('span',{textContent:t}))));F.hidden=false;(S().reg??={})[m.k]=(S().reg[m.k]|0)|1<<d;};
  o.regleOn=()=>!F.hidden;o.finRegles=()=>{if(F.hidden)return;F.hidden=true;const f=apres;apres=null;f?.();};
  $('regle-ok').onclick=()=>{snd.love();o.finRegles();};$('regle-non').onclick=()=>$('quit').onclick();
  /* ---- pendant un jeu : une étiquette sur les deux premiers objets de chaque sorte ---- */
  const E=$('etiq');let e=null,eT=0,eP=1;
  o.sansEtiquette=()=>{e=null;E.hidden=true;eP=1;};
  o.jeu=(g,X,dt)=>{if(!X.montre)return;if(e){const la=(eT-=dt)>0&&X.montre(g).some(m=>m[0]===e[0]&&m[1]===e[1]);if(!la){e=null;E.hidden=true;eP=1.6;return;}const p=toPx(e[1]);place(E,{x:Math.max(80,Math.min(G.VW()-80,p.x)),y:p.y-G.unit()*.17});return;}
    if((eP-=dt)>0||g.e<.8)return;eP=.35;const v=S().vuj??={};for(const m of X.montre(g)){const k=g.k+'.'+m[0];if((v[k]|0)>=2)continue;v[k]=(v[k]|0)+1;e=m;eT=2.8;E.firstElementChild.textContent=G.fr(m[2]);E.hidden=false;const p=toPx(m[1]);place(E,{x:p.x,y:p.y-G.unit()*.17});break;}};
  return o;
}
