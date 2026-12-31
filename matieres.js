// Les matières des tenues. Une tenue = une palette complète, un motif qui s'enroule autour du volume, sa propre lumière et son contour.
//   c : corps, ventre, nageoires    h : reflet du corps    t : couleur des accessoires d'une évolution    ink : contour
//   pres(o) : la couleur d'un point vu de près    loin(o) : le signe simple de la petite version, ou -1 pour laisser la palette parler
// o : T 1 corps, 2 nageoire ; v ventre ; mb membre fin (tentacule, patte) ; face vu de face ; U,V position enroulée sur le corps ; R,H ses demi-largeur et demi-hauteur ;
//     x,y position dans l'image ; a angle et d distance depuis le corps, pour les nageoires ; e 0 au bord, 1 au coeur ; s lumière ; l relief
const F=Math.floor,abs=Math.abs,sin=Math.sin,borne=(x,a,b)=>Math.max(a,Math.min(b,x)),md=(a,b)=>((a%b)+b)%b;
const mix=(a,b,t)=>{t=borne(t,0,1);let r=0;for(const s of[16,8,0]){const x=a>>s&255,y=b>>s&255;r|=Math.round(x+(y-x)*t)<<s;}return r;};
const hz=(a,b)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-F(q);};
// lumière en paliers francs, sans dégradé lisse
const lum=(c,s,h=0xfff9dc,o=0x230f4a)=>{s=Math.round(s/.09)*.09;return s>0?mix(c,h,s):mix(c,o,-s);};
const metal=P=>t=>P[borne(Math.round(2.4+t*5),0,5)];
const or=metal([0x6a3c10,0xa8691a,0xd99a2a,0xf4c44a,0xffe890,0xfffbe0]),acier=metal([0x39456a,0x66749a,0x93a2c4,0xb9c6e0,0xe2eaf8,0xffffff]),laiton=metal([0x4a2a12,0x8a5a22,0xb98234,0xdba84e,0xf6d68a,0xfff6d0]);
const GREC=['111110','100010','101110','101000','101111'],FLOCON=['...x....','.x.x.x..','..xxx...','.xxxxx..','..xxx...','.x.x.x..','...x....'];
const CONF=[0xff4d63,0x35a8ff,0xffc93a,0x4fd07a,0xb06bff];
export const MATIERES={
  nature:{c:[0x4f9e3c,0xdceca0,0x9ccc4a],t:0x8fc84a,h:0xb8e070,ink:0x1f3d22,
    pres({T,v,U,V,s,a,d}){
      if(T===2){const n=abs(md(a*9,1)-.5);return lum(n<.09?0xd8f08a:mix(0x5fae40,0xb8d850,d/30),s*.7);}
      // des feuilles qui se recouvrent comme des tuiles : une pointe, une nervure, une ombre portée
      const w=11,h=8,r0=F(V/h);let j=r0,x,y,b,i;for(const q of[r0-1,r0]){j=q;const X=U+(j&1)*w/2;i=F(X/w);x=md(X,w)-w/2+.5;y=V-j*h;b=h*(1.62-abs(x/(w/2))**1.7*1.1);if(y<b)break;}
      const k=hz(i,j);let g=v?mix(0xc4dc84,0xe6f2b4,k):mix(0x3f8f3a,0x84c04a,k);if(k>.9&&!v)g=0xe8b84a;
      if(y>b-1.3)return lum(mix(g,0x1f4a2a,.55),s-.05);return lum(abs(x)<.6?mix(g,0xffffff,.32):g,s+(y>b-3?.12:y<h*.62+2&&y>h*.4?-.12:0));},
    loin({T,v,x,y}){if(T===2)return(x+y)%4===0?0xd8f08a:-1;const i=md(x+(F(y/3)&1)*2,4),j=md(y,3);return j===2&&i!==1?(v?0xa8c870:0x2f7434):j===0&&i===1?(v?0xf4fccc:0x9ad45a):-1;}},
  jouet:{c:[0xffe4f0,0xffffff,0xffc52e],t:0xffc52e,ink:0x7a2f6a,
    pres({T,U,V,s,l,d,a}){
      const brille=l>.3?.75:l>.24?.4:0;// plastique : un reflet net
      if(T===2)return lum(d>17?0xff6fa8:md(a*5,1)<.5?0xffc52e:0xffd75e,s*.55+brille*.7,0xffffff,0x8a2f4a);
      // des vermicelles en relief, chacun tourné à sa façon
      const p=9,i=F(U/p),j=F(V/p),k=hz(i,j),x=md(U,p)-p/2-(hz(j,i)-.5)*3,y=md(V,p)-p/2-(hz(i+7,j)-.5)*3,A=k*Math.PI,q=x*Math.cos(A)+y*sin(A),z=-x*sin(A)+y*Math.cos(A),D=Math.hypot(Math.max(0,abs(q)-2),z);
      const g=CONF[F(hz(i,j+3)*4.99)];if(D<1.5)return lum(g,s*.4+(y<-.4?.34:0)+(y>1?-.12:0),0xffffff);if(D<2.5&&y>0)return lum(0xf4b8d4,s*.5);return lum(0xffe4f0,s*.55+brille,0xffffff,0x9a3f8a);},
    loin({T,x,y}){if(T===2)return -1;const i=F(x/3),j=F(y/3),k=hz(i,j);return k>.42&&md(x,3)===1+F(k*2)%2&&md(y,3)===1?CONF[F(hz(i,j+3)*4.99)]:-1;}},
  neon:{c:[0x1a1c4a,0x2c2a66,0x2a3f9a],t:0x35f0ff,h:0x6a5cff,ink:0x35f0ff,
    pres({T,U,V,s,e,a,d,mb,y}){const base=mix(0x0e1030,0x34307a,.35+s*.7),
        // un tube : coeur blanc, couleur, puis son halo sur le corps
        tube=(k,w,col)=>{const q=abs(k);return q<w*.45?mix(col,0xffffff,.75):q<w?col:q<w*3.2?mix(col,base,.35+.65*(q-w)/(w*2.2)):-1;};
      if(mb){const j=md(y,9);return j<2?mix(0xff3fd0,0xffffff,j<1?.6:0):j<3||j>=8?mix(0xff3fd0,base,.6):base;}
      if(T===2){const r=tube((md(a*6,1)-.5)*9,.9,d>16?0xff3fd0:0x35f0ff);return r<0?base:r;}
      let r=tube((e-.42)*13,.9,V<0?0x35f0ff:0xff3fd0);if(r>=0)return r;r=tube((e-.8)*16,.7,V<0?0xff3fd0:0xffd84a);if(r>=0)return r;
      // au coeur, un circuit : pistes en chevron et soudures
      if(e>.86){const q=md(U+abs(V)*.9,13);if(q<1)return mix(0x35f0ff,base,.45);if(q<4&&abs(md(V,8)-4)<1.5)return 0xffd84a;}return base;},
    loin({T,x,y,ny}){if(T===2)return(x+y)%4===0?0x35f0ff:-1;return abs(ny+.32)<.09?0x35f0ff:abs(ny-.3)<.09?0xff3fd0:md(x,6)===2&&abs(ny)<.3&&y&1?0xffd84a:-1;}},
  noel:{c:[0xc8202f,0xfff4e8,0xfff4ec],t:0xe0303c,h:0xff8a80,ink:0x4a1020,
    pres({T,U,V,s,a,d,mb,H,y}){const x=md(U,4),z=md(V+abs(x-1.5)*1.2,3),m=(z<.9?-.2:.05)+(x<.9?-.1:0);// mailles en V
      if(T===2)return lum(d<5?(F(d/2.5)&1?0xfff4ec:0x2f8f56):0xfff4ec,s*.7+(md(a*11,1)<.18?-.22:0)+m*.25);
      if(mb){const j=md(y,15);return lum(j<3?0xfff4ec:j<5?0x2f8f56:0xc8202f,s+m,0xfff0e0,0x3a0a30);}
      const bx=md(F(U/3),8),by=F((V+H*.1)/3),fl=FLOCON[by+3];let g=fl?(fl[bx]==='x'?0xffffff:0xc8202f):0xc8202f;
      if(abs(by)===5)g=0xffffff;if(abs(by)===6)g=bx&1?0x2f8f56:0xffffff;if(abs(by)>7)g=0xa81828;return lum(g,s+m,0xfff0e0,0x3a0a30);},
    loin({T,x,y,ny,cy}){if(T===2)return -1;const j=Math.round(y-cy);if(abs(j)===4)return 0xffffff;if(abs(j)===5)return x&1?0x2f8f56:0xc8202f;if(abs(j)<=1){const i=md(x,5)-2;return abs(i)+abs(j)<2?0xffffff:0xc8202f;}return j>3?0xa81828:-1;}},
  abysses:{c:[0xb98234,0xe8c478,0x2f8a86],t:0xd0a048,h:0xf6d68a,ink:0x3a2010,
    pres({T,v,U,V,s,a,d,x,y}){
      // nageoires : toile vert-de-gris tendue sur des baleines de laiton
      if(T===2){const n=abs(md(a*5.5,1)-.5);return n<.12?laiton(s*.8+.15):lum(hz(F(x/3),F(y/3))>.8?0x6fc0ac:mix(0x2f8a86,0x1f5f6a,d/34),s*.8);}
      const w=17,h=14,j=F(V/h),X=U+(j&1)*w/2,i=F(X/w),p=md(X,w),q=md(V,h),k=hz(i,j),riv=Math.min(...[[3,3],[w-3,3],[3,h-3],[w-3,h-3]].map(([A,B])=>Math.hypot(p+.5-A,q+.5-B)));
      if(p<1||q<1)return 0x3a2010;const coin=riv<1.7;
      if(!coin&&sin(U*.19+V*.13)+sin(V*.27-U*.08)+hz(F(x/2),F(y/2))*.5>1.35)return lum(mix(0x5fb8a0,0x3f9488,k),s*.7);// vert-de-gris
      return laiton(s*.75+(k-.5)*.22+(v?.2:0)+(coin?(q%h<h/2===(md(q,h/2)<3)?.34:-.12):riv<2.6?-.24:0)+(p<2||q<2?.24:p>=w-1||q>=h-1?-.24:0));},
    loin({T,x,y,v}){if(T===2)return(x+y)%4===0?0xd0a048:-1;const j=F(y/4),p=md(x+(j&1)*3,6),q=md(y,4);return q===0||p===0?0x7a4c1c:q===1&&p===1?0xffeab0:hz(F(x/2),F(y/2))>.88?0x5fb8a0:-1;}},
  sakura:{c:[0xffd3e0,0xfff8f4,0xff9cc0],t:0xff9cc0,ink:0x7a2f52,
    pres({T,v,U,V,s,l,a,d,mb,face,R,H}){
      if(T===2){const n=abs(md(a*8,1)-.5);return lum(n<.08?0xfff0f5:d>18?0xffe2ec:mix(0xf0709c,0xffb4d0,d/18),s*.6,0xffffff,0x7a2a6a);}
      const fond=v?0xfff8f4:mix(0xffc2d6,0xffe6ee,borne((V/H+1)/2,0,1));
      // une branche traverse le flanc, puis les fleurs, puis des pétales qui s'envolent
      const y0=sin(U*.09+.6)*5-H*.1+U*.1;if(!mb&&!face&&U<R*.45&&abs(V-y0)<1.3)return lum(0x7a4a44,s*.6+(V<y0?.15:-.1));
      const p=17,j=F((V+4)/p),X=U+(j&1)*p/2,i=F(X/p),x=md(X,p)-p/2,y=md(V+4,p)-p/2,D=Math.hypot(x,y),A=Math.atan2(y,x)+hz(i,j)*6,lob=4.6+1.9*Math.cos(A*5);
      if(D<1.5)return 0xffd24a;if(D<lob)return lum(D<3?0xf06a9a:lob-D<1.1?0xffeef4:0xff9fc2,s*.6,0xffffff,0x8a2f6a);if(D<lob+1.1&&y>0)return lum(mix(fond,0xe88ab0,.5),s*.6);
      const u=F(U/6),w=F(V/6),k=hz(u+9,w);if(k>.8&&Math.hypot(md(U,6)-3,(md(V,6)-3)*1.7)<2)return lum(0xff8fb8,s*.5);
      return lum(fond,s*.6+(l>.3?.4:0),0xffffff,0x8a3f8a);},
    loin({T,x,y}){if(T===2)return(x+y)%4===0?0xffe2ec:-1;const j=F(y/6),i=md(x+(j&1)*4,8)-3,q=md(y,6)-2;return i===0&&q===0?0xffd24a:abs(i)+abs(q)===1?0xf0709c:i===3&&q===2?0xff9cc0:-1;}},
  espace:{c:[0x2c2a78,0x7a4fc0,0x6a4fd0],t:0xffe27a,h:0x8f7aff,ink:0x14123a,
    pres({T,U,V,s,e,l,a,d,H,x,y}){
      const poudre=hz(x,y);if(T===2)return poudre>.965?0xffffff:lum(mix(0x5a3fc0,0xff8fd0,borne(d/26,0,1)),s*.7+(abs(md(a*7,1)-.5)<.07?.3:0),0xffffff,0x0c0a30);
      // un ciel : bleu nuit, nébuleuse, étoiles de trois tailles, un liseré froid en haut
      const n=sin(U*.11+sin(V*.13)*1.7)+sin(V*.17-U*.06+1),g=n>1.15?0xff8fd0:n>.75?0xc060c8:n>.2?0x6a3cb0:n>-.5?0x3a2f90:mix(0x1a1c58,0x2a2a78,(V/H+1)/2);
      const p=14,j=F(V/p),i=F(U/p),k=hz(i,j),X=abs(md(U,p)-3-F(k*8)),Y=abs(md(V,p)-3-F(hz(j,i)*8));
      if(k>.45){const L=k>.8?4:2;if(X<.8&&Y<.8)return 0xffffff;if(X<.6&&Y<L||Y<.6&&X<L)return k>.7?0xffe27a:0xbfe0ff;}
      if(poudre>.975)return 0xdfe8ff;return e<.35&&V<0?mix(g,0x8fd8ff,.5):lum(g,s*.6,0xffd8ff,0x0c0a30);},
    loin({T,x,y,ny}){const k=hz(x,y);if(k>.93)return 0xffffff;if(k>.89)return 0xffe27a;if(T===2)return -1;const n=sin(x*.44+sin(y*.5)*1.7)+sin(y*.66-x*.24+1);return n>1.1?0xe080d0:n>.5?0x7a44b8:-1;}},
  atlantide:{c:[0x2f6fc8,0xf6f3ea,0xe0a42c],t:0xe8b43c,h:0x8fd8f0,ink:0x4a2c10,
    pres({T,v,U,V,s,l,a,d,mb,face,H,y:py}){
      if(T===2)return or(s*.8+sin(a*34)*.2+(d<4?.2:0));
      if(mb&&md(py,14)<3)return or(s+(md(py,14)<1?.2:0));
      // la frise grecque, en or sur bleu nuit, ceinture le corps ; de face, elle coiffe le front
      const z=V-(face?-H*.56:H*.04),b=Math.round(z)+8;if(!mb&&b>=0&&b<17){if(b<2||b>14)return or(s+(b===0||b===15?.2:-.05));if(b>=3&&b<13)return GREC[(b-3)>>1][md(F(U/2),6)]==='1'?or(s*.6+.2):lum(0x1d3f86,s*.6);return lum(0x1d3f86,s*.6);}
      const w=5,j=F(V/w),X=U+hz(j,3)*3,i=F(X/w),x=md(X,w),y=md(V,w),k=hz(i,j),onde=sin(U*.16+sin(V*.2))+V*.05;
      if(x<1||y<1)return lum(v?0xc8b896:0x1c3a70,s*.6);
      const g=v?(k>.86?0xe0b860:mix(0xf8f4e8,0xe2dccc,k)):k>.92?0xe8b84a:onde<-.9?mix(0x7fd0e0,0x4fa8d8,k):onde<.5?mix(0x2f86d0,0x2460b4,k):mix(0x2a5cae,0x2a4a98,k);
      return lum(g,s*.9+(x<2||y<2?.16:x>=4||y>=4?-.1:0)+(l>.3&&k>.6?.2:0));},
    loin({T,x,y,cy,face,H,v}){if(T===2)return(x+y)%4===0?0xffe890:-1;const j=Math.round(y-cy+(face?H*.5:0));if(abs(j)===2)return 0xf0b83c;if(abs(j)<2){const i=md(x,4);return(j===-1?i<3:j===0?i===0||i===2:i!==1)?0xffe08a:0x1d3f86;}return hz(x,y)>.8?(v?0xe0b860:0x6fc0e0):-1;}},
  hd2d:{c:[0x98a6c8,0xd8e0f0,0xd0283c],t:0xf0c050,h:0xf4f8ff,ink:0x242a48,
    pres({T,v,U,V,s,a,d,mb,face,R,x,y}){
      // nageoires : une cape rouge ourlée d'or
      if(T===2)return d>19?or(s*.8+.1):lum(md(a*6,1)<.3?0x9a1830:0xd0283c,s*.8+(md(a*6,1)>.75?.14:0),0xffc0b0,0x2a0a3a);
      if(v||mb){const i=md(U+(F(V/2)&1)*2,4),j=md(V,2);return acier(s*.7-.18+(i<1?-.3:j<1&&i<3?.28:0));}// cotte de mailles
      // des lames d'acier courbes, chacune glissée sous la suivante, rivets d'or
      const w=14,X=(face?abs(U)+4:U)+V*V/(R*2.6),p=md(X,w),k=F(X/w);if(p>=w-1)return 0x242a48;
      if(p>w-4)return Math.hypot(p-w+2.6,md(V,9)-4.5)<1.5?or(s+.25):acier(s*.8+.32);
      return acier(s*1.05+(p<2?-.36:p<4?-.14:0)+(md(k,2)?.05:-.05)+(sin(X*.5+V*.9)>.96?.18:0));},
    loin({T,x,y,cx,cy,v,H}){if(T===2)return -1;if(v)return(x+y)&1?0xa8b4d0:-1;const p=md(Math.round(x-cx+(y-cy)**2/(H*2.4)),5);return p===4?0x4a5680:p===3?(md(y,3)===1?0xf0c050:0xe2eaf8):-1;}},
  briques:{c:[0xe02a20,0xffc400,0x1f7ae0],t:0xffc400,h:0xff9a5a,ink:0x2a1420,
    pres({T,v,x:gx,y:gy,V,s,H,mb}){const w=10,h=8,j=F(gy/h),X=gx+(j&1)*w/2,i=F(X/w),x=md(X,w),y=md(gy,h),k=hz(i,j);
      const g=T===2?(k>.5?0x1f7ae0:0x3f98f4):mb?[0xe02a20,0xffc400,0x2fb04a,0x1f7ae0][md(j,4)]:v?(k>.3?0xffc400:0xffd84a):V/H<-.45?(k>.4?0xff8a1f:0xffa53a):k>.88?0x2fb04a:0xe02a20;
      // une brique : tranche claire en haut, ombre en bas, deux tenons ronds
      let b=y<1?.38:y>=h-1?-.42:x<1?.18:x>=w-1?-.3:0;for(const t of[2.8,7]){const q=Math.hypot(x+.5-t,y+.5-4);if(q<1.9)b=.14+((t-x-.5)+(4-y-.5))*.12;else if(q<2.7&&y>4)b-=.2;}
      return lum(g,s*.45+b,0xffffff,0x30103a);},
    loin({T,x,y,v}){const j=F(y/3),p=md(x+(j&1)*2,4),q=md(y,3);if(T===2)return q===2?0x1559b0:q===0&&p===1?0x8fc4ff:-1;return q===2||p===3?(v?0xd09a00:0x9a1418):q===0&&p===1?(v?0xfff0a0:0xff8a78):-1;}}};
