// Mode debug : mesure les images, le processeur et la carte graphique, puis rend un rapport JSON.
// Rien ne quitte l'appareil : le rapport n'est que copié ou enregistré à la demande.
export const VERSION='2026-12-31.1';
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>a.length?sum(a)/a.length:0;
const pct=(s,p)=>s.length?s[Math.min(s.length-1,Math.floor(s.length*p))]:0;

// ctx : fonctions du jeu qui décrivent l'état courant ou le changent (voir main.js)
export function makeDebug(ctx){
  const {ren}=ctx,gl=ren.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),pool=[],wait=[];
  let on=false,t0=0,tm=0,segs=new Map(),cur=null,prev=null,ev=[],spikes=[],line=[],err=[],long=[],heap=[0,0,0],obs=null,nF=0,sample=false,sec=null,lastEv='',tour=null,report=null,bat=null,lock=null,busy=false,warm=0,hot=false,pl=null,photos=[],jeux=[],touch=[],touT=0;
  const now=()=>(performance.now()-t0)/1000,mark=(k,d='')=>{if(!on)return;lastEv=k+(d!==''?' '+d:'');if(ev.length<400)ev.push([r1(now()),k,String(d)]);};
  // ---- carte graphique : une requête par étape, une image sur trois
  function span(name,f){if(!on||!ext||!sample||busy)return f();const q=pool.pop()||gl.createQuery();busy=true;gl.beginQuery(ext.TIME_ELAPSED_EXT,q);try{return f();}finally{gl.endQuery(ext.TIME_ELAPSED_EXT);busy=false;wait.push({q,name,s:hot?cur:null,n:nF});}}
  function poll(){if(!ext||!wait.length)return;const bad=gl.getParameter(ext.GPU_DISJOINT_EXT);while(wait.length){const w=wait[0];if(!gl.getQueryParameter(w.q,gl.QUERY_RESULT_AVAILABLE)){if(wait.length>240){wait.shift();gl.deleteQuery(w.q);continue;}break;}wait.shift();const ms=gl.getQueryParameter(w.q,gl.QUERY_RESULT)/1e6;pool.push(w.q);if(bad||!w.s||ms>500)continue;const g=w.s.gpu;(g[w.name]??=[]).push(ms);if(w.s.gn!==w.n){w.s.gn=w.n;w.s.gt.push(0);}w.s.gt[w.s.gt.length-1]+=ms;}}
  const onErr=e=>{if(err.length<12)err.push([r1(now()),String(e.message||e.reason||e.type).slice(0,200)]);},onHide=()=>mark(document.hidden?'masqué':'visible');
  const names={skin:'chaîne',n:'taille',wide:'horizontal',def:'définition',q:'qualité',lvl:'niveau auto',game:'jeu',near:'gros plan',egg:'œuf',sheet:'panneau',night:'nuit',vari:'variante',fish:'poissons',sc:'scène'};
  function start(auto){if(on)return;on=true;report=null;t0=performance.now();segs=new Map();cur=prev=sec=null;ev=[];spikes=[];line=[];err=[];long=[];photos=[];jeux=[];touch=[];touT=0;nF=0;lastEv='début';const m=performance.memory;heap=[m?m.usedJSHeapSize/1e6:0,0,m?m.usedJSHeapSize/1e6:0];ren.info.autoReset=false;ren.info.reset();
    addEventListener('error',onErr);addEventListener('unhandledrejection',onErr);ren.domElement.addEventListener('webglcontextlost',onErr);document.addEventListener('visibilitychange',onHide);
    try{obs=new PerformanceObserver(l=>{for(const e of l.getEntries())if(long.length<500)long.push(e.duration);});obs.observe({type:'longtask'});}catch{obs=null;}
    navigator.getBattery?.().then(b=>{bat=b;}).catch(()=>{});navigator.wakeLock?.request('screen').then(l=>{lock=l;}).catch(()=>{});
    if(auto){tour={i:-1,t:0,list:auto,back:ctx.save()};next();}}
  function next(){const T=tour;T.i++;if(T.i>=T.list.length){stop();return;}const s=T.list[T.i];T.t=0;hot=false;ctx.set(s);}
  // appelée une fois par image : intervalle, logique, rendu (en millisecondes)
  function frame(raw,cs,cr){if(!on)return;const t=now(),i=ren.info.render,calls=i.calls,tri=i.triangles;ren.info.reset();nF++;sample=nF%3===0;poll();const s=ctx.state();
    if(prev)for(const k in names)if(s[k]!==prev[k])mark(names[k],s[k]===true?'oui':s[k]===false?'non':s[k]);
    const key=[s.skin,s.n,s.wide,s.q,s.lvl,s.def,s.vari,s.sc].join('|');if(!cur||cur.key!==key){cur=segs.get(key);if(!cur){cur={key,s:{...s},f:[],cs:[],cr:[],calls:0,tri:0,cm:0,gpu:{},gt:[],gn:-1,load:0,fish:0,sw:pl};pl=null;segs.set(key,cur);}if(!prev||prev.skin!==s.skin||prev.n!==s.n||prev.wide!==s.wide||prev.vari!==s.vari)warm=t+(s.vari?1.2:2);else if(prev.sc!==s.sc)warm=Math.max(warm,t+.35);}
    // du doigt posé à l'image qui lui répond
    if(touT){const d=performance.now()-touT;touT=0;if(d>0&&d<1000&&touch.length<900)touch.push([s.sc,d]);}
    prev={...s};hot=t>=warm;const ms=raw*1000;
    if(ms>0&&ms<1500){
      if(t<warm)cur.load=Math.max(cur.load,ms,cs+cr);
      else{cur.f.push(ms);cur.cs.push(cs);cur.cr.push(cr);cur.calls+=calls;cur.tri+=tri;cur.cm=Math.max(cur.cm,calls);cur.fish=Math.max(cur.fish,s.fish);}
      if(ms>34){spikes.push({t:r2(t),ms:r1(ms),logique:r1(cs),rendu:r1(cr),chaine:s.skin,apres:lastEv,...(t<warm?{chargement:true}:{})});if(spikes.length>120){spikes.sort((a,b)=>b.ms-a.ms);spikes.length=60;}}
    }else if(ms>=1500)mark('pause',Math.round(ms)+' ms');
    sec??={t,n:0,a:0,m:0,c:0,k:0,g:cur.gt.length,s:cur};sec.n++;sec.a+=ms;sec.m=Math.max(sec.m,ms);sec.c+=cs+cr;sec.k=calls;
    if(t-sec.t>=1){const g=sec.s===cur?avg(cur.gt.slice(sec.g)):0,m=performance.memory;if(m){const h=m.usedJSHeapSize/1e6;heap[1]=h;heap[2]=Math.max(heap[2],h);}const row=[Math.round(t),r1(sec.n*1000/sec.a),r1(sec.m),r1(sec.c/sec.n),r1(g),sec.k,r2(s.def)];line.push(row);if(line.length>480)line=line.filter((_,i)=>i%2);ctx.panel({t,fps:row[1],worst:row[2],cs:avg(cur.cs.slice(-60)),cr:avg(cur.cr.slice(-60)),gpu:ext?g:null,calls,tri,s,tour:tour&&{i:tour.i+1,n:tour.list.length,name:tour.list[tour.i].nom}});sec=null;}
    if(tour){tour.t+=Math.min(raw,.5);ctx.look(t);if(tour.t>tour.list[tour.i].s)next();}}
  const pack=c=>{const f=[...c.f].sort((a,b)=>a-b),T=sum(f),n=f.length,lo=f.slice(Math.floor(n*.99)),b=a=>{const s=[...a].sort((x,y)=>x-y);return{moy:r1(avg(s)),p95:r1(pct(s,.95))};},g={};for(const k in c.gpu)if(c.gpu[k].length>2||c.gt.length<4)g[k]=r2(avg(c.gpu[k]));
    return{scene:c.s.sc,chaine:c.s.skin,taille:c.s.n,format:c.s.wide?'horizontal':'vertical',qualite:c.s.q,niveau:c.s.lvl,definition:r2(c.s.def),...(c.s.vari?{variante:c.s.vari}:{}),secondes:r1(T/1000),images:n,fps:n?r1(n*1000/T):0,fps_1pc_bas:lo.length?r1(1000/avg(lo)):0,ms:{mediane:r1(pct(f,.5)),p95:r1(pct(f,.95)),p99:r1(pct(f,.99)),max:r1(f[n-1]||0)},images_lentes:{plus_de_20ms:f.filter(x=>x>20).length,plus_de_33ms:f.filter(x=>x>34).length,plus_de_50ms:f.filter(x=>x>51).length,plus_de_100ms:f.filter(x=>x>101).length},cpu_ms:{logique:b(c.cs),rendu:b(c.cr)},gpu_ms:c.gt.length?{total:r1(avg(c.gt)),...g}:null,appels:{moy:Math.round(c.calls/Math.max(1,n)),max:c.cm},triangles:Math.round(c.tri/Math.max(1,n)),poissons:c.fish,pire_image_au_chargement_ms:r1(c.load),...(c.sw?{premiere_visite:c.sw}:{})};};
  function stop(){if(!on)return report;const dur=now();poll();on=false;ren.info.autoReset=true;removeEventListener('error',onErr);removeEventListener('unhandledrejection',onErr);ren.domElement.removeEventListener('webglcontextlost',onErr);document.removeEventListener('visibilitychange',onHide);obs?.disconnect();lock?.release?.().catch?.(()=>{});lock=null;
    const S=[...segs.values()].filter(c=>c.f.length>5),all=S.filter(c=>!c.s.vari).flatMap(c=>c.f).sort((a,b)=>a-b),lo=all.slice(Math.floor(all.length*.99)),di=gl.getExtension('WEBGL_debug_renderer_info'),wasTour=!!tour,st=ctx.state();
    // cadence de l'écran : l'intervalle le plus court qui revient souvent
    const hz=all.length?1000/pct(all,.08):0,rate=[60,72,75,90,120,144].find(x=>Math.abs(x-hz)<x*.07)||Math.round(hz);
    // une ligne par scène : aquarium, menu, chaque jeu, photo, pièce, quel que soit le réglage d'image du moment
    const scenes=[...new Set(S.map(c=>c.s.sc))].map(sc=>{const L=S.filter(c=>c.s.sc===sc),f=L.flatMap(c=>c.f).sort((a,b)=>a-b),n=f.length,T=sum(f),lo=f.slice(Math.floor(n*.99)),g=L.flatMap(c=>c.gt),d=touch.filter(x=>x[0]===sc).map(x=>x[1]).sort((a,b)=>a-b);return{scene:sc,secondes:r1(T/1000),fps:r1(n*1000/T),fps_1pc_bas:lo.length?r1(1000/avg(lo)):0,pire_ms:r1(f[n-1]),plus_de_33ms:f.filter(x=>x>34).length,cpu_ms:r1(avg(L.flatMap(c=>c.cs))+avg(L.flatMap(c=>c.cr))),gpu_ms:g.length?r1(avg(g)):null,appels:Math.round(sum(L.map(c=>c.calls))/n),triangles:Math.round(sum(L.map(c=>c.tri))/n),niveaux:[...new Set(L.map(c=>c.s.lvl))],toucher_ms:d.length?{nombre:d.length,moy:r1(avg(d)),p95:r1(pct(d,.95))}:null};});
    report={outil:'Aquarium de poche',format:2,version:VERSION,date:new Date().toISOString(),type:wasTour?tour.list.some(l=>l.jeu)?'test des jeux'+(tour.i<tour.list.length?' (interrompu)':''):'test automatique'+(tour.i<tour.list.length?' (interrompu)':''):'manuel',duree_s:r1(dur),
      appareil:{navigateur:navigator.userAgent,gpu:di?gl.getParameter(di.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),coeurs:navigator.hardwareConcurrency||null,memoire_go:navigator.deviceMemory||null,ecran:[screen.width,screen.height],fenetre:[innerWidth,innerHeight],densite:r2(devicePixelRatio||1),cadence_estimee_hz:rate>=24?rate:null,installe:matchMedia('(display-mode: standalone)').matches||!!navigator.standalone,hote:window.claude?'claude':location.hostname,batterie:bat?{niveau:Math.round(bat.level*100),en_charge:bat.charging}:null,mesure_gpu:!!ext},
      reglages:ctx.info(),
      resume:{fps:all.length?r1(all.length*1000/sum(all)):0,fps_1pc_bas:lo.length?r1(1000/avg(lo)):0,images:all.length,images_plus_de_33ms:all.filter(x=>x>34).length,taches_longues:{nombre:long.length,max_ms:Math.round(Math.max(0,...long)),total_ms:Math.round(sum(long))},memoire_js_mo:heap[0]?{debut:Math.round(heap[0]),fin:Math.round(heap[1]||heap[0]),max:Math.round(heap[2])}:null,geometries:ren.info.memory.geometries,textures:ren.info.memory.textures,programmes:ren.info.programs?.length||0,poissons:st.fish},
      scenes,jeux,photos,piece:ctx.piece(),
      segments:S.map(pack),a_coups:spikes.sort((a,b)=>b.ms-a.ms).slice(0,30),evenements:ev.slice(0,200),chronologie:{colonnes:['t_s','fps','pire_ms','cpu_ms','gpu_ms','appels','definition'],valeurs:line.length>240?line.filter((_,i)=>i%2):line},erreurs:err};
    if(tour){const b=tour.back;tour=null;ctx.restore(b);}for(const w of wait.splice(0))gl.deleteQuery(w.q);ctx.done(report);return report;}
  return{get on(){return on;},get tour(){return !!tour;},get report(){return report;},start,stop,frame,span,mark,
    // une photo : combien de temps pour dessiner, relire, fabriquer l'image ; o en millisecondes
    photo(o){if(!on||photos.length>80)return;const q={t:r1(now()),scene:ctx.state().sc};let T=0;for(const k in o)if(k.endsWith('_ms')){q[k]=r1(o[k]);T+=o[k];}else if(o[k]!==false)q[k]=o[k];q.total_ms=r1(T);photos.push(q);mark('photo',Math.round(T)+' ms');},
    jeu(o){if(on&&jeux.length<80)jeux.push({t:r1(now()),...o});},toucher(t){if(on&&!touT)touT=t;},
    load(o){if(on){pl=o;mark('chargement',o.total_ms+' ms, gel '+o.gel_max_ms+' ms');}}};
}
