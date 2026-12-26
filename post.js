// Finition d'image : flou de profondeur façon maquette, occlusion de contact, vignette. Et la sonde qui imite le lancer de rayons.
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
export class Finish extends Pass{
  constructor(){super();const v=x=>({value:x});this.u={tC:v(null),tD:v(null),px:v(new THREE.Vector2()),nf:v(new THREE.Vector2()),foc:v(10),band:v(1),dof:v(0),tilt:v(0),ao:v(0),vig:v(0),warm:v(0),asp:v(new THREE.Vector2()),uT:v(0),rz:v(0)};
    this.q=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:this.u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
    varying vec2 u;uniform sampler2D tC;uniform highp sampler2D tD;uniform vec2 px,nf,asp;uniform float foc,band,dof,tilt,ao,vig,warm,uT,rz;
    float Z(vec2 q){float n=texture2D(tD,q).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-n*(nf.y-nf.x));}
    float coc(float z,vec2 q){float y=rz>.5?q.x:q.y;return clamp(max((abs(z-foc)-band*.55)/(band*(z<foc?3.6:1.7)),smoothstep(.2,.52,abs(y-.5))*tilt),0.,1.);}
    vec3 P(vec2 q){float z=Z(q);return vec3((q*2.-1.)*asp*z,-z);}
    void main(){float z=Z(u);vec3 c=texture2D(tC,u).rgb;float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(dof>0.){float k0=coc(z,u)*dof;vec3 s=c;float w=1.;for(int i=0;i<16;i++){float a=float(i)*2.39996+n*1.6,r=sqrt((float(i)+.35+.3*n)/16.);vec2 q=u+vec2(cos(a),sin(a))*r*dof*px;float zz=Z(q),k=coc(zz,q)*dof;float m=smoothstep(r*dof-1.2,r*dof+.6,zz<z-.25?k:min(k,k0));vec3 t=texture2D(tC,q).rgb;float l=m*(1.+min(dot(t,vec3(.33)),4.)*.8);s+=t*l;w+=l;}c=s/w;}
      if(ao>0.&&z<nf.y*.9){vec3 p=P(u),d1=P(u+vec2(px.x,0.))-p,d2=p-P(u-vec2(px.x,0.)),e1=P(u+vec2(0.,px.y))-p,e2=p-P(u-vec2(0.,px.y));vec3 N=normalize(cross(abs(d1.z)<abs(d2.z)?d1:d2,abs(e1.z)<abs(e2.z)?e1:e2));float o=0.;for(int i=0;i<9;i++){float a=float(i)*2.39996+n*6.283,r=(float(i)+.7)/9.;vec2 q=u+vec2(cos(a),sin(a))*r*.17/(asp*z*2.);vec3 v=P(q)-p;float l=length(v)+1e-4;o+=max(0.,dot(N,v)/l-.12)*smoothstep(.3,.08,l);}c*=1.-clamp(o/9.*2.1,0.,.85)*ao;}
      c=mix(c,c*vec3(1.1,1.,.86)+vec3(.012,.004,.02),warm);vec2 d=u-.5;c*=1.-vig*smoothstep(.12,.62,dot(d,d)*1.7);c=max(c,0.);c*=min(1.,4.5/max(max(c.r,c.g),max(c.b,1e-3)));gl_FragColor=vec4(c,1.);}`}));}
  render(ren,wb,rb){this.u.tC.value=rb.texture;this.u.tD.value=rb.depthTexture;ren.setRenderTarget(this.renderToScreen?null:wb);this.q.render(ren);}
  setSize(w,h){this.u.px.value.set(1/w,1/h);}
}
// Deux petits cubes d'environnement au milieu du bac, une face par image. Les matières lisent l'un pendant qu'on peint l'autre :
// les reflets voient donc les poissons bouger, et la lumière rebondit d'une couleur à l'autre.
export class Probe{
  constructor(tank,U){const mk=()=>new THREE.WebGLCubeRenderTarget(128,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});this.t=[mk(),mk()];this.k=0;this.f=0;this.U=U;this.cc=new THREE.CubeCamera(.04,14,this.t[0]);tank.add(this.cc);U.uProbe.value=this.t[0].texture;}
  place(x,y,z){this.cc.position.set(x,y,z);this.U.uPc.value.set(x,y,z);}
  step(ren,scene,hidden,n=1){const c=this.cc,U=this.U,eye=U.uCamT.value.clone(),up=U.uUpV.value.clone();if(c.coordinateSystem!==ren.coordinateSystem){c.coordinateSystem=ren.coordinateSystem;c.updateCoordinateSystem();}
    c.updateMatrixWorld(true);const vis=hidden.map(o=>o.visible);hidden.forEach(o=>{o.visible=false;});
    // dans la sonde, chaque rebond perd de l'énergie : sans cela la lumière se renvoie à elle-même et finit par tout blanchir
    let on=U.uRt.value>0;U.uRt.value=on?.5:0;U.uCamT.value.copy(c.position);
    for(let i=0;i<n;i++){const w=this.t[1-this.k];w.texture.generateMipmaps=this.f===5;const cam=c.children[this.f];ren.setRenderTarget(w,this.f);ren.clear();ren.render(scene,cam);if(++this.f>5){this.f=0;this.k=1-this.k;U.uProbe.value=this.t[this.k].texture;U.uRt.value=.5;on=true;}}
    U.uRt.value=on?1:0;
    ren.setRenderTarget(null);hidden.forEach((o,i)=>{o.visible=vis[i];});U.uCamT.value.copy(eye);U.uUpV.value.copy(up);}
}