// de quoi est fait un pixel, d'après sa couleur : 1 corps, 2 ventre, 3 nageoire, 0 un détail propre à l'espèce, qu'on respecte
export function classer(r,b,f,peau,sous){const memo=new Map(),q=c=>[c>>16&255,c>>8&255,c&255],
    L=(...n)=>n.slice(1).map((v,i)=>[q(n[i]),q(v)]),S=[[1,L(r.h,r.l,r.m,r.d)],[2,[[q(b),q(mix(b,r.d,.3))]]],[3,L(f.h,f.l,f.m,f.d)]];if(peau)S.push([1,L(...peau)]);if(sous)S.push([2,[[q(sous),q(sous)]]]);
  return c=>{let v=memo.get(c);if(v!==undefined)return v;v=0;let m=9;const[x,y,z]=q(c);for(const[n,l]of S)for(const[A,B]of l){const u=B[0]-A[0],w=B[1]-A[1],o=B[2]-A[2],t=borne(((x-A[0])*u+(y-A[1])*w+(z-A[2])*o)/(u*u+w*w+o*o||1),0,1),d=Math.hypot(x-A[0]-u*t,y-A[1]-w*t,z-A[2]-o*t);if(d<m-.01){m=d;v=n;}}memo.set(c,v);return v;};}
