// Avatars en pixels, dessinés par le code : aucune image importée.
// Chaque espèce est peinte de profil, tournée vers la droite, sur une grille W x H.
import {especes} from './especes.js';
import {natifs} from './natifs.js';
import {formes,VOIES,DEJA} from './formes.js';
import {SPRITES} from './sprites.js';
export const W=36,H=34,COLS=4,ROWS=3; // 4 temps de nage ; rangées : normal, yeux fermés, bouche ouverte

const hex=n=>'#'+n.toString(16).padStart(6,'0');
const mix=(a,b,t)=>{let r=0;for(const s of [16,8,0]){const x=a>>s&255,y=b>>s&255;r|=Math.round(x+(y-x)*t)<<s;}return r;};
// une couleur donne une rampe : clair (tire vers le jaune), moyen, ombre (tire vers le violet)
const ramp=c=>({h:mix(c,0xfffbe0,.62),l:mix(c,0xfff2b8,.3),m:c,d:mix(c,0x3b1f6b,.3),x:mix(c,0x1d1038,.68)});

class Px{
  constructor(w=W,h=H){this.w=w;this.h=h;this.a=new Int32Array(w*h).fill(-1);this.e=1;this.ox=this.oy=0;}
  q(v){return Math.round(v);}
  make(){const p=new Px(this.w,this.h);p.ox=this.ox;p.oy=this.oy;return p;}
  set(x,y,c){x=Math.round(x)+this.ox;y=Math.round(y)+this.oy;if(x>=0&&y>=0&&x<this.w&&y<this.h)this.a[y*this.w+x]=c;}
  get(x,y){x+=this.ox;y+=this.oy;return x<0||y<0||x>=this.w||y>=this.h?-1:this.a[y*this.w+x];}
  // f(nx,ny,x,y) rend une couleur, ou -1 pour laisser vide
  ell(cx,cy,rx,ry,f){const{ox,oy}=this,x0=Math.max(-ox,Math.ceil(cx-rx)),x1=Math.min(this.w-ox-1,Math.floor(cx+rx)),y1=Math.min(this.h-oy-1,Math.floor(cy+ry));for(let y=Math.max(-oy,Math.ceil(cy-ry));y<=y1;y++)for(let x=x0;x<=x1;x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1){const c=typeof f==='number'?f:f(u,v,x,y);if(c!==-1)this.a[(y+oy)*this.w+x+ox]=c;}}}
  poly(p,f){const{ox,oy}=this;let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;for(const[a,b]of p){X0=Math.min(X0,a);X1=Math.max(X1,a);Y0=Math.min(Y0,b);Y1=Math.max(Y1,b);}X0=Math.max(-ox,Math.floor(X0));X1=Math.min(this.w-ox-1,Math.ceil(X1));Y1=Math.min(this.h-oy-1,Math.ceil(Y1));for(let y=Math.max(-oy,Math.floor(Y0));y<=Y1;y++)for(let x=X0;x<=X1;x++){let i=false;for(let a=0,b=p.length-1;a<p.length;b=a++){const[ax,ay]=p[a],[bx,by]=p[b];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)i=!i;}if(i){const c=typeof f==='number'?f:f(x,y);if(c>=0)this.a[(y+oy)*this.w+x+ox]=c;}}}
  line(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)this.set(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c);}
  outline(c){const b=this.a.slice();for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){if(b[y*this.w+x]>=0)continue;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<this.w&&Y<this.h&&b[Y*this.w+X]>=0){this.a[y*this.w+x]=c;break;}}}}
}
const dith=(x,y)=>(x+y)&1;
// volume : lumière en haut à droite, trame d'un pixel entre deux tons
const shade=(r,belly)=>(u,v,x,y)=>{
  const t=fine?Math.round((v*.9-u*.22)*11)/11:v*.9-u*.22+(dith(x,y)?.07:-.07);
  if(fine&&!(belly!==undefined&&v>.34-u*.12))return tone(r,t);
  if(belly!==undefined&&v>.34-u*.12)return v>.8?mix(belly,r.d,.3):belly;
  return t<-.62?r.h:t<-.28?r.l:t<.42?r.m:r.d;
};
const fin=(r,k=2)=>(x,y)=>fine?r.m:(x+y)%(k+2)===0?r.d:(x+y)%(k+2)===1?r.l:r.m;
const INK=0x1a1230;
// ---- version détaillée : les mêmes dessins, tracés sur une grille quatre fois plus fine, puis texturés et éclairés
export const HS=4;
let fine=false,iris=null;
const tone=(r,t)=>t<-.72?r.h:t<-.4?mix(r.h,r.l,(t+.72)/.32):t<.02?mix(r.l,r.m,(t+.4)/.42):t<.6?mix(r.m,r.d,(t-.02)/.58):r.d;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
// étiquettes : 1 corps, 2 nageoire, 3 détail, 4 œil, 5 joue et bouche, 6 accessoire
class Hd extends Px{
  constructor(w,h,hs=HS){super(w*hs,h*hs);this.hs=hs;this.gw=w;this.gh=h;this.m=new Uint8Array(this.w*this.h);this.z=new Uint8Array(this.w*this.h);this.n=1;this.e=1/hs;this.hd=true;this.look=[];}
  q(v){return v;}
  make(){const p=new Hd(this.gw,this.gh,this.hs);p.ox=this.ox;p.oy=this.oy;return p;}
  put(i,c,t,z){this.a[i]=c;this.m[i]=c<0?0:t;if(c<0)this.z[i]=0;else if(z)this.z[i]=z;}
  set(x,y,c,t=3){const{hs}=this,X=Math.round((x+this.ox)*hs),Y=Math.round((y+this.oy)*hs),I=Math.round((x+this.ox+1)*hs)-X,J=Math.round((y+this.oy+1)*hs)-Y;for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=X+i,b=Y+j;if(a>=0&&b>=0&&a<this.w&&b<this.h)this.put(b*this.w+a,c,t,t<3?1:0);}}
  get(x,y){const X=Math.round(x)+this.ox,Y=Math.round(y)+this.oy;return X<0||Y<0||X>=this.gw||Y>=this.gh?-1:this.a[Math.floor((Y+.5)*this.hs)*this.w+Math.floor((X+.5)*this.hs)];}
  ell(cx,cy,rx,ry,f,t){const big=rx*ry>9,z=t?0:big?++this.n:0,F=typeof f==='function';t??=big?1:3;
    const{ox,oy}=this,x0=Math.max(0,Math.floor((cx+ox-rx)*this.hs)),x1=Math.min(this.w-1,Math.ceil((cx+ox+rx+1)*this.hs)),y0=Math.max(0,Math.floor((cy+oy-ry)*this.hs)),y1=Math.min(this.h-1,Math.ceil((cy+oy+ry+1)*this.hs));
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const gx=(i+.5)/this.hs-.5-ox,gy=(j+.5)/this.hs-.5-oy,u=(gx-cx)/rx,v=(gy-cy)/ry;if(u*u+v*v>1)continue;const c=F?f(u,v,Math.round(gx),Math.round(gy),i,j):f;if(c!==-1)this.put(j*this.w+i,c,t,z);}}
  poly(p,f){const{ox,oy}=this,F=typeof f==='function',xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),X0=Math.min(...xs),X1=Math.max(...xs),Y0=Math.min(...ys),Y1=Math.max(...ys),z=(X1-X0)*(Y1-Y0)>14?++this.n:0;
    for(let j=Math.max(0,Math.floor((Y0+oy)*this.hs));j<=Math.min(this.h-1,Math.ceil((Y1+oy+1)*this.hs));j++)for(let i=Math.max(0,Math.floor((X0+ox)*this.hs));i<=Math.min(this.w-1,Math.ceil((X1+ox+1)*this.hs));i++){const x=(i+.5)/this.hs-.5-ox,y=(j+.5)/this.hs-.5-oy;let n=false;for(let a=0,b=p.length-1;a<p.length;b=a++){const[ax,ay]=p[a],[bx,by]=p[b];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)n=!n;}if(n){const c=F?f(Math.round(x),Math.round(y)):f;if(c>=0)this.put(j*this.w+i,c,2,z);}}}
  line(x0,y0,x1,y1,c){const n=Math.max(Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*this.hs),1);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(c===-1)this.set(x,y,c);else this.ell(x,y,.5,.5,c,2);}}
  // l'iris est peint ici, la pupille par la carte graphique pour pouvoir suivre le doigt
  eyeHd(cx,cy,ry,st){const e=this.baby?.78:1;ry*=e;
    if(st===1){for(let i=-1.9;i<=1.9;i+=.2)this.ell(cx+i*e,cy+(1-i*i*.24)*e,.34,.34,INK,4);return;}
    const r=iris;this.ell(cx,cy,2.1*e,ry+.3*e,INK,4);this.ell(cx,cy,1.72*e,ry-.08,(u,v,X,Y,i,j)=>{const t=v+(BAY[(j&3)*4+(i&3)])*.35;return t<-.45?r.x:t<.05?r.d:t<.55?r.m:r.l;},4);this.look.push([cx+this.ox,cy+this.oy,ry]);}
  // arrondit les marches d'escalier laissées par les motifs de la grille basse
  soften(){const{w,h}=this,D=[];for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<=10)D.push([i,j]);
    for(let k=0;k<2;k++){const a=this.a.slice(),m=this.m.slice(),z=this.z.slice(),C=new Int32Array(37),N=new Int32Array(37),P=new Int32Array(37);
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,c=a[i];if(m[i]>3||(a[i-1]===c&&a[i+1]===c&&a[i-w]===c&&a[i+w]===c))continue;let n=0,own=0,b=-1;
        for(const[u,v]of D){const X=x+u,Y=y+v;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(m[j]>3)continue;const e=a[j];let q=0;while(q<n&&C[q]!==e)q++;if(q===n){C[n]=e;N[n]=0;P[n++]=j;}N[q]++;if(e===c)own=N[q];if(b<0||N[q]>N[b])b=q;}
        if(b>=0&&N[b]>own+(m[i]===3?10:3)){this.a[i]=C[b];this.m[i]=m[P[b]];this.z[i]=z[P[b]];}}}}
}
// relief par espèce : e écailles, l peau lisse et reflets, g grain, m gelée translucide, c carapace
const SKIN='eegemgecllcgllmlelllle'+'lcgllllmclgl'+'lclglcgmegelllcecglc';
function finish(p,ink,kind,acc){
  p.soften();const{w,h,a,m,z}=p,n=w*h,mask=new Float32Array(n),t=new Float32Array(n);
  for(let i=0;i<n;i++)mask[i]=a[i]>=0?1:0;
  // relief : la silhouette adoucie sert de bosse
  const box=(s,d,r)=>{const k=1/(2*r+1);for(let y=0;y<h;y++){let q=0;for(let x=-r;x<w;x++){if(x+r<w)q+=s[y*w+x+r];if(x-r-1>=0)q-=s[y*w+x-r-1];if(x>=0)d[y*w+x]=q*k;}}},boy=(s,d,r)=>{const k=1/(2*r+1);for(let x=0;x<w;x++){let q=0;for(let y=-r;y<h;y++){if(y+r<h)q+=s[(y+r)*w+x];if(y-r-1>=0)q-=s[(y-r-1)*w+x];if(y>=0)d[y*w+x]=q*k;}}};
  let H0=mask.slice();const r=acc?3:7;for(let k=0;k<2;k++){box(H0,t,r);boy(t,H0,r);}
  let ex=w/2,ey=h/2;if(p.look.length){ex=p.look[0][0]*HS;ey=p.look[0][1]*HS;}
  const out=new Uint8ClampedArray(n*4),SK=r*2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let c=a[i];
    if(c<0){let e=0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]]){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<w&&Y<h&&a[Y*w+X]>=0){e=1;break;}}if(!e)continue;c=ink;}
    else if(m[i]<4||m[i]===5||acc){
      const g=(X,Y)=>H0[Math.min(h-1,Math.max(0,Y))*w+Math.min(w-1,Math.max(0,X))],nx=(g(x-3,y)-g(x+3,y))*SK*.42,ny=(g(x,y-3)-g(x,y+3))*SK*.42,l=1/Math.hypot(nx,ny,1),lum=(nx*.42-ny*.62+.66)*l-.66;
      let s=lum>0?lum*.72:lum*.4;const at=(u,v)=>{const X=x+u,Y=y+v;return X<0||Y<0||X>=w||Y>=h?0:z[Y*w+X];},Z=z[i],T=m[i];
      if(!acc&&Z){if(at(2,-4)>Z||at(1,-2)>Z)s-=.26;const up=at(1,-1),dn=at(-1,1);if(up&&up<Z)s+=.2;if(dn&&dn<Z)s-=.24;}
      if(!acc&&T===2){const A=Math.atan2(y-h*.52,x-w*.56)*30,R=Math.sin(A);s+=(R<-.72?-.17:R>.8?.09:0)*(kind==='l'?.35:1)+(H0[i]<.42?.1:0);}
      if(!acc&&T===1){const d=Math.hypot(x-ex,(y-ey)*1.1),far=Math.min(1,Math.max(0,(d-13)/12));
        if(kind==='e'){const C=Math.floor(x/5),ly=((y+(C&1)*4)%8)-3.5,lx=4-(x%5),q=lx*lx/22+ly*ly/17;s+=(q>.78&&q<1.25?-.17:q<.3?.07:0)*far;}
        if(kind==='c'){const q=Math.sin(x*.55)*Math.sin(y*.55);s+=(q>.6?.1:q<-.7?-.09:0)*far;}
        if(kind==='g'){const q=Math.sin(x*12.99+y*78.2)*43758.5;const f=q-Math.floor(q);s+=(f>.94?.2:f<.07?-.13:0)*far;}
        if(kind==='l'&&lum>.12&&lum<.17)s+=.16;
        if(kind==='m'){s+=(1-H0[i])*.3;const q=Math.sin(x*.5+Math.sin(y*.2)*2);s+=q>.86?.12:0;}}
      s=Math.round((s+BAY[(y&3)*4+(x&3)]*.05)/.06)*.06;
      c=s>0?mix(c,0xfff9dc,Math.min(.75,s*.95)):mix(c,0x230f4a,Math.min(.7,-s*.95));}
    const o=i*4;out[o]=c>>16&255;out[o+1]=c>>8&255;out[o+2]=c&255;out[o+3]=255;}
  return out;}
function eye(p,x,y,st,big){ // 3 x 4, deux reflets
  (p.eyes??=[]).push([Math.round(x),Math.round(y)]);
  const h=big?5:4;if(p.hd){p.eyeHd(Math.round(x)+1,Math.round(y)+(h-1)/2,h/2+.2,st);return;}
  if(st===1){for(let i=0;i<3;i++)p.set(x+i,y+2,INK);return;}
  for(let j=0;j<h;j++)for(let i=0;i<3;i++)p.set(x+i,y+j,INK);
  p.set(x,y,0xffffff);p.set(x+1,y,0xffffff);p.set(x,y+1,0xffffff);p.set(x+2,y+h-1,0x6f7bff);
}
const cheek=(p,x,y)=>{if(p.hd){p.ell(x+.5,y+.2,1.55,.95,(u,v,X,Y,i,j)=>u*u+v*v>.5&&dith(i,j)?-1:0xff8fa8,5);return;}p.set(x,y,0xff8fa8);p.set(x+1,y,0xff8fa8);};
function mouth(p,x,y,st){if(p.hd){if(st===2){p.ell(x-.5,y+.5,1.15,1.1,0x5a1030,5);p.ell(x-.6,y+1,.7,.5,0xff6a88,5);}else for(let i=0;i<=8;i++)p.ell(x-1.7+i*.24,y+.1+Math.sin(i/8*Math.PI)*.55,.28,.28,INK,5);return;}if(st===2){p.set(x,y,0x5a1030);p.set(x-1,y,0x5a1030);p.set(x,y+1,0xff6a88);p.set(x-1,y+1,0x5a1030);}else p.set(x,y,INK);}
const cx=18,cy=18;

