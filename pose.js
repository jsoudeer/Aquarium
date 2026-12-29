// Mode posé : l'aquarium vit tout seul et ne réclame rien. En plein écran sur une table de nuit, ou dans une petite fenêtre
// qui reste au-dessus des autres (Chrome, Edge et Firefox récents, sur ordinateur). Installée depuis l'appli Claude, la page va plus loin :
// l'aquarium se pose sur le bureau sans cadre ni fond, comme les gadgets des années 2000.
export function makePose(G){
  const{$,el}=G,S=()=>G.S(),o={on:false,win:null,bureau:false},H=$('horloge'),X=$('sortir');let veille=null,tic=0,sortT=0,plein=false;
  const souris=matchMedia('(hover:hover) and (pointer:fine)').matches;
  o.flottante=!window.claude&&'documentPictureInPicture'in window;o.petite=!window.claude&&!o.flottante&&souris;
  const deux=n=>String(n).padStart(2,'0');
  const dire=()=>{const d=new Date();H.hidden=!o.on||o.bureau||S().poseH===false;H.firstElementChild.textContent=deux(d.getHours())+':'+deux(d.getMinutes());H.lastElementChild.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});};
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
  o.montrer=()=>{if(!o.on||o.win||o.bureau)return;X.hidden=false;clearTimeout(sortT);sortT=setTimeout(()=>{X.hidden=true;},4200);};
  X.onclick=()=>o.quitter();
  /* ---- la petite fenêtre toujours au-dessus ---- */
  o.flotter=async()=>{let w;try{w=await documentPictureInPicture.requestWindow({width:340,height:400});}catch{G.say('La petite fenêtre n\'a pas pu s\'ouvrir',3.5);return;}
    const st=w.document.createElement('style');st.textContent='html,body{margin:0;height:100%;overflow:hidden;background:#101418}canvas{position:fixed;inset:0;touch-action:none}#horloge{position:fixed;left:0;right:0;bottom:8px;text-align:center;color:#fff;font:600 20px/1.1 ui-rounded,"Segoe UI",system-ui,sans-serif;text-shadow:0 1px 4px #000a;pointer-events:none}#horloge b{display:block}#horloge span{font-size:12px;font-weight:500;opacity:.85}[hidden]{display:none!important}';
    w.document.head.append(st);w.document.title='Aquarium de poche';w.document.body.append(el,H);o.win=w;document.body.classList.add('dehors');entrer();G.relancer();G.taille();
    w.addEventListener('resize',()=>G.taille());w.addEventListener('pagehide',()=>{o.win=null;$('stage').append(el);$('app').append(H);document.body.classList.remove('dehors');G.relancer();o.quitter();G.taille();},{once:true});};
  // navigateurs sans fenêtre flottante : une petite fenêtre ordinaire, qui regarde la partie sans l'enregistrer
  o.ouvrirPetite=()=>{const w=window.open('./?pose=2','aquarium-pose','popup,width=360,height=430');if(!w)G.say('Le navigateur a bloqué la petite fenêtre',3.5);};
  /* ---- posé sur le bureau, dans l'appli installée depuis Claude ---- */
  let api=null,etat='';const CLE=G.cle+'-bureau',note=v=>{try{v?localStorage.setItem(CLE,'1'):localStorage.removeItem(CLE);}catch{}},TAILLES=[[250,310],[340,425],[470,590]];
  const mesure=()=>{const[l,a]=TAILLES[S().poseT??1]||TAILLES[1];return G.large()?{width:Math.round(l*1.55),height:Math.round(a*.92)}:{width:l,height:a};};
  // la page se recharge dans sa nouvelle fenêtre : une marque dit au démarrage comment s'habiller
  const change=async(opts,pose)=>{G.save();note(pose);try{const r=await api.window.setOptions(opts);if(r?.applied==='next_open')G.say('Ferme l\'appli et rouvre-la : ce sera fait',5);return true;}
    catch(e){note(!pose);G.say(/^EPERM/.test(e?.message)?'Il faut accepter la fenêtre flottante':'Impossible de détacher l\'aquarium ici',4);return false;}};
  o.surBureau=()=>change({frame:false,transparent:true,alwaysOnTop:true,hasShadow:false,dragHeight:0,...mesure()},true);
  o.auJeu=()=>change({width:460,height:820},false);
  const detacher=()=>{if(o.bureau)return;o.bureau=true;G.clair(true);document.body.classList.add('bureau');entrer();G.taille();};
  const rattacher=()=>{if(!o.bureau)return;o.quitter();o.bureau=false;G.clair(false);document.body.classList.remove('bureau');G.taille();};
  const icone=()=>{const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(i,0,0,192,192);api.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{});}catch{}};i.src='icons/icon-192.png';};
  o.brancher=async()=>{let marque=false;try{marque=localStorage.getItem(CLE)==='1';}catch{}if(!window.claude?.use||!souris)return;if(marque)detacher();
    let d=null;try{d=await window.claude.use('desktop');}catch{}
    if(d?.window){api=d;icone();let a={};try{a=(await d.window.getOptions()).applied||{};}catch{}a.transparent?detacher():rattacher();if(marque!==!!a.transparent)note(a.transparent);}
    else{if(marque){note(false);rattacher();}etat=await d?.install?.state?.().catch(()=>'')||'';o.pose=d?.install;}
    G.ouverte();};
  $('b-taille').onclick=async()=>{S().poseT=((S().poseT??1)+1)%3;G.save();try{await api.window.place({pin:'bottom_right',...mesure()});}catch{}};
  $('b-retour').onclick=()=>o.auJeu();
  const installer=(h)=>api?h('button',{cls:'plain',textContent:'Poser sur le bureau, sans cadre',on:()=>o.surBureau()}):etat==='available'?h('button',{cls:'plain',textContent:'Installer sur cet ordinateur',on:()=>o.pose.request().then(r=>{if(r==='installed'){etat='installed';G.ouverte();}}).catch(()=>{})}):etat==='installed'&&o.pose.open?h('button',{cls:'plain',textContent:'Ouvrir l\'appli installée',on:()=>o.pose.open().catch(()=>{})}):null;
  const aide=()=>api?'Sans cadre ni fond, au-dessus des autres fenêtres. Passe la souris en haut de la télé pour la déplacer, changer sa taille ou revenir au jeu.':/^(available|installed)$/.test(etat)?'L\'appli installée peut poser l\'aquarium sur le bureau, sans cadre ni fond.':souris?'Dans l\'appli Claude pour ordinateur, cette page s\'installe et l\'aquarium se pose sur le bureau, sans cadre ni fond.':'L\'écran reste allumé. Sur ordinateur, dans l\'appli Claude, l\'aquarium se pose sur le bureau, sans cadre ni fond.';
  o.page=(h,sw,draw)=>[h('p',{textContent:'Les poissons nagent, s\'approchent de la vitre et dorment la nuit, sans rien réclamer. Personne ne s\'en va.'}),
    h('button',{cls:'plain go',textContent:'Poser l\'aquarium ici',on:()=>o.plein()}),
    window.claude&&installer(h),
    o.flottante&&h('button',{cls:'plain',textContent:'Petite fenêtre au-dessus des autres',on:()=>{G.fermer();o.flotter();}}),
    o.petite&&h('button',{cls:'plain',textContent:'Dans une petite fenêtre',on:()=>{G.fermer();o.ouvrirPetite();}}),
    sw('Horloge','L\'heure et la date, sous l\'aquarium',S().poseH!==false,()=>{S().poseH=S().poseH===false;}),
    sw('Lumière selon l\'heure','La lampe s\'éteint de 22 h à 7 h',S().poseL!==false,()=>{S().poseL=S().poseL===false;}),
    window.claude?h('p',{textContent:aide()}):!souris&&h('p',{textContent:'L\'écran reste allumé. Touche-le pour voir la croix. Sur ordinateur, il peut aussi vivre dans une petite fenêtre au-dessus des autres.'})];
  return o;
}
