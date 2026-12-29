// Mode posé : l'aquarium vit tout seul et ne réclame rien. En plein écran sur une table de nuit, ou dans une petite fenêtre
// qui reste au-dessus des autres, comme les gadgets de bureau des années 2000 (Chrome, Edge et Firefox récents, sur ordinateur).
export function makePose(G){
  const{$,el}=G,S=()=>G.S(),o={on:false,win:null},H=$('horloge'),X=$('sortir');let veille=null,tic=0,sortT=0,plein=false;
  const souris=matchMedia('(hover:hover) and (pointer:fine)').matches;
  o.flottante=!window.claude&&'documentPictureInPicture'in window;o.petite=!window.claude&&!o.flottante&&souris;
  const deux=n=>String(n).padStart(2,'0');
  const dire=()=>{const d=new Date();H.hidden=!o.on||S().poseH===false;H.firstElementChild.textContent=deux(d.getHours())+':'+deux(d.getMinutes());H.lastElementChild.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});};
  // l'écran reste allumé tant que l'aquarium est posé
  const garder=async()=>{try{veille=await navigator.wakeLock?.request('screen');}catch{}};
  document.addEventListener('visibilitychange',()=>{if(o.on&&!document.hidden)garder();});
  // la lampe suit l'heure : éteinte de 22 h à 7 h, les poissons lumineux prennent le relais
  o.nuit=()=>{const h=o.heure??new Date().getHours();return S().poseL!==false&&(h>=22||h<7);};
  function entrer(){if(o.on)return;o.on=true;G.debut();document.body.classList.add('posee');dire();tic=setInterval(dire,4000);G.taille();}
  o.quitter=()=>{if(!o.on)return;o.on=false;clearInterval(tic);clearTimeout(sortT);X.hidden=H.hidden=true;document.body.classList.remove('posee');try{veille?.release();}catch{}veille=null;if(plein){plein=false;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}if(o.win){const w=o.win;o.win=null;w.close();}G.fin();G.taille();};
  o.plein=(auto)=>{if(!auto&&!window.claude&&!souris)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>{plein=true;}).catch(()=>{});entrer();garder();o.montrer();};
  document.addEventListener('fullscreenchange',()=>{if(plein&&!document.fullscreenElement){plein=false;o.quitter();}});
  // un toucher réveille la croix quelques secondes
  o.montrer=()=>{if(!o.on||o.win)return;X.hidden=false;clearTimeout(sortT);sortT=setTimeout(()=>{X.hidden=true;},4200);};
  X.onclick=()=>o.quitter();
  /* ---- la petite fenêtre toujours au-dessus ---- */
  o.flotter=async()=>{let w;try{w=await documentPictureInPicture.requestWindow({width:340,height:400});}catch{G.say('La petite fenêtre n\'a pas pu s\'ouvrir',3.5);return;}
    const st=w.document.createElement('style');st.textContent='html,body{margin:0;height:100%;overflow:hidden;background:#101418}canvas{position:fixed;inset:0;touch-action:none}#horloge{position:fixed;left:0;right:0;bottom:8px;text-align:center;color:#fff;font:600 20px/1.1 ui-rounded,"Segoe UI",system-ui,sans-serif;text-shadow:0 1px 4px #000a;pointer-events:none}#horloge b{display:block}#horloge span{font-size:12px;font-weight:500;opacity:.85}[hidden]{display:none!important}';
    w.document.head.append(st);w.document.title='Aquarium de poche';w.document.body.append(el,H);o.win=w;document.body.classList.add('dehors');entrer();G.relancer();G.taille();
    w.addEventListener('resize',()=>G.taille());w.addEventListener('pagehide',()=>{o.win=null;$('stage').append(el);$('app').append(H);document.body.classList.remove('dehors');G.relancer();o.quitter();G.taille();},{once:true});};
  // navigateurs sans fenêtre flottante : une petite fenêtre ordinaire, qui regarde la partie sans l'enregistrer
  o.ouvrirPetite=()=>{const w=window.open('./?pose=2','aquarium-pose','popup,width=360,height=430');if(!w)G.say('Le navigateur a bloqué la petite fenêtre',3.5);};
  o.page=(h,sw,draw)=>[h('p',{textContent:'Les poissons nagent, s\'approchent de la vitre et dorment la nuit, sans rien réclamer. Personne ne s\'en va.'}),
    h('button',{cls:'plain go',textContent:'Poser l\'aquarium ici',on:()=>o.plein()}),
    o.flottante&&h('button',{cls:'plain',textContent:'Petite fenêtre au-dessus des autres',on:()=>{G.fermer();o.flotter();}}),
    o.petite&&h('button',{cls:'plain',textContent:'Dans une petite fenêtre',on:()=>{G.fermer();o.ouvrirPetite();}}),
    sw('Horloge','L\'heure et la date, sous l\'aquarium',S().poseH!==false,()=>{S().poseH=S().poseH===false;}),
    sw('Lumière selon l\'heure','La lampe s\'éteint de 22 h à 7 h',S().poseL!==false,()=>{S().poseL=S().poseL===false;}),
    window.claude?h('p',{textContent:'La petite fenêtre au-dessus des autres existe sur le site, avec un ordinateur.'}):!souris&&h('p',{textContent:'L\'écran reste allumé. Touche-le pour voir la croix. Sur ordinateur, il peut aussi vivre dans une petite fenêtre au-dessus des autres.'})];
  return o;
}