// s : phase -1..1 de la queue ; q : temps 0..3 ; k : taille du corps ; ad : adulte
const DRAW=[
function pepin(p,{s,st,k,ad,r,b,f}){
  const x=cx+1,rx=9*k,ry=6.6*k,t=x-rx;
  p.poly([[t+3,cy],[t-5*k,cy-6*k+s*1.5],[t-7*k,cy-4*k+s*2],[t-4*k,cy+s],[t-7*k,cy+5*k+s*2],[t-4*k,cy+6*k+s*1.5]],fin(f));
  p.poly([[x-5*k,cy-ry+2],[x-3*k,cy-ry-4*k],[x+2*k,cy-ry-3*k],[x+5*k,cy-ry+2]],fin(f));
  if(ad)p.poly([[x-4,cy+ry-2],[x-6,cy+ry+3+s],[x-2,cy+ry+2],[x+1,cy+ry-1]],fin(f));
  p.ell(x,cy,rx,ry,shade(r,b));
  if(ad){p.ell(x-3,cy-3,2.6,2,b);p.ell(x-7,cy+1,1.6,1.4,b);}
  p.poly([[x-1,cy+1],[x-5*k,cy+3*k+s],[x-3*k,cy+5*k+s],[x+1,cy+3]],fin(f));
  eye(p,x+(ad?4:0),cy-3,st,!ad);cheek(p,x+(ad?2:-2),cy+2);mouth(p,x+rx-1,cy+1,st);
},
function myrtille(p,{s,q,st,k,ad,r,b,f}){
  const x=cx+5*(ad?1:.4),rx=8*k,ry=4.6*k,t=x-rx,g=f;
  const w=(i)=>Math.round(Math.sin(i*1.1+q*Math.PI/2)*1.6);
  if(ad){
    p.poly([[t+3,cy],[t-3,cy-9+w(0)],[t-9,cy-10+w(1)],[t-12,cy-5+w(2)],[t-10,cy+w(3)],[t-12,cy+6+w(4)],[t-8,cy+11+w(5)],[t-2,cy+8+w(6)]],(X,Y)=>{const d=t-X;return d>8?g.h:d>6?g.l:(Y+X)%4===0?r.d:d>2?g.m:r.m;});
    p.poly([[x-6,cy-3],[x-9,cy-11+w(1)],[x-2,cy-12+w(2)],[x+4,cy-3]],(X,Y)=>Y<cy-9?g.h:(X%3===0?r.d:g.m));
    p.poly([[x-6,cy+3],[x-10,cy+12+w(3)],[x-3,cy+11+w(2)],[x+2,cy+3]],(X,Y)=>Y>cy+9?g.h:(X%3===0?r.d:g.m));
  }else{p.poly([[t+3,cy],[t-5,cy-4+s],[t-6,cy+4+s]],fin(g));p.poly([[x-3,cy-2],[x-3,cy-6],[x+2,cy-2]],fin(g));}
  p.ell(x,cy,rx,ry,shade(r));
  for(let i=0;i<4*k;i++){p.set(x-4+i*2,cy+1,g.l);p.set(x-5+i*2,cy-1,r.l);}
  eye(p,x+3*k,cy-2,st);mouth(p,x+rx-1,cy+1,st);
},
function pistache(p,{s,st,k,ad,r,b,f}){
  const x=cx+1,R=8.6*k;
  p.poly([[x-R+2,cy],[x-R-4,cy-3+s],[x-R-4,cy+3+s]],fin(f));
  if(ad)for(let i=0;i<14;i++){const a=i/14*6.283+.2;if(Math.abs(a-3.14)<.35||a<.3)continue;p.line(x+Math.cos(a)*R,cy+Math.sin(a)*R,x+Math.cos(a)*(R+2.6),cy+Math.sin(a)*(R+2.6),i%2?f.m:f.l);}
  p.ell(x,cy,R,R*.94,shade(r,b));
  for(const[i,j]of ad?[[-4,-4],[-1,-6],[-6,-1],[1,-3]]:[[-2,-3],[-4,-1]]){p.set(x+i,cy+j,r.d);p.set(x+i+1,cy+j,r.d);}
  p.poly([[x-3,cy+1],[x-6*k,cy-1+s*2],[x-6*k,cy+4+s]],fin(f));
  eye(p,x+(ad?3:0),cy-4*k,st,true);cheek(p,x+2*k,cy+2);mouth(p,x+R-2,cy+1,st);
},
function corail(p,{s,st,k,ad,r,b,f}){
  const x=cx+1,R=7*k;
  p.poly([[x-R+2,cy],[x-R-4*k,cy-5*k+s],[x-R-3*k,cy],[x-R-4*k,cy+5*k+s]],fin(f));
  p.poly([[x+3*k,cy-5*k],[x-6*k,cy-13*k+s],[x-7*k,cy-12*k+s],[x-5*k,cy-3*k]],fin(f));
  p.poly([[x+3*k,cy+5*k],[x-6*k,cy+13*k-s],[x-7*k,cy+12*k-s],[x-5*k,cy+3*k]],fin(f));
  const sh=shade(r);
  p.ell(x,cy,R,R*1.08,(u,v,X,Y)=>{const z=X-x;const band=ad?(z>=-4&&z<=-3)||(z>=0&&z<=1):(z>=-2&&z<=-1);return band?b:sh(u,v,X,Y);});
  if(ad)p.line(x+1,cy+5,x-1,cy+11-s,b);
  eye(p,x+3*k,cy-2-k,st);mouth(p,x+R,cy+1,st);cheek(p,x+2*k,cy+2);
},
function nimbus(p,{q,st,k,ad,r,b,f}){ // méduse
  const R=8.4*k,sq=[0,.8,1.4,.7][q],y=cy-3;
  for(let i=0;i<(ad?6:4);i++){const X=cx-R+2+i*(R*2-4)/(ad?5:3);for(let j=0;j<(ad?12:7);j+=p.e){const w=p.q(Math.sin(j*.7+i*1.3-q*Math.PI/2)*1.3);p.set(X+w,y+3+j,(j|0)%3===2?f.h:i%2?f.m:f.l);if(ad&&i%2===0&&j<7)p.set(X+w+1,y+3+j,b);}}
  p.ell(cx,y+sq*.5,R+sq*.5,R*.92-sq*.6,(u,v,X,Y)=>v>.45?-1:shade(r)(u,v,X,Y));
  for(let X=Math.ceil(cx-R);X<=cx+R;X++)p.set(X,y+3+((X+q)%3===0?1:0),f.l);
  if(ad){p.ell(cx-4,y-4,1.4,1.2,f.h);p.ell(cx+3,y-5,1.6,1.1,f.h);}
  eye(p,cx-4*k-1,y-1,st);eye(p,cx+3*k,y-1,st);p.set(cx,y+2,INK);if(st===2)p.set(cx,y+3,0xff6a88);
},
function cosmo(p,{s,st,k,ad,r,b,f}){ // poisson-lanterne
  const x=cx,rx=8.6*k,ry=7*k;
  p.poly([[x-rx+2,cy],[x-rx-5*k,cy-5*k+s],[x-rx-3*k,cy+s],[x-rx-5*k,cy+5*k+s]],fin(f));
  p.poly([[x-5*k,cy-ry+2],[x-5*k,cy-ry-3*k],[x+1,cy-ry+1]],fin(f));
  p.ell(x,cy,rx,ry,shade(r,ad?undefined:b));
  if(ad){p.poly([[x+1,cy+3],[x+rx+1,cy+1],[x+rx,cy+5],[x+3,cy+7]],b);for(let i=0;i<4;i++){p.set(x+2+i*2,cy+3,0xffffff);p.set(x+3+i*2,cy+6-(i>2?1:0),0xffffff);}}
  for(const[i,j]of[[-5,-2],[-3,2],[-6,2],[-1,-4],[-2,-1]])p.set(x+i*k,cy+j*k,f.h);
  const lx=x+rx+1+(s>0?1:0),ly=cy-ry-3*k;
  p.line(x+1,cy-ry+1,x+4*k,ly-1,r.l);p.line(x+4*k,ly-1,lx,ly,r.l);
  p.ell(lx,ly+2,2,2,0xfff6a8);p.set(lx,ly+2,0xffffff);
  eye(p,x+3*k,cy-3,st,!ad);if(!ad)mouth(p,x+rx-1,cy+2,st);
},
function aurore(p,{s,q,st,k,ad,r,b,f}){ // née d'une fusion
  const x=cx+4*k,rx=8.6*k,ry=6.4*k,t=x-rx,w=i=>Math.round(Math.sin(i+q*Math.PI/2)*1.5*k);
  const veil=(X,Y)=>{const d=(X+Y*2)%6;return d<2?f.m:d<4?r.l:0x8f7bff;};
  p.poly([[t+3,cy],[t-5*k,cy-10*k+w(0)],[t-12*k,cy-9*k+w(1)],[t-8*k,cy-2*k+w(2)],[t-13*k,cy+3*k+w(3)],[t-8*k,cy+10*k+w(4)],[t-1,cy+6*k]],veil);
  p.poly([[x-6*k,cy-4*k],[x-8*k,cy-12*k+w(1)],[x-1,cy-10*k],[x+4*k,cy-4*k]],veil);
  p.poly([[x-5*k,cy+4*k],[x-9*k,cy+12*k+w(2)],[x-1,cy+10*k],[x+2*k,cy+4*k]],veil);
  p.ell(x,cy,rx,ry,shade(r,b));
  p.ell(x-3,cy-2,2.4,1.8,f.m);p.ell(x-6,cy+1,1.4,1.2,0x8f7bff);
  for(const i of[0,2,4]){p.set(x+1+i,cy-ry-1,0xffe066);p.set(x+1+i,cy-ry-2,0xfff6b8);}for(let i=0;i<5;i++)p.set(x+1+i,cy-ry,0xffc22e);
  eye(p,x+(ad?3:1),cy-3,st);cheek(p,x+(ad?2:-1),cy+2);mouth(p,x+rx-1,cy+1,st);
},
function pince(p,{q,st,k,ad,r,b}){ // crabe : marche sur le sable
  const y=H-9*k-1,R=8*k,up=[0,1,2,1][q];
  for(let i=0;i<3;i++)for(const e of[-1,1]){const l=(q+i)%2;p.line(cx+e*(R-2-i),y+3*k,cx+e*(R+3-i*2),H-2-l,r.d);}
  for(const e of[-1,1]){const X=cx+e*(R+3),Y=y-3*k-(e>0?up:2-up);p.line(cx+e*(R-1),y,X,Y+3,r.d);p.ell(X,Y,3*k+.3,3.2*k,r.m);p.set(X,Y-2*k,r.h);p.line(X,Y-4*k,X,Y-1,-1);p.set(X,Math.max(0,Y-3*k),-1);}
  p.ell(cx,y,R+.4,5.2*k,shade(r,b));
  for(const e of[-3,3]){p.line(cx+e*k,y-4*k,cx+e*k,y-6*k,r.d);}
  eye(p,cx-4*k-1,y-8*k-1,st);eye(p,cx+3*k-.5,y-8*k-1,st);
  p.set(cx-1,y,INK);p.set(cx,y+(st===2?1:0),INK);p.set(cx+1,y,INK);if(ad){p.set(cx-5,y-2,r.h);p.set(cx+5,y-2,r.h);}
},
function reglisse(p,{s,st,k,ad,r,b,f}){ // petite orque
  const x=cx,rx=11*k,ry=6*k,t=x-rx;
  p.poly([[t+4,cy],[t-3*k,cy-4*k+s*2],[t-5*k,cy-4*k+s*2],[t-1,cy+s],[t-5*k,cy+3*k+s*2],[t-2*k,cy+3*k+s*2]],r.m);
  p.poly([[x-4*k,cy-ry+2],[x-4*k,cy-ry-5*k],[x-2*k,cy-ry-5*k],[x+3*k,cy-ry+2]],(X)=>X>x-1?r.l:r.m);
  p.ell(x,cy,rx,ry,(u,v,X,Y)=>v>.22+Math.max(0,-u)*.35?(v>.75?0xc9d3ea:b):v<-.6?r.h:v<-.3?r.l:r.m);
  p.poly([[x,cy+2],[x-4*k,cy+7*k+s],[x-1,cy+7*k+s],[x+3*k,cy+3]],r.m);
  p.ell(x+4*k,cy-2*k,2.2*k,1.3*k,b);
  eye(p,x+(ad?6:2),cy-2,st);cheek(p,x+(ad?5:1),cy+2);mouth(p,x+rx-1,cy+1,st);
  if(ad&&st!==2){p.set(x+2,cy-ry-1,f.l);}
},
function litchi(p,{s,q,st,k,ad,r,b,f}){ // axolotl
  const x=cx+5*k,y=cy+1,R=6.4*k;
  p.poly([[x-5*k,y-2*k],[x-12*k,y-4*k+s],[x-20*k,y-1+s*2],[x-19*k,y+1+s*2],[x-12*k,y+3*k+s],[x-5*k,y+4*k]],(X,Y)=>Y<y-2*k?f.l:r.m);
  p.ell(x-7*k,y+1,7*k,3.6*k,shade(r,b));
  for(const i of[-10,-4]){const l=((q+(i<-5?2:0))%4)<2?1:-1;p.line(x+i*k,y+3*k,x+i*k+l,y+6*k,r.d);p.line(x+i*k+1,y+3*k,x+i*k+1+l,y+6*k,r.m);}
  for(const[a,b2]of[[-4,-8],[-7,-5],[-8,-1]]){const w=s*.8;p.line(x-3*k,y-1,x+a*k,y+b2*k+w,f.m);p.set(x+a*k,y+b2*k+w-1,f.h);p.set(x+a*k-1,y+b2*k+w,f.m);p.set(x+a*k+1,y+b2*k+w+1,f.d);}
  p.ell(x,y-1,R,R*.8,shade(r));
  p.set(x-1,y-4*k,r.h);p.set(x,y-4*k,r.h);
  eye(p,x-3*k,y-3,st);eye(p,x+3*k,y-3,st);cheek(p,x-3*k,y+2);p.set(x+1,y+1,INK);p.set(x+2,y+1,INK);if(st===2)p.set(x+1,y+2,0xff6a88);
  if(ad)p.set(x+R-1,y+2,0xff8fa8);
},
function caramel(p,{s,q,st,k,ad,r,b,f}){ // tortue : la carapace d'abord
  const x=cx-1,y=cy+1,R=9*k,up=[-3,0,3,0][q]*k;
  p.poly([[x-R+2,y+2],[x-R-3*k,y+3*k+s],[x-R+1,y+4*k]],b);
  p.poly([[x+3*k,y+1],[x-1*k,y+5*k+up],[x-4*k,y+9*k+up],[x+1*k,y+8*k+up],[x+6*k,y+3]],(X,Y)=>(X+Y)%4?ramp(b).m:ramp(b).d);
  p.ell(x+R+3*k,y-1*k,4.2*k,3.8*k,shade(ramp(b)));
  p.ell(x,y,R,6.6*k,(u,v,X,Y)=>v>.45?ramp(b).l:-1);
  p.ell(x,y,R,6.8*k,(u,v,X,Y)=>v>.4?-1:(Math.abs(((X-x+30+(Y%8<4?3:0))%6))<1||(Y-Math.round(y)+40)%4===0)?r.d:v<-.6?r.h:v<-.2?r.l:r.m);
  for(let X=Math.ceil(x-R);X<=x+R;X++)p.set(X,y+3*k,f.m);
  p.poly([[x-5*k,y+3],[x-8*k,y+6*k-up*.6],[x-4*k,y+6*k-up*.6]],ramp(b).m);
  eye(p,x+R+2*k,y-3*k-1,st);p.set(x+R+6*k,y+1,INK);if(st===2)p.set(x+R+5*k,y+2,0xff6a88);cheek(p,x+R+1*k,y+1);
},
function vanille(p,{s,q,st,k,ad,r,b,f}){ // hippocampe
  const x=cx,y=cy-1.5*k,w=[0,.6,1,.6][q];
  const spine=[[1,-4,3.4],[-.5,-1,3],[-1.5,2,3.6],[-1.4,5,3.8],[-.4,8,3],[1,10.5,2.2],[2.6,12.4,1.7],[4.2,12.6,1.3],[4.8,11,1.1],[3.8,10,1]];
  p.poly([[x-4*k,y+1*k],[x-9*k,y+(0+w)*k],[x-10*k,y+4*k],[x-8*k,y+(8-w)*k],[x-4*k,y+7*k]],fin(f));
  for(const[i,j,R]of spine)p.ell(x+i*k,y+j*k,R*k+.3,R*k+.3,(u,v,X,Y)=>u>.25?b:Y%3===0?r.d:u<-.5?r.l:r.m);
  p.ell(x+1.5*k,y-6*k,4.4*k,4*k,shade(r));p.poly([[x+4*k,y-7*k],[x+10*k,y-5.6*k],[x+10*k,y-3.6*k],[x+4*k,y-3.6*k]],(X,Y)=>Y<y-5*k?r.l:r.m);
  for(const[i,j]of[[-1,-10],[1,-11],[3,-10]])p.line(x+i*k,y-8*k,x+i*k,y+j*k,f.m);
  eye(p,x+1.5*k,y-8*k,st);cheek(p,x+1*k,y-3*k);if(st===2)p.set(x+10*k,y-4.6*k,0x5a1030);
},
function tic(p,{q,st,k,ad,r,b,f}){ // poulpe
  const R=7.6*k,y=cy-3*k;
  for(let i=0;i<6;i++){const X=cx-R*.92+i*R*1.84/5,d=(i-2.5)*.5;for(let j=0;j<(ad?11:7);j+=p.e){const J=j|0,w=Math.sin(j*.6+i-q*Math.PI/2)*1.4+d*j*.32,c=(i+J)%2?r.m:r.d;p.set(X+w,y+4*k+j,c);p.set(X+w+1,y+4*k+j,J%3===1?f.l:r.m);}}
  p.ell(cx,y,R,R*.98,shade(r));p.ell(cx,y+5*k,R*.86,2.4*k,r.m);
  for(const[i,j]of[[-4,-4],[2,-6],[4,-3]]){p.ell(cx+i*k,y+j*k,1.3*k,1.1*k,f.m);}
  eye(p,cx-4*k-1,y-1,st,ad);eye(p,cx+2.6*k,y-1,st,ad);cheek(p,cx-6*k,y+4*k);cheek(p,cx+4.6*k,y+4*k);p.set(cx-1,y+3,INK);p.set(cx,y+3+(st===2?1:0),INK);p.set(cx+1,y+3,INK);
},
function givre(p,{s,q,st,k,ad,r,b,f}){ // manchot en plongée
  const x=cx,y=cy,rx=10*k,ry=6.6*k,up=[-2,1,4,1][q]*k;
  p.poly([[x-rx+2,y],[x-rx-4*k,y-2*k+s],[x-rx-4*k,y+2*k+s]],r.d);p.poly([[x-rx+1,y+2],[x-rx-3*k,y+5*k+s],[x-rx+3*k,y+4*k]],f.m);
  p.ell(x-1,y,rx,ry,(u,v,X,Y)=>v>.12-u*.12?(v>.8?0xc5d6ea:b):v<-.6?r.h:v<-.25?r.l:r.m);
  p.ell(x+6*k,y-1.5*k,5.6*k,5.4*k,(u,v,X,Y)=>v>.05&&u>-.6?b:shade(r)(u,v,X,Y));
  p.poly([[x+11*k,y-1*k],[x+15.4*k,y+1*k],[x+11*k,y+2.4*k]],(X,Y)=>Y>y?f.d:f.m);if(st===2)p.set(x+12*k,y+3*k,0x5a1030);
  p.poly([[x+1,y],[x-5*k,y+2*k+up],[x-6*k,y+5*k+up],[x,y+3*k]],(X,Y)=>r.d);
  if(ad){p.ell(x+3*k,y+1,1.6,1.2,f.l);}
  eye(p,x+7*k,y-3*k-1,st);cheek(p,x+6*k,y+1*k+1);
},
function nebula(p,{q,st,k,r,b,f}){ // Cosmo + Nimbus : une nuit étoilée
  const R=9*k,sq=[0,.8,1.4,.7][q],y=cy-4;
  for(let i=0;i<7;i++){const X=cx-R+2+i*(R*2-4)/6;for(let j=0;j<14*k;j+=p.e){const w=p.q(Math.sin(j*.6+i*1.2-q*Math.PI/2)*1.6);p.set(X+w,y+3+j,[f.m,0xff7ad9,b][((j|0)+i)%3]);if(i%3===0&&j<9)p.set(X+w+1,y+3+j,f.l);}}
  p.ell(cx,y+sq*.5,R+sq*.5,R*.94-sq*.6,(u,v,X,Y)=>v>.45?-1:shade(r)(u,v,X,Y));
  p.ell(cx-2*k,y-3*k,5*k,2*k,(u,v,X,Y)=>dith(X,Y)?0x7a4cff:-1);p.ell(cx+4*k,y-5*k,3*k,1.6*k,(u,v,X,Y)=>dith(X,Y)?0xff6ad0:-1);
  for(const[i,j]of[[-6,-1],[-4,-6],[0,-7],[5,-3],[7,0],[2,-4],[-2,-4]]){p.set(cx+i*k,y+j*k,(i+q)%3?0xfff6c8:0xffffff);}
  for(let X=Math.ceil(cx-R);X<=cx+R;X++)p.set(X,y+3+((X+q)%3===0?1:0),f.h);
  eye(p,cx-(k<1?4:5),y-1,st);eye(p,cx+(k<1?2:3),y-1,st);p.set(cx,y+2,INK);if(st===2)p.set(cx,y+3,0xff6a88);
},
function zeste(p,{s,q,st,k,ad,r,b,f}){ // raie géante, vue de trois quarts : ailes qui battent
  const x=27*(ad?1:.72),y=ad?23:16,up=[-8,-2,7,1][q]*k,o=[-7,-3,4,-1][q]*k;
  p.line(x-9*k,y+1,x-24*k,y+3*k+s*2,r.d);p.line(x-9*k,y+2,x-20*k,y+3*k+s*2,r.d);
  p.poly([[x+4*k,y-2*k],[x-3*k,y-9*k+o],[x-10*k,y-14*k+o*1.2],[x-9*k,y-6*k+o*.5],[x-7*k,y]],r.d);
  p.poly([[x+8*k,y],[x+2*k,y+8*k+up*.6],[x-7*k,y+12*k+up],[x-9*k,y+7*k+up*.7],[x-10*k,y+1]],(X,Y)=>{const d=(X-x+10*k)/(18*k);return d>.75?r.h:d>.45?r.l:(X+Y*2)%7===0?r.l:r.m;});
  p.ell(x,y,12*k,5*k,(u,v,X,Y)=>v>.45?b:u<-.5&&v<-.2?r.d:v<-.35?r.h:v<0?r.l:r.m);
  for(const[i,j]of[[-6,-1],[-2,-2],[-4,1],[2,-3],[-8,1]])p.ell(x+i*k,y+j*k,1.2*k,1*k,f.m);
  p.poly([[x+10*k,y-2*k],[x+16*k,y-1*k+s],[x+15*k,y+1*k+s],[x+10*k,y+1*k]],r.l);p.poly([[x+9*k,y+1*k],[x+14*k,y+4*k+s],[x+12*k,y+5*k+s],[x+8*k,y+3*k]],r.m);
  eye(p,x+6*k,y-3*k,st);if(st===2){p.set(x+9*k,y+3*k,0x5a1030);p.set(x+10*k,y+3*k,0x5a1030);}else for(let i=0;i<3;i++)p.set(x+(7+i)*k,y+3*k,INK);cheek(p,x+4*k,y+1*k);
},
function biscotte(p,{s,q,st,k,ad,r,b,f}){ // poisson-lion
  const x=21,y=20,R=7.4*k,w=i=>Math.sin(i*1.3+q*Math.PI/2)*.9;
  const str=(X,Y)=>((X+(Y>>1))%5+5)%5<2?b:r.m;
  p.poly([[x-R+2,y],[x-R-6*k,y-5*k+s],[x-R-8*k,y+s],[x-R-6*k,y+5*k+s]],str);
  for(let i=0;i<(ad?8:5);i++){const X=x-7*k+i*(ad?1.9:1.8),L=(ad?11:6)-Math.abs(i-2.5)*.7;p.line(X,y-5*k,X-3+w(i),y-5*k-L,f.m);p.line(X+1,y-5*k,X-2+w(i),y-5*k-L+1,r.d);p.set(X-3+w(i),y-6*k-L,f.h);}
  p.ell(x,y,R*1.15,R*.82,(u,v,X,Y)=>{const z=((X-Math.round(x)+40+(Y%3>1?1:0))%5);return z<2?(v>.5?ramp(b).d:b):v<-.4?r.l:v>.5?r.d:r.m;});
  for(let i=0;i<(ad?6:4);i++){const a=1.75+i*.24,L=(ad?12:7)*k+w(i)*1.2,ex=x+1-Math.cos(a-1.6)*L*.4-i*1.4*k,ey=y+2+Math.sin(a)*L*.85;p.line(x+1,y+2,ex,ey,i%2?b:r.m);p.line(x,y+2,ex-1,ey,i%2?r.d:f.m);p.set(ex,ey+1,f.h);}
  p.line(x+5*k,y-5*k,x+7*k,y-8*k,r.d);
  eye(p,x+3.6*k,y-3*k-1,st);cheek(p,x+3*k,y+2*k);mouth(p,x+R*1.1,y+1,st);
},
function flash(p,{q,st,k,ad,r,b,f}){ // anguille électrique
  const n=ad?46:30,x0=4,y=ad?14:12,ph=q*Math.PI/2,Y=i=>y+Math.sin(i*(ad?.26:.36)-ph)*(ad?4.4:3)*(1-i/n*.72),T=i=>i<n-9?1.1+i/n*2.8*k+1*k:(3.9+.9*Math.sin((i-n+9)/9*Math.PI))*k;
  for(let i=0;i<n;i+=p.e){const c=Y(i),t=T(i),I=i|0;for(let j=-Math.ceil(t+2);j<=t+1;j+=p.e){const Yy=p.q(c+j);if(j<-t){if(i<n-8&&i>2)p.set(x0+i,Yy,(I+q)%3?f.m:f.l,2);}else if(j<=t){const v=j/t;p.set(x0+i,Yy,v>.45?b:v<-.55?r.l:(I%7<2&&v<.2)?f.h:v>.15?r.d:r.m,1);}}}
  const hx=x0+n-1,hy=Y(n-3);p.ell(hx-2,hy,5*k,4.2*k,(u,v,X,Z)=>v>.4?b:v<-.55?r.h:v<-.1?r.l:r.m);
  if(ad&&q%2){for(const[a,c]of[[12,-8],[27,7],[36,-8]]){const X=x0+a,Z=Y(a)+c;p.set(X,Z,0xfff7b0);p.set(X+1,Z,0xfff7b0);p.set(X,Z+1,f.h);p.set(X-1,Z+1,f.h);p.set(X,Z+2,0xfff7b0);p.set(X-1,Z+3,f.h);}}
  eye(p,hx-3*k,hy-3,st);cheek(p,hx-5*k,hy+1);mouth(p,hx+2*k,hy+1,st);
},
function perle(p,{s,q,st,k,ad,r,b,f}){ // nautile
  const x=15,y=17,R=9.6*k;
  for(let i=0;i<6;i++){const a=-.15+i*.2,L=(6+(i%3)*1.6)*k,w=Math.sin(i*1.4+q*Math.PI/2)*1.2;for(let j=0;j<L;j+=p.e)p.set(x+R*.62+j,y+3*k+Math.sin(a)*j*1.1+w*j/L+i*.7,(j|0)%3===2?f.h:i%2?f.m:f.d);}
  p.ell(x+R*.72,y+2.4*k,4.4*k,4.6*k,shade(f));
  p.ell(x,y,R,R*.97,(u,v,X,Y)=>{const a=Math.atan2(v,u),d=Math.hypot(u,v);if(a>.05&&a<.95&&d>.45)return-1;const sp=((a+Math.PI)/6.283*8+d*2.6)%2;return d<.3?(d<.14?r.x:r.d):sp<.85&&a<.4&&v<.45?(v<-.5?ramp(b).l:b):v<-.55?0xfffaf0:v>.5?0xe3cdb4:0xf7e7d2;});
  p.poly([[x+R*.3,y-2*k],[x+R*1.02,y-4.2*k],[x+R*1.12,y-1*k],[x+R*.55,y+1*k]],r.d);
  eye(p,x+R*.62,y+.2*k,st);cheek(p,x+R*.45,y+5*k);mouth(p,x+R*1.08,y+5*k,st);
},
function mochi(p,{s,q,st,k,ad,r,b,f}){ // phoque dodu
  const x=20*(ad?1:.8),y=17,rx=13*k,ry=7.6*k,up=[-2,1,3,1][q]*k;
  p.poly([[x-rx+3*k,y+1],[x-rx-5*k,y-5*k+s*2],[x-rx-7*k,y-2*k+s*2],[x-rx-3*k,y+1+s],[x-rx-7*k,y+4*k+s*2],[x-rx-4*k,y+6*k+s*2],[x-rx+4*k,y+4*k]],r.d);
  p.ell(x-1*k,y+.5*k,rx,ry*.94,shade(r,b));p.ell(x+9*k,y-2.4*k,7.4*k,6.8*k,shade(r));
  for(const[i,j]of[[-7,-3],[-3,-5],[-9,0],[-4,-1],[1,-4]])p.ell(x+i*k,y+j*k,1.3*k,.9*k,r.d);
  p.poly([[x+3*k,y+3*k],[x-3*k,y+9*k+up],[x+1*k,y+10*k+up],[x+7*k,y+4*k]],r.d);
  p.ell(x+13.5*k,y+.4*k,3.4*k,2.6*k,b);p.set(x+15*k,y-1.6*k,INK);p.set(x+14*k,y-1.6*k,INK);
  eye(p,x+9*k,y-5*k,st,true);cheek(p,x+8*k,y+1*k);if(st===2){p.set(x+14*k,y+1.6*k,0x5a1030);p.set(x+13*k,y+1.6*k,0xff6a88);}else p.set(x+14*k,y+1*k,INK);
  if(ad)for(const j of[0,2])p.line(x+16*k,y+j,x+19*k,y+j+(j?1:-1),0xffffff);
},
function titan(p,{s,q,st,k,ad,r,b,f}){ // baleine
  const x=32*(ad?1:.74),y=ad?23:16,rx=24*k,ry=12*k,t=x-rx,up=[-3,1,4,1][q]*k;
  p.poly([[t+7*k,y-3*k],[t-2*k,y-4*k+s*2],[t-7*k,y-11*k+s*3],[t-4*k,y-12*k+s*3],[t+1*k,y-7*k+s*2],[t+6*k,y-12*k+s*3],[t+8*k,y-10*k+s*3],[t+5*k,y-3*k+s],[t+10*k,y+5*k]],(X,Y)=>Y<y-9*k?r.l:r.m);
  p.ell(x,y,rx,ry,(u,v,X,Y)=>{if(u<-.35&&Math.abs(v)>1.15+u*.95)return-1;const d=dith(X,Y)?.05:-.05;return v+d>.3-u*.2?((X+2)%4===0&&v>.42?ramp(b).d:v>.86?ramp(b).d:b):v+d<-.62?r.h:v+d<-.3?r.l:v+d<.12?r.m:r.d;});
  for(const[i,j]of[[-4,-7],[3,-8],[-9,-5],[9,-7],[-14,-3],[-1,-4]]){p.set(x+i*k,y+j*k,r.h);p.set(x+i*k+1,y+j*k,r.h);}
  p.poly([[x+4*k,y+4*k],[x-7*k,y+13*k+up],[x-3*k,y+15*k+up],[x+10*k,y+6*k]],(X,Y)=>X+Y>x+y+9*k?r.m:r.d);
  for(let i=0;i<13*k;i+=p.e)p.set(x+rx-1-i,y+2*k+Math.sin(i/(13*k)*Math.PI)*2.4*k,INK);
  if(st===2)p.ell(x+rx-6*k,y+4.4*k,3.6*k,2*k,0x7a2348);
  eye(p,x+9*k,y-2.4*k,st);cheek(p,x+7*k,y+3*k);cheek(p,x+6*k,y+3*k);
  if(ad&&q<3){const h=y-ry-1;for(const[i,j]of[[0,0],[0,-2],[-1,-4],[1,-4],[-3,-5],[3,-5],[-4,-3],[4,-3]].slice(0,3+q*2+1))p.set(x+5+i,h+j,(i+j)%2?0xffffff:0xbfeaff);}
},
function drako(p,{q,st,k,ad,r,b,f}){ // dragon des mers, né d'une union
  const n=ad?48:30,x0=5,y=21,ph=q*Math.PI/2,Y=i=>y+Math.sin(i*(ad?.27:.4)-ph)*(ad?6.4:4)*(1-i/n*.62),T=i=>(i<6?1+i*.35:3.1+Math.sin(i/n*Math.PI)*1.5)*(ad?1:.8);
  for(const i of ad?[16,33]:[18]){const c=Y(i),w=Math.sin(ph+i)*1.5;for(const d of[0,3]){p.line(x0+i+d,c+2,x0+i+d-2+w,c+7*k,r.d);p.line(x0+i+d+1,c+2,x0+i+d-1+w,c+7*k,r.m);p.set(x0+i+d-3+w,c+8*k,b);p.set(x0+i+d+w,c+8*k,b);p.set(x0+i+d-1+w,c+8*k,b);}}
  for(let i=0;i<n;i+=p.e){const c=Y(i),t=T(i),I=i|0;if(I%3!==2)for(let j=1;j<(4-(I%3))*k;j+=p.e)p.set(x0+i-j*.5,c-t-j,j>2?f.h:f.m,2);for(let j=-Math.round(t);j<=t;j+=p.e){const v=j/t,Z=p.q(c+j);p.set(x0+i,Z,v>.4?(I%3?b:ramp(b).d):!fine&&(I+Z)%4===0?r.l:v<-.5?r.h:v>.05?r.d:r.m,1);}}
  for(let j=0;j<9*k;j++){p.set(x0-j*.4,Y(0)-4*k+j,f.m);p.set(x0-1-j*.4,Y(0)-3*k+j,f.h);p.set(x0-2,Y(0)-1+j*.6,f.l);}
  const hx=x0+n,hy=Y(n-2)-1;for(let i=0;i<7;i++)p.line(hx-3*k,hy-3*k+i*1.4*k,hx-(9+(i%2)*2)*k,hy-6*k+i*2.2*k+Math.sin(ph+i),i%2?f.m:f.l);
  p.ell(hx,hy,6*k,5.2*k,shade(r));p.poly([[hx+3*k,hy-2*k],[hx+10*k,hy-1],[hx+11*k,hy+2*k],[hx+9*k,hy+4*k],[hx+1,hy+5*k]],(X,Z)=>Z>hy+2*k?b:r.m);p.set(hx+10*k,hy-1,INK);
  if(ad)for(const e of[0,3]){p.line(hx-2+e,hy-5,hx-5+e,hy-9,b);p.line(hx-4+e,hy-8,hx-7+e,hy-8,b);}else for(const e of[-2,1])p.line(hx+e,hy-3,hx+e-1,hy-6,b);
  if(ad){for(let i=0;i<10;i++)p.set(hx+9+i*.5,hy+1-i*.9+Math.sin(ph+i*.6)*1.2,f.h);for(let i=0;i<9;i++)p.set(hx+8+i*.4,hy+4+i*.8+Math.sin(ph+i*.6),f.h);}
  if(st===2){p.line(hx+4*k,hy+4*k,hx+9*k,hy+4*k,0x7a1238);p.set(hx+6*k,hy+5*k,0xffffff);p.set(hx+8*k,hy+5*k,0xffffff);}else p.line(hx+5*k,hy+3*k,hx+9*k,hy+3*k,INK);
  eye(p,hx+(ad?1:-1),hy-3,st);cheek(p,hx-1,hy+2);
},
];
// nom, rareté, corps, ventre, nageoires, caractère ; m : façon de bouger, v : allure, g : brille la nuit
export const EVO=100; // numéro d'une forme évoluée : celui de l'espèce + 100
export const SPECIES=[
  {n:'Pépin',r:'commun',c:[0xff7a2f,0xffe2b0,0xffb52e],t:'Gourmand, toujours le premier à table.'},
  {n:'Myrtille',r:'commun',c:[0x4a5cf0,0xc9d0ff,0xa06cf5],t:'Coquette, soigne ses voiles.'},
  {n:'Pistache',r:'commun',c:[0x7ac943,0xf4ffd6,0xf2c53d],v:.27,t:'Gonfle quand on toque à la vitre.'},
  {n:'Corail',r:'rare',c:[0xff5470,0xfff2ea,0xffa23f],t:'Glisse sans faire une ride.'},
  {n:'Nimbus',r:'rare',c:[0xb9dcff,0xffffff,0x5fb4ff],m:'jelly',v:.2,g:.55,t:'Méduse rêveuse, luit dans le noir.'},
  {n:'Cosmo',r:'légendaire',c:[0x4b2fa3,0xb39bff,0x37e6c4],g:.75,t:'Porte sa propre lanterne.'},
  {n:'Aurore',r:'union',c:[0xffc93c,0xfff6d0,0xff5fa8],t:'Naît de Pépin et Myrtille adultes.'},
  {n:'Pince',r:'commun',c:[0xe8432f,0xffc9a0,0xffa060],m:'crab',v:.22,t:'Ne nage pas : patrouille au fond.'},
  {n:'Réglisse',r:'rare',c:[0x2b3350,0xf7f9ff,0x9fd4ff],v:.43,t:'Petite orque, grande curieuse.'},
  {n:'Litchi',r:'légendaire',c:[0xffa3bf,0xffe9ee,0xf0447c],t:'Axolotl qui sourit tout le temps.'},
  {n:'Caramel',r:'rare',c:[0x4f9a4a,0xe9d59a,0xd98a3a],v:.22,t:'Tortue sage, jamais pressée.'},
  {n:'Vanille',r:'légendaire',c:[0xffc65c,0xfff0c9,0xff7f9f],v:.18,t:'Hippocampe qui flotte debout.'},
  {n:'Tic',r:'commun',c:[0xb65fe0,0xffd9ff,0xff9ad5],m:'jelly',v:.26,t:'Poulpe chatouilleux, huit bras ou presque.'},
  {n:'Givre',r:'rare',c:[0x2f4b7c,0xffffff,0xffa62b],v:.46,t:'Manchot plongeur, très rapide.'},
  {n:'Nébula',r:'union',c:[0x3b2a8c,0x9fe8ff,0x5ff0e0],m:'jelly',v:.22,g:1,t:'Naît de Cosmo et Nimbus adultes.'},
  {n:'Zeste',r:'géant',c:[0x2f6fd0,0xf3f8ff,0xa9d8ff],w:46,h:44,v:.3,big:1.35,lv:2,t:'Raie qui plane d\'un bout à l\'autre du bac.'},
  {n:'Biscotte',r:'rare',c:[0xc9422e,0xfff0dc,0xffb06a],w:38,h:36,v:.24,t:'Poisson-lion tout en voiles et en rayures.'},
  {n:'Flash',r:'légendaire',c:[0x2b3f86,0xffe27a,0xffd21f],w:56,h:28,v:.36,big:1.25,g:.8,t:'Anguille électrique, crépite dans le noir.'},
  {n:'Perle',r:'commun',c:[0xd9663a,0xc9552e,0xff9f7a],v:.17,t:'Nautile qui avance à petits coups.'},
  {n:'Mochi',r:'rare',c:[0xaab7cc,0xffffff,0x7f8fae],w:46,h:34,v:.38,big:1.1,t:'Phoque rond comme un gâteau de riz.'},
  {n:'Titan',r:'géant',c:[0x3f78c4,0xf2f7ff,0xa8d4ff],w:66,h:44,v:.2,big:1.8,lv:3,t:'Baleine paisible, il lui faut la plus grande cuve.'},
  {n:'Drako',r:'union',c:[0x18a58c,0xffd873,0xff6a4a],w:72,h:44,v:.34,big:1.5,g:.6,t:'Dragon des mers, né de Vanille et Flash adultes.'},
];
// naissances par union, puis formes évoluées rangées à partir de 100
{const O={ramp,mix,shade,fin,dith,eye,cheek,mouth,INK,cx,cy,H},X=especes(O),N=natifs(O);DRAW.push(...X.draw,...N.draw);SPECIES.push(...X.sp,...N.sp);
X.evo.concat(N.evo).forEach((e,i)=>{const B=SPECIES[i],w0=B.w||W,h0=B.h||H;SPECIES[EVO+i]={...B,sz:1.06,...e,r:'évolué',base:i,big:(B.big||1)*1.08};
  DRAW[EVO+i]=(p,a)=>{p.ox=e.o[0];p.oy=e.o[1];if(e.dr){e.dr(p,a);return;}e.av(p,a);const n=p.eyes;p.eyes=n||[];DRAW[i](p,a);e.ap(p,a);};});}
