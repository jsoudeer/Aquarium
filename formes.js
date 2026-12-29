// Les évolutions selon la voie : ce qu'un poisson devient dépend de ce qu'on lui a le plus donné.
// Voies : G gourmand (nourri), C câlin (caressé), J joueur (on a joué avec lui), R rêveur (lampe éteinte près de lui).
// Numéro d'une forme : 100 + poisson pour l'évolution d'origine, puis 200 G, 300 C, 400 J, 500 R.
import {accessoires} from './accessoires.js';
export const VOIES='GCJR',DEJA='CCCRRRRJJCRRJCRJJJCGRRRJCCJRGRJCRJCGJRJJGRJJRJJRCJJGJJ'; // la voie où se range l'évolution d'origine de chaque poisson
// cadre centré sur le corps (largeur, hauteur), point le plus bas sous le centre, largeur et hauteur du dessin, échelle dans le bac
const CADRES={'0R':[58,46,20,48,41,0.96],'1J':[66,36,16,47,28,1.06],'2R':[52,52,24,49,43,0.91],'3G':[44,44,19,41,39,1.01],'4G':[32,48,22,29,42,0.93],'5C':[44,42,18,41,37,1.06],
 '6C':[56,44,20,51,37,1.04],'7C':[60,60,28,57,39,0.93],'8G':[56,42,14,51,33,1.04],'8R':[60,42,19,54,38,0.98],'9G':[42,34,15,37,30,1.06],'10C':[60,38,17,43,28,1.06],
 '11G':[32,46,20,29,41,0.96],'12G':[50,54,23,47,48,0.82],'13R':[74,42,19,63,36,0.84],'14C':[36,52,18,32,42,0.93],'15R':[68,74,21,62,56,0.87],'16R':[56,58,25,47,52,0.75],
 '17R':[106,48,17,84,39,0.74],'18R':[54,58,27,51,45,0.87],'19R':[70,42,14,54,33,1.05],'20G':[68,72,21,58,55,1.06],'20C':[72,90,21,60,64,0.96],'21C':[74,54,16,69,41,1.04],
 '22C':[82,42,19,65,35,0.9],'23C':[48,50,23,45,34,1.06],'24G':[54,48,16,46,38,1.03],'25G':[62,38,17,53,32,1.06],'26C':[64,48,18,46,40,0.98],'27C':[104,60,28,80,53,1.01],
 '28R':[60,54,25,55,49,0.8],'29C':[64,48,22,60,41,0.88],'30C':[50,46,20,44,41,0.96],'31G':[64,80,18,52,56,0.7],'31R':[68,58,27,62,52,0.75],'32C':[56,48,22,53,43,0.91],
 '33R':[52,50,20,42,43,0.91],'34R':[56,46,21,49,39,1.01],'35C':[56,48,22,45,34,1.06],'35R':[58,58,27,55,39,0.96],'36C':[58,54,24,51,49,0.8],'37G':[42,38,17,38,34,1.06],
 '37J':[60,46,21,53,39,1],'38C':[36,50,11,31,34,1.06],'39C':[62,56,26,57,45,0.87],'40R':[48,60,28,46,46,0.85],'41C':[44,56,21,38,47,0.83],'42G':[54,48,15,43,37,1.06],
 '43R':[68,34,15,59,30,0.9],'44G':[48,42,19,42,35,1.06],'45C':[46,56,22,43,48,0.82],'46C':[50,46,21,44,41,0.96],'47G':[58,54,25,54,48,0.82],'48R':[60,54,25,56,50,0.78],
 '49C':[56,48,16,53,38,1],'50C':[56,36,14,54,30,0.98],'51C':[50,40,18,37,32,1.06],'52R':[54,52,24,50,48,0.82],'53G':[52,58,22,47,49,0.8]};
