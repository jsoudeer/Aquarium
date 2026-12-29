// L'événement de chaque aquarium : une quinzaine d'objets à attraper, une note de plus à chaque prise, et des souvenirs qui finissent en œuf offert.
import * as THREE from 'three';
import {D,LEVEL,YB} from './tele.js';
import {MONDES,VOEU} from './mondes.js';
const V=THREE.Vector3,NB=15,DUREE=20;
export function makeEvenement(G){
  const{spr,icon,pop,snd,say,B,U,toPx,unit,rand,clamp}=G,S=()=>G.S(),o={e:null,t:rand(110,170),noir:0,souffle:0,vagues:0};
  const nomSv=(k,n)=>MONDES[k].sv[1]?(n>1?MONDES[k].sv[1]:MONDES[k].sv[0]):'';
  const image=(k,i)=>k==='hd2d'?['bestiole',i%3]:[MONDES[k].sv[0],i%4];
  o.pret=()=>!o.e&&o.t<=0&&G.calme();
  o.image=k=>icon(MONDES[k].sv[0],k==='noel'?0:0);
  o.lancer=(k=G.monde())=>{if(o.e)return;o.e={k,M:MONDES[k].ev,t:0,n:0,pris:0,next:.6,l:[]};G.arrive(o.e.M);say(o.e.M.dit,4);snd.note(0,.026);snd.note(2,.024,.16);snd.note(4,.022,.32);};
  // les souvenirs s'accumulent d'une fois sur l'autre ; à trente, l'aquarium offre un œuf
  o.gagner=(k,n)=>{const s=S(),a=((s.sv??={})[k]||0)+n;s.sv[k]=a%VOEU;const w=Math.floor(a/VOEU);if(w){(s.bon??={})[k]=(s.bon[k]||0)+w;setTimeout(()=>{snd.win();say(`${MONDES[k].oeuf[0]} offert ! Il t'attend dans la boutique`,5);G.hud();},1400);}return w;};
  o.fin=vite=>{const e=o.e;if(!e)return;o.e=null;o.noir=o.souffle=o.vagues=0;o.t=rand(260,400);for(const q of e.l)G.tank.remove(q.o);if(vite||!e.pris)return;const w=o.gagner(e.k,e.pris),s=S();G.save();if(!w)say(`${e.pris} ${nomSv(e.k,e.pris)} ! Encore ${VOEU-(s.sv[e.k]||0)} pour un œuf offert`,4.5);};
  function pose(e){const M=e.M,i=e.n++,q={o:spr(icon(...image(e.k,i)),.34,true),ph:rand(0,6),s:1,v:rand(.85,1.15)*(M.vite||1),t:0};q.o.material.depthTest=true;q.o.renderOrder=6;const p=q.o.position,x=rand(-.92,.92)*B.x,z=lerp(B.z0,B.z1,rand(.35,1));
    if(M.sens>0)p.set(x,YB+.25,z);else if(M.sens<0)p.set(x,LEVEL+.05,z);else{q.s=i%2?1:-1;p.set(-q.s*(B.x+.1),rand(B.y0+.1,B.y1),z);}q.y=p.y;G.tank.add(q.o);e.l.push(q);if(M.sens<0)snd.plop();}
  const lerp=(a,b,t)=>a+(b-a)*t;
  o.tap=(x,y)=>{const e=o.e;if(!e)return false;let b=null,d=Math.max(40,unit()*.3);for(const q of e.l){if(q.g)continue;const p=toPx(q.o.position),z=Math.hypot(p.x-x,p.y-y);if(z<d){d=z;b=q;}}if(!b)return false;
    b.g=.001;snd.note(e.pris%8,.026);e.pris++;G.gain(e.M.or);G.buzz(9);pop('etincelle',b.o.position,2,.14);G.fait('fete');for(const l of G.live.values())if(l.f.id>0&&l.pos.distanceTo(b.o.position)<1.1){G.soin(l,7,'fete');l.joy=.6;}return true;};
  o.tick=dt=>{const e=o.e;if(!e){if(o.t>0)o.t-=dt;return;}
    if(G.jeu()){o.fin(true);return;}const M=e.M,t=U.uT.value;e.t+=dt;const k=Math.min(1,e.t/1.2)*Math.min(1,Math.max(0,(DUREE+5-e.t)/1.5));o.noir=(M.nuit||0)*k;o.souffle=(M.vent||0)*k;o.vagues=(M.houle||0)*k;
    if((e.next-=dt)<0&&e.n<NB){e.next=rand(.55,1.25);pose(e);}
    for(const q of[...e.l]){const p=q.o.position;if(q.g){q.g+=dt;p.y+=dt*.9;q.o.scale.setScalar(.34*(1+q.g*1.6));q.o.material.opacity=Math.max(0,1-q.g*3.2);if(q.g>.32){G.tank.remove(q.o);q.o.material.dispose();e.l.splice(e.l.indexOf(q),1);}continue;}
      q.t+=dt;if(M.sens>0){p.y+=dt*.27*q.v;p.x+=Math.sin(t*1.7+q.ph)*dt*.16;}else if(M.sens<0){p.y-=dt*.3*q.v;p.x+=(Math.sin(t*1.5+q.ph)*.22+(M.vent?.34:0))*dt;}else{p.x+=q.s*dt*.42*q.v;p.y=q.y+Math.sin(t*2.1+q.ph)*(e.k==='espace'?-.02:.12)-(e.k==='espace'?q.t*.14:0);}
      q.o.material.rotation=M.sens<0?Math.sin(t*1.8+q.ph)*.5:Math.sin(t*2.4+q.ph)*.16;q.o.scale.setScalar(.34*Math.min(1,q.t*3)*(1+.06*Math.sin(t*5+q.ph)));p.x=M.sens===0?p.x:clamp(p.x,-B.x,B.x);
      if(p.y>LEVEL+.05||p.y<YB+.12||Math.abs(p.x)>B.x+.25){pop('bulle',p,2,.08);G.tank.remove(q.o);q.o.material.dispose();e.l.splice(e.l.indexOf(q),1);}}
    if(e.n>=NB&&!e.l.length||e.t>DUREE+6)o.fin();};
  return o;}