export const NB=54,base=sp=>sp%EVO,TOUTES=[...Array(NB).keys()];
// ---- motifs héréditaires : repeints sur le corps, dans la couleur d'un des parents
export const MOTIFS={raye:['Rayé',22],pois:['À pois',22],degrade:['Dégradé',18],masque:['Masqué',14],marbre:['Marbré',12],etoile:['Étoilé',7],nacre:['Nacré',3.5],dore:['Doré',1.5]};
// espèces dont la coquille reçoit aussi le motif
const PEAU={18:[0xfffaf0,0xf7e7d2,0xf7e7d2,0xe3cdb4],23:[0xfffaf0,0xffeed2,0xffeed2,0xddc4c0]};
const IRIS=[0xffb3d9,0xffe3a8,0xb8ffd9,0xa8e0ff,0xd5b8ff];
function motif(p,r,b,mo,m2,sp){
  const hd=!!p.hd,k=hd?(p.hs):1,{w,h,a}=p,R=ramp(m2),K=[r.h,r.l,r.m,r.d],Q=[R.h,R.l,R.m,R.d],B=PEAU[sp],memo=new Map();
  // position d'une couleur sur la rampe du corps, -1 si elle n'en fait pas partie
  const rgb=c=>[c>>16&255,c>>8&255,c&255],pos=(c,L)=>{let m=hd?15:1,t=-1;const[x,y,z]=rgb(c);for(let i=0;i<3;i++){const[A,D,E]=rgb(L[i]),[F,G,I]=rgb(L[i+1]),u=F-A,v=G-D,o=I-E,n=u*u+v*v+o*o||1,q=Math.max(0,Math.min(1,((x-A)*u+(y-D)*v+(z-E)*o)/n)),d=Math.hypot(x-A-u*q,y-D-v*q,z-E-o*q);if(d<m){m=d;t=i+q;}}return t;},
    niv=c=>{let t=memo.get(c);if(t===undefined){t=pos(c,K);if(t<0&&B)t=pos(c,B);memo.set(c,t);}return t;};
  let y0=1e9,y1=-1;for(let i=0;i<w*h;i++)if(a[i]>=0&&(!hd||p.m[i]<4)&&niv(a[i])>=0){const y=i/w|0;if(y<y0)y0=y;if(y>y1)y1=y;}
  const e=(p.eyes||[]).map(([x,y])=>[x+p.ox+1,y+p.oy+1.5]),mil=q=>{const i=Math.min(2,q|0),f=q-i;return f<.02?Q[i]:mix(Q[i],Q[i+1],f);};
  const ici={raye:(x,y)=>((x+Math.sin(y*.55)*1.1)%6+6)%6<2.3,pois:(x,y)=>{const j=Math.floor(y/4.4),u=((x+(j&1)*2.7)%5.4+5.4)%5.4-2.7,v=(y%4.4)-2.2;return u*u+v*v<2.6;},
    degrade:(x,y,i,j)=>(y*k-y0)/(y1-y0+1)+BAY[(j&3)*4+(i&3)]*.5<.42,masque:(x,y)=>e.some(([u,v])=>Math.hypot(x-u,(y-v)*1.15)<5.6),marbre:(x,y)=>Math.sin(x*.62+Math.sin(y*.5)*2.1)+Math.sin(y*.72-x*.21)>.62,
    etoile:(x,y)=>{const u=((x%8)+8)%8-4,v=(((y+(Math.floor(x/8)&1)*4)%8)+8)%8-4;return Math.abs(u)*Math.abs(v)<.55&&Math.abs(u)+Math.abs(v)<2.3;}}[mo],te=typeof mo==='function'?mo:TENUES[mo]?.[1];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i,c=a[o];if(c<0||hd&&p.m[o]>3)continue;const t=niv(c);if(t<0)continue;const x=hd?(i+.5)/(p.hs)-.5:i,y=hd?(j+.5)/(p.hs)-.5:j;
    if(te){const c2=te(x,y,c,(y*k-y0)/(y1-y0+1));if(c2>=0)a[o]=ombre(c2,t);continue;}
    if(mo==='nacre'){a[o]=mix(c,IRIS[(((x+y*1.4+Math.sin(y*.6)*2)/3.2|0)%5+5)%5],.55);continue;}
    if(ici?.(x,y,i,j))a[o]=mil(t);}}