// où se trouve un point sur le volume ; ok(i) dit si le pixel i fait partie du corps
export function volume(w,h,ok){let x0=1e9,x1=0,y0=1e9,y1=0;const X=new Int32Array(w),Y=new Int32Array(h);let n=0;for(let i=0;i<w*h;i++)if(ok(i)){X[i%w]++;Y[i/w|0]++;n++;}
  // on écarte les quelques pixels isolés qui étireraient le cadre
  const bout=(A,d)=>{let s=0,i=d>0?0:A.length-1;for(;i>=0&&i<A.length;i+=d){s+=A[i];if(s>n*.012)return i;}return d>0?0:A.length-1;};x0=bout(X,1);x1=bout(X,-1);y0=bout(Y,1);y1=bout(Y,-1);
  const cx=(x0+x1)/2,cy=(y0+y1)/2,R=(x1-x0)/2+1,H=(y1-y0)/2+1,as=t=>Math.asin(borne(t,-1,1))*.95;
  // hors du corps, plus rien à enrouler : la matière continue à plat
  return(x,y)=>{const dx=(x-cx)/R,dy=(y-cy)/H,g=Math.hypot(dx,dy),hors=g>1.12;return{hors,U:hors?x-cx:as(dx)*R,V:hors?y-cy:as(dy/Math.max(.45,Math.sqrt(Math.max(0,1-dx*dx*.8))))*H,a:Math.atan2(y-cy,x-cx),d:Math.max(0,(Math.hypot(dx,dy)-1)*Math.min(R,H)),R,H,cx,cy,nx:dx,ny:dy};};}
