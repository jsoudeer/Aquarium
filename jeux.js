// Les jeux qui se jouent avec tout le bac : Marée, Photo, Nuit, Course, Écho.
// Chaque jeu : start, step, et au besoin view (tient le bac), tap, hud, end, result.
import * as THREE from 'three';
import {limb,put,join,surf} from './decor.js';
import {D,LEVEL,YB,extX} from './tele.js';
const V=THREE.Vector3,TAU=Math.PI*2;
export const LIST=[
  {k:'maree',n:'Marée',d:'Penche le bac au doigt pour rouler la perle jusqu\'au coquillage.',i:['pearl',0],t:40,x:5,ctl:'tilt',go:'Glisse et maintiens pour pencher'},
  {k:'course',n:'Course',d:'Trois tours de bac contre deux rivaux. Monte et descends pour passer dans les anneaux.',i:['flag',0],t:999,x:2,ctl:'steer',go:'Glisse de haut en bas pour viser les anneaux'},
  {k:'nuit',n:'Nuit noire',d:'Lumière éteinte : promène la lanterne de Cosmo et retrouve les trésors.',i:['gem',0],t:40,x:3,ctl:'steer',go:'Guide la lanterne au doigt'},
  {k:'photo',n:'Reporter',d:'Un journal te commande des photos. Tourne par le cadre, vise, déclenche.',i:['cam',0],t:60,x:6,ctl:'turn',go:'Lis la commande et cadre'},
  {k:'echo',n:'Écho',d:'Les poissons chantent chacun leur note. Touche-les dans le même ordre.',i:['note',0],t:999,x:4,ctl:'turn',go:'Écoute bien'},
];
export function makeGames(G){
  const {tank,U,live,spr,icon,pop,snd,buzz,say,rand,pick,clamp,lerp,SP,wet,pose}=G,$=id=>document.getElementById(id);
  const add=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;tank.add(o);return o;};
  const gloss=(c,o={})=>wet(new THREE.MeshPhysicalMaterial({color:c,roughness:.25,clearcoat:1,side:THREE.DoubleSide,...o}));
  const lum=(c,k)=>{const m=wet(new THREE.MeshBasicMaterial({color:c}));m.color.multiplyScalar(k);return m;};
  const swimmers=()=>[...live.values()].filter(l=>SP[l.f.sp].m!=='crab');
  const team=(n,guests)=>{const l=swimmers().slice(0,n);for(const sp of guests){if(l.length>=n)break;if(!l.some(o=>o.f.sp===sp))l.push(G.guest(sp));}return l;};
  const camDir=()=>U.uCamT.value.clone().setY(0).normalize(),right=n=>new V(n.z,0,-n.x);
  const shared={};const once=(k,f)=>shared[k]??=f();
  const urchinG=()=>once('ug',()=>{const l=[new THREE.SphereGeometry(.07,16,12)],d=new V(),q=new THREE.Quaternion(),e=new THREE.Euler();for(let i=0;i<34;i++){const y=1-(i+.5)/17,a=i*2.4,r=Math.sqrt(1-y*y);d.set(Math.cos(a)*r,y,Math.sin(a)*r);q.setFromUnitVectors(new V(0,1,0),d);e.setFromQuaternion(q);l.push(put(new THREE.ConeGeometry(.013,.09,6),d.x*.1,d.y*.1,d.z*.1,e.x,e.y,e.z));}return join(l);}),urchinM=()=>once('um',()=>gloss(0x5b2b8c,{emissive:0x2a0f4a,emissiveIntensity:.6}));
  const clear=g=>{for(const o of g.meshes||[])tank.remove(o);};

  const maree={
    start(g){for(const l of live.values())l.off=true;g.loose=G.decor().loose;g.loose.forEach(o=>o.visible=false);g.meshes=[];g.p=new V(0,0,D.z(.55));g.vx=g.vz=0;g.tx=g.ty=0;g.q=new THREE.Quaternion();g.urch=[];
      g.ball=add(once('pg',()=>new THREE.SphereGeometry(.11,34,24)),once('pm',()=>wet(new THREE.MeshPhysicalMaterial({color:0xff9cc6,roughness:.14,clearcoat:1,iridescence:1,iridescenceIOR:1.5,emissive:0xff4f97,emissiveIntensity:.18}))));
      g.shell=new THREE.Group();tank.add(g.shell);
      const half=once('hg',()=>surf(40,12,(u,v,o)=>{const a=(u-.5)*2.5,rib=Math.cos(u*Math.PI*14),r=.26*v*(1+.05*rib*v);o.set(Math.sin(a)*r,.085*Math.sin(Math.min(1,v)*2.6)+.008*rib*v,Math.cos(a)*r-.05);}));
      const pink=once('hm',()=>gloss(0xff8fb0)),white=once('hw',()=>gloss(0xfff0f3));
      const lo=new THREE.Mesh(half,white);lo.scale.y=-.5;lo.position.y=.05;g.up=new THREE.Group();g.up.position.set(0,.05,-.05);const hi=new THREE.Mesh(half,pink);hi.position.z=.05;g.up.add(hi);g.up.rotation.x=-1.05;
      const halo=new THREE.Mesh(once('ha',()=>new THREE.TorusGeometry(.2,.012,8,40).rotateX(Math.PI/2)),once('hl',()=>lum(0xffe27a,1.5)));halo.position.set(0,.03,.1);g.halo=halo;const beam=new THREE.Mesh(once('bg',()=>new THREE.CylinderGeometry(.2,.2,1.1,32,1,true)),once('bm',()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;void main(){gl_FragColor=vec4(1.,.86,.4,.42*(1.-v)*(1.-v));}'})));beam.position.set(0,.56,.1);beam.renderOrder=2;g.shell.add(lo,g.up,halo,beam);g.meshes.push(g.ball,g.shell);this.move(g);},
    spot(g,far){const d=G.decor();let b=null,m=-1;for(let i=0;i<40;i++){const x=D.x(rand(-1.15,1.15)),z=D.z(rand(-.25,.72));const e=Math.min(...d.solids.map(s=>Math.hypot(s.x-x,s.z-z)-s.r),...g.urch.map(u=>Math.hypot(u.position.x-x,u.position.z-z)-.1)),f=Math.hypot(x-g.p.x,z-g.p.z);const k=Math.min(e,.32)*3+Math.min(f,far);if(e>.18&&k>m){m=k;b=[x,z];}}return b||[0,D.z(.5)];},
    move(g){const[x,z]=this.spot(g,1);g.goal2=[x,z];g.shell.position.set(x,G.decor().floor(x,z)+.02,z-.1);g.pop=0;if(g.score>=2&&g.urch.length<Math.min(3,g.score-1)){const o=add(urchinG(),urchinM());const[a,b]=this.spot(g,.6);o.position.set(a,G.decor().floor(a,b)+.08,b);g.urch.push(o);g.meshes.push(o);}},
    view(g,dt){const k=1-Math.exp(-dt*6);const y=Math.round(pose.yaw/TAU)*TAU;pose.yaw+=(y-pose.yaw)*k;pose.pitch+=(.5+g.ty*.24-pose.pitch)*k;pose.roll+=(-g.tx*.27-pose.roll)*k;},
    step(g,dt){const d=G.decor(),p=g.p,e=.05,fl=d.floor;
      for(let n=0;n<3;n++){const h=dt/3,gx=(fl(p.x+e,p.z)-fl(p.x-e,p.z))/(2*e),gz=(fl(p.x,p.z+e)-fl(p.x,p.z-e))/(2*e);g.vx+=(g.tx*3.5-gx*2)*h;g.vz+=(g.ty*3.5-gz*2)*h;const f=Math.exp(-h*1.25);g.vx*=f;g.vz*=f;p.x+=g.vx*h;p.z+=g.vz*h;
        const X=extX(clamp(p.z,D.z(-.95),D.z(.88)),-.7)-.12;if(Math.abs(p.x)>X){p.x=Math.sign(p.x)*X;if(Math.abs(g.vx)>.3)snd.tick();g.vx*=-.45;}if(p.z>D.z(.92)){p.z=D.z(.92);if(g.vz>.3)snd.tick();g.vz*=-.45;}if(p.z<D.z(-.88)){p.z=D.z(-.88);g.vz*=-.45;}
        for(const s of[...d.solids,...g.urch.map(u=>({x:u.position.x,z:u.position.z,r:.07,bad:u}))]){const dx=p.x-s.x,dz=p.z-s.z,q=Math.hypot(dx,dz)||.01,m=s.r+.11;if(q<m){const nx=dx/q,nz=dz/q;p.x=s.x+nx*m;p.z=s.z+nz*m;const v=g.vx*nx+g.vz*nz;if(v<0){if(v<-.3)snd.tick();g.vx-=1.5*v*nx;g.vz-=1.5*v*nz;}if(s.bad&&!(g.hurt>0)){g.hurt=1;g.t-=3;g.vx+=nx*1.1;g.vz+=nz*1.1;snd.bad();buzz(40);say('Aïe ! 3 secondes de moins',1.5);}}}}
      g.hurt=(g.hurt||0)-dt;g.ball.position.set(p.x,fl(p.x,p.z)+.1,p.z);const sp=Math.hypot(g.vx,g.vz);if(sp>.01)g.ball.quaternion.premultiply(g.q.setFromAxisAngle(new V(g.vz/sp,0,-g.vx/sp),sp*dt/.11));
      g.pop=Math.min(1,g.pop+dt*3);g.shell.scale.setScalar(g.pop*1.25);g.halo.scale.setScalar(1+.12*Math.sin(U.uT.value*5));
      if(g.pop>=1&&Math.hypot(p.x-g.goal2[0],p.z-g.goal2[1])<.19){g.score++;g.t+=5;pop('heart',g.shell.position.clone().setY(g.shell.position.y+.2),4);snd.coin();buzz(15);say('Dans le coquillage ! +5 secondes',1.4);this.move(g);}},
    end(g){clear(g);g.loose.forEach(o=>o.visible=true);},
  };

  const nuit={
    start(g){g.night=true;g.hero=[...live.values()].find(l=>l.f.sp===5&&l.f.adult)||G.guest(5);g.items=[];this.fill(g);},
    fill(g){while(g.items.length<4){const p=new V();for(let i=0;i<20;i++){p.set(D.x(rand(-1.1,1.1)),D.y(rand(-.5,1.05)),D.z(rand(-.35,.65)));if(G.free(p,.12)&&g.items.every(o=>o.p.distanceTo(p)>.55)&&G.seen(p,U.uCamT.value,G.hard()))break;}const o=spr(icon(...pick([['star',0],['gem',0],['gem',1],['gem',2],['key',0]])),.24,false);o.position.copy(p);o.material.opacity=0;g.items.push({o,p,t:0,h:rand(0,6)});}},
    step(g,dt){G.steer(g,.4);const h=g.hero,l=U.uLant.value;
      for(const o of[...g.items]){o.t+=dt;const d=Math.hypot(o.p.x-l.x,o.p.y-l.y,(o.p.z-l.z)*.6),near=Math.exp(-d*d*4.2),tw=Math.max(0,Math.sin(o.t*1.4+o.h)-.94)*9;o.o.material.color.setScalar(1);o.o.material.opacity=clamp(near*1.3+tw*.5,0,1);o.o.position.y=o.p.y+Math.sin(o.t*2+o.h)*.02;
        const dx=(o.p.x-h.pos.x)*g.R.x+(o.p.z-h.pos.z)*g.R.z,dy=o.p.y-h.pos.y;if(Math.hypot(dx-h.look*.14,dy-.12)<.3&&o.t>.4){g.score++;g.t=Math.min(50,g.t+1);h.open=.35;pop('star',o.p,3,.13);snd.coin();buzz(10);tank.remove(o.o);g.items.splice(g.items.indexOf(o),1);this.fill(g);}}},
    end(){},
  };

  const LAPS=3,GATES=9;
  const course={
    start(g){g.meshes=[];const c=team(3,[13,8,9]);g.cars=c.map((l,i)=>({l,p:-.12*i,y:.4,v:0,boost:0,hit:0,lane:[1,.86,1.1][i],w:rand(0,6),sk:rand(.93,1.03)}));g.hero=c[0];
      for(const o of live.values())if(!c.includes(o))o.off=true;
      g.gates=[];for(let i=0;i<GATES;i++){const a=(i+.75)/GATES*TAU,t=G.trail(a),y=clamp(t.y+rand(0,.75)*D.ky,t.y,LEVEL-.34),o=add(once('rg',()=>new THREE.TorusGeometry(.215,.024,10,36)),lum(0xffc62e,1));o.castShadow=false;o.position.set(t.x,y,t.z);const u=G.trail(a+.02);o.rotation.y=Math.atan2(u.x-t.x,u.z-t.z);g.meshes.push(o);g.gates.push({a,y,o,k:0});}
      g.bad=[];for(const i of[1,4,6]){const a=(i+1.25)/GATES*TAU,t=G.trail(a),y=clamp(t.y+rand(.1,.6)*D.ky,t.y,LEVEL-.37),o=add(urchinG(),urchinM());o.position.set(t.x,y,t.z);g.meshes.push(o);g.bad.push({a,y,o});}
      g.go=2.4;g.lap=0;g.place=1;for(const c of g.cars)c.l.ctrl=()=>{};},
    view(g,dt){const k=1-Math.exp(-dt*4),y=g.cars[0].p-Math.PI/2+.34;if(g.yb===undefined)g.yb=Math.round((pose.yaw-y)/TAU)*TAU;pose.yaw+=(y+g.yb-pose.yaw)*k;pose.pitch+=(.13-pose.pitch)*k;},
    step(g,dt){
      if(g.go>0){const a=Math.ceil(g.go/.8);g.go-=dt;const b=Math.ceil(g.go/.8);if(a!==b){if(b>0){say(String(b),.8);snd.tick();}else{say('Partez !',1);snd.win();}}}
      G.steer(g,.5);const H=g.cars[0];
      g.cars.forEach((c,i)=>{const old=c.p;let v=g.go>0?0:.62/Math.sqrt(D.rx)*(i?c.sk+.05*Math.sin(U.uT.value*.7+c.w)+clamp((H.p-c.p)*.16,-.16,.2):1);c.boost=Math.max(0,c.boost-dt);c.hit=Math.max(0,c.hit-dt);if(c.boost)v*=1.55;if(c.hit)v*=.35;c.v=lerp(c.v,v,1-Math.exp(-dt*5));c.p+=c.v*dt;
        const t=G.trail(c.p,c.lane);let yt;if(i){const n=g.gates.reduce((b,q)=>{const d=((q.a-c.p)%TAU+TAU)%TAU;return d<b.d?{d,q}:b;},{d:9}).q;yt=n.y+.12*Math.sin(U.uT.value*1.3+c.w);}else yt=g.goal?g.goal.y:c.y;
        c.y=lerp(c.y,clamp(yt,t.y,LEVEL-.32),1-Math.exp(-dt*(i?2.2:7)));const l=c.l,q=G.trail(c.p+.03,c.lane);l.vel.set(q.x-t.x,0,q.z-t.z).setLength(c.v*1.1+.01);l.vel.y=(c.y-l.pos.y)*2;l.pos.set(t.x,c.y,t.z);
        const cross=a=>Math.floor((c.p-a)/TAU)>Math.floor((old-a)/TAU);
        for(const q of g.gates)if(cross(q.a)&&Math.abs(q.y-c.y)<.21&&(!i||Math.random()<.42)){c.boost=1.1;if(!i){g.rings=(g.rings||0)+1;q.k=1;snd.coin();buzz(8);l.open=.3;}}
        for(const q of g.bad)if(cross(q.a)&&Math.abs(q.y-c.y)<.18&&!i){c.hit=.8;c.boost=0;l.mat.uniforms.flash.value=1;snd.bad();buzz(40);}});
      {let nx=null,nd=9;for(const q of g.gates){q.d=((q.a-H.p)%TAU+TAU)%TAU;if(q.d<nd){nd=q.d;nx=q;}}for(const q of g.gates){q.k=Math.max(0,q.k-dt*2);q.o.scale.setScalar((q===nx?1.08+.05*Math.sin(U.uT.value*9):.92)+q.k*.5);q.o.visible=q.d<2.5||q.k>0||q.d>TAU-.4;if(q===nx||q.k>0)q.o.material.color.set(0xffc62e).multiplyScalar(1.7);else q.o.material.color.set(0xb07a2a).multiplyScalar(.75);}}for(const q of g.bad)q.o.rotation.y+=dt;
      g.place=1+g.cars.slice(1).filter(c=>c.p>H.p).length;const lap=clamp(Math.floor(H.p/TAU)+1,1,LAPS);if(lap!==g.lap){if(g.lap)say(lap===LAPS?'Dernier tour !':'Tour '+lap,1.4);g.lap=lap;}
      if(H.p>=LAPS*TAU){g.score=[12,7,4][g.place-1]+Math.floor((g.rings||0)/3);g.won=g.place===1;g.t=0;}},
    hud(g){return['Tour '+(g.lap||1)+'/'+LAPS,g.place===1?'1er':g.place+'e'];},
    result(g){return(g.won?'Victoire !':g.place+'e place.')+' '+(g.rings||0)+' anneaux';},
    end(g){clear(g);for(const c of g.cars)c.l.ctrl=null;for(const o of live.values())o.off=false;},
  };

  const NOTES=[392,523,659,784,988];
  const echo={
    start(g){g.team=team(4,[4,12,9,10]);const slot=[[-.68,.86],[.68,.78],[-.6,.0],[.62,-.02]];g.team.forEach((l,i)=>{l.ctrl=(l,dt)=>{const n=camDir(),R=right(n),[a,y]=slot[i];const w=Math.abs(R.x)>.6?1:.72;tmp.copy(R).multiplyScalar(a*w*D.kx).addScaledVector(n,.3).setY(D.y(y));l.vel.subVectors(tmp,l.pos).multiplyScalar(3);l.pos.addScaledVector(l.vel,dt);if(l.vel.length()<.12)l.look=a<0?1:-1;l.vel.multiplyScalar(.2);};});
      for(const o of live.values())if(!g.team.includes(o)&&SP[o.f.sp].m!=='crab')o.off=true;g.seq=[];g.wait=1.6;g.st='show';g.i=0;this.next(g);},
    next(g){let n;do n=Math.floor(rand(0,g.team.length));while(g.seq.length>1&&n===g.seq.at(-1)&&n===g.seq.at(-2));g.seq.push(n);g.i=0;g.st='show';g.wait=g.seq.length>1?.9:1.6;},
    sing(g,n,d=.32){const l=g.team[n];l.mat.uniforms.flash.value=1.1;l.joy=.45;l.open=.4;G.tone(NOTES[n],NOTES[n],d,'triangle',.16);G.tone(NOTES[n]*2,NOTES[n]*2,d*.7,'sine',.05);pop('note',l.pos,1,.16);},
    step(g,dt){if(g.st==='show'){if((g.wait-=dt)<0){if(g.i<g.seq.length){this.sing(g,g.seq[g.i++]);g.wait=Math.max(.3,.62-g.seq.length*.025);}else{g.st='play';g.i=0;say('À toi !',1.2);}}}else if(g.st==='pause'&&(g.wait-=dt)<0)this.next(g);},
    tap(g,x,y,u){if(g.st!=='play')return;const l=G.nearest(g.team,x,y,Math.max(40,u*.42),l=>l.pos);if(!l)return;const n=g.team.indexOf(l);buzz(8);if(n===g.seq[g.i]){this.sing(g,n,.25);if(++g.i===g.seq.length){g.score=g.seq.length;g.st='pause';g.wait=.55;say(pick(['Bravo !','Parfait !','Bien joué !']),1);}}else{this.sing(g,g.seq[g.i],.5);snd.bad();buzz(60);g.t=0;}},
    hud(g){return['Manche '+g.seq.length,g.st==='play'?'À toi':'Écoute'];},
    result(g){return g.score?`Mémoire de ${g.score} note${g.score>1?'s':''}`:'Raté dès la première !';},
    end(g){for(const l of g.team)l.ctrl=null;for(const o of live.values())o.off=false;},
  };
  const tmp=new V();

  const name=l=>SP[l.f.sp].n;
  const photo={
    start(g){g.free||this.ask(g);this.place();document.body.classList.add('photo');},
    place(){const w=G.VW(),h=G.VH(),wide=G.lay.wide,s=Math.round(wide?Math.min(h-40,460):Math.min(w-56,h-330,460)),c=wide?{x:w/2,y:h/2}:G.toPx(new V(0,D.eye,0)),f=$('frame');this.r={left:c.x-s/2,top:c.y-s/2,right:c.x+s/2,bottom:c.y+s/2,width:s,height:s};f.style.width=f.style.height=s+'px';f.style.left=this.r.left+'px';f.style.top=this.r.top+'px';},
    rect(){return this.r;},
    ask(g){const l=swimmers();let t;const kinds=l.length>1?['duo','duo','duo','dos','haut','look']:['dos','haut','look'];do t=pick(kinds);while(t===g.last);g.last=t;const a=pick(l),b=pick(l.filter(o=>o!==a))||a,s=pick([-1,1]);
      g.want={duo:{x:`${name(a)} et ${name(b)}, côte à côte`,l:[a,b],ok:()=>{const p=G.toPx(a.pos),q=G.toPx(b.pos);return Math.hypot(p.x-q.x,p.y-q.y)<G.unit()*.78||'Ils sont trop loin l\'un de l\'autre';}},dos:{x:`${name(a)} vu de derrière le bac`,l:[a],ok:()=>U.uCamT.value.z<-1||'Passe derrière la télé !'},haut:{x:`${name(a)} vu d'en haut`,l:[a],ok:()=>pose.pitch>.42||'Penche le bac vers toi'},look:{x:`${name(a)} qui regarde à ${s<0?'gauche':'droite'}`,l:[a],ok:()=>a.look===s||'Il regarde de l\'autre côté'}}[t];
      $('ask').textContent=g.want.x;},
    step(g){for(const l of g.want?g.want.l:[])if(!live.has(l.f.id)){this.ask(g);break;}},
    shoot(g){if(g.lock>U.uT.value)return;g.lock=U.uT.value+.5;const f=$('flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');snd.shutter();buzz(20);const r=this.rect();
      const inside=l=>{const p=G.toPx(l.pos);return p.x>r.left+10&&p.x<r.right-10&&p.y>r.top+10&&p.y<r.bottom-10;};
      if(g.free){const n=swimmers().filter(inside).map(name);G.keep(r,n.length?n.slice(0,3).join(', '):'Le bac');say('Photo rangée dans l\'album',2);return;}
      const w=g.want,out=w.l.find(l=>!inside(l)),hid=w.l.find(l=>!G.seen(l.pos,U.uCamT.value,G.hard()));const why=out?name(out)+' est hors cadre':hid?name(hid)+' est caché':w.ok();
      if(why!==true){g.t-=3;snd.bad();say(why+'. 3 secondes de moins',2);return;}
      g.score++;G.keep(r,w.x);snd.love();say('Belle photo !',1.3);this.ask(g);},
    hud(g){return g.free?['Libre','']:null;},
    end(){document.body.classList.remove('photo');},
  };
  return{maree,nuit,course,echo,photo};
}