// ---- tenues : un poisson qui a vécu heureux dans un aquarium peut en porter la matière. Chaque fonction rend la couleur d'un point du corps, ou -1 pour garder la sienne
const hach=(a,b)=>{const q=Math.sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q);},md=(a,b)=>((a%b)+b)%b;
const TENUES={
  nature:[0x7fc04a,(x,y,c)=>{const i=Math.floor(x/8),u=md(x,8)-3.5,v=md(y+(i&1)*3.5,7)-3;return Math.abs(u)/3.9+Math.abs(v)/2.3<1?(Math.abs(v)<.6?0xc8ec7a:v<0?0x5fb84a:0x3f9440):-1;}],
  jouet:[0xffd23f,(x,y,c)=>{const i=Math.floor(x/5),j=Math.floor((y+(i&1)*2.5)/5),u=md(x,5)-2,v=md(y+(i&1)*2.5,5)-2,k=hach(i,j);return u*u+v*v<(k>.5?2.6:1.5)?[0xff4d63,0x35a8ff,0xffc93a,0x4fd07a,0xb06bff][Math.floor(k*4.99)]:mix(c,0xffffff,.45);}],
  neon:[0x35f0ff,(x,y)=>{const j=Math.floor(y/5),i=Math.floor((x+j*3)/6),k=hach(i,j),a=md(y,5)<1,b=md(x+j*3,6)<1;return a&&k>.3?0x35f0ff:b&&k<.45?0xff3fd0:a&&b?0xffe14a:0x171a3c;}],
  noel:[0xffffff,(x,y)=>{const j=md(y,10),z=md(x,6);return j<1?0xffffff:j<2?(z%2<1?0x2f9a5a:0xffffff):j<3?0xffffff:Math.abs(z-2.5)+Math.abs(j-6.5)<2.1?0xffffff:Math.abs(z-2.5)+Math.abs(j-6.5)>4.3?0xff8a94:0xd0203a;}],
  abysses:[0x2f8a94,(x,y)=>{const i=md(x+Math.sin(y*.3)*1.4,8),k=hach(Math.floor(x/2.4),Math.floor(y/2.4));return i<1?0x6a4416:md(y,4.4)<1.2&&(i<2.4||i>6.8)?0xffeab0:k>.86?0x4fa89a:0xd09a4a;}],
  sakura:[0xff8fb8,(x,y)=>{const i=Math.floor(x/9),u=md(x,9)-4,v=md(y+(i&1)*4.5,9)-4,d=Math.hypot(u,v),a=Math.atan2(v,u);return d<.9?0xffd84a:d<2.5+.9*Math.cos(a*5+1.57)?(d>2.4?0xff6fa4:0xff9cc2):0xfff0f5;}],
  espace:[0xffe27a,(x,y,c,q)=>{const k=hach(Math.floor(x),Math.floor(y));return k>.93?0xffffff:k>.89?0xffe9a0:k>.86?0x8fd0ff:mix(0x232a66,0x6a3aa0,Math.min(1,Math.max(0,q)));}],
  atlantide:[0xffc22e,(x,y,c,q)=>{const j=Math.floor(md(y,9)),i=Math.floor(md(x,6));if(j>7)return hach(Math.floor(x/3),Math.floor(y))>.8?0xd6dbe6:0xf6f3ea;if(j===0||j===6)return 0xd9a02e;const g=['111110','100010','101110','101000','101111'][j-1];return g?(g[i]==='1'?0x2f5fc0:0xf6f3ea):0xf6f3ea;}],
  hd2d:[0xf0c050,(x,y)=>{const X=Math.floor(x/2),Y=Math.floor(y/2),k=md(X,5),j=md(Y,4);return j===0?0xf0c050:k===0?0x5a6690:k===2&&j===2?0xe0263c:(X+Y)&1?0xb4c0dc:0x98a6c8;}],
  briques:[0xffc400,(x,y)=>{const j=Math.floor(y/4.2),X=x+(j&1)*3,i=Math.floor(X/6),v=md(y,4.2),u=md(X,6);return v>=3.4||u<.8?0x1c1f28:v<1&&(u>1.6&&u<2.8||u>4&&u<5.2)?0xffffff:[0xe02a20,0xffc400,0x1f7ae0,0x2fb04a,0xff8a1f][Math.floor(hach(i,j)*4.99)];}]};
