// La vie des poissons : humeur, évolution, unions, nids, départs, cartes postales et rangs.
// Rien ici ne punit l'absence : jeu fermé ou main posée, l'humeur s'arrête bien avant la tristesse.
import * as THREE from 'three';
import {SPECIES,EVO,NB,NF,TOUTES,base,MOTIFS,genes,voiesDe,voieDe} from './art.js';
import {cle,finir,uid} from './sauvegarde.js';
import {lerp,clamp,smooth} from './decor.js';
import {POIDS,bitM,ORDRE,MONDES,etatMonde,natifs} from './mondes.js';
import {D,LEVEL,YB} from './tele.js';
const V=THREE.Vector3,TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),pick=l=>l[Math.floor(Math.random()*l.length)];

/* ---------- ce que chaque espèce aime ---------- */
// ch : chaîne préférée ; k, n : le déclic qui, avec le bonheur, ouvre l'évolution ; d : le déclic en mots ; c : sa carte postale
const E=(ch,k,n,d,c)=>({ch,k,n,d,c});
export const ESP=[
  E('nature','repas',25,'faire 25 bons repas','Ici le buffet est ouvert jour et nuit, mais personne ne me regarde manger.'),
  E('sakura','habit',600,'porter une tenue 10 minutes','On m\'a applaudie hier. Il manquait quelqu\'un au premier rang.'),
  E('jouet','toc',15,'entendre toquer 15 fois à la vitre','Aucune vitre à l\'horizon. Je me gonfle tout seul, c\'est moins drôle.'),
  E('atlantide','guide',90,'suivre ton doigt 1 minute 30','Le courant est doux, mais il ne va jamais où je voudrais.'),
  E('espace','nuit',360,'passer 6 minutes lampe éteinte','J\'ai trouvé un vrai nuage. Il ne sait pas dire bonne nuit.'),
  E('abysses','petillant',3,'goûter 3 sucres pétillants','Dix mille mètres de fond, vue imprenable sur rien du tout.'),
  E('hd2d','tour',10,'réussir 10 tours','J\'éclaire le pôle en ce moment. Tu me vois de chez toi ?'),
  E('briques','algue',8,'vivre derrière une vitre lavée 8 fois','Plage immense, sable parfait. J\'ai déjà creusé quarante tunnels.'),
  E('noel','surface',10,'voir 10 ronds à la surface','J\'ai sauté plus haut que les mouettes. Elles n\'ont pas compris.'),
  E('sakura','calin',30,'recevoir 30 câlins','Tout le monde sourit ici. Mais pas pour les mêmes raisons.'),
  E('nature','jour',3,'passer 3 jours différents avec toi','Je suis arrivé ce matin. Je repars doucement demain, ou après.'),
  E('sakura','tourbillon',4,'danser dans 4 tourbillons','Le manège d\'ici est très bien. Le tien tournait mieux.'),
  E('jouet','jeu',6,'t\'encourager pendant 6 parties','J\'ai huit bras et personne à chatouiller.'),
  E('noel','neige',300,'voir la neige tomber 5 minutes','Banquise impeccable. On y glisse, on y glisse, on s\'y ennuie.'),
  E('espace','nuit',600,'passer 10 minutes lampe éteinte','Je te fais signe toutes les nuits, entre deux étoiles.'),
  E('hd2d','guide',150,'planer avec ton doigt 2 minutes 30','J\'ai traversé un océan sans me poser. Aucun ne valait ton bac.'),
  E('hd2d','paix',5,'assister à 5 réconciliations','J\'ai médité sous une cascade. Elle m\'a semblé bruyante.'),
  E('neon','deborde',5,'provoquer 5 débordements','Il y a une prise ici, mais pas de télé. Quel gâchis.'),
  E('atlantide','piece',10,'te voir attraper 10 bulles à pièce','Ma coquille est rangée, mes affaires aussi. J\'attends.'),
  E('noel','gateau',4,'dévorer 4 gâteaux','La plage est moelleuse. Presque autant que moi.'),
  E('abysses','repas',40,'faire 40 bons repas','L\'océan est grand. Je me sens petit, pour une fois.'),
  E('atlantide','piment',4,'croquer 4 piments','J\'ai trouvé un trésor. Je le garde pour toi.'),
  E('noel','neige',420,'voir la neige tomber 7 minutes','Ma corne a gelé. Je l\'ai prêtée comme glace à l\'eau.'),
  E('briques','algue',12,'vivre derrière une vitre lavée 12 fois','Visité trois coquilles, trop de courants d\'air. Je garde la mienne.'),
  E('sakura','calin',40,'recevoir 40 câlins, malgré les piquants','Personne n\'ose me toucher ici. Tu avais le coup de main.'),
  E('atlantide','jour',4,'passer 4 jours différents avec toi','Sieste, algues, sieste. Je pense à toi entre les deux.'),
  E('neon','tour',15,'réussir 15 tours','Le carnaval était superbe. Il manquait ta télé au milieu.'),
  E('espace','tourbillon',6,'chevaucher 6 tourbillons','Vu d\'en haut, ton bac est le plus petit et le plus beau.'),
  E('jouet','union',2,'assister à 2 unions','On va bien toutes les deux. On se dispute un peu ta place préférée.'),
  E('neon','jeu',8,'t\'encourager pendant 8 parties','Devine de quelle couleur je suis. Perdu.'),
  E('abysses','deborde',8,'provoquer 8 débordements','Il fait beau ici. C\'est insupportable.'),
  E('nature','chaine',8,'changer 8 fois d\'aquarium','Un botaniste m\'a arrosée. Je n\'ai rien osé dire.'),
  E('espace','nuit',720,'passer 12 minutes lampe éteinte','Je passe devant le soleil jeudi. Regarde sans lunettes noires… non, avec.'),
  E('briques','chaine',20,'changer 20 fois d\'aquarium','Rien à la télé ici. Forcément, je n\'y suis plus.'),
  // les natifs
  E('nature','surface',8,'voir 8 ronds à la surface','La mare est grande. J\'ai appris à sauter, tu aurais dû voir ça.'),
  E('nature','repas',20,'faire 20 bons repas','J\'arrive. Ne bouge pas. J\'arrive.'),
  E('jouet','tour',12,'réussir 12 tours','Personne pour remonter ma clé. Je tourne au ralenti.'),
  E('jouet','calin',35,'recevoir 35 câlins','Trois nuits sans câlin, ça ne se recoud pas.'),
  E('neon','toc',20,'entendre toquer 20 fois à la vitre','Connexion perdue. Connexion perdue. Connexion per'),
  E('neon','jeu',5,'t\'encourager pendant 5 parties','Bip. Traduction : tu me manques.'),
  E('noel','gateau',3,'dévorer 3 gâteaux','On a voulu me tremper dans du lait. Deux fois.'),
  E('noel','neige',360,'voir la neige tomber 6 minutes','Ici, quand on me secoue, personne ne dit « oh ».'),
  E('abysses','guide',100,'suivre ton doigt 1 minute 40','Réserve d\'air : bonne. Réserve de copains : faible.'),
  E('abysses','piece',12,'te voir attraper 12 bulles à pièce','J\'ai enterré un trésor. J\'ai oublié où. Viens.'),
  E('sakura','tourbillon',5,'danser dans 5 tourbillons','J\'ai trouvé une cascade. Il me manque un public.'),
  E('sakura','nuit',420,'passer 7 minutes lampe éteinte','Je brille pour personne. C\'est moins joli.'),
  E('espace','balle',20,'renvoyer 20 fois la balle','Allô la base ? Ici, ça manque de granulés.'),
  E('espace','petillant',3,'goûter 3 sucres pétillants','Sur ma planète, on t\'a dessiné. C\'est ressemblant.'),
  E('atlantide','algue',10,'vivre derrière une vitre lavée 10 fois','J\'ai visité un vase moderne. Aucun cachet.'),
  E('atlantide','paix',4,'assister à 4 réconciliations','Nul ennemi à l\'horizon. Je m\'ennuie héroïquement.'),
  E('hd2d','jeu',6,'t\'encourager pendant 6 parties','Quête secondaire terminée. Je rentre quand tu veux.'),
  E('hd2d','piece',15,'te voir attraper 15 bulles à pièce','On a essayé de m\'ouvrir. J\'ai mordu. Désolé.'),
  E('briques','deborde',5,'provoquer 5 débordements','Une vague m\'a démonté. Je me suis remonté à l\'envers.'),
  E('briques','repas',30,'faire 30 bons repas','J\'ai creusé jusqu\'ici. C\'était plus long que prévu.'),
];
/* ---------- les quatre voies : ce qu'on lui donne le plus décide de ce qu'il devient ---------- */
// n : nom ; d : comment on l'obtient ; f : le geste ; i : l'image
export const VOIES={G:{n:'Gourmand',d:'surtout nourri',f:'Nourris-le',i:['snack',0]},C:{n:'Câlin',d:'surtout caressé',f:'Caresse-le',i:['heart']},J:{n:'Joueur',d:'surtout amusé',f:'Joue avec lui',i:['balle',1]},R:{n:'Rêveur',d:'laissé rêver',f:'Éteins la lampe',i:['zzz']}};
const PAR={repas:'G',friandise:'G',calin:'C',guide:'J',tour:'J',balle:'J',toc:'J',jeu:'J',fete:'J'},ELAN=8,OUBLI=.03;// f.pr : points par voie, les plus récents pèsent plus
// points que chaque jauge perd par seconde de jeu, niveau où il réclame, et ce que chaque soin remplit
export const PERTE={v:.13,c:.09,j:.075},SEUIL={v:48,c:44,j:38},EXIGE=[.55,1,1.8];
/* ---------- le rythme : contemplatif d'abord ----------
   Une seule chose est demandée à la fois, puis vient un vrai moment de calme (en secondes, selon l'exigence choisie).
   Peu de poissons réclament : les compagnons. Les autres flânent au fond, contents, et ne partent jamais. */
export const CALME=[100,55,24],COMPAGNONS=[0,3,4,5];
const PATIENCE=[1e9,85,45],TREVE=[1e9,600,200],HUMEUR_FLANE=72;
const JAUGE={faim:'v',amour:'c',jouer:'j'},APPEL={v:'faim',c:'amour',j:'jouer'},TRISTE=70,VALISE=55,
  GENRE={repas:{v:1,c:.12},friandise:{v:1,j:.7,c:.4},calin:{c:1,j:.3},guide:{j:1,c:.7},tour:{j:1,c:.4},jeu:{j:1,c:.6},balle:{j:1},toc:{j:1},propre:{c:.5,j:.5},chaine:{c:1,j:1},union:{c:1,j:1},fete:{c:.6,j:1}};
