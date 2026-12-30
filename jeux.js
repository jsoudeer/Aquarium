// Tous les mini-jeux. Une partie ne dépasse jamais MAXT secondes : les bonus de temps fondent à mesure qu'elle avance.
// Seule exception, le mode sans fin : chaque point redonne un peu de temps, de moins en moins, et tout accélère par paliers.
// Chaque jeu : start, step, et au besoin view (tient le bac), tap, up (doigt levé), hud, end, result.
import * as THREE from 'three';
import {limb,put,join,surf} from './decor.js';
import {D,LEVEL,YB,extX} from './tele.js';
import {LIST2,makeJeux2} from './jeux2.js';
const V=THREE.Vector3,TAU=Math.PI*2;
export const MAXT=60;
// Ce que la chaîne change dans les jeux d'adresse : v vitesse, f frottement, g gravité, reb rebond, c courant lent, vent rafales, h houle, or butin doré, s taille
export const AMB={
  nature:{m:'eau calme, sans surprise'},
  jouet:{m:'ça rebondit',reb:1},
  neon:{m:'tout va plus vite',v:1.22},
  noel:{m:'ça glisse',f:.35},
  abysses:{m:'un courant pousse d\'un côté, puis de l\'autre',c:1},
  sakura:{m:'le vent souffle par rafales',vent:1},
  espace:{m:'la gravité est faible',g:.55},
  atlantide:{m:'la houle fait tout danser',h:1},
  hd2d:{m:'le butin doré compte double',or:.2},
  briques:{m:'tout est plus gros',s:1.3},
};
// Trois niveaux de difficulté (g.d vaut 0, 1 ou 2). Chaque niveau garde son record et rapporte plus de pièces.
export const DUR=['Tranquille','Corsé','Expert','Sans fin'],PRIME=[1,1.5,2,1.25];
// sans fin : réserve de temps au départ et au plus, durée d'un palier, et ce qu'une partie peut rapporter au maximum
export const RESERVE=40,PALIER=24,PLAFOND=150;
// dur : ce qui change en Corsé puis en Expert, ok : le score qui ouvre « Plus difficile », tp : secondes en plus au départ
// cam : fixe (de face, au plus près), libre (on tourne autour), jeu (le jeu tient le bac). cad : rapprochement. a : effets de chaîne qui comptent
// inf : le mode sans fin convient à ce jeu ; r secondes rendues par point (m : part reprise par point perdu), ou libre (pas de chrono, le jeu a sa propre fin) et pas : points par palier, dm difficulté à ne pas dépasser
// or : le score du trophée d'or, en mode sans fin. Bronze et argent : le score qui ouvre le niveau suivant, en Tranquille puis en Corsé. tr : trois paliers écrits à la main
// r : les règles en images, montrées avant la première partie puis à la demande
export const LIST=[
  {k:'tri',r:[['bocal',0,'Touche un bocal, puis celui où verser'],['duo',0,'Une seule espèce par bocal'],['star',0,'Tout rangé : une nouvelle étagère, et du temps']],n:'Chacun son bocal',u:['bocal','bocaux'],d:'Touche un bocal, puis un autre : une seule espèce par bocal.',i:['bocal',0],t:40,x:3,cam:'fixe',cad:1,a:'',go:'Touche un bocal, puis celui où verser',
    ok:[6,5],tp:[0,12,18],inf:{r:7},or:22,dur:['plus d\'espèces, et parfois un seul bocal vide','les poissons du dessous se cachent']},
  {k:'fusion',r:[['doigt',0,'Glisse pour viser, lève le doigt pour lâcher'],['duo',0,'Deux pareilles fusionnent en une plus grosse'],['junk',0,'Trop de bulles sous la ligne : c\'est fini']],n:'Bulles jumelles',d:'Lâche des bulles : deux pareilles fusionnent en une plus grosse. Jusqu\'à la baleine !',i:['duo',0],t:MAXT,x:.3,ctl:'steer',cam:'fixe',cad:1,a:'v f g reb c vent h or s',go:'Glisse pour viser, lève le doigt pour lâcher',
    ok:[120,110],inf:{libre:1,pas:110},or:380,dur:['bulles plus grosses et limite plus haute','très grosses bulles, et le bac est déjà entamé']},
  {k:'bulles',r:[['coin',0,'Bulle dorée : 1 point, même cachée derrière'],['junk',0,'Bulle rouge : 2 points de moins'],['star',0,'Huit de suite : tout compte double']],n:'Bulles d\'or',d:'Éclate les bulles dorées, même cachées derrière. Huit de suite : elles comptent double.',i:['coin',0],t:40,x:1,cam:'libre',cad:.45,a:'v g reb c vent h or s',go:'Glisse pour tourner, touche les bulles dorées',
    ok:[20,18],inf:{r:1.5},or:110,dur:['plus de bulles rouges, et elles filent','une bulle sur deux est rouge, et tout va vite']},
  {k:'cache',r:[['shrimp',0,'Zouzou se cache derrière un décor'],['doigt',0,'Glisse pour tourner autour du bac'],['heart',0,'Touche-la dès que tu la vois : du temps en plus']],n:'Cache-cache',d:'Zouzou la crevette se planque derrière les décors. Tourne autour pour la trouver.',i:['shrimp',0],t:30,x:4,cam:'libre',cad:.45,a:'v s',go:'Où est Zouzou ? Glisse pour tourner',
    ok:[5,4],inf:{r:8},or:14,dur:['Zouzou change de cachette si tu traînes','elle est plus petite et ne tient pas en place']},
  {k:'festin',r:[['doigt',0,'Pose le doigt n\'importe où et pousse'],['snack',0,'Friandise : 1 point, et il grossit'],['junk',0,'Déchet : 2 points de moins']],n:'Festin',d:'Avale les friandises pour grossir, évite les déchets qui font maigrir.',i:['snack',0],t:40,x:1.3,ctl:'manche',cam:'fixe',cad:1,a:'v g reb c vent h or s',go:'Pose le doigt n\'importe où et pousse, comme une manette',
    ok:[12,10],inf:{r:1.7},or:60,dur:['plus de déchets, et ils tombent plus vite','autant de déchets que de friandises']},
  {k:'maree',r:[['pearl',0,'Penche le bac pour faire rouler la perle'],['coquillage',0,'Dans le coquillage : 1 point et du temps'],['oursin',0,'Oursin : 3 secondes de moins']],n:'Marée',d:'Penche le bac au doigt pour rouler la perle jusqu\'au coquillage.',i:['pearl',0],t:30,x:5,ctl:'tilt',cam:'jeu',cad:.75,a:'v f g reb c vent h or s',go:'Glisse et maintiens pour pencher',
    ok:[4,3],inf:{r:8},or:13,dur:['des oursins dès le départ','des oursins, et le coquillage se promène']},
  {k:'course',r:[['flag',0,'Trois tours contre deux rivaux'],['anneau',0,'Un anneau : tu accélères'],['oursin',0,'Un oursin : tu ralentis']],n:'Course',d:'Trois tours de bac contre deux rivaux. Monte et descends pour passer dans les anneaux.',i:['flag',0],t:MAXT,x:2,ctl:'steer',cam:'jeu',cad:.45,a:'v f g reb c vent h or s',go:'Glisse de haut en bas pour viser les anneaux',
    ok:[12,12],tr:[[0,12],[1,12],[2,12]],dur:['rivaux plus rapides, anneaux plus petits','rivaux redoutables, anneaux minuscules']},
  {k:'nuit',r:[['gem',0,'Un trésor : 1 point'],['ombre',2,'Une ombre te touche : 2 points et 3 secondes de moins'],['lampe',0,'Éclaire-la sans la toucher : elle s\'efface, 1 point']],n:'Nuit noire',d:'Promène la lanterne de Cosmo, trouve les trésors et chasse les ombres.',i:['gem',0],t:30,x:3,ctl:'manche',cam:'fixe',cad:1,a:'c vent h or s',go:'Pose le doigt n\'importe où et pousse, comme une manette',
    ok:[8,7],inf:{r:4.2,m:0},or:30,dur:['petite lanterne, deux ombres, et les trésors s\'éteignent','trois ombres rapides et une toute petite lanterne']},
  {k:'photo',r:[['cam',0,'Lis la commande, cadre et déclenche'],['viseur',0,'Après cinq secondes, les poissons demandés sont entourés'],['junk',0,'Photo ratée : 3 secondes de moins']],n:'Reporter',u:['photo','photos'],d:'Un journal te commande des photos. Tourne autour, vise, déclenche.',i:['cam',0],t:45,x:6,cam:'libre',cad:0,a:'',go:'Lis la commande et cadre',tr:[[0,3],[0,5],[0,7]]},
  {k:'echo',r:[['note',0,'Écoute la chanson des poissons'],['doigt',0,'Touche-les dans le même ordre'],['star',0,'Une note de plus à chaque tour']],n:'Écho',d:'Les poissons chantent chacun leur note. Touche-les dans le même ordre.',i:['note',0],t:MAXT,x:4,cam:'fixe',cad:1,a:'v',go:'Écoute bien',
    ok:[5,4],inf:{libre:1,dm:1,pas:3},or:9,dur:['ils chantent bien plus vite','rejoue le chant à l\'envers']},
  ...LIST2,
];
// les niveaux qu'un jeu propose, et ses trois trophées [niveau demandé, score]
export const niveaux=m=>[0,...(m.dur?[1,2]:[]),...(m.inf?[3]:[])];
export const paliers=m=>m.tr||[[0,m.ok[0]],[1,m.ok[1]],[3,m.or]];
export function makeGames(G){
  const {tank,U,live,spr,icon,pop,snd,buzz,say,rand,pick,clamp,lerp,SP,wet,pose}=G,$=id=>document.getElementById(id);
  // bonus de temps : entier au départ, nul à la fin, et jamais de quoi dépasser la minute
  const plus=(g,base)=>{if(g.inf)return'';const n=Math.min(base*Math.max(0,1-g.e/(MAXT-5)),MAXT-g.e-g.t);if(n<.5)return'';g.t+=n;return` +${Math.round(n)} s`;};
  // vitesse que la chaîne donne à ce qui flotte : de côté, puis de haut en bas
  const cote=(g,ph=0)=>{const t=g.e,A=g.A;return A.c*.42*Math.sin(t*.55)+A.vent*1.5*Math.max(0,Math.sin(t*1.05))**5*(Math.floor(t*1.05/TAU)%2?-1:1)+A.h*.12*Math.sin(t*1.6+ph);},houle=(g,ph=0)=>g.A.h*.34*Math.sin(g.e*2.1+ph);
  const base={v:1,f:1,g:1,reb:0,c:0,vent:0,h:0,or:0,s:1},ici=l=>{const o={...base},A=AMB[G.id()]||{};for(const k of l.a.split(' '))if(k in A)o[k]=A[k];return o;};
  // dans les grands bacs, vus de plus loin, les objets grossissent un peu
  const loupe=()=>1+.2*(D.n-1);
  const seul=g=>{for(const l of live.values())l.off=true;g.loose=G.decor().loose;g.loose.forEach(o=>o.visible=false);g.meshes=[];};
  const add=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;tank.add(o);return o;};
  const gloss=(c,o={})=>wet(new THREE.MeshPhysicalMaterial({color:c,roughness:.25,clearcoat:1,side:THREE.DoubleSide,...o}));
  const lum=(c,k)=>{const m=wet(new THREE.MeshBasicMaterial({color:c}));m.color.multiplyScalar(k);return m;};
  const swimmers=()=>[...live.values()].filter(l=>SP[l.f.sp].m!=='crab');
  const team=(n,guests)=>{const l=swimmers().slice(0,n);for(const sp of guests){if(l.length>=n)break;if(!l.some(o=>o.f.sp===sp))l.push(G.guest(sp));}return l;};
  const camDir=()=>U.uCamT.value.clone().setY(0).normalize(),right=n=>new V(n.z,0,-n.x);
  const shared={};const once=(k,f)=>shared[k]??=f();
  const urchinG=()=>once('ug',()=>{const l=[new THREE.SphereGeometry(.07,16,12)],d=new V(),q=new THREE.Quaternion(),e=new THREE.Euler();for(let i=0;i<34;i++){const y=1-(i+.5)/17,a=i*2.4,r=Math.sqrt(1-y*y);d.set(Math.cos(a)*r,y,Math.sin(a)*r);q.setFromUnitVectors(new V(0,1,0),d);e.setFromQuaternion(q);l.push(put(new THREE.ConeGeometry(.013,.09,6),d.x*.1,d.y*.1,d.z*.1,e.x,e.y,e.z));}return join(l);}),urchinM=()=>once('um',()=>gloss(0x9a3bd6,{emissive:0x7a1fb8,emissiveIntensity:.75}));
  const clear=g=>{for(const o of g.meshes||[])tank.remove(o);g.loose?.forEach(o=>o.visible=true);};

  /* ---------- bulles d'or ---------- */
  const bulles={
    start(g){g.next=0;g.serie=0;this.mat=(k)=>once('bu'+k,()=>new THREE.MeshPhysicalMaterial({color:[0x8a1c38,0xffb400,0xffe46a][k],emissive:[0x5a0d22,0xff8a00,0xffc21a][k],emissiveIntensity:[.6,.5,1][k],roughness:.08,clearcoat:1,transparent:true,opacity:[.8,.72,.85][k],depthWrite:false}));},
    step(g,dt){const A=g.A,rush=!g.inf&&g.t<10,vif=[1,1.2,1.4][g.d];if(g.next<=0&&g.items.length<20){g.next=(rush?.3:.48)/A.v/vif;const good=Math.random()<[.72,.6,.5][g.d],dore=good&&Math.random()<A.or,k=A.s*loupe()*(dore?1.15:1),o=new THREE.Group(),b=new THREE.Mesh(once('bug',()=>new THREE.SphereGeometry(.15,22,16)),this.mat(good?dore?2:1:0));b.renderOrder=5;o.add(b);const s=spr(icon(good?dore?'star':'coin':'junk',0),.2,false);tank.remove(s);o.add(s);o.scale.setScalar(k);o.position.set(D.x(rand(-1.3,1.3)),YB+.25,D.z(rand(-.8,.85)));tank.add(o);g.items.push({o,good,dore,k,v:rand(.28,.5)*D.ky*A.v*A.g*vif,vy:.2,ph:rand(0,6)});}
      if(rush&&!g.rush){g.rush=1;say('Dernières secondes, ça mousse !',1.6);}
      for(const o of[...g.items]){const p=o.o.position;o.vy=lerp(o.vy,o.v,1-Math.exp(-dt*1.6));p.y+=(o.vy+houle(g,o.ph))*dt;p.x+=(Math.sin(U.uT.value*2+o.ph)*.1+cote(g,o.ph))*dt;const X=extX(clamp(p.z,D.z(-.9),D.z(.88)),0)-.2;p.x=clamp(p.x,-X,X);
        if(p.y>LEVEL-.08){if(A.reb&&(o.n=(o.n||0)+1)<3){p.y=LEVEL-.09;o.vy=-1.5*D.ky;}else{tank.remove(o.o);g.items.splice(g.items.indexOf(o),1);}}}},
    tap(g,x,y,u){const o=G.nearest(g.items,x,y,Math.max(32,u*.22*g.A.s),o=>o.o.position);if(!o)return;tank.remove(o.o);g.items.splice(g.items.indexOf(o),1);
      if(o.good){g.serie++;const n=(g.serie>8?2:1)*(o.dore?2:1);g.score+=n;pop(o.dore?'star':'coin',o.o.position,1+n,.13);snd.coin();buzz(8);if(g.serie===8)say('Huit de suite : tout compte double !',1.8);}else{if(g.serie>8)say('Série perdue',1.2);g.serie=0;g.score=Math.max(0,g.score-2-g.d);snd.bad();buzz(40);}},
    montre(g){return g.items.filter(o=>o.o.position.y>YB+.7).map(o=>o.good?['or',o.o.position,'Celle-là : +1']:['rouge',o.o.position,'Rouge : évite-la']);},
    hud(g){return[g.score+' pt'+(g.score>1?'s':'')+(g.serie>=8?' ×2':'')];},
  };

  /* ---------- cache-cache ---------- */
  const cache={
    start(g){this.hide(g);},
    // une cachette est bonne si on ne la voit pas d'ici, mais qu'on la voit en tournant
    hide(g){const c=U.uCamT.value,far=c.length(),objs=G.hard(),all=G.decor().solids,cands=all.filter(s=>s.r>.13&&s!==g.last);let best=null,top=0;
      for(let i=0;i<16&&cands.length;i++){const s=pick(cands),a=Math.atan2(c.z,c.x)+Math.PI+rand(-.7,.7)*(1+i*.12),r=s.r+[.13,.2,.3][i%3],z=clamp(s.z+Math.sin(a)*r,D.z(-.8),D.z(.85)),x=clamp(s.x+Math.cos(a)*r,.12-extX(z,-.7),extX(z,-.7)-.12),p=new V(x,G.decor().floor(x,z)+.1,z);
        let n=0;for(let k=0;k<8;k++)if(G.seen(p,new V(Math.sin(k*.785)*far*.94,far*.32,Math.cos(k*.785)*far*.94),objs))n++;
        const v=n<2?n*.1:(G.seen(p,c,objs)?1:10)+Math.min(n,3);if(v>top){top=v;best={s,p};}if(v>11||i>6&&top>9)break;}
      // décor trop serré : un coin dégagé, à l'opposé du regard
      if(top<1){let m=top>0?1:0;const l=[];for(let i=0;i<40;i++){const x=D.x(rand(-1.25,1.25)),z=D.z(rand(-.7,.9));l.push({e:Math.min(...all.map(s=>Math.hypot(s.x-x,s.z-z)-s.r)),p:new V(x,G.decor().floor(x,z)+.1,z)});}l.sort((a,b)=>b.e-a.e);for(const q of l.slice(0,22)){let n=0;for(let k=0;k<8;k++)if(G.seen(q.p,new V(Math.sin(k*.785)*far*.94,far*.32,Math.cos(k*.785)*far*.94),objs))n++;if(n>m||!best){m=n;best={s:null,p:q.p};}if(m>2)break;}}
      g.items.forEach(o=>tank.remove(o.o));g.last=best.s;const o=spr(icon('shrimp',0),.25*g.A.s*loupe()*(g.d>1?.82:1),false);o.renderOrder=0;o.material.alphaTest=.5;o.material.transparent=false;o.material.depthWrite=true;o.center.set(.5,.12);o.position.copy(best.p).y-=.09;g.items=[{o,t:0}];},
    step(g,dt){const o=g.items[0],k=.25*g.A.s*loupe()*(g.d>1?.82:1);o.t+=dt;o.o.material.map=G.ptex(icon('shrimp',Math.floor(o.t*4)%2));o.o.scale.set(k,k*(1+.08*Math.sin(o.t*9)),1);
      // sur Néon ou en plus difficile, elle ne tient pas en place
      if(o.t>[g.A.v>1?7:1e9,g.A.v>1?6.5:8,g.A.v>1?4.8:6][g.d]){pop('bulle',o.o.position,3,.12);this.hide(g);say('Trop lent, elle a filé !',1.4);snd.blip();}},
    tap(g,x,y,u){const o=g.items[0];if(!o)return;const c=o.o.position.clone().setY(o.o.position.y+.1),q=G.toPx(c);if(Math.hypot(q.x-x,q.y-y)>Math.max(32,u*.24*g.A.s))return;const objs=G.hard(),e=U.uCamT.value,a=Math.atan2(e.x-c.x,e.z-c.z);if(![[0,0],[.08,.03],[-.08,.03],[0,.09]].some(([i,j])=>G.seen(new V(c.x+i*Math.cos(a),c.y+j,c.z-i*Math.sin(a)),e,objs)))return;
      g.score++;pop('heart',c,4);snd.love();buzz(12);this.hide(g);say('Trouvée !'+plus(g,6),1.5);},
  };

  /* ---------- festin : plus il mange, plus il grossit ---------- */
  const festin={
    start(g){g.next=0;g.hero=[...live.values()].find(l=>!SP[l.f.sp].m&&(SP[l.f.sp].big||1)<1.12)||G.guest(0);for(const l of live.values())if(l!==g.hero)l.off=true;g.goal=new V(0,D.y(.1),.28);},
    step(g,dt){const A=g.A,h=g.hero,off=.28,rush=!g.inf&&g.t<10,vif=[1,1.18,1.36][g.d],W=1.08*D.kx;G.steer(g,off);const lp=loupe(),gros=h.gros=lp*(1+Math.min(.6,g.score*.016));
      if(g.next<=0){g.next=(rush?.3:.5)/A.v/vif;const good=Math.random()<[.68,.58,.5][g.d],dore=good&&Math.random()<A.or,k=.24*A.s*lp*(dore?1.2:1),o=spr(dore?icon('gateau'):icon(good?'snack':'junk',Math.floor(rand(0,good?3:2))),k);o.position.set(rand(-W,W),LEVEL-.1,off);g.items.push({o,good,dore,k,vy:-.1,v:rand(.32,.58)*D.ky*A.v*A.g*vif,ph:rand(0,6)});}
      if(rush&&!g.rush){g.rush=1;say('Dernières secondes, avalanche !',1.6);}
      for(const o of[...g.items]){const p=o.o.position;o.vy=lerp(o.vy,-o.v,1-Math.exp(-dt*2));p.y+=(o.vy+houle(g,o.ph))*dt;p.x=clamp(p.x+cote(g,o.ph)*dt,-W,W);
        if(Math.hypot(p.x-h.pos.x,p.y-h.pos.y)<.25*gros*(o.good?1.1:[.55,.62,.68][g.d])+(A.s*lp-1)*.12){tank.remove(o.o);g.items.splice(g.items.indexOf(o),1);if(o.good){g.score+=o.dore?2:1;h.open=.35;snd.eat();if(o.dore)pop('star',p,2,.12);if(g.score%10===0){pop('heart',h.pos,3);say(pick(['Miam, il grossit !','Encore !','Quel appétit !']),1.2);}}else{g.score=Math.max(0,g.score-2);h.mat.uniforms.flash.value=1;snd.bad();buzz(40);}}
        else if(p.y<YB+.2){if(A.reb&&!o.b){o.b=1;o.vy=1.7*D.ky;p.y=YB+.21;}else{tank.remove(o.o);g.items.splice(g.items.indexOf(o),1);}}}},
    montre(g){return g.items.filter(o=>o.o.position.y<LEVEL-.35).map(o=>o.good?['bon',o.o.position,'Miam : attrape']:['dechet',o.o.position,'Beurk : évite']);},
    end(){for(const l of live.values())l.gros=0;},
  };

  /* ---------- bulles jumelles : deux pareilles n'en font plus qu'une ---------- */
  const FAMILLE=[['icon',0xffc24a],[7,0xff6a52],[12,0xc07af0],[2,0x8fdc55],[9,0xff9cc0],[19,0xb8c6dc],[20,0x5a9ae8]],RAYON=[.056,.073,.092,.114,.138,.165,.195];
  const fusion={
    X(g,y){return Math.min(extX(g.z,clamp(y,YB+.4,LEVEL-.02))-.05,D.fen.x-.03);},
    tete(n){return once('te'+n,()=>n?G.face(FAMILLE[n][0],true):icon('shrimp',0));},
    bulle(g,n,x,y,dore=false){const o=new THREE.Group(),b=new THREE.Mesh(once('fug',()=>new THREE.SphereGeometry(1,28,20)),once('fum'+n+(dore?'d':''),()=>new THREE.MeshPhysicalMaterial({color:FAMILLE[n][1],emissive:dore?0xffc21a:FAMILLE[n][1],emissiveIntensity:dore?.75:.22,roughness:.06,clearcoat:1,transparent:true,opacity:dore?.6:.42,depthWrite:false}))),c=this.tete(n),q=Math.max(c.width,c.height),s=spr(c,1,false);tank.remove(s);s.scale.set(c.width/q*1.7,c.height/q*1.7,1);s.renderOrder=5;b.renderOrder=6;o.add(s,b);o.position.set(x,y,g.z);tank.add(o);g.meshes.push(o);return{o,n,x,y,vx:0,vy:0,r:g.ray[n],k:.6,t:0,dore,ph:rand(0,6)};},
    ote(g,b){tank.remove(b.o);g.meshes.splice(g.meshes.indexOf(b.o),1);},
    start(g){seul(g);g.z=D.z(.86);g.bas=YB+.34;g.L=[];const w=this.X(g,0)*2,hh=LEVEL-g.bas-.5,s=Math.sqrt(w*hh)*(1+(g.A.s-1)*.45);g.ray=RAYON.map(r=>r*s*[1,1.12,1.17][g.d]);g.ligne=g.bas+g.ray[2]*1.5+.12+[0,.1,.15][g.d]*D.ky;g.ax=0;g.wait=.3;g.over=0;g.best=0;g.ch=0;g.penombre=.3;
      const X=this.X(g,g.ligne);g.trait=new THREE.Mesh(new THREE.BoxGeometry(X*2,.012,.012),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));g.trait.position.set(0,g.ligne,g.z);g.trait.renderOrder=6;tank.add(g.trait);g.meshes.push(g.trait);
      g.suite=this.tire(g);this.charge(g);
      if(g.d>1){const n=7,W=this.X(g,.4);for(let i=0;i<n;i++){const b=this.bulle(g,[2,0,1,2,0,1,2][i],(i-(n-1)/2)/n*2*W,LEVEL-.3-(i%2)*.12);b.k=1;b.pose=true;g.L.push(b);}}},
    tire(g){return{n:pick(g.best>3?[0,0,1,1,2,2,3]:[0,0,0,1,1,2]),dore:Math.random()<g.A.or};},
    charge(g){const c=g.suite;g.suite=this.tire(g);g.main=this.bulle(g,c.n,g.ax,g.bas,c.dore);g.main.k=.2;if(g.apres)this.ote(g,g.apres);g.apres=this.bulle(g,g.suite.n,0,g.bas-.02,g.suite.dore);},
    up(g){if(!g.main||g.wait>0)return;const m=g.main;m.vy=1.7*D.ky;m.t=0;g.L.push(m);g.main=null;g.wait=.42;G.tone(300+m.n*40,700+m.n*30,.12,'sine',.12);buzz(6);},
    step(g,dt){const A=g.A;G.steer(g,g.z);if(g.goal)g.ax=g.goal.x;const m0=g.main?g.main.r:.2,Xb=this.X(g,g.bas)-m0;g.ax=clamp(g.ax,-Xb,Xb);if((g.wait-=dt)<0&&!g.main)this.charge(g);
      if(g.main){const m=g.main;m.k=Math.min(1,m.k+dt*5);m.x=g.ax;m.y=g.bas;}{const a=g.apres;a.k=.55;const X=this.X(g,g.bas);a.x=lerp(a.x,g.ax>X-.9?g.ax-m0-.26:g.ax+m0+.26,1-Math.exp(-dt*12));a.y=g.bas-.04;}
      const N=4,h=dt/N,L=g.L,tr=Math.exp(-h*(A.f<1?.7:2.1)),e=A.reb?.55:.06;
      for(let q=0;q<N;q++){for(const b of L){b.vy+=3.6*D.ky*A.v*A.g*h;b.vx+=(cote(g,b.ph)*2.2+(A.h?.5*Math.sin(g.e*1.6):0))*h;b.vy+=houle(g,b.ph)*h*2;b.vx*=tr;b.vy*=tr;b.x+=b.vx*h;b.y+=b.vy*h;}
        for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let dx=b.x-a.x;const dy=b.y-a.y,ra=a.r*Math.min(1,a.k+.25),rb=b.r*Math.min(1,b.k+.25),d=Math.hypot(dx,dy)||.001,o=ra+rb-d;if(o<=-.004)continue;
          if(a.n===b.n&&!a.x2&&!b.x2&&a.t>.08&&b.t>.08){a.x2=b;b.x2=a;(g.duos??=[]).push([a,b]);continue;}if(o<=0)continue;
          if(a.pose||b.pose)a.pose=b.pose=true;if(Math.abs(dx)<.02)dx=(a.ph<b.ph?-1:1)*.02;const nx=dx/d,ny=dy/d,ma=ra*ra,mb=rb*rb,k=mb/(ma+mb);a.x-=nx*o*k;a.y-=ny*o*k;b.x+=nx*o*(1-k);b.y+=ny*o*(1-k);const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const J=-(1+e)*v;a.vx-=nx*J*k;a.vy-=ny*J*k;b.vx+=nx*J*(1-k);b.vy+=ny*J*(1-k);}}
        for(const b of L){const T=LEVEL-.05-b.r;if(b.y>T){b.y=T;b.vy*=-e;b.pose=true;}const X=this.X(g,b.y+b.r*.35)-b.r;if(Math.abs(b.x)>X){b.x=Math.sign(b.x)*X;b.vx*=-e;}if(b.y<YB+.3){b.y=YB+.3;b.vy=0;}}}
      g.ch=Math.max(0,g.ch-dt);if(!g.ch)g.suiteN=0;
      for(const[a,b]of g.duos||[]){const n=a.n,x=(a.x*a.r+b.x*b.r)/(a.r+b.r),y=(a.y*a.r+b.y*b.r)/(a.r+b.r),w=a.dore||b.dore?2:1;for(const c of[a,b]){this.ote(g,c);L.splice(L.indexOf(c),1);}g.suiteN=(g.suiteN||0)+1;g.ch=.9;const p=new V(x,y,g.z+.1);
        if(n===FAMILLE.length-1){g.score+=25*w;pop('star',p,9,.2);snd.win();buzz([30,30,60]);say('Baleine géante ! +'+25*w,1.8);}
        else{const c=this.bulle(g,n+1,x,y);c.vx=(a.vx+b.vx)/2;c.vy=(a.vy+b.vy)/2;c.k=.7;c.t=.02;L.push(c);g.score+=(n+1)*w+(g.suiteN>2?g.suiteN:0);pop(w>1?'star':'bulle',p,3,.12);snd.fil('fus',.03,n);buzz(10);if(n+1>g.best){g.best=n+1;if(n>1)say([,,,'Une grosse Pistache !','Litchi rejoint la fête !','Mochi le dodu !','Titan la baleine !'][n+1]||'',1.3);}else if(g.suiteN>2)say('Réaction en chaîne ×'+g.suiteN,1.2);}}
      g.duos=null;
      let bas=9;for(const b of L){b.t+=dt;b.k=Math.min(1,b.k+dt*4);if(b.pose&&b.t>1.1)bas=Math.min(bas,b.y-b.r);}
      const pres=clamp(1-(bas-g.ligne)/.35,0,1);g.over=bas<g.ligne?g.over+dt:Math.max(0,g.over-dt*2);g.trait.material.color.setRGB(1,1-pres*.7,1-pres*.75);g.trait.material.opacity=.3+pres*.5*(.6+.4*Math.sin(U.uT.value*12));
      for(const b of[...L,g.main,g.apres])if(b){const w=1+.03*Math.sin(U.uT.value*3+b.ph);b.o.position.set(b.x,b.y,g.z);b.o.scale.set(b.r*b.k*w,b.r*b.k*(2-w),b.r*b.k);}
      if(g.over>2.4){g.plein=true;snd.bad();buzz([60,40,60]);g.t=0;}},
    // sans fin : la ligne monte, la place se resserre
    monte(g){g.ligne=Math.min(g.ligne+.055*D.ky,g.bas+1.05*D.ky);g.trait.position.y=g.ligne;},
    montre(g){return g.L.length>3?[['ligne',g.trait.position,'Ne dépasse pas cette ligne']]:[];},
    result(g){return g.plein?'Trop de bulles, ça déborde !':'';},
    end(g){clear(g);},
  };

  /* ---------- chacun son bocal : tri par espèces ---------- */
  const ESP=[0,1,2,12,9],// espèces, places par bocal, bocaux vides
  GRILLES=[[[2,3,1],[3,3,1],[3,4,2],[4,4,2],[4,4,2],[5,4,2]],[[4,4,2],[5,4,2],[4,4,1],[5,4,2]],[[4,4,2],[5,4,2],[4,4,1],[5,4,2]]];
  const SUITE=[[2,3,1],[3,3,1],[3,4,2],[4,4,2],[5,4,2],[4,4,1],[5,4,2],[5,4,1]];
  const meme=(t,n)=>t.length===n&&t.every(c=>c===t[0]),verse=(T,a,b,cap)=>{const A=T[a],B=T[b];if(a===b||!A.length||B.length>=cap||B.length&&B.at(-1)!==A.at(-1))return 0;let n=0;while(n<A.length&&A[A.length-1-n]===A.at(-1)&&B.length+n<cap)n++;return n;};
  // reste-t-il une solution ? recherche en profondeur, abandonnée (donc « oui ») si elle s'éternise
  const soluble=(T0,cap)=>{const vus=new Set();let n=0;const f=T=>{if(T.every(t=>!t.length||meme(t,cap)))return true;const k=T.map(t=>t.join('')).sort().join('|');if(vus.has(k))return false;vus.add(k);if(++n>2500)return true;
    for(let a=0;a<T.length;a++){if(!T[a].length||meme(T[a],cap))continue;const uni=T[a].every(c=>c===T[a][0]);let vide=false;for(let b=0;b<T.length;b++){if(!T[b].length){if(vide||uni)continue;vide=true;}const q=verse(T,a,b,cap);if(!q)continue;const U2=T.map(t=>t.slice());U2[b].push(...U2[a].splice(-q));if(f(U2))return true;}}return false;};return f(T0);};
  const tri={
    start(g){seul(g);g.penombre=.4;g.pitch=.17;g.lv=0;g.z=D.z(.84);g.wait=0;this.grille(g);},
    grille(g){this.vide(g);const R=g.inf?SUITE:GRILLES[g.d],[c,cap,e]=R[Math.min(g.lv,R.length-1)],esp=ESP.slice(0,5).sort(()=>Math.random()-.5).slice(0,c);let T,k=0;do{const l=[];for(let i=0;i<c;i++)for(let j=0;j<cap;j++)l.push(i);for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]];}T=[];for(let i=0;i<c;i++)T.push(l.splice(0,cap));for(let i=0;i<e;i++)T.push([]);}while(++k<120&&(T.some(t=>meme(t,cap))||!soluble(T,cap)));
      Object.assign(g,{T,cap,esp,sel:-1,fini:0});const N=c+e,X=Math.min(extX(g.z,-.2)-.12,D.fen.x-.08),H=LEVEL-YB-.75,cel=Math.min(H/(cap+.35),X*2/N*.86,.52*D.ky),pas=Math.min(X*2/N,cel*1.32),h0=cel*(cap+.12),r=cel*.56;g.cel=cel;g.pas=pas;g.y0=(LEVEL+YB)/2-.02-h0/2;g.h0=h0;
      g.B=T.map((t,i)=>{const o=new THREE.Group(),x=(i-(N-1)/2)*pas,q=[];for(let k=0;k<=8;k++){const a=k/8*Math.PI/2;q.push(new THREE.Vector2(Math.sin(a)*r+.0001,r*.55*(1-Math.cos(a))-r*.2));}q.push(new THREE.Vector2(r,h0),new THREE.Vector2(r*1.12,h0+r*.1));
        const v=new THREE.Mesh(new THREE.LatheGeometry(q,36),once('bom',()=>new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,vertexShader:'varying vec3 n,p;void main(){n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 n,p;void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(-p)));float r=smoothstep(.55,.62,-N.x)*smoothstep(.8,.72,-N.x);gl_FragColor=vec4(vec3(.86,.96,1.),clamp(.07+.62*pow(f,2.4)+.3*r,0.,.85));
#include <colorspace_fragment>
}`}))),b=new THREE.Mesh(new THREE.TorusGeometry(r*1.12,r*.075,10,40).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff}));b.position.y=h0+r*.1;v.renderOrder=6;b.renderOrder=7;o.add(v,b);o.position.set(x,g.y0,g.z);tank.add(o);g.meshes.push(o);
        const P=t.map((c,j)=>{const f=G.face(esp[c],true),w=Math.max(f.width,f.height),s=spr(once('tf'+esp[c],()=>f),1);s.scale.set(cel*1.12*f.width/w,cel*1.12*f.height/w,1);s.renderOrder=8;s.position.set(x,LEVEL+.2+j*.1,g.z);g.meshes.push(s);const cache=g.d>1&&t.slice(j).some(q=>q!==c);if(cache){s.material.map=G.ptex(icon('mystere',0));s.scale.setScalar(cel*.8);}return{s,c,f,cache,taille:[cel*1.12*f.width/w,cel*1.12*f.height/w],path:[[x,g.y0+(j+.5)*cel]],ph:rand(0,6)};});return{o,b,x,P,k:0};});},
    // en Expert, seul le groupe du dessus se montre : le reste se découvre en vidant
    revele(g,b,t){for(let j=b.P.length-1;j>=0&&t[j]===t.at(-1);j--){const p=b.P[j];if(!p.cache)continue;p.cache=false;p.s.material.map=G.ptex(p.f);p.s.scale.set(...p.taille,1);p.saut=1;}},
    vide(g){for(const o of g.meshes)tank.remove(o);g.meshes=[];},
    tap(g,x,y){if(g.wait>0||g.fini)return;const u=G.unit();let i=-1,m=Math.max(26,g.pas*u*.55);g.B.forEach((b,k)=>{const q=G.toPx(new V(b.x,g.y0+g.h0/2,g.z)),d=Math.abs(q.x-x);if(Math.abs(q.y-y)<g.h0*u*.5+46&&d<m){m=d;i=k;}});if(i<0)return;const T=g.T;
      if(g.sel<0){if(T[i].length&&!meme(T[i],g.cap)){g.sel=i;snd.blip();buzz(6);}else if(T[i].length)snd.tick();return;}
      if(i===g.sel){g.sel=-1;snd.tick();return;}
      const n=verse(T,g.sel,i,g.cap);if(!n){if(T[i].length&&!meme(T[i],g.cap)){g.sel=i;snd.blip();}else{g.B[i].k=1;snd.bad();}return;}
      const A=g.B[g.sel],B=g.B[i],haut=g.y0+g.h0+g.cel*.75;for(let q=0;q<n;q++){const c=T[g.sel].pop(),p=A.P.pop();T[i].push(c);B.P.push(p);p.at=q*.07;p.path=[[A.x,haut],[B.x,haut],[B.x,g.y0+(B.P.length-.5)*g.cel]];}if(g.d>1)this.revele(g,A,T[g.sel]);g.sel=-1;snd.plop();snd.fil('tri',.024);buzz(8);
      if(meme(T[i],g.cap)){g.score++;B.k=1;B.plein=true;setTimeout(()=>{if(G.jeu()!==g)return;pop('star',new V(B.x,g.y0+g.h0,g.z+.1),4,.15);snd.coin();buzz(15);},380);}
      if(T.every(t=>!t.length||meme(t,g.cap))){g.fini=1.1;g.lv++;say(pick(['Tout est rangé !','Impeccable !','Bien trié !'])+plus(g,14),1.6);setTimeout(()=>{if(G.jeu()===g)snd.win();},420);}
      else if(!soluble(T,g.cap)){g.fini=1.2;g.t-=2;say('Bloqué ! On remélange, 2 secondes de moins',1.9);snd.bad();}},
    step(g,dt){if(g.fini&&(g.fini-=dt)<=0){g.fini=0;this.grille(g);}const v=9*D.ky*dt;
      g.B.forEach((b,i)=>{b.k=Math.max(0,b.k-dt*2.2);const s=1+.12*Math.sin(b.k*Math.PI);b.o.scale.set(s,1,s);b.b.material.color.set(i===g.sel?0xffd84a:b.plein?0x7dffb0:0xffffff);
        const n=i===g.sel?(t=>{let n=0;while(n<t.length&&t[t.length-1-n]===t.at(-1))n++;return n;})(g.T[i]):0;
        b.P.forEach((p,j)=>{if(p.at>0){p.at-=dt;return;}const q=p.s.position,[X,Y]=p.path[0],leve=p.path.length===1&&j>=b.P.length-n?g.cel*.42:0,bob=p.path.length===1?.02*Math.sin(U.uT.value*2.4+p.ph):0,dx=X-q.x,dy=Y+leve+bob-q.y,d=Math.hypot(dx,dy);if(p.path.length>1){if(d<=v){q.set(X,Y,g.z);p.path.shift();}else{q.x+=dx/d*v;q.y+=dy/d*v;}}else{const k=1-Math.exp(-dt*14);q.x+=dx*k;q.y+=dy*k;}});});},
    hud(g){return[g.score+(g.score>1?' bocaux':' bocal')];},
    result(g){return g.lv?`${g.lv} étagère${g.lv>1?'s':''} rangée${g.lv>1?'s':''}`:'';},
    end(g){clear(g);},
  };

  /* ---------- marée ---------- */
  const maree={
    start(g){seul(g);g.p=new V(0,0,D.z(.55));g.vx=g.vz=0;g.tx=g.ty=0;g.q=new THREE.Quaternion();g.urch=[];
      g.ball=add(once('pg',()=>new THREE.SphereGeometry(.11,34,24)),once('pm',()=>wet(new THREE.MeshPhysicalMaterial({color:0xff9cc6,roughness:.14,clearcoat:1,iridescence:1,iridescenceIOR:1.5,emissive:0xff4f97,emissiveIntensity:.18}))));
      g.shell=new THREE.Group();tank.add(g.shell);
      const half=once('hg',()=>surf(40,12,(u,v,o)=>{const a=(u-.5)*2.5,rib=Math.cos(u*Math.PI*14),r=.26*v*(1+.05*rib*v);o.set(Math.sin(a)*r,.085*Math.sin(Math.min(1,v)*2.6)+.008*rib*v,Math.cos(a)*r-.05);}));
      const pink=once('hm',()=>gloss(0xff8fb0)),white=once('hw',()=>gloss(0xfff0f3));
      const lo=new THREE.Mesh(half,white);lo.scale.y=-.5;lo.position.y=.05;g.up=new THREE.Group();g.up.position.set(0,.05,-.05);const hi=new THREE.Mesh(half,pink);hi.position.z=.05;g.up.add(hi);g.up.rotation.x=-1.05;
      const halo=new THREE.Mesh(once('ha',()=>new THREE.TorusGeometry(.2,.012,8,40).rotateX(Math.PI/2)),once('hl',()=>lum(0xffe27a,1.5)));halo.position.set(0,.03,.1);g.halo=halo;const beam=new THREE.Mesh(once('bg',()=>new THREE.CylinderGeometry(.2,.2,1.1,32,1,true)),once('bm',()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;void main(){gl_FragColor=vec4(1.,.86,.4,.42*(1.-v)*(1.-v));}'})));beam.position.set(0,.56,.1);beam.renderOrder=2;g.shell.add(lo,g.up,halo,beam);g.meshes.push(g.ball,g.shell);this.move(g);for(let i=0;i<g.d*2;i++)this.oursin(g);},
    spot(g,far,loin){const d=G.decor();let b=null,m=-1;for(let i=0;i<40;i++){const x=D.x(rand(-1.15,1.15)),z=D.z(rand(-.25,.72));const e=Math.min(...d.solids.map(s=>Math.hypot(s.x-x,s.z-z)-s.r),...g.urch.map(u=>Math.hypot(u.position.x-x,u.position.z-z)-.1)),f=Math.hypot(x-g.p.x,z-g.p.z);if(loin&&(Math.hypot(x-loin[0],z-loin[1])<.42||f<.4))continue;const k=Math.min(e,.32)*3+Math.min(f,far);if(e>.18&&k>m){m=k;b=[x,z];}}return b||[0,D.z(.5)];},
    move(g){const[x,z]=this.spot(g,1);g.goal2=[x,z];g.dore=Math.random()<g.A.or;g.shell.position.set(x,G.decor().floor(x,z)+.02,z-.1);g.pop=0;if(g.score>=2&&g.urch.length<Math.min(3,g.score-1)+g.d)this.oursin(g);},
    oursin(g){const o=add(urchinG(),urchinM());const[a,b]=this.spot(g,.6,g.goal2);o.position.set(a,G.decor().floor(a,b)+.08,b);g.urch.push(o);g.meshes.push(o);},
    // en Expert, le coquillage se promène entre les décors
    balade(g,dt){const d=G.decor(),libre=(x,z)=>Math.abs(x)<D.x(1.15)&&z>D.z(-.3)&&z<D.z(.74)&&d.solids.every(s=>Math.hypot(s.x-x,s.z-z)>s.r+.17)&&g.urch.every(u=>Math.hypot(u.position.x-x,u.position.z-z)>.38);g.cap??=rand(0,TAU);const v=.2*D.kx*dt,[x,z]=g.goal2;for(let i=0;i<10;i++){const X=x+Math.cos(g.cap)*v,Z=z+Math.sin(g.cap)*v;if(libre(X,Z)){g.goal2=[X,Z];g.shell.position.set(X,d.floor(X,Z)+.02,Z-.1);return;}g.cap+=rand(.6,2.6);}},
    view(g,dt){const k=1-Math.exp(-dt*6);const y=Math.round(pose.yaw/TAU)*TAU;pose.yaw+=(y-pose.yaw)*k;const h=g.A.h;pose.pitch+=(.5+g.ty*.24+h*.05*Math.sin(g.e*1.7)-pose.pitch)*k;pose.roll+=(-g.tx*.27+h*.06*Math.sin(g.e*1.25)-pose.roll)*k;},
    step(g,dt){const d=G.decor(),p=g.p,e=.05,fl=d.floor;
      const A=g.A,acc=3.5*A.v*(A.g<1?.75:1),fr=1.25*A.f*(A.g<1?.55:1),reb=A.reb?.95:.45,px=cote(g)*2.4-A.h*.7*Math.sin(g.e*1.25+3.14),pz=A.h*.5*Math.sin(g.e*1.7);
      for(let n=0;n<3;n++){const h=dt/3,gx=(fl(p.x+e,p.z)-fl(p.x-e,p.z))/(2*e),gz=(fl(p.x,p.z+e)-fl(p.x,p.z-e))/(2*e);g.vx+=(g.tx*acc-gx*2*A.g+px)*h;g.vz+=(g.ty*acc-gz*2*A.g+pz)*h;const f=Math.exp(-h*fr);g.vx*=f;g.vz*=f;p.x+=g.vx*h;p.z+=g.vz*h;
        const X=extX(clamp(p.z,D.z(-.95),D.z(.88)),-.7)-.12;if(Math.abs(p.x)>X){p.x=Math.sign(p.x)*X;if(Math.abs(g.vx)>.3)snd.tick();g.vx*=-reb;}if(p.z>D.z(.92)){p.z=D.z(.92);if(g.vz>.3)snd.tick();g.vz*=-reb;}if(p.z<D.z(-.88)){p.z=D.z(-.88);g.vz*=-reb;}
        for(const s of[...d.solids,...g.urch.map(u=>({x:u.position.x,z:u.position.z,r:.07,bad:u}))]){const dx=p.x-s.x,dz=p.z-s.z,q=Math.hypot(dx,dz)||.01,m=s.r+.11;if(q<m){const nx=dx/q,nz=dz/q;p.x=s.x+nx*m;p.z=s.z+nz*m;const v=g.vx*nx+g.vz*nz;if(v<0){if(v<-.3)snd.tick();const J=1.05+reb;g.vx-=J*v*nx;g.vz-=J*v*nz;}if(s.bad&&!(g.hurt>0)){g.hurt=1;g.t-=3;g.vx+=nx*1.1;g.vz+=nz*1.1;snd.bad();buzz(40);say('Aïe ! 3 secondes de moins',1.5);}}}}
      g.hurt=(g.hurt||0)-dt;g.ball.position.set(p.x,fl(p.x,p.z)+.1,p.z);const sp=Math.hypot(g.vx,g.vz);if(sp>.01)g.ball.quaternion.premultiply(g.q.setFromAxisAngle(new V(g.vz/sp,0,-g.vx/sp),sp*dt/.11));
      if(g.d>1&&g.pop>=1)this.balade(g,dt);g.pop=Math.min(1,g.pop+dt*3);g.shell.scale.setScalar(g.pop*1.25*g.A.s*loupe()*loupe());g.halo.material.color.set(g.dore?0xffc21a:0xffe27a).multiplyScalar(g.dore?2.2:1.5);g.halo.scale.setScalar(1+.12*Math.sin(U.uT.value*5));
      if(g.pop>=1&&Math.hypot(p.x-g.goal2[0],p.z-g.goal2[1])<.19*g.A.s*loupe()){g.score+=g.dore?2:1;pop('heart',g.shell.position.clone().setY(g.shell.position.y+.2),4);snd.coin();buzz(15);say((g.dore?'Coquillage doré !':'Dans le coquillage !')+plus(g,7),1.4);this.move(g);}},
    montre(g){return[['but',g.shell.position,'La perle va ici'],...g.urch.map(u=>['oursin',u.position,'Oursin : évite'])];},
    end(g){clear(g);},
  };

  /* ---------- nuit noire ---------- */
  const nuit={
    start(g){g.night=1;g.lampe=[1,.8,.62][g.d];g.hero=[...live.values()].find(l=>l.f.sp%100===5&&l.f.adult)||G.guest(5);for(const l of live.values())if(l!==g.hero)l.off=true;g.items=[];g.ombres=[];g.l0=g.lampe;g.peur=0;g.tO=4;this.fill(g);},
    /* une ombre : deux yeux dans le noir, qui s'approchent. Tenue dans la lumière, elle s'efface peu à peu ; si elle touche Cosmo, elle vole des points et du temps */
    ombre(g){const h=g.hero.pos,p=new V();for(let i=0;i<24;i++){p.set(D.x(rand(-1.15,1.15)),D.y(rand(-.45,1)),h.z);if(Math.hypot(p.x-h.x,p.y-h.y)>1.05*Math.sqrt(D.rx)&&(g.ombres||[]).every(o=>o.p.distanceTo(p)>.6))break;}const k=.46*g.A.s*loupe(),c=spr(icon('ombre',0),k),y=spr(icon('ombre',1),k);c.renderOrder=20;y.renderOrder=21;c.material.opacity=y.material.opacity=0;g.ombres.push({c,y,p,k,vie:1,t:0,h:rand(0,6)});},
    chasse(g,o){tank.remove(o.c,o.y);g.ombres.splice(g.ombres.indexOf(o),1);g.tO=Math.max(g.tO,[4,2.6,1.6][g.d]);},
    effroi(g,dt){const h=g.hero,l=U.uLant.value,max=g.d?g.d+1:g.e>16?2:1;g.peur=Math.max(0,g.peur-dt);g.lampe=g.l0*(g.peur>0?.55+.45*(1-g.peur/2.2):1);
      if((g.tO-=dt)<0&&g.ombres.length<max&&g.t>4){g.tO=[6,4,2.6][g.d];this.ombre(g);}
      for(const o of[...g.ombres]){o.t+=dt;const dx=h.pos.x-o.p.x,dy=h.pos.y-o.p.y,d=Math.hypot(dx,dy)||.01,e=Math.hypot(o.p.x-l.x,o.p.y-l.y),near=Math.exp(-e*e*[4.2,5.6,7.4][g.d]),lit=near>.4&&o.t>.5&&!g.peur;
        o.vie=clamp(o.vie+(lit?-dt/[1.2,1.4,1.6][g.d]:dt*.1),0,1);if(lit&&Math.floor(o.t*9)!==Math.floor((o.t-dt)*9))G.tone(520+500*(1-o.vie),480+500*(1-o.vie),.05,'sine',.03);
        const v=(o.t<.8?0:lit?.035:g.peur>0?-.1:[.16,.21,.26][g.d])*g.A.v*Math.sqrt(D.rx);o.p.x=clamp(o.p.x+(dx/d*v+cote(g,o.h)*.25)*dt,-D.x(1.2),D.x(1.2));o.p.y=clamp(o.p.y+(dy/d*v+Math.sin(o.t*2.1+o.h)*.05)*dt,YB+.3,LEVEL-.25);o.p.z=h.pos.z;
        const s=o.k*(.55+.45*o.vie)*(1+.05*Math.sin(o.t*5)),x=o.p.x+(lit?Math.sin(o.t*70)*.018:0),ap=clamp(o.t*1.6,0,1);for(const q of[o.c,o.y]){q.position.set(x,o.p.y,o.p.z+.02);q.scale.setScalar(s);q.material.color.setScalar(1);}
        o.c.material.opacity=ap*o.vie*clamp(near*1.5+.1,0,1);o.y.material.opacity=ap*Math.min(1,o.vie*1.6)*((o.t+o.h)%3.1<.13?0:.95);
        if(o.vie<=0){g.score++;pop('etincelle',o.p,4,.14);pop('nuage',o.p,2,.2);snd.love();buzz(12);say('Ombre effacée : +1',1.1);this.chasse(g,o);continue;}
        if(d<.27*g.A.s*loupe()&&!g.peur&&o.t>.8){g.score=Math.max(0,g.score-2);g.t-=3;g.peur=2.2;h.mat.uniforms.flash.value=1.4;h.open=.5;snd.bad();buzz([50,30,50]);say('Aïe ! 2 points et 3 secondes de moins',1.8);o.p.x-=dx/d*.7;o.p.y-=dy/d*.5;o.vie=1;}}},
    fill(g){while(g.items.length<4){const p=new V();for(let i=0;i<20;i++){p.set(D.x(rand(-1.1,1.1)),D.y(rand(-.5,1.05)),D.z(rand(-.35,.65)));if(G.free(p,.12)&&g.items.every(o=>o.p.distanceTo(p)>.55)&&G.seen(p,U.uCamT.value,G.hard()))break;}const dore=Math.random()<g.A.or,o=spr(icon(...(dore?['star',0]:pick([['gem',0],['gem',1],['gem',2],['key',0]]))),(dore?.32:.25)*g.A.s*loupe(),false);o.position.copy(p);o.material.opacity=0;g.items.push({o,p,dore,t:0,h:rand(0,6)});}},
    step(g,dt){G.steer(g,.4);const h=g.hero,l=U.uLant.value;this.effroi(g,dt);
      for(const o of[...g.items]){o.t+=dt;o.p.x=clamp(o.p.x+cote(g,o.h)*.6*dt,-D.x(1.15),D.x(1.15));o.p.y=clamp(o.p.y+houle(g,o.h)*dt,D.y(-.6),LEVEL-.3);o.o.position.x=o.p.x;const d=Math.hypot(o.p.x-l.x,o.p.y-l.y,(o.p.z-l.z)*.6),near=Math.exp(-d*d*[4.2,5.6,7.4][g.d]),fin=g.d?[0,9,6.5][g.d]-o.t:9,tw=Math.max(0,Math.sin(o.t*1.4+o.h)-.94)*9;o.o.material.color.setScalar(1);o.o.material.opacity=clamp((near*1.3+tw*.5)*clamp(fin/2,0,1),0,1);if(fin<0){tank.remove(o.o);g.items.splice(g.items.indexOf(o),1);this.fill(g);continue;}o.o.position.y=o.p.y+Math.sin(o.t*2+o.h)*.02;
        const dx=(o.p.x-h.pos.x)*g.R.x+(o.p.z-h.pos.z)*g.R.z,dy=o.p.y-h.pos.y;if(Math.hypot(dx-h.look*.14,dy-.12)<.3*g.A.s*loupe()&&o.t>.4){g.score+=o.dore?2:1;const b=plus(g,3);if(b&&g.score%3===0)say('Trésor !'+b,1);h.open=.35;pop('star',o.p,3,.13);snd.coin();buzz(10);tank.remove(o.o);g.items.splice(g.items.indexOf(o),1);this.fill(g);}}},
    montre(g){return[...g.ombres.filter(o=>o.t>1).map(o=>['ombre',o.p,'Une ombre : éclaire-la ou fuis']),...g.items.filter(o=>o.o.material.opacity>.5).map(o=>['tresor',o.p,'Un trésor : attrape-le'])];},
    monte(g){g.l0=Math.max(.6,g.l0*.93);},
    end(g){for(const o of g.ombres)tank.remove(o.c,o.y);},
  };

  /* ---------- course ---------- */
  const LAPS=3,GATES=9;
  const course={
    start(g){g.meshes=[];const c=team(3,[13,8,9]);g.cars=c.map((l,i)=>({l,p:-.12*i,y:.4,v:0,boost:0,hit:0,lane:[1,.86,1.1][i],w:rand(0,6),sk:rand(.93,1.03)*[1,1.045,1.08][g.d]}));g.tg=[1,.84,.7][g.d];g.hero=c[0];
      for(const o of live.values())if(!c.includes(o))o.off=true;
      g.gates=[];for(let i=0;i<GATES;i++){const a=(i+.75)/GATES*TAU,t=G.trail(a),y=clamp(t.y+rand(0,.75)*D.ky,t.y,LEVEL-.34),o=add(once('rg',()=>new THREE.TorusGeometry(.215,.024,10,36)),lum(0xffc62e,1));o.castShadow=false;o.position.set(t.x,y,t.z);const u=G.trail(a+.02);o.rotation.y=Math.atan2(u.x-t.x,u.z-t.z);g.meshes.push(o);g.gates.push({a,y,y0:y,lo:t.y,o,k:0,dore:Math.random()<g.A.or});}
      g.bad=[];for(const i of[[1,4,6],[1,3,4,6],[0,2,3,5,6,7]][g.d]){const a=(i+1.25)/GATES*TAU,t=G.trail(a),y=clamp(t.y+rand(.1,.6)*D.ky,t.y,LEVEL-.37),o=add(urchinG(),urchinM());o.position.set(t.x,y,t.z);g.meshes.push(o);g.bad.push({a,y,y0:y,lo:t.y,o});}
      g.go=2.4;g.lap=0;g.place=1;for(const c of g.cars)c.l.ctrl=()=>{};},
    view(g,dt){const k=1-Math.exp(-dt*4),y=g.cars[0].p-Math.PI/2+.34;if(g.yb===undefined)g.yb=Math.round((pose.yaw-y)/TAU)*TAU;pose.yaw+=(y+g.yb-pose.yaw)*k;pose.pitch+=(.13-pose.pitch)*k;},
    step(g,dt){
      if(g.go>0){const a=Math.ceil(g.go/.8);g.go-=dt;const b=Math.ceil(g.go/.8);if(a!==b){if(b>0){say(String(b),.8);snd.tick();}else{say('Partez !',1);snd.win();}}}
      G.steer(g,.5);const H=g.cars[0],A=g.A,pousse=(cote(g)*1.1)*dt,main=7*(A.f<1?.4:1)*(A.g<1?.45:1);
      if(A.h)for(const q of[...g.gates,...g.bad])q.o.position.y=q.y=clamp(q.y0+.2*Math.sin(g.e*1.6+q.a*2),q.lo,LEVEL-.32);
      g.cars.forEach((c,i)=>{const old=c.p;let v=g.go>0?0:.62*A.v/Math.sqrt(D.rx)*(i?c.sk+.05*Math.sin(U.uT.value*.7+c.w)+clamp((H.p-c.p)*.16,-.16,.2):1);c.boost=Math.max(0,c.boost-dt);c.hit=Math.max(0,c.hit-dt);if(c.boost)v*=c.dore?1.85:1.55;if(c.hit)v*=A.reb?.8:.35;c.v=lerp(c.v,v,1-Math.exp(-dt*5));c.p+=c.v*dt;
        const t=G.trail(c.p,c.lane);let yt;if(i){const n=g.gates.reduce((b,q)=>{const d=((q.a-c.p)%TAU+TAU)%TAU;return d<b.d?{d,q}:b;},{d:9}).q;yt=n.y+.12*Math.sin(U.uT.value*1.3+c.w);}else yt=g.goal?g.goal.y:c.y;
        c.y=lerp(c.y,clamp(yt,t.y,LEVEL-.32),1-Math.exp(-dt*(i?2.2:main)));if(!i&&g.go<=0)c.y=clamp(c.y+pousse,t.y,LEVEL-.32);const l=c.l,q=G.trail(c.p+.03,c.lane);l.vel.set(q.x-t.x,0,q.z-t.z).setLength(c.v*1.1+.01);l.vel.y=(c.y-l.pos.y)*2;l.pos.set(t.x,c.y,t.z);
        const cross=a=>Math.floor((c.p-a)/TAU)>Math.floor((old-a)/TAU);
        for(const q of g.gates)if(cross(q.a)&&Math.abs(q.y-c.y)<.21*A.s*g.tg&&(!i||Math.random()<[.42,.44,.47][g.d])){c.boost=1.1;c.dore=q.dore&&!i;if(!i){g.rings=(g.rings||0)+(q.dore?2:1);q.k=1;snd.coin();buzz(8);l.open=.3;}}
        for(const q of g.bad)if(cross(q.a)&&Math.abs(q.y-c.y)<.18&&!i){c.hit=.8;c.boost=0;l.mat.uniforms.flash.value=1;snd.bad();buzz(40);}});
      {let nx=null,nd=9;for(const q of g.gates){q.d=((q.a-H.p)%TAU+TAU)%TAU;if(q.d<nd){nd=q.d;nx=q;}}for(const q of g.gates){q.k=Math.max(0,q.k-dt*2);q.o.scale.setScalar(((q===nx?1.08+.05*Math.sin(U.uT.value*9):.92)+q.k*.5)*A.s*g.tg);q.o.visible=q.d<2.5||q.k>0||q.d>TAU-.4;if(q===nx||q.k>0)q.o.material.color.set(q.dore?0xffe04a:0xffc62e).multiplyScalar(q.dore?2.4:1.7);else q.o.material.color.set(q.dore?0xffd23a:0xffe2ae).multiplyScalar(.95);}}for(const q of g.bad)q.o.rotation.y+=dt;
      g.place=1+g.cars.slice(1).filter(c=>c.p>H.p).length;const lap=clamp(Math.floor(H.p/TAU)+1,1,LAPS);if(lap!==g.lap){if(g.lap)say(lap===LAPS?'Dernier tour !':'Tour '+lap,1.4);g.lap=lap;}
      if(H.p>=LAPS*TAU||g.e>=MAXT-.05){g.score=[12,7,4][g.place-1]+Math.floor((g.rings||0)/3);g.won=g.place===1;g.t=0;}},
    montre(g){return g.go>0?[]:[...g.gates.filter(q=>q.d<1&&q.d>.35).map(q=>['anneau',q.o.position,'Passe dedans']),...g.bad.filter(q=>{const d=((q.a-g.cars[0].p)%TAU+TAU)%TAU;return d<1&&d>.35;}).map(q=>['oursin',q.o.position,'Oursin : évite'])];},
    hud(g){return['Tour '+(g.lap||1)+'/'+LAPS,g.place===1?'1er':g.place+'e'];},
    result(g){return(g.won?'Victoire !':g.place+'e place.')+' '+(g.rings||0)+' anneaux';},
    end(g){clear(g);for(const c of g.cars)c.l.ctrl=null;},
  };

  /* ---------- écho ---------- */
  const NOTES=[0,2,4,7,9];// degrés de la gamme de l'aquarium
  const echo={
    start(g){g.team=team(4,[4,12,9,10]);const slot=[[-.68,.86],[.68,.78],[-.6,.0],[.62,-.02]];g.team.forEach((l,i)=>{l.ctrl=(l,dt)=>{const n=camDir(),R=right(n),[a,y]=slot[i];const w=Math.abs(R.x)>.6?1:.72;tmp.copy(R).multiplyScalar(a*w*D.kx).addScaledVector(n,.3).setY(D.y(y));l.vel.subVectors(tmp,l.pos).multiplyScalar(3);l.pos.addScaledVector(l.vel,dt);if(l.vel.length()<.12)l.look=a<0?1:-1;l.vel.multiplyScalar(.2);};});
      for(const o of live.values())if(!g.team.includes(o))o.off=true;g.seq=[];g.wait=1.6;g.st='show';g.i=0;this.next(g);},
    next(g){let n;do n=Math.floor(rand(0,g.team.length));while(g.seq.length>1&&n===g.seq.at(-1)&&n===g.seq.at(-2));g.seq.push(n);g.i=0;g.st='show';g.wait=g.seq.length>1?.7:1.4;},
    // la note attendue ; en Expert, on remonte le chant
    due(g){return g.seq[g.d>1?g.seq.length-1-g.i:g.i];},
    sing(g,n,d=.32){const l=g.team[n];l.mat.uniforms.flash.value=1.1;l.joy=.45;l.open=.4;snd.note(NOTES[n],.042);snd.note(NOTES[n]+7,.008,.01);pop('note',l.pos,1,.16);},
    step(g,dt){if(g.st==='show'){if((g.wait-=dt)<0){if(g.i<g.seq.length){this.sing(g,g.seq[g.i++]);g.wait=Math.max([.24,.17,.22][g.d],[.56,.38,.5][g.d]-g.seq.length*.03)/g.A.v;}else{g.st='play';g.i=0;say(g.d>1?'À toi, à l\'envers !':'À toi !',1.2);}}}else if(g.st==='pause'&&(g.wait-=dt)<0)this.next(g);},
    tap(g,x,y,u){if(g.st!=='play')return;const l=G.nearest(g.team,x,y,Math.max(44,u*.5),l=>l.pos);if(!l)return;const n=g.team.indexOf(l);buzz(8);if(n===this.due(g)){this.sing(g,n,.25);if(++g.i===g.seq.length){g.score=g.seq.length;g.st='pause';g.wait=.55;say(pick(['Bravo !','Parfait !','Bien joué !']),1);}}else{this.sing(g,this.due(g),.5);snd.bad();buzz(60);g.t=0;}},
    hud(g){return[(g.st==='play'?g.d>1?'À l\'envers ':'À toi ':'Écoute ')+g.seq.length];},
    result(g){return g.score?`Mémoire de ${g.score} note${g.score>1?'s':''}`:'Raté dès la première !';},
    end(g){for(const l of g.team)l.ctrl=null;},
  };
  const tmp=new V();

  /* ---------- reporter ---------- */
  const name=l=>l.f.nom||SP[l.f.sp].n;
  const photo={
    start(g){g.free||this.ask(g);this.place();document.body.classList.add('photo');document.body.classList.toggle('libre',!!g.free);},
    place(){const w=G.VW(),h=G.VH(),wide=G.lay.wide,s=Math.round(wide?Math.min(h-40,460):Math.min(w-56,h-330,460)),c=wide?{x:w/2,y:h/2}:G.toPx(new V(0,D.eye,0)),f=$('frame');this.r={left:c.x-s/2,top:c.y-s/2,right:c.x+s/2,bottom:c.y+s/2,width:s,height:s};f.style.width=f.style.height=s+'px';f.style.left=this.r.left+'px';f.style.top=this.r.top+'px';},
    rect(){return this.r;},
    ask(g){const l=swimmers();let t;const kinds=l.length>1?['duo','duo','duo','dos','haut','look']:['dos','haut','look'];do t=pick(kinds);while(t===g.last);g.last=t;this.efface(g);g.tAsk=0;const a=pick(l),b=pick(l.filter(o=>o!==a))||a,s=pick([-1,1]);
      g.want={duo:{x:`${name(a)} et ${name(b)}, côte à côte`,l:[a,b],ok:()=>{const p=G.toPx(a.pos),q=G.toPx(b.pos);return Math.hypot(p.x-q.x,p.y-q.y)<G.unit()*.78||'Ils sont trop loin l\'un de l\'autre';}},dos:{x:`${name(a)} vu de derrière le bac`,l:[a],ok:()=>U.uCamT.value.z<-1||'Passe derrière la télé !'},haut:{x:`${name(a)} vu d'en haut`,l:[a],ok:()=>pose.pitch>.42||'Penche le bac vers toi'},look:{x:`${name(a)} qui regarde à ${s<0?'gauche':'droite'}`,l:[a],ok:()=>a.look===s||'Il regarde de l\'autre côté'}}[t];
      g.want.aide={duo:'Tourne le bac pour les rapprocher à l\'image',dos:'Passe derrière la télé',haut:'Penche le bac vers toi',look:'Attends qu\'il tourne la tête'}[t];$('ask').textContent=g.want.x;},
    /* cinq secondes sans photo : les poissons demandés sont entourés, avec un conseil */
    efface(g){for(const m of g.marques||[])tank.remove(m.v,m.f);g.marques=null;},
    aide(g){g.marques=g.want.l.map(l=>({l,v:spr(icon('viseur'),.5),f:spr(icon('fleche'),.22)}));const s=document.createElement('small');s.textContent=g.want.aide;$('ask').append(s);snd.blip();},
    cerne(g){const t=U.uT.value;for(const m of g.marques){const K=SP[m.l.f.sp],p=m.l.m.position,s=Math.max(.62,Math.min(1.8,K.bas?(K.haut+K.bas)*.034:Math.max((K.w||36)*.8,(K.h||34)*.8)*.034));m.v.position.copy(p);m.v.scale.setScalar(s*(1+.05*Math.sin(t*6)));m.v.renderOrder=m.f.renderOrder=23;m.f.position.set(p.x,p.y+s*.5+.16+.05*Math.sin(t*6),p.z);}},
    step(g,dt){for(const l of g.want?g.want.l:[])if(!live.has(l.f.id)){this.ask(g);break;}if(!g.want)return;if((g.tAsk+=dt)>5&&!g.marques)this.aide(g);if(g.marques)this.cerne(g);},
    shoot(g){if(g.lock>U.uT.value)return;g.lock=U.uT.value+.5;const f=$('flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');snd.shutter();buzz(20);const r=this.rect();for(const m of g.marques||[])m.v.visible=m.f.visible=false;
      const inside=l=>{const p=G.toPx(l.pos);return p.x>r.left+10&&p.x<r.right-10&&p.y>r.top+10&&p.y<r.bottom-10;};
      if(g.free){const I=G.instants(),vu=I.montre()&&!I.e.pris&&(G.ra().on||I.e.L.every(inside)),n=swimmers().filter(l=>G.ra().on||inside(l)).map(name),R=vu?I.gagner():null,t=R?.n||(G.ra().on?'Dans ma pièce':n.length?n.slice(0,3).join(', '):'Le bac'),fini=d=>{if(!d){say('Chrome n\'a pas laissé lire la caméra : autorise-la pour garder la pièce en photo',4.5);return;}if(R)I.classer(R.k,d);G.tirage(d,t,R);};if(G.ra().xr)G.cliche(t,R?.k).then(fini);else fini(G.ra().on?G.keepRA(t,R?.k):G.keep(r,t,R?.k));return;}
      const w=g.want,out=w.l.find(l=>!inside(l)),hid=w.l.find(l=>!G.seen(l.pos,U.uCamT.value,G.hard()));const why=out?name(out)+' est hors cadre':hid?name(hid)+' est caché':w.ok();
      if(why!==true){for(const m of g.marques||[])m.v.visible=m.f.visible=true;g.t-=3;snd.bad();say(why+'. 3 secondes de moins',2);return;}
      g.score++;G.keep(r,w.x);snd.love();say('Belle photo !'+plus(g,7),1.3);this.ask(g);},
    hud(g){return g.free?['Libre','']:null;},
    end(g){this.efface(g);G.ra().sortir();document.body.classList.remove('photo','libre');},
  };
  return{...makeJeux2(G,{seul,clear,plus,gloss,once}),ici,tri,fusion,bulles,cache,festin,maree,nuit,course,echo,photo};
}
