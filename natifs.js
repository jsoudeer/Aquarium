// Les natifs : deux espèces propres à chaque aquarium, faites de la même matière que lui, et leur forme évoluée.
// Même principe que art.js : tout est dessiné par le code, tourné vers la droite, sur une grille de gros pixels.
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs;
export function natifs(A){
  const{ramp,mix,shade,fin,eye,cheek,mouth,INK,cx,cy,H}=A;
  const OR=ramp(0xffc22e),ACIER=ramp(0x9aa6c4),ROUGE=ramp(0xe0263c),VERT=ramp(0x4fae4a),FLAM=ramp(0xff7a2a),NEIGE=ramp(0xf2f8ff),BOIS=ramp(0xa8652e);
  const rect=(p,x0,y0,x1,y1,c,t=1)=>{for(let y=y0;y<=y1+.001;y+=p.e)for(let x=x0;x<=x1+.001;x+=p.e){const v=typeof c==='function'?c(x,y):c;if(v>=0)p.set(x,y,v,t);}};
  const etoile=(p,x,y,c,c2=0xffffff)=>{p.set(x,y,c2);p.set(x-1,y,c);p.set(x+1,y,c);p.set(x,y-1,c);p.set(x,y+1,c);};
  const fleur=(p,x,y,c,R=1.5,m=0xffe066)=>{for(let i=0;i<5;i++){const a=i/5*TAU-PI/2;p.ell(x+cos(a)*R*1.25,y+sin(a)*R*1.25,R,R,c);}p.ell(x,y,R*.8,R*.8,m);};
  const feuille=(p,x,y,a,l,w,c,d)=>{const u=cos(a),v=sin(a);p.poly([[x,y],[x+u*l*.45-v*w,y+v*l*.45+u*w],[x+u*l,y+v*l],[x+u*l*.45+v*w,y+v*l*.45-u*w]],c);p.line(x,y,x+u*l*.85,y+v*l*.85,d);};
  const roue=(p,x,y,R,n,c,t=0)=>{for(let i=0;i<n;i++){const a=i/n*TAU+t;p.ell(x+cos(a)*R,y+sin(a)*R,1.15,1.15,c.m);}p.ell(x,y,R,R,(u,v)=>v<-.4?c.l:v>.5?c.d:c.m);p.ell(x,y,R*.42,R*.42,c.x);};
  const flamme=(p,x,y,l,w,q)=>{const e=[0,1.6,.6,2][q];p.poly([[x,y-w],[x-l-e,y],[x,y+w]],FLAM.m);p.poly([[x,y-w*.6],[x-l*.55-e*.6,y],[x,y+w*.6]],0xffe27a);};
  // une brique à plots : dessus clair, dessous sombre
  const brique=(p,x,y,w,h,c,plots=true)=>{if(plots)for(let i=1;i<w-1;i+=3)rect(p,x+i,y-1.4,x+i+1,y-.4,c.l,3);rect(p,x,y,x+w-1,y+h-1,(X,Y)=>Y<y+.9?c.l:Y>=y+h-1.1?c.d:X<x+.7?c.l:X>=x+w-1.1?c.d:c.m);};
  // l'esprit des vieilles consoles : tout est ramené à des pixels deux fois plus gros
  const gros=p=>{const n=p.hd?8:2,{w,h,a}=p;for(let y=0;y<h;y+=n)for(let x=0;x<w;x+=n){const N=new Map();for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=x+i,Y=y+j;if(X<w&&Y<h){const c=a[Y*w+X];N.set(c,(N.get(c)||0)+1);}}let b=-1,m=0;for(const[c,k]of N)if(k>m||k===m&&c>=0){m=k;b=c;}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=x+i,Y=y+j;if(X<w&&Y<h){a[Y*w+X]=b;if(p.hd)p.m[Y*w+X]=b<0?0:3;}}}};
  const face2=(p,x,y,d,st,big)=>{eye(p,x,y,st,big);eye(p,x+d,y,st,big);};

  const draw=[
  /* ---- Naturel ---- */
  function virgule(p,{q,st,k,ad,r,b,f}){ // têtard
    const x=cx+5*k,y=cy-.5,R=7.4*k,L=ad?16:11;
    for(let i=0;i<L;i+=p.e){const z=i/L,X=x-R*.6-i,Y=y+sin(i*.4-q*PI/2)*(.6+z*2.4),h=(1-z)**.7*(ad?4.4:3);for(let j=-h;j<=h;j+=p.e)p.set(X,Y+j,abs(j)<h*.35?r.m:abs(j)>h-1?f.d:f.m,2);}
    if(ad){const u=[0,1,2,1][q];p.line(x-3,y+5,x-6,y+9+u,r.d);p.ell(x-7,y+9.6+u,1.9,1.1,r.m);p.line(x+3,y+5.5,x+4,y+9-u*.5,r.d);p.ell(x+5,y+9.6-u*.5,1.7,1,r.m);}
    p.ell(x,y,R,R*.92,shade(r,b));for(const[i,j]of[[-3,-4],[0,-5.4],[-5,-1]])p.ell(x+i*k,y+j*k,1.1*k,.9*k,r.d);
    eye(p,x+(ad?2:0),y-4,st,true);cheek(p,x+(ad?1:-1),y+1.5);mouth(p,x+R-1,y+1,st);
  },
  function caracole(p,{q,st,ad,r,b,f}){ // escargot d'eau
    const g=H-3,R=ad?8.2:5.2,x=ad?14:15,l=[0,.7,1.4,.7][q],hx=x+(ad?12:8)+l,hy=g-(ad?8:6);
    p.ell(x+3,g-1.2,(ad?14.5:9)+l,ad?2.6:2,shade(r,b));p.poly([[hx-5,g-1],[hx-2.6,hy],[hx+2.8,hy],[hx+2.6,g-1]],r.m);p.ell(hx,hy,ad?3.9:3.1,ad?3.7:3,shade(r));
    for(const e of[-1.6,1.6]){p.line(hx+e,hy-2,hx+e*1.8,hy-(ad?7:5),r.m);p.ell(hx+e*1.8,hy-(ad?7.6:5.4),1.2,1.2,r.l);}
    p.ell(x-1,g-R-1.4,R,R*.96,(u,v)=>{const a=Math.atan2(v,u),d=Math.hypot(u,v),z=((a+PI)/TAU+d*1.55)%1;return d<.17?f.x:z<.24?f.d:v<-.5?f.h:v<-.05?f.l:f.m;});
    eye(p,hx-.4,hy-2,st,!ad);cheek(p,hx-2,hy+2);mouth(p,hx+3,hy+1,st);
  },
  /* ---- Jouet ---- */
  function clic(p,{s,q,st,k,ad,r,b,f}){ // poisson à remontoir
    const x=cx+1,y=cy+1,rx=10*k,ry=7*k,t=x-rx,a=[1,.4,.1,.5][q],kx=x-2*k,ky=y-ry-1;
    p.poly([[t+2,y-1.4],[t-4*k,y-6*k+s],[t-6.5*k,y-5*k+s],[t-4*k,y+s*.6],[t-6.5*k,y+5*k+s],[t-4*k,y+6*k+s],[t+2,y+1.8]],(X,Y)=>(X+60)%3===0?f.d:f.m);
    rect(p,kx-.5,ky-2.4*k,kx+.5,y-ry+1,ACIER.d,3);for(const e of[-1,1]){const W=(ad?3.3:2.2)*a+.8;p.ell(kx+e*(W+.3),ky-4.4*k,W,ad?2.5:1.9,ACIER.l);if(a>.3)p.ell(kx+e*(W+.3),ky-4.4*k,W*.4,.9,ACIER.x);}
    for(const X of[-4,4]){p.ell(x+X*k,y+ry+.4,2.4*k,2.4*k,0x3a3f52);p.ell(x+X*k,y+ry+.4,1*k,1*k,f.l);}
    p.ell(x,y,rx,ry,(u,v,X,Y)=>abs(u+.12)<.055?r.x:v>.42?(v>.75?mix(b,r.d,.3):b):u<-.12?(v<-.5?f.h:v<-.1?f.l:f.m):shade(r)(u,v,X,Y));
    for(const[i,j]of[[-7,-1],[-4,-4],[1,-5]])p.set(x+i*k,y+j*k,0xfffbe0);
    eye(p,x+(ad?4:1),y-3,st,true);cheek(p,x+(ad?3:0),y+2);mouth(p,x+rx-1,y+1,st);
  },
  function doudou(p,{s,q,st,k,ad,r,b,f}){ // peluche en patchwork
    const x=cx+1,y=cy,rx=10.4*k,ry=8*k,t=x-rx,pt=(X,Y,c)=>((X+Y|0)&1?0xffffff:c);
    for(const e of[-1,1])p.ell(t-1.6*k,y+e*3.8*k+s,4*k,3.2*k,(u,v,X,Y)=>u*u+v*v>.7?pt(X,Y,f.d):v<-.3?f.l:f.m);
    p.ell(x-3*k,y-ry,3.6*k,3*k,(u,v,X,Y)=>u*u+v*v>.7?pt(X,Y,f.d):f.m);
    p.ell(x,y,rx,ry,(u,v,X,Y)=>{const i=Math.floor((X-x+22)/6),j=Math.floor((Y-y+20)/5.4),z=(i*2+j*3)%5,c=[r.l,b,f.l,r.m,0xffe48a][z],bord=((X-x+22)%6)<1||((Y-y+20)%5.4)<1;return bord?pt(X,Y,mix(c,0x3b1f6b,.35)):v>.62?mix(c,0x3b1f6b,.2):v<-.6?mix(c,0xffffff,.35):c;});
    p.poly([[x-1,y+4*k],[x-5*k,y+9*k+s],[x-1*k,y+10*k+s],[x+3*k,y+5*k]],f.m);
    const ex=x+(ad?4:1);p.ell(ex+1,y-1.4,3.5*(ad?1:.9),3.6*(ad?1:.9),(u,v)=>u*u+v*v>.62?0x7a4a2a:0xc9875a);eye(p,ex,y-3,st,!ad);cheek(p,ex-2,y+3);for(let i=0;i<4;i++)p.set(x+rx-4+i,y+3-(i>1?1:0),INK);if(st===2)p.ell(x+rx-3,y+4,1.5,1.2,0x7a2348);
  },
  /* ---- Néon ---- */
  function glitch(p,{s,q,st,k,ad,r,b,f}){ // poisson-hologramme
    const x=cx+1,y=cy,rx=9.6*k,ry=6.6*k,t=x-rx,d=[0,.8,0,-.8][q];
    const F=(i,j,c,e=0)=>{p.poly([[t+3+i,y+j],[t-6*k+i+e,y-7*k+s+j+e],[t-4*k+i,y+s+j],[t-6*k+i+e,y+7*k+s+j-e]],c);p.poly([[x-5*k+i,y-ry+2+j],[x-2*k+i,y-ry-5*k+j+e],[x+5*k+i,y-ry+2+j]],c);p.ell(x+i,y+j,rx-e,ry-e,c);};
    F(-1.5-d,-.5,f.m);F(1.5+d,.5,b);F(0,0,0xffffff,.3);const L=(X,Y)=>(Y+60+q)%3===0?mix(r.l,b,.45):(X+Y*2+60)%11===0?mix(r.m,f.m,.5):r.m;
    p.poly([[t+3,y],[t-4*k,y-4.6*k+s],[t-2.6*k,y+s],[t-4*k,y+4.6*k+s]],L);p.poly([[x-3.6*k,y-ry+2],[x-1.6*k,y-ry-3*k],[x+3.4*k,y-ry+2]],L);p.ell(x,y,rx-1.2,ry-1.2,(u,v,X,Y)=>L(X,Y));
    // tranches décalées, comme une image mal captée
    for(const[j,l]of[[-3,4],[2,5]]){const o=d*(j>0?-1:1)*1.4;for(let i=0;i<l;i+=p.e)p.set(x+(j>0?-rx:rx-l)+i+o,y+j*k,j>0?f.l:b,2);}
    p.ell(x+(ad?4.6:2),y-1.2,3.4*k+.3,3.4*k+.3,mix(b,0xffffff,.6));eye(p,x+(ad?3.6:1),y-3,st,!ad);mouth(p,x+rx-1.4,y+1.6,st);for(let i=0;i<3;i++)p.set(x-1+i*2,y+3*k,f.l);
  },
  function octet(p,{q,st,ad,r,b,f}){ // crabe-robot
    const g=H-2,x=cx,w=ad?9:6.4,h=ad?12:9,y1=g-(ad?5:4),y0=y1-h,u=[0,1,2,1][q],J=ramp(0x5a6280);
    for(const e of[-1,1]){for(const i of[0,1]){const l=(q+i)%2,X=x+e*(w-1.5-i*4);p.line(X,y1,X+e*3,y1+2,J.m);p.line(X+e*3,y1+2,X+e*3.4,g-l,J.l);p.ell(X+e*3.4,g-l,1.3,.8,f.m);}
      const Y=y0+4-(e>0?u:2-u)*.8,X=x+e*(w+4);p.line(x+e*w,y0+7,X,Y,J.m);p.ell(X+e*.8,Y-.6,ad?2.9:2.1,ad?2.9:2.1,r.m);p.line(X+e*1.6,Y-3.4,X+e*1.4,Y-1,-1);p.set(X,Y,f.h);}
    p.line(x+w-3,y0,x+w-1,y0-4,J.m);p.ell(x+w-1,y0-4.6,1.3,1.3,q%2?0xff3f6a:0xffc0d0);
    p.poly([[x-w,y0+2],[x-w+2,y0-.4],[x+w-1.4,y0-.4],[x+w+.6,y0+2],[x+w+.6,y1-1.4],[x+w-1.4,y1+.6],[x-w+2,y1+.6],[x-w,y1-1.4]],(X,Y)=>Y<y0+1.4?r.h:X<x-w+1.6?r.l:Y>y1-1.6?r.d:r.m);
    rect(p,x-w+2,y0+2.4,x+w-1.6,y1-3.4,(X,Y)=>(Y|0)%2?0x151a48:0x0d1030,3);const E=ad?[-5.4,2]:[-4,.6];for(const i of E)p.ell(x+i+1,y0+5.6,2.5,2.9,mix(f.m,0xffffff,.4));for(const i of E)eye(p,x+i,y0+4,st);
    for(let i=-1;i<2;i++)p.set(x+i,y0+(ad?8.4:6.6)-(i?1:0)+(st===2?.6:0),f.l);p.set(x-w+2,y1-1,0x4fe06a);p.set(x-w+4,y1-1,q%2?0xffd23f:0x7a6420);p.set(x-w+6,y1-1,0xff5a7d);
  },
  /* ---- Noël ---- */
  function epice(p,{q,st,ad,r,b,f}){ // étoile de mer en pain d'épices
    const g=H-2,R=ad?13:9,x=cx,w=[0,.06,0,-.06][q],y=g-R*.82,pt=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5+w*(i%4<2?1:-1),z=i%2?R*.6:R;pt.push([a,z]);}
    for(const[a,z]of pt)if(z===R)p.ell(x+cos(a)*(R-2.6),y+sin(a)*(R-2.6),ad?3.4:2.5,ad?3.4:2.5,(u,v)=>v<-.3?r.l:v>.5?r.d:r.m);
    p.poly(pt.map(([a,z])=>[x+cos(a)*z,y+sin(a)*z]),(X,Y)=>((X*7+Y*13+400)|0)%19===0?r.d:Y<y-R*.45?r.l:r.m);p.ell(x,y,R*.66,R*.64,(u,v)=>v<-.55?r.l:v>.6?r.d:r.m);
    // glaçage au bout des bras
    for(const[a,z]of pt)if(z===R){const n=ad?7:5;for(let i=0;i<n;i+=p.e){const o=i-(n-1)/2,d=R-3.6+((i|0)&1?.9:0);p.set(x+cos(a)*d-sin(a)*o,y+sin(a)*d+cos(a)*o,b,3);}}
    p.ell(x,y+R*.44,1.3,1.3,f.m);if(ad)p.ell(x,y+R*.7-1,1.1,1.1,VERT.m);face2(p,x-(ad?5:4),y-(ad?4:3),ad?7:5,st);cheek(p,x-(ad?7:5),y+1);cheek(p,x+(ad?5:3),y+1);for(const i of[-1,0,1])p.set(x+i,y+(i?1:2)+(st===2?1:0),st===2?0x7a2348:INK);
  },
  function flocon(p,{q,st,k,ad,r,b,f}){ // méduse boule à neige
    const y=ad?13:14,R=ad?10.6:7.2;
    for(let i=0;i<4;i++){const X=cx-6*k+i*4*k,L=(ad?11:7)-(i%2)*2;let e=X;for(let j=0;j<L;j+=p.e){e=X+sin(j*.5+i-q*PI/2)*1.4;p.set(e,y+R+j,(j|0)%4<2?f.m:0xffffff,2);}p.ell(e,y+R+L,1.2,1.3,OR.m);}
    p.ell(cx,y,R,R,(u,v,X,Y)=>{const d=u*u+v*v;return d>.87?0xffffff:v>.5?(v>.72?0xdfeaff:0xffffff):mix(r.l,0x3f86c8,Math.max(0,.24+v*.3));});
    for(const[X,h,w]of(ad?[[-6.4,7,2.4],[6.4,5.4,2]]:[[-4,4.4,1.7]])){p.poly([[cx+X-w,y+R*.52],[cx+X,y+R*.52-h],[cx+X+w,y+R*.52]],VERT.d);p.poly([[cx+X-w*.8,y+R*.52-h*.4],[cx+X,y+R*.52-h],[cx+X+w*.8,y+R*.52-h*.4]],VERT.m);p.set(cx+X,y+R*.52-h,0xffe27a);}
    for(let i=0;i<(ad?11:6);i++){const a=i*2.4+q*.35,d=R*.82*((i*.37)%1);p.set(cx+cos(a)*d,y-1.6+sin(a)*d*.7,0xffffff,3);}
    p.ell(cx-R*.42,y-R*.52,R*.24,R*.16,0xffffff);p.poly([[cx-R*.86,y+R*.74],[cx+R*.86,y+R*.74],[cx+R*.98,y+R+2],[cx-R*.98,y+R+2]],(X,Y)=>Y>y+R+.6?f.d:Y<y+R*.74+1.2?OR.m:f.m);
    face2(p,cx-(ad?4:3),y-2,ad?6:4,st,ad);cheek(p,cx-(ad?6:4),y+2.4);cheek(p,cx+(ad?4:2),y+2.4);mouth(p,cx+(ad?1:0),y+2.6,st);
  },
  /* ---- Abysses ---- */
  function hublot(p,{s,q,st,k,ad,r,b,f}){ // poisson en scaphandre
    const x=cx,y=cy+1,rx=9.4*k,ry=6.4*k,t=x-rx,hx=x+5.4*k,R=ad?7.8:5.8;
    p.poly([[t+3,y],[t-5*k,y-6*k+s*1.5],[t-3*k,y+s],[t-5*k,y+6*k+s*1.5]],fin(r));p.poly([[x-6*k,y-ry+2],[x-4*k,y-ry-3.4*k],[x+1*k,y-ry+2]],fin(r));p.ell(x,y,rx,ry,shade(r,b));p.poly([[x-2,y+2],[x-6*k,y+7*k+s],[x-1*k,y+7*k+s],[x+1,y+4]],fin(r));
    for(let i=0;i<9*k;i+=p.e)p.set(hx-R*.7-i,y-R*.5-sin(i/(9*k)*PI)*3.4*k,(i|0)%2?0x8a2f2a:0xb8443a,2);
    p.ell(hx-R*.6,y+.6,2.2*k,R*.86,f.d);for(const j of[-.6,-.1,.4])p.set(hx-R*.66,y+j*R,f.h);
    p.ell(hx,y-1,R,R,shade(f));p.ell(hx+R*.16,y-1,R*.74,R*.74,f.x);p.ell(hx+R*.16,y-1,R*.6,R*.6,(u,v)=>u+v<-.75?0xffffff:mix(0xa8ecff,r.m,.28));
    for(let i=0;i<8;i++){const a=i/8*TAU+.2;p.set(hx+R*.16+cos(a)*R*.67,y-1+sin(a)*R*.67,f.h);}p.ell(hx-1,y-R-1.4,1.9*k,1.5*k,f.l);
    eye(p,hx+(ad?.6:0),y-3,st,!ad);cheek(p,hx-(ad?1:0),y+1.4);if(st===2)p.ell(hx+3.4*k,y+1.6,1,1,0x5a1030);for(let i=0;i<2;i++)p.ell(hx+1+i*2.4,y-R-4-((q+i*2)%4),.9,.9,0xdff6ff);
  },
  function arete(p,{s,q,st,k,ad,r,b,f}){ // squelette de poisson, un peu pirate
    const x=cx+6*k,y=cy,R=6.8*k,L=ad?14:9,w=i=>sin(i*.35-q*PI/2)*.9*(i/L);
    for(let i=0;i<L;i+=p.e)for(let j=0;j<2;j+=p.e)p.set(x-R+1-i,y-.5+j+w(i),(i|0)%3===0?r.d:r.l,3);
    for(let i=0;i<(ad?4:3);i++){const d=2+i*3,X=x-R+1-d,h=(5.8-i*1.05)*k;for(const e of[-1,1]){p.line(X,y+w(d),X-1.6,y+w(d)+e*h,r.m);p.ell(X-1.6,y+w(d)+e*h,.8,.8,r.h);}}
    const T=x-R-L+1,o=w(L);p.poly([[T+2,y+o],[T-5*k,y-6*k+o+s],[T-3*k,y+o],[T-5*k,y+6*k+o+s]],(X,Y)=>(X+Y+80|0)%3===0?r.d:r.l);
    p.ell(x+2*k,y+4.2*k+(st===2?1.4:0),R*.66,2.4*k,(u,v)=>v<0?b:r.m);p.ell(x,y,R,R*.94,shade(r));for(let i=-2;i<4;i++)p.line(x+i*1.8*k+1,y+3.4*k,x+i*1.8*k+1,y+4.8*k,i%2?r.x:b);
    p.ell(x+(ad?3.4:2),y-.8,3*k+.4,3.3*k+.4,b);p.set(x+R-1.4,y+1.4*k,b);p.set(x+R-2.4,y+1.8*k,b);
    p.ell(x-.4,y-1.2,R+.5,R*.94,(u,v,X,Y)=>v<-.34-u*.12?((X*3+Y*5+90|0)%9===0?0xffffff:v<-.75?f.l:f.m):-1);p.poly([[x-R+1,y-3.4*k],[x-R-5*k,y-6*k+s],[x-R-3*k,y-3*k+s],[x-R-5*k,y-1*k+s]],f.d);
    eye(p,x+(ad?2.4:1),y-3,st,!ad);
  },
  /* ---- Sakura ---- */
  function yuzu(p,{s,q,st,k,ad,r,b,f}){ // carpe koï
    const x=cx+2,y=cy,rx=10.6*k,ry=5.6*k,t=x-rx,w=i=>sin(i+q*PI/2)*1.4,v0=(X,Y)=>t-X>4.6*k?0xffffff:(X-Y+60|0)%4===0?f.l:f.m;
    p.poly([[t+4,y],[t-3*k,y-6*k+w(0)],[t-9*k,y-9*k+w(1)],[t-6*k,y-1+w(2)],[t-9*k,y+8*k+w(3)],[t-3*k,y+6*k+w(4)]],v0);
    p.poly([[x-6*k,y-ry+1.6],[x-3*k,y-ry-4.4*k],[x+4*k,y-ry+1.6]],(X,Y)=>Y<y-ry-2*k?0xffffff:f.m);if(ad){p.poly([[x-6,y+3],[x-11,y+9+w(2)],[x-6,y+9+w(1)],[x-2,y+4]],v0);}
    p.ell(x,y,rx,ry,(u,v,X,Y)=>{const z=sin((X-x)*.44+1.9)+cos((Y-y)*.6+(X-x)*.2);return z>.75?(v<-.3?f.l:f.m):z>.6?f.l:v>.5?mix(b,0x8a6fb0,.28):v<-.5?0xffffff:r.m;});
    p.poly([[x+2*k,y+2*k],[x-3*k,y+8*k+s],[x+1*k,y+8*k+s],[x+5*k,y+3*k]],(X,Y)=>Y>y+6*k?0xffffff:f.m);
    p.line(x+rx-1,y+2,x+rx+2.4*k,y+4*k+s*.6,f.d);p.line(x+rx-2,y+2.6,x+rx,y+5.4*k+s*.6,f.d);eye(p,x+(ad?5:2),y-3,st,!ad);cheek(p,x+(ad?3.6:0),y+1.4);mouth(p,x+rx-1,y+1,st);
  },
  function lampion(p,{q,st,k,ad,r,b,f}){ // méduse-lanterne de papier
    const y=ad?14.5:15,rx=ad?10:7,ry=ad?9:6.4;
    for(let i=0;i<3;i++){const X=cx-4*k+i*4*k,L=(ad?8:5)+(i===1?3:0);for(let j=0;j<L;j+=p.e)p.set(X+sin(j*.4+i-q*PI/2)*1.1,y+ry+1.6+j,i===1?OR.m:r.l,2);if(i===1)p.ell(X+sin(L*.4+i-q*PI/2)*1.1,y+ry+1.6+L,1.3,1.6,OR.l);}
    p.line(cx,y-ry-2,cx,y-ry-5,f.d);p.ell(cx,y-ry-5,1.4,1,OR.m);
    p.ell(cx,y,rx,ry,(u,v,X,Y)=>{const n=((Y-y+40)|0)%(ad?4:3),g=1-u*u*1.05;return n===0?(g>.5?mix(r.m,b,.3):r.d):g>.84?mix(b,0xffffff,.35):g>.6?b:g>.34?mix(r.l,b,.45):g>.12?r.l:r.m;});
    for(const e of[-1,1])rect(p,cx-4.4*k,y+e*ry-(e<0?1.8:.4),cx+4.4*k,y+e*ry+(e<0?.2:1.6),(X)=>X<cx-2?f.l:f.m);
    fleur(p,cx-(ad?6.4:4.4),y+(ad?4:3),0xff8fb8,ad?1.2:.9,0xffffff);face2(p,cx-(ad?4:3),y-3,ad?6:4,st,ad);cheek(p,cx-(ad?6:4),y+1.6);cheek(p,cx+(ad?5:3),y+1.6);mouth(p,cx+(ad?1:0),y+2,st);
  },
  /* ---- Espace ---- */
  function orbite(p,{s,q,st,k,ad,r,b,f}){ // cosmonaute
    const x=cx-1,y=cy+2,rx=8.8*k,ry=6.2*k,t=x-rx,hx=x+6.4*k,hy=y-2.6*k,R=ad?7.8:5.9,P=ramp(0xff9a3c);
    flamme(p,x-7*k,y-ry+1,6*k,2*k,q);p.ell(x-3.4*k,y-ry+1,4.8*k,3.2*k,shade(ACIER));
    p.poly([[t+3,y],[t-4*k,y-5*k+s],[t-6*k,y-3.6*k+s],[t-4*k,y+s],[t-6*k,y+4*k+s],[t-4*k,y+5.4*k+s]],(X)=>X<t-2.4*k?f.m:r.d);
    p.ell(x,y,rx,ry,(u,v,X,Y)=>u>-.42&&u<-.22?f.m:shade(r,b)(u,v,X,Y));p.poly([[x-1,y+3*k],[x-4*k,y+8.4*k+s],[x,y+9*k+s],[x+3*k,y+4*k]],r.d);p.ell(x-2*k,y+8.6*k+s,1.7*k,1.2*k,f.m);
    p.ell(hx-R*.4,hy+R*.62,R*.72,2*k,f.m);p.ell(hx,hy,R,R,0xffffff);p.ell(hx,hy,R-1,R-1,0x24356e);p.ell(hx+.3,hy+1,R-1.9,R-2.3,shade(P,0xffe4b8));p.ell(hx-R*.45,hy-R*.55,R*.26,R*.18,0xffffff);
    p.line(hx-3*k,hy-R,hx-4*k,hy-R-3.4*k,ACIER.d);p.ell(hx-4*k,hy-R-3.8*k,1,1,q%2?0xff4d63:0xffc0c8);p.set(x+1,y+2,0x4fe06a);p.set(x+3,y+2,0xff5a7d);eye(p,hx+(ad?.4:0),hy-2.4,st,!ad);cheek(p,hx-(ad?1:0),hy+2);mouth(p,hx+R-3,hy+2,st);
  },
  function soucoupe(p,{q,st,k,ad,r,b,f}){ // petit visiteur dans sa soucoupe
    const y=18,W=ad?15.4:10.6,V=ramp(b);
    p.poly([[cx-4*k,y+3],[cx+4*k,y+3],[cx+9*k,y+14*k],[cx-9*k,y+14*k]],(X,Y)=>(Y+q+40|0)%3===0?mix(f.l,0xffffff,.3):(X+Y+40|0)%4===0?f.l:-1);
    p.ell(cx,y-4*k,8.4*k,8.2*k,(u,v)=>v>.55?-1:u*u+v*v>.84?0xffffff:mix(f.m,0xffffff,.42));p.line(cx-1,y-10*k,cx-3*k,y-15.4*k,V.d);p.ell(cx-3*k,y-16*k,1.3,1.3,V.h);p.line(cx+1,y-10*k,cx+3*k,y-14*k,V.d);p.ell(cx+3*k,y-14.6*k,1.3,1.3,V.h);
    p.ell(cx,y-4.4*k,5.8*k,5.6*k,shade(V));face2(p,cx-(ad?4:3),y-(ad?7:5),ad?5:3.4,st,ad);if(ad)p.ell(cx+.5,y-9.6,.9,.9,INK);mouth(p,cx+(ad?1:.6),y-(ad?1.4:1),st);p.ell(cx-5*k,y-8*k,1.4*k,1.8*k,0xffffff);
    p.ell(cx,y+.6,W,4*k,shade(r));p.ell(cx,y-.8*k,W*.72,1.8*k,r.l);const n=ad?6:4;for(let i=0;i<n;i++){const X=cx+(i-(n-1)/2)*W*.31;p.ell(X,y+1.8*k,1.15,1.05,[0xffe27a,0xff5a9d,0x5fe0ff][(i+q)%3]);}
  },
  /* ---- Atlantide ---- */
  function amphore(p,{q,st,k,ad,r,b,f}){ // bernard-l'ermite logé dans une amphore
    const g=H-2,vx=ad?13:14,B=ramp(b),R=ad?7.8:5.2,vy=g-(ad?11.4:7.6),l=q%2,bas=vy-R*1.14;
    for(let i=0;i<3;i++){const X=vx+(5+i*4)*k;p.line(X,g-6*k,X+(1+i)*k,g-((i+q)%2),r.d);}
    for(const e of[-1,1])for(let i=0;i<=14;i+=p.e*2){const a=-PI/2+i/14*PI;p.ell(vx+e*(3+cos(a)*(ad?4.4:3)),bas+1.6+sin(a)*(ad?4:2.8),.8,.8,B.d);}
    rect(p,vx-2.6*k,bas-3*k,vx+2.6*k,bas+2,(X)=>X<vx-1?B.l:X>vx+1.4?B.d:B.m);rect(p,vx-4.2*k,bas-5*k,vx+4.2*k,bas-3.4*k,B.l);
    const cle=(X,Y)=>{const i=((X-vx+40)|0)%5,j=(Y-vy+1.6)|0;return j<0||j>4?-1:j===0||j===4?1:i===0||j===2&&i<3||j===1&&i===3?1:0;};
    p.ell(vx,vy,R,R*1.16,(u,v,X,Y)=>{const c=cle(X,Y);return ad&&c===1?f.m:shade(B)(u,v,X,Y);});if(!ad)for(let i=-4;i<5;i++)if(p.get(Math.round(vx+i),Math.round(vy))>=0)p.set(vx+i,vy,f.m);
    p.ell(vx+(ad?10.6:7.6),g-4.6*k,6.2*k,4.4*k,shade(r));for(const e of[0,1]){const X=vx+(ad?17:11.6)+e*(ad?4:2.6),Y=g-(e?5:2.4)*k-(e?l:1-l);p.line(vx+13*k,g-4*k,X,Y,r.d);p.ell(X+1*k,Y-1*k,(e?3:2.3)*k,(e?2.8:2.1)*k,r.m);p.set(X,Y-2.2*k,r.h);p.line(X+2.4*k,Y-3.6*k,X+3.2*k,Y-.6*k,-1);}
    const ex=vx+(ad?9:6.4),ey=g-(ad?14:10);for(const e of[0,ad?5:3.6])p.line(ex+e+1,ey+4,ex+e+1,g-6*k,r.d);face2(p,ex,ey,ad?5:3.6,st);p.set(vx+(ad?13:9),g-4*k,INK);p.set(vx+(ad?14:10),g-4*k+(st===2?1:0),INK);cheek(p,vx+(ad?8:5),g-4*k);
  },
  function hoplite(p,{s,q,st,k,ad,r,b,f}){ // guerrier en bronze
    const x=cx,y=cy+1,rx=9.6*k,ry=6.4*k,t=x-rx,hx=x+5*k,R=ad?6.9:5,Z=ramp(0xd9923a);
    p.poly([[t+3,y],[t-5*k,y-6*k+s*1.5],[t-3*k,y+s],[t-5*k,y+6*k+s*1.5]],fin(r));p.ell(x,y,rx,ry,shade(r,b));
    // cimier rouge
    for(let a=-2.75;a<-.35;a+=.07){const z=R+(ad?5:3.4)+sin(a*3+q*PI/2)*.5;p.line(hx+cos(a)*(R-.6),y-1+sin(a)*(R-.6),hx+cos(a)*z,y-1+sin(a)*z,(a*7+40|0)%2?f.m:f.l);}for(let a=-2.75;a<-.35;a+=.12)p.set(hx+cos(a)*(R+.6),y-1+sin(a)*(R+.6),Z.x);
    p.ell(hx,y-1,R,R,(u,v,X,Y)=>v>.5&&u>.25?-1:shade(Z)(u,v,X,Y));p.poly([[hx+1,y-1.6],[hx+R+.4,y-2],[hx+R,y+3*k],[hx+3*k,y+5*k],[hx+1.6*k,y+1]],r.m);p.ell(hx+2.6*k,y-1,2.8*k+.3,2.8*k+.3,0x5a2f14);p.line(hx+R*.72,y-R*.8,hx+R+.4,y+2*k,Z.d);
    eye(p,hx+(ad?1.4:.6),y-3,st);mouth(p,hx+R-1.4,y+3*k,st);cheek(p,hx+1,y+3*k);
    if(ad){p.ell(x-4,y+2.4+s*.4,5.2,5.4,(u,v)=>{const d=u*u+v*v;return d>.72?Z.d:d>.55?f.m:v<-.3?Z.h:Z.l;});for(let i=-3;i<3.5;i+=p.e)p.set(x-4+i,y+2.4+s*.4+sin(i*1.7)*1.2,f.d,3);}else p.ell(x-3,y+2+s*.4,3,3.1,(u,v)=>u*u+v*v>.6?Z.d:Z.l);
  },
  /* ---- Rétro HD : dessinés en pixels deux fois plus gros ---- */
  function paladin(p,{s,q,st,k,ad,r,b,f}){ // chevalier
    const x=cx+1,y=cy+1,rx=9.4*k,ry=6.8*k,t=x-rx,C=ramp(b),hx=x+4.6*k,R=ad?7:5.2,o=sin(q*PI/2)*1.2;
    p.poly([[x-3*k,y-6*k],[t-3*k,y-6*k+o],[t-8*k,y-1*k-o],[t-7*k,y+8*k+o],[t-1*k,y+8*k-o],[x-4*k,y+4*k]],(X,Y)=>(X+Y*.4+60|0)%5<2?C.d:C.m);
    p.ell(x,y,rx,ry,(u,v,X)=>v>.4?r.d:v<-.45?r.h:((X-x+40)|0)%5<1?r.x:r.m);p.poly([[x-1,y+3*k],[x-5*k,y+9*k+s],[x,y+9*k+s],[x+3*k,y+4*k]],r.d);
    p.poly([[hx-2*k,y-R],[hx-8*k,y-R-5*k+o],[hx-5*k,y-R-7*k+o],[hx+1*k,y-R-4*k],[hx+2*k,y-R+1]],(X,Y)=>(X+Y+80|0)%4<2?ROUGE.l:ROUGE.m);
    p.ell(hx,y-1,R,R,(u,v)=>v<-.5?r.h:v>.45?r.d:u<-.5?r.d:r.l);for(let i=-R+1;i<R;i+=p.e)p.set(hx+i,y-1-R*.42,f.m,3);rect(p,hx-1*k,y-3*k,hx+R-.6,y+2.4*k,0x1b1f44,3);
    if(ad){rect(p,x+rx+1.4,y-7+o*.4,x+rx+2.6,y+5+o*.4,0xe8f0ff,3);rect(p,x+rx-.6,y+4+o*.4,x+rx+4.6,y+5+o*.4,f.m,3);rect(p,x+rx+1.4,y+6+o*.4,x+rx+2.6,y+8+o*.4,BOIS.m,3);}
    gros(p);p.ell(hx+(ad?3:2),y-1,2.4*k+.6,2.6*k+.4,mix(b,0xffffff,.72));eye(p,hx+(ad?2:1),y-3,st);
  },
  function coffret(p,{q,st,ad,r,b,f}){ // coffre vivant
    const g=H-2,w=ad?12:8,h=ad?9:6,y1=g-2,y0=y1-h,L=ad?7:5,o=(ad?2:1.4)+(st===2?(ad?5:3):[0,1,0,1][q]*.6),O=ramp(b),yl=y0-o;
    for(const e of[-1,1])for(const i of[0,1])rect(p,cx+e*(w-2-i*6)-1,y1+1,cx+e*(w-2-i*6)+1,g-((q+i+(e>0?1:0))%2),O.d,3);
    rect(p,cx-w+1,yl-1,cx+w-1,y0+1,0x2a1020,3);if(o>2.4){p.ell(cx+3,y0-.4,w*.5,o*.6,f.m);p.ell(cx+3,y0+1.2+(st===2?1:0),w*.34,2.2,f.l);}
    for(let i=0;i<(ad?6:4);i++){const X=cx-w+2+i*(w*2-3)/(ad?6:4);p.poly([[X,yl-.6],[X+3,yl-.6],[X+1.5,yl+Math.min(2.6,o)]],0xffffff);p.poly([[X+1,y0+.4],[X+4,y0+.4],[X+2.5,y0-Math.min(2.2,o*.7)]],0xffffff);}
    rect(p,cx-w,y0,cx+w,y1,(X,Y)=>abs(X-cx)>w-2.4||abs(X-cx+0)<.1?O.m:(Y-y0|0)%4===3?r.x:Y>y1-1.2?r.d:r.m);rect(p,cx-w,y0,cx+w,y0+1,O.m);rect(p,cx-w,y1-1,cx+w,y1,O.d);
    for(let i=-w;i<=w;i+=p.e){const e=(L+1)*Math.sqrt(Math.max(0,1-(i/(w+2.4))**2));rect(p,cx+i,yl-e,cx+i,yl-1,(X,Y)=>abs(i)>w-2.6||Y>yl-2.6?O.m:Y<yl-e+1.6?r.h:r.l);}
    rect(p,cx-2,y0-1,cx+2,y0+4,O.l,3);rect(p,cx-.6,y0+1,cx+.6,y0+3,0x2a1020,3);gros(p);
    for(const e of(ad?[-7,4]:[-5,2]))p.ell(cx+e+1,yl-(ad?4:3)+1.4,2.4,2.6,0xfff3c8);face2(p,cx-(ad?7:5),yl-(ad?4:3),ad?11:7,st);
  },
  /* ---- Briques ---- */
  function plot(p,{s,q,st,ad,r,b,f}){ // poisson en briques
    const J=ramp(b),o=s>0?1:s<0?-1:0;if(!ad){brique(p,10,18+o,4,4,f);brique(p,20,11,5,3,f);brique(p,13,14,13,5,r);brique(p,13,19,13,4,J,false);p.ell(23,16.5,2.7,2.7,0xffffff);eye(p,22,14.4,st);mouth(p,26,20,st);return;}
    brique(p,1,11+o,5,5,f);brique(p,1,22-o,5,5,f);brique(p,5,16,5,5,J);brique(p,9,17+(o>0?1:0),4,5,r,false);
    brique(p,14,5,6,4,f);brique(p,12,9,14,4,J);brique(p,10,13,22,5,r);brique(p,10,18,23,5,r,false);brique(p,12,23,17,4,J,false);brique(p,13,27+(q%2),6,3,f,false);
    for(const X of[15,21])rect(p,X,20,X+.9,20.9,r.h,3);p.ell(26.4,15.6,3.4,3.4,0xffffff);eye(p,25.4,13.6,st);cheek(p,22,19);mouth(p,32,20,st);
  },
  function pelle(p,{q,st,ad,r,b,f}){ // crabe de chantier
    const g=H-2,N=ramp(b),u=[0,1.4,2.6,1.4][q],k=ad?1:.72,x=ad?14:15,w=10*k;
    p.ell(x-w+2.6,g-2.6*k,3*k,2.8*k,N.m);p.ell(x+w-2.6,g-2.6*k,3*k,2.8*k,N.m);rect(p,x-w+2.6,g-5.2*k,x+w-2.6,g,N.m);for(let i=-w+1;i<w-1;i+=3)p.set(x+i+(q%3),g,N.l);for(const i of[-6,0,6])p.ell(x+i*k,g-2.6*k,1.7*k,1.6*k,f.l);
    const T=(x0,y0,x1,y1,c)=>{for(let i=0;i<=1;i+=.04)p.ell(x0+(x1-x0)*i,y0+(y1-y0)*i,1.5*k,1.5*k,c);},ax=x+6*k,ay=g-10*k,bx=x+12*k,by=g-(21*k)-u,ex=x+18.6*k,ey=g-13*k-u;T(ax,ay,bx,by,r.d);T(bx,by,ex,ey,r.m);p.ell(bx,by,1.9*k,1.9*k,f.l);
    p.poly([[ex-3.6*k,ey],[ex+1.4*k,ey-1],[ex+1*k,ey+5*k],[ex-3*k,ey+6*k],[ex-4.6*k,ey+3*k]],(X,Y)=>Y<ey+1?f.l:f.m);for(let i=0;i<3;i++)p.poly([[ex-4*k+i*2*k,ey+5*k],[ex-2.4*k+i*2*k,ey+5*k],[ex-3.4*k+i*2*k,ey+7.6*k]],f.h);
    rect(p,x-w,g-9.4*k,x+w-1,g-5.4*k,(X,Y)=>Y<g-8.6*k?r.l:X<x-w+4?((X+Y+60|0)%4<2?INK:r.m):Y>g-6.4*k?r.d:r.m);
    rect(p,x-w+2*k,g-21*k,x+4.6*k,g-9*k,(X,Y)=>Y<g-20*k?r.h:X<x-w+3.4*k?r.l:X>x+3.4*k?r.d:r.m);rect(p,x-w+3.8*k,g-19*k,x+3*k,g-11*k,(X,Y)=>X-Y*.5<x-w-g*.5+14*k?0xe8fbff:0x9fdcf5,3);
    p.ell(x-3*k,g-22*k,1.7*k,1.6*k,q%2?0xff7a1a:0xffc27a);face2(p,x-(ad?5:4.4),g-(ad?18:13),ad?5:3.4,st);cheek(p,x-(ad?6:5),g-(ad?13:9.4));mouth(p,x-(ad?1:1),g-(ad?13:9.4),st);
  },
  ];

  const C=(n,r,c,t,o={})=>({n,r,c,t,...o});
  const sp=[
    C('Virgule','commun',[0x6f9a3c,0xeef5c0,0xa8c85a],'Têtard pressé de grandir, il compte ses pattes chaque matin.',{v:.4}),
    C('Caracole','rare',[0xe9b98a,0xfff0dc,0xa8643c],'Escargot d\'eau. Arrive toujours, plus tard.',{m:'crab',v:.12}),
    C('Clic','commun',[0xff4a4a,0xffe9c0,0xffc933],'Poisson à remontoir. Trois tours de clé, et le voilà parti.',{v:.42}),
    C('Doudou','rare',[0x8fd0ff,0xfff0dc,0xffa8c8],'Cousu main, câliné longtemps, jamais lavé à plus de 30°.',{v:.24}),
    C('Glitch','commun',[0x1b1f5e,0x35f0ff,0xff3fd0],'Un hologramme qui saute une image sur trois.',{v:.44,g:.8}),
    C('Octet','rare',[0x9aa4c8,0x0d1030,0x35f0ff],'Crabe-robot. Dit « bip » pour oui, « bip » pour non.',{m:'crab',v:.26,g:.45}),
    C('Épice','commun',[0xc8823f,0xffffff,0xe0263c],'Étoile de mer en pain d\'épices. Sent la cannelle.',{m:'crab',v:.18}),
    C('Flocon','rare',[0xbfe8ff,0xffffff,0xe0263c],'Une boule à neige qui nage. Il y neige même en été.',{m:'jelly',v:.2,g:.4,h:40}),
    C('Hublot','commun',[0x2f8a90,0xdcf5e4,0xd8a04a],'Un poisson en scaphandre, au cas où.',{v:.24}),
    C('Arête','rare',[0xf2ecd8,0x2a2440,0xc8313f],'Vieux pirate, il n\'a plus que la peau sur les os. Sans la peau.',{v:.36,g:.35}),
    C('Yuzu','commun',[0xfff4ea,0xffffff,0xff6236],'Carpe koï. On raconte qu\'elle peut devenir dragon.',{v:.3}),
    C('Lampion','rare',[0xff5a40,0xffd98a,0x2a1c2c],'Lanterne de papier échappée d\'une fête.',{m:'jelly',v:.18,g:.85,h:40}),
    C('Orbite','commun',[0xf2f5ff,0xcfd8f0,0xff7a30],'Cosmonaute. Marche dans l\'eau comme sur la Lune.',{v:.28}),
    C('Soucoupe','rare',[0xb9c2dc,0x9dffa0,0x5fe0ff],'Il venait en paix. Il est resté pour les granulés.',{m:'jelly',v:.3,g:.7}),
    C('Amphore','commun',[0xe8604a,0xdc8c4a,0x3a1c1c],'Locataire d\'une amphore de deux mille ans. Loyer bloqué.',{m:'crab',v:.18,w:42}),
    C('Hoplite','rare',[0x3f8fd8,0xfff0d0,0xd8303c],'Garde le bac nuit et jour, surtout le jour.',{v:.34}),
    C('Paladin','commun',[0xa4b2d0,0x3f62e0,0xf0c050],'Chevalier de l\'onde. Niveau 1, mais motivé.',{v:.36}),
    C('Coffret','rare',[0xa8652e,0xffcf3a,0xff5a78],'Un coffre au trésor. Il mord un peu.',{m:'crab',v:.2}),
    C('Plot','commun',[0xe02a20,0xffc400,0x0a62d0],'Tout en briques. Se démonte pour passer sous les rochers.',{v:.32}),
    C('Pelle','rare',[0xffc400,0x2a2f38,0x9aa6b8],'Crabe de chantier. Creuse d\'abord, réfléchit ensuite.',{m:'crab',v:.2}),
  ];
  return{draw,sp,evo:evolutions(),K:{rect,etoile,fleur,feuille,roue,flamme,brique,gros,face2}};

  /* ---- les vingt évolutions : dr remplace le dessin, av passe derrière, ap devant ---- */
  function evolutions(){return[
    {n:'Rainette',t:'Le têtard a tenu parole. Un nénuphar pour chapeau.',c:[0x5fc04a,0xf6ffd0,0xff8fc0],w:46,h:44,o:[0,0],
      dr(p,{q,st,r,b,f}){const u=[0,1,2,1][q];p.poly([[15,27],[5,21+u],[1,30+u],[4,33+u],[9,30],[16,35]],r.d);p.ell(3,33+u,3.6,1.6,r.m);p.ell(24,29,12.4,9.2,shade(r,b));p.ell(24,20,11,7.6,shade(r));for(const X of[17.5,30])p.ell(X,14,4.2,4.2,(U,v)=>v<-.3?r.l:r.m);
        for(let i=0;i<14;i+=p.e)p.set(17+i,22+sin(i/13*PI)*2,INK);if(st===2)p.ell(24,24.4,4,2.2,0x7a2348);eye(p,16.4,12,st,true);eye(p,28.8,12,st,true);cheek(p,14,20);cheek(p,33,20);
        for(const[x,d]of[[16,-1],[32,1]]){p.line(x,33,x+d*4,39-u,r.d);p.line(x+.6,33,x+d*4+.6,39-u,r.m);p.ell(x+d*4.6,40-u,2.8,1.2,r.m);}for(const[x,y]of[[14,26],[18,28],[33,27]])p.ell(x,y,1.3,1.1,r.d);
        p.ell(24,8.8,11.4,2.9,(U,v,X)=>v<-.1?0x7fd05a:X%5===0?0x2f7a34:0x3f9a3f);p.poly([[24,8.8],[37,6],[37,10]],-1);fleur(p,20,5.6,f.m,1.9);}},
    {n:'Potager',t:'Sa coquille donne des radis au printemps.',c:[0xf0c79a,0xfff4e2,0x8f5a34],w:46,h:46,o:[4,12],
      av(){},ap(p,{q}){const w=sin(q*PI/2)*.6;p.ell(13,14.4,6.6,1.9,0x5a3a22);for(let i=0;i<6;i++)p.set(8+i*2,14,0x7a5230);
        p.line(13,14,13+w,3,0x3f8f3a);p.line(14,14,14+w,3,0x5fae4a);fleur(p,13.5+w,.6,0xffc22e,2.1,0x7a4a1c);for(const[x,c]of[[8.4,0xff5a7d],[18,0xff8a3c]]){p.ell(x,13,1.4,1.3,c);for(const a of[-2.2,-1.57,-.9])p.line(x,12,x+cos(a)*3.6+w*.5,12+sin(a)*3.6,0x4fae4a);}
        p.line(4.6,15,4.6,12,0xfff0dc);p.ell(4.6,11.4,2.4,1.7,0xe8382f);p.set(4,11,0xffffff);p.set(6,11,0xffffff);feuille(p,21,16,-.5,5,1.4,0x5fae4a,0x2f6f2a);}},
    {n:'Automate',t:'Plus besoin de clé : il se remonte le moral tout seul.',c:[0x1fa89a,0xfff0c8,0xffb928],w:50,h:48,o:[6,9],
      av(p,{q}){roue(p,8,16,6.4,9,OR,q*.17);roue(p,17,8,4.6,8,ACIER,-q*.2);},
      ap(p,{q,f}){roue(p,14,20,3.2,7,OR,q*.22);p.ell(24.6,11.6,5.4,1.2,0x2a2036);rect(p,21.6,5.6,27.6,10.8,(X,Y)=>Y>8.8?0xe0263c:X<23.2?0x4a3f66:0x2f2744,3);for(const e of[-1,1]){p.ell(26+e*1.6,23,1.7,.95,0x7a4322);p.set(26+e*3.4,22,0x7a4322);}for(let i=0;i<2;i++)p.ell(24.6,3-i*3.4-(q+i)%2,1.4+i*.6,1.2+i*.5,0xffffff);}},
    {n:'Édredon',t:'Le plus grand câlin du monde, avec des nageoires.',c:[0xb9a2ff,0xfff4e6,0x7fd6ff],w:48,h:48,o:[6,9],
      av(p,{q,f}){p.poly([[12,10],[-1,18+q%2],[-4,28],[3,31-q%2],[16,26]],(X,Y)=>((X>>2)+(Y>>2))&1?f.m:0xfff4e6);},
      ap(p,{q}){const w=sin(q*PI/2);p.poly([[16,10],[27,10],[22,-1],[12,-5+w],[9,0+w]],(X,Y)=>(Y+40|0)%4<2?0x4a6fe0:0x6f92ff);p.ell(8.6,1+w,2.6,2.6,0xffffff);for(let X=15;X<29;X+=p.e)p.ell(X,10.4,1.2,1.4,0xffffff);etoile(p,20,4,0xffe27a);for(const[x,y]of[[33,6],[36,2]]){p.line(x,y,x+2,y,0xffffff);p.line(x+2,y,x,y+2,0xffffff);p.line(x,y+2,x+2,y+2,0xffffff);}}},
    {n:'Cyberpunk',t:'Sa crête capte onze chaînes, dont trois interdites.',c:[0x12142e,0x3cfff0,0xff2a9d],w:50,h:48,o:[7,9],g:1,
      av(p,{q,b,f}){for(let i=0;i<7;i++){const x=9+i*2.6,h=8+sin(i*.9+q*PI/2)*1.6+(i===3?2:0);p.poly([[x-1.6,13],[x-1,13-h],[x+1.6,13]],i%2?f.m:f.l);}},
      ap(p,{q,b,f}){rect(p,20,14.4,30,17.4,(X,Y)=>(X+q*2+40|0)%7<2?0xffffff:Y<15.4?mix(b,0xffffff,.4):b,3);for(const[x0,y0,x1,y1]of[[12,20,16,20],[16,20,18,23],[14,17,10,17],[10,17,8,19]])p.line(x0,y0,x1,y1,b);for(const[x,y]of[[18,23],[8,19],[12,20]])p.ell(x,y,1,1,f.l);p.ell(17,24.6,1.2,1.2,0xffe14a);}},
    {n:'Mécha',t:'Deux tonnes d\'acier, un cœur de crevette.',c:[0xffc61f,0x10122e,0x35f0ff],w:54,h:48,o:[9,14],g:.6,
      av(p,{q}){for(const e of[-1,1]){rect(p,18+e*9-2,2,18+e*9+2,12,(X)=>X<18+e*9?ACIER.l:ACIER.d);p.ell(18+e*9,2,2.4,1.2,0x2a2036);p.ell(18+e*9,1.6-(q%2),1.7,1,FLAM.l);}flamme(p,8,22,5,2,q);},
      ap(p,{q,f}){for(const e of[-1,1]){p.poly([[18+e*8,13],[18+e*15,11],[18+e*17,17],[18+e*10,20]],(X,Y)=>(X+Y+60|0)%5<2?0x1a1230:0xffc61f);p.ell(18+e*13,15,1.4,1.4,f.l);}rect(p,14,10.6,22,12,ROUGE.m,3);p.poly([[17,10.6],[18,5],[19.6,10.6]],0xffffff);}},
    {n:'Chaumière',t:'Toit en sucre, murs en biscuit. Il neige dans la cheminée.',c:[0xcf8a45,0xffffff,0xe0263c],w:46,h:52,o:[5,18],
      av(p){rect(p,9,2,27,13,(X,Y)=>(Y|0)%4===3?0xa8652e:0xd99a55);rect(p,22,-13,25.4,-4,(X,Y)=>(Y+40|0)%3?0xb8443a:0xe88a7a);},
      ap(p,{q}){p.poly([[5,3],[18,-11],[31,3]],(X,Y)=>Y>1.4-abs(X-18)*.02?0xffffff:0x9a4f2a);for(let i=0;i<13;i+=p.e)for(const e of[-1,1])p.ell(18+e*i,-10.6+i*1.06,1.5,1.3,0xffffff);for(const[x,y,c]of[[12,-1,0xff5a7d],[18,-4,0x4fd65a],[24,-1,0xffd23f],[18,.4,0x35c7ff]])p.ell(x,y,1.3,1.3,c);
        rect(p,15.6,5,20.4,12,(X)=>X<16.4||X>19.8?0xffffff:0x8f2f3a,3);p.set(19,9,0xffd23f);for(const x of[11,24]){rect(p,x-1.6,5,x+1.6,8.4,0xffe9a0,3);p.line(x,5,x,8,0xffffff);}for(const e of[-1,1])for(let i=0;i<9;i+=p.e)p.set(18+e*11,13-i,(i|0)%3?0xffffff:0xe0263c,3);for(let i=0;i<3;i++)p.ell(24-i*1.4,-15-i*2.4-q*.4,1.3+i*.5,1.2+i*.4,0xffffff);}},
    {n:'Féerie',t:'Un château tient dedans, avec tout son hiver.',c:[0xa8dcff,0xffffff,0x2f57c8],w:48,h:50,o:[6,10],g:.8,
      av(p,{q}){for(let i=0;i<12;i++){const a=i/12*TAU+q*.13;p.poly([[18+cos(a-.12)*10,13+sin(a-.12)*10],[18+cos(a)*(i%2?16:13.4),13+sin(a)*(i%2?16:13.4)],[18+cos(a+.12)*10,13+sin(a+.12)*10]],i%2?0xffe9a0:0xffffff);}},
      ap(p,{q}){for(const[x,h]of[[22.4,7],[26,5]]){rect(p,x-1.4,17-h,x+1.4,18,0xcdb8f5,3);p.poly([[x-2.2,17-h],[x,12.6-h],[x+2.2,17-h]],0xff8fc0);}const v=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,R=i%2?1.9:4.4;v.push([18+cos(a)*R,-1.4+sin(a)*R]);}p.poly(v,(X)=>X>18?OR.m:OR.l);for(let i=0;i<7;i++)p.ell(10.6+i*2.5,25.4+(i%2)*.4,.95,.95,[0xff5a7d,0xffd23f,0x4fe08a][(i+q)%3]);}},
    {n:'Bathyscaphe',t:'Il est descendu si bas qu\'il a croisé son reflet.',c:[0xc98f3e,0xf6e2b0,0x2f8a90],w:54,h:46,o:[9,8],g:.85,
      av(p,{q}){const e=[4.6,3,1,3][q];for(const s of[-1,1])p.ell(1.6,19+s*(e+.6),1.6,e,ACIER.l);p.ell(3,19,2.2,2,OR.d);p.poly([[31,14],[46,8],[46,26],[31,20]],(X,Y)=>(X+Y+q|0)%2?0xfff3b0:-1);},
      ap(p,{q}){for(let i=0;i<8;i++)p.set(8+i*1.6,15.4-(i>1&&i<6?.8:0),0xffe9b0);for(const x of[9,13.6]){p.ell(x,20.4,2.3,2.3,0x6a4416);p.ell(x,20.4,1.5,1.5,0xffe27a);p.set(x-.6,19.8,0xffffff);}rect(p,13,4.4,14.4,11,ACIER.m,3);rect(p,13,3,18,4.6,ACIER.l,3);p.ell(18,3.8,1,1.2,0x9fe6ff);p.ell(31,14.6,2.4,2.4,OR.d);p.ell(31.6,14.6,1.6,1.6,0xffffff);}},
    {n:'Flibustier',t:'Son trésor ? Un granulé, daté de 1702.',c:[0xe8ffe8,0x1c1636,0x3fbf7a],w:50,h:50,o:[5,14],g:.75,
      av(p,{q}){for(let i=0;i<8;i++){const x=2+i*4,h=7+sin(i*1.7+q*PI/2)*3;p.poly([[x-2,20],[x+sin(q+i)*1.4,20-h-6],[x+2.4,20]],i%2?0x4fe0a0:0x9fffd0);}},
      ap(p,{q}){p.poly([[14,10],[16,5],[21,0],[28,0],[32,5],[35,10]],0x241f33);p.line(14,10,35,10,OR.m);p.line(14,11,35,11,OR.d);p.ell(24.6,5,2.5,2.2,0xffffff);p.set(24,5,0x241f33);p.set(26,5,0x241f33);p.line(21,8,28,8,0xffffff);p.poly([[16,5],[9,-3+q%2],[13,-5+q%2],[20,3]],0xff5a6d);p.set(27,22,OR.l);p.line(8,24,13,30,ACIER.l);p.line(13,30,10,32,ACIER.l);p.line(10,32,8,30,ACIER.l);}},
    {n:'Ryū',t:'La cascade était haute. La carpe est montée quand même.',c:[0xffe9a8,0xfffbe8,0xff4a2e],w:58,h:50,o:[10,11],g:.5,
      av(p,{q}){const w=i=>sin(i+q*PI/2)*1.6;for(const[x,y,s]of[[4,27,1],[27,30,.9]])for(const[i,j,R]of[[-3,.6,2.4],[0,-.4,3.2],[3.4,.6,2.4]])p.ell(x+i*s,y+j*s,R*s,R*s*.8,0xffffff);p.poly([[10,16],[-2,2+w(0)],[-9,2+w(1)],[-5,14+w(2)],[-9,30+w(3)],[0,27+w(4)]],(X,Y)=>(X+Y+60|0)%4===0?OR.l:ROUGE.m);p.poly([[4,14],[4,5+w(1)],[9,8],[12,1+w(2)],[15,7],[19,3+w(3)],[21,13]],(X,Y)=>Y<5?0xffb04a:0xff7a2a);},
      ap(p,{q,s}){for(const[x,d]of[[24,0],[29,2]]){for(const o of[0,1]){p.line(x+o,12.6,x-1.6+d+o,5,0xb8762a);p.line(x-1+d+o,8,x-4.4+d+o,4.6,0xd99a3a);p.line(x-1.6+d+o,5,x+.6+d+o,-.4,0xf0bc5a);}}for(let i=0;i<11;i+=p.e){p.set(30+i,20+sin(i*.5-q*PI/2)*1.6+i*.15,OR.m,2);p.set(29+i*.8,21+i*.55+sin(i*.5-q*PI/2)*1.2,OR.l,2);}for(let i=0;i<6;i++)p.ell(10+i*2.6,17.4+(i%2),1.2,1,OR.m);p.ell(37,27+s,3.6,3.6,(u,v)=>u*u+v*v>.72?0x8fc8f0:v<-.1&&u<.2?0xffffff:0xc8ecff);}},
    {n:'Matsuri',t:'Toute la fête tient dans ses trois lanternes.',c:[0xff3f5a,0xfff0a8,0x3a1c4a],w:54,h:52,o:[9,8],g:1,
      av(p,{q}){for(const[X,Y,c]of[[-2,12,0x5fd0ff],[38,12,0x9affb0]]){const y=Y+sin(q*PI/2+X)*1;p.line(X,y-7,18,-4,0x3a1c4a);p.ell(X,y,5,5.4,(u,v)=>((v+1)*3.4)%1<.22?mix(c,0x1d1038,.3):1-u*u>.6?0xffffff:c);rect(p,X-2.4,y-6.4,X+2.4,y-5.2,0x3a1c4a);rect(p,X-2.4,y+5,X+2.4,y+6.2,0x3a1c4a);p.line(X,y+7,X,y+11,OR.m);}},
      ap(p,{q}){for(let i=0;i<10;i++){const a=i/10*TAU+q*.16,R=i%2?8:6;p.line(18+cos(a)*3,-3+sin(a)*1.6,18+cos(a)*R,-3+sin(a)*R*.52,[0xffe27a,0xff8fc0,0x9affb0][i%3]);}p.ell(18,-3,2,1.4,0xffffff);for(const e of[-1,1])fleur(p,18+e*8.6,21,0xffa6cf,1.5,0xffffff);}},
    {n:'Fusée',t:'Compte à rebours permanent. Personne ne sait depuis quand.',c:[0xf6f8ff,0xd5def5,0xff3f3f],w:58,h:46,o:[13,7],g:.5,
      av(p,{q}){flamme(p,-1,20,11,4.6,q);p.poly([[6,14],[-5,4],[-7,12],[1,20]],ROUGE.m);p.poly([[6,26],[-5,36],[-7,28],[1,20]],ROUGE.d);rect(p,-2,16.6,1,23.4,ACIER.d);},
      ap(p,{q}){for(const x of[9,14]){p.ell(x,20.6,2.3,2.3,ACIER.d);p.ell(x,20.6,1.5,1.5,q%2?0x9fe6ff:0x5fc8ff);}p.poly([[17.4,11.6],[23.4,-1],[29.4,11.6]],(X,Y)=>X<21.5?ROUGE.l:X>26?ROUGE.d:ROUGE.m);p.poly([[21.2,4],[23.4,-1],[25.8,4]],0xffffff);p.ell(23.4,11.4,6,1.1,ACIER.l);for(const[x,y]of[[-9,4],[40,28],[36,-2]])etoile(p,x,y,0xfff0a8);}},
    {n:'Vaisseau-mère',t:'Il a appelé ses amis. Ils arrivent tous dîner.',c:[0xc8a8ff,0x9dffa0,0xff7ad9],w:56,h:50,o:[10,10],g:1,
      av(p,{q}){p.ell(18,20,23,5,(u,v)=>v<-.2?0xe6d6ff:0x8f6fd8);},
      ap(p,{q}){p.ell(18,20,23,5,(u,v)=>v>.05&&(v>.42?1:0)?0x6f52b8:-1);for(let i=0;i<9;i++){const a=PI*(.04+i/8*.92);p.ell(18+cos(a)*21,20.6+sin(a)*3.6,1.35,1.2,[0xffe27a,0x5fe0ff,0xff5a9d][(i+q)%3]);}for(const[x,y,d]of[[-6,8,0],[43,6,2]]){const Y=y+sin((q+d)*PI/2);p.ell(x,Y,4,1.4,0xc8d2f0);p.ell(x,Y-1.4,2,1.6,0x9dffa0);p.set(x-2,Y+.6,0xffe27a);p.set(x+2,Y+.6,0xff5a9d);}}},
    {n:'Temple',t:'Six colonnes, un fronton, et le chauffage par le sol.',c:[0xf06a50,0xf4ead2,0x2f5fb0],w:50,h:54,o:[6,20],
      av(){},ap(p,{q}){rect(p,2,9,25,11.4,(X,Y)=>Y<10?0xffffff:0xe0d2b0);for(let i=0;i<5;i++){const x=3+i*5;rect(p,x,-4,x+2,8.6,(X)=>X<x+.9?0xffffff:X>x+1.6?0xc9b990:0xefe4c8);rect(p,x-.6,-5,x+2.6,-4,0xffffff);rect(p,x-.6,8,x+2.6,9,0xffffff);}rect(p,1,-7.4,26,-5.4,(X,Y)=>(X+40|0)%4<2?0x2f5fb0:0xf4ead2);
        p.poly([[0,-7.6],[13.5,-15.4],[27,-7.6]],(X,Y)=>Y>-8.8?0xffffff:0xefe4c8);p.ell(13.5,-10.4,2.4,1.9,OR.m);p.set(13,-11,0xffffff);for(const x of[0,13.5,27])p.ell(x,x===13.5?-16.4:-8.6,1.3,1.4,OR.l);p.poly([[17,-14],[17,-20],[22,-18.6+(q%2)],[17,-17]],0x2f5fb0);}},
    {n:'Stratège',t:'Il commande aux vagues. Elles obéissent, à marée haute.',c:[0x2f6fd8,0xfff4d8,0xffc22e],w:54,h:52,o:[8,12],g:.4,
      av(p,{q}){for(let i=0;i<9;i++){const a=PI*.72+i*.16,w=sin(q*PI/2+i)*.8;p.poly([[16+cos(a-.09)*8,18+sin(a-.09)*8],[16+cos(a)*(19+w),18+sin(a)*(17+w)],[16+cos(a+.09)*8,18+sin(a+.09)*8]],i%2?0x9fe6ff:0x4fb0f0);}},
      ap(p,{q,s}){const y=s*.5;rect(p,36,3+y,37.2,34+y,OR.d,3);for(const x of[32,36.4,41]){rect(p,x,-3+y,x+1,5+y,OR.l,3);p.poly([[x-1.4,-2+y],[x+.5,-7+y],[x+2.4,-2+y]],OR.m);}rect(p,32,4+y,42,5.2+y,OR.m,3);for(let i=0;i<9;i++)p.set(19+i,9.6,OR.d);for(const[i,h]of[[0,3],[2,2],[4,4],[6,2],[8,3]])for(let j=0;j<h;j++)p.set(19+i,9-j,j>h-2?OR.h:OR.m);p.ell(27.4,25.6,3.4,3,(u,v,X)=>X%2?0xffffff:0xd6ecff);}},
    {n:'Champion',t:'A fini le jeu deux fois, dont une en apnée.',c:[0xffd050,0xd0302a,0xffffff],w:54,h:50,o:[8,12],g:.6,
      av(p,{q}){const w=sin(q*PI/2)*2;p.poly([[14,14],[4,-5+w],[-4,-8+w],[-2,2+w],[-6,6],[0,12],[6,20]],(X,Y)=>(X-Y+60|0)%5<2?0xdfe8ff:0xffffff);},
      ap(p,{q}){for(let i=0;i<26;i++){const a=i/26*TAU;p.set(22+cos(a)*7,1+sin(a)*2,i%4?OR.m:0xffffff);}for(const[x,y]of[[36,6],[34,30],[-3,24]])etoile(p,x,y,q%2?0xfff0a8:0xffc22e);p.poly([[11,20],[17,19],[17,25],[14,28],[11,25]],(X,Y)=>abs(X-14)<1?0xffffff:0x3f62e0);}},
    {n:'Magot',t:'Le couvercle ne ferme plus. Quel dommage.',c:[0x7a2f4a,0xffd84a,0xff7a94],w:48,h:50,o:[6,16],g:.35,
      av(p,{q}){for(let i=0;i<12;i++){const a=-PI*.98+i/11*PI*.96;p.ell(18+cos(a)*(9+(i%3)),18+sin(a)*(8+(i%2)*2),2.1,2.1,i%2?OR.l:OR.m);}for(const[x,y,c]of[[8,8,0x35c7ff],[27,7,0xff3d6e],[18,4,0x4fe08a]])p.poly([[x-2.4,y],[x,y-3],[x+2.4,y],[x,y+3]],c);},
      ap(p,{q}){for(let i=0;i<11;i++)p.set(13+i,3.6,OR.d);for(const[i,h]of[[0,3],[2,2],[5,4],[8,2],[10,3]])for(let j=0;j<h;j++)p.set(13+i,3-j,j>h-2?OR.h:OR.m);p.set(18,3,0xff3d6e);for(const[x,y]of[[3,33],[33,33],[30,32]])p.ell(x,y,2,1,OR.m);etoile(p,30,10+q%2,0xffffff);etoile(p,5,12-q%2,0xffffff);}},
    {n:'Mosaïque',t:'Mille pièces, zéro notice.',c:[0xff5a2a,0xffd21f,0x1f9ae0],w:52,h:48,o:[10,9],
      av(p,{q}){const C2=[0xe02a20,0xff8a1f,0xffd21f,0x2fb04a,0x1f7ae0,0x8a3fd0];for(let i=0;i<6;i++)brique(p,-8+(i%2),2+i*5+((q+i)%2),7,5,ramp(C2[i]),i===0);},
      ap(p,{q}){const V2=ramp(0x2fb04a),VI=ramp(0x8a3fd0);brique(p,14,1,4,4,V2);brique(p,20,3,4,6,VI);brique(p,26,6,4,4,ramp(0xff8a1f));for(const[x,y,c]of[[13,19,V2],[19,19,VI]])rect(p,x,y,x+3,y+3,(X,Y)=>Y<y+1?c.l:c.m);brique(p,14,27,8,3,V2,false);}},
    {n:'Chantier',t:'La grue monte toute seule, la nuit, sans permis.',c:[0xff9a1f,0x2a2f38,0xc8d2e4],w:56,h:56,o:[8,20],
      av(p,{q}){rect(p,2,-14,5,13,(X,Y)=>((X+Y+60|0)%4<2)?0xe02a20:0xffffff);rect(p,-4,-17,30,-14.4,(X,Y)=>((X+Y+60|0)%5<2)?0xe02a20:0xffffff);p.line(25,-14,25,-6+q,0x5a6280);p.line(26,-14,26,-6+q,0x5a6280);brique(p,22,-5+q,8,4,ramp(0x1f7ae0));rect(p,-5,-14,-1,-10,0x5a6280);},
      ap(p,{q}){p.ell(9.5,9,7.6,5.4,(u,v)=>v>.3?-1:v<-.4?0xffffff:0xf0f4ff);rect(p,1.6,10,18,11.4,0xd6dcea,3);rect(p,8.6,4,10.4,10,0xff5a2a,3);p.ell(5,2.6,1.6,1.4,q%2?0xffe27a:0xff7a1a);}},
  ];}
}