const OEUF={nature:[0,1],jouet:[1,1],neon:[2,0],noel:[0,4],abysses:[4,0],sakura:[4,3],espace:[3,0],atlantide:[0,3],hd2d:[1,0],briques:[2,0]};
export const TEINTES=Object.fromEntries(Object.keys(TENUES).map(k=>[k,TENUES[k][0]]));
const ombre=(c,t)=>t<.5?mix(c,0xfffbe0,.38):t<1.3?mix(c,0xfffbe0,.14):t<2.3?c:mix(c,0x2a1650,.3);
// gènes d'un poisson, en une chaîne : motif:couleur du motif:couleur des nageoires:tenue portée
export const genes=g=>{const[m,a,b,te]=(g||'').split(':');return{m,m2:a?parseInt(a,16):0xffffff,t2:b?parseInt(b,16):undefined,te:te||''};};
// ---- dessins importés : une carte de rôles, que le code colore, anime et habille comme les autres
const ROLES='abcdefghijklmnopqrstuvwx0123',demi=r=>[r.h,mix(r.h,r.l,.5),r.l,mix(r.l,r.m,.5),r.m,mix(r.m,r.d,.5),r.d,r.x];
function poser(p,{q,st,r,b,f}){const D=p.spr,[X0,Y0]=D.pos,[ex,ey,ew,eh]=D.oeil,[bx,by]=D.bouche,C=[...demi(r),...demi(ramp(b)),...demi(f),INK,0xffffff,0xff8fa8,0x6f7bff],s=[0,1,0,-1][q],
  met=(x,y,c,t)=>p.put((y+Y0)*p.w+x+X0,c,t,0),
  // la queue ondule : plus on s'éloigne du corps, plus la colonne monte ou descend, toujours d'un nombre entier de pixels
  vague=x=>x<D.queue?Math.round(Math.sin(q*Math.PI/2-(D.queue-x)*.05)*3.4*((D.queue-x)/D.queue)**1.3):0;
  // 1 : peau qui prend les motifs ; 9 : nageoires, œil et bouche, qui les refusent
  const couche=(L,dy)=>{for(let y=0;y<D.h;y++)for(let x=0;x<D.w;x++){const k=ROLES.indexOf(L[y][x]);if(k>=0)met(x,y+dy(x),C[k],D.nag[y][x]==='1'||k>23?9:1);}};
  couche(D.corps,vague);
  if(st===1){for(let y=ey;y<ey+eh;y++)for(let x=ex;x<ex+ew;x++)if('01h3'.includes(D.corps[y][x]))met(x,y,C[3],1);for(let i=0;i<ew;i++)for(let e=0;e<2;e++)met(ex+i,ey+Math.round(eh*.5+Math.sin((i+.5)/ew*Math.PI)*2)+e-1,INK,9);}
  if(st===2)for(let y=0;y<5;y++)for(let x=-4;x<2;x++)if((y>0&&y<4)||(x>-4&&x<1))met(bx+x,by+y,y>2?0xff6a88:0x5a1030,9);
  couche(D.pec,()=>s);
  p.eyes=[[Math.round((ex+X0)/p.hs),Math.round((ey+Y0)/p.hs)]];}
const finesse=(sp,adult)=>adult&&SPRITES[sp]?SPRITES[sp].d:HS;
function peint(p,sp,adult,tint,g,s){const G=genes(g),[m,b,f]=SPECIES[sp].c,dore=G.m==='dore',r=ramp(dore?0xffbf1f:G.m==='nacre'?mix(tint??m,0xffffff,.62):tint??m);
  (p.spr?poser:DRAW[sp])(p,{...s,k:adult?1:.66,ad:adult,r,b:dore?0xfff4c4:b,f:ramp(G.te?TENUES[G.te][0]:dore?0xffe27a:G.t2??f)});if(G.te)motif(p,r,b,G.te,0,sp%EVO);else if(G.m&&!dore)motif(p,r,b,G.m,G.m2,sp%EVO);return r;}
// garde-robe : chaque accessoire se pose sur la tête ou les yeux, repérés à chaque image
const OR2=ramp(0xffc22e),RED=ramp(0xe0263c),GOLD=ramp(0xffc22e),NAVY=ramp(0x2f3a6b);
export const ACCS=[
  {id:'bonnet',n:'Bonnet rouge',c:0,d(p,x,y){p.poly([[x-5,y],[x-3,y-6],[x-6,y-8],[x+1,y-8],[x+5,y]],(X)=>X>x+1?RED.d:RED.m);p.ell(x-6,y-6,1.6,1.6,0xffffff);for(let i=-5;i<=5;i++){p.set(x+i,y,0xffffff);p.set(x+i,y+1,i%3?0xffffff:0xd6e2f0);}}},
  {id:'couronne',n:'Couronne',c:90,d(p,x,y){for(let i=-4;i<=4;i++){p.set(x+i,y,GOLD.d);p.set(x+i,y-1,GOLD.m);p.set(x+i,y-2,GOLD.l);if(i%2===0){p.set(x+i,y-3,GOLD.m);if(i%4===0)p.set(x+i,y-4,GOLD.h);}}p.set(x,y-1,0xff3d6e);p.set(x-3,y-1,0x35c7ff);p.set(x+3,y-1,0x35c7ff);}},
  {id:'haut',n:'Haut-de-forme',c:60,d(p,x,y){for(let i=-5;i<=5;i++)p.set(x+i,y,NAVY.d);for(let j=1;j<=6;j++)for(let i=-3;i<=3;i++)p.set(x+i,y-j,j===2?0xff5a7d:i<-1?NAVY.l:NAVY.m);}},
  {id:'fete',n:'Chapeau de fête',c:40,d(p,x,y){p.poly([[x-4,y+1],[x+.5,y-8],[x+5,y+1]],(X,Y)=>[0xff5a7d,0xffd23f,0x35c7ff][((X+Y*2)%6+6)%6>>1]);p.ell(x,y-8,1.4,1.4,0xffffff);}},
  {id:'fleur',n:'Fleur',c:30,d(p,x,y){for(const[i,j]of[[0,-3],[2,-1],[-2,-1],[1,1],[-1,1]])p.ell(x-1+i,y-1+j,1.4,1.4,0xff8fc7);p.ell(x-1,y-1,1.2,1.2,0xffe066);}},
  {id:'casque',n:'Casque audio',c:70,d(p,x,y,e){p.ell(x,y+4,6,6.4,(u,v)=>v<-.2&&u*u+v*v>.66?0xf4f6ff:-1);for(const i of[-5,-4])for(let j=2;j<7;j++)p.set(x+i,y+j,0x35c7ff);}},
  {id:'lunettes',n:'Lunettes de soleil',c:50,eyes:true,d(p,x,y,e){for(const[a,b]of e)for(let j=0;j<4;j++)for(let i=-1;i<4;i++)p.set(a+i,b+j,j===0?0x14121f:(i+j)%4===1?0x7f8cff:0x2a2550);const l=Math.min(...e.map(q=>q[0])),r=Math.max(...e.map(q=>q[0]));for(let i=l-(e.length>1?1:5);i<=r+3;i++)p.set(i,e[0][1],0x14121f);}},
  {id:'moustache',n:'Moustache',c:35,eyes:true,d(p,x,y,e){const a=e.length>1?(e[0][0]+e[1][0])/2+1:e[0][0]+3,b=e[0][1]+5;for(const s of[-1,1]){p.set(a+s,b,0x7a4322);p.set(a+s*2,b,0x7a4322);p.set(a+s*3,b,0x7a4322);p.set(a+s*2,b+1,0x7a4322);p.set(a+s*4,b-1,0x7a4322);}p.set(a,b,0x7a4322);}},
  // tenues offertes en montant de rang
  {id:'noeud',n:'Nœud papillon',rg:5,d(p,x,y){p.poly([[x-1,y-1],[x-6,y-4],[x-6,y+3]],0xff5fa8);p.poly([[x-1,y-1],[x+4,y-4],[x+4,y+3]],0xff5fa8);p.ell(x-1,y-.6,1.4,1.4,0xffb8dc);}},
  {id:'aureole',n:'Auréole',rg:10,d(p,x,y){for(let i=0;i<26;i++){const a=i/26*6.283;p.set(x+Math.cos(a)*5.4,y-5+Math.sin(a)*1.7,i%5?GOLD.m:0xffffff);}}},
  {id:'antennes',n:'Antennes télé',rg:15,d(p,x,y){for(const s of[-1,1]){p.line(x+s,y,x+s*5,y-7,0xc5ccdc);p.ell(x+s*5,y-8,1.4,1.4,0xf0453c);}p.ell(x,y,2.6,1.6,0x4a5068);}},
  {id:'pirate',n:'Chapeau pirate',rg:20,d(p,x,y){p.poly([[x-7,y],[x-6,y-3],[x-2,y-7],[x+3,y-7],[x+6,y-3],[x+7,y]],0x241f33);p.line(x-6,y,x+6,y,GOLD.m);p.ell(x,y-4,1.7,1.5,0xffffff);p.set(x-1,y-4,0x241f33);p.set(x+1,y-4,0x241f33);p.set(x,y-2,0xffffff);}},
  {id:'laurier',n:'Lauriers d\'or',rg:30,d(p,x,y){for(const s of[-1,1])for(let i=0;i<4;i++){const a=.35+i*.36;p.ell(x+s*Math.cos(a)*6,y+1-Math.sin(a)*5,1.8,1.1,i%2?GOLD.l:GOLD.m);}gem2(p,x,y-4);}},
  {id:'cosmonaute',n:'Bulle de cosmonaute',rg:40,d(p,x,y){for(let i=0;i<60;i++){const a=i/60*6.283;p.set(x+Math.cos(a)*8,y+4+Math.sin(a)*7.6,i%9<2?0xffffff:0xa8d8f5);}p.line(x-5,y-1,x-3,y-2.6,0xffffff);p.line(x-5,y+11,x+5,y+11,0xd0d6e6);}},
  // tenues gagnées aux jeux, avec le trophée d'argent
  {id:'toque',n:'Toque',tr:'festin',d(p,x,y){for(const[i,j,r]of[[-3,-6,2.8],[3,-6,2.8],[0,-8,3]])p.ell(x+i,y+j,r,r*.9,0xffffff);p.poly([[x-4,y-4],[x+4,y-4],[x+4,y+1],[x-4,y+1]],(X)=>(X-x+9)%3?0xffffff:0xdfe6f2);for(let i=-4;i<=4;i++)p.set(x+i,y,0xc9d3e6);}},
  {id:'casquette',n:'Casquette',tr:'tri',d(p,x,y){p.ell(x-.5,y,5,5,(u,v)=>v<.1?(u<-.2?0x3f9bff:u<.3?0xffffff:0x3f9bff):-1);for(let i=2;i<=9;i++){p.set(x+i,y,0x1f5fc0);p.set(x+i,y+1,0x174a99);}p.set(x-1,y-5,0xffd23f);p.set(x,y-5,0xffd23f);}},
  {id:'noteor',n:'Note en or',tr:'echo',d(p,x,y){p.ell(x-2,y-3,2.2,1.8,GOLD.m);p.ell(x+4,y-4,2.2,1.8,GOLD.m);for(let j=0;j<7;j++){p.set(x,y-4-j,GOLD.d);p.set(x+6,y-5-j,GOLD.d);}for(let i=0;i<=6;i++){p.set(x+i,y-10-(i>3?1:0),GOLD.l);p.set(x+i,y-9-(i>3?1:0),GOLD.m);}}},
  {id:'marin',n:'Bachi de marin',tr:'maree',d(p,x,y){p.ell(x,y-2,6,3,0xffffff);for(let i=-5;i<=5;i++){p.set(x+i,y,0x2f4b9c);p.set(x+i,y+1,0x24397a);}p.ell(x,y-5,1.8,1.6,0xe0263c);p.set(x-1,y-6,0xff9aa6);}},
  {id:'mineur',n:'Casque de mineur',tr:'nuit',d(p,x,y){p.ell(x,y+1,6,6,(u,v)=>v<0?(u<-.3?0xffe27a:0xffb52e):-1);for(let i=-7;i<=7;i++)p.set(x+i,y+1,0xd98a1a);p.ell(x,y-3,2,2,0x8a93a6);p.ell(x,y-3,1.2,1.2,0xfffbe0);}},
  {id:'beret',n:'Béret d\'artiste',tr:'photo',d(p,x,y){p.ell(x-1,y-2,7,3.2,(u,v)=>v<-.2&&u<0?0x5a4fc0:0x3a3190);for(let i=-4;i<=4;i++)p.set(x+i,y+1,0x241e66);p.set(x-1,y-6,0x241e66);p.set(x-1,y-5,0x241e66);}},
  {id:'savon',n:'Couronne de bulles',tr:'bulles',d(p,x,y){for(const[i,j,r]of[[-5,0,1.8],[-3,-3,2.2],[1,-4,2.8],[5,-2,2.1],[6,1,1.4]]){p.ell(x+i,y+j,r,r,0xaee6ff);p.ell(x+i-.5,y+j-.5,r*.5,r*.5,0xffffff);}}},
  {id:'buisson',n:'Buisson',tr:'cache',d(p,x,y){for(const[i,j,r]of[[-4,-1,3.2],[4,-1,3.2],[0,-4,3.8]])p.ell(x+i,y+j,r,r*.85,(u,v)=>v<-.2?0x7fd04a:0x4a9a35);for(const[i,j]of[[-4,-2],[2,-5],[4,0],[-1,-1]])p.set(x+i,y+j,0xff5a7d);}},
  {id:'pilote',n:'Casque de pilote',tr:'course',d(p,x,y){p.ell(x,y+2,6.4,7.4,(u,v)=>v<-.05?(Math.abs(u)<.18?0xffffff:0xe0263c):-1);for(let i=-6;i<=6;i++)p.set(x+i,y+2,0x8a1020);}},
  {id:'chantier',n:'Casque de chantier',tr:'fusion',d(p,x,y){p.ell(x,y+1,5.6,6,(u,v)=>v<0?(Math.abs(u)<.2?0xffe98a:0xffc400):-1);for(let i=-7;i<=7;i++)p.set(x+i,y+1,0xd99a00);}},
  {id:'helice',n:'Hélice',tr:'banc',d(p,x,y){p.ell(x,y+1,4.6,4.4,(u,v)=>v<0?(u<-.33?0xff5a7d:u<.33?0xffd23f:0x35c7ff):-1);p.set(x,y-4,0x4a5068);p.set(x,y-5,0x4a5068);for(let i=1;i<=5;i++){p.set(x-i,y-6-(i>2?1:0),0x4fd07a);p.set(x+i,y-6+(i>2?1:0),0x4fd07a);}p.set(x,y-6,0xffffff);}},
  {id:'hoplite',n:'Casque à crête',tr:'mosaique',d(p,x,y){p.ell(x,y+2,5,6,(u,v)=>v<-.1?(u<-.2?GOLD.l:GOLD.m):-1);for(let i=0;i<9;i++){const a=2.9-i*.3;p.ell(x+Math.cos(a)*6,y+1-Math.sin(a)*7.4,1.4,1.6,i%2?0xe0263c:0xff5a5a);}}},
  {id:'lutin',n:'Bonnet à grelot',tr:'carillon',d(p,x,y){p.poly([[x-5,y],[x-2,y-6],[x+5,y-7],[x+7,y-3],[x+3,y-4],[x+5,y]],(X)=>X>x+1?0x1f7a3f:0x2fae5a);for(let i=-5;i<=5;i++)p.set(x+i,y,i&1?0xe0263c:0xffffff);p.ell(x+7,y-1.6,1.7,1.7,GOLD.m);p.set(x+7,y-2,0xffffff);}},
  {id:'pinceau',n:'Pinceau sur l\'oreille',tr:'pixels',d(p,x,y){p.line(x-6,y+1,x+4,y-4,0xc98a4a);p.line(x-6,y+2,x+4,y-3,0x8a5a2a);p.line(x+4,y-4,x+6,y-5,0xd7deea);p.line(x+4,y-3,x+6,y-4,0xaab4c8);for(const[i,j]of[[7,-6],[8,-6],[7,-5],[8,-7],[9,-7]])p.set(x+i,y+j,0xff5fa8);}},
];
function gem2(p,x,y){p.set(x,y-1,0xffffff);p.set(x-1,y,0xff3d6e);p.set(x,y,0xff3d6e);p.set(x+1,y,0xff3d6e);p.set(x,y+1,0xb01a48);}
// un chapeau de la garde-robe posé sur une évolution
const coiffe=id=>{const a=ACCS.find(a=>a.id===id);return a&&{eyes:a.eyes,pose:p=>wear(p,id)};};
function wear(p,id){const a=ACCS.find(a=>a.id===id);if(!a||!p.eyes)return null;const e=p.eyes,x=e.length>1?Math.round((e[0][0]+e[1][0])/2)+1:e[0][0];let y=e[0][1]-(p.get(x,e[0][1])<0||p.get(x,e[0][1]-1)<0?1:0);while(y>-p.oy&&p.get(x,y-1)>=0)y--;const q=p.make();a.d(q,x,y,e);if(!a.eyes&&!p.hd)q.outline(0x241426);return q;}
// ---- les évolutions selon la voie : numéros 200 et plus
const detail=(couleur,f)=>{fine=true;iris=ramp(mix(couleur,0x3aa0ff,.25));try{return f();}finally{fine=false;}};
const FO=formes({SPECIES,DRAW,Px,Hd,ramp,mix,shade,INK,hach,md,motif,finish,SKIN,TENUES,ombre,W,H,detail,genes,coiffe});
for(const f of FO.liste){const B=SPECIES[f.i];SPECIES[f.id]={...B,n:f.n,t:f.t,c:f.c,r:'évolué',base:f.i,v:B.v,voie:f.v,w:f.w,h:f.h,haut:f.haut*f.sz,bas:f.bas*f.sz,sz:f.sz,big:(B.big||1)*1.08};}
// toutes les évolutions possibles d'un poisson, dans l'ordre des voies
const VDE=TOUTES.map(i=>[...VOIES].flatMap((v,k)=>[DEJA[i]===v&&{v,sp:EVO+i},FO.par.has(200+100*k+i)&&{v,sp:200+100*k+i}].filter(Boolean)));
export const voiesDe=sp=>VDE[base(sp)],voieDe=sp=>sp<EVO?'':voiesDe(sp).find(x=>x.sp===sp)?.v||'',NF=FO.liste.length+NB;
// feuille détaillée, peinte une image à la fois pour ne jamais bloquer l'animation : appeler next() jusqu'à ce que done soit vrai
const aplat=p=>{const o=new Uint8ClampedArray(p.w*p.h*4);p.a.forEach((c,i)=>{if(c>=0){o[i*4]=c>>16&255;o[i*4+1]=c>>8&255;o[i*4+2]=c&255;o[i*4+3]=255;}});return o;}; // ni flou ni dégradé
export function hdFrame(sp,adult,tint,hat,g,i){if(FO.par.has(sp))return FO.peindre(sp,tint,hat,g,i,true);const z=finesse(sp,adult),w=(SPECIES[sp].w||W)*z,h=(SPECIES[sp].h||H)*z,f=SPECIES[sp].c[2],st=i/COLS|0,q=i%COLS,p=new Hd(w/z,h/z,z);p.baby=!adult;p.spr=z!==HS&&SPRITES[sp];let a,k=null;
  fine=true;iris=ramp(mix(f,0x3aa0ff,.25));try{const r=peint(p,sp,adult,tint,g,{s:[0,1,0,-1][q],q,st});k=hat&&wear(p,hat);a=p.spr?aplat(p):finish(p,r.x,SKIN[sp%EVO]);if(k){if(p.spr)k.outline(0x241426);k=p.spr?aplat(k):finish(k,0x241426,'',true);}}finally{fine=false;}
  if(k)for(let j=0;j<a.length;j+=4)if(k[j+3]){a[j]=k[j];a[j+1]=k[j+1];a[j+2]=k[j+2];a[j+3]=255;}
  return{a,w,h,look:hat==='lunettes'?[]:p.look};}
