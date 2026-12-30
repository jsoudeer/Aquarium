// Dix aquariums, dix mondes. Tout ce qui fait l'identité d'un aquarium est décrit ici : ses habitants, son œuf, sa cuisine,
// sa tenue, son événement, son jeu maison, son prix. Les décors sont dans decor.js, la télé dans tele.js, les sons dans sons.js.
import {SPECIES,EVO,TOUTES,base,voiesDe} from './art.js';
import {ESP} from './vie.js';
/* n nom, a accroche ; prix en pièces (0 : offert) ; oeuf nom et couleur ; plat couleurs des granulés ; tenue nom ;
   jeu : le jeu maison, et le nom qu'il prend ici ; jeu2 : le second, quand il y en a un ; sv souvenir (un, plusieurs, image)
   ev événement : n nom, dit annonce, fin, sens (1 monte, -1 tombe, 0 traverse), nuit, neige, or pièces par prise */
export const MONDES={
  nature:{n:'Naturel',a:'Un coin de rivière sous la mousse, où les têtards deviennent grenouilles.',prix:0,oeuf:['Œuf de mousse',0x8fbf5a],plat:[0xd9743a,0x8bc34a,0xe9b13c],tenue:'Feuillage',jeu:['festin','Festin de la mare'],jeu2:['banc','Le banc de la mare'],sv:['luciole','lucioles'],
    ev:{n:'Le bal des lucioles',dit:'La nuit tombe d\'un coup : attrape les lucioles !',sens:0,nuit:.75,or:2}},
  jouet:{n:'Jouet',a:'Des poissons à remontoir, une peluche recousue, et la fête tous les quarts d\'heure.',prix:0,oeuf:['Œuf surprise',0xff8a5c],plat:[0xff5a7d,0xffd23f,0x35c7ff],tenue:'Confettis',jeu:['tri','Range ta chambre'],sv:['ballon','ballons'],
    ev:{n:'La fête aux ballons',dit:'C\'est la fête ! Éclate les ballons',sens:1,or:2}},
  neon:{n:'Néon',a:'Une ville sous la pluie, un hologramme qui bugue et un robot qui dit bip.',prix:950,oeuf:['Œuf électrique',0x35f0ff],plat:[0x35f0ff,0xff3fd0,0xffe14a],tenue:'Circuits',jeu:['echo','Le code du robot'],sv:['puce','puces'],
    ev:{n:'Panne de courant',dit:'Plus de courant ! Rattrape les étincelles',sens:0,nuit:.9,neige:.35,or:2}},
  noel:{n:'Noël',a:'Pain d\'épices qui marche, boule à neige qui nage, et des cadeaux qui tombent du ciel.',prix:450,oeuf:['Œuf en sucre d\'orge',0xff6a7a],plat:[0xe0263c,0xffffff,0x2f9a5a],tenue:'Pull de Noël',jeu:['maree','La boule de neige'],jeu2:['carillon','Le carillon de Noël'],sv:['cadeau','cadeaux'],
    ev:{n:'Averse de cadeaux',dit:'Il pleut des cadeaux ! Attrape-les',sens:-1,or:2}},
  abysses:{n:'Abysses',a:'Une épave, un scaphandrier, un pirate sans chair et des lanternes dans le noir.',prix:1200,oeuf:['Œuf des profondeurs',0x2f8a94],plat:[0x37e6c4,0x5f8bff,0xd8a04a],tenue:'Laiton riveté',jeu:['nuit','Plongée de nuit'],sv:['doublon','doublons'],
    ev:{n:'Le trésor de l\'épave',dit:'L\'épave a craqué : attrape les pièces du trésor',sens:1,nuit:.55,or:3}},
  sakura:{n:'Sakura',a:'Une carpe qui rêve d\'être dragon et des lanternes échappées de la fête.',prix:700,oeuf:['Œuf de cerisier',0xffb0cc],plat:[0xff8fb8,0xffffff,0x8fd14f],tenue:'Pluie de pétales',jeu:['photo','Carnet de printemps'],sv:['petale','pétales d\'or'],
    ev:{n:'Le grand vent de printemps',dit:'Le cerisier s\'envole : attrape les pétales d\'or',sens:-1,vent:1,or:2}},
  espace:{n:'Espace',a:'Un cosmonaute, une soucoupe, et la Terre très loin en bas.',prix:1800,oeuf:['Œuf tombé du ciel',0x8f9aff],plat:[0xff7a30,0xcfe0ff,0x9dffa0],tenue:'Nuit étoilée',jeu:['bulles','Pluie d\'étoiles'],sv:['etoilef','étoiles filantes'],
    ev:{n:'Pluie d\'étoiles filantes',dit:'Fais un vœu, et attrape-les au passage !',sens:0,nuit:.6,vite:1.7,or:3}},
  atlantide:{n:'Atlantide',a:'Une cité engloutie, un guerrier en bronze et un temple qui marche.',prix:1500,oeuf:['Œuf de marbre',0xf0e6cc],plat:[0xffc22e,0x4fb0f0,0xffffff],tenue:'Frise antique',jeu:['cache','Cache-cache au temple'],jeu2:['mosaique','La mosaïque du temple'],sv:['perle2','perles bleues'],
    ev:{n:'Le chant des sirènes',dit:'La cité s\'éveille : attrape les perles qui montent',sens:1,houle:1,or:2}},
  hd2d:{n:'Rétro HD',a:'Un chevalier niveau 1, un coffre qui mord, et des pixels gros comme le pouce.',prix:2200,oeuf:['Œuf à huit bits',0x7a8cff],plat:[0xf0c050,0xe0263c,0x4fe08a],tenue:'Armure de héros',jeu:['course','La course des héros'],jeu2:['pixels','L\'atelier des pixels'],sv:['cristal','cristaux'],
    ev:{n:'Monstres en vue',dit:'Des bestioles à pixels ! Un toucher chacune',sens:0,or:3}},
  briques:{n:'Briques',a:'Tout se construit, même les poissons. Attention où tu poses les nageoires.',prix:2600,oeuf:['Œuf en kit',0xffc400],plat:[0xe02a20,0xffc400,0x0a62d0],tenue:'Plots',jeu:['fusion','Assemble tout'],sv:['brique','briques dorées'],
    ev:{n:'Livraison de briques',dit:'La benne s\'est renversée : attrape les briques dorées',sens:-1,or:3}},
};
export const ORDRE=Object.keys(MONDES),bitM=k=>1<<ORDRE.indexOf(k);
export const VOEU=30,VISITE=180; // souvenirs pour un œuf offert ; durée d'une visite, en secondes
const ACHAT=['commun','rare','légendaire','géant'];
export const natifs=k=>TOUTES.filter(i=>ESP[i].ch===k),aPondre=k=>natifs(k).filter(i=>ACHAT.includes(SPECIES[i].r));
// les œufs qu'on trouve dans un aquarium : tout-venant, rare et mieux, légendaire s'il y en a
export function oeufsDe(k,taille){const l=aPondre(k).filter(i=>(SPECIES[i].lv||1)<=taille),[n]=MONDES[k].oeuf,R=i=>ACHAT.indexOf(SPECIES[i].r),o=[{n,c:40,l,k,g:0}],b=l.filter(i=>R(i)>0),h=l.filter(i=>R(i)>1);
  if(b.length)o.push({n:n+' rare',c:110,l:b,k,g:1});if(h.length&&h.length<b.length)o.push({n:n+' d\'exception',c:240,l:h,k,g:2});return o;}
// chance relative de chaque rareté dans un œuf
export const POIDS={commun:6,rare:3,'légendaire':1.2,'géant':1};
// une espèce compte comme évoluée dès sa première évolution, quelle que soit la voie ; f et ft : formes trouvées, formes possibles
export const evolues=(S,i)=>voiesDe(i).filter(x=>S.owned.includes(x.sp));
export const etatMonde=(S,k)=>{const l=natifs(k),a=l.filter(i=>S.owned.includes(i)).length,E=l.map(i=>evolues(S,i).length),e=E.filter(n=>n).length;return{l,a,e,n:l.length,p:(a+e)/(l.length*2),f:E.reduce((a,b)=>a+b,0),ft:l.reduce((a,i)=>a+voiesDe(i).length,0)};};
export const monde1=sp=>ESP[base(sp)].ch;
