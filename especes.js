// Douze espèces nées des unions, et une forme évoluée pour chacune des trente-quatre.
// Même principe que art.js : tout est dessiné par le code, tourné vers la droite.
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos;
export function especes(A){
  const{ramp,mix,shade,fin,dith,eye,cheek,mouth,INK,cx,cy,H}=A;
  // ---- petits motifs partagés
  const OR=ramp(0xffc22e),ROSE=ramp(0xff8fc0),VERT=ramp(0x4fae4a),GLACE=ramp(0x9fe6ff),ROUGE=ramp(0xe8304a),VIO=ramp(0x8f5cff);
  const gemme=(p,x,y,c)=>{p.set(x,y-1,0xffffff);p.set(x-1,y,c);p.set(x,y,c);p.set(x+1,y,c);p.set(x,y+1,c);};
  const etoile=(p,x,y,c,c2=0xffffff)=>{p.set(x,y,c2);p.set(x-1,y,c);p.set(x+1,y,c);p.set(x,y-1,c);p.set(x,y+1,c);};
  const fleur=(p,x,y,c,R=1.5)=>{for(let i=0;i<5;i++){const a=i/5*TAU-PI/2;p.ell(x+cos(a)*R*1.25,y+sin(a)*R*1.25,R,R,c);}p.ell(x,y,R*.8,R*.8,0xffe066);};
  const rayons=(p,x,y,r0,r1,a0,a1,n,w,f)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*(n>1?i/(n-1):.5),R=typeof r1==='function'?r1(i):r1,c=typeof f==='function'?f(i):f;p.poly([[x+cos(a-w)*r0,y+sin(a-w)*r0],[x+cos(a)*R,y+sin(a)*R],[x+cos(a+w)*r0,y+sin(a+w)*r0]],c);}};
  // demi-anneau incliné : d'abord la moitié du fond, puis celle de devant
  const anneau=(p,x,y,rx,ry,t,c,a0,a1,c2)=>{let X=null,Y=0;const n=40;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,u=cos(a)*rx,v=sin(a)*ry,q=x+u*cos(t)-v*sin(t),w=y+u*sin(t)+v*cos(t);if(X!==null)p.line(X,Y,q,w,c2!==undefined&&i%6<2?c2:c);X=q;Y=w;}};
  const branche=(p,x,y,a,l,n,c)=>{const X=x+cos(a)*l,Y=y+sin(a)*l;p.line(x,y,X,Y,c);if(n)for(const d of[-.55,.5])branche(p,X,Y,a+d,l*.72,n-1,c);else p.ell(X,Y,1,1,c);};
  const eclair=(p,x,y,s,c,l=0xfffbd0)=>{p.poly([[x,y],[x+3*s,y],[x+1.4*s,y+3*s],[x+3.6*s,y+3*s],[x-1.4*s,y+8*s],[x+.2*s,y+4.4*s],[x-1.8*s,y+4.4*s]],c);p.set(x+1*s,y+1*s,l);};
  const nuage=(p,x,y,s,c=0xffffff,d=0xcfe2ff)=>{for(const[i,j,r]of[[-2.4,.6,1.7],[0,-.4,2.3],[2.5,.5,1.8]])p.ell(x+i*s,y+j*s+.7,r*s,r*s*.82,d);for(const[i,j,r]of[[-2.4,.6,1.6],[0,-.4,2.2],[2.5,.5,1.7]])p.ell(x+i*s,y+j*s,r*s,r*s*.78,c);};
  const feuille=(p,x,y,a,l,w,c,d)=>{const u=cos(a),v=sin(a);p.poly([[x,y],[x+u*l*.45-v*w,y+v*l*.45+u*w],[x+u*l,y+v*l],[x+u*l*.45+v*w,y+v*l*.45-u*w]],c);p.line(x,y,x+u*l*.85,y+v*l*.85,d);};
  const pers=(p,a,c)=>{for(const[x,y]of a)p.set(x,y,c);};

  // ---- les nouvelles venues
  const draw=[
  function berlingot(p,{s,q,st,k,ad,r,b,f}){ // narval, Réglisse et Givre
    const x=ad?21:18,y=22,rx=12.5*k,ry=7.4*k,t=x-rx,up=[-1,1,3,1][q]*k;
    p.poly([[t+4,y-1],[t-3*k,y-6*k+s*2],[t-6*k,y-5*k+s*2],[t-2,y+s],[t-6*k,y+4*k+s*2],[t-3*k,y+5*k+s*2],[t+4,y+3]],r.d);
    // corne torsadée, rouge et blanche
    const n=ad?16:7,hx=x+rx-3*k,hy=y-3.4*k;for(let i=0;i<n;i+=p.e){const X=hx+i,Y=hy-i*.52,w=(1-i/n)*1.5+.2,c=(i|0)%4<2?0xff4d68:0xffffff;for(let j=-w;j<=w;j+=p.e)p.set(X+j*.4,Y+j,c,2);}
    p.ell(x,y,rx,ry,shade(r,b));
    for(const[i,j]of[[-7,-3],[-3,-5],[-9,0],[-5,-1],[1,-5],[-1,-3],[3,-3]])p.ell(x+i*k,y+j*k,1*k,.75*k,r.d);
    p.poly([[x+1*k,y+4*k],[x-5*k,y+10*k+up],[x-1*k,y+10*k+up],[x+5*k,y+5*k]],r.d);
    eye(p,x+(ad?6:2),y-3,st);cheek(p,x+(ad?5:1),y+1);mouth(p,x+rx-1,y+1,st);
  },
  function praline(p,{q,st,k,ad,r,b,f}){ // bernard-l'ermite, Pince et Perle
    const x=14,y=H-3-10*k,R=9.2*k,l=q%2;
    for(let i=0;i<3;i++){const X=x+(5+i*4)*k;p.line(X,H-7*k,X+(1+i)*k,H-2-((i+q)%2),r.d);}
    p.ell(x+9*k,H-2-5*k,6.6*k,4.4*k,shade(r));
    p.poly([[x-R*.6,y+R*.5],[x-R-3*k,y+R*.75],[x-R*.2,y+R*.95]],b);
    p.ell(x,y,R,R*.94,(u,v)=>{const a=Math.atan2(v,u),d=Math.hypot(u,v),z=((a+PI)/TAU*3+d*3.2)%1.5;return d<.2?r.d:z<.5?(v>.4?ramp(f.m).d:f.m):v<-.5?0xfffaf0:v>.5?mix(b,0x3b1f6b,.2):b;});
    for(const e of[0,1]){const X=x+(15+e*4.4)*k,Y=H-3-(e?5:2.6)*k-(e?l:1-l);p.line(x+12*k,H-3-4*k,X,Y,r.d);p.ell(X+1*k,Y-1*k,(e?3:2.4)*k,(e?2.8:2.2)*k,r.m);p.set(X,Y-2.4*k,r.h);p.line(X+2.4*k,Y-3.6*k,X+3.2*k,Y-.6*k,-1);}
    for(const e of[0,5]){p.line(x+(10+e)*k,H-3-6*k,x+(10.6+e*1.05)*k,H-3-12*k,r.d);}
    eye(p,x+9.6*k-1,H-3-15*k,st);eye(p,x+15*k-1,H-3-15*k,st);p.set(x+11*k,H-3-5*k,INK);p.set(x+12*k,H-3-5*k+(st===2?1:0),INK);cheek(p,x+7*k,H-3-5*k);
  },
  function chardon(p,{s,q,st,k,ad,r,b,f}){ // hérisson des mers, Pistache et Biscotte
    const x=21,y=21,R=8.8*k;
    p.poly([[x-R+2,y+1],[x-R-6*k,y-3*k+s],[x-R-7*k,y+2*k+s],[x-R-5*k,y+6*k+s]],fin(f));
    const n=ad?15:9;for(let i=0;i<n;i++){const a=PI*.86+i/(n-1)*PI*.92,L=R+(ad?6:3.6)+(i%2)*1.6+sin(i+q*PI/2)*.5;p.poly([[x+cos(a-.11)*R*.8,y+sin(a-.11)*R*.8],[x+cos(a)*L,y+sin(a)*L],[x+cos(a+.11)*R*.8,y+sin(a+.11)*R*.8]],i%2?r.m:r.d);p.set(x+cos(a)*L,y+sin(a)*L,f.h);}
    p.ell(x,y,R,R*.9,(u,v,X,Y)=>u*.8+v>.18?(v>.72?mix(b,r.d,.25):b):v<-.5?r.h:v<-.1?r.l:r.m);
    p.poly([[x-1,y+3],[x-5*k,y+7*k+s],[x-1*k,y+8*k+s],[x+3*k,y+5*k]],fin(f));
    eye(p,x+(ad?4:1),y-3,st,!ad);p.ell(x+R+.4,y+1,1.4*k,1.2*k,INK);cheek(p,x+(ad?2:-1),y+2);mouth(p,x+R-2,y+4*k,st);
  },
  function nougat(p,{s,q,st,k,ad,r,b,f}){ // lamantin, Caramel et Mochi
    const x=ad?24:20,y=17,rx=14*k,ry=8*k,up=[-2,0,2,0][q]*k;
    p.poly([[x-rx+4*k,y-2],[x-rx-4*k,y-3*k+s*2],[x-rx-9*k,y-4*k+s*3],[x-rx-10*k,y+s*3],[x-rx-8*k,y+5*k+s*3],[x-rx-3*k,y+4*k+s*2],[x-rx+4*k,y+4*k]],(X,Y)=>(X+40)%4===0?r.d:r.m);
    p.ell(x,y,rx,ry,shade(r,b));p.ell(x+10*k,y+.5*k,6.4*k,6*k,shade(r));
    for(const[i,j]of[[-6,-4],[-2,-5],[-9,-1],[3,-5],[-4,-2]])p.line(x+i*k,y+j*k,x+(i+1.4)*k,y+(j+.5)*k,r.d);
    p.ell(x+14*k,y+2.6*k,4*k,3.3*k,shade(ramp(mix(b,r.m,.45))));p.set(x+16*k,y+1*k,INK);p.set(x+14*k,y+1*k,INK);
    p.poly([[x+3*k,y+4*k],[x-3*k,y+11*k+up],[x+1*k,y+13*k+up],[x+7*k,y+6*k]],r.d);
    eye(p,x+(ad?9:5),y-3,st,!ad);cheek(p,x+8*k,y+2*k);if(st===2){p.set(x+15*k,y+4*k,0x5a1030);p.set(x+14*k,y+4*k,0xff6a88);}else p.set(x+15*k,y+3.4*k,INK);
    if(ad)for(const[i,j]of[[12,3],[13,4.4],[17,3]])p.set(x+i,y+j,r.d);
  },
  function grenadine(p,{s,q,st,k,ad,r,b,f}){ // dragonnet, Corail et Litchi
    const x=20,y=20,rx=9*k,ry=6*k,w=i=>sin(i*1.2+q*PI/2)*1.2,eventail=(X,Y)=>{const d=Math.hypot(X-x,Y-y);return(d|0)%4<1?b:(d|0)%4<3?f.m:r.d;};
    p.poly([[x-rx+2,y],[x-rx-6*k,y-7*k+w(0)],[x-rx-9*k,y-3*k+w(1)],[x-rx-9*k,y+4*k+w(2)],[x-rx-5*k,y+7*k+w(3)]],eventail);
    p.poly([[x+4*k,y-4*k],[x+3*k,y-15*k+w(1)],[x-2*k,y-13*k+w(2)],[x-7*k,y-14*k+w(3)],[x-6*k,y-3*k]],eventail);
    if(ad)p.poly([[x+2*k,y+4*k],[x-1*k,y+11*k-w(1)],[x-7*k,y+10*k-w(2)],[x-6*k,y+3*k]],eventail);
    p.ell(x,y,rx,ry,(u,v,X,Y)=>{const z=sin(X*.85+sin(Y*.9)*1.9)+cos(Y*.8+X*.25);return z>.55?f.m:z>.3?f.d:v<-.5?r.h:v<-.15?r.l:v>.55?r.d:r.m;});
    p.poly([[x+1*k,y+1*k],[x-5*k,y+5*k+s*1.5],[x-2*k,y+8*k+s*1.5],[x+3*k,y+4*k]],eventail);
    p.ell(x+5*k,y-.5,4*k,4.4*k,shade(r));
    eye(p,x+(ad?4:2),y-4,st,true);cheek(p,x+3*k,y+2);mouth(p,x+rx,y+2,st);
  },
  function zephyr(p,{s,q,st,k,ad,r,b,f}){ // baleine volante, Zeste et Titan
    const x=36*(ad?1:.74),y=ad?28:20,rx=21*k,ry=10*k,t=x-rx,up=[-9,-2,7,1][q]*k,pl=(X,Y)=>(X+Y)%5===0?r.d:(X+Y)%5<3?f.m:f.l;
    p.poly([[x+2*k,y-4*k],[x-4*k,y-15*k-up*.7],[x-12*k,y-20*k-up],[x-13*k,y-12*k-up*.5],[x-10*k,y-3*k]],(X,Y)=>(X+Y)%5===0?r.d:f.d);
    p.poly([[t+6*k,y-2*k],[t-3*k,y-5*k+s*2],[t-9*k,y-11*k+s*3],[t-4*k,y-12*k+s*3],[t+1*k,y-7*k+s*2],[t+5*k,y-12*k+s*3],[t+7*k,y-9*k+s*3],[t+5*k,y-3*k+s],[t+9*k,y+4*k]],pl);
    p.ell(x,y,rx,ry,(u,v,X,Y)=>{const d=dith(X,Y)?.05:-.05;return v+d>.26-u*.2?((X+2)%4===0&&v>.4?ramp(b).d:b):v+d<-.6?r.h:v+d<-.25?r.l:v+d<.1?r.m:r.d;});
    for(const[i,j]of[[-9,-4],[-3,-6],[4,-6],[-13,-1],[9,-4]])etoile(p,x+i*k,y+j*k,r.h);
    p.poly([[x+5*k,y+2*k],[x-4*k,y+12*k+up],[x-13*k,y+17*k+up*1.2],[x-12*k,y+9*k+up*.7],[x-7*k,y+3*k]],pl);
    for(let i=0;i<3;i++)p.line(x-(1+i*3)*k,y+(5+i*.6)*k,x-(5+i*3.4)*k,y+(12+i)*k+up*.9,f.h);
    for(let i=0;i<11*k;i+=p.e)p.set(x+rx-1-i,y+1.6*k+sin(i/(11*k)*PI)*2*k,INK);if(st===2)p.ell(x+rx-5*k,y+3.8*k,3*k,1.7*k,0x7a2348);
    eye(p,x+8*k,y-3*k,st);cheek(p,x+6*k,y+2*k);
    if(ad){nuage(p,x+16,y+12+(q%2),1,0xffffff,0xd5e6ff);nuage(p,x-24,y+9-(q%2),.8,0xffffff,0xd5e6ff);}
  },
  function bigarreau(p,{s,q,st,k,ad,r,b,f}){ // deux cerises inséparables
    const a=[13-(ad?0:-2),25+(q%2)],c=[25-(ad?0:3),22-(q%2)],R=(ad?6.6:4.7),tx=20,ty=ad?7:11;
    for(const[X,Y]of[a,c]){p.poly([[X-R+1,Y],[X-R-4*k,Y-3*k+s],[X-R-4*k,Y+3*k+s]],fin(f));}
    for(const[X,Y]of[a,c]){p.line(X,Y-R+1,X+(tx-X)*.45,ty+4,f.d);p.line(X+(tx-X)*.45,ty+4,tx,ty,f.d);}
    feuille(p,tx,ty,-.35+s*.08,ad?10:6,ad?3:2,f.m,f.d);if(ad)feuille(p,tx,ty,PI+.5-s*.08,7,2.3,f.l,f.d);
    for(const[X,Y]of[a,c]){p.ell(X,Y,R,R*.96,shade(r));p.ell(X-R*.35,Y-R*.45,R*.26,R*.2,0xffffff);eye(p,X+(ad?1:0),Y-2,st);cheek(p,X-1,Y+2.4);mouth(p,X+R-1,Y+2,st);}
  },
  function toc(p,{s,q,st,k,ad,r,b,f}){ // seiche, deux Tic
    const x=ad?20:17,y=16,rx=13*k,ry=7*k,o=i=>sin(i*.55-q*PI/2)*1.7;
    for(const e of[-1,1])for(let i=-rx*.92;i<rx*.72;i+=p.e){const h=ry*Math.sqrt(Math.max(0,1-(i/rx)**2)),Y=y+e*(h+1+(ad?1.6:.8)+o(i)*.6);for(let j=0;j<(ad?3:2);j+=p.e)p.set(x+i,Y-e*j,j>1?f.l:f.m,2);}
    for(let i=0;i<6;i++){const Y=y-3*k+i*1.3*k;for(let j=0;j<(ad?11:6);j+=p.e)p.set(x+rx*.78+j,Y+sin(j*.5+i-q*PI/2)*1.3+(i-2.5)*j*.12,(j|0)%3===2?f.h:i%2?r.m:r.d);}
    p.ell(x,y,rx,ry,(u,v,X,Y)=>{const z=((X+Math.round(sin(Y*.7)*1.6)+60)%6);return z<2&&v<.5?r.d:v>.55?b:v<-.55?r.h:v<-.1?r.l:r.m;});
    p.ell(x+rx*.72,y+.4,5*k,5.4*k,shade(r));
    eye(p,x+rx*.72-1,y-3,st,true);cheek(p,x+rx*.5,y+3*k);
  },
  function orage(p,{q,st,k,ad,r,b,f}){ // nuage d'orage, deux Nimbus
    const y=ad?13:11,R=9*k,fl=q===1;
    for(let i=0;i<5;i++){const X=cx-R*.75+i*R*.375,w=sin(i*1.4+q*PI/2)*1.2;if(i%2===0){if(ad)eclair(p,X-1+w,y+6*k,1.45,fl?0xffffff:f.m);else eclair(p,X-1+w,y+5*k,.9,f.m);}else for(let j=0;j<(ad?13:7);j+=p.e)p.set(X+sin(j*.6+i-q*PI/2)*1.3,y+5*k+j,(j|0)%3===2?r.h:r.l);}
    for(const[i,j,a]of[[-6.4,2,5],[6.4,2,5],[-3.4,-2.6,5.4],[3.6,-3,5],[0,1.4,7.6]])p.ell(cx+i*k,y+j*k,a*k,a*.86*k,(u,v,X,Y)=>v>.62?r.d:v<-.5?r.h:v<-.05?r.l:r.m);
    if(fl)p.ell(cx+4*k,y-3*k,2.4*k,1.6*k,b);
    eye(p,cx-4*k-1,y-1,st);eye(p,cx+3*k,y-1,st);p.set(cx,y+3,INK);if(st===2)p.set(cx,y+4,0xff6a88);p.line(cx-5*k-1,y-3,cx-2*k,y-2,r.x);p.line(cx+6*k,y-3,cx+2.4*k,y-2,r.x);
  },
  function angelique(p,{s,q,st,k,ad,r,b,f}){ // dragon-feuille, deux Vanille
    const x=22,y=17,w=i=>sin(i*1.1+q*PI/2)*.16,sp=[[2,-4,3],[0,-1,3.2],[-2,2,3.8],[-4.4,5,3.6],[-7,7.6,2.8],[-10,9.4,2.2],[-13,10,1.7],[-15.6,8.8,1.3],[-16.6,6.4,1]];
    const F=[[0,-3,-2.2,9],[-2,1,-2.7,10],[-5,4,-2.3,9],[-9,8,-2,8],[-14,9,-2.4,7],[-1,3,1.2,9],[-5,7,1.5,9],[-10,10,1.7,7]];
    (ad?F:F.filter((_,i)=>i%2===0)).forEach(([i,j,a,L],n)=>{const X=x+i*k,Y=y+j*k,A2=a+w(n);p.line(X,Y,X+cos(A2)*L*.4*k,Y+sin(A2)*L*.4*k,r.d);feuille(p,X+cos(A2)*L*.35*k,Y+sin(A2)*L*.35*k,A2,L*.7*k,2.1*k,n%2?f.m:f.l,f.d);});
    for(const[i,j,R]of sp)p.ell(x+i*k,y+j*k,R*k+.3,R*k+.3,(u,v,X,Y)=>u+v>.75?b:(X+Y+60)%4===0?r.d:v<-.4?r.h:v<.1?r.l:r.m);
    p.ell(x+4.6*k,y-6*k,4.2*k,3.6*k,shade(r));p.poly([[x+7*k,y-7.4*k],[x+16*k,y-5.6*k],[x+16*k,y-3.6*k],[x+6*k,y-3.6*k]],(X,Y)=>Y<y-5*k?r.l:r.m);
    feuille(p,x+3*k,y-9*k,-1.9+w(2),7*k,1.7*k,f.m,f.d);if(ad)feuille(p,x+6*k,y-9*k,-1.1+w(3),5*k,1.4*k,f.l,f.d);
    eye(p,x+4.4*k,y-8*k,st);cheek(p,x+4*k,y-3.6*k);if(st===2)p.set(x+16*k,y-4.6*k,0x5a1030);
  },
  function eclipse(p,{q,st,k,ad,r,b,f}){ // une lune, deux Cosmo
    const x=23,y=20,R=8.6*k,g=[0,.4,.8,.4][q];
    p.ell(x,y,R+2.6+g,R+2.6+g,(u,v,X,Y)=>dith(X,Y)&&u<.2?-1:f.d);p.ell(x+.8,y-.8,R+1.2+g*.6,R+1.2+g*.6,f.m);
    if(ad)anneau(p,x,y,R*1.95,R*.52,-.34,f.l,PI,TAU,b);
    p.ell(x,y,R,R,(u,v,X,Y)=>{const d=(u+.38)**2+(v-.36)**2;return d>1.32?f.h:d>1.05?f.l:v<-.4&&u>-.3?r.l:v>.5?r.d:r.m;});
    for(const[i,j,a]of[[-4,-3,1.6],[-2,4,1.3],[-6,1,1]])p.ell(x+i*k,y+j*k,a*k,a*k*.8,r.d);
    if(ad)anneau(p,x,y,R*1.95,R*.52,-.34,f.m,0,PI,0xffffff);
    p.ell(x+(ad?3:1),y-1.4,3,3.1,0x9d92f0);eye(p,x+(ad?2:0),y-3,st);cheek(p,x-1,y+2);p.set(x+5*k,y+3*k,0xffffff);if(st===2)p.set(x+5*k,y+4*k,0xff6a88);
    for(const[i,j]of ad?[[-15,-9],[12,-12],[14,8]]:[[-9,-7],[9,-8]])p.set(x+i,y+j,(q+i)%2?0xffffff:f.h);
  },
  function mire(p,{s,q,st,k,ad,r,b,f}){ // la mire de la télé : tout le Carnet réuni
    const x=21,y=20,R=9.6*k,B=[0xf4f4f4,0xffe14a,0x35dbe8,0x4fd65a,0xe15ad8,0xf0453c,0x3d62ee],D=(X,Y)=>(((X>>1)+(Y>>1))&1)?0x1c1a2a:0xf4f4f4;
    p.poly([[x-R+2,y],[x-R-7*k,y-7*k+s*1.5],[x-R-5*k,y+s],[x-R-7*k,y+7*k+s*1.5]],X=>{const g=Math.max(0,Math.min(5,Math.round((x-R-X)/1.4)));return[0xf4f4f4,0xcfcfcf,0xa2a2a2,0x757575,0x4a4a4a,0x262626][g];});
    p.poly([[x-5*k,y-R+2],[x-7*k,y-R-4*k],[x-2*k,y-R-2*k],[x+1*k,y-R+1]],D);p.poly([[x-4*k,y+R-2],[x-6*k,y+R+4*k+s],[x,y+R+1*k],[x+2*k,y+R-2]],D);
    if(ad)for(const e of[-1,1]){p.line(x+2,y-R+1,x+2+e*5+s*.4,y-R-7,0xb9bfd2);p.ell(x+2+e*5+s*.4,y-R-7,1.2,1.2,0xf0453c);}
    p.ell(x,y,R+.6,R*.96,(u,v,X,Y)=>{if(u*u+v*v>.86)return 0x1c1a2a;const i=Math.max(0,Math.min(6,Math.floor((u+.93)/1.86*7)));return v>.6?(X>x?0x1c1a2a:0xf4f4f4):v>.42?B[6-i]:v<-.72?mix(B[i],0xffffff,.45):B[i];});
    p.poly([[x-3*k,y+2*k],[x-8*k,y+3*k+s*1.5],[x-7*k,y+7*k+s*1.5],[x-1*k,y+5*k]],D);
    eye(p,x+(ad?4:2),y-3,st,!ad);cheek(p,x+(ad?2:0),y+2);mouth(p,x+R-1,y+2,st);
  }];

  const sp=[
    {n:'Berlingot',r:'union',c:[0xa9b8e6,0xffffff,0xff7a94],w:46,h:36,v:.36,big:1.15,t:'Narval à corne de sucre, né de Réglisse et Givre.'},
    {n:'Praline',r:'union',c:[0xf07a3c,0xffeed2,0xc77fd6],w:40,h:34,m:'crab',v:.18,t:'Bernard-l\'ermite très casanier, né de Pince et Perle.'},
    {n:'Chardon',r:'union',c:[0x8a5fd0,0xffe9d6,0xff8fc0],w:40,h:38,v:.24,t:'Pique beaucoup, câline encore plus. Né de Pistache et Biscotte.'},
    {n:'Nougat',r:'union',c:[0xb8a894,0xfff1dc,0x8f7f6c],w:50,h:34,v:.2,big:1.2,t:'Lamantin qui prend tout son temps. Né de Caramel et Mochi.'},
    {n:'Grenadine',r:'union',c:[0xff6a3a,0xffd84a,0x2f6cf0],w:38,h:36,v:.28,t:'Un feu d\'artifice à nageoires, né de Corail et Litchi.'},
    {n:'Zéphyr',r:'union',c:[0x6a7fe0,0xf7f2ff,0x9fd8ff],w:68,h:52,v:.24,big:1.75,lv:3,t:'Baleine ailée qui rêve du ciel. Née de Zeste et Titan.'},
    {n:'Bigarreau',r:'doublon',c:[0xd61f45,0xffd0d8,0x5fae4a],w:38,h:36,v:.3,t:'Deux cerises, une seule tige : jamais l\'une sans l\'autre.'},
    {n:'Toc',r:'doublon',c:[0xe08a3a,0xfff0d0,0x37c9c0],w:46,h:32,v:.3,t:'Seiche farceuse. Tic l\'a cherchée partout.'},
    {n:'Orage',r:'doublon',c:[0x5b6796,0xfff6b0,0xffd62e],w:38,h:36,m:'jelly',v:.2,g:.7,t:'Gros nuage grognon, cœur tendre.'},
    {n:'Angélique',r:'doublon',c:[0xd9b04a,0xfff3c4,0x5fb84f],w:44,h:36,v:.15,t:'Dragon-feuille : on la prend toujours pour une plante.'},
    {n:'Éclipse',r:'doublon',c:[0x2a2550,0xffffff,0xffa53a],w:46,h:40,v:.24,g:.9,t:'La nuit en plein jour. Deux lanternes l\'ont allumée.'},
    {n:'Mire',r:'ultime',c:[0x4a90e8,0xffffff,0xffd23f],w:40,h:38,v:.32,g:.6,t:'La mire de la télé, réveillée par un Carnet complet.'},
  ];

  // ---- formes évoluées : n nom, c couleurs, w h grille, o décalage, av derrière, ap devant
  const evo=[
    {n:'Mandarin',t:'Un petit soleil qui nage.',c:[0xff5a1f,0xffe9a8,0xffc22e],w:46,h:44,o:[7,5],
      av(p,{q,f,r}){rayons(p,19,18,7,i=>14+(i%2)*2+(q===i%4?1:0),PI*.55,PI*1.62,9,.17,i=>i%2?f.m:r.l);p.poly([[11,18],[-1,8+q%2],[-4,13],[2,18],[-4,24],[-1,29-q%2]],fin(f));},
      ap(p,{f}){for(const[x,y]of[[16,16],[13,18],[17,20],[13,14]]){p.line(x-1,y,x,y+1,f.m);p.line(x,y+1,x+1,y,f.m);}for(const[x,h]of[[20,6],[23,8],[26,6]])p.poly([[x-1.6,12.5],[x+.4,12-h],[x+1.8,12.5]],f.m);}},
    {n:'Diva',t:'Ses voiles ont leur propre public.',c:[0x7a3ff0,0xffe0ff,0xff6fd0],w:52,h:46,o:[11,5],
      av(p,{q}){const w=i=>sin(i*1.1+q*PI/2)*1.8,v=(X,Y)=>(X*2+Y)%7===0?0xffffff:(X+Y)%5<2?OR.l:OR.m;p.poly([[17,18],[8,3+w(0)],[-3,1+w(1)],[-9,9+w(2)],[-4,18+w(3)],[-10,28+w(4)],[-2,36+w(5)],[9,33+w(6)]],v);p.poly([[20,14],[14,0+w(2)],[25,-2+w(1)],[27,14]],v);},
      ap(p,{q}){for(const[x,y]of[[8,10],[5,20],[9,28],[15,8],[13,32]])etoile(p,x,y,0xffd6f6);for(let i=0;i<7;i++)p.set(23+i,13,OR.m);for(const[i,h]of[[0,1],[3,4],[6,1]])for(let j=0;j<h;j++)p.set(23+i,12-j,OR.l);gemme(p,26,12,0xff4d9a);}},
    {n:'Cactus',t:'Fleurit quand on a la main verte.',c:[0x3fae5a,0xeaffd8,0xffd23f],w:46,h:46,o:[5,7],
      av(p,{q,f,r}){rayons(p,19,18,7,i=>13.5+(i%2)*2.6,.35,TAU-.35,17,.13,i=>i%2?f.m:0xffffff);for(const[x,y,d]of[[7,14,-1],[10,27,1]]){p.ell(x-1,y,3,2.4,r.m);p.ell(x-3,y+d*3,2.3,3.4,r.l);}},
      ap(p,{r}){for(const x of[-4,-1,2])for(let j=-6;j<7;j+=2)p.set(19+x-Math.abs(j)*.12*Math.sign(x),18+j,r.h);fleur(p,18,9,0xff5fa8,1.9);}},
    {n:'Récif',t:'Une forêt de corail à lui tout seul.',c:[0xff3f7a,0xfff4e0,0xff9d2e],w:46,h:50,o:[8,8],
      av(p,{q}){const w=sin(q*PI/2)*.08;branche(p,16,13,-2.1+w,8,2,0xff7fb0);branche(p,21,12,-1.45+w,7,2,0xffb04a);branche(p,15,24,2.2-w,7,2,0xff7fb0);},
      ap(p,{f}){for(let j=-5;j<=5;j++)p.set(14+(Math.abs(j)>3?1:0),18+j,f.m);for(const[x,y]of[[25,13],[13,22],[20,25]])p.ell(x,y,1.1,1.1,0x7ff0e0);}},
    {n:'Cirrus',t:'Traîne toujours un arc-en-ciel derrière elle.',c:[0xd6ecff,0xffffff,0x7fc8ff],w:46,h:46,o:[5,8],g:.8,
      av(p,{q}){const C=[0xff6a7d,0xffb04a,0xffe85a,0x5fe08a,0x5fb0ff,0xb07bff];for(let i=0;i<6;i++){const X=cx-7.5+i*3;for(let j=0;j<17;j+=p.e)p.set(X+sin(j*.45+i*.8-q*PI/2)*1.7,17+j,C[i],2);}anneau(p,18,1,6.5,1.7,0,OR.m,0,TAU,0xffffff);},
      ap(p,{q}){nuage(p,7,21,.7);nuage(p,29,20,.7);nuage(p,18,22+q%2*.5,.75);}},
    {n:'Supernova',t:'Trois lanternes, et une étoile à l\'intérieur.',c:[0x5a1fb8,0xffb3f2,0xff5fd0],w:48,h:46,o:[7,8],g:.95,
      av(p,{q}){rayons(p,17,18,6,i=>(i%2?16:12.5)+(q===i%4?1:0),0,TAU*13/14,14,.1,i=>i%2?0xffd84a:0xff7ad9);},
      ap(p,{q,r}){for(const[x0,y0,x,y]of[[13,12,7,1],[17,11,17,-3]]){p.line(x0,y0,x,y,r.l);p.ell(x,y,2,2,q%2?0xffffff:0xfff6a8);p.ell(x,y,1,1,0xffffff);}for(const[x,y]of[[12,16],[15,22],[20,14],[10,20]])etoile(p,x,y,0xff9df0);}},
    {n:'Boréale',t:'L\'aurore descendue dans l\'eau.',c:[0x37e6b0,0xf4fff8,0x9a5cff],w:52,h:50,o:[11,9],g:.7,
      av(p,{q}){for(let i=0;i<7;i++){const X=-8+i*4,h=20+sin(i*1.7+q*PI/2)*5,c=[0x37e6b0,0x5fd0ff,0x9a5cff][i%3];for(let j=0;j<h;j+=p.e)p.set(X+sin(j*.25+i)*1.4,17-h*.6+j,(j|0)%3===2?0xffffff:c,2),p.set(X+1+sin(j*.25+i)*1.4,17-h*.6+j,c,2);}},
      ap(p){for(let i=0;i<9;i++)p.set(21+i,11,OR.m);for(const[i,h]of[[0,3],[2,2],[4,6],[6,2],[8,3]])for(let j=0;j<h;j++)p.set(21+i,10-j,j>h-2?OR.h:OR.m);gemme(p,25,11,0x9a5cff);}},
    {n:'Colosse',t:'Une armure, et toujours pas de cou.',c:[0x2f6fd0,0xcfe6ff,0xffc22e],w:54,h:46,o:[9,12],
      av(p,{q,r}){rayons(p,18,24,6,11.5,PI*1.12,PI*1.88,7,.16,i=>i%2?OR.m:r.l);},
      ap(p,{q,r}){const u=[0,1,2,1][q];for(const e of[-1,1]){const X=18+e*15,Y=13-(e>0?u:2-u);p.line(18+e*10,21,X,Y+5,r.d);p.ell(X,Y,5.2,5.6,r.m);p.ell(X-1,Y+1,3,3,r.l);p.poly([[X-1.6,Y-7],[X+1.8,Y-7],[X+.3,Y]],-1);for(let j=0;j<4;j++)p.line(X-.2,Y-6+j,X+.4,Y-6+j,-1);p.set(X-4,Y-1,OR.m);p.set(X+4,Y-1,OR.m);p.set(X-2,Y+4,OR.h);p.set(X+2,Y+4,OR.h);}for(const x of[12,15,21,24])p.ell(x,27,1,1,OR.m);p.line(11,24,13,25,OR.l);p.line(25,24,23,25,OR.l);}},
    {n:'Cachou',t:'Noir comme la nuit, doux comme un bonbon.',c:[0x141a30,0xeef6ff,0x4fd0ff],w:50,h:44,o:[7,9],g:.3,
      av(p,{s,r}){p.poly([[12,14],[9,-4],[13,-6],[20,13]],(X)=>X>14?0x4fd0ff:r.m);},
      ap(p,{q}){const c=0x4fd0ff;for(let i=0;i<14;i+=p.e)p.set(8+i,14.6+sin(i*.8)*1.2,c);for(let i=0;i<7;i+=p.e)p.set(9+i,17+sin(i+q)*.4,c);etoile(p,15,17,c);gemme(p,25,11.4,0x9fe8ff);}},
    {n:'Lotus',t:'Une fleur a poussé pendant qu\'il souriait.',c:[0xffc4dc,0xfff6fa,0xff5fa8],w:50,h:46,o:[8,9],
      av(p,{q}){const w=sin(q*PI/2)*.07;for(const[a,l]of[[-2.75,13],[-2.35,14],[-1.95,13],[2.85,12],[-1.1,11],[-.7,12],[-.3,11]])feuille(p,23,17,a+w*(a<-1.5?1:-1),l,3,ROSE.l,ROSE.m);},
      ap(p){for(const x of[6,9,12,15])p.ell(x,17-(x>10?1:0),1,1,OR.m);for(const[a,l]of[[-2.5,6],[-2,7],[-1.57,7.5],[-1.14,7],[-.64,6]])feuille(p,23,12.4,a,l,1.7,0xffffff,ROSE.m);p.ell(23,11.6,2,1.4,OR.m);}},
    {n:'Atoll',t:'Une île, un palmier, et la sieste.',c:[0x2f8f6a,0xf0dfa0,0xffffff],w:46,h:50,o:[4,16],
      av(){},ap(p,{q}){const w=sin(q*PI/2)*.6;p.ell(16,12.4,8,2.7,0xffe6a6);p.ell(15,11.6,6,1.8,0xfff3c8);for(let i=0;i<13;i+=p.e)p.set(13+i*.32+sin(i*.25)*.8,11-i,(i|0)%3?0xa8713e:0x7d4f28,2),p.set(14+i*.32+sin(i*.25)*.8,11-i,(i|0)%3?0xc08a50:0x7d4f28,2);for(const[a,l]of[[-2.9,8],[-2.3,7],[-.95,7],[-.2,8],[.45,6.5],[2.6,6.5]])feuille(p,17.8+w*.4,-2,a+w*.08,l,1.7,VERT.m,VERT.d);p.ell(17,-.4,1,1,0x7a4a26);p.ell(19,-.2,1,1,0x7a4a26);p.poly([[18.5,11],[18.5,7.4],[22,9.2]],ROUGE.m);p.line(18.4,12,18.4,7,0xffffff);}},
    {n:'Pégase',t:'Galope sur les courants.',c:[0xfff0d0,0xffffff,0xffb03a],w:50,h:46,o:[12,8],
      av(p,{q}){const u=[-.35,0,.3,0][q];for(let i=0;i<6;i++){const a=-2.75+i*.2+u,l=17-i*1.5;feuille(p,15,17,a,l,2.2,i%2?0xffffff:0xd9ecff,0xa9c8ee);}},
      ap(p,{q}){for(let i=0;i<5;i++){const a=-2.95+i*.2+[-.35,0,.3,0][q]*.9,l=10-i;feuille(p,15.5,18,a,l,1.7,0xffffff,0xb9d3f2);}for(let i=0;i<5;i++)p.line(16,8+i*2,12-(i%2),7+i*2.3+sin(q+i)*.5,OR.m);p.poly([[21,6],[24.4,-3],[23.4,6.4]],OR.l);anneau(p,19.5,0,4,1,0,OR.m,0,TAU,0xffffff);}},
    {n:'Maestro',t:'Dirige huit instruments à la fois.',c:[0x8f3fe0,0xffe6ff,0xffd23f],w:52,h:46,o:[8,6],
      av(p,{q,r}){for(const e of[-1,1])for(const[l,h,z]of[[14,7,0],[13,0,2]]){let X=18+e*6,Y=18+z;for(let i=0;i<l;i+=p.e){const n=18+e*(6+i*.72),m=18+z-sin(i/l*PI*.9)*h+sin(i*.5+q*PI/2)*.9;p.line(X,Y,n,m,(i|0)%3?r.m:r.l);X=n;Y=m;}p.ell(X,Y,1.6,1.6,0xffd23f);}},
      ap(p,{q}){p.poly([[18,24],[13,21.4],[13,26.8]],ROUGE.m);p.poly([[18,24],[23,21.4],[23,26.8]],ROUGE.m);p.ell(18,24,1.4,1.4,ROUGE.l);for(const[x,y,c]of[[1,4+q%2,0xffd23f],[34,2-q%2,0x5fe0ff]]){p.ell(x,y+4,1.6,1.3,c);p.line(x+1.4,y+4,x+1.4,y,c);p.line(x+1.4,y,x+3.4,y+1,c);}for(const x of[14,18,22])p.ell(x,8.4-(x===18?1:0),1.2,1.2,OR.m);}},
    {n:'Empereur',t:'Salue la foule, même quand il n\'y a personne.',c:[0x16213f,0xffffff,0xffa62b],w:50,h:44,o:[8,10],
      av(p,{s,q}){p.poly([[21,12],[10,9],[-4,13+s*2],[-6,20+s*2],[-3,27+s*2],[9,26],[19,24]],(X,Y)=>(X+Y*2)%9===0?OR.m:ROUGE.m);for(let i=0;i<8;i++)p.ell(-4.6+sin(i+q)*.4,13.4+i*1.9+s*2,1.3,1.3,i%2?0xffffff:0x2a2140);},
      ap(p){p.ell(19.5,20,2.6,3.6,OR.m);p.ell(19.5,20,1.3,2,OR.h);for(let i=0;i<9;i++)p.set(20+i,10.4,GLACE.m);for(const[i,h]of[[0,3],[2,2],[4,6],[6,2],[8,3]])for(let j=0;j<h;j++)p.set(20+i,9.4-j,j>h-2?0xffffff:GLACE.l);gemme(p,24,10,0x3f7bff);}},
    {n:'Galaxie',t:'Des mondes entiers tournent sous sa cloche.',c:[0x1d1a5c,0xc4b0ff,0x6af0ff],w:54,h:50,o:[9,9],
      av(p,{q}){for(let b=0;b<3;b++)for(let i=0;i<13;i++){const a=b*TAU/3+i*.24+q*.12,d=8+i*.95;p.ell(18+cos(a)*d,14+sin(a)*d*.62,1.1,1,[0xff7ad9,0x7fb0ff,0xfff0a0][(b+i)%3]);}anneau(p,18,18,17,4.4,-.2,0xb9a0ff,PI,TAU,0xffffff);},
      ap(p,{q}){anneau(p,18,18,17,4.4,-.2,0xd9c8ff,0,PI,0xffffff);p.ell(15+q*.6,8,2.4,2.4,OR.m);p.ell(14.4+q*.6,7.4,1,1,OR.h);p.ell(24,10,1.3,1.3,0xff7ad9);for(const[x,y]of[[-5,2],[40,4],[37,27],[-3,28]])etoile(p,x,y,0xbfb0ff);}},
    {n:'Cerf-volant',t:'Il ne manque que la ficelle.',c:[0xff5a4a,0xfff3e0,0xffd23f],w:62,h:50,o:[14,3],
      av(p,{q}){let X=6,Y=27;for(let i=0;i<20;i+=p.e){const n=6-i,m=27+sin(i*.45+q*PI/2)*2.2;p.line(X,Y,n,m,0xffffff);X=n;Y=m;}for(const[i,c]of[[5,0x35c7ff],[11,0xffd23f],[17,0x6fdc6a]]){const x=6-i,y=27+sin(i*.45+q*PI/2)*2.2;p.poly([[x,y],[x-2.8,y-2.8],[x-2.8,y+2.8]],c);p.poly([[x,y],[x+2.8,y-2.8],[x+2.8,y+2.8]],c);}},
      ap(p,{q,k}){const u=[-8,-2,7,1][q];p.poly([[29,24],[25,29+u*.5],[20,31+u*.7],[21,26+u*.2]],0x35c7ff);p.poly([[25,24],[21,25+u*.2],[19,30+u*.7],[18,25]],0xffd23f);for(const[x,y]of[[24,21],[28,20],[32,21]])gemme(p,x,y,0x35c7ff);}},
    {n:'Samouraï',t:'S\'incline avant chaque repas.',c:[0xb01f2e,0xffe6c0,0xffc22e],w:50,h:48,o:[8,11],
      av(p,{q}){p.line(11,18,8,-9,0x6b4526);p.poly([[8,-9],[-4+sin(q)*.6,-8],[-3,8],[9.6,7]],(X,Y)=>Y>5?OR.m:0x2a2f6e);p.ell(2.6,-1.4,3.4,3.6,OR.m);p.ell(3.8,-2.2,2.6,2.8,0x2a2f6e);p.set(5,-2,0xffffff);},
      ap(p,{r}){p.poly([[19,14],[20,9],[25,7.4],[29,9.4],[30,14]],(X,Y)=>Y>12?OR.m:NOIR.m);for(const e of[-1,1]){p.line(25,9,25+e*4,5,OR.m);p.line(25+e*4,5,25+e*5,-1,OR.m);p.line(26,9,26+e*4,5,OR.l);p.set(25+e*5,-2,OR.h);}gemme(p,25,9.4,0xffffff);for(const y of[17,20,23])p.line(12,y,18,y+.6,OR.m);}},
    {n:'Tonnerre',t:'On l\'entend avant de le voir.',c:[0x2a1f8f,0xfff3a0,0xffe23a],w:62,h:44,o:[3,8],g:1,
      av(p,{q}){for(const[x,d]of[[11,0],[20,1],[29,2],[38,3]])eclair(p,x+(q===d?1:0),14-9-sin(x*.26-q*PI/2)*3-3,1.35,q===d?0xffffff:0xffd21f);},
      ap(p,{q}){for(let i=0;i<6;i++)p.ell(12+i*6,14+sin((8+i*6)*.26-q*PI/2)*4.4*(1-(8+i*6)/46*.72),1.2,1.2,i%2===q%2?0x9ff5ff:0x4fd0ff);for(const e of[-2,2]){p.line(47+e,10+sin(44*.26-q*PI/2)*1.4,48+e*2,3,0x9ff5ff);p.ell(48+e*2,2.6,1.3,1.3,0xffffff);}}},
    {n:'Joyau',t:'Un trésor qui se cache dans un trésor.',c:[0x2fa39a,0xffe9f4,0xff8fc0],w:44,h:42,o:[6,6],
      av(p,{q}){rayons(p,15,17,7,i=>13.6+(i%2)*1.6,PI*.52,PI*1.86,10,.14,i=>i%2?OR.m:OR.l);},
      ap(p,{q}){const C=[0xff3d7e,0x35c7ff,0x5fe08a,0xffd23f,0xb07bff];for(let i=0;i<8;i++){const a=2.1+i*.5,d=7.8-i*.62;gemme(p,15+cos(a)*d,17+sin(a)*d,C[(i+q)%5]);}p.ell(15,17,1.8,1.8,OR.m);p.set(14.4,16.4,0xffffff);}},
    {n:'Daifuku',t:'La fraise était là en premier.',c:[0xffd9e6,0xffffff,0xff9fc0],w:52,h:44,o:[4,10],
      av(){},ap(p,{q}){p.poly([[24,8.6],[25,3],[29,-1.4],[33,3],[34,8.6],[29,10.6]],(X,Y)=>X<28?ROUGE.l:X>31?ROUGE.d:ROUGE.m);pers(p,[[27,3],[30,2],[28,6],[31,6],[26,7]],0xffe9a0);for(const a of[-2.6,-2,-1.2,-.6])feuille(p,29,0,a,5,1.3,VERT.m,VERT.d);for(const[x,y]of[[10,13],[14,11],[18,12],[12,17],[8,16],[20,15]])p.set(x,y,0xffffff);p.poly([[23,20],[34,18.6],[35,21],[24,23]],ROUGE.m);p.poly([[24,22],[21,27+q%2],[25,27+q%2],[27,22]],ROUGE.d);}},
    {n:'Léviathan',t:'Le phare, c\'est pour retrouver le chemin du retour.',c:[0x1f3f7a,0xdff0ff,0x7fe8ff],w:74,h:60,o:[4,16],g:.55,
      av(p,{q}){if(q===0)p.poly([[24,-6],[48,-12],[48,0]],0xfff3b0);if(q===2)p.poly([[24,-6],[0,-12],[0,0]],0xfff3b0);},
      ap(p,{q}){p.ell(24,12.6,7,2.4,0x6b7f5a);p.poly([[20,12],[21.4,-3],[26.6,-3],[28,12]],(X,Y)=>((Y+40)>>2)%2?ROUGE.m:0xffffff);p.poly([[21,-3],[21,-8],[27,-8],[27,-3]],q%2?0xffffff:0xfff0a0);p.poly([[20,-8],[24,-13],[28,-8]],ROUGE.d);p.line(20,-3,28,-3,0x2a2140);for(let i=0;i<9;i++)p.ell(18+i*3.6,25+sin(i*.8)*1.2,1,1,i%2===q%2?0xffffff:0x7fe8ff);pers(p,[[14,15],[16,14],[33,13],[36,13.6]],0xcfd9b0);}},
    {n:'Impérial',t:'Il garde sa perle depuis mille ans.',c:[0xf0b020,0xfff3c0,0xe8304a],w:82,h:56,o:[4,8],g:.8,
      av(p,{q}){const w=sin(q*PI/2);for(const[x,y]of[[17,33],[36,33]])nuage(p,x+w,y,1.2);for(let i=0;i<5;i++)p.poly([[48-i*2,14+i],[38-i*3,4+i*3+w],[46-i*2,18+i]],i%2?ROUGE.m:ROUGE.l);},
      ap(p,{q}){const hy=21+sin(46*.27-q*PI/2)*6.4*(1-46/48*.62)-1,hx=53;branche(p,hx-2,hy-5,-2,5,1,0xffffff);branche(p,hx+1,hy-5,-1.5,5,1,0xffffff);const px=hx+17,py=hy+2+sin(q*PI/2);p.ell(px,py,4,4,0xbfe9ff);p.ell(px,py,2.9,2.9,0xffffff);p.ell(px-1,py-1,1.1,1.1,0xff9fd0);for(let i=0;i<3;i++)etoile(p,px+4+i*0,py-6+i*6,0xffffff,0xfff0a0);}},
    {n:'Cristal',t:'Sa corne sonne quand on la frôle.',c:[0x7fd0f0,0xffffff,0xb07bff],w:56,h:46,o:[5,9],g:.4,
      av(p){for(const[x,y,a,l]of[[10,16,-2.2,9],[14,14,-1.9,11],[19,14,-1.6,12],[6,18,-2.6,7]])feuille(p,x,y,a,l,1.9,GLACE.l,0xffffff);},
      ap(p,{q}){for(let i=0;i<18;i+=p.e){const X=30.5+i,Y=18.6-i*.52,w=(1-i/18)*2+.2;for(let j=-w;j<=w;j+=p.e)p.set(X+j*.4,Y+j,(i|0)%4<2?0xd9c4ff:0xffffff,2);}etoile(p,48,9-q%2,0xffffff,0xb07bff);etoile(p,42,5+q%2,0x9fe6ff);for(const[x,y]of[[14,19],[18,17],[22,18],[11,22]])gemme(p,x,y,0x9fe6ff);}},
    {n:'Château',t:'Fini le studio, voici le donjon.',c:[0xe8503a,0xf6dca6,0xd9a85a],w:44,h:46,o:[3,12],
      av(p,{q}){for(const[x,y,h]of[[8,14,12],[17,10,16],[25,14,10]]){p.poly([[x-3,y+4],[x-3,y-h+6],[x+3,y-h+6],[x+3,y+4]],(X,Y)=>X>x+1?0xd9b56e:(Y+X*2+40)%6===0?0xe0bf7c:0xf6dca6);for(const i of[-3,0,3])p.set(x+i,y-h+5,0xf6dca6);p.line(x,y-h+5,x,y-h,0x7a4f28);p.poly([[x,y-h],[x+5,y-h+1.6+sin(q*PI/2+x)*.7],[x,y-h+3.2]],[ROUGE.m,0x35c7ff,0x5fd06a][x%3]);p.set(x,y-h+9,INK);p.set(x,y-h+10,INK);}},
      ap(p){for(let i=0;i<8;i++){const a=PI*1.05+i*.27;p.set(17+cos(a)*8.6,21+sin(a)*8,0xffffff);}p.ell(12,24,1.4,1.8,0x8a5a30);}},
    {n:'Bouquet',t:'On vient de loin pour le sentir.',c:[0x4fae7a,0xfff0e0,0xff7ab8],w:46,h:46,o:[5,7],
      av(p,{q}){const C=[0xff7ab8,0xffb04a,0xfff0f8,0x9a7bff,0xff5a6a];for(let i=0;i<9;i++){const a=PI*.9+i/8*PI*.86,L=15.5+(i%2)*2.4;p.line(21,21,21+cos(a)*L,21+sin(a)*L,VERT.d);}for(let i=0;i<9;i++){const a=PI*.9+i/8*PI*.86,L=15.5+(i%2)*2.4;fleur(p,21+cos(a)*L,21+sin(a)*L,C[(i+(q>1?1:0))%5],1.5);}},
      ap(p){for(const[x,y,c]of[[14,17,0xfff0f8],[17,14,0xffb04a],[21,13,0xff7ab8]])fleur(p,x,y,c,1.1);}},
    {n:'Sirène',t:'Les marins ne s\'étaient donc pas trompés.',c:[0xc9a6b8,0xfff1f4,0x37c9b0],w:58,h:44,o:[7,7],
      av(p,{s,q}){const w=sin(q*PI/2);p.poly([[14,14],[4,10+s*2],[-3,3+s*3],[-6,9+s*3],[0,17+s*2],[-6,26+s*3],[-2,31+s*3],[5,23+s*2],[14,22]],(X,Y)=>(X+Y+40)%3===0?0x7ff0dc:0x37c9b0);for(let i=0;i<7;i++){let X=31,Y=9;for(let j=0;j<18;j+=1){const n=31-j*.95,m=9-3+i*1.1+j*(.1+i*.05)+sin(j*.5+i+w)*1.1;p.line(X,Y,n,m,i%2?0x2f9f6a:0x5fd08a);X=n;Y=m;}}},
      ap(p){for(let i=0;i<8;i++)p.ell(27+i*1.1,23.4+sin(i/7*PI)*1.8,1.1,1.1,i%2?0xffffff:0xffd6ea);for(let y=0;y<3;y++)for(let x=0;x<4;x++)p.ell(13+x*2.6+(y%2)*1.3,14+y*2.6,1.1,.9,0x37c9b0);fleur(p,31,8.6,0xff7a9a,1.6);}},
    {n:'Carnaval',t:'La fête le suit partout. Ou l\'inverse.',c:[0xff3f8f,0xfff04a,0x20c0ff],w:48,h:48,o:[9,8],
      av(p,{q}){const C=[0xff3f5a,0xff9d2e,0xffe23a,0x4fd65a,0x20c0ff,0x9a5cff,0xff6fd0];for(let i=0;i<11;i++){const a=PI*.62+i/10*PI*1.06+sin(q*PI/2+i)*.04;feuille(p,18,20,a,19-(i%2)*2,2.5,C[i%7],0xffffff);p.ell(18+cos(a)*(16-(i%2)*2),20+sin(a)*(16-(i%2)*2),1.4,1.4,0xffffff);}},
      ap(p,{q}){for(const[a,l]of[[-2.1,9],[-1.7,11],[-1.3,9]]){feuille(p,24,14,a,l,1.5,l>9?0xff3f5a:a<-1.7?0xffe23a:0x4fd65a,0xffffff);}gemme(p,24,13.6,0x20c0ff);}},
    {n:'Mistral',t:'Souffle les nuages pour jouer.',c:[0x4f6ae8,0xffffff,0xbfeaff],w:78,h:62,o:[6,9],
      av(p,{q}){const u=[-6,-1,5,1][q];p.poly([[30,24],[18,4-u],[4,-4-u],[6,6-u*.6],[20,24]],(X,Y)=>(X+Y+60)%5===0?0x9fc8ff:0xffffff);p.poly([[24,30],[10,38+u],[-2,47+u],[4,36+u*.6],[16,28]],(X,Y)=>(X+Y+60)%5===0?0x9fc8ff:0xeaf6ff);},
      ap(p,{q}){for(const[x,y,s]of[[44,17,1.5],[38,16,1.6],[31,17,1.5],[25,19,1.3]])nuage(p,x,y+(q+x)%2*.4,s,0xffffff,0xc4dcff);let X=60,Y=26;for(let i=0;i<14;i+=p.e){const a=i*.55,d=5-i*.3,n=62+cos(a)*d,m=24+sin(a)*d*.8;p.line(X,Y,n,m,0xd9f2ff);X=n;Y=m;}}},
    {n:'Clafoutis',t:'La troisième cerise manquait vraiment.',c:[0xb0122f,0xffd0d8,0x4fae5a],w:46,h:48,o:[4,6],
      av(p,{s,q,st}){const X=19,Y=33,R=6;p.line(X,Y-R,20,9,VERT.d);p.poly([[X-R+1,Y],[X-R-4,Y-3+s],[X-R-4,Y+3+s]],fin(ramp(0x5fae4a)));const r=ramp(0xe83a5a);p.ell(X,Y,R,R*.96,shade(r));p.ell(X-2,Y-2.6,1.6,1.2,0xffffff);},
      ap(p,{q,st}){for(const[x,y]of[[21,32.4]]){if(p.hd){p.ell(x,y+(st===1?1:0),1.4,st===1?.5:2,INK);if(st!==1)p.ell(x-.4,y-.7,.6,.7,0xffffff);}else if(st===1)p.line(x-1,y+1,x+1,y+1,INK);else{for(let j=-1;j<3;j++){p.set(x-1,y+j,INK);p.set(x,y+j,INK);}p.set(x-1,y-1,0xffffff);}}p.set(24,35,INK);for(const[x,y]of[[20,5],[31,3],[9,4.4]])fleur(p,x,y+(q+x)%2*.4,0xffe6f0,1.5);}},
    {n:'Hypnose',t:'Regarde bien. Non, mieux que ça.',c:[0x20a0b8,0xf0fff8,0xff5fb0],w:54,h:40,o:[4,5],g:.5,
      av(p,{q}){for(const e of[-1,1])for(let i=-13;i<11;i+=p.e){const h=7*Math.sqrt(Math.max(0,1-(i/13.4)**2)),Y=16+e*(h+4.6+sin(i*.55-q*PI/2)*1.8);for(let j=0;j<4;j+=p.e)p.set(20+i,Y-e*j,[0xff5fb0,0xffe23a,0x5fe0ff,0xff5fb0][j|0],2);}},
      ap(p,{q}){for(let k=4;k>0;k--)p.ell(14,15.6,k*1.35+(q%2)*.35,k*1.3+(q%2)*.35,k%2?0xffffff:0xff5fb0);p.ell(14,15.6,.8,.8,INK);for(let k=2;k>0;k--)p.ell(22,17.6,k*1.2,k*1.1,k%2?0xffffff:0x5fe0ff);}},
    {n:'Cyclone',t:'Au centre, tout est calme. C\'est là qu\'est son cœur.',c:[0x394478,0xffffff,0x6af0ff],w:48,h:52,o:[6,6],g:.95,
      av(p,{q}){for(let i=0;i<9;i++){const Y=20+i*2.3,W=15-i*1.45,o=sin(i*.9+q*PI/2)*2;p.ell(18+o,Y,W,1.7,i%2?0x8f9cd6:0x5f6cb0);p.ell(18+o-W*.3,Y-.4,W*.5,.7,0xcfd9ff);}},
      ap(p,{q}){eclair(p,3,14+(q%2),1.7,q===1?0xffffff:0x6af0ff);eclair(p,31,13-(q%2),1.7,q===3?0xffffff:0x6af0ff);p.ell(18,4.6,2.6,1.8,0x6af0ff);p.ell(18,4.6,1.3,.9,0xffffff);}},
    {n:'Sylve',t:'Une forêt entière, avec ses lucioles.',c:[0x9a7a3a,0xfff3c4,0x3f9f5a],w:54,h:50,o:[6,11],g:.45,
      av(p,{q}){const w=i=>sin(i*1.1+q*PI/2)*.12;for(const[x,y,a,l]of[[18,16,-2.5,16],[14,20,-2.8,15],[20,12,-2.1,15],[16,24,1.9,13],[10,26,2.3,11],[20,22,1.3,11]])feuille(p,x,y,a+w(x),l,3.2,VERT.m,VERT.d);},
      ap(p,{q}){branche(p,24,8,-2,5,2,0x7a5a2a);branche(p,28,8,-1.2,4.6,2,0x7a5a2a);for(const[x,y,c]of[[13,13,0xff8fc0],[8,24,0xffffff],[18,29,0xffd23f],[22,-1,0xff8fc0],[33,-1,0xffffff]])fleur(p,x,y,c,1.3);for(const[x,y,i]of[[2,8,0],[38,20,1],[28,32,2],[4,34,3]])p.ell(x,y+(q===i?-1:0),1.1,1.1,q===i?0xffffff:0xfff27a);}},
    {n:'Saturne',t:'Deux anneaux, trois lunes, zéro souci.',c:[0x6a3f1f,0xfff3d0,0xffc85a],w:58,h:48,o:[6,4],g:1,
      av(p,{q}){anneau(p,23,20,22,5.6,-.34,0xffe6a0,PI,TAU,0xffffff);anneau(p,23,20,20.4,5,-.34,0xe0a040,PI,TAU);anneau(p,23,20,13.6,14.6,0,0xffb84a,PI*.9,PI*1.6,0xfff0c0);},
      ap(p,{q}){for(const[y,c]of[[14.6,0xe0a060],[17,0xffe0a0],[24.4,0xe0a060]])for(let x=-7;x<8;x+=p.e){if(Math.hypot(x,y-20)<8.2&&(x>7||x<2||y>23||y<16))p.set(23+x,y+x*-.12,c);}anneau(p,23,20,22,5.6,-.34,0xffe6a0,0,PI,0xffffff);anneau(p,23,20,20.4,5,-.34,0xe0a040,0,PI);for(let i=0;i<3;i++){const a=q*.5+i*2.1;p.ell(23+cos(a)*21,20+sin(a)*15,1.9-i*.3,1.9-i*.3,[0xffffff,0xffb0d0,0x9fe6ff][i]);}}},
    {n:'Technicolor',t:'En couleurs, en stéréo et en pleine forme.',c:[0xffffff,0xffffff,0xffd23f],w:56,h:54,o:[13,13],g:.9,
      av(p,{q}){const C=[0xf0453c,0xff9d2e,0xffe14a,0x4fd65a,0x35dbe8,0x3d62ee,0xb05cf0];for(let i=0;i<7;i++){let X=14,Y=15+i*1.6;for(let j=0;j<25;j++){const n=14-j,m=15+i*1.6+(i-3)*j*.13+sin(j*.35+q*PI/2)*(j*.09);p.line(X,Y,n,m,C[i]);p.line(X,Y+1,n,m+1,C[i]);X=n;Y=m;}}rayons(p,21,20,8,i=>14+(i%2)*2,PI*1.2,PI*2.35,9,.1,i=>C[i%7]);},
      ap(p,{q}){p.ell(23,2,6,2.2,0xd9dfee);p.ell(23,1.4,4.4,1.3,0x9aa4c0);p.line(23,2,23,-3,0xb9bfd2);p.ell(23,-3.6,1.6,1.6,q%2?0xffffff:0xf0453c);for(const r of[4,7])for(const e of[-1,1]){let X=null,Y=0;for(let i=-3;i<=3;i++){const a=i*.2+(e>0?0:PI),n=23+cos(a)*r,m=-3.6+sin(a)*r;if(X!==null&&(q+r)%2)p.line(X,Y,n,m,0x35dbe8);X=n;Y=m;}}}},
  ];
  const NOIR=ramp(0x2a2433);
  return{draw,sp,evo};
}