// l'atelier peint les images à part, sans jamais retenir l'animation ; s'il est indisponible, on les peint ici, une par une
let shop=null,jobs=new Map(),jobN=0;
function atelier(){if(shop!==null)return shop;try{if(self.__manual)throw 0;shop=new Worker(new URL('./atelier.js',import.meta.url),{type:'module'});shop.onmessage=e=>jobs.get(e.data.id)?.(e.data);shop.onerror=()=>{shop=false;for(const f of jobs.values())f(null);};}catch{shop=false;}return shop;}
export function hdSheet(sp,adult,tint,hat,gx){
  const z=finesse(sp,adult),w=(SPECIES[sp].w||W)*z,h=(SPECIES[sp].h||H)*z,c=document.createElement('canvas');c.width=w*COLS;c.height=h*ROWS;const g=c.getContext('2d'),eyes=[],N=COLS*ROWS,id=++jobN,args=[sp,adult,tint,hat,gx];let left=N,away=false;
  const lay=(i,a,look)=>{if(eyes[i])return;g.putImageData(new ImageData(a,w,h),(i%COLS)*w,(i/COLS|0)*h);eyes[i]=look;if(!--left){o.done=true;jobs.delete(id);}};
  const o={canvas:c,eyes,done:false,next(now){if(o.done)return true;if(!now&&!away&&atelier()){away=true;jobs.set(id,m=>{if(m)lay(m.i,new Uint8ClampedArray(m.px),m.look);else away=false;});shop.postMessage({id,args,N});}
    if(away&&!now)return false;let i=0;while(eyes[i])i++;const r=hdFrame(...args,i);lay(i,r.a,r.look);return o.done;}};return o;}
const cache=new Map();
export function sheet(sp,adult,tint,hat,gx){
  const key=[sp,adult,tint,hat,gx].join('|');if(cache.has(key))return cache.get(key);
  const W0=SPECIES[sp].w||W,H0=SPECIES[sp].h||H,c=document.createElement('canvas');c.width=W0*COLS;c.height=H0*ROWS;const g=c.getContext('2d');
  if(FO.par.has(sp)){for(let i=0;i<COLS*ROWS;i++){const r=FO.peindre(sp,tint,hat,gx,i,false);g.putImageData(new ImageData(r.a,r.w,r.h),i%COLS*W0,(i/COLS|0)*H0);}cache.set(key,c);return c;}
  for(let st=0;st<ROWS;st++)for(let q=0;q<COLS;q++){
    const p=new Px(W0,H0),r=peint(p,sp,adult,tint,gx,{s:[0,1,0,-1][q],q,st});p.outline(r.x);const w=hat&&wear(p,hat);if(w)for(let i=0;i<W0*H0;i++)if(w.a[i]>=0)p.a[i]=w.a[i];
    for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const v=p.a[y*W0+x];if(v>=0){g.fillStyle=hex(v);g.fillRect(q*W0+x,st*H0+y,1,1);}}
  }
  cache.set(key,c);return c;
}
// une seule pose, pour les menus : douze fois moins de travail que la feuille entière. Si la feuille existe déjà, on la découpe
export function portrait(sp,adult,tint,hat,gx){
  const k0=[sp,adult,tint,hat,gx].join('|'),key='p'+k0;if(cache.has(key))return cache.get(key);const w=SPECIES[sp].w||W,h=SPECIES[sp].h||H,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  if(FO.par.has(sp)){const r=FO.peindre(sp,tint,hat,gx,0,false);let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(r.a[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}c.width=x1-x0+1;c.height=y1-y0+1;g.putImageData(new ImageData(r.a,w,h),-x0,-y0);cache.set(key,c);return c;}
  if(cache.has(k0))g.drawImage(cache.get(k0),0,0,w,h,0,0,w,h);
  else{const p=new Px(w,h),r=peint(p,sp,adult,tint,gx,{s:0,q:0,st:0});p.outline(r.x);const a=hat&&wear(p,hat);if(a)for(let i=0;i<w*h;i++)if(a.a[i]>=0)p.a[i]=a.a[i];const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=p.a[i];if(v>=0){d.data[i*4]=v>>16&255;d.data[i*4+1]=v>>8&255;d.data[i*4+2]=v&255;d.data[i*4+3]=255;}}g.putImageData(d,0,0);}
  cache.set(key,c);return c;}
