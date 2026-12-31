// Une partie tient dans un texte : on la copie, on la range dans un fichier, on la reprend ailleurs, et on fusionne deux appareils sans rien perdre.
import {base,EVO} from './art.js';
// ce qui reste propre à l'appareil : la qualité d'image, l'écran, les capteurs
export const LOCAL=['q','auto','autoM','autoV','autoT','land','fps','mvt','ui','vois','aide','vis','nuage','app','essai'];
export const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
/* ---- le grand livre : ce que chaque appareil a gagné et dépensé, à part. Deux copies d'une même partie se réunissent sans rien compter deux fois ---- */
const SUIVIS=S=>{const o={coins:S.coins|0,egg:S.egg|0,algue:S.algue|0};for(const k of['treats','bon','sv'])for(const q in S[k]||{})o[k+'.'+q]=S[k][q]|0;return o;},
  totaux=L=>{const t={};for(const d in L)for(const k in L[d])t[k]=(t[k]||0)+L[d][k][0]-L[d][k][1];return t;};
export function tenirLivre(S){const v=SUIVIS(S);if(!S.livre){S.livre={vieux:Object.fromEntries(Object.entries(v).filter(([,n])=>n).map(([k,n])=>[k,[n,0]]))};return;}
  const t=totaux(S.livre),moi=S.app||'moi';for(const k of new Set([...Object.keys(v),...Object.keys(t)])){const d=(v[k]||0)-(t[k]||0);if(!d)continue;const e=(S.livre[moi]??={})[k]??=[0,0];e[d>0?0:1]+=Math.abs(d);}}
// ce qui a quitté la partie pour de bon : un poisson confié, un œuf éclos. Une vieille copie ne peut pas le ramener
export const cle=f=>f.u||'i'+f.id+':'+base(f.sp),finir=(S,k)=>{S.fini=[...(S.fini||[]),k].slice(-600);};
/* ---- texte ---- */
const empreinte=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}return(h>>>0).toString(36);};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const deb64=t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;};
const passe=async(u,F)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new F('gzip'))).arrayBuffer());
export const propre=S=>{const o={...S};for(const k of LOCAL)delete o[k];return o;};
export async function emballer(S){tenirLivre(S);const j=new TextEncoder().encode(JSON.stringify(propre(S))),z=typeof CompressionStream!=='undefined',t=b64(z?await passe(j,CompressionStream):j);return`AQ${z?1:0}.${empreinte(t)}.${t}`;}
export async function deballer(txt){const m=/AQ([01])\.([0-9a-z]+)\.([\w-]+)/.exec(String(txt).replace(/\s+/g,''));if(!m)throw new Error('Ce texte n\'est pas une partie d\'aquarium.');if(empreinte(m[3])!==m[2])throw new Error('La copie est incomplète : reprends-la en entier.');
  let S;try{let u=deb64(m[3]);if(m[1]==='1')u=await passe(u,DecompressionStream);S=JSON.parse(new TextDecoder().decode(u));}catch{throw new Error('Cette partie est illisible.');}
  if(!S||!Array.isArray(S.fish)||!S.fish.length||!Array.isArray(S.owned))throw new Error('Cette partie est vide.');if((S.v|0)>7)throw new Error('Cette partie vient d\'une version plus récente du jeu.');return S;}
export const resume=S=>({poissons:S.fish.length,especes:S.owned.filter(i=>i<EVO).length,evolues:S.owned.filter(i=>i>=EVO).length,pieces:S.coins|0,xp:S.xp|0,bacs:(S.mo||[]).length,t:S.vu||0});
/* ---- fusion : la plus récente sert de base, et on garde le meilleur des deux. Rien ne se perd, et l'ordre ne compte pas ---- */
const mx=(a,b)=>Math.max(a||0,b||0),union=(a,b)=>[...new Set([...(a||[]),...(b||[])])],
  meilleur=(a,b,f=mx)=>{const o={...(a||{})};for(const k in b||{})o[k]=k in o?f(o[k],b[k]):b[k];return o;},ou=(a,b)=>(a|0)|(b|0);
