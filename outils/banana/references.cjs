// Sort, pour chaque poisson de l'essai, l'image de référence envoyée à Gemini et sa palette. Usage : node references.cjs
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../..'),O=path.join(__dirname,'refs');fs.mkdirSync(O,{recursive:true});
const FOND={12:'#00ff00'}; // magenta par défaut ; vert pour les poissons roses ou violets
const s=http.createServer((q,r)=>{if(q.url==='/vide'){r.setHeader('content-type','text/html');return r.end('<body>');}fs.readFile(path.join(R,q.url.split('?')[0]),(e,d)=>{if(e){r.statusCode=404;return r.end();}r.setHeader('content-type','text/javascript');r.end(d);});}).listen(0,async()=>{
  const b=await chromium.launch(),p=await b.newPage();await p.goto(`http://localhost:${s.address().port}/vide`);
  for(const id of[0,8,4,12]){const fond=FOND[id]||'#ff00ff';
    const o=await p.evaluate(async([id,fond])=>{const A=await import('/art.js'),S=A.SPECIES[id],r=A.hdFrame(id,true,undefined,'','',0),lo=A.sheet(id,true,undefined,'','');
      let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let i=0;i<r.w*r.h;i++)if(r.a[i*4+3]){const x=i%r.w,y=i/r.w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      // la référence est la petite version, la plus lisible : agrandie sans lissage
      const w=lo.width/4,h=lo.height/3,c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle=fond;g.fillRect(0,0,1024,1024);g.imageSmoothingEnabled=false;const k=Math.floor(900/Math.max(w,h));g.drawImage(lo,0,0,w,h,(1024-w*k)>>1,(1024-h*k)>>1,w*k,h*k);
      return{nom:S.n,fond,grille:[r.w,r.h],cadre:[x0,y0,x1,y1],couleurs:{corps:S.c[0],ventre:S.c[1],nageoires:S.c[2]},png:c.toDataURL().split(',')[1]};},[id,fond]);
    fs.writeFileSync(`${O}/${id}.png`,Buffer.from(o.png,'base64'));delete o.png;fs.writeFileSync(`${O}/${id}.json`,JSON.stringify(o));console.log(id,JSON.stringify(o));}
  await b.close();s.close();});