const PADG=26,PADD=26,PADH=32,PADB=16;
export function formes(A0){const{SPECIES,DRAW,Px,Hd,ramp,mix,INK,motif,finish,SKIN,TENUES,ombre,W:LW,H:LH,detail,genes,coiffe}=A0,{D,F,M,petits:P,ARC,teindre}=accessoires(A0),W=0xffffff,OR=0xffc22e,T=F.tete,A=F.aura,L=F.libre;
// une ligne : voie, nom, texte, [corps, ventre, nageoires], matière, pièces derrière, pièces devant
const LISTE={
/* Pépin */0:[['R','Crépuscule','Quand il s\'endort, le ciel fait pareil.',[0xff7a5a,0xffd88a,0x8a4fc0],M.crepuscule(),[D.lune(),D.auraD('eclat',5,0xffe9a0)],[A('etoile',3,0xffe27a)]]],
/* Myrtille */1:[['J','Gymnaste','Dix sur dix, même à l\'atterrissage.',[0x2f7ae0,0xe8f2ff,0xff4d8a],M.marin(0x2f7ae0,W,7),[D.rubans(0xff4d8a,0xffd23f)],[T('bandeau',0xff4d8a),F.medaille()]]],
/* Pistache */2:[['R','Pleine-lune','Ronde une fois par mois. Et puis les autres jours aussi.',[0xd8dcea,0xf8faff,0x9aa2c8],M.lunaire(),[D.auraD('eclat',6,0xfff3b0),D.anneau(0x8fa0ff,0xd8e0ff)],[F.anneau(0x8fa0ff,0xd8e0ff),T('nuit',0x3f4aa8,0xffe9a0)]]],
/* Corail */3:[['G','Sucre d\'orge','Ne fond pas dans l\'eau. On a vérifié.',[0xff3f5a,W,0x4fc87a],M.bonbon(0xf0304a,W,7),[],[T('noeud',0x4fc87a),F.objet('sucette',0xff3f5a),A('eclat',3,W)]]],
/* Nimbus */4:[['G','Barbe à papa','Un nuage qu\'on a le droit de goûter.',[0xffb0d8,0xffe6f4,0xff8fc7],M.brume(0xffa0d0,0xffe0f2),[],[T('chantilly',0xffc8e8),L((g,a,k)=>{for(const[i,j,r]of[[-9,-5,5],[9,-5,5],[-5,-10,5],[5,-10,5]])g.ell(a.mx+i,a.my+j-3,r,r*.9,k.vol(i<0?0xffb8e0:0xffa0d0));g.line(a.mx,a.y1-6,a.mx,a.y1+8,0xf4e4c8);g.line(a.mx+1,a.y1-6,a.mx+1,a.y1+8,0xd8b88a);})]]],
/* Cosmo */5:[['C','Veilleuse','Elle reste allumée tant que tu as peur.',[0xffc890,0xfff4dc,0xff9a5c],M.pois(0xffc890,0xfff0c8,7),[D.soleil(0xffe6a0,0xffd070,12)],[T('abat'),A('coeur',4,0xff8f6a)]]],
/* Aurore */6:[['C','Églantine','Une rose sauvage, sans une seule épine.',[0xffc0d4,0xfff2f6,0xff6f9f],M.fleuri(0xffe4ee,0xff7fa8),[D.petales(0xff9ac0,0xff6f9f,11,13,3.6)],[T('pousse'),A('fleur',4,0xff9cc2)]]],
/* Pince */7:[['C','Bisou','Il tend les pinces, c\'est pour un câlin.',[0xff8fb0,0xffe6ee,0xff6a9a],M.coeurs(0xff8fb0,0xffe6ee),[D.auraD('coeur',6)],[T('noeud',0xff3f6a),F.collier('fleur')]]],
/* Réglisse */8:[
 ['G','Zébrette','Une bande réglisse, une bande anis, et on recommence.',[0x2a2030,0xffd0e4,0xff6aa8],M.bonbon(0x2a2030,0xff9ac8,6),[D.dos('boule',5)],[F.objet('sucette',0x2a2030,0xff9ac8),A('eclat',3,0xff9ac8)]],
 ['R','Banquise','Il porte sa maison, et la nuit polaire avec.',[0x6fb4e0,W,0xb0e0ff],M.cristal(0x7fc4ee),[D.igloo(),D.arc([0x5ff0b0,0x5fd0ff,0x9a7aff],.9)],[A('flocon',6)]]],
/* Litchi */9:[['G','Fraisier','Six branchies à la crème.',[0xf0405a,0xfff0f0,0x5fae4a],M.fraise(0xf0405a),[],[T('feuilles',0x4fae4a,5),L((g,a,k)=>{for(let i=0;i<4;i++)k.P.fraise(g,a.d0+i*5-1,a.haut(Math.round(a.d0+i*5))-4,.9);}),F.sous('assiette',W,0xff8fb0)]]],
/* Caramel */10:[['C','Jardinet','Les papillons y ont leurs habitudes.',[0x5fa84a,0xf4ecc0,0x8fd06a],M.roche(0x7a9a5a,0x6fc04a),[D.dos('fleur',6)],[T('paille'),F.objet('bouquet')]]],
/* Vanille */11:[['G','Chantilly','Une tour de crème, une cerise, aucun regret.',[0xffe8b8,0xfffaf0,0xffc8d8],M.gaufrette(0xf4d08a),[D.dos('chantilly',3,W,0xe0263c)],[T('chantilly'),F.sous('assiette')]]],
/* Tic */12:[['G','Bonbonnière','Un parfum différent par ventouse.',[0xff8fc7,0xfff0f8,0x8fe0c0],M.donut(0xff8fc7,0xffd8a0),[],[T('gateau',0xc8a0ff),F.dans('caissette',0x8fe0c0,W),A('confetti',6)]]],
/* Givre */13:[['R','Blizzard','On ne le voit pas venir. On ne voit plus rien, d\'ailleurs.',[0xd8ecff,W,0x9fd0ff],M.cristal(0xc0e4ff),[D.dos('cristal',5,0xbfeaff),D.comete(0xe8f6ff,0x6fa8f0)],[A('flocon',8)]]],
/* Nébula */14:[['C','Berceuse','Tourne doucement au-dessus des lits.',[0xc8d8ff,W,0xffc8e4],M.bouclettes(0xd8e0ff,0xa8b8f0),[],[L((g,a,k)=>{const y=a.y0-12;for(let i=-13;i<=13;i++)g.set(a.mx+i,y,0xc98f5a);g.line(a.mx,y,a.mx,a.y0,0xc98f5a);[[-13,'etoile'],[-6,'coeur'],[6,'coeur'],[13,'etoile']].forEach(([i,t],n)=>{const d=6+(n%2)*3+a.s;g.line(a.mx+i,y,a.mx+i,y+d,0xf4e8d0);t==='etoile'?k.P.etoile(g,a.mx+i,y+d+3,3,0xffe27a):k.P.coeur(g,a.mx+i,y+d+2,.9,0xff9ac0);});}),A('zed',2)]]],
/* Zeste */15:[['R','Tapis volant','Atterrit toujours du bon côté du rêve.',[0x3fa8b0,0xffe8c0,OR],M.papierpeint(0x3fa8b0,OR),[D.lune()],[F.sous('tapis'),T('aureole'),A('eclat',5)]]],
/* Biscotte */16:[['R','Braise','Il suffit de souffler dessus, tout doucement.',[0x4a2028,0xffc85a,0xff6a1f],M.lave(),[D.dos('flamme',6),D.flammes(.8,[0x7a1f2a,0xff6a1f,0xffd23f])],[A('eclat',5,0xff9a3a)]]],
/* Flash */17:[['R','Feu follet','Suis-le. Enfin, pas trop loin.',[0x4a5ac8,0xc8fff4,0x5ff0e0],M.spectre(0x8fd8ff,0x4a6ae0),[D.dos('flamme',7,0x4fc8ff,0xe0fff8),D.comete(0x9ffff0,0x3a4ac8)],[A('flamme',5)]]],
/* Perle */18:[['R','Ammonite','Elle se souvient d\'une mer sans poissons.',[0x7a8090,0xc8d0dc,0x7fffe0],M.runes(0x6a7086,0x7fffe0),[D.auraD('eclat',6,0x7fffe0)],[L((g,a)=>{for(let i=0;i<60;i++){const t=i/60*14,r=1+t*.74;g.set(a.mx-5+Math.cos(t)*r,a.my-3+Math.sin(t)*r,i%5?0x3a4054:0x7fffe0);}})]]],
/* Mochi */19:[['R','Songe','S\'il bâille, tu bâilles.',[0xc0b0f0,W,0x9a8ae0],M.brume(),[D.nuages(0xe8e4ff)],[T('nuit'),A('zed',3,0xe8e4ff),A('etoile',3)]]],
/* Titan */20:[
 ['G','Pièce montée','Cent quarante parts, et il en reste.',[0xffc8dc,W,0xff8fb0],M.nappe(W,0xffb8d0,.36),[],[L((g,a,k)=>{const x=Math.round(a.mx-4),y=a.haut(x)+2;[[14,7,0xffb0cc],[10,6,0xfff0dc],[6,5,0xc8a0ff]].reduce((Y,[w,h,c])=>{g.poly([[x-w,Y],[x+w,Y],[x+w,Y-h],[x-w,Y-h]],(X,Q)=>Q<Y-h+2+(((X%4)+4)%4<2?1:0)?W:X>x+w*.5?k.rp(c).d:c);return Y-h;},y);for(let i=-1;i<2;i++){g.line(x+i*4,y-18,x+i*4,y-22,0x7fd0ff);g.ell(x+i*4,y-24,1.3,1.9,0xffa01f);}})]],
 ['C','Prairie','Un pré, trois arbres, et des pique-niques.',[0x5fb0c8,0xf4ffe4,0x8fd06a],M.roche(0x5fb0c8,0x6fc04a),[D.arbre(0x5fb84a,0xff6a6a),D.dos('fleur',9)],[A('fleur',4)]]],
/* Drako */21:[['C','Jade','Porte bonheur, surtout le sien.',[0x3fae8a,0xf0fff0,0xffb0cc],M.jade(),[D.dos('fleur',8,0xff9cc2)],[F.collier('perle',0xfff4fa),A('fleur',4,0xffb0cc)]]],
/* Berlingot */22:[['C','Licorne','La corne est vraie. Le reste aussi.',[W,0xfff0f8,0xffa8d8],M.nacre(W),[D.arc(ARC,1),D.dos('plume',6,0xff9ad5)],[T('fleurs',[0xffb0d8,0xb0d8ff,0xffe08a]),A('etoile',4,0xffe27a)]]],
/* Praline */23:[['C','Nid douillet','Il a tapissé sa coquille de plumes.',[0xf09a7a,0xe8c890,0xb0824a],M.laine(0xe8b87a),[D.dos('plume',4,0xfff0dc,W)],[T('fleur'),A('coeur',4)]]],
/* Chardon */24:[['G','Artichaut','Il faut l\'effeuiller pour trouver le cœur.',[0x6f9a5a,0xf0f4d0,0xa87ac0],M.artichaut(),[D.dos('feuille',7,0x6f9a5a)],[F.sous('assiette'),A('feuille',3,0x8fb86a)]]],
/* Nougat */25:[['G','Nougatine','Amandes, miel, pistaches, patience.',[0xfff0d8,W,0xe0a050],M.nougat(),[D.dos('perle',5,0xd8964a)],[T('cerise'),F.sous('assiette',0xffe8c0,0xe0a050)]]],
/* Grenadine */26:[['C','Éventail','S\'ouvre d\'un coup, et tout devient élégant.',[0xffe4ec,W,0xff5a7d],M.fleuri(0xfff0f4,0xff5a7d),[D.paon(0xff6a8a,0xffe0ea,0xffd23f)],[T('fleur',0xe0263c),A('fleur',3)]]],
/* Zéphyr */27:[['C','Cumulus','On peut s\'y allonger, il ne dira rien.',[0xd8e8ff,W,W],M.bouclettes(0xe8f2ff,0xb8d0f4),[D.nuages(W,1.2),D.arc(ARC,.9)],[A('coeur',4,0xffb0d0)]]],
/* Bigarreau */28:[['R','Belle-de-nuit','Mûrit au clair de lune.',[0x2f3a9a,0xc8d8ff,0x5ff0c0],M.galaxie(0x24246a,0x4a5ae0),[D.lune(0xd8e8ff)],[A('eclat',6,0x9ff0ff)]]],
/* Toc */29:[['C','Paillette','Change de couleur quand on lui dit merci.',[0xd05fd8,0xffe6ff,0xffb0f0],M.paillettes(0xc85fd8),[D.voile(0xff9ae8,W,.8,'pois')],[T('couronne',0xe8ecff,0xff5fd0),A('eclat',6,0xffd0ff)]]],
/* Orage */30:[['C','Éclaircie','Il pleut encore un peu, mais c\'est de joie.',[0xe8f2ff,W,0x7fd0ff],M.bouclettes(0xf4f8ff,0xc8dcf8),[D.soleil(),D.auraD('goutte',4)],[T('fleur',0xffd23f,0xff8a1f),A('coeur',3,0xffb0c8)]]],
/* Angélique */31:[
 ['G','Verger','Cueille-toi une pomme, il aime ça.',[0xa87a4a,0xf4e4b8,0x6fb84a],M.planches(0xa87a4a),[D.arbre(0x5fae4a,0xe0263c)],[A('feuille',3),L((g,a,k)=>{for(const[i,j]of[[-10,6],[4,10]])g.ell(a.mx+i,a.my+j,2.4,2.4,k.vol(0xe0344d));})]],
 ['R','Sous-bois','La nuit, ses champignons éclairent le chemin.',[0x9a80b0,0xf0e8ff,0x7ad0c0],M.roche(0x9a80b0,0x5aa888),[D.dos('champi',3,0x7a6af0,0x9ffff0)],[A('eclat',6,0x9ffff0)]]],
/* Éclipse */32:[['C','Tournesol','Se tourne toujours vers toi.',[0x8a5a2a,0xfff0c0,0xffc22e],M.pois(0x7a4a24,0xb8803a,4),[D.petales(0xffd23f,0xff9a1f,15,16,3.4)],[A('feuille',3)]]],
/* Mire */33:[['R','Fin des programmes','Chut. L\'antenne dort.',[0x9aa0b4,W,0x5a6480],M.neige(),[D.lune(0xd8e0f0)],[T('nuit',0x5a6480,W),A('zed',4)]]],
/* Virgule */34:[['R','Prince charmant','Un baiser ? Il préfère qu\'on lui raconte la fin.',[0x5fae5a,0xf4ffd8,0x7a4fd0],M.paillettes(0x4fae5a),[D.cape(0x5a3ab0),D.auraD('eclat',5)],[T('couronne')]]],
/* Caracole */35:[
 ['C','Pelote','Perd le fil, mais jamais le tien.',[0xf0c0a0,0xfff0e4,0xff8fa0],M.sucre(0xf0c0a0),[],[teindre(L((g,a,k)=>{const x=a.mx-4,y=a.my-2;g.line(x-9,y-14,x+6,y+3,0xd8a45a);g.line(x+9,y-14,x-5,y+3,0xd8a45a);g.ell(x-9,y-14,1.5,1.5,0xe0503a);g.ell(x+9,y-14,1.5,1.5,0xe0503a);g.ell(x,y,9.4,9.4,(u,v,X,Y)=>{const b=(Math.floor((X+Y)/8)&1)?X+Y:X-Y;return((b%3)+3)%3<1?0xd05a70:u+v<-.6?0xffc8d0:0xff8fa0;});for(let i=0;i<12;i++)g.set(x-7-i,a.y1-1+Math.sin(i*.8)*1.2,0xff8fa0);}),0xffc8d0,0xff8fa0,0xd05a70),A('coeur',3)]],
 ['R','Spirale','Regarde sa coquille assez longtemps : elle s\'éloigne.',[0x8f8ae0,0xf0f0ff,0x5ff0e0],M.galaxie(0x4a4ab0,0x8a5ae0),[D.auraD('eclat',6)],[L((g,a)=>{const x=a.mx-5,y=a.my-1;g.ell(x,y,10,10,0x161444);for(let b=0;b<2;b++)for(let i=0;i<44;i++){const t=i/44*5.2,r=.8+t*1.7,q=t+b*Math.PI+a.q*.12;g.ell(x+Math.cos(q)*r,y+Math.sin(q)*r,1+t*.12,1,i%4===0?W:[0xffb0f0,0xc090ff,0x7fb0ff][Math.floor(t/1.8)]);}g.ell(x,y,2,2,0xfff0c0);})]]],
/* Clic */36:[['C','Boîte à musique','Joue la même mélodie depuis 1911, et c\'est très bien.',[0xffb8cc,0xfff4e4,0xffd8a0],M.papierpeint(0xffd8e4,0xff9ab8),[],[T('fleurs',[0xff8fb0,W,0xffd86a]),A('note',5,0xff6a9a),F.collier('perle')]]],
/* Doudou */37:[
 ['G','Chamallow','Grille doucement sur les côtés.',[0xfff0f4,W,0xffc8d8],M.nappe(W,0xffc8d8,.46),[],[T('chantilly'),A('coeur',2,0xffb0c8),F.sous('assiette',0xffe0ea,0xff8fb0)]],
 ['J','Arlequin','Six costumes, un seul poisson.',[0xe0263c,0xfff0dc,0xffd23f],M.arlequin(),[D.rubans(0x2f7ae0,0xffd23f)],[L((g,a,k)=>{const x=a.hx,y=a.hy;for(const[s,c]of[[-1,0xe0263c],[0,0xffd23f],[1,0x2f7ae0]]){g.poly([[x-3+s*2.4,y+1],[x+3+s*2.4,y+1],[x+s*8,y-8+Math.abs(s)*3]],c);g.ell(x+s*8.4,y-9+Math.abs(s)*4,1.6,1.6,0xffe27a);}}),A('confetti',6)]]],
/* Glitch */38:[['C','Cœur de pixel','Trois vies, et il t\'en garde une.',[0xff5fb0,0xffe0f4,0x8ff0ff],M.circuit(0xff5fb0,0xffb0dc),[],[L((g,a,k)=>{const B=['0110110','1111111','1111111','0111110','0011100','0001000'];for(let n=0;n<3;n++)B.forEach((l,j)=>[...l].forEach((v,i)=>{if(v==='1')g.set(a.mx-13+n*9+i,a.y0-12+j,n===2&&a.q>1?0x7a3a6a:i===1&&j===1?W:0xff3f6a);}));}),T('noeud',0x8ff0ff)]]],
/* Octet */39:[['C','Compagnon','Son programme tient en un mot : câlin.',[0xffb8d0,0x4a1a3a,0xff8fc0],M.coeurs(0xffb8d0,0xffe4ee),[D.auraD('coeur',5)],[T('fleur',0xffe27a,0xff8a5c),F.noeudcou(0xff5a8a)]]],
/* Épice */40:[['R','Étoile du berger','La première allumée, la dernière couchée.',[0xffd86a,W,0xfff0b0],M.paillettes(0xffc83a),[D.soleil(0xfff0b0,0xffe27a,16)],[T('aureole'),A('eclat',7,0xfff0b0)]]],
/* Flocon */41:[['C','Paquet surprise','Secoue-le. Doucement ! Il est vivant.',[0xff8fa8,W,0xffd23f],0,[],[L((g,a)=>{const x=Math.round(a.mx);for(let y=a.y0;y<a.my+7;y++){g.set(x,y,0xff4d73);g.set(x+1,y,0xff7a98);}for(const s of[-1,1])g.poly([[x,a.y0+1],[x+s*9,a.y0-7],[x+s*10,a.y0+2]],(X,Y)=>(Y&1)?0xff4d73:0xff8fa8);g.ell(x+.5,a.y0,2,2,0xffd0dc);}),A('coeur',4),A('eclat',3,W)]]],
/* Hublot */42:[['G','Conserve','À l\'huile d\'olive, date limite : jamais.',[0x9ab0c8,W,0x7ab0a0],0,[],[F.dans('boite'),A('goutte',3,0xe0c84a)]]],
/* Arête */43:[['R','Revenant','Il repasse surtout pour les restes.',[0xd8fff0,0x1a3a3a,0x5fffc0],M.spectre(0xd8fff0,0x6fd8b0),[D.flammes(1.1,[0x1f8a6a,0x5fffb0,0xe8fff4])],[F.objet('lanterne',0x7fffc0),A('flamme',4,0x5fffb0)]]],
/* Yuzu */44:[['G','Marmelade','Zestes, sucre, et trois heures à feu doux.',[0xffd23f,0xfffbe0,0x8fc04a],M.tranche(0xffc82e,0xfff8d0),[],[T('feuilles',0x5fae4a,4),A('goutte',4,0xffb02e)]]],
/* Lampion */45:[['C','Origami','Mille plis, et pas un seul de travers.',[0xffc8dc,0xfff4f8,0xff7aa8],M.cristal(0xffb8d4),[D.papillon(0xffd8e8,0xff7aa8,W,.85)],[A('fleur',4)]]],
/* Orbite */46:[['C','Serre','Une fleur dans le casque, au cas où.',[0xd8f0d0,W,0x7fc86a],M.roche(0xe8f0e0,0x8fd06a),[D.dos('fleur',5)],[T('pousse'),A('feuille',4)]]],
/* Soucoupe */47:[['G','Dessert volant','Livraison en moins d\'une galaxie.',[0xffc8dc,0xfff0c0,0xff9ac0],M.donut(0xff9ac0,0xffe0b0),[],[T('cerise'),A('confetti',6)]]],
/* Amphore */48:[['R','Pythie','Répond toujours. Jamais à la question.',[0x8a5ac8,0x3a2a6a,0xc8a0ff],M.runes(0x7a4fb8,0xffe27a),[D.lune(0xe8d8ff)],[A('flamme',5,0xb08aff),L((g,a)=>{for(let k=0;k<3;k++)for(let i=0;i<9;i++)g.ell(a.mx-9+k*4+Math.sin(i*.6+k+a.q)*2,a.y0-1-i*1.5,1.6-i*.1,1.2,i%2?0xc8a8ff:0x9a7ae0);})]]],
/* Hoplite */49:[['C','Colombe','A rendu son bouclier contre une branche d\'olivier.',[0xf4f6ff,W,0xc8d8ff],M.plumes(),[D.plumes(W,1.15)],[T('laurier',0x8fb85a),L((g,a,k)=>{g.line(a.nx,a.ny,a.nx+8,a.ny-4,0x8a6a44);for(const[i,b]of[[3,-1.2],[5,.5],[7,-1]])k.P.feuille(g,a.nx+i,a.ny-i*.5,b,5,0x7fae4a);}),A('coeur',3,0xffb0c8)]]],
/* Paladin */50:[['C','Damoiseau','Il a mis trois jours à écrire « bonjour ».',[0xffb0c0,0xff5a7d,0xffe0a0],M.coeurs(0xf0a0b8,0xffe4ec),[D.cape(0xff5a8a,0xffe0ea)],[T('plume',0xff5a8a,W),F.objet('rose')]]],
/* Coffret */51:[['C','Boîte à souvenirs','Lettres, rubans, un caillou, une plume.',[0xf0a8b8,0xffd86a,0xff6a8a],M.papierpeint(0xffd8e0,0xff9ab0),[D.dos('coeur',4)],[T('noeud',0xff5a8a),F.objet('parchemin')]]],
/* Plot */52:[['R','Vitrail','Le matin, il dessine sur le mur d\'en face.',[0x2f6fe0,0xffc93a,0xe0344d],M.vitrail(),[D.soleil(0xfff0b0,0xffe08a,12)],[T('aureole'),A('eclat',4)]]],
/* Pelle */53:[['G','Marchand de glaces','On l\'entend arriver deux rues avant.',[0xffb8d0,0xfff4e4,0x8fe0c8],M.rayures(0xffa8c8,W,6),[],[T('glace',0x8fe0c8,0xffe0b0),A('note',3,0xff6a9a)]]]};
const liste=[];for(const i in LISTE)for(const[v,n,t,c,m,d,f]of LISTE[i]){const[w,h,bas,lw,lh,sz]=CADRES[i+v];liste.push({id:200+100*VOIES.indexOf(v)+ +i,i:+i,v,n,t,c,m,d,f,w,h,bas,haut:lh-bas,lw,sz});}
const par=new Map(liste.map(f=>[f.id,f])),memo=new Map();
// un contour qui respecte les trous : grillage, verre et faisceaux restent transparents
const contour=(p,c)=>{const b=p.a.slice(),{w,h}=p;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(b[i]>=0)continue;const n=(x>0&&b[i-1]>=0)+(x<w-1&&b[i+1]>=0)+(y>0&&b[i-w]>=0)+(y<h-1&&b[i+w]>=0);if(n>0&&n<3)p.a[i]=c;}};
// repères du corps : bords, dos, ventre, tête, queue, museau
function reperes(i){if(memo.has(i))return memo.get(i);const S=SPECIES[i],w=S.w||LW,h=S.h||LH,p=new Px(w,h),[a,b,f]=S.c;DRAW[i](p,{s:0,q:0,st:0,k:1,ad:true,r:ramp(a),b,f:ramp(f)});
  let x0=1e9,x1=-1,y0=1e9,y1=-1;const H=[],B=[];for(let x=0;x<w;x++){H[x]=-1;for(let y=0;y<h;y++)if(p.a[y*w+x]>=0){if(H[x]<0)H[x]=y;B[x]=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}
  const W=x1-x0+1,Q=y1-y0+1,mx=(x0+x1)/2,my=(y0+y1)/2,yeux=p.eyes||[[mx,my]],xs=yeux.map(e=>e[0]+1),m=xs.reduce((a,b)=>a+b,0)/xs.length,face=yeux.length>1&&Math.abs(m-mx)<W*.16;
  const pres=(T,x)=>{x=Math.max(x0,Math.min(x1,Math.round(x)));for(let d=0;d<w;d++){if(T[x-d]>=0)return T[x-d];if(T[x+d]>=0)return T[x+d];}return my;},moy=(a,b)=>{let s=0,n=0;for(let x=a;x<=b;x++)for(let y=0;y<h;y++)if(p.a[y*w+x]>=0){s+=y;n++;}return n?s/n:my;};
  const u=Math.max(.85,Math.min(1.7,Math.sqrt(W*Q)/25)),e=yeux[yeux.length-1],ex=face?m:yeux.length>1?m:e[0]+1,ey=e[1]+1;let fx=x1;while(fx>ex&&p.a[(ey)*w+fx]<0)fx--;
  const R={x0,x1,y0,y1,w:W,h:Q,mx,my,ex:Math.round(ex),ey,face,u,haut:x=>pres(H,x),bas:x=>pres(B,x),cou:Math.round(face?mx:ex-5*u),ax:Math.round(x0+W*.5),fx,tx:x0,ty:moy(x0,x0+3),nx:x1,ny:moy(x1-2,x1),d0:Math.round(face?mx-W*.32:x0+W*.24),d1:Math.round(face?mx+W*.32:Math.max(x0+W*.45,ex-4)),ox:Math.round(face?x1-1:x1),oy:Math.round(face?my+2:Math.min(y1,my+Q*.3+1)),yeux};
  R.ay=R.haut(R.ax)+Q*.24;memo.set(i,R);return R;}
// une case de la planche ; k case 0..11 (temps de nage, puis yeux fermés, bouche ouverte), teinte, chapeau et gènes du poisson. look dit où peindre les pupilles
function peindre(id,teinte,chapeau,gx,k,hd){const E=par.get(id),i=E.i,S=SPECIES[i],q=k%4,st=k/4|0,G=genes(gx),R=reperes(i),u=Math.max(1,R.u*.95),ox=Math.round(PADG*u),oy=Math.round(PADH*u),w=Math.ceil((S.w||LW)+(PADG+PADD)*u),h=Math.ceil((S.h||LH)+(PADH+PADB)*u),z=hd?4:1,s=[0,1,0,-1][q];let look=[];
  const jouer=()=>{const dore=G.m==='dore',c=teinte??E.c[0],b=dore?0xfff4c4:E.c[1],r=ramp(dore?0xffbf1f:G.m==='nacre'?mix(c,W,.62):c),te=G.te,R2={...R,s,q},poser=()=>{const p=hd?new Hd(w,h):new Px(w,h);p.ox=ox;p.oy=oy;return p;},ch=chapeau?coiffe(chapeau):null,devant=ch?E.f.filter(g=>ch.eyes?!g.yeux:!g.tete):E.f;
    const C=poser();DRAW[i](C,{s,q,st,k:1,ad:true,r,b,f:ramp(te?TENUES[te][0]:dore?0xffe27a:G.t2??E.c[2])});if(te)motif(C,r,b,te,0,i);else if(G.m&&!dore)motif(C,r,b,G.m,G.m2,i);else if(E.m&&!dore&&teinte===undefined)motif(C,r,b,E.m,0,i);
    // le sommet du crâne suit la nage
    const yx=C.eyes||R.yeux,e=yx[yx.length-1];R2.yeux=yx;R2.hx=R.face||yx.length>1?Math.round((yx[0][0]+e[0])/2)+1:e[0]+1;let y=e[1];while(C.get(R2.hx,y)<0&&y<e[1]+8)y++;while(y>-C.oy&&C.get(R2.hx,y-1)>=0)y--;R2.hy=y-1;
    // derrière, corps, devant, puis ce qui touche aux yeux, puis les étincelles, sans contour
    const De=poser(),Fr=poser(),Ye=poser(),Ec=poser(),E0=poser(),trace=(g,l)=>{if(!te||!g.teint){g(l,R2);return;}
      const t=poser(),X=new Map(g.teint);g(t,R2);for(let j=0;j<t.h;j++)for(let n=0;n<t.w;n++){const o=j*t.w+n,v=t.a[o];if(v<0)continue;let c=v;if(X.has(v)){const x=hd?(n+.5)/4-.5:n,y=hd?(j+.5)/4-.5:j,d=TENUES[te][1](x,y,v,j/t.h);c=ombre(d>=0?d:TENUES[te][0],X.get(v));}l.a[o]=c;if(hd){l.m[o]=t.m[o];l.z[o]=t.z[o];}}};
    for(const g of E.d)trace(g,g.leger?E0:De);for(const g of devant)trace(g,g.leger?Ec:g.yeux?Ye:Fr);
    // rien ne doit jamais cacher un regard
    const libre=()=>{for(const[a,b]of yx)for(let j=(b-1+oy)*z;j<(b+5+oy)*z;j++)for(let n=(a-1+ox)*z;n<(a+4+ox)*z;n++)if(n>=0&&j>=0&&n<Fr.w&&j<Fr.h){Fr.a[j*Fr.w+n]=-1;if(hd){Fr.m[j*Fr.w+n]=0;Fr.z[j*Fr.w+n]=0;}}};libre();
    if(!devant.some(g=>g.yeux)&&chapeau!=='lunettes')look=C.look||[];const o=mix(r.x,INK,.45),K=ch&&ch.pose(C);
    if(hd)return[finish(E0,INK,'',true),finish(De,o,'',true),finish(C,r.x,SKIN[i]),finish(Fr,INK,'',true),finish(Ye,INK,'',true),K&&finish(K,0x241426,'',true),finish(Ec,INK,'',true)];
    De.outline(o);C.outline(r.x);contour(Fr,INK);libre();return[E0.a,De.a,C.a,Fr.a,Ye.a,K&&K.a,Ec.a];};
  // on ne garde que le cadre centré sur le corps : le jeu le traite comme n'importe quel poisson
  const couches=hd?detail(E.c[2],jouer):jouer(),l=E.w*z,m=E.h*z,a=new Uint8ClampedArray(l*m*4),x0=(ox+(S.w||LW)/2-E.w/2)*z,y0=(oy+(S.h||LH)/2-E.h/2)*z,L2=w*z,H2=h*z;
  for(const c of couches)if(c)for(let y=Math.max(0,-y0);y<m&&y+y0<H2;y++)for(let x=Math.max(0,-x0);x<l&&x+x0<L2;x++){const o=(y+y0)*L2+x+x0,p=(y*l+x)*4;if(hd){if(c[o*4+3]){a[p]=c[o*4];a[p+1]=c[o*4+1];a[p+2]=c[o*4+2];a[p+3]=255;}}else{const v=c[o];if(v>=0){a[p]=v>>16&255;a[p+1]=v>>8&255;a[p+2]=v&255;a[p+3]=255;}}}
  return{a,w:l,h:m,look:look.map(([x,y,r])=>[x-x0/z,y-y0/z,r])};}
return{liste,par,peindre};}
