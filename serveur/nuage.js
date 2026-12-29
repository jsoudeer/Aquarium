// Sauvegarde en ligne d'Aquarium de poche : un Worker Cloudflare et une base D1.
// Le serveur ne connaît ni le code de partie ni son contenu : il range un texte chiffré sous un identifiant de 64 caractères.
// Aucun compte, aucun nom, aucune adresse : rien à demander aux enfants.
const TAILLE=60000,OUBLI=400*864e5; // une partie pèse quelques kilo-octets ; oubliée après 400 jours sans visite
export default{
  async fetch(req,env){
    const cors={'access-control-allow-origin':env.SITE||'*','access-control-allow-methods':'GET,PUT,DELETE,OPTIONS','access-control-allow-headers':'content-type','cache-control':'no-store'},rep=(c,o)=>new Response(o?JSON.stringify(o):null,{status:c,headers:{...cors,'content-type':'application/json'}});
    if(req.method==='OPTIONS')return rep(204);
    const id=/^\/p\/([0-9a-f]{64})$/.exec(new URL(req.url).pathname)?.[1];if(!id)return rep(404);
    if(req.method==='GET'){const r=await env.DB.prepare('SELECT n,t FROM parties WHERE id=?').bind(id).first();return r?rep(200,r):rep(404);}
    if(req.method==='PUT'){let o;try{o=await req.json();}catch{return rep(400);}
      if(typeof o?.t!=='string'||!o.t||o.t.length>TAILLE||!Number.isInteger(o.n)||o.n<1||o.n!==(o.avant|0)+1)return rep(400);
      // on n'écrit que si personne n'a écrit depuis la lecture : sinon le jeu relit, fusionne et recommence
      const d=Date.now(),q=o.n===1?env.DB.prepare('INSERT OR IGNORE INTO parties(id,n,d,t) VALUES(?,1,?,?)').bind(id,d,o.t):env.DB.prepare('UPDATE parties SET n=?,d=?,t=? WHERE id=? AND n=?').bind(o.n,d,o.t,id,o.avant),r=await q.run();
      return r.meta.changes===1?rep(200,{n:o.n}):rep(409);}
    if(req.method==='DELETE'){await env.DB.prepare('DELETE FROM parties WHERE id=?').bind(id).run();return rep(204);}
    return rep(405);},
  // ménage hebdomadaire
  async scheduled(_,env){await env.DB.prepare('DELETE FROM parties WHERE d<?').bind(Date.now()-OUBLI).run();}};