// petites images fixes : œuf (0..3 fissures), pièce, crevette, granulé, déchet, bulles de besoin
export function icon(kind,n=0){
  const key='i'+kind+n;if(cache.has(key))return cache.get(key);
  const S=18,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),p=new Px();
  const put=o=>{p.outline(o);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const v=p.a[y*W+x];if(v>=0){g.fillStyle=hex(v);g.fillRect(x,y,1,1);}}};
  if(kind==='egg'){const mo=(n>>2)>6?Object.keys(TENUES)[(n>>2)-7]:'',r=ramp(mo?TENUES[mo][0]:[0xffd9a0,0x9fd0ff,0xc7a3ff,0x7fe0c4,0xffa6cf,0xffe27a,0xffffff][n>>2]),k=n&3;
    p.ell(8.5,9.5,5.6,7,shade(r));
    // la coquille d'un aquarium est faite de sa matière : feuilles, pull, circuits, plots…
    if(mo){const K=[r.h,r.l,r.m,r.d];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const c=p.get(x,y);if(c<0)continue;const t=Math.max(0,K.indexOf(c)),c2=TENUES[mo][1](x+OEUF[mo][0],y+OEUF[mo][1],c,(y-2)/14);p.set(x,y,ombre(c2>=0?c2:c,t));}}
    else for(const[x,y]of[[6,6],[10,9],[7,12],[11,5],[12,12]])p.ell(x,y,1.1,1.1,n>>2===6?[0xf0453c,0xffd23f,0x4fd65a,0x35c7ff,0xb05cf0][x%5]:r.d);if(n>>2===5)for(let x=3;x<15;x++)if(p.get(x,10)>=0)p.set(x,10,0xff7aa8);if(n>>2===4){p.ell(7.6,9.4,1.5,1.4,0xff4d73);p.ell(10,9.4,1.5,1.4,0xff4d73);p.poly([[6,10],[11.6,10],[8.8,13]],0xff4d73);}
    if(k)p.line(6,8,9,10,INK);if(k>1){p.line(9,10,11,7,INK);p.line(11,7,14,9,INK);}if(k>2){p.line(9,10,8,13,INK);p.line(3,9,6,8,INK);}put(r.x);}
  if(kind==='coin'){const r=ramp(0xffc22e);p.ell(8.5,8.5,6.4,6.4,shade(r));p.ell(8.5,8.5,3.6,3.6,r.d);p.ell(8.2,8.2,2.8,2.8,r.l);put(r.x);}
  if(kind==='shrimp'){const r=ramp(0xffb21f),w=n?1:0;for(let i=0;i<7;i++){const a=2.4+i*.55;p.ell(9+Math.cos(a)*4.4,10+Math.sin(a)*4.2,2.3-i*.12,2.3-i*.12,i%2?r.m:r.l);}
    p.line(12,6,16,2+w,r.d);p.line(12,6,16,5+w,r.d);for(let i=0;i<4;i++)p.line(7+i*2,12,7+i*2+(w?1:0),15,r.d);p.set(11,8,INK);p.set(12,8,INK);p.set(11,7,0xffffff);put(r.x);}
  if(kind==='junk'){const r=ramp(0x8a93a6);if(n){p.poly([[4,3],[9,3],[9,10],[15,11],[15,15],[4,15]],r.m);p.poly([[4,13],[15,13],[15,15],[4,15]],r.d);p.line(5,4,8,4,r.h);}
    else{p.poly([[5,4],[13,4],[13,15],[5,15]],(x)=>x<7?r.h:x>11?r.d:r.m);p.poly([[5,7],[13,7],[13,12],[5,12]],0xd8574a);p.ell(9,4,4,1.4,r.d);}put(r.x);}
  if(kind==='snack'){const r=ramp([0xff8a5c,0x8fd14f,0xffd24a][n]);p.ell(8.5,9,5,4.4,shade(r));p.set(6,7,0xffffff);p.set(7,7,0xffffff);put(r.x);}
  if(['faim','amour','bagarre','triste','valise','union','evo','chaine','envie','jouer'].includes(kind)){
    p.ell(8.5,7.5,8,7,0xffffff);p.poly([[7,13],[11,13],[8,17]],0xffffff);
    if(kind==='faim'){const r=ramp(0xe07b39);p.ell(6,8,2.2,2.2,shade(r));p.ell(11,9,1.8,1.8,shade(r));p.ell(10,4.6,1.5,1.5,shade(r));}
    if(kind==='amour'){for(const x of[6,10.8])p.ell(x,6,2.6,2.4,0xff4d73);p.poly([[3.4,6.6],[13.6,6.6],[8.5,12.4]],0xff4d73);p.set(5,5,0xffc2cf);}
    if(kind==='bagarre'){p.poly([[9,2],[5,8],[8,8],[7,13],[12,6],[9,6]],0xff9d1c);p.poly([[9,3],[7,7],[9,7]],0xffd84a);}
    if(kind==='triste'){p.poly([[8.5,1.6],[12.4,8],[11.4,11.4],[8.5,12.8],[5.6,11.4],[4.6,8]],(x,y)=>x<8?0x9fdcff:0x4fa8f0);p.set(7,8,0xffffff);p.set(7,9,0xffffff);}
    if(kind==='valise'){p.poly([[3,5],[14,5],[14,12],[3,12]],(x,y)=>y===8?0x7a4322:x===5||x===12?0xffd23f:0xc9763a);p.line(6,4,6,3,0x7a4322);p.line(11,4,11,3,0x7a4322);p.line(6,2,11,2,0x7a4322);p.set(8,8,0xffd23f);p.set(9,8,0xffd23f);}
    if(kind==='union'){p.ell(5.6,8,3.4,3.4,OR2.m);p.ell(5.6,8,1.9,1.9,0xffffff);p.ell(11,8,3.4,3.4,0xff7fb0);p.ell(11,8,1.9,1.9,0xffffff);p.line(7.6,6,8.4,9,OR2.m);p.ell(8.4,3.2,1.3,1.2,0xff4d73);p.set(8,5,0xff4d73);}
    if(kind==='evo'){p.poly([[8.5,1],[10,6],[15,7.5],[10,9],[8.5,14],[7,9],[2,7.5],[7,6]],(x,y)=>x+y<15?0xffe27a:0xffb020);p.set(8,7,0xffffff);p.set(9,7,0xffffff);p.set(13,3,0xff7ad9);p.set(4,12,0x35c7ff);}
    if(kind==='envie'){p.poly([[8.5,1],[10.4,5.6],[15.4,6],[11.6,9.4],[12.8,14.4],[8.5,11.8],[4.2,14.4],[5.4,9.4],[1.6,6],[6.6,5.6]],(x,y)=>x+y<13?0xa06bff:0x7434e8);p.line(8,4,8,8,0xffffff);p.line(9,4,9,8,0xffffff);p.set(8,10,0xffffff);p.set(9,10,0xffffff);}
    if(kind==='jouer'){p.ell(8.5,7.4,4.9,4.9,(u,v)=>{const a=Math.atan2(v+.25,u+.2);return[0xff4d63,0xffffff,0x35a8ff,0xffffff,0xffc93a,0xffffff][Math.floor((a+Math.PI)/6.284*6)%6];});p.ell(7.6,6.4,1.1,1.1,0xffffff);p.set(3,12,0x6fc8ff);p.set(14,12,0x6fc8ff);}
    if(kind==='chaine'){p.poly([[3,4],[14,4],[14,12],[3,12]],0x3a3f7a);p.poly([[4,5],[11,5],[11,11],[4,11]],(x,y)=>[0xffe14a,0x35dbe8,0x4fd65a,0xe15ad8][(x-4>>1)&3]);p.set(12,6,0xffd23f);p.set(12,8,0xff5a5a);p.line(6,3,4,1,0x3a3f7a);p.line(10,3,12,1,0x3a3f7a);}
    put(0x2b2140);}
  // la balle de chaque aquarium : gland, ballon, boule de plasma, boule de Noël, flotteur, temari, planète, perle, orbe, brique
  if(kind==='balle'){const c=[0xc98a4a,0xffffff,0x5f3cff,0xe0263c,0x1fa89a,0x7a4fd0,0xff9a4a,0xf3dfe8,0x3f8cff,0xffc400][n],r=ramp(c),X=8.5,Y=9;if(n===6)for(let i=0;i<40;i++){const a=3.14+i/40*3.14;p.ell(X+Math.cos(a)*8.6,Y+Math.sin(a)*2.4,.6,.6,0xffe2a0);}
    p.ell(X,Y,6.2,6.2,n===1?(u,v)=>[0xff4d63,0xffffff,0x35a8ff,0xffffff,0xffc93a,0xffffff][Math.floor((Math.atan2(v+.3,u+.2)+Math.PI)/6.284*6)%6]:shade(r));
    if(n===0){p.ell(X,Y-3.4,6.2,3.4,shade(ramp(0x7a5230)));p.line(8,1,8,3,0x5a3a20);p.line(9,1,9,3,0x5a3a20);p.set(8,15,r.d);p.set(9,15,r.d);}
    if(n===2){p.ell(X,Y,2,2,0xffffff);for(const[a,b,x,y]of[[8,9,4,5],[4,5,3,7],[9,9,13,6],[13,6,14,9],[8,10,7,14],[9,8,10,4]])p.line(a,b,x,y,(a+b)&1?0x35f0ff:0xff5ad2);}
    if(n===3){p.poly([[7,2],[11,2],[11,4],[7,4]],0xffd23f);for(let x=2;x<16;x++)if(p.get(x,9)>=0){p.set(x,9,0xffe9a8);if(x%3===1){p.set(x,8,0xffe9a8);p.set(x,10,0xffe9a8);}}}
    if(n===4)for(let i=-8;i<9;i+=4){for(let t=0;t<16;t++){for(const e of[1,-1]){const x=Math.round(X+i+e*(t-8)*.55),y=1+t;if(p.get(x,y)>=0)p.set(x,y,0xe8d2a0);}}}
    if(n===5)for(let i=0;i<34;i++){const a=i/34*6.283,q=3.2+1.9*Math.cos(a*5);p.set(X+Math.cos(a)*q,Y+Math.sin(a)*q,i%2?0xffd23f:0xff8fc0);}
    if(n===6){p.line(4,6,12,7,r.l);p.line(3,10,14,11,r.d);for(let i=0;i<46;i++){const a=i/46*3.14;p.ell(X+Math.cos(a)*8.6,Y+Math.sin(a)*2.4,.6,.6,0xffe2a0);}}
    if(n===7){p.ell(6.4,6.6,2,1.6,0xffffff);p.ell(11,12,1.6,1.2,0xc9a6f0);}
    if(n===8){p.ell(X,Y,3.4,3.4,0x9fd4ff);p.ell(X,Y,1.6,1.6,0xffffff);p.set(5,5,0xffffff);p.set(6,5,0xffffff);p.set(5,6,0xffffff);}
    if(n===9){p.ell(X,4.4,3.4,1.9,r.h);p.ell(X,4,2.8,1.2,r.l);for(let x=2;x<16;x++)if(p.get(x,10)>=0)p.set(x,10,r.d);}
    if(n!==7&&n!==8&&n!==1)p.ell(6,6.2,1.3,1.1,0xffffff);put(ramp(c).x);}
  if(kind==='luciole'){p.ell(8.5,11,4.4,4.6,(u,v)=>u*u+v*v<.35?0xffffff:0xfff08a);p.ell(8.5,6,2.8,2.4,0x4a3a2a);p.ell(4.6,6.6,2.8,1.8,0xdff0ff);p.ell(12.6,6.6,2.8,1.8,0xdff0ff);p.set(7,5,0xffffff);p.set(10,5,0xffffff);put(0x7a5a10);}
  if(kind==='ballon'){const c=[0xff4d63,0x35a8ff,0xffc93a,0x4fd07a][n%4],r=ramp(c);p.line(8,13,9,17,0xffffff);p.ell(8.5,7,5.8,6.2,shade(r));p.poly([[7,12],[10,12],[8.6,14.6]],r.d);p.ell(6.4,4.6,1.4,1.7,0xffffff);put(r.x);}
  if(kind==='puce'){p.poly([[3,3],[14,3],[14,14],[3,14]],0x1b1f5e);for(const i of[5,8,11])for(const[a,b,c,d]of[[i,1,i,2],[i,14,i,15],[1,i,2,i],[14,i,15,i]])p.line(a,b,c,d,0xffe14a);p.poly([[6,6],[11,6],[11,11],[6,11]],0x35f0ff);p.set(7,7,0xffffff);p.set(8,7,0xffffff);put(0x0a0c24);}
  if(kind==='cadeau'){const c=[0xe0263c,0x2f9a5a,0x3f7ae0,0xffc22e][n%4],r=ramp(c),o=n%4===3?0xe0263c:0xffe27a;p.poly([[2,7],[15,7],[15,16],[2,16]],(x,y)=>x>12?r.d:r.m);p.poly([[1,4],[16,4],[16,8],[1,8]],r.l);for(let y=4;y<16;y++){p.set(8,y,o);p.set(9,y,o);}p.ell(6,3,2.4,1.6,o);p.ell(11,3,2.4,1.6,o);p.set(8,3,0xffffff);put(r.x);}
  if(kind==='doublon'){const r=ramp(0xf0a92a);p.ell(8.5,8.5,6.6,6.6,shade(r));p.ell(8.5,8.5,4.6,4.6,r.l);p.line(8,5,8,12,r.x);p.line(6,7,10,7,r.x);p.line(5,10,8,12,r.x);p.line(8,12,11,10,r.x);p.set(6,4,0xffffff);put(r.x);}
  if(kind==='petale'){p.poly([[9,1],[14,5],[14,11],[9,16],[8,16],[3,11],[3,5],[7,1],[8,3]],(x,y)=>x+y<13?0xfff2b0:x>10?0xf0a92a:0xffd24a);p.line(8,6,8,14,0xe08a1a);put(0x9a5a10);}
  if(kind==='etoilef'){for(let i=0;i<9;i++)p.line(i,15-i,Math.min(8,i+3),15-i-1,i%2?0x8fd0ff:0xcfe8ff);const v=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,R=i%2?2.6:6;v.push([11+Math.cos(a)*R,7+Math.sin(a)*R]);}p.poly(v,0xffe27a);p.set(10,5,0xffffff);p.set(11,5,0xffffff);put(0x3a5ab8);}
  if(kind==='perle2'){const r=ramp(0x4f9cf0);p.ell(8.5,9,6.2,6.2,shade(r));p.ell(6.6,6.8,1.9,1.6,0xffffff);p.set(12,12,0xcfe8ff);put(r.x);}
  if(kind==='cristal'){const r=ramp([0x4fb0ff,0xb06bff,0x4fe08a][n%3]);p.poly([[8,1],[10,1],[14,6],[14,11],[10,17],[8,17],[4,11],[4,6]],(x,y)=>x<8?(y<8?r.h:r.l):x>11?r.d:r.m);p.line(8,2,8,16,r.l);p.set(6,6,0xffffff);p.set(6,7,0xffffff);put(r.x);}
  if(kind==='brique'){const r=ramp(n?[0xe02a20,0x1f7ae0,0x2fb04a][n%3]:0xffc22e);p.poly([[1,7],[16,7],[16,15],[1,15]],(x,y)=>y<9?r.l:y>13?r.d:x>14?r.d:r.m);for(const x of[3,7,11]){p.set(x+0,5,r.l);p.set(x+1,5,r.h);p.set(x+2,5,r.l);p.set(x,6,r.m);p.set(x+1,6,r.l);p.set(x+2,6,r.m);}put(r.x);}
  if(kind==='bestiole'){const r=ramp([0xb06bff,0x4fd07a,0xff7a4a][n%3]);p.poly([[4,6],[14,6],[16,10],[16,14],[2,14],[2,10]],(x,y)=>y<8?r.l:y>12?r.d:r.m);p.poly([[4,2],[6,2],[6,6],[4,6]],r.d);p.poly([[12,2],[14,2],[14,6],[12,6]],r.d);p.poly([[6,8],[12,8],[12,12],[6,12]],0xffffff);p.poly([[9,9],[11,9],[11,12],[9,12]],INK);for(const x of[3,7,11])p.poly([[x,14],[x+2,14],[x+2,16],[x,16]],r.d);put(r.x);}
  if(kind==='bagage'){p.poly([[2,6],[16,6],[16,15],[2,15]],(x,y)=>y===10?0x7a4322:x===5||x===12?0xffd23f:x<4?0xe09a5a:0xc9763a);p.line(6,5,6,3,0x7a4322);p.line(11,5,11,3,0x7a4322);p.line(6,3,11,3,0x7a4322);p.ell(9,12.5,1.6,1.4,0xf0453c);put(0x3a2010);}
  if(kind==='etincelle'){p.poly([[8.5,1],[10.2,7],[16,8.5],[10.2,10],[8.5,16],[6.8,10],[1,8.5],[6.8,7]],(x,y)=>Math.abs(x-8.5)+Math.abs(y-8.5)<4?0xffffff:0xffe27a);put(0xffc45a);}
  if(kind==='nuage'){for(const[x,y,r]of[[5,10,3.6],[9,8,4.6],[13,10,3.6]])p.ell(x,y,r,r*.8,0xffffff);for(let x=2;x<16;x++)if(p.get(x,12)>=0)p.set(x,12,0xcfe2ff);put(0x9fc0e8);}
  if(kind==='sable'){const r=ramp(0xe8c88a);p.ell(8.5,8.5,4.4,3.8,shade(r));p.set(4,12,r.m);p.set(13,5,r.l);p.set(13,12,r.d);put(r.d);}
  if(kind==='encre'){const r=ramp(0x3a2a5c);p.ell(8.5,8.5,6.6,5.8,shade(r));p.ell(4,12,2.6,2.2,r.m);p.ell(13,5,2.4,2.2,r.d);put(0x140e26);}
  if(kind==='feuille'){p.poly([[3,14],[4,7],[9,3],[15,3],[14,9],[9,14]],(x,y)=>x+y<17?0x9fd84a:0x4f9f3a);p.line(3,15,12,6,0x2f6f2a);put(0x23451a);}
  if(kind==='flocon'){for(const[a,b,c,d]of[[8,2,8,15],[2,8,15,8],[4,4,13,13],[13,4,4,13]])p.line(a,b,c,d,0xffffff);p.ell(8,8,1.4,1.4,0x9fe0ff);put(0x7fbdf0);}
  if(kind==='nid'){for(let i=0;i<22;i++){const a=i/22*6.283;p.ell(8.5+Math.cos(a)*6.4,12+Math.sin(a)*2.6,1.5,1.3,[0x7fae4a,0xc9a05a,0x5f8f3a][i%3]);}p.ell(8.5,12,4.6,1.6,0x4a3a2a);for(const[x,y,c]of[[3,14,0xffb0c8],[13,14.6,0xffe9c0],[8,15,0xa8e0ff]])p.ell(x,y,1.2,1,c);put(0x2f2a1a);}
  if(kind==='visage'){const c=[0x7fa8e0,0xb0a8c8,0xffd98a,0xb8e07a,0xffc84a][n],r=ramp(c);p.ell(8.5,8.5,7.4,7.4,shade(r));for(const x of[5,11]){p.set(x,6,INK);p.set(x,7,INK);p.set(x+1,6,INK);p.set(x+1,7,INK);}
    if(n===0){p.line(6,13,8,11,INK);p.line(8,11,9,11,INK);p.line(9,11,11,13,INK);p.set(4,9,0x3f8fe8);p.set(4,10,0x3f8fe8);p.set(4,11,0x3f8fe8);}else if(n===1){p.line(6,12,8,11,INK);p.line(8,11,11,12,INK);}else if(n===2)p.line(6,11,11,11,INK);else if(n===3){p.line(5,10,7,12,INK);p.line(7,12,10,12,INK);p.line(10,12,12,10,INK);}else{p.poly([[4.4,10],[13,10],[11,14],[6.4,14]],0x7a1238);p.line(6,13,11,13,0xff6a88);p.set(3,9,0xff8fa8);p.set(14,9,0xff8fa8);}put(r.x);}
  if(kind==='main'){const B=0xffffff,O=0xd9def0;p.poly([[7,1],[9.4,1],[9.6,8],[15,9],[16,11],[15.4,15],[13.4,17.4],[7.4,17.4],[3,12.4],[2.4,10.6],[4.4,10.2],[7,12]],(x,y)=>x>13||y>15?O:B);p.line(11,9,11,11,0xaab2d0);p.line(13,10,13,12,0xaab2d0);put(0x2b2140);}
  if(kind==='eponge'){const r=ramp(0xffd84a);p.poly([[2,5],[15,4],[16,12],[3,14]],(x,y)=>y>11?0x4fc46a:y<6?r.h:(x*7+y*5)%11===0?r.d:r.m);for(const[x,y]of[[5,7],[9,9],[13,7],[7,10],[11,6]])p.set(x,y,r.x);put(0x6a4a10);}
  if(kind==='mousse'){for(const[x,y,q]of[[6,10,3.6],[11.4,11,3],[10,5.6,2.8]]){p.ell(x,y,q,q,0xeaf8ff);p.ell(x-q*.25,y-q*.25,q*.55,q*.55,0xffffff);}put(0xa8d8f5);}
  if(kind==='algue'){const C=[0xff5a7d,0xffb52e,0xffe95a,0x4fe08a,0x4fb4ff,0xb06bff];for(let i=0;i<3;i++)for(let j=0;j<14-Math.abs(i-1)*4;j++){const x=4+i*4.5+Math.sin(j*.7+i)*1.4,c=C[(j>>1)%6];p.set(x,16-j,c);p.set(x+1,16-j,c);if(j%3===1)p.set(x+(j%2?2:-1),16-j,c);}put(0x2a5a4a);}
  if(kind==='livre'){p.poly([[2,3],[8.6,5],[15.4,3],[15.4,14],[8.6,16],[2,14]],0xf4ecd8);p.line(8.5,5,8.5,15,0xb09a7a);for(const y of[7,9,11]){p.line(4,y,7,y+.6,0x9a8fb0);p.line(10,y+.6,13,y,0x9a8fb0);}put(0x5a2a6a);}
  if(kind==='acc'){const a=ACCS.find(a=>a.id===n);a.d(p,8,a.id==='fleur'?9:a.id==='casque'?4:a.id==='cosmonaute'?5:13,[[5,6],[11,6]].slice(0,a.id==='lunettes'?2:2));if(a.id!=='lunettes')put(0x241426);else put(0xb9c0ff);}
  if(kind==='star'){const r=ramp(0xffd23f),v=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,R=i%2?3.4:8;v.push([8.6+Math.cos(a)*R,9+Math.sin(a)*R]);}p.poly(v,(x,y)=>y<7?r.l:x>10?r.d:r.m);put(r.x);}
  if(kind==='gem'){const r=ramp([0x37e6c4,0xff5a9d,0x5f8bff][n]);p.poly([[5,4],[13,4],[17,8],[9,17],[1,8]],(x,y)=>y<8?((x+y)%3?r.l:r.h):x<9?r.m:r.d);put(r.x);}
  if(kind==='key'){const r=ramp(0xffb52e);p.ell(5.5,8.5,4,4,shade(r));p.ell(5.5,8.5,1.6,1.6,-2);for(let i=0;i<W*H;i++)if(p.a[i]===-2)p.a[i]=-1;for(let x=9;x<17;x++){p.set(x,8,r.l);p.set(x,9,r.d);}for(const x of[13,16]){p.set(x,10,r.m);p.set(x,11,r.d);}put(r.x);}
  if(kind==='pearl'){const r=ramp(0xf3c9e0);p.ell(8.5,9,6.6,6.6,shade(r));p.ell(6.6,6.8,1.8,1.6,0xffffff);put(r.x);}
  if(kind==='flag'){p.line(4,2,4,17,0x8a5a34);for(let y=3;y<11;y++)for(let x=5;x<16;x++)p.set(x,y+(x>10?1:0),((x-5>>1)+(y-3>>1))%2?0x241a33:0xffffff);put(0x241a33);}
  if(kind==='cam'){const r=ramp(0xff6a5c);p.poly([[1,5],[17,5],[17,15],[1,15]],(x,y)=>y<7?r.l:y>12?r.d:r.m);p.poly([[5,3],[11,3],[11,5],[5,5]],r.d);p.ell(8.5,9.5,4,4,0xffffff);p.ell(8.5,9.5,2.8,2.8,0x2a2f55);p.set(7,8,0xaee3ff);p.set(8,8,0xaee3ff);p.set(14,7,0xffe066);put(r.x);}
  if(kind==='note'){const r=ramp(0x8a7bff);p.ell(5,14,2.8,2.2,r.m);p.ell(13,12.5,2.8,2.2,r.m);for(let y=3;y<14;y++){p.set(7,y+1,r.m);p.set(15,y-1,r.m);}for(let x=7;x<16;x++){p.set(x,4-(x>11?1:0),r.l);p.set(x,5-(x>11?1:0),r.m);}put(r.x);}
  if(kind==='piment'){const r=ramp(0xf0342b);p.poly([[5,5],[10,4],[13,7],[13,11],[10,15],[6,17],[9,12],[8,9],[4,8]],(x,y)=>x<8&&y<9?r.h:x>11?r.d:r.m);p.poly([[7,2],[9,1],[9,5],[12,5],[8,7],[5,5]],0x4fa83a);put(r.x);}
  if(kind==='gateau'){const r=ramp(0xff9cc4);p.poly([[2,9],[16,9],[16,15],[2,15]],(x,y)=>y===12?0xffffff:y>12?0xe0b070:0xf2cf95);p.poly([[2,6],[16,6],[16,10],[2,10]],(x,y)=>y>8&&x%4===0?-1:y<7?r.h:r.m);p.line(9,3,9,5,0x5fb4ff);p.set(9,1,0xffd23f);p.set(9,2,0xff8a3d);put(r.x);}
  if(kind==='petillant'){const C=[0xff5a7d,0xffb52e,0xffe95a,0x4fe08a,0x4fb4ff,0xb06bff];p.poly([[8.5,1],[11,6],[17,8],[12,11],[13,17],[8.5,13],[4,17],[5,11],[0,8],[6,6]],(x,y)=>C[((x+y)>>1)%6]);p.set(7,7,0xffffff);p.set(8,7,0xffffff);put(0x4a2260);}
  if(kind==='goutte'){const r=ramp(0x6fc8ff);p.poly([[8.5,2],[13,10],[11,15],[6,15],[4,10]],(x,y)=>x<8?r.h:r.m);put(0xffffff);}
  if(kind==='flamme'){p.poly([[8,2],[12,7],[14,11],[12,16],[5,16],[3,11],[6,8]],0xff6a2a);p.poly([[8.5,8],[11,12],[10,16],[6,16],[6,12]],0xffd84a);put(0xa8261a);}
  if(kind==='fleche'){const r=ramp(0xffc22e);p.poly([[6,2],[11,2],[11,9],[15,9],[8.5,16],[2,9],[6,9]],(x,y)=>x<8?r.l:r.m);put(0x2a1c3a);}
  if(kind==='bulle'){p.ell(8.5,8.5,6,6,0xbfeaff);p.ell(8.5,8.5,4.6,4.6,0x8fd6f5);p.ell(6.6,6.6,1.4,1.4,0xffffff);put(0xffffff);}
  if(kind==='bocal'){p.poly([[4,5],[14,5],[15,8],[15,16],[3,16],[3,8]],(x,y)=>x<5?0xe8fbff:y>14?0x8fc4d8:0xb9e6f2);p.poly([[4,2],[13,2],[13,4],[4,4]],0xe0a040);const r=ramp(0xff7a2f);p.ell(8.5,10.5,3.4,2.6,shade(r));p.poly([[5,10.5],[3.5,8.5],[3.5,12.5]],r.d);p.set(10,10,INK);put(0x243a52);}
  if(kind==='duo'){p.ell(5.5,11.5,4.6,4.6,0xff9cc0);p.ell(12,6.5,4.6,4.6,0xff9cc0);p.ell(4.4,10,1.3,1.1,0xffffff);p.ell(10.8,5,1.3,1.1,0xffffff);p.set(3,3,0xffe066);p.set(4,3,0xffe066);p.set(3,4,0xffe066);p.set(14,14,0xffe066);p.set(15,14,0xffe066);put(0x7a1f4a);}
  if(kind==='mystere'){const r=ramp(0x5b6b8c);p.ell(8.5,8.5,7,7,shade(r));for(const[x,y]of[[6,5],[7,4],[8,4],[9,4],[10,4],[11,5],[11,6],[11,7],[10,8],[9,9],[8,9],[8,10],[8,12],[8,13],[6,6],[7,5],[10,5],[10,7],[9,8],[9,10],[9,12],[9,13]])p.set(x,y,0xffffff);put(0x243048);}
  if(kind==='doigt'){p.ell(8.5,8.5,7,7,0xfff6c8);p.ell(8.5,8.5,4,4,0xffffff);}
  // 0 le corps, 1 les yeux seuls (tout ce qu'on voit d'elle dans le noir), 2 les deux
  if(kind==='ombre'){const r=ramp(0x5a3a9a),corps=()=>{const v=[];for(let i=0;i<18;i++){const a=i/18*6.283,R=i%2?6:8.2;v.push([8.5+Math.cos(a)*R,9+Math.sin(a)*R*.94]);}p.poly(v,(x,y)=>x+y<13?r.m:y>12?r.x:r.d);for(let x=6;x<12;x++)p.set(x,12+(x&1),0xf4ecff);},yeux=()=>{for(const s of[-1,1])for(let y=0;y<3;y++)for(let x=0;x<3;x++)if(!(y===0&&x===(s<0?2:0)))p.set((s<0?4:11)+x,7+y,y===0?0xffe27a:0xffb52e);p.set(5,9,0x5a1a00);p.set(12,9,0x5a1a00);};if(n!==1)corps();if(n)yeux();put(n===1?0xff6a2a:0x1a0c38);}
  if(kind==='oursin'){const r=ramp(0x9a3bd6);for(let i=0;i<14;i++){const a=i/14*6.283;p.line(8.5+Math.cos(a)*4,9+Math.sin(a)*4,8.5+Math.cos(a)*8,9+Math.sin(a)*8,r.d);}p.ell(8.5,9,4.6,4.6,shade(r));p.set(7,7,0xffffff);put(r.x);}
  if(kind==='anneau'){const r=ramp(0xffc62e);p.ell(8.5,9,7,7,(u,v)=>u*u+v*v>.42?(v<0?r.l:r.m):-1);put(r.x);}
  if(kind==='coquillage'){const r=ramp(0xff8fb0);p.ell(8.5,8,7,6.4,(u,v)=>v<.62?(Math.floor((u+1)*5)%2?r.l:r.m):-1);p.poly([[5,12],[12,12],[10,15],[7,15]],r.d);put(r.x);}
  if(kind==='lampe'){p.ell(8.5,7.5,5.4,5.4,0xfff0a8);p.ell(8.5,7.5,3.2,3.2,0xffffff);p.poly([[6,12],[11,12],[11,16],[6,16]],0x8a93a6);p.line(6,14,11,14,0x5a6378);put(0x4a3a10);}
  if(kind==='viseur'){const c=0xffd23f;for(const[x,y,a,b]of[[1,1,1,1],[16,1,-1,1],[1,16,1,-1],[16,16,-1,-1]])for(let i=0;i<5;i++){p.set(x+a*i,y,c);p.set(x,y+b*i,c);p.set(x+a*i,y+b,c);p.set(x+a,y+b*i,c);}put(0x2a1c3a);}
  // une coupe : bronze, argent, or, ou l'emplacement vide
  if(kind==='coupe'){const r=ramp([0xd98a4a,0xc6d0e2,0xffc22e,0x8a90a4][n]);p.poly([[4,2],[13,2],[12,8],[10,10],[7,10],[5,8]],(x,y)=>x<7?r.l:x>11?r.d:r.m);for(const[a,b]of[[2,3],[1,4],[1,5],[2,6],[3,7],[15,3],[16,4],[16,5],[15,6],[14,7]])p.set(a,b,r.m);p.poly([[8,10],[9,10],[9,13],[8,13]],r.d);p.poly([[5,13],[12,13],[12,15],[5,15]],(x,y)=>y<14?r.l:r.d);if(n<3){p.set(6,3,0xffffff);p.set(6,4,0xffffff);}put(r.x);}
  if(kind==='sansfin'){const r=ramp(0x7a6bff);for(let i=0;i<60;i++){const a=i/60*6.283,k=1/(1+Math.sin(a)**2);p.ell(8.5+Math.cos(a)*7*k,8.5+Math.sin(a)*Math.cos(a)*8*k,1.3,1.3,i<30?r.l:r.m);}put(r.x);}
  if(kind==='chrono'){const r=ramp(0x4fb4ff);p.ell(8.5,10,6.6,6.6,shade(r));p.ell(8.5,10,4.8,4.8,0xffffff);p.line(8,10,8,6,INK);p.line(8,10,11,11,INK);p.poly([[7,1],[10,1],[10,3],[7,3]],r.d);put(r.x);}
  if(kind==='banc'){for(const[x,y,c,s]of[[5,5,0xff7a2f,1],[12,12,0x35a8ff,-1]]){const r=ramp(c);p.ell(x,y,3.6,2.8,shade(r));p.poly([[x-s*3,y],[x-s*6,y-3],[x-s*6,y+3]],r.d);p.set(x+s*1.6,y-1,INK);}p.poly([[11,2],[14,5],[11,8]],0xffd23f);p.poly([[6,9],[3,12],[6,15]],0xffd23f);put(0x2a1c3a);}
  if(kind==='mosaique'){for(const[x,y,c]of[[1,1,0x2f8fd8],[7,1,0xffc22e],[7,7,0xffc22e],[13,7,0xe0563c],[1,7,0x2f8fd8],[1,13,0xf3ecd8],[7,13,0xe0563c],[13,13,0x2fae9a]]){const r=ramp(c);p.poly([[x,y],[x+4,y],[x+4,y+4],[x,y+4]],(X,Y)=>Y===y?r.l:Y===y+4||X===x+4?r.d:r.m);}put(0x3a3040);}
  if(kind==='cloche'){const r=ramp(0xffc22e);p.poly([[6,4],[11,4],[13,9],[14,13],[3,13],[4,9]],(x,y)=>x<7?r.l:x>11?r.d:r.m);p.ell(8.5,3,1.8,1.6,r.d);p.ell(8.5,14.6,1.9,1.6,r.d);p.line(3,13,14,13,r.x);p.set(6,6,0xffffff);p.set(6,7,0xffffff);p.set(1,6,0xffffff);p.set(16,6,0xffffff);put(r.x);}
  if(kind==='pixels'){const K=[[0,0,1,1,0,0],[0,1,2,1,1,1],[1,1,1,1,3,1],[1,1,1,1,1,1],[0,1,2,1,1,0],[0,0,1,1,0,0]],C=[0,0xff7a2f,0xffd23f,0x241a33];K.forEach((l,j)=>l.forEach((c,i)=>{if(!c)return;const v=j>3&&i>2?0xd8dce8:C[c];for(let a=0;a<2;a++)for(let b=0;b<2;b++)p.set(1+i*2+a,3+j*2+b,v);}));p.line(16,4,11,11,0xc98a4a);p.line(17,4,12,11,0x8a5a2a);p.set(10,12,0xff5fa8);p.set(11,12,0xff5fa8);p.set(10,13,0xff5fa8);put(0x2a1c3a);}
  if(kind==='lien'){p.ell(8.5,8.5,6.4,6.4,(u,v)=>u*u+v*v>.5?0xffffff:-1);put(0x9fb4d8);}
  if(kind==='zzz'){for(const[x,y,s]of[[2,9,5],[9,3,5]]){for(let i=0;i<s;i++){p.set(x+i,y,0xffffff);p.set(x+i,y+s,0xffffff);p.set(x+s-1-i,y+i+(i>0?0:0),0xffffff);}p.set(x,y+s-1,0xffffff);}put(0x3a3f7a);}
  if(kind==='heart'){for(const x of[5.6,11.4])p.ell(x,6.4,3.4,3.2,0xff4d73);p.poly([[2.3,7.4],[14.8,7.4],[8.5,15]],0xff4d73);p.ell(5,5.4,1.2,1,0xffd0da);put(0x7a1237);}
  cache.set(key,c);return c;
}
