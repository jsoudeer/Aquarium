// Jeu jouable hors ligne : réseau d'abord (toujours la dernière version), copie locale sinon.
// Changer VERSION si la liste de fichiers change.
const VERSION='aquarium-13';
const FILES=[
 "./",
 "manifest.webmanifest",
 "accessoires.js",
 "art.js",
 "carnet.js",
 "coach.js",
 "conseils.js",
 "especes.js",
 "evenements.js",
 "formes.js",
 "vie.js",
 "atelier.js",
 "debug.js",
 "decor.js",
 "effets.js",
 "grand.js",
 "grille.js",
 "instants.js",
 "jeux.js",
 "jeux2.js",
 "main.js",
 "matieres.js",
 "mondes.js",
 "natifs.js",
 "objets.js",
 "pose.js",
 "post.js",
 "ra.js",
 "sauvegarde.js",
 "sons.js",
 "tele.js",
 "vendor/three/three.module.min.js",
 "vendor/three/addons/postprocessing/EffectComposer.js",
 "vendor/three/addons/postprocessing/MaskPass.js",
 "vendor/three/addons/postprocessing/OutputPass.js",
 "vendor/three/addons/postprocessing/Pass.js",
 "vendor/three/addons/postprocessing/RenderPass.js",
 "vendor/three/addons/postprocessing/ShaderPass.js",
 "vendor/three/addons/postprocessing/UnrealBloomPass.js",
 "vendor/three/addons/shaders/CopyShader.js",
 "vendor/three/addons/shaders/LuminosityHighPassShader.js",
 "vendor/three/addons/shaders/OutputShader.js",
 "vendor/three/addons/utils/BufferGeometryUtils.js",
 "vendor/three/addons/geometries/RoundedBoxGeometry.js",
 "vendor/fonts/fonts.css",
 "vendor/fonts/fredoka-latin-400-normal.woff2",
 "vendor/fonts/fredoka-latin-500-normal.woff2",
 "vendor/fonts/fredoka-latin-600-normal.woff2",
 "vendor/fonts/pixelify-sans-latin-400-normal.woff2",
 "vendor/fonts/pixelify-sans-latin-500-normal.woff2",
 "vendor/fonts/pixelify-sans-latin-600-normal.woff2",
 "vignettes/debout.webp",
 "vignettes/couche.webp",
 "icons/icon-192.png",
 "icons/icon-512.png"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('aquarium-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSION),hit=()=>c.match(r,{ignoreSearch:true});
    if(u.pathname.includes('/vendor/')){const h=await hit();if(h)return h;}
    try{const n=await fetch(r.url,{cache:'no-cache'});if(n.ok)c.put(r,n.clone());return n;}
    catch(x){const h=await hit()||(r.mode==='navigate'&&await c.match('./'));if(h)return h;throw x;}
  })());
});