// secondes de bien-être pour évoluer, et vitesse à laquelle un petit grandit
const DUREE={commun:2100,rare:4500,'légendaire':7800,'géant':8400,union:8400,doublon:10200,ultime:15000},AVANT={commun:1800,rare:3000,'légendaire':4500,'géant':4800,union:4500,doublon:5400,ultime:7200},POUSSE={commun:1,rare:.7,'légendaire':.5,'géant':.45,union:.5,doublon:.45,ultime:.35};
const COUVE={commun:20,rare:40,'légendaire':60,'géant':80,union:90,doublon:120,ultime:240}; // minutes au nid
export const DUOS=[[0,1,6],[4,5,14],[11,17,21],[8,13,22],[7,18,23],[2,16,24],[10,19,25],[3,9,26],[15,20,27]],DOUBLES={0:28,12:29,4:30,11:31,5:32},MIRE=33;
export const duoDe=(a,b)=>{a=base(a);b=base(b);const d=DUOS.find(([x,y])=>x===a&&y===b||x===b&&y===a);return d?d[2]:a===b?DOUBLES[a]??-1:-1;};
// la toute première évolution vient plus vite : il faut avoir vu ça une fois pour en avoir envie
let premiere=false;export const besoinEp=sp=>(DUREE[SPECIES[base(sp)].r]||3000)*(premiere?.3:1),besoinForme=f=>besoinEp(f.sp)*(f.sp>=EVO?.5:1);// une autre forme demande deux fois moins de temps
const MOK=Object.keys(MOTIFS),COULEURS=[0xffe14a,0xffffff,0x3d62ee,0xff8fc0,0x35c7ff,0x5fd06a,0xff6a3a,0x9a5cff,0x2a2140,0x7ff0dc];
const lum=c=>(c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11,moitie=(a,b)=>{let r=0;for(const s of[16,8,0])r|=((a>>s&255)+(b>>s&255)>>1)<<s;return r;};
const hx=c=>c.toString(16).padStart(6,'0');
export const HUMEURS=['Triste','Morose','Bof','Content','Radieux'],humeur=f=>{const h=f.h??70;return h<22?0:h<40?1:h<65?2:h<85?3:4;};
/* ---------- rangs de soigneur ---------- */
const TITRES=['Curieux','Apprenti','Soigneur','Gardien','Éleveur','Naturaliste','Grand éleveur','Maître des eaux','Oracle des bulles','Légende du bocal'];
// numéro du jour, qui ne fait qu'avancer
export const jourN=t=>{const d=new Date(t);return Math.floor((t-d.getTimezoneOffset()*6e4)/864e5);};
export const seuil=n=>60*(n-1)+22*(n-1)**2,rangDe=xp=>{let n=1;while(seuil(n+1)<=xp)n++;return n;},titre=n=>TITRES[Math.min(TITRES.length-1,Math.floor(n/5))];

export function makeVie(G){
  const{live,say,snd,buzz,pop,spr,icon,tank,U,fxs,tone,hiss,B}=G,S=()=>G.S();
  const o={saut:0,noir:0,cadre:null,sc:null,mots:0};
  const now=()=>Date.now()+o.saut,
    // le jour de jeu ne recule jamais : changer l'heure du téléphone ne redonne pas les défis. Une horloge déréglée se rattrape en deux jours
    jour=()=>{const s=S(),j=jourN(now());s.jm??=j;if(j>s.jm){s.jm=j;s.rec=0;}else if(j<s.jm){if(!s.rec){s.rec=1;s.nrec=(s.nrec|0)+1;}s.jm=Math.min(s.jm,j+2**Math.min(8,s.nrec));}return s.jm;},
    // un hasard qui tient à la partie : recharger une copie redonne le même œuf
    sort=()=>{const s=S();let t=s.gr=((s.gr??Math.floor(Math.random()*4294967296))+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;},
    nom=f=>f.nom||SPECIES[f.sp].n,vifs=()=>[...live.values()].filter(l=>l.f.id>0),aime=f=>ESP[base(f.sp)].ch===G.skin();
  o.nom=nom;o.now=now;o.jour=jour;
  // une annonce à la fois : les suivantes attendent leur tour au lieu de s'écraser
  const file=[];let fileT=0;const dire=(t,d=4)=>{if(file.length<4)file.push([t,d]);};
  /* ---- expérience ---- */
  o.xp=n=>{const s=S(),a=rangDe(s.xp||0);s.xp=(s.xp||0)+n;const b=rangDe(s.xp);for(let r=a+1;r<=b;r++){const p=20+r*3;G.gain(p);let m=`Rang ${r}, ${titre(r)} ! +${p} pièces`;const acc=G.ACCS.find(q=>q.rg===r);if(acc&&!s.acc.includes(acc.id)){s.acc.push(acc.id);m+=` et une tenue : ${acc.n}`;}if(r%5===0){s.egg++;m+=', et un œuf rare offert';}dire(m,5.5);setTimeout(()=>snd.win(),250);}if(b>a)G.hud();};
  /* ---- carnet ---- */
  const bit=m=>1<<MOK.indexOf(m);
  o.vuMotif=(f,quiet)=>{const s=S(),m=genes(f.g).m,b=base(f.sp);if(!m)return false;s.mot??={};if((s.mot[b]|0)&bit(m))return false;s.mot[b]=(s.mot[b]|0)|bit(m);o.xp(25);return true;};
  o.aMotif=(b,m)=>!!((S().mot?.[b]|0)&bit(m));o.nMotifs=b=>{let n=S().mot?.[b]|0,k=0;for(;n;n>>=1)k+=n&1;return k;};
  // tenues : chaque espèce peut porter la matière des dix aquariums
  o.aTenue=(b,k)=>!!((S().ten?.[b]|0)&bitM(k));o.nTenues=b=>{let n=S().ten?.[b]|0,k=0;for(;n;n>>=1)k+=n&1;return k;};
  o.carnet=()=>{const s=S();return s.owned.length+TOUTES.reduce((a,b)=>a+o.nMotifs(b)+o.nTenues(b),0);};o.carnetMax=NB*(1+MOK.length+ORDRE.length)+NF;
  // heureux assez longtemps quelque part, un poisson en prend les couleurs : un peu plus vite chez lui
  const HABIT=240;o.besoinTenue=(f,k)=>ESP[base(f.sp)].ch===k?HABIT*.6:HABIT;o.gagnees=f=>ORDRE.filter(k=>(f.tn|0)&bitM(k));
  function tenir(l){const f=l.f,k=G.skin();if((f.tn|0)&bitM(k)||!f.adult||f.h<55)return;const n=((f.vo??={})[k]||0)+1;f.vo[k]=n;if(n<o.besoinTenue(f,k))return;delete f.vo[k];f.tn=(f.tn|0)|bitM(k);const s=S(),b=base(f.sp),neuf=!o.aTenue(b,k);(s.ten??={})[b]=(s.ten[b]|0)|bitM(k);f.te=k;G.redress(f);l.mat.uniforms.flash.value=1.8;l.joy=2;pop('etincelle',l.pos,5,.16);snd.win();if(neuf)o.xp(15);dire(`${nom(f)} a pris les couleurs d'ici : ${MONDES[k].tenue} !`,5);G.save();}
  // tous les natifs trouvés et évolués : la télé de cet aquarium passe au doré
  o.complet=k=>{const s=S();if((s.dor??={})[k]||etatMonde(s,k).p<1)return;s.dor[k]=1;G.gain(200);o.xp(120);dire(`${MONDES[k].n} est complet ! Ta télé se pare de nacre dorée. +200 pièces`,6);G.dorer();};
  o.vuEspece=sp=>{const s=S();if(s.owned.includes(sp))return false;s.owned.push(sp);o.xp(60);if(o.complet)o.complet(ESP[base(sp)].ch);return true;};
  /* ---- trois jauges : le ventre, le cœur, le jeu. L'humeur les suit, et la plus basse pèse le plus ---- */
  const neuf=o.jauges=f=>{for(const g of'vcj')f[g]??=f.h??78;return f;};
  const cible=o.cible=f=>{neuf(f);return clamp(.5*Math.min(f.v,f.c,f.j)+(f.v+f.c+f.j)/6+(aime(f)?5:0)-3*Math.min(3,G.dirt.length),0,100);};
  // n : points gagnés ; k : le genre de soin, qui remplit une jauge ou plusieurs
  /* ---- la voie qu'il prend ---- */
  // celle qui a le plus de points ; sans points, celle d'origine, ou celle qu'il suit déjà
  const tete=o.tete=f=>{const V=voiesDe(f.sp),p=f.pr||{},d=V.find(x=>x.sp===(f.sp>=EVO?f.sp:base(f.sp)+EVO))||V[0];return V.reduce((a,x)=>(p[x.v]||0)>(p[a.v]||0)+.01?x:a,d);};
  // ce qu'un évolué n'a pas encore été
  const reste=o.reste1=f=>f.sp>=EVO?voiesDe(f.sp).filter(x=>x.sp!==f.sp&&!S().owned.includes(x.sp)):[];
  // la forme vers laquelle il va : 0 s'il n'y a rien de neuf sur sa route
  const vers=o.vers=f=>{const t=tete(f);return f.sp<EVO||t.sp!==f.sp&&!S().owned.includes(t.sp)?t.sp:0;};
  const suit=o.suit=(l,v,n=1,pause=6)=>{const f=l.f;if(!v||f.id<0||!f.adult||!voiesDe(f.sp).some(x=>x.v===v))return;if(pause){const T=U.uT.value,d=l.vt??={};if(d[v]>T)return;d[v]=T+pause;}
    const a=tete(f).v,p=f.pr??={};for(const k in p)if(k!==v)p[k]*=1-OUBLI*n;p[v]=Math.min(40,(p[v]||0)+n);const b=tete(f);if(a!==b.v&&vers(f)&&p[v]>3&&o.lecon)o.lecon('voie'+v,`${nom(f)} devient plus ${VOIES[v].n.toLowerCase()} : son évolution ne sera pas la même`,5);};
  // changer pour une forme déjà trouvée
  o.changer=(f,sp)=>{if(f.sp<EVO||f.sp===sp||!S().owned.includes(sp))return false;f.sp=sp;f.pr={[voieDe(sp)]:ELAN};f.ep=0;G.redress(f);const l=live.get(f.id);if(l){l.mat.uniforms.flash.value=1.8;l.joy=1.4;pop('etincelle',l.pos,6,.16);}G.save();return true;};
  const soin=o.soin=(l,n,k)=>{const f=l.f;if(f.id<0)return;suit(l,PAR[k],k==='friandise'?2:1);neuf(f);f.h??=70;const w=GENRE[k]||{c:1};for(const g in w)f[g]=clamp(f[g]+n*w[g],0,100);const T=cible(f);if(T>f.h)f.h+=(T-f.h)*.3;
    const g=JAUGE[l.need];if(g&&f[g]>=SEUIL[g]+24){G.setNeed(l,null);l.calme=8;l.joy=1.2;G.gain(4);o.xp(1);pop('heart',l.pos,3);G.save();}
    if(l.need==='triste'||l.need==='valise'){if(T>=40||f.v+f.c+f.j>=140){const v=l.need==='valise';f.h=Math.max(f.h,40);G.setNeed(l,null);l.mal=0;l.calme=12;l.pq='';l.joy=1.5;pop('heart',l.pos,5);snd.love();say(v?nom(f)+' défait sa valise. Il reste !':nom(f)+' retrouve le sourire',4);o.xp(v?12:5);G.save();}
      else l.mal=Math.max(0,l.mal-(l.need==='valise'?3:6));}};
  // ce qui lui manque le plus en ce moment
  o.manque=f=>{neuf(f);return'vcj'.split('').sort((a,b)=>f[a]-SEUIL[a]-(f[b]-SEUIL[b]))[0];};
  // un geste utile au déclic d'une espèce ; sans poisson précisé, tout le bac en profite
  const fait=o.fait=(k,l,n=1)=>{for(const q of l?[l]:vifs()){const f=q.f,e=ESP[base(f.sp)];if(f.id<0||f.sp>=EVO||!f.adult||e.k!==k)continue;const a=f.dc||0;if(a>=e.n)continue;f.dc=Math.min(e.n,a+n);G.compte(q,e,a,f.dc);
    // chaque geste réussi fait aussi monter le bonheur : l'enfant voit que ça sert
    {const b=besoinEp(f.sp);f.ep=Math.min(b,(f.ep||0)+b*.15*(f.dc-a)/e.n);}
    if(f.dc>=e.n&&G.enEnvie()?.f!==f){pop('etincelle',q.pos,4,.14);if((f.ep||0)<besoinEp(f.sp))dire(`${nom(f)} a eu son déclic ! Il lui faut encore un peu de bonheur pour évoluer`,5);}}};
  o.pousse=(f,n)=>n*(POUSSE[SPECIES[base(f.sp)].r]||1);
  o.pretEvo=f=>f.id>0&&f.adult&&(f.ep||0)>=besoinForme(f)&&(f.sp>=EVO?!!vers(f):(f.dc||0)>=ESP[f.sp].n);

  /* ---- œufs du commerce : le hasard donne des doublons, jamais trois de suite ---- */
  // q : l'œuf choisi (mondes.js). Une espèce encore inconnue a presque deux fois plus de chances, et jamais trois doublons de suite
  o.tirage=q=>{const s=S(),l=q.l,neuf=l.filter(i=>!s.owned.includes(i)),pds=i=>POIDS[SPECIES[i].r]*(s.owned.includes(i)?1:1.9);let t=l.reduce((a,i)=>a+pds(i),0)*sort(),sp=l.find(i=>(t-=pds(i))<0)??l[0];
    if(neuf.length&&(s.dbl|0)>=2&&s.owned.includes(sp))sp=neuf[Math.floor(sort()*neuf.length)];s.dbl=s.owned.includes(sp)?(s.dbl|0)+1:0;const e={m:q.k};if(sort()<.16)e.g=motifAuHasard(SPECIES[sp].c[0],1,sort);return[sp,e];};
  function motifAuHasard(corps,chance=1,rnd=Math.random){let t=0;const p=MOK.map(m=>MOTIFS[m][1]*(MOTIFS[m][1]<8?chance:1));let r=rnd()*p.reduce((a,b)=>a+b);const m=MOK[Math.max(0,p.findIndex(v=>(r-=v)<0))];const c=COULEURS.filter(c=>Math.abs(lum(c)-lum(corps))>45);const L=c.length?c:COULEURS;return m+':'+hx(L[Math.floor(rnd()*L.length)]);}
  /* ---- hérédité ---- */
  function enfant(a,b){const s=S(),A0=base(a.sp),B0=base(b.sp),z=duoDe(A0,B0);let sp=-1;
    if(!s.owned.includes(MIRE)&&TOUTES.every(i=>i===MIRE||s.owned.includes(i)))sp=MIRE;
    else if(z>=0&&(SPECIES[z].lv||1)<=s.size){const neuf=!s.owned.includes(z),n=(s.rate??={})[z]|0,ok=A0!==B0||a.sp>=EVO||b.sp>=EVO;if(ok&&(neuf?n>=3||Math.random()<.3:Math.random()<.25)){sp=z;delete s.rate[z];}else if(ok&&neuf)s.rate[z]=n+1;}
    const X=Math.random()<.5?a:b,Y=X===a?b:a;if(sp<0)sp=base(X.sp);
    const e={gen:Math.max(a.gen||0,b.gen||0)+1,par:[nom(a),nom(b)]};if(ESP[sp].ch===G.skin())e.m=G.skin();const cor=f=>f.tint??SPECIES[base(f.sp)].c[0],gx=genes(X.g),gy=genes(Y.g),propre=sp===base(X.sp);
    const r=Math.random();if(propre&&X.tint!==undefined&&r<.6)e.tint=X.tint;else if(r<.32&&A0!==B0)e.tint=cor(Y);else if(r<.5)e.tint=moitie(cor(X),cor(Y));
    const corps=e.tint??SPECIES[sp].c[0];let m='',m2=0,t2='';const q=Math.random(),alg=s.algue>0&&(s.algue--,true),luck=(alg?4:1)+.6*((a.sp>=EVO)+(b.sp>=EVO))+.12*((a.et||0)+(b.et||0));
    if(!alg&&(gx.m&&gx.m===gy.m&&q<.75||gx.m&&q<.38)){m=gx.m;m2=gx.m2;}else if(!alg&&gy.m&&q<.62){m=gy.m;m2=gy.m2;}
    else if(alg||q>.74-.1*luck){[m,m2]=motifAuHasard(corps,luck).split(':');m2=parseInt(m2,16);}
    if(m&&Math.abs(lum(m2)-lum(corps))<30)m2=lum(corps)>128?0x2a2140:0xffffff;
    if(A0!==B0&&Math.random()<.45)t2=hx(SPECIES[base(Y.sp)].c[2]);else if(gx.t2!==undefined&&Math.random()<.5)t2=hx(gx.t2);
    if(m||t2)e.g=m+':'+(m?hx(m2):'')+(t2?':'+t2:'');return[sp,e];}
  o.enfant=enfant;

  /* ---- nids ---- */
  const nids=[];const places=()=>S().size;
  const ouNid=i=>{const x=[-.62,.6,0][i]*D.kx*(D.wide?1.25:1),dec=G.decor();for(const z of[.62,.46,.78,.3]){for(const d of[0,.16,-.16,.34,-.34]){const X=clamp(x+d*D.kx,-B.x+.12,B.x-.12),Z=D.z(z);if(!dec.solids.some(s=>Math.hypot(X-s.x,Z-s.z)<s.r+.17))return new V(X,dec.floor(X,Z)+.02,Z);}}return new V(x,dec.floor(x,D.z(.7))+.02,D.z(.7));};
  const oeufType=sp=>{const r=SPECIES[sp].r;return{union:4,doublon:5,ultime:6}[r]??{commun:0,rare:1,'légendaire':2,'géant':3}[r]??0;};o.oeufType=oeufType;
  // l'œuf d'un nid ne dit rien de ce qu'il cache
  o.poserNids=()=>{for(const n of nids.splice(0))tank.remove(n.nid,n.oe);(S().nids||[]).forEach((n,i)=>{const p=ouNid(i),nid=spr(icon('nid'),.5,false),oe=spr(icon('egg',16),.36,false);for(const q of[nid,oe]){q.renderOrder=.8;q.material.alphaTest=.4;q.material.depthWrite=true;}nid.position.copy(p).add(new V(0,.1,.02));oe.position.copy(p).add(new V(0,.2,0));nids.push({n,p,nid,oe,w:0,c:0,dit:false});});};
  o.nids=nids;o.reste=n=>Math.max(0,n.t0+n.d-now());
  o.duree=ms=>{const m=Math.ceil(ms/60000);return m>=60?`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`:m>1?m+' min':ms>0?'moins d\'une minute':'prêt';};
  o.touchNid=q=>{const s=S(),r=o.reste(q.n);q.w=1;if(r<=0){if(s.pending||fxs.state){say('Un œuf attend déjà au-dessus de la télé',3);return;}s.nids=s.nids.filter(x=>x!==q.n);finir(s,'n'+q.n.t0);o.poserNids();G.layEgg(q.n.sp,false,q.n.e);say('L\'œuf monte au-dessus de la télé : tapote-le',5);G.save();return;}
    const T=U.uT.value;if(T>q.c){q.c=T+3;q.n.t0-=20000;pop('heart',q.p.clone().add(new V(0,.25,.05)),1,.12);tone(520,700,.12,'triangle',.07);buzz(8);}say(`Œuf de ${q.n.e.par.join(' et ')} : ${o.duree(o.reste(q.n))}. Le caresser le réchauffe`,3);};

  /* ---- complicité ---- */
  const cle=(a,b)=>a<b?a+'-'+b:b+'-'+a;o.lien=(a,b)=>(S().liens?.[cle(a.id,b.id)])||0;
  o.amis=f=>S().fish.filter(x=>x!==f).map(x=>[x,o.lien(f,x)]).filter(([,v])=>v>=1).sort((a,b)=>b[1]-a[1]);
  const calme=l=>l.f.adult&&(l.f.h??70)>=45&&!l.off&&!l.ctrl&&!['bagarre','triste','valise'].includes(l.need);
  function liens(actif){const s=S(),L=s.liens??={},A=vifs().filter(calme),r=s.rap;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],k=cle(a.f.id,b.f.id),v=L[k]||0;if(v>=100)continue;const rap=r&&r.includes(a.f.id)&&r.includes(b.f.id),z=duoDe(a.f.sp,b.f.sp);
      let n=.055*(z>=0?1.25:1)*(rap?2.2:1)*(a.pos.distanceTo(b.pos)<.75?1.8:1)*(actif?1:.4);if((a.f.rp>0||b.f.rp>0)&&v>80)n=0;L[k]=Math.min(100,v+n);if(v<60&&L[k]>=60&&(z>=0||rap))dire(`${nom(a.f)} et ${nom(b.f)} ne se quittent plus`,3.5);}
    // ceux qu'on rapproche se cherchent
    if(r){const a=live.get(r[0]),b=live.get(r[1]);if(a&&b&&Math.random()<.3&&calme(a)&&calme(b)){a.goal.copy(b.pos).add(G.tmpv.set(rand(-.25,.25),rand(-.12,.12),rand(-.1,.1)));a.wait=4;b.goal.copy(a.pos);b.wait=4;}}}
  function meilleureUnion(){const s=S();if((s.nids||[]).length>=places()||o.sc||G.enEnvie()&&!G.enEnvie().long)return null;const L=s.liens||{},r=s.rap;let best=null,m=-1;for(const k in L){if(L[k]<100)continue;const[a,b]=k.split('-').map(i=>live.get(+i));if(!a||!b||!calme(a)||!calme(b)||a.need||b.need||a.f.rp>0||b.f.rp>0)continue;const rap=r&&r.includes(a.f.id)&&r.includes(b.f.id);if(r&&!rap&&live.has(r[0])&&live.has(r[1]))continue;const z=duoDe(a.f.sp,b.f.sp),q=(rap?8:0)+(z>=0?s.owned.includes(z)?2:4:0)+Math.random();if(q>m){m=q;best=[a,b];}}return best;}
  function proposerUnion([a,b]){for(const[x,y]of[[a,b],[b,a]]){G.setNeed(x,'union');x.promis=y;}snd.love();buzz([10,40,10]);say(`${nom(a.f)} et ${nom(b.f)} veulent s'unir : touche-les`,6);}

  /* ---- scènes : union et évolution ---- */
  const centre=()=>new V(0,lerp(YB,LEVEL,.52),D.z(.35));
  // les autres s'écartent et regardent
  const ecarter=(...qui)=>{let i=0;for(const l of live.values()){if(qui.includes(l)||l.ctrl||l.off)continue;const s=i++%2?1:-1;l.goal.set(s*B.x*rand(.72,.98),rand(B.y0,B.y1),D.z(rand(-.7,-.1)));l.wait=7;l.curio=1.5;l.rest=0;}};
  o.abrege=()=>{const s=o.sc;if(s)s.fin();o.sc=null;o.cadre=null;o.noir=0;};
  o.unir=l=>{const a=l,b=l.promis;if(o.sc||!b||!live.has(b.f.id)||b.need!=='union'){G.setNeed(l,null);return;}for(const x of[a,b]){G.setNeed(x,null);x.wake=9;x.trick=null;}if(G.near.l)G.leave(G.near.l);
    ecarter(a,b);const c=centre(),pa=a.pos.clone(),pb=b.pos.clone(),gr=Math.max(SPECIES[a.f.sp].big||1,SPECIES[b.f.sp].big||1),r1=.3*gr;let t=0,n=0,fini=false;
    const pas=(l,s)=>(q,dt)=>{const k=smooth(0,1.3,t),e=smooth(1.3,5.2,t),w=s*Math.PI/2+e*TAU*2.4,r=lerp(r1*1.5,r1*.72,e),X=c.x+Math.sin(w)*r,Y=c.y+Math.cos(w*.5)*.1*s,Z=c.z+Math.cos(w)*r*.35,p0=s>0?pb:pa,x0=q.pos.x,y0=q.pos.y;q.pos.set(lerp(p0.x,X,k),lerp(p0.y,Y,k),lerp(p0.z,Z,k));q.vel.set((q.pos.x-x0)/Math.max(dt,.001),(q.pos.y-y0)/Math.max(dt,.001),0).clampLength(0,2);q.libre=SPECIES[q.f.sp].m==='crab';if(t>4.6)q.joy=.3;};
    a.ctrl=pas(a,-1);b.ctrl=pas(b,1);o.cadre={p:c,z:D.n>1?1.75:1.35};say(`${nom(a.f)} et ${nom(b.f)} s'unissent`,5);[523,659,784,988,1047].forEach((f,i)=>tone(f,f,.3,'triangle',.07,i*.24));
    const fin=()=>{if(fini)return;fini=true;a.ctrl=b.ctrl=null;a.libre=b.libre=false;const s=S(),[sp,e]=enfant(a.f,b.f);s.liens[cle(a.f.id,b.f.id)]=35;a.f.rp=b.f.rp=1500;s.unions=(s.unions|0)+1;const kd=[base(a.f.sp),base(b.f.sp)].sort((x,y)=>x-y).join('+'),inedit=!(s.duos??={})[kd];s.duos[kd]=1;
      (s.nids??=[]).push({sp,e,t0:now(),d:COUVE[SPECIES[sp].r]*60000*(s.unions===1?.1:1)});o.poserNids();for(const x of[a,b])soin(x,60,'union');fait('union');o.xp(inedit?30:12);for(const x of[a,b]){G.love(x.f,10);}G.save();
      dire(s.unions===1?'Leur premier œuf est au nid, au fond du bac. Caresse-le pour le réchauffer':`Un œuf au nid ! Éclosion dans ${o.duree(o.reste(s.nids[s.nids.length-1]))}`,5.5);};
    o.sc={k:'union',fin,tick(dt){t+=dt;if((n-=dt)<0){n=t>4.6?.07:.22;pop('heart',G.tmpv.copy(c).add(new V(rand(-.3,.3),rand(-.2,.3),.1)),1,rand(.1,.18));}if(t-dt<4.7&&t>=4.7){a.mat.uniforms.flash.value=b.mat.uniforms.flash.value=2;snd.win();buzz([30,40,60]);pop('heart',c,10,.2);pop('etincelle',c,8,.16);}if(t>6.2){fin();return true;}}};};
  o.evoluer=l=>{if(o.sc||!o.pretEvo(l.f))return;const f=l.f,av=nom(f),de=f.sp,vers=o.vers(f),encore=de>=EVO;G.setNeed(l,null);l.wake=9;l.trick=null;l.rest=0;if(G.near.l)G.leave(G.near.l);const c=centre(),p0=l.pos.clone(),cr=SPECIES[de].m==='crab';c.z=D.z(.55);let t=0,cur=de,fini=false,n=0;ecarter(l);G.prepare(f,vers);
    l.ctrl=(q,dt)=>{const k=smooth(0,1.2,t);q.libre=cr;q.pos.lerpVectors(p0,c,k);q.pos.y+=Math.sin(t*2.2)*.03*k;q.vel.set(0,0,0);const T=smooth(1.2,4.2,t);q.rz=0;q.kx=q.ky=1+(t<4.2?.1*Math.sin(t*(6+T*26))*T:.55*Math.exp(-(t-4.2)*3.2)*Math.cos((t-4.2)*11));q.eclat=t<4.2?T*2.6:2.6*Math.exp(-(t-4.2)*2.6);
      // la silhouette hésite entre les deux formes, de plus en plus vite
      const v=t<1.8?de:t>=4.2?vers:Math.sin((t-1.8)*(3+(t-1.8)*5.5))>0?vers:de;if(v!==cur){cur=v;G.costume(q,v);if(t<4.2)tone(400+t*160,500+t*220,.06,'square',.03);}};
    o.cadre={p:c,z:D.n>1?2.1:1.6};say('Oh ! '+av+' évolue…',4.5);tone(180,900,3.2,'sine',.06,1);
    const fin=()=>{if(fini)return;fini=true;l.ctrl=null;l.libre=false;l.kx=l.ky=1;l.eclat=0;f.sp=vers;f.ep=0;f.dc=0;f.pr={[voieDe(vers)]:ELAN};f.h=f.v=f.c=f.j=100;if(f.ac!==2)delete f.ac;/* un évolué se met à flâner : la place revient à un autre */G.costume(l,vers);G.redress(f);const neuf=o.vuEspece(vers);o.complet(ESP[base(vers)].ch);if(!encore&&reste(f).length)lecon('autre',`${nom(f)} pourra encore changer : occupe-toi de lui autrement`,5);G.gain(60);o.xp(neuf?0:20);S().evos=(S().evos|0)+1;if(live.has(f.id)){l.joy=2;G.spotIn(l.goal);}G.save();};
    o.sc={k:'evo',fin,tick(dt){t+=dt;if((n-=dt)<0&&t>1.2&&t<4.2){n=.16;const a=rand(0,TAU);pop('etincelle',G.tmpv.set(c.x+Math.cos(a)*.5,c.y+Math.sin(a)*.4,c.z),1,.12);}if(t-dt<4.2&&t>=4.2){f.sp=vers;snd.win();buzz([40,30,40,30,120]);pop('star',c,9,.2);pop('etincelle',c,9,.18);G.ring(c.clone(),new V(0,0,1));say(f.nom?`${f.nom} devient ${SPECIES[vers].n} !`:`${SPECIES[de].n} devient ${SPECIES[vers].n} ! +60 pièces`,5.5);}if(t>7.2){fin();return true;}}};};

  /* ---- départs : un par espèce ---- */
  const ease=k=>k*k*(3-2*k),va=(l,k,x,y,z)=>{const p=l.dp.p0;l.pos.set(lerp(p.x,x,k),lerp(p.y,y,k),lerp(p.z,z,k));l.vel.set((x-p.x)*.7,(y-p.y)*.7,0).clampLength(0,1.2);},tr=()=>D.hole;
  const A=(x,y,z,d,e=ease)=>({d,f:(l,k)=>va(l,e(k),x*B.x,lerp(YB,LEVEL,y),D.z(z))}),TROU=(d=1.3)=>({d,f:(l,k)=>va(l,ease(k),tr().x,LEVEL-.5,tr().z)}),REST=(d,f)=>({d,f:(l,k,t,dt)=>{l.pos.copy(l.dp.p0);l.vel.set(0,0,0);f?.(l,k,t,dt);}});
  // sortie par le trou du toit : h, hauteur du saut ; s, côté ; r, tours sur lui-même
  const SORT=(d=1.4,h=2.3,s=1,r=1,x)=>({d,a:l=>{l.libre=true;},f:(l,k,t,dt)=>{const q=l.dp.p0,X=s*ease(Math.max(0,(k-.35)/.65))*2.6;l.pos.set(q.x+X,q.y+Math.sin(Math.min(1,k*1.05)*Math.PI*.62)*(D.hole.y-q.y+h*.55)-(k>.62?(k-.62)*1.2:0),q.z);l.rz=-s*r*TAU*ease(k);l.vel.set(s,0,0);l.dis=smooth(.82,1,k);x?.(l,k,t,dt);if(!l.dp.eau&&l.pos.y>LEVEL){l.dp.eau=1;snd.plop();fxs.spill(.25,s*.5);pop('goutte',l.pos,5,.1);}}});
  const FOND=(l,k)=>{l.dis=k;},cad=(l,t,p,f)=>{const n=Math.floor(t/p);if(n!==l.dp.n){l.dp.n=n;f(n);}};
  const DEP=[
    [[REST(1.1,(l,k,t)=>{l.row=2;l.ky=1+.08*Math.sin(t*18);cad(l,t,.18,()=>pop('bulle',l.pos,1,.08));}),TROU(1.2),SORT(1.5,2.6,1,1)],'saute par le toit, sa valise sous la nageoire',1],
    [[A(0,.55,.6,1.3),REST(1.3,(l,k)=>{l.rz=-.5*Math.sin(k*Math.PI);l.row=1;}),REST(1.9,(l,k,t)=>{l.kx=Math.cos(t*(4+k*22))*(1-k*.8);l.ky=1-k*.85;l.pos.y+=k*.25;cad(l,t,.09,()=>pop('etincelle',l.pos,1,.13));l.dis=smooth(.8,1,k);})],'fait sa révérence et s\'efface dans un tourbillon de voiles'],
    [[REST(1.3,(l,k)=>{l.kx=l.ky=1+ease(k)*.8;}),{d:2.6,f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(clamp(p.x+Math.sin(t*7)*B.x*.75,-B.x,B.x),clamp(p.y+Math.sin(t*9.3)*.5+k*.3,B.y0,B.y1),p.z);l.rz=t*9;l.kx=l.ky=lerp(1.8,.45,k);cad(l,t,.06,()=>pop('bulle',l.pos,1,.09));if(!l.dp.s){l.dp.s=1;hiss(2.4,900,.12);tone(700,160,2.4,'sawtooth',.03);}}},TROU(.35),SORT(1,2.8,-1,3)],'se dégonfle comme un ballon et file en zigzag'],
    [[A(.86,.55,.75,1.5),REST(.9,(l,k)=>{l.kx=lerp(1,.07,ease(k));}),{d:1.5,a:l=>{l.libre=true;},f:(l,k)=>{const p=l.dp.p0;l.pos.set(p.x+k*.75,p.y,p.z);l.kx=.07;l.dis=smooth(.7,1,k);}}],'se met de profil et se glisse entre la vitre et le cadre'],
    [[A(0,.85,.2,1.9),REST(2.2,(l,k,t)=>{l.dis=k;l.ky=1+k*.3;cad(l,t,.2,()=>pop('nuage',l.pos,1,.2));}),REST(1.2,(l,k,t)=>{l.dis=1;cad(l,t,.07,()=>pop('goutte',G.tmpv.set(l.pos.x+rand(-.5,.5),LEVEL-.1,l.pos.z),1,.08));})],'s\'évapore tout doucement. Il pleut un peu dans le bac'],
    [[A(0,.5,.4,1.4),REST(1.5,(l,k)=>{o.noir=1;l.flashv=k>.75?(Math.sin(k*90)>0?.8:0):.2;}),REST(1.3,l=>{o.noir=1;l.dis=1;}),REST(.7,l=>{o.noir=0;l.dis=1;})],'éteint la lumière. Quand elle revient, plus personne'],
    [[A(0,.55,.4,1.4),REST(2.6,(l,k,t)=>{l.teinte=t*5;l.flashv=k*1.6;l.ky=1+k*1.1;l.kx=1-k*.7;l.pos.y+=k*.35;l.dis=smooth(.5,1,k);cad(l,t,.1,()=>pop(pick(['star','etincelle']),l.pos,1,.13));})],'se déplie en rubans de lumière'],
    [[REST(.6,(l,k,t)=>{l.rz=Math.sin(t*30)*.12;}),{d:2.6,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(p.x+Math.sin(t*22)*.03,p.y-ease(k)*.95,p.z);l.rz=Math.sin(t*22)*.1;cad(l,t,.09,()=>pop('sable',G.tmpv.set(p.x+rand(-.2,.2),p.y-.28,p.z+.05),1,.12));}}],'creuse un tunnel dans le sable et rebouche derrière lui'],
    [[A(-.4,.05,.1,1.3),{d:.8,f:(l,k)=>{va(l,k*k,tr().x,LEVEL-.4,tr().z);l.rz=.9*k;}},SORT(1.7,3.4,1,1,(l,k)=>{if(!l.dp.o&&k>.1){l.dp.o=1;fxs.spill(.75,.6);}})],'prend son élan du fond et bondit hors du bac'],
    [[A(0,.5,.7,1.6),REST(3.4,(l,k,t)=>{l.dis=ease(k)*.97;l.row=k>.3?1:0;cad(l,t,.7,()=>pop('heart',l.pos,1,.12));}),REST(.4,l=>{l.dis=1;})],'s\'efface doucement, le sourire en dernier'],
    [[A(.35,.35,.5,3.2,k=>k),REST(1.5,(l,k)=>{l.regard=-1;l.row=k>.4&&k<.7?1:0;}),{d:4.2,a:l=>{l.libre=true;},f:(l,k)=>{va(l,k,B.x+.75,lerp(YB,LEVEL,.35),D.z(.5));l.dis=smooth(.86,1,k);}}],'s\'en va si lentement qu\'on a le temps de se dire au revoir'],
    [[{d:4,f:(l,k,t)=>{const w=t*(1.6+k*4),p=l.dp.p0,e=smooth(0,.25,k);l.pos.set(lerp(p.x,Math.sin(w)*B.x*.7,e),lerp(p.y,lerp(YB,LEVEL,.25+k*.6),e)+Math.abs(Math.sin(w*3))*.07,lerp(p.z,D.z(.1)+Math.cos(w)*.4,e));l.vel.set(Math.cos(w),0,0);cad(l,t,.2,()=>pop('note',l.pos,1,.12));}},TROU(.5),SORT(1.2,2.5,-1,1)],'fait trois tours de manège et s\'envole'],
    [[REST(.5,(l,k,t)=>{l.kx=l.ky=1-.25*k;}),REST(1.1,(l,k,t)=>{l.kx=l.ky=1.1;l.dis=smooth(.2,.5,k);cad(l,t,.05,()=>pop('encre',G.tmpv.copy(l.pos).add(new V(rand(-.25,.25),rand(-.2,.15),.05)),1,rand(.25,.42)));if(!l.dp.s){l.dp.s=1;hiss(.4,300,.25);}}),REST(1.2,l=>{l.dis=1;})],'lâche un nuage d\'encre. Quand il se dissipe, plus de poulpe'],
    [[{d:1.4,f:(l,k)=>va(l,ease(k),-B.x*.85,LEVEL-.24,D.z(.4))},{d:1.5,f:(l,k,t)=>{va(l,k*k,tr().x,LEVEL-.16,tr().z);l.rz=.12;cad(l,t,.06,()=>pop('flocon',l.pos,1,.1));if(!l.dp.s){l.dp.s=1;hiss(1.3,3800,.1);}}},SORT(1.4,1.8,1,0)],'prend la surface pour une patinoire et glisse jusqu\'au toit'],
    [[A(0,.55,.3,1.5),REST(1.6,(l,k,t)=>{const q=1+.3*Math.sin(k*Math.PI)-k*k;l.kx=l.ky=Math.max(.02,q);l.rz=k*k*TAU*2;l.flashv=k*2;cad(l,t,.12,()=>pop('etincelle',l.pos,1,.14));}),REST(.9,(l,k)=>{l.dis=1;if(!l.dp.s){l.dp.s=1;pop('star',l.pos,6,.18);tone(1400,300,.7,'sine',.08);}})],'se replie en une étoile, puis en un point, puis en rien'],
    [[A(-.8,.12,-.1,1.6),{d:1.7,f:(l,k)=>{va(l,k*k,tr().x,LEVEL-.35,tr().z);l.rz=.55*k;}},SORT(2,3.2,1,0,(l,k)=>{l.rz=.35;})],'décolle. Piste dégagée, vent favorable'],
    [[A(0,.5,.65,1.5),REST(1.1,(l,k)=>{l.rz=-.4*Math.sin(k*Math.PI);}),REST(1.5,(l,k)=>{l.kx=1-ease(k);l.dis=k>.97?1:0;if(!l.dp.s){l.dp.s=1;hiss(1,700,.1);}}),REST(.5,l=>{l.dis=1;})],'tire le rideau. Le spectacle est fini'],
    [[REST(1.2,(l,k,t)=>{l.flashv=Math.sin(t*40)>.2?1.5:0;l.pos.x+=rand(-.03,.03);cad(l,t,.15,()=>pop('etincelle',l.pos,1,.14));}),REST(.75,(l,k)=>{G.neige(1);l.dis=k>.3?1:0;if(!l.dp.s){l.dp.s=1;snd.chan();}}),REST(.5,l=>{l.dis=1;})],'file par l\'antenne. L\'image a sauté une seconde'],
    [[A(-.2,0,.4,1.6),{d:3,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0,X=lerp(p.x,B.x+.7,k*k);l.rz=-(X-p.x)*4.2;l.pos.set(X,p.y+Math.abs(Math.sin(t*7))*.04*(1-k),p.z);l.row=1;l.dis=smooth(.85,1,k);}}],'rentre dans sa coquille et roule jusqu\'à la sortie'],
    [[A(tr0(),.4,.3,1.4),{d:3.2,a:l=>{l.dp.b=spr(icon('bulle'),.2,false);l.dp.b.renderOrder=6;l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0,Y=lerp(p.y,D.hole.y+1.5,ease(Math.max(0,(k-.2)/.8)));l.pos.set(p.x+Math.sin(t*2)*.06,Y,lerp(p.z,tr().z,smooth(0,.4,k)));l.dp.b.position.copy(l.pos);l.dp.b.scale.setScalar(lerp(.2,1.5,smooth(0,.2,k)));l.rz=Math.sin(t*2)*.15;if(k>=.98){l.dis=1;tank.remove(l.dp.b);pop('goutte',l.pos,6,.1);snd.plop();}}}],'s\'enferme dans une bulle et monte, monte…'],
    [[A(tr0(),.35,0,2),REST(1.4,(l,k,t)=>{l.ky=1-.12*Math.sin(k*Math.PI);l.kx=1+.08*Math.sin(k*Math.PI);if(!l.dp.s&&k>.6){l.dp.s=1;fxs.spill(1,.3);G.agite(1);}}),{d:2.4,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(p.x,lerp(p.y,D.hole.y+2.4,ease(k)),lerp(p.z,tr().z,ease(k)));l.kx=l.ky=lerp(1,.35,ease(k));l.dis=smooth(.85,1,k);cad(l,t,.05,()=>pop('goutte',G.tmpv.set(l.pos.x+rand(-.2,.2),l.pos.y-.4,l.pos.z),1,.12));}}],'se fait porter par son propre jet d\'eau'],
    [[{d:3.4,f:(l,k,t)=>{const w=t*3.4,p=l.dp.p0,e=smooth(0,.3,k),r=lerp(B.x*.7,.1,k);l.pos.set(lerp(p.x,Math.sin(w)*r,e),lerp(p.y,lerp(YB+.3,LEVEL-.35,k),e),lerp(p.z,tr().z+Math.cos(w)*r*.4,e));l.vel.set(Math.cos(w),.4,0);cad(l,t,.07,()=>pop('flamme',l.pos,1,.13));}},TROU(.3),SORT(1.6,3.6,1,1,(l,k)=>{l.flashv=.6;})],'monte en spirale et traverse le toit en crachant du feu'],
    [[A(-.5,.45,.5,1.2),{d:.5,f:(l,k)=>va(l,k*k,B.x*.9,lerp(YB,LEVEL,.45),D.z(.5))},REST(.5,(l,k)=>{l.kx=1-.25*Math.sin(k*Math.PI);if(!l.dp.s){l.dp.s=1;snd.knock();buzz(20);}}),{d:2,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(p.x+k*1.1,p.y,p.z);l.ky=Math.cos(t*20);l.dis=smooth(.6,1,k);cad(l,t,.12,()=>pop('sable',G.tmpv.set(p.x+.2,p.y,p.z),1,.09));}}],'perce un petit trou bien rond, très poliment'],
    [[REST(1.2,(l,k,t)=>{l.ky=1-.2*Math.abs(Math.sin(t*5));l.regard=Math.sin(t*4)>0?1:-1;}),{d:4.4,a:l=>{l.libre=true;l.dp.b=spr(icon('bagage'),.24,false);l.dp.b.renderOrder=1;},f:(l,k,t)=>{const p=l.dp.p0,X=lerp(p.x,B.x+.7,k);l.pos.set(X,p.y+Math.abs(Math.sin(t*6))*.07,p.z);l.dp.b.position.set(X-.42,p.y-.12+Math.abs(Math.sin(t*6+1))*.05,p.z);l.dis=smooth(.88,1,k);if(k>=.97)tank.remove(l.dp.b);}}],'déménage, maison sur le dos et valise à la patte'],
    [[REST(.8,(l,k)=>{l.kx=l.ky=1-.2*k;l.row=1;}),{d:3,f:(l,k,t)=>{const p=l.dp.p0,n=k*3,b=n%1,X=lerp(p.x,tr().x,k);l.pos.set(X+Math.sin(n*2)*.3*(1-k),lerp(YB+.35,LEVEL-.45,Math.sin(b*Math.PI)*(.45+.55*k)),lerp(p.z,tr().z,k));l.rz=-t*8;l.kx=l.ky=.82;l.row=1;cad(l,k*3,1,m=>{if(m)snd.knock();});}},TROU(.35),SORT(1.2,3,1,3)],'se met en boule et rebondit jusqu\'au toit'],
    [[REST(1.6,(l,k,t)=>{l.row=1;l.ky=1+.05*Math.sin(t*2.4);cad(l,t,.7,()=>pop('zzz',l.pos,1,.15));}),{d:4.4,f:(l,k,t)=>{va(l,ease(k),tr().x,LEVEL-.42,tr().z);l.pos.x+=Math.sin(t*1.3)*.12;l.rz=Math.sin(t*1.1)*.2;l.row=1;cad(l,t,.8,()=>pop('zzz',l.pos,1,.15));}},SORT(2.6,1.4,1,0,l=>{l.row=1;})],'s\'endort, et le courant l\'emporte sans le réveiller'],
    [[A(0,.15,.3,1.2),{d:.9,f:(l,k,t)=>{va(l,k*k,0,lerp(YB,LEVEL,.72),D.z(.3));l.rz=1.2;cad(l,t,.05,()=>pop('flamme',l.pos,1,.1));if(!l.dp.s){l.dp.s=1;tone(300,1800,.85,'sine',.09);}}},REST(1.6,(l,k,t)=>{l.dis=1;cad(l,t,.12,()=>pop(pick(['star','petillant','etincelle','flamme']),G.tmpv.copy(l.pos).add(new V(rand(-.7,.7),rand(-.4,.4),.1)),2,.17));if(!l.dp.o){l.dp.o=1;hiss(.7,700,.3);buzz([60,40,30]);pop('star',l.pos,8,.2);}})],'part comme une fusée, et finit en feu d\'artifice'],
    [[REST(2,(l,k,t)=>{cad(l,t,.07,()=>pop('nuage',G.tmpv.copy(l.pos).add(new V(rand(-.6,.6),rand(-.35,.2),.12)),1,rand(.25,.45)));l.dis=smooth(.55,1,k);}),REST(2.2,(l,k,t)=>{l.dis=1;cad(l,t,.1,()=>pop('nuage',G.tmpv.set(lerp(l.pos.x,tr().x,k),lerp(l.pos.y,D.hole.y+.6,k),lerp(l.pos.z,tr().z,k)),1,.4*(1-k*.5)));})],'s\'enveloppe d\'un nuage, et le nuage s\'en va'],
    [[A(tr0(),.6,0,1.2),REST(2.6,(l,k,t)=>{l.rz=Math.sin(t*(4+k*3))*(.2+k*1);l.pos.x+=Math.sin(t*(4+k*3))*.25*k;}),TROU(.3),SORT(1.4,3.1,-1,2)],'se balance, se balance… et hop, par-dessus bord'],
    [[REST(3,(l,k,t)=>{const n=Math.floor(k*5);if(n!==l.dp.m){l.dp.m=n;if(n){l.dp.p0.set(rand(-B.x,B.x)*.8,rand(B.y0+.2,B.y1),l.dp.p0.z);tone(500+n*150,900,.08,'square',.04);}}l.teinte=n*1.3+.01;l.dis=clamp(Math.sin((k*5%1)*Math.PI)>.4?0:.8,0,1);}),REST(1,l=>{l.dis=1;})],'change de couleur jusqu\'à devenir invisible. Il est peut-être encore là'],
    [[REST(2.4,(l,k,t)=>{l.pos.x+=rand(-.02,.02)*(1+k);cad(l,k*3,1,()=>{l.dp.fl=1;tone(90,40,.6,'sawtooth',.14);hiss(.5,200,.25);buzz([50,30,20]);});l.dp.fl=Math.max(0,(l.dp.fl||0)-.05);l.flashv=l.dp.fl*2.4;l.kx=l.ky=1+k*.15;}),REST(1.7,(l,k,t)=>{l.dis=1;cad(l,t,.04,()=>pop('goutte',G.tmpv.set(l.pos.x+rand(-.6,.6),LEVEL-.15,l.pos.z+rand(-.2,.2)),1,.08));})],'gronde trois fois, éclate et repart en pluie'],
    [[REST(3.4,(l,k,t)=>{l.dis=ease(k)*.9;l.rz=Math.sin(t*2)*.1;cad(l,t,.16,()=>pop('feuille',G.tmpv.copy(l.pos).add(new V(rand(-.3,.3),rand(-.2,.3),.06)),1,.13));}),REST(1.2,(l,k,t)=>{l.dis=1;cad(l,t,.4,()=>pop('feuille',l.pos,1,.14));})],'perd ses feuilles une à une et part avec la dernière'],
    [[{d:4,a:l=>{l.libre=true;},f:(l,k)=>{va(l,ease(k),-B.x*.5,lerp(YB,LEVEL,.02)-.25,D.z(-.9));l.kx=l.ky=lerp(1,.3,ease(k));o.noir=k>.35&&k<.9?.8:0;l.flashv=.25;l.dis=smooth(.86,1,k);}},REST(.6,l=>{o.noir=0;l.dis=1;})],'se couche derrière le décor, comme un astre'],
    [[A(0,.5,.6,1.3),REST(.55,(l,k)=>{l.ky=lerp(1,.03,ease(k));l.kx=1+.25*k;l.flashv=1.5*k;if(!l.dp.s){l.dp.s=1;tone(1800,120,.5,'square',.04);}}),REST(.6,(l,k)=>{l.ky=.03;l.kx=1.25*(1-ease(k));l.flashv=2;}),REST(.9,l=>{l.dis=1;})],'s\'éteint comme une vieille télé : une ligne, un point, plus rien'],
    // les natifs
    [[REST(.7,(l,k)=>{l.ky=1-.25*Math.sin(k*Math.PI);}),{d:2.4,f:(l,k,t)=>{const p=l.dp.p0,n=k*3,b=n%1;l.pos.set(lerp(p.x,tr().x,k),lerp(p.y,LEVEL-.4,k)+Math.sin(b*Math.PI)*.3,lerp(p.z,tr().z,k));l.ky=1+.16*Math.sin(b*Math.PI);cad(l,n,1,m=>{if(m){snd.plop();pop('goutte',l.pos,3,.09);}});}},SORT(1.6,3.2,1,1)],'saute de nénuphar en nénuphar, jusqu\'au dernier'],
    [[REST(.8,l=>{l.regard=1;}),{d:7,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(lerp(p.x,B.x+.75,k),p.y,p.z);l.regard=1;l.kx=1+.05*Math.sin(t*3);l.dis=smooth(.92,1,k);cad(l,t,.5,()=>pop('bulle',G.tmpv.set(l.pos.x-.3,p.y-.2,p.z),1,.06));}}],'s\'en va sans se presser. On pourrait presque le rattraper'],
    [[REST(1.5,(l,k,t)=>{l.rz=Math.sin(t*40)*.06;l.kx=1-.12*k;cad(l,t,.16,()=>snd.tick());}),{d:2.3,f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(clamp(p.x+Math.sin(t*6)*B.x*.8,-B.x,B.x),clamp(p.y+Math.sin(t*3.4)*.3+k*.4,B.y0,B.y1),p.z);cad(l,t,.12,()=>snd.tick());}},TROU(.3),SORT(1.1,2.8,1,4)],'remonte sa clé à fond et file en cliquetant'],
    [[A(0,.5,.7,1.5),REST(3,(l,k,t)=>{l.row=k>.25?1:0;l.kx=l.ky=1+.06*Math.sin(t*2.4);l.dis=smooth(.45,1,k);cad(l,t,.5,()=>pop('heart',l.pos,1,.14));}),REST(.4,l=>{l.dis=1;})],'fait un très long câlin à la vitre, puis s\'endort ailleurs'],
    [[REST(3.2,(l,k,t)=>{const n=Math.floor(t*(4+k*14));l.dis=Math.sin(n*12.9)*43758.5%1>.35-.6*k?.75:.05;l.kx=1+Math.sin(n*7.7)*.5*k;l.teinte=(n%5)*1.2+.01;if(n!==l.dp.m){l.dp.m=n;l.pos.x=clamp(l.dp.p0.x+Math.sin(n*3.1)*.3*k,-B.x,B.x);}}),REST(.7,l=>{l.dis=1;})],'saute une image, puis deux, puis toutes'],
    [[REST(1.1,(l,k,t)=>{l.flashv=Math.sin(t*22)>0?.5:0;cad(l,t,.27,()=>snd.blip());}),{d:2.6,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(lerp(p.x,tr().x,smooth(0,.5,k)),lerp(p.y,D.hole.y+2.2,k*k),lerp(p.z,tr().z,smooth(0,.5,k)));l.dis=smooth(.88,1,k);cad(l,t,.05,()=>pop('flamme',G.tmpv.set(l.pos.x+rand(-.1,.1),l.pos.y-.35,l.pos.z),1,.13));}}],'allume ses réacteurs et décolle à la verticale'],
    [[REST(.6,(l,k,t)=>{l.rz=Math.sin(t*20)*.1;}),{d:4,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0,X=lerp(p.x,B.x+.75,k);l.rz=-(X-p.x)*3.2;l.pos.set(X,p.y+Math.abs(Math.sin(t*6))*.05,p.z);l.dis=smooth(.88,1,k);cad(l,t,.22,()=>pop('sable',G.tmpv.set(X-.2,p.y-.15,p.z),1,.08));}}],'roule comme un biscuit et sème des miettes'],
    [[REST(2.6,(l,k,t)=>{l.rz=Math.sin(t*18)*.22*(1-k);l.dis=smooth(.6,1,k);cad(l,t,.05,()=>pop('flocon',G.tmpv.copy(l.pos).add(new V(rand(-.55,.55),rand(-.3,.5),.1)),1,.13));}),REST(1.4,(l,k,t)=>{l.dis=1;cad(l,t,.16,()=>pop('flocon',G.tmpv.copy(l.pos).add(new V(rand(-.5,.5),.4,.1)),1,.11));})],'se secoue très fort. Quand la neige retombe, plus de globe'],
    [[A(0,.15,.2,1.4),{d:3.4,f:(l,k,t)=>{va(l,ease(k),tr().x,LEVEL-.45,tr().z);l.rz=Math.sin(t*1.6)*.12;cad(l,t,.08,()=>pop('bulle',G.tmpv.set(l.pos.x+rand(-.15,.15),l.pos.y+.3,l.pos.z),1,.1));}},SORT(1.6,2.2,1,0)],'largue son lest et remonte à la surface'],
    [[A(-.2,.2,.4,1.2),REST(2.8,(l,k,t)=>{l.kx=1-.7*ease(k);l.rz=Math.sin(t*9)*.08;cad(l,k*7,1,()=>{snd.tick();pop('bulle',l.pos,1,.08);});l.dis=smooth(.8,1,k);}),REST(.6,l=>{l.dis=1;})],'range ses arêtes une à une dans son sac, et lève l\'ancre',1],
    [[{d:3.6,f:(l,k,t)=>{const w=t*3.2,p=l.dp.p0,e=smooth(0,.3,k);l.pos.set(lerp(p.x,tr().x+Math.sin(w)*.5*(1-k),e),lerp(p.y,lerp(YB+.35,LEVEL-.4,k),e),lerp(p.z,tr().z+Math.cos(w)*.3*(1-k),e));l.vel.set(Math.cos(w),1,0);cad(l,t,.06,()=>pop('goutte',G.tmpv.set(l.pos.x+rand(-.2,.2),l.pos.y-.2,l.pos.z),1,.09));}},SORT(1.9,3.8,1,2,(l,k)=>{l.flashv=.5*k;})],'remonte la cascade et disparaît dans les nuages'],
    [[A(tr0(),.45,0,1.8),{d:4.6,a:l=>{l.libre=true;},f:(l,k,t)=>{o.noir=.7*Math.sin(k*Math.PI);const p=l.dp.p0;l.pos.set(p.x+Math.sin(t*1.1)*.12,lerp(p.y,D.hole.y+1.9,ease(k)),lerp(p.z,tr().z,smooth(0,.4,k)));l.flashv=.25;l.dis=smooth(.88,1,k);cad(l,t,.5,()=>pop('etincelle',l.pos,1,.12));}},REST(.3,l=>{o.noir=0;l.dis=1;})],'monte dans la nuit, comme une lanterne qu\'on a lâchée'],
    [[A(tr0(),.2,0,1.3),REST(1.8,(l,k,t)=>{l.rz=Math.sin(t*30)*.04*k;cad(l,k*3,1,m=>{if(m<3)snd.note(2-m,.03);});}),{d:1.9,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(p.x,lerp(p.y,D.hole.y+2.6,k*k*k),lerp(p.z,tr().z,smooth(0,.3,k)));l.dis=smooth(.9,1,k);cad(l,t,.035,()=>pop(pick(['flamme','nuage']),G.tmpv.set(l.pos.x+rand(-.12,.12),l.pos.y-.4,l.pos.z),1,.15));if(!l.dp.o&&k>.7){l.dp.o=1;fxs.spill(.4);}}}],'compte à rebours : trois, deux, un… décollage'],
    [[A(0,.7,.4,1.3),REST(1.2,(l,k,t)=>{l.rz=Math.sin(t*12)*.15;l.flashv=k*.8;}),{d:.55,a:l=>{l.libre=true;},f:(l,k)=>{const p=l.dp.p0;l.pos.set(p.x+k*k*(B.x+1.6),p.y+k*.5,p.z);l.kx=1+k*2.4;l.ky=1-k*.5;l.dis=smooth(.6,1,k);}},REST(.8,(l,k,t)=>{l.dis=1;if(!l.dp.s){l.dp.s=1;pop('star',l.pos,3,.16);}})],'repart à la vitesse de la lumière, sans dire où'],
    [[REST(1.5,(l,k)=>{l.ky=1-.16*ease(k);l.row=1;}),{d:4.4,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(lerp(p.x,B.x+.75,k),p.y-.03,p.z);l.ky=.84;l.row=1;l.rz=Math.sin(t*8)*.04;l.dis=smooth(.9,1,k);cad(l,t,.3,()=>pop('sable',G.tmpv.set(l.pos.x-.3,p.y-.2,p.z),1,.08));}}],'ferme l\'amphore à clé et se fait livrer ailleurs'],
    [[A(-.4,.5,.6,1.3),REST(1.2,(l,k)=>{l.rz=-.3*Math.sin(k*Math.PI);if(!l.dp.s){l.dp.s=1;snd.knock();}}),{d:1.9,a:l=>{l.libre=true;},f:(l,k)=>{const p=l.dp.p0;l.pos.set(lerp(p.x,B.x+.9,k*k),p.y,p.z);l.rz=-.12;l.dis=smooth(.86,1,k);}}],'salue du bouclier et part défendre une autre vitre'],
    [[A(0,.5,.6,1.3),REST(1.7,(l,k,t)=>{l.flashv=ease(k)*2.2;l.pos.y+=k*.15;cad(l,t,.12,()=>pop(pick(['star','etincelle']),G.tmpv.copy(l.pos).add(new V(rand(-.4,.4),rand(-.3,.4),.05)),1,.14));}),REST(.9,(l,k)=>{l.dis=1;if(!l.dp.s){l.dp.s=1;snd.win();}})],'brandit son épée et brille très fort : partie sauvegardée, ailleurs'],
    [[REST(1.1,(l,k,t)=>{l.row=k<.6?2:1;l.ky=k<.6?1.1:.8;if(!l.dp.s&&k>.6){l.dp.s=1;snd.knock();}}),{d:3.6,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0,b=Math.abs(Math.sin(t*5));l.pos.set(lerp(p.x,B.x+.75,k),p.y+b*.16,p.z);l.ky=.9+b*.16;l.row=1;l.dis=smooth(.9,1,k);}}],'se referme d\'un coup et part en sautillant, plein de secrets'],
    [[A(0,.4,.5,1.2),REST(3,(l,k,t)=>{l.dis=ease(k);cad(l,t,.13,()=>{pop('brique',G.tmpv.copy(l.pos).add(new V(rand(-.3,.3),rand(-.25,.25),.08)),1,.12);snd.tick();});}),REST(.7,l=>{l.dis=1;})],'se démonte brique par brique et se range dans sa boîte'],
    [[REST(.7,(l,k,t)=>{l.rz=Math.sin(t*26)*.05;l.flashv=Math.sin(t*14)>0?.4:0;}),{d:3,a:l=>{l.libre=true;},f:(l,k,t)=>{const p=l.dp.p0;l.pos.set(p.x+Math.sin(t*24)*.02,p.y-ease(k)*1.15,p.z);l.flashv=Math.sin(t*14)>0?.35:0;cad(l,t,.07,()=>pop('sable',G.tmpv.set(p.x+rand(-.28,.28),p.y-.28,p.z+.05),1,.13));}}],'creuse sa sortie, gyrophare allumé'],
  ];
  function tr0(){return 0;}
  o.DEP=DEP;
  // essai : la même scène, mais il revient tout de suite après
  o.partir=(l,essai)=>{const f=l.f,[ph,txt,sac]=DEP[base(f.sp)];G.setNeed(l,null);if(G.near.l===l)G.near.l=null;l.trick=null;l.boost=null;l.dp={i:0,t:0,p0:l.pos.clone(),n:-1};l.wake=20;let fini=false;const nomF=nom(f);ecarter(l);if(sac){l.dp.b=spr(icon('bagage'),.24,false);l.dp.b.renderOrder=1.5;l.dp.b.position.copy(l.pos);}
    l.ctrl=(q,dt)=>{const z=q.dp,P=ph[z.i];q.rz=0;q.kx=q.ky=1;q.dis=0;q.flashv=0;q.row=null;q.regard=0;q.teinte=0;if(!P){q.dis=1;return;}if(!z.t){P.a?.(q);z.n=-1;z.s=z.o=0;}z.t+=dt;const k=Math.min(1,z.t/P.d);P.f(q,k,z.t,dt);if(sac){z.b.position.set(q.pos.x-.2*(q.look||1),q.pos.y-.2,q.pos.z+.03);z.b.visible=q.dis<.5;}if(k>=1){z.i++;z.t=0;z.p0.copy(q.pos);if(z.i>=ph.length)z.fin=1;}};
    o.cadre={p:l.pos,z:D.n>1?1.5:1.15};say(nomF+' '+txt,6.5);[660,587,523,392].forEach((n,i)=>tone(n,n,.32,'triangle',.06,i*.3));
    const fin=()=>{if(fini)return;fini=true;const s=S();if(l.dp.b)tank.remove(l.dp.b);o.noir=0;if(essai){G.drop1(f.id);G.spawn(f,new V(D.hole.x,LEVEL-.3,D.hole.z));const n=live.get(f.id);n.joy=2;n.vel.set(0,-1.4,0);n.wait=4;snd.plop();say('Ce n\'était qu\'une répétition : '+nomF+' reste avec toi',4);return;}s.fish=s.fish.filter(x=>x!==f);if(s.rap?.includes(f.id))s.rap=null;delete f.hat0;f.shown=false;(s.loin??=[]).push({f,t0:now(),ret:0,lu:false});G.drop1(f.id);G.sync();G.save();dire('Il t\'écrira. Un poisson parti peut revenir : regarde dans Poissons, Partis',5.5);};
    o.sc={k:'depart',fin,tick(){if(!live.has(f.id)||l.dp.fin){fin();return true;}}};};
  /* ---- retour ---- */
  const RET=240;o.RET=RET;
  o.revenir=q=>{const s=S(),f=q.f;s.loin=s.loin.filter(x=>x!==q);f.h=f.v=f.c=f.j=72;f.shown=false;s.fish.push(f);if(f.m&&f.m!==G.skin())delete f.m;if((SPECIES[f.sp].lv||1)<=D.n&&G.nIci()<D.places){f.shown=true;G.spawn(f,new V(D.hole.x,LEVEL-.3,D.hole.z));const l=live.get(f.id);l.joy=3;l.vel.set(0,-1.6,0);l.wait=4;fxs.spill(.4);snd.plop();pop('heart',l.pos,6);}G.gain(30);o.xp(25);snd.win();say(nom(f)+' est de retour, avec 30 pièces de souvenir !',5.5);G.sync();G.save();};
  o.bouteille=q=>{q.ret=Math.max(q.ret,RET-12);say('La bouteille est partie. '+nom(q.f)+' arrive',4);};

  /* ---- étoiles : un doublon renforce son jumeau ---- */
  /* ---- une espèce qu'on a déjà : ce n'est pas un poisson qu'on sacrifie, c'est une étoile qui sort du sachet ---- */
  // un petit né au nid reste un poisson dès qu'il a quelque chose à lui : motif, couleur ou nageoires
  o.double=p=>{const b=base(p.sp),L=S().fish.filter(f=>base(f.sp)===b);if(!L.length)return null;const e=p.e||{},look=f=>(f.g||'')+'|'+(f.tint??'');if(e.par&&!L.some(f=>look(f)===look(e)))return null;
    return L.sort((x,y)=>((y.et||0)<5)-((x.et||0)<5)||live.has(y.id)-live.has(x.id)||(y.et||0)-(x.et||0)||(y.adult?1:0)-(x.adult?1:0))[0];};
  o.etoiler=(f,p)=>{const g=p.e?.g,m=g&&o.vuMotif({sp:p.sp,g});if((f.et||0)>=5){G.gain(40);return{m,plein:true};}f.et=(f.et||0)+1;if(g&&!genes(f.g).m)f.g=g;o.xp(10);o.jauges(f);for(const k of'vcj')f[k]=Math.max(f[k],80);f.h=Math.max(f.h??70,85);return{m,neuf:!!g&&f.g===g};};
  // trois étoiles : l'espèce rapporte un œuf qu'on ne trouve nulle part ailleurs
  o.promesse=()=>{const s=S();if(s.pending||fxs.state)return null;for(const f of s.fish){const z=DOUBLES[base(f.sp)];if((f.et||0)>=3&&z!==undefined&&!s.owned.includes(z)&&(SPECIES[z].lv||1)<=s.size)return{f,z};}return null;};
  o.jumeaux=f=>S().fish.filter(x=>x!==f&&base(x.sp)===base(f.sp));
  o.fusionner=(f,d)=>{const s=S();f.et=Math.min(5,(f.et||0)+1+(d.et||0));if(f.sp>=EVO!==d.sp>=EVO)(f.sp<EVO?f:d).ep=0;if(d.sp>=EVO&&f.sp<EVO){f.sp=d.sp;f.adult=true;f.love=100;f.pr=d.pr;}if(!f.adult&&d.adult){f.adult=true;f.love=100;}f.ep=Math.max(f.ep||0,d.ep||0);f.dc=Math.max(f.dc||0,d.dc||0);if(!genes(f.g).m&&genes(d.g).m)f.g=d.g;f.h=f.v=f.c=f.j=100;s.fish=s.fish.filter(x=>x!==d);finir(s,cle(d));if(s.rap?.includes(d.id))s.rap=null;G.redress(f);G.sync();const l=live.get(f.id);if(l){G.costume(l,f.sp);pop('star',l.pos,7,.2);l.mat.uniforms.flash.value=2.4;l.joy=2;}snd.win();o.xp(15);G.save();};
  // rappeler une espèce qui n'est plus là. Confiée : le même poisson, contre les pièces reçues. Sans trace (les premières versions laissaient partir pour toujours) : il revient, adulte
  o.rappeler=i=>{const s=S(),q=s.oc?.[i],n=q?.n||0;if(!q?.f&&[...s.fish,...(s.loin||[]).map(p=>p.f)].some(f=>base(f.sp)===i)||s.coins<n)return null;const f={love:100,adult:true,sp:i,...(q?.f||{}),id:s.next++,u:uid(),shown:false};delete f.m;delete f.need;f.h=f.v=f.c=f.j=85;if(s.oc)delete s.oc[i];s.coins-=n;s.fish.push(f);
    if((SPECIES[f.sp].lv||1)<=D.n&&G.nIci()<D.places){f.shown=true;G.spawn(f,new V(D.hole.x,LEVEL-.3,D.hole.z));const l=live.get(f.id);l.joy=3;l.vel.set(0,-1.6,0);l.wait=4;fxs.spill(.4);snd.plop();pop('heart',l.pos,6);}snd.win();G.sync();G.hud();G.save();return f;};
  o.confier=f=>{const s=S(),n=15+15*(f.adult|0)+45*(f.sp>=EVO)+20*!!genes(f.g).m+10*(f.et||0);s.fish=s.fish.filter(x=>x!==f);finir(s,cle(f));f.shown=false;(s.oc??={})[base(f.sp)]={t:now(),n,f};if(s.rap?.includes(f.id))s.rap=null;G.gain(n);G.sync();G.save();return n;};o.prix=f=>15+15*(f.adult|0)+45*(f.sp>=EVO)+20*!!genes(f.g).m+10*(f.et||0);

  /* ---- compagnons et flâneurs : ceux qui n'ont pas fini de grandir ou d'évoluer passent d'abord ---- */
  const nbComp=()=>COMPAGNONS[Math.min(3,D.n)];o.compagnon=f=>!!f.ac;
  o.elire=()=>{const F=vifs().map(l=>l.f),n=nbComp(),note=f=>(f.ac===2?1000:0)+(f.ac?100:0)+(f.sp<EVO?50:reste(f).length?15:0)+(!f.adult?20:0)+20*Math.min(1,(f.ep||0)/besoinForme(f));
    const T=F.slice().sort((a,b)=>note(b)-note(a));T.forEach((f,i)=>{if(i<n)f.ac=f.ac||1;else if(f.ac)delete f.ac;});};
  // 2 : choisi à la main, il garde sa place ; un autre se met à flâner
  o.accompagner=(f,oui)=>{if(oui){const C=vifs().map(l=>l.f).filter(x=>x.ac&&x!==f).sort((a,b)=>a.ac-b.ac||(b.sp>=EVO)-(a.sp>=EVO));if(C.length>=nbComp())delete C[0].ac;f.ac=2;}else{delete f.ac;const q=vifs().map(l=>l.f).find(x=>x!==f&&!x.ac);if(q)q.ac=1;}G.save();};
  /* ---- le chef d'orchestre ---- */
  let repos=16,souffle=1,capT=70,depuis=0;const jeSuis=new Set(['faim','amour','jouer','triste','valise','bagarre','chaine','envie']);
  const calmeDe=k=>CALME[S().exi??1]*k*rand(.8,1.25);
  // quelque chose est en cours : tout le reste attend. Une occasion laissée de côté (évolution, union, taches) finit par ne plus bloquer
  const occupe=()=>vifs().some(l=>jeSuis.has(l.need)||l.need&&l.age<40)||G.near.l||G.eve()||G.instantOn()||G.conseilOn()||fxs.state||o.sc||G.dirt.some(d=>!d.fin&&(d.age||0)<30);
  o.occupe=occupe;o.souffler=(k=1)=>{repos=Math.max(repos,calmeDe(k));};o.repos=()=>repos;
  // une leçon se dit deux fois, puis la bulle suffit
  const lecon=(k,t,d=4)=>{const s=S(),n=(s.dits??={})[k]|0;if(n>=2)return false;s.dits[k]=n+1;say(t,d);return true;};o.lecon=lecon;
  const MANQUE={v:'il a le ventre vide, verse-lui à manger',c:'il manque de câlins, caresse-le',j:'il s\'ennuie, joue avec lui'};
  function demanderSoin(l,g){const q=nom(l.f);G.setNeed(l,APPEL[g]);lecon(g,g==='v'?`${q} a faim : verse des granulés avec la trémie`:g==='c'?`${q} veut des câlins : caresse-le`:`${q} s'ennuie : touche sa bulle pour lui lancer une balle`,4.5);
    // il vient le demander lui-même, le nez contre la vitre
    if((g==='c'||Math.random()<.45)&&G.idle()>.6)G.visit(l,13);else G.appelDoux();}
  // tout ce qui pourrait se passer maintenant, avec son poids. Le chef n'en choisit qu'une
  function propositions(L){const M=G.enEnvie(),C=[],libre=l=>!l.need&&!l.ctrl&&!l.off&&!(M&&(M.f===l.f||!M.long)),A=L.filter(libre),actif=G.idle()<120&&!M;
    const evo=A.find(l=>l.f.h>=40&&o.pretEvo(l.f));if(evo)return[[14,1,()=>{G.setNeed(evo,'evo');snd.love();say(`Quelque chose se prépare : touche ${nom(evo.f)} !`,6);}]];
    // les simples visites : un poisson vient dire bonjour, il n'attend rien
    if(G.near.next<=0){const c=A.filter(l=>l.f.id!==G.near.last&&SPECIES[l.f.sp].m!=='crab'&&!l.boost);if(c.length)C.push([4.5,.42,()=>{const p=pick(c);G.near.last=p.f.id;G.visit(p,rand(7,11));}]);}
    // un instant à plusieurs : rien à faire, juste à regarder, ou à photographier
    if(G.instantPret())C.push([5.5,.5,()=>G.instant()]);
    if(!actif)return C;
    // de temps en temps, proposer d'expliquer quelque chose qui se voit
    if(G.conseilPret())C.push([3.4,.7,()=>G.conseil()]);
    const B=[];for(const l of A){if(!l.f.ac)continue;const g=o.manque(l.f),m=SEUIL[g]-l.f[g];if(m>0)B.push([m,l,g]);}B.sort((a,b)=>b[0]-a[0]);if(B.length)C.push([6,1,()=>demanderSoin(B[0][1],B[0][2])]);
    if(G.tachePrete())C.push([2.6,.8,()=>G.salir()]);
    if(G.evePret())C.push([2.6,1.1,()=>G.lancerEve()]);
    const best=meilleureUnion();if(best)C.push([5,1,()=>proposerUnion(best)]);
    if(capT<=0){const N=A.filter(l=>SPECIES[l.f.sp].m!=='crab'),E=A.filter(l=>{const f=l.f,e=ESP[f.sp];return f.adult&&f.sp<EVO&&(f.dc||0)<e.n&&!['jour','union','paix'].includes(e.k)&&(f.ep||0)>besoinEp(f.sp)*.2;}),K=A.filter(l=>l.f.adult&&!aime(l.f)&&G.ouvert(ESP[base(l.f.sp)].ch));
      if(E.length)C.push([2.2,1,()=>{capT=rand(150,260);const l=pick(E);G.setNeed(l,'envie');lecon('envie',`${nom(l.f)} a une envie : touche sa bulle`,4.5);}]);
      if(N.length>1)C.push([1.2,1,()=>{capT=rand(170,300);const l=pick(N),q=N.find(q=>q!==l&&o.lien(l.f,q.f)<60);if(!q)return;G.setNeed(l,'bagarre');G.setNeed(q,'bagarre');l.foe=q;q.foe=l;lecon('bagarre',`${nom(l.f)} et ${nom(q.f)} se chamaillent : toque à la vitre`,4.5);}]);
      if(K.length)C.push([1,1,()=>{capT=rand(200,340);const l=pick(K);G.setNeed(l,'chaine');lecon('chaine',`${nom(l.f)} voudrait voir ${G.chaineNom(ESP[base(l.f.sp)].ch)}`,4.5);}]);}
    return C;}
  function chef(L){capT--;for(const d of G.dirt)d.age=(d.age||0)+1;
    if(occupe()){repos=Math.max(repos,souffle);return;}
    // une évolution prête n'attend pas tout le repos : c'est la récompense
    if(repos>10&&L.some(l=>!l.need&&!l.ctrl&&!l.off&&l.f.h>=40&&o.pretEvo(l.f)))repos=10;
    if(--repos>0)return;const C=propositions(L);if(!C.length)return;let t=C.reduce((a,c)=>a+c[0],0)*Math.random();const c=C.find(c=>(t-=c[0])<0)||C[0];souffle=calmeDe(c[1]);repos=souffle;c[2]();}
  // une demande qui dure : la jauge baisse plus vite, puis il devient triste. Un seul poisson à la fois
  function attente(L){const pat=PATIENCE[S().exi??1];for(const l of L){if(!l.need)continue;l.age++;const g=JAUGE[l.need],f=l.f;
      if(g){f[g]=Math.max(0,f[g]-SEUIL[g]/Math.min(pat,170));if(l.age>pat&&!L.some(q=>q!==l&&(q.need==='triste'||q.need==='valise')))attrister(l,g);}
      else if(l.need==='bagarre'){if(l.age>24){G.setNeed(l,null);l.foe=null;if(live.has(f.id))pop('heart',l.pos,1);}}
      else if(l.need==='chaine'&&l.age>40||l.need==='envie'&&l.age>45)G.setNeed(l,null);}}
  function attrister(l,g){G.setNeed(l,'triste');l.mal=0;l.rest=0;l.pq=g;l.f.h=Math.min(l.f.h,20);snd.triste();say(`${nom(l.f)} est triste : ${MANQUE[g]}`,5.5);}
  // réponse à un toucher : vrai si la bulle a été traitée ici
  // une seule règle à retenir : toucher la bulle répond à la demande, quelle qu'elle soit
  o.toucher=l=>{switch(l.need){case'evo':o.evoluer(l);return true;case'union':o.unir(l);return true;case'envie':G.envie(l);return true;
    // le caresser ne remplit pas le ventre : la main montre la trémie, à l'enfant de verser
    case'faim':G.montreFaim(l);return false;case'jouer':G.balle(l);return true;
    case'bagarre':G.calmer(l);return true;
    case'chaine':{const k=ESP[base(l.f.sp)].ch;if(k===G.skin())return false;G.channel(k);return true;}}return false;};
  o.vuChaine=()=>{for(const l of vifs())if(l.need==='chaine'&&aime(l.f)){G.setNeed(l,null);soin(l,40,'chaine');G.gain(8);l.joy=1.6;pop('heart',l.pos,4);say(nom(l.f)+' est ravi : c\'est son aquarium préféré. +8 pièces',4);}fait('chaine');};

  /* ---- le temps qui passe, une fois par seconde ---- */
  let acc=0;
  // le bonheur sans y toucher (écran posé, téléphone oublié, absence) compte un peu, une heure et demie par jour au plus
  const VEILLE=5400,veille=n=>{const s=S(),j=jour(),a=s.ab??={j,s:0};if(a.j>j)a.j=j;if(j>a.j){a.j=j;a.s=0;}const r=clamp(VEILLE-a.s,0,n);a.s+=r;return r;};o.veille=veille;
  function seconde(){const s=S();premiere=!s.evos;const pose=G.pose(),actif=G.idle()<120&&!G.sheetOpen()&&!pose,nuit=G.nuit()>.5,ob=Math.min(3,Object.values(s.obj||{}).filter(v=>v===true).length),L=vifs(),j=jour(),neige=G.skin()==='noel'||s.obj?.neige===true;
    if(o.sc||fxs.state)return;if(L.filter(l=>l.f.ac).length!==Math.min(L.length,nbComp()))o.elire();
    const nC=L.filter(l=>l.f.ac).length||1,ex=EXIGE[s.exi??1]*Math.min(1,3/nC),part=actif?1:veille(1);if(actif)depuis++;
    for(const l of L){const f=neuf(l.f);f.h??=70;if(!(f.jr>=j)){f.jr=j;fait('jour',l);}
      // les compagnons se vident doucement ; les flâneurs reviennent toujours à un bon appétit
      if(f.ac){if(actif&&!nuit&&!JAUGE[l.need])for(const g of'vcj')f[g]=Math.max(0,f[g]-PERTE[g]*ex*(aime(f)?.85:1)*(1-.05*(f.et||0))*(g==='j'?1-.1*ob:1));}
      else for(const g of'vcj')f[g]+=clamp(HUMEUR_FLANE-f[g],-.035,.25);
      if(nuit)for(const g of'cj')f[g]=Math.min(80,Math.max(f[g],f[g]+.05));
      const T=cible(f);f.h=clamp(f.h+clamp(T-f.h,-.7,1.4),0,100);
      if(nuit){fait('nuit',l);if(!pose)suit(l,'R',.1,0);}if(neige)fait('neige',l);if(f.hat||f.te)fait('habit',l);if(actif)tenir(l);if(G.lure()&&(G.near.l===l||l.pos.distanceTo(G.lure())<1)){fait('guide',l);soin(l,l.need?3:1.2,'guide');}
      if(f.rp>0)f.rp--;
      if(f.adult&&f.h>=55&&part>0){const v=part*(f.h>=82?1.5:1)*(aime(f)?1.35:1)*(actif?1:.25)*(nuit?.6:1)*(f.ac||f.sp>=EVO?1:.6);
        if(f.sp<EVO||reste(f).length){const b=besoinForme(f);if((f.ep||0)<b)f.ep=Math.min(b,(f.ep||0)+v);}
        // les évolués heureux font des cadeaux, de loin en loin
        if(f.sp>=EVO&&(l.cad=(l.cad??rand(200,700))-v)<0){l.cad=rand(420,700);const n=8+2*(f.et||0);G.gain(n);pop('coin',l.pos,2,.13);snd.coin();l.joy=1;}}
      // tristesse, valise, départ : seulement pendant qu'on joue, jamais en ton absence, et un seul poisson à la fois
      if(!actif||nuit)continue;const peut=s.fish.length>2&&L.length>1&&(s.exi??1)>0&&depuis>(s.partis?TREVE[s.exi??1]:0),autre=L.some(q=>q!==l&&(q.need==='triste'||q.need==='valise'));
      if(f.ac&&f.h<22&&T<30&&!autre&&!['triste','valise','evo','union'].includes(l.need)&&!l.ctrl)attrister(l,o.manque(f));
      if(l.need==='triste'||l.need==='valise'){l.mal=(l.mal||0)+1;for(const g of'vcj')if(g===(l.pq||'c'))f[g]=Math.max(0,f[g]-.2);
        if(l.need==='triste'&&l.mal>TRISTE){if(peut){G.setNeed(l,'valise');l.mal=0;snd.triste();buzz([60,60,60]);say(`${nom(f)} fait sa valise ! ${MANQUE[o.manque(f)][0].toUpperCase()+MANQUE[o.manque(f)].slice(1)}`,6);}
          // sans départ possible, un copain vient le consoler et tout s'arrange à moitié
          else{for(const g of'vcj')f[g]=Math.max(f[g],52);f.h=46;G.setNeed(l,null);l.calme=60;const c=L.find(q=>q!==l&&!q.need);if(c){c.goal.copy(l.pos);c.wait=4;pop('heart',l.pos,2);say(`${nom(c.f)} console ${nom(f)}`,3.5);}}}
        else if(l.need==='valise'&&l.mal>VALISE&&peut&&!G.near.l){depuis=0;s.partis=(s.partis|0)+1;o.partir(l);return;}}}
    if(!nuit&&!pose&&!G.sheetOpen()){attente(L);chef(L);liens(actif);}else if(!nuit&&pose){liens(false);if(G.near.next<=0&&!occupe()&&--repos<=0){const c=L.filter(l=>!l.need&&SPECIES[l.f.sp].m!=='crab'&&l.f.id!==G.near.last);if(c.length){const p=pick(c);G.near.last=p.f.id;G.visit(p,rand(7,11));repos=calmeDe(.4);}}}
    // ceux qui sont partis pensent à revenir quand le bac est heureux, plus vite sur leur chaîne
    const moy=L.reduce((a,l)=>a+l.f.h,0)/(L.length||1);for(const q of[...(s.loin||[])]){if(!q.lu&&now()-q.t0>60000&&!q.dit){q.dit=true;dire('Une carte postale de '+nom(q.f)+' est arrivée',4.5);snd.love();}q.ret+=(ESP[base(q.f.sp)].ch===G.skin()?3:0)+(moy>=65?1:0);if(q.ret>=RET&&q.dit){o.revenir(q);return;}}
    for(const q of nids){if(!q.dit&&o.reste(q.n)<=0){q.dit=true;dire('Un œuf va éclore ! Touche le nid, au fond du bac',5);snd.love();}}
  }
  o.seconde=seconde;
  o.tick=dt=>{const T=U.uT.value;if(!G.jeu()){acc+=dt;while(acc>=1){acc-=1;seconde();}}
    if(o.sc&&o.sc.tick(dt)){o.sc=null;o.cadre=null;}
    if(file.length&&!G.jeu()&&!fxs.state&&!o.sc&&(fileT-=dt)<0&&G.libreMsg()){const[t,d]=file.shift();say(t,d);fileT=d+5;}
    const on=!G.jeu();for(const q of nids){q.nid.visible=q.oe.visible=on;const pret=o.reste(q.n)<=0;q.w=Math.max(0,q.w-dt*1.6);const h=pret?Math.abs(Math.sin(T*5))*.07:0;q.oe.position.y=q.p.y+.2+h;q.oe.material.rotation=Math.sin(T*(pret?14:26))*(pret?.12:.22*q.w);q.oe.scale.setScalar(.36*(1+.03*Math.sin(T*2+q.p.x)));}
    // alerte : la valise est bouclée dans…
    const v=on&&!o.sc?vifs().find(l=>l.need==='valise'):null;G.alerte(v,v?Math.max(1,Math.ceil(VALISE-v.mal)):0);};
  /* ---- au retour du joueur ---- */
  o.reveil=()=>{const s=S();premiere=!s.evos;if(!s.nv)for(const f of s.fish)if(f.ep){const r=SPECIES[base(f.sp)].r;f.ep*=DUREE[r]/AVANT[r];}const t=Math.max(0,now()-(s.vu||now())),h=t/36e5,ab=veille(Math.min(t/1000,VEILLE));for(const f of s.fish){f.h??=75;if(!f.shown)continue;if(t>6e4){if(f.h>=60&&f.adult&&f.sp<EVO)f.ep=Math.min(besoinEp(f.sp),(f.ep||0)+ab*.1);neuf(f);f.v=Math.max(Math.min(f.v,36),f.v-h*14);f.c=Math.max(Math.min(f.c,46),f.c-h*7);f.j=Math.max(Math.min(f.j,46),f.j-h*7);f.h=Math.max(Math.min(f.h,42),cible(f));if(f.rp>0)f.rp=Math.max(0,f.rp-t/2000);}}
    // la réserve se repose
    for(const f of s.fish)if(!f.shown){neuf(f);for(const g of'vcj')f[g]=Math.max(f[g],Math.min(75,f[g]+h*8));f.h=Math.max(f.h,Math.min(75,f.h+h*4));}
    for(const q of s.loin||[])if(!q.dit){q.dit=true;}
    const a=new Set(s.fish.map(f=>f.id));for(const k in s.liens||{})if(!k.split('-').every(i=>a.has(+i)))delete s.liens[k];
    for(const f of s.fish){o.vuMotif(f,true);if(f.tn)(s.ten??={})[base(f.sp)]=(s.ten[base(f.sp)]|0)|f.tn;}file.length=0;};
  o.dire=dire;o.vifs=vifs;o.besoin0=besoinEp;o.ESP=ESP;o.demande=()=>{const b=meilleureUnion();if(b)proposerUnion(b);};
  return o;
}