function poisson(a,b){if(a.sp>=EVO!==b.sp>=EVO){if(a.sp<EVO)a={...a,sp:b.sp,pr:b.pr,ep:0};else b={...b,pr:undefined,ep:0};}const o={...b,...a};if(a.pr||b.pr)o.pr=a.sp===b.sp?meilleur(a.pr,b.pr):a.pr;o.adult=!!(a.adult||b.adult);for(const k of['love','ep','dc','et'])if(a[k]||b[k])o[k]=mx(a[k],b[k]);if(a.tn||b.tn)o.tn=ou(a.tn,b.tn);if(a.vo||b.vo)o.vo=meilleur(a.vo,b.vo);return o;}
export function fusion(x,y){x=structuredClone(x);y=structuredClone(y);for(const q of[x,y])if(q.app||!q.livre)tenirLivre(q);const[a,b]=(x.vu||0)>=(y.vu||0)?[x,y]:[y,x],o={...b,...a};
  const livre=o.livre={};for(const L of[a.livre,b.livre])for(const d in L)for(const k in L[d]){const e=(livre[d]??={})[k]??=[0,0];e[0]=mx(e[0],L[d][k][0]);e[1]=mx(e[1],L[d][k][1]);}
  const fini=new Set(union(a.fini,b.fini));if(fini.size)o.fini=[...fini].slice(-600);
  for(const k of['xp','size','unions','evos','next','rate0'])if(k in a||k in b)o[k]=mx(a[k],b[k]);
  for(const k of['owned','acc','mo'])o[k]=union(a[k],b[k]);
  for(const k of['best','ins'])if(a[k]||b[k])o[k]=meilleur(a[k],b[k]);
  for(const k of['mot','ten','tro'])if(a[k]||b[k])o[k]=meilleur(a[k],b[k],ou);
  for(const k of['obj','dor','oc','duos','tips','su','reg','vuj'])if(a[k]||b[k])o[k]=meilleur(a[k],b[k],(p,q)=>p===true||q===true?true:mx(p,q)||p||q);
  {const t=totaux(livre);for(const k of['treats','bon','sv'])if(a[k]||b[k])o[k]={};for(const k in t){const n=Math.max(0,t[k]),[p,q]=k.split('.');if(q)(o[p]??={})[q]=n;else o[p]=n;}o.egg??=0;o.coins??=0;}
  // les poissons : le même animal des deux côtés garde ses progrès, un nouveau venu reçoit un numéro libre
  const L=a.fish.map(f=>({...f})),vus=new Map(L.map(f=>[cle(f),f])),pris=new Set(L.map(f=>f.id)),num=new Map();let next=mx(a.next,b.next);const neuf=()=>{while(pris.has(next))next++;return next++;};
  for(const f of b.fish){const m=vus.get(cle(f));if(m){Object.assign(m,poisson(m,f));num.set(f.id,m.id);continue;}const n={...f};if(pris.has(n.id))n.id=neuf();n.shown=false;pris.add(n.id);num.set(f.id,n.id);vus.set(cle(n),n);L.push(n);}
  {const R=L.filter(f=>!fini.has(cle(f)));
    // deux jumeaux réunis à l'envers sur chaque appareil : chacun a effacé celui de l'autre. L'espèce nageait des deux côtés, elle reste, sous un numéro neuf
    const la=l=>new Set(l.map(f=>base(f.sp))),r=la(R),q=la(b.fish);for(const i of la(a.fish))if(q.has(i)&&!r.has(i)){const J=L.filter(f=>base(f.sp)===i).sort((x,y)=>cle(x)<cle(y)?-1:1),f=J.slice(1).reduce(poisson,J[0]);R.push({...f,shown:J.some(x=>x.shown),u:cle(J[0])+'*'});}
    if(R.length>=2)L.splice(0,L.length,...R);}
  o.fish=L;o.next=Math.max(next,...L.map(f=>f.id+1));
  // l'amitié suit les nouveaux numéros
  const lb={};for(const k in b.liens||{}){const[p,q]=k.split('-').map(i=>num.get(+i));if(p&&q)lb[p<q?p+'-'+q:q+'-'+p]=b.liens[k];}o.liens=meilleur(a.liens,lb);
  // celui qui est parti d'un côté mais nage encore de l'autre est resté
  const loin=new Map();for(const q of[...(a.loin||[]),...(b.loin||[])]){const k=cle(q.f);if(!vus.has(k)&&!loin.has(k))loin.set(k,q);}o.loin=[...loin.values()].map(q=>{const f={...q.f};if(pris.has(f.id))f.id=neuf();pris.add(f.id);return{...q,f};});o.next=Math.max(o.next,next);
  // trois nids au plus : un œuf en trop devient un œuf offert
  const nids=new Map();for(const n of[...(a.nids||[]),...(b.nids||[])].filter(n=>!fini.has('n'+n.t0)))nids.set(n.t0+':'+n.sp,n);const N=[...nids.values()].sort((p,q)=>p.t0+p.d-q.t0-q.d);if(N.length||o.nids)o.nids=N.slice(0,3);if(N.length>3)o.egg=(o.egg||0)+N.length-3;
  if(a.day&&b.day&&a.day.d===b.day.d)o.day={...a.day,m:a.day.m.map(m=>{const q=b.day.m.find(z=>z.k===m.k);return q?{k:m.k,p:mx(m.p,q.p),ok:!!(m.ok||q.ok)}:m;})};
  o.pending=[a.pending,b.pending].find(p=>p&&!(p.u&&(fini.has(p.u)||vus.has(p.u))))||null;o.vu=mx(a.vu,b.vu);return o;}
