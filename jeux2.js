// Quatre jeux de plus, chacun chez lui : le banc à faire sortir (Naturel), la mosaïque (Atlantide), le carillon (Noël), le coloriage au pixel (Rétro HD).
// Même contrat que jeux.js : start, step, tap, down (doigt posé), up (doigt levé), monte (palier de plus en mode sans fin), hud, result, end.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {D,LEVEL,YB,extX} from './tele.js';
const V=THREE.Vector3;
export const LIST2=[
  {k:'banc',r:[['banc',0,'Chaque poisson veut sortir tout droit, devant lui'],['doigt',0,'Touche celui dont le chemin est libre'],['star',0,'Tout le monde est sorti : un nouveau banc, et du temps']],n:'Le banc s\'en va',d:'Chaque poisson nage droit devant lui. Touche ceux qui ont la voie libre, dans le bon ordre.',i:['banc',0],t:45,x:1,cam:'fixe',cad:1,a:'',go:'Touche un poisson qui a la voie libre',
    inf:{r:1.7},or:75,ok:[24,26],dur:['un banc plus serré, avec des anguilles sur deux cases','un grand banc, et chaque erreur coûte 4 secondes']},
  {k:'mosaique',r:[['mosaique',0,'Glisse une pièce de droite sur la mosaïque'],['star',0,'Une ligne ou une colonne pleine s\'efface : 1 point'],['junk',0,'Plus de place : la moitié tombe, et 5 secondes avec']],n:'Mosaïque',u:['ligne','lignes'],d:'Pose les pièces pour remplir des lignes et des colonnes : elles s\'effacent en chantant.',i:['mosaique',0],t:60,x:5,ctl:'steer',cam:'fixe',cad:1,a:'',go:'Glisse une pièce sur la mosaïque',
    inf:{libre:1,pas:7},or:25,ok:[6,6],dur:['des pièces plus grandes','de grandes pièces, et la mosaïque est déjà entamée']},
  {k:'carillon',r:[['cloche',0,'Des bulles montent en musique'],['doigt',0,'Touche la colonne quand la bulle passe dans son cercle'],['note',0,'Pile dans le cercle : 2 points au lieu d\'un']],n:'Carillon',d:'Les bulles montent en musique : touche-les quand elles passent dans leur cercle.',i:['cloche',0],t:45,x:.32,ctl:'touche',cam:'fixe',cad:1,a:'',go:'Touche les bulles quand elles passent dans les cercles',
    inf:{r:.75,m:0},or:320,ok:[60,85],dur:['quatre colonnes, et des notes plus rapprochées','des notes doubles, et les bulles filent']},
  {k:'pixels',r:[['pixels',0,'Les cases qui clignotent attendent leur couleur'],['doigt',0,'Passe le doigt dessus : elles se peignent'],['star',0,'Le dessin fini s\'anime et s\'en va nager']],n:'Pixel par pixel',u:['dessin','dessins'],d:'Passe le doigt sur les cases qui clignotent : le poisson se colorie, puis il s\'anime.',i:['pixels',0],t:50,x:14,ctl:'steer',cam:'fixe',cad:1,a:'',go:'Passe le doigt sur les cases qui clignotent',
    inf:{libre:1,sans:1},tr:[[0,1],[0,2],[0,3]]},
];
export function makeJeux2(G,{seul,clear,plus,gloss,once}){
  const{tank,U,live,spr,icon,pop,snd,sons,buzz,say,rand,pick,clamp,lerp,SP}=G,TAU=Math.PI*2;
  // le cadre utile, devant tout : demi-largeur, hauteur, centre
  const cadre=z=>{const X=Math.min(extX(z,-.2)-.1,D.fen.x-.06),y0=YB+.3,y1=LEVEL-.12;return{X,y0,y1,H:y1-y0,cy:(y0+y1)/2};};
  const plaque=(g,w,h,x,y,z,cv,o={})=>{const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=o.net?THREE.NearestFilter:THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.position.set(x,y,z);m.renderOrder=o.ordre||6;tank.add(m);g.meshes.push(m);return m;};
  const jette=m=>{tank.remove(m);m.material.map?.dispose();m.material.dispose();m.geometry.dispose();};
  // un tapis de cases claires, dessiné une fois
  const cases=(c,r)=>{const k=48,cv=document.createElement('canvas');cv.width=c*k;cv.height=r*k;const x=cv.getContext('2d');for(let j=0;j<r;j++)for(let i=0;i<c;i++){x.fillStyle=(i+j)&1?'rgba(255,255,255,.13)':'rgba(255,255,255,.2)';x.beginPath();x.roundRect(i*k+2,j*k+2,k-4,k-4,12);x.fill();}return cv;};

  /* ---------- le banc : chacun sort droit devant lui, dans le bon ordre ---------- */
  const DIR=[[1,0],[0,1],[-1,0],[0,-1]],
    BANCS=[[[4,4,7],[5,4,10],[5,4,12],[6,5,16],[6,5,19]],[[5,4,12],[6,5,17],[6,5,20],[7,5,23]],[[6,5,20],[7,5,24],[7,6,28],[8,6,33]]],
    // trois petits, puis une anguille qui prend deux cases
    QUI=[0,1,2,12,9],LONG=17;
  // le même poisson tourné dans les quatre sens, avec un chevron devant la bouche
  const tourne=(sp,d)=>once('bq'+sp+d,()=>{const f=G.tete(sp,true),L=sp===LONG?2:1,K=40,c=document.createElement('canvas');c.width=K*L;c.height=K;const x=c.getContext('2d');x.imageSmoothingEnabled=false;const s=Math.min((K*L-11)/f.width,(K-4)/f.height),w=f.width*s,h=f.height*s;x.save();if(d===2){x.translate(K*L,0);x.scale(-1,1);}x.drawImage(f,(K*L-9-w)/2,(K-h)/2,w,h);
      const X=K*L-7;for(const[e,col]of[[4.500,'#1d1430'],[2.200,'#ffffff']]){x.strokeStyle=col;x.lineWidth=e;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(X,K/2-5);x.lineTo(X+4.500,K/2);x.lineTo(X,K/2+5);x.stroke();}x.restore();
      if(!(d&1))return c;const q=document.createElement('canvas');q.width=K;q.height=K*L;const y=q.getContext('2d');y.imageSmoothingEnabled=false;y.translate(K/2,K*L/2);y.rotate(d===1?-Math.PI/2:Math.PI/2);y.drawImage(c,-K*L/2,-K/2);return q;});
  const banc={
    start(g){seul(g);g.penombre=.42;g.lv=0;g.z=D.z(.84);g.wait=0;this.grille(g);},
    libre(g,c,r,[x,y],n){for(let k=0;k<n;k++){const i=c-x*k,j=r-y*k;if(i<0||j<0||i>=g.C||j>=g.R||g.occ[j*g.C+i])return false;}return true;},
    // ce qui barre la route, ou null
    barre(g,p,sauf){for(let i=p.c+p.v[0],j=p.r+p.v[1];i>=0&&j>=0&&i<g.C&&j<g.R;i+=p.v[0],j+=p.v[1]){const q=g.occ[j*g.C+i];if(q&&q!==sauf)return q;}return null;},
    pose(g,p,on){for(let k=0;k<p.n;k++)g.occ[(p.r-p.v[1]*k)*g.C+p.c-p.v[0]*k]=on?p:null;},
    /* on remplit à l'envers : chaque nouveau venu a la voie libre au moment où il arrive. Ressortir dans l'ordre inverse marche donc toujours */
    grille(g){for(const m of g.meshes)tank.remove(m);g.meshes=[];const L=BANCS[g.d],[c0,r0,N]=L[Math.min(g.lv,L.length-1)],large=D.fen.x/D.fen.y>1.9,F=cadre(g.z);g.C=large?c0+2:c0;g.R=large?Math.max(4,r0-1):r0;g.occ=Array(g.C*g.R).fill(null);g.P=[];g.fini=0;
      for(let i=0,rate=0;i<N&&rate<14;i++){let best=null,m=-1;for(let e=0;e<26;e++){const v=pick(DIR),n=g.d>0&&Math.random()<.2?2:1,p={c:Math.floor(rand(0,g.C)),r:Math.floor(rand(0,g.R)),v,n};if(!this.libre(g,p.c,p.r,v,n)||this.barre(g,p))continue;
          // on préfère celui qui gêne les autres : c'est ce qui fait réfléchir
          this.pose(g,p,true);let q=Math.random()*.9;for(const o of g.P)if(this.barre(g,o)===p)q++;this.pose(g,p,false);if(q>m){m=q;best=p;}}
        if(!best){rate++;continue;}this.pose(g,best,true);g.P.push(best);}
      const cel=g.cel=Math.min(F.X*2/g.C,F.H/g.R);g.x0=-cel*(g.C-1)/2;g.y0=F.cy-cel*(g.R-1)/2;this.tapis=plaque(g,cel*g.C,cel*g.R,0,F.cy,g.z-.12,cases(g.C,g.R));
      g.P.forEach((p,i)=>{const sp=p.n>1?LONG:QUI[(p.c*3+p.r*5+i)%QUI.length],d=DIR.indexOf(p.v),s=spr(tourne(sp,d),1,false);s.renderOrder=8;g.meshes.push(s);p.s=s;p.t=-.1-i*.035;p.ph=rand(0,6);p.cog=0;p.taille=p.v[0]?[p.n*cel*.97,cel*.97]:[cel*.97,p.n*cel*.97];s.scale.set(.001,.001,1);});},
    lieu(g,p){return[g.x0+(p.c-p.v[0]*(p.n-1)/2)*g.cel,g.y0+(p.r-p.v[1]*(p.n-1)/2)*g.cel];},
    tap(g,x,y){if(g.fini)return;const u=G.unit();let b=null,m=Math.max(30,g.cel*u*.72);for(const p of g.P)if(!p.go)for(let k=0;k<p.n;k++){const q=G.toPx(new V(g.x0+(p.c-p.v[0]*k)*g.cel,g.y0+(p.r-p.v[1]*k)*g.cel,g.z)),e=Math.hypot(q.x-x,q.y-y);if(e<m){m=e;b=p;}}if(!b)return;
      const q=this.barre(g,b);if(q){b.cog=1;q.cog=-.6;b.loin=Math.max(.12,Math.hypot(q.c-b.c,q.r-b.r)-1);snd.knock();buzz(22);g.serie=0;if(g.d){const n=g.d>1?4:2;g.t-=n;if((g.dit|0)<3){g.dit=(g.dit|0)+1;say(`La voie n'est pas libre : ${n} secondes de moins`,1.5);}}else if((g.dit|0)<2){g.dit=(g.dit|0)+1;say('Quelqu\'un lui barre la route',1.5);}return;}
      b.go=.01;this.pose(g,b,false);g.score++;snd.fil('banc',.028,1);buzz(7);
      if(g.P.every(p=>p.go)){g.fini=1.1;g.lv++;setTimeout(()=>{if(G.jeu()===g){snd.win();say(pick(['Tout le monde est sorti !','Bonne route !','La voie est libre !'])+plus(g,9),1.5);}},260);}},
    step(g,dt){if(g.fini&&(g.fini-=dt)<=0){g.fini=0;this.grille(g);return;}const t=U.uT.value;
      for(const p of g.P){p.t+=dt;const[x,y]=this.lieu(g,p),k=clamp(p.t*4,0,1),b=1+.12*Math.sin(k*Math.PI);let a=0;if(p.go){p.go+=dt;a=p.go*p.go*9*Math.sqrt(D.rx)+p.go*.8;if(Math.random()<dt*14&&p.go<.5)pop('bulle',p.s.position,1,.07);if(Math.abs(x+p.v[0]*a)>D.fen.x+g.cel*.9||Math.abs(y+p.v[1]*a-D.fen.cy)>D.fen.y+g.cel*.9){p.s.visible=false;continue;}}
        else if(p.cog>0){p.cog=Math.max(0,p.cog-dt*3);a=Math.sin(p.cog*Math.PI)*g.cel*Math.min(.55,p.loin*.5);}else if(p.cog<0)p.cog=Math.min(0,p.cog+dt*2);
        p.s.position.set(x+p.v[0]*a+(p.cog<0?Math.sin(t*50)*.02:0),y+p.v[1]*a+(p.go?0:.012*Math.sin(t*2.300+p.ph)),g.z+(p.go?.05:0));p.s.scale.set(p.taille[0]*k*b,p.taille[1]*k*b,1);p.s.material.color.set(p.cog>.5?0xffb0b0:0xffffff);}},
    montre(g){const p=g.P.find(p=>!p.go&&!this.barre(g,p));return p&&g.e>1.5&&g.score<2?[['libre',p.s.position,'Sa voie est libre']]:[];},
    hud(g){return[g.score+(g.score>1?' sortis':' sorti')];},
    result(g){return g.lv?`${g.lv} banc${g.lv>1?'s':''} au complet`:'';},
    end(g){clear(g);},
  };

  /* ---------- la mosaïque : des pièces, des lignes pleines, et une gamme qui s'égrène ---------- */
  const N=7,TES=[0x2f8fd8,0xffc22e,0xe0563c,0x2fae9a,0xf3ecd8,0x8a6be0],
    PETITES=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]]],
    MOYENNES=[[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,0]],[[0,0],[1,0],[1,1],[1,2]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]]],
    GRANDES=[[[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[2,1],[2,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]];
  const mosaique={
    start(g){seul(g);g.penombre=.3;g.z=D.z(.8);const F=cadre(g.z),large=F.X*2/F.H>1.75;g.B=Array(N*N).fill(null);g.eff=[];g.lignes=0;g.main=null;g.der=null;
      // la mosaïque à gauche, les trois pièces en colonne à droite
      const s=Math.min(F.H,(F.X*2)*(large?.62:.735));g.cel=s/N;g.bac=(F.X*2-s)/2;g.bx=-F.X+s/2+(large?(F.X*2-s)*.18:0);g.by=F.cy;g.tx=F.X-(F.X-(g.bx+s/2))/2;g.H=F.H;g.w=F.X-(g.bx+s/2);
      const geo=once('moz',()=>new RoundedBoxGeometry(1,1,.42,2,.09)),mk=(n,o)=>{const m=new THREE.InstancedMesh(geo,o,n);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);m.frustumCulled=false;tank.add(m);g.meshes.push(m);return m;};
      g.fond=mk(N*N,once('mof',()=>gloss(0xffffff,{roughness:.7,clearcoat:.15})));g.tes=mk(N*N+40,once('mot',()=>{const m=gloss(0xffffff,{roughness:.3});m.color.setScalar(1.75);return m;}));g.fond.receiveShadow=true;
      if(g.d>1)for(let i=0;i<14;i++)g.B[Math.floor(rand(0,N*N))]={c:pick(TES),k:0};this.sert(g);},
    va(g,p,c,r){return p.f.every(([x,y])=>{const i=c+x,j=r+y;return i>=0&&j>=0&&i<N&&j<N&&!g.B[j*N+i];});},
    place(g,p){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(this.va(g,p,c,r))return true;return false;},
    // trois pièces neuves ; tant que possible, elles trouvent toutes une place
    sert(g){const pal=g.pal|0,pool=g.inf?[...PETITES,...(pal>0?MOYENNES:MOYENNES.slice(0,3)),...(pal>1?GRANDES.slice(0,Math.min(6,pal)):[]),...(pal>3?MOYENNES:[])]:[[...PETITES.slice(1),...MOYENNES.slice(0,4)],[...PETITES.slice(3),...MOYENNES],[...PETITES.slice(3),...MOYENNES,...GRANDES]][g.d];let L;for(let e=0;e<30;e++){L=[0,1,2].map(()=>({f:pick(pool),c:pick(TES),k:0}));if(L.every(p=>this.place(g,p)))break;}g.T=L.map((p,i)=>{p.i=i;p.l=Math.max(...p.f.map(q=>q[0]))+1;p.h=Math.max(...p.f.map(q=>q[1]))+1;p.x=g.tx+.6;p.y=this.ty(g,i);p.e=.5;return p;});snd.froisse();},
    ty(g,i){return g.by+(1-i)*g.H/3.1;},
    // sous le doigt : la pièce se tient un peu au-dessus, pour qu'on la voie
    doigt(g){const q=G.surPlan(g.aim.x,g.aim.y,g.z);return q;},
    down(g){if(g.main||!g.T)return;const q=this.doigt(g);if(!q)return;let b=null,m=g.H/5.2;for(const p of g.T){if(p.pose)continue;const e=Math.abs(q.y-this.ty(g,p.i));if(q.x>g.bx+g.cel*N/2-.05&&e<m){m=e;b=p;}}if(b){g.main=b;b.x0=b.x;snd.blip();buzz(8);}},
    cible(g){const p=g.main,c=(p.x-g.bx)/g.cel+N/2-p.l/2,r=(g.by-p.y)/g.cel+N/2-p.h/2;let b=null,m=.85;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const C=Math.round(c)+i,R=Math.round(r)+j,e=Math.hypot(C-c,R-r);if(e<m&&this.va(g,p,C,R)){m=e;b=[C,R];}}return b;},
    up(g){const p=g.main;if(!p)return;const q=this.cible(g);g.main=null;if(!q){snd.tick();return;}
      p.pose=true;for(const[x,y]of p.f)g.B[(q[1]+y)*N+q[0]+x]={c:p.c,k:1};snd.fil('mos',.026,0);sons.pouls(true);buzz(12);
      const L=[],C=[];for(let i=0;i<N;i++){if(g.B.slice(i*N,i*N+N).every(Boolean))L.push(i);if([...Array(N)].every((_,j)=>g.B[j*N+i]))C.push(i);}const n=L.length+C.length;
      if(n){const vu=new Set();let k=0;const ote=(c,r)=>{const o=r*N+c;if(vu.has(o))return;vu.add(o);g.eff.push({c,r,col:g.B[o].c,t:-k*.045});if(k<12)snd.note(k,.026,k*.075);k++;g.B[o]=null;};for(const r of L)for(let c=0;c<N;c++)ote(c,r);for(const c of C)for(let r=0;r<N;r++)ote(c,r);
        const s=n*(n+1)/2;g.score+=s;g.lignes+=n;pop('star',new V(g.bx,g.by,g.z+.2),3+n*2,.16);if(n>1){say(n>2?'Quelle fresque ! +'+s:'Deux d\'un coup ! +3',1.4);snd.win();}buzz([14,30,14]);}
      if(g.T.every(p=>p.pose))this.sert(g);g.verif=.35+(n?.4:0);},
    bloque(g){if(g.T.some(p=>!p.pose&&this.place(g,p)))return;if(g.inf){g.plein=true;snd.triste();g.t=0;return;}
      // plus une place : la moitié de la mosaïque se décolle
      g.t-=5;say('Plus de place ! La moitié tombe, 5 secondes avec',2);snd.bad();buzz([40,40,40]);const L=[];g.B.forEach((b,i)=>{if(b)L.push(i);});L.sort(()=>Math.random()-.5);L.slice(0,Math.ceil(L.length*.55)).forEach((o,k)=>{g.eff.push({c:o%N,r:Math.floor(o/N),col:g.B[o].c,t:-k*.02,tombe:1});g.B[o]=null;});g.verif=.6;},
    step(g,dt){if(g.verif>0&&(g.verif-=dt)<=0){g.verif=0;this.bloque(g);if(G.jeu()!==g)return;}
      const M=once('moM',()=>new THREE.Matrix4()),Q=once('moQ',()=>new THREE.Quaternion()),S=once('moS',()=>new V()),P=once('moP',()=>new V()),C=once('moC',()=>new THREE.Color()),E=once('moE',()=>new THREE.Euler()),t=U.uT.value,cel=g.cel,f=1-Math.exp(-dt*18);
      const met=(m,i,x,y,z,s,c,rz=0,rx=0)=>{M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,0,rz)),S.setScalar(Math.max(.0001,s)));m.setMatrixAt(i,M);m.setColorAt(i,C.set(c));},X=c=>g.bx+(c+.5-N/2)*cel,Y=r=>g.by-(r+.5-N/2)*cel;
      let vise=null;if(g.main){const q=this.doigt(g),p=g.main;if(q){p.x+=(q.x-cel*.4-p.x)*Math.min(1,f*1.6);p.y+=(q.y+cel*1.15-p.y)*Math.min(1,f*1.6);}vise=this.cible(g);}
      const but=new Set(vise?g.main.f.map(([x,y])=>(vise[1]+y)*N+vise[0]+x):[]);
      for(let i=0;i<N*N;i++)met(g.fond,i,X(i%N),Y(Math.floor(i/N)),g.z-.16*cel*2,cel*.96,but.has(i)?0xfff2b0:(i+Math.floor(i/N))&1?0x3a3d4a:0x464a59);
      let n=0;g.B.forEach((b,i)=>{if(!b)return;b.k=Math.max(0,b.k-dt*4);met(g.tes,n++,X(i%N),Y(Math.floor(i/N)),g.z+.02+b.k*.08,cel*(.95+.14*Math.sin(b.k*Math.PI)),b.c);});
      for(const p of g.T){if(p.pose)continue;const pris=g.main===p,mini=Math.min(1,g.w*.86/(cel*Math.max(p.l,2.4)),g.H/3.4/(cel*Math.max(p.h,2)));p.e+=((pris?1:mini)-p.e)*f;if(!pris){p.x+=(g.tx-p.x)*f;p.y+=(this.ty(g,p.i)-p.y)*f;}for(const[x,y]of p.f)met(g.tes,n++,p.x+(x+.5-p.l/2)*cel*p.e,p.y-(y+.5-p.h/2)*cel*p.e+(pris?0:.012*Math.sin(t*2+p.i)),g.z+(pris?.16:.04),cel*p.e*.95,p.c);}
      for(const e of[...g.eff]){e.t+=dt;const k=clamp(e.t/.42,0,1);if(k>=1){g.eff.splice(g.eff.indexOf(e),1);continue;}if(n<g.tes.instanceMatrix.count)met(g.tes,n++,X(e.c),Y(e.r)-(e.tombe?k*k*.9:-k*.12),g.z+.06+k*.2,cel*(1-k)*.95+(e.t<0?0:.02),e.t>0&&!e.tombe?0xffffff:e.col,k*2.400,k);}
      g.tes.count=n;for(const m of[g.fond,g.tes]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}},
    montre(g){const p=g.T.find(p=>!p.pose);return p&&!g.lignes&&!g.main&&g.e>1?[['piece',(g.lab??=new V()).set(p.x,p.y,g.z),'Glisse-moi']]:[];},
    hud(g){return[g.score+(g.score>1?' lignes':' ligne')];},
    result(g){return g.plein?'Plus une place libre !':'';},
    end(g){clear(g);},
  };

  /* ---------- le carillon : les bulles montent sur la musique, le doigt joue la mélodie ---------- */
  const TON=[0xff7a9c,0xffc22e,0x4fd07a,0x4fb4ff];
  const carillon={
    start(g){g.meshes=[];g.penombre=.34;g.z=D.z(.86);g.b=sons.temps();sons.seul(true);const F=cadre(g.z);g.L=g.inf||g.d===0?3:4;g.w=Math.min(F.X*2/g.L,.95*D.kx);g.y1=LEVEL-.62;g.y0=YB+.35;g.voy=[2.5,2.1,1.7][g.d];g.n=0;g.beat=-1;g.deb=1.2+g.voy;g.gen=0;g.suite=0;g.der=1;g.items=[];
      g.anneaux=[];this.ronds(g);},
    ronds(g){for(const o of g.anneaux)tank.remove(o);g.anneaux=[...Array(g.L)].map((_,i)=>{const o=spr(icon('lien'),.6);o.renderOrder=7;o.position.set(this.x(g,i),g.y1,g.z);o.material.color.set(TON[i]);return o;});},
    x(g,i){return(i-(g.L-1)/2)*g.w;},
    note(g,t,m,fort){let l;do l=Math.floor(rand(0,g.L));while(l===g.der&&Math.random()<.75);g.der=l;const J=sons.justes(m),d=J.length?J[Math.min(J.length-1,l+(fort?0:1))]:l*2;const o=new THREE.Group(),b=new THREE.Mesh(once('cab',()=>new THREE.SphereGeometry(.17,22,16)),once('cam'+l,()=>new THREE.MeshPhysicalMaterial({color:TON[l],emissive:TON[l],emissiveIntensity:.35,roughness:.08,clearcoat:1,transparent:true,opacity:.62,depthWrite:false})));b.renderOrder=8;o.add(b);const s=spr(icon(fort?'cloche':'note'),.21,false);tank.remove(s);s.renderOrder=9;o.add(s);o.visible=false;tank.add(o);g.items.push({o,l,t,d,ph:rand(0,6)});},
    // une mesure d'avance : la mélodie se compose sur les accords de l'aquarium
    mesure(g){const m=g.gen++,b=g.b,t0=g.deb+m*4*b,den=[.8,.86,.9][g.d],cro=[.0,.3,.42][g.d]+(g.inf?Math.min(.3,(g.pal|0)*.04):0);for(let i=0;i<4;i++){if(m===0&&i===0||Math.random()<den||i===0){this.note(g,t0+i*b,m,true);if(g.d>1&&Math.random()<.16){const a=g.der;this.note(g,t0+i*b,m,true);if(g.der===a)tank.remove(g.items.pop().o);}}if(Math.random()<cro)this.note(g,t0+(i+.5)*b,m,false);}},
    monte(g){g.b=Math.max(.34,g.b*.965);g.voy=Math.max(1.5,g.voy*.95);if(g.d>0&&g.L<4){g.L=4;const F=cadre(g.z);g.w=Math.min(F.X*2/4,.95*D.kx);this.ronds(g);}g.deb=g.deb+g.gen*4*(g.b0||g.b);g.gen=0;g.b0=g.b;},
    step(g,dt){g.b0??=g.b;while(g.deb+g.gen*4*g.b<g.e+g.voy+4*g.b)this.mesure(g);
      // l'accompagnement suit l'horloge du jeu
      const q=Math.floor((g.e-g.deb)/g.b);if(q!==g.beat&&q>=-4){g.beat=q;const m=Math.floor(q/4),i=((q%4)+4)%4;if(i===0)sons.accord(((m%4)+4)%4,4*g.b,q<0?.6:1);sons.pouls(i===0);for(const l of live.values())if(l.f.id>0&&i%2===0)l.joy=Math.max(l.joy,.16);}
      const t=U.uT.value;g.anneaux.forEach((o,i)=>{o.k=Math.max(0,(o.k||0)-dt*4);o.position.x=this.x(g,i);o.scale.setScalar(Math.min(.62,g.w*.78)*(1+.3*o.k));o.material.opacity=.8+.2*o.k;});
      for(const n of[...g.items]){const k=1-(n.t-g.e)/g.voy;n.o.visible=k>0&&!n.fin;if(n.o.visible){const y=lerp(g.y0,g.y1,k);n.o.position.set(this.x(g,Math.min(n.l,g.L-1))+.02*Math.sin(t*2+n.ph),Math.min(y,LEVEL-.1),g.z);const e=Math.abs(n.t-g.e);n.o.scale.setScalar(Math.min(1,g.w*1.300)*Math.min(1,k*6)*(1+.12*Math.max(0,1-e*7)));}
        if(g.e-n.t>this.marge(g)){if(!n.fin){n.fin=1;pop('bulle',n.o.position,2,.09);g.suite=0;g.rate=(g.rate|0)+1;if(g.inf)g.t-=1.5;}tank.remove(n.o);g.items.splice(g.items.indexOf(n),1);}}},
    marge(g){return[.27,.22,.19][g.d];},
    tap(g,x,y){let l=0,m=1e9;for(let i=0;i<g.L;i++){const q=Math.abs(G.toPx(new V(this.x(g,i),g.y1,g.z)).x-x);if(q<m){m=q;l=i;}}let b=null;for(const n of g.items)if(n.l===l&&!n.fin&&(!b||n.t<b.t))b=n;g.anneaux[l].k=.5;if(!b||b.t-g.e>this.marge(g)+.06){if(b&&b.t-g.e<this.marge(g)*2.500)snd.tick();return;}
      const e=Math.abs(b.t-g.e),pile=e<.1;b.fin=1;g.anneaux[l].k=1;g.score+=pile?2:1;g.pile=(g.pile|0)+(pile?1:0);g.suite++;snd.note(b.d,pile?.036:.03);if(pile)snd.note(b.d+2,.016,.06);buzz(pile?12:7);pop(pile?'etincelle':'bulle',b.o.position,pile?3:2,pile?.13:.1);tank.remove(b.o);g.items.splice(g.items.indexOf(b),1);
      if(g.suite%16===0){pop('star',new V(0,g.y1-.3,g.z+.1),4,.16);say(`${g.suite} notes de suite`,1.2);let c=null,d=9;for(const l of live.values()){const q=Math.abs(l.pos.x);if(q<d&&!l.off){d=q;c=l;}}if(c)c.trick={k:g.suite/16%3|0,t:0,d:1};}},
    montre(g){const n=g.items.find(n=>n.o.visible&&Math.abs(n.t-g.e)<.3);return n&&g.score<3?[['cercle',g.anneaux[n.l].position,'Maintenant !']]:[];},
    hud(g){return[g.score+(g.score>1?' pts':' pt')];},
    result(g){return g.pile?`${g.pile} note${g.pile>1?'s':''} pile à l'heure`:'';},
    end(g){for(const o of[...g.anneaux,...g.items.map(n=>n.o)])tank.remove(o);g.items=[];sons.seul(false);},
  };

  /* ---------- pixel par pixel : un poisson à colorier, une couleur après l'autre ---------- */
  const K=12,css=c=>'#'+(c>>>0).toString(16).padStart(6,'0'),lu=c=>(c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11;
  // le dessin : ses cases, ramenées à quelques couleurs ; le contour et les yeux sont déjà posés
  function dessin(sp,nb){const f=G.tete(sp,true),w=f.width,h=f.height,d=f.getContext('2d').getImageData(0,0,w,h).data,P=new Map(),c=new Int32Array(w*h).fill(-1);for(let i=0;i<w*h;i++)if(d[i*4+3]>128){const v=d[i*4]<<16|d[i*4+1]<<8|d[i*4+2];c[i]=v;P.set(v,(P.get(v)||0)+1);}
    const L=[...P].map(([v,n])=>({v,n,l:[v]})),dist=(a,b)=>{const e=s=>((a>>s&255)-(b>>s&255))**2;return e(16)*.3+e(8)*.59+e(0)*.11;};
    // les teintes sombres du contour restent acquises
    const noir=L.filter(q=>lu(q.v)<62),reste=L.filter(q=>lu(q.v)>=62);while(reste.length>nb){let m=1e12,a=0,b=1;for(let i=0;i<reste.length;i++)for(let j=i+1;j<reste.length;j++){const e=dist(reste[i].v,reste[j].v)*Math.min(reste[i].n,reste[j].n);if(e<m){m=e;a=i;b=j;}}const[x,y]=[reste[a],reste[b]],g=x.n>=y.n?x:y,p=g===x?y:x;g.n+=p.n;g.l.push(...p.l);reste.splice(reste.indexOf(p),1);}
    reste.sort((a,b)=>b.n-a.n);const de=new Map();noir.forEach(q=>de.set(q.v,-2));reste.forEach((q,i)=>q.l.forEach(v=>de.set(v,i)));return{w,h,c,n:reste.map(q=>q.n),z:Int8Array.from(c,v=>v<0?-1:de.get(v)),nb:reste.length};}
  const pixels={
    start(g){seul(g);g.penombre=.36;g.z=D.z(.84);g.vus=[];this.neuf(g);},
    neuf(g){for(const m of g.meshes)jette(m);g.meshes=[];g.fini=0;g.vieux=null;
      // de préférence un poisson déjà rencontré, et jamais deux fois le même dans une partie
      const L=G.connus().filter(i=>!g.vus.includes(i)),sp=pick(L.length?L:[0,1,2,3]);g.vus.push(sp);g.sp=sp;const d=g.D=dessin(sp,g.inf&&(g.score|0)>3?6:4),F=cadre(g.z),s=Math.min(F.X*2/d.w,F.H/d.h)*.96,mk=()=>{const c=document.createElement('canvas');c.width=d.w*K;c.height=d.h*K;return c;};g.cel=s;g.cy=F.cy;g.fait=new Uint8Array(d.w*d.h);g.coul=0;g.dernier=null;g.ouvre=0;
      const a=mk(),b=mk();g.ca=a.getContext('2d');g.cb=b.getContext('2d');for(let i=0;i<d.w*d.h;i++)if(d.z[i]!==-1)this.case(g,g.ca,i,d.z[i]===-2?d.c[i]:0xe9edf6,d.z[i]===-2);g.pa=plaque(g,d.w*s,d.h*s,0,F.cy,g.z,a,{net:1,ordre:7});g.pb=plaque(g,d.w*s,d.h*s,0,F.cy,g.z+.01,b,{net:1,ordre:8});this.couleur(g,0);},
    case(g,x,i,c,plein){const w=g.D.w,X=i%w*K,Y=Math.floor(i/w)*K;x.fillStyle=css(c);x.fillRect(X,Y,K,K);if(!plein){x.fillStyle='rgba(20,16,40,.13)';x.fillRect(X+K-1,Y,1,K);x.fillRect(X,Y+K-1,K,1);}},
    couleur(g,n){const d=g.D,x=g.cb;g.coul=n;g.reste=0;x.clearRect(0,0,x.canvas.width,x.canvas.height);for(let i=0;i<d.z.length;i++)if(d.z[i]===n&&!g.fait[i]){g.reste++;this.case(g,x,i,d.c[i]);}g.pb.material.map.needsUpdate=true;},
    peint(g,i){const d=g.D;if(g.fait[i]||d.z[i]!==g.coul)return false;g.fait[i]=1;g.reste--;this.case(g,g.ca,i,d.c[i],true);g.cb.clearRect(i%d.w*K,Math.floor(i/d.w)*K,K,K);return true;},
    down(g){g.dernier=null;},
    step(g,dt){const d=g.D,t=U.uT.value;g.ouvre=Math.min(1,g.ouvre+dt*3);
      if(g.fini){g.fini+=dt;const k=g.fini;
        // terminé : il prend vie, frétille et file
        const o=g.vieux;if(o){const a=Math.max(0,k-.7);o.position.set(a*a*5*D.kx,g.cy+Math.sin(k*7)*.06,g.z+.02);o.material.rotation=Math.sin(k*13)*.07;if(Math.random()<dt*12&&a>0)pop('bulle',o.position,1,.08);}g.pa.visible=false;if(k>1.7)this.neuf(g);return;}
      g.pa.scale.setScalar(.9+.1*g.ouvre);g.pb.scale.copy(g.pa.scale);g.pb.material.opacity=.5+.4*Math.sin(t*6);
      if(g.aim&&g.ouvre>.6){const q=G.surPlan(g.aim.x,g.aim.y,g.z);if(q){const x=q.x/g.cel+d.w/2,y=(g.cy-q.y)/g.cel+d.h/2,a=g.dernier||[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-a[0],y-a[1])/1.2)),R=Math.max(2.1,17/(G.unit()*g.cel));let u=0;
          for(let s=1;s<=n;s++){const X=lerp(a[0],x,s/n),Y=lerp(a[1],y,s/n);for(let j=Math.max(0,Math.floor(Y-R));j<=Math.min(d.h-1,Y+R);j++)for(let i=Math.max(0,Math.floor(X-R));i<=Math.min(d.w-1,X+R);i++)if((i+.5-X)**2+(j+.5-Y)**2<R*R&&this.peint(g,j*d.w+i))u++;}
          g.dernier=[x,y];if(u){g.pa.material.map.needsUpdate=g.pb.material.map.needsUpdate=true;if(!(g.son>t)){g.son=t+.11;snd.fil('pix',.02);buzz(4);}if(Math.random()<.4)pop('etincelle',new V(q.x,q.y,g.z+.1),1,.09);}}}
      // trois miettes oubliées se finissent toutes seules, puis la couleur suivante s'allume
      if(g.reste<=Math.max(2,d.n[g.coul]*.05)){for(let i=0;i<d.z.length;i++)this.peint(g,i);g.pa.material.map.needsUpdate=true;if(g.coul+1<d.nb){snd.love();this.couleur(g,g.coul+1);}
        else{g.score++;g.fini=.001;g.aim=null;g.pb.visible=false;const f=G.tete(g.sp,true),o=g.vieux=spr(f,1);o.renderOrder=9;o.scale.set(d.w*g.cel,d.h*g.cel,1);o.position.set(0,g.cy,g.z+.02);g.meshes.push(Object.assign(o,{geometry:{dispose(){}}}));snd.win();buzz([20,40,20]);pop('star',o.position,7,.18);say(`${SP[g.sp].n} prend vie !`+plus(g,12),1.7);}}},
    montre(g){return!g.score&&g.e>.8&&g.coul===0&&g.reste>g.D.n[0]*.8?[['case',(g.lab??=new V()).set(0,g.cy,g.z),'Passe le doigt dessus']]:[];},
    hud(g){return[g.score+(g.score>1?' dessins':' dessin')];},
    result(g){return g.vus.length?g.vus.slice(0,Math.max(1,g.score)).map(i=>SP[i].n).slice(0,4).join(', '):'';},
    end(g){for(const m of g.meshes)jette(m);g.meshes=[];clear(g);},
  };
  return{banc,mosaique,carillon,pixels};
}