/* ---- nuage : n'importe quel endroit qui sait lire et écrire un petit objet {t texte, n numéro de version, a appareil, d date} ---- */
// lire() rend l'objet ou null ; ecrire(o, attendu) échoue si quelqu'un a écrit entre-temps
export function makeNuage({lire,ecrire,S,reprendre,etat,cle:K}){
  const o={actif:false,occupe:false,dernier:0,erreur:''};let vu=0;try{vu=+localStorage.getItem(K)||0;}catch{}
  const noter=n=>{vu=n;try{localStorage.setItem(K,n);}catch{}};let hache='';
  o.synchro=async(force)=>{if(o.occupe||!o.actif)return false;o.occupe=true;etat?.();let ok=false;
    try{const r=await lire(),n=r?.n|0;
      // un autre appareil a joué depuis la dernière fois : on fusionne avant d'écrire
      if(r&&n!==vu&&r.a!==S().app){tenirLivre(S());const f=fusion(propre(S()),await deballer(r.t));reprendre(f);}
      const t=await emballer({...S(),vu:0}),h=empreinte(t);if(force||h!==hache||n!==vu){await ecrire({t:await emballer(S()),n:n+1,a:S().app,d:Date.now()},n);noter(n+1);hache=h;}
      o.dernier=Date.now();o.erreur='';ok=true;}
    catch(e){o.erreur=e?.message||'Pas de réponse';}finally{o.occupe=false;etat?.();}return ok;};
  return o;}
/* ---- les endroits où ranger la partie ---- */
// dans Claude : l'espace privé de la personne connectée, commun à tous ses appareils
export async function rangeClaude(){try{const c=window.claude;if(!c?.use)return null;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return null;const id=await user.id();if(!id)return null;const d=db.doc('data/users/'+id+'/partie');
  return{lire:async()=>{const s=await d.get();if(!s.exists){if(s.metadata?.fromCache)throw new Error('Pas de réseau');return null;}return s.data();},ecrire:o=>d.set(o)};}catch{return null;}}
// sur le site et dans l'appli : un petit serveur (serveur/nuage.js). La partie est chiffrée avant de partir ; le code de partie en est la seule clé
const ALPHA='ABCDEFGHJKMNPQRSTVWXYZ23456789';export const nouveauCode=()=>{const u=crypto.getRandomValues(new Uint8Array(12));return[...u].map((x,i)=>(i&&i%4===0?'-':'')+ALPHA[x%30]).join('');},codeNet=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,'');
export async function rangeServeur(url,code){const net=codeNet(code);if(net.length!==12)throw new Error('Le code a douze caractères.');const te=new TextEncoder(),k0=await crypto.subtle.importKey('raw',te.encode(net),'PBKDF2',false,['deriveBits']),bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:te.encode('aquarium-poche'),iterations:210000,hash:'SHA-256'},k0,512)),
    id=[...bits.slice(0,32)].map(x=>x.toString(16).padStart(2,'0')).join(''),k=await crypto.subtle.importKey('raw',bits.slice(32),'AES-GCM',false,['encrypt','decrypt']),lien=url.replace(/\/$/,'')+'/p/'+id;
  return{lire:async()=>{const r=await fetch(lien,{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw new Error('Le serveur ne répond pas');const o=await r.json(),u=deb64(o.t),j=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12));return{...JSON.parse(new TextDecoder().decode(j)),n:o.n};},
    ecrire:async(o,avant)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),{n,...reste}=o,c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify(reste)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);
      const r=await fetch(lien,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({n,avant,t:b64(u)})});if(r.status===409)throw new Error('Un autre appareil vient d\'écrire, on recommence dans un instant');if(!r.ok)throw new Error('Le serveur a refusé la sauvegarde');},
    effacer:async()=>{await fetch(lien,{method:'DELETE'});}};}
