// Tous les sons du jeu, fabriqués à la volée et volontairement doux : attaques arrondies, aigus rabotés, volumes bas, un léger écho d'eau.
// Chaque aquarium a son instrument, sa gamme, sa musique et son fond sonore ; les bruitages (pièce, câlin, réussite) jouent dans la même gamme.
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),pick=l=>l[Math.floor(Math.random()*l.length)],borne=(x,a,b)=>Math.max(a,Math.min(b,x)),st=n=>2**(n/12);
// i instrument, b note de base, g gamme, acc quatre accords (demi-tons), q durée d'une croche, n croches par mesure, r densité, nap volume de la nappe
// eau, vent, pluie, bourdon : fond continu ; ev : petits bruits rares, avec leur intervalle en secondes
export const PARTITION={
  nature:{i:'kalimba',b:196,g:[0,2,4,7,9],acc:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],q:.42,n:8,r:.42,nap:.5,eau:.9,vent:.25,ev:[['oiseau',9,22],['goutte',4,9],['grenouille',18,40]]},
  jouet:{i:'boite',b:261.6,g:[0,2,4,5,7,9,11],acc:[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],q:.27,n:6,r:.62,nap:.25,eau:.85,ev:[['ressort',12,26],['bois',6,14],['goutte',5,10]]},
  neon:{i:'neon',b:220,g:[0,3,5,7,10],acc:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],q:.25,n:8,r:.66,nap:.8,eau:.3,pluie:.8,bourdon:[55,82.5],ev:[['enseigne',10,24],['goutte',3,7]]},
  noel:{i:'celesta',b:293.7,g:[0,2,4,5,7,9,11],acc:[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],q:.34,n:6,r:.5,nap:.45,eau:.35,vent:.8,ev:[['grelots',10,24],['goutte',7,14]]},
  abysses:{i:'bol',b:146.8,g:[0,2,3,7,8],acc:[[0,3,7],[-4,0,3],[5,8,12],[-5,-1,2]],q:.95,n:4,r:.42,nap:.9,eau:.6,bourdon:[73.4,110],ev:[['baleine',14,32],['sonar',18,36],['goutte',5,12]]},
  sakura:{i:'koto',b:293.7,g:[0,2,3,7,8],acc:[[0,7,12],[-4,3,8],[2,7,14],[0,7,12]],q:.46,n:8,r:.36,nap:.35,eau:1,vent:.4,ev:[['furin',8,20],['bambou',16,34],['goutte',5,10]]},
  espace:{i:'verre',b:261.6,g:[0,2,4,6,7,9,11],acc:[[0,4,7],[2,6,9],[-3,0,4],[-5,-1,2]],q:.5,n:8,r:.38,nap:1,eau:.15,bourdon:[65.4,98],ev:[['radio',14,32],['pulsar',9,20]]},
  atlantide:{i:'harpe',b:220,g:[0,2,4,5,7,9,10],acc:[[0,4,7],[-2,2,5],[5,9,12],[0,4,7]],q:.31,n:8,r:.6,nap:.55,eau:.4,vague:1,ev:[['glissando',16,34],['goutte',5,11]]},
  hd2d:{i:'puce',b:293.7,g:[0,2,3,5,7,8,10],acc:[[0,3,7],[-4,0,3],[-2,2,5],[-5,-2,2]],q:.31,n:8,r:.52,nap:.5,eau:.35,feu:1,ev:[['grillon',7,16],['goutte',7,14]]},
  briques:{i:'marimba',b:220,g:[0,2,4,7,9],acc:[[0,4,7],[5,9,12],[-3,0,4],[2,7,11]],q:.25,n:8,r:.6,nap:.3,eau:.8,ev:[['clic',5,13],['goutte',6,12]]}};
// timbres : partiels [rapport, force, extinction en s], attaque en ms, durée
const TIMBRE={
  kalimba:[[[1,1,.5],[2,.12,.28],[3.02,.14,.1],[5.42,.06,.04]],4,1.5],
  boite:[[[1,1,.75],[2.01,.22,.4],[3,.13,.26],[4.08,.06,.14]],4,1.9],
  celesta:[[[1,1,.7],[2,.26,.38],[4,.06,.16]],6,1.8],
  marimba:[[[1,1,.26],[3.93,.12,.05],[9.4,.02,.015]],4,.8],
  bol:[[[1,1,2],[1.004,.5,1.8],[2.71,.26,1.2],[5.2,.06,.5]],45,4.6],
  verre:[[[1,1,1],[1.003,.4,.9],[2.32,.1,.5],[4.25,.03,.2]],28,2.6],
  puce:[[[1,1,.2],[3,.12,.12],[5,.04,.07],[2,.08,.14]],7,.7],
  neon:[[[1,1,.34],[1.004,.6,.32],[2,.24,.2],[3,.1,.11],[4,.04,.06]],9,1.1]};
export function makeSons({monde,muet}){
  let A=null,out=null,echo=null,musB=null,ambB=null,rose=null,voix=0;const o={},vu={},ici=()=>PARTITION[monde()]||PARTITION.nature;
  const gain=(v,to)=>{const g=A.createGain();g.gain.value=v;if(to)g.connect(to);return g;},filtre=(t,f,q,to)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b;};
  // sortie commune : les aigus sont arrondis, un limiteur retient les accumulations, l'écho donne la profondeur
  o.brancher=(ctx,dest)=>{A=ctx;const lim=A.createDynamicsCompressor();lim.threshold.value=-20;lim.knee.value=18;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.22;lim.connect(dest);out=filtre('lowpass',5200,.3,lim);
    const n=Math.floor(A.sampleRate*1.5),ir=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<n;i++){const t=i/n,k=.5*(1-t)**2+.03;y+=(Math.random()*2-1-y)*k;d[i]=y*(1-t)**2.6*Math.min(1,i/220);}}
    const cv=A.createConvolver();cv.buffer=ir;cv.connect(gain(.5,out));echo=gain(1,cv);musB=gain(.62,out);musB.connect(gain(.3,echo));ambB=gain(0,out);
    // trois secondes de bruit rose, réutilisées partout
    const m=Math.floor(A.sampleRate*3),b=A.createBuffer(1,m,A.sampleRate),d=b.getChannelData(0);let p=[0,0,0,0,0,0,0];for(let i=0;i<m;i++){const w=Math.random()*2-1;p[0]=.99886*p[0]+w*.0555179;p[1]=.99332*p[1]+w*.0750759;p[2]=.969*p[2]+w*.153852;p[3]=.8665*p[3]+w*.3104856;p[4]=.55*p[4]+w*.5329522;p[5]=-.7616*p[5]-w*.016898;d[i]=(p[0]+p[1]+p[2]+p[3]+p[4]+p[5]+p[6]+w*.5362)*.11;p[6]=w*.115926;}
    const f=Math.floor(A.sampleRate*.05);for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*k+d[m-f+i]*(1-k);}rose=b;o.ambiance();};
  o.pret=()=>!!A;
  const libre=(k,d)=>{const t=A.currentTime;if(t<(vu[k]||0))return false;vu[k]=t+d;return true;},go=()=>A&&!muet();
  /* ---- instruments, calculés une fois tous les quatre demi-tons puis accordés à la lecture ---- */
  const lames=new Map();
  function lame(i,k){const id=i+k;if(lames.has(id))return lames.get(id);const f=110*st(k*4),sr=A.sampleRate;let b;
    if(i==='harpe'||i==='koto'){const T=i==='harpe'?2:1.5,n=Math.floor(sr*T),d=new Float32Array(n),N=Math.round(sr/f),am=i==='harpe'?.9965:.994,dur=i==='harpe'?.22:.4;let y=0;for(let j=0;j<N;j++){y+=(Math.random()*2-1-y)*dur;d[j]=y;}for(let q=0;q<(i==='harpe'?3:1);q++)for(let j=1;j<N;j++)d[j]=(d[j]+d[j-1])*.5;let m=0;for(let j=0;j<N;j++)m+=d[j]/N;for(let j=0;j<N;j++)d[j]-=m;for(let j=N;j<n;j++)d[j]=(d[j-N]+d[j-N+1])*.5*am;b=d;}
    else{const[P,at,T]=TIMBRE[i],n=Math.floor(sr*T),d=new Float32Array(n);for(const[r,v,tau]of P){const w=TAU*f*r/sr,ph=Math.random()*.5;if(f*r>9000)continue;for(let j=0;j<n;j++)d[j]+=v*Math.exp(-j/sr/tau)*Math.sin(w*j+ph);}const na=Math.floor(sr*at/1000);for(let j=0;j<na;j++)d[j]*=.5-.5*Math.cos(j/na*Math.PI);b=d;}
    let mx=0;for(const x of b)mx=Math.max(mx,Math.abs(x));const n=b.length,q=Math.floor(sr*.06);for(let j=0;j<n;j++)b[j]=b[j]/mx*(j>n-q?(n-j)/q:1)*(j<40?j/40:1);const B=A.createBuffer(1,n,sr);B.copyToChannel(b,0);const r={B,f};lames.set(id,r);return r;}
  function note(f,v=.05,at=0,i=ici().i,bus=out,pan=0,ec=.35){if(voix>30&&!o.hors)return;const k=Math.round(12*Math.log2(f/110)/4),l=lame(i,k),s=A.createBufferSource(),g=gain(v),t=A.currentTime+at;s.buffer=l.B;s.playbackRate.value=f/l.f;let z=g;if(A.createStereoPanner&&pan){z=A.createStereoPanner();z.pan.value=pan;g.connect(z);}s.connect(g);z.connect(bus);if(ec&&bus===out)z.connect(gain(ec,echo));voix++;s.onended=()=>voix--;s.start(t);}
  // degré de la gamme du monde, compté depuis sa note de base
  const deg=(n,T=ici())=>{const L=T.g.length,k=Math.floor(n/L);return T.b*st(T.g[n-k*L]+12*k);};
  // les bruitages montent d'une octave ou deux quand il faut : un haut-parleur de téléphone ne rend rien sous 300 Hz
  const aig=(n,T=ici())=>deg(n,T)*2**Math.max(0,Math.ceil(Math.log2(290/T.b)));
  /* ---- briques sonores ---- */
  // une goutte : la bulle d'air prisonnière chante un peu plus haut en remontant
  function goutte(f=R(420,900),v=.05,at=0,d=R(.05,.09),m=R(1.25,1.6),ec=.5){const t=A.currentTime+at,s=A.createOscillator(),g=A.createGain();s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f*m,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d*1.9);s.connect(g);g.connect(out);g.connect(gain(ec,echo));s.start(t);s.stop(t+d*2);}
  // un souffle de bruit rose filtré, qui monte et redescend
  function souffle(d,f0,f1,v,at=0,q=.7,att=.35,bus=out){const t=A.currentTime+at,s=A.createBufferSource(),b=filtre('bandpass',f0,q),g=A.createGain();s.buffer=rose;s.loop=true;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d*.55);b.frequency.exponentialRampToValueAtTime(f0,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*att);g.gain.setTargetAtTime(0,t+d*att,d*(1-att)*.34);s.connect(b).connect(g).connect(bus);s.start(t,R(0,2));s.stop(t+d*1.3);}
  // petit choc mat : bois, plastique, verre
  function choc(P,v,at=0,ec=.18){const t=A.currentTime+at;for(const[f,k,tau]of P){const s=A.createOscillator(),g=A.createGain();s.frequency.value=f*R(.985,1.015);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*k,t+.003);g.gain.setTargetAtTime(0,t+.003,tau);s.connect(g);g.connect(out);if(ec)g.connect(gain(ec,echo));s.start(t);s.stop(t+tau*8+.02);}}
  const BOIS=[[310,1,.018],[720,.35,.009]],VERRE=[[760,1,.028],[1640,.32,.016],[2580,.12,.008],[3900,.05,.005],[190,.5,.03]],PLASTIQUE=[[520,1,.012],[1180,.4,.007]];
  /* ---- compatibilité : les anciens « tone » et « hiss », adoucis à la source ---- */
  o.tone=(f0,f1,d,type='sine',v=.12,at=0)=>{if(!go())return;const dur=type==='square'||type==='sawtooth',t=A.currentTime+at,s=A.createOscillator(),g=A.createGain(),q=filtre('lowpass',Math.min(3200,Math.max(f0,f1)*(dur?1.6:3)+300),.3),D=Math.max(d,.09);s.type=dur?'triangle':type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+D);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(Math.min(.055,v*(dur?.42:.55)),t+Math.min(.03,D*.25));g.gain.setTargetAtTime(0,t+D*.35,D*.22);s.connect(q).connect(g);g.connect(out);g.connect(gain(.25,echo));s.start(t);s.stop(t+D*1.7);};
  o.hiss=(d,f=1200,v=.1)=>{if(go())souffle(Math.max(.18,d*1.2),Math.min(f*.45,900),Math.min(f*.7,1500),Math.min(.07,v*.42),0,.6);};
  /* ---- le fil : des prises qui s'enchaînent font une mélodie ---- */
  // la phrase monte en se balançant (0 2 1 3 2 4…), redescend de même, et ne joue jamais deux fois la même note de suite. Trois secondes de silence : elle repart du début
  const fils={};let tempo=0;
  // prochain temps de la musique, ou du battement que la première prise a lancé
  const surTemps=(t,q)=>{const t0=mus&&at?at:tempo;return t0+Math.ceil((t-t0)/q-1e-6)*q;};
  function fil(k,v=.027,base=0,duo=false){const T=ici(),t=A.currentTime,f=fils[k]??={n:0,t:-9};if(t-f.t>3)f.n=0;if(!Object.values(fils).some(x=>t-x.t<3))tempo=t;f.t=t;const n=f.n++,m=n%21,p=m<12?m:22-m,d=base+(p>>2)*2+[0,2,1,3][p&3],q=T.q>.6?T.q/4:T.q/2;
    note(aig(d),v);if(duo)note(aig(d+2),v*.8,.11);
    // une réponse discrète sur le temps suivant : des touchers rapides tombent en rythme
    const u=surTemps(t+.1,q)-t;if(!duo&&u<q+.1)note(aig(d+(n&1?-1:2)),v*.4,u,T.i,out,n&1?.35:-.35,.6);
    if(n%4===3)note(deg(T.acc[0]?(n>>2)%3*2:0)/(T.b>250?2:1),v*1.5,surTemps(t+.02,q)-t,T.i==='bol'?'bol':'marimba',out,0,.4);
    // huit d'affilée : la phrase s'ouvre en accord
    if(n%8===7)[0,2,4,7].forEach((x,i)=>note(aig(d%5+x),v*(.62-.07*i),surTemps(t+.12,q)-t+i*q*.5,T.i,out,(i-1.5)*.25,.8));return n;}
  /* ---- bruitages ---- */
  const s=o.snd={
    blip:()=>{if(go())goutte(R(520,700),.05,0,.05,1.35,.3);},
    plop:()=>{if(go()&&libre('plop',.05)){goutte(R(230,340),.07,0,.1,1.7);goutte(R(620,900),.018,R(.05,.1));}},
    knock:()=>{if(go()&&libre('toc',.04))choc(VERRE,.085,0,.3);},
    // pièces, câlins, bouchées : chaque prise joue la note suivante d'une petite phrase (voir fil)
    coin:()=>{if(go()){fil('or',.028);choc([[2300,1,.007],[3400,.4,.005]],.012,0,.5);}},
    love:()=>{if(go())fil('coeur',.027,2,true);},
    eat:()=>{if(go()&&libre('miam',.07)){for(let i=0;i<4;i++)souffle(.05,R(600,950),R(1000,1500),.13,i*.05+R(0,.012),1.1,.3);fil('miam',.015,0);}},
    tick:()=>{if(go())choc(BOIS,.06,0,.1);},
    shutter:()=>{if(go()){choc(PLASTIQUE,.06);souffle(.14,600,1100,.03,.03);choc(BOIS,.045,.13);}},
    bad:()=>{if(go()){note(aig(1)*.75,.034,0,'marimba');note(aig(0)*.75,.034,.15,'marimba');}},
    triste:()=>{if(go()){for(const[n,a]of[[4,0],[2,.36],[1,.74]])note(aig(n),.024,a,'verre');}},
    win:()=>{if(go())[0,2,4,5,7].forEach((n,i)=>note(aig(n),.026-.002*i,i*.12,undefined,out,(i-2)*.18,.45));},
    // changer de chaîne : le bouton clique comme du bois, une vague passe, et le nouvel aquarium se présente en trois notes
    chan:vers=>{if(!go())return;const T=PARTITION[vers]||ici();choc(BOIS,.075);choc(BOIS,.04,.06);souffle(1.15,240,620,.05,.02,.5,.4);[0,2,4].forEach((n,i)=>note(aig(n,T),.022,.42+i*.18,T.i,out,(i-1)*.25,.6));},
    slosh:(v=.15)=>{if(go())souffle(1.1,190,460,Math.min(.075,v*.32),0,.5,.45);},
    // débordement : un filet d'eau et quelques gouttes, plus de fracas
    deborde:k=>{if(!go())return;souffle(1.2+.4*k,220,520,.034+.022*k,0,.5,.4);const n=Math.round(7+9*k);for(let i=0;i<n;i++)goutte(R(380,1000),R(.012,.03),.12+i*R(.06,.11),R(.04,.08),R(1.2,1.55),.6);},
    bulles:(n=5)=>{if(go())for(let i=0;i<n;i++)goutte(R(300,760),R(.014,.03),i*R(.05,.12));},
    grains:()=>{if(go())for(let i=0;i<9;i++)choc([[R(900,1500),1,.006]],.014,.05+i*R(.03,.06),.1);},
    froisse:()=>{if(go())for(let i=0;i<7;i++)souffle(.05,R(900,1500),R(1300,2100),.022,i*R(.02,.05),1.4,.3);},
    note:(n,v=.026,at=0)=>{if(go())note(aig(n),v,at);},fil:(k,v,b,duo)=>go()?fil(k,v,b,duo):0,frequence:(f,v=.05,at=0,i)=>{if(go())note(f,v,at,i);}};
  /* ---- frottement continu : il suit la vitesse du doigt ---- */
  let fr=null;o.frotte=v=>{if(!go())return;if(!fr){const s=A.createBufferSource(),b=filtre('bandpass',820,.8),g=gain(0,out);s.buffer=rose;s.loop=true;s.connect(b).connect(g);s.start(0,R(0,2));fr={s,b,g};}const t=A.currentTime,k=borne(v,0,1);fr.g.gain.cancelScheduledValues(t);fr.g.gain.setTargetAtTime(.018+.05*k,t,.03);fr.g.gain.setTargetAtTime(0,t+.11,.07);fr.b.frequency.setTargetAtTime(620+700*k,t,.05);clearTimeout(fr.id);fr.id=setTimeout(()=>{fr.s.stop();fr=null;},1200);};
  /* ---- fond sonore ---- */
  let am=null,amId='',evT=[],actif=false;
  const EV={goutte:()=>goutte(R(360,760),R(.008,.016),0,R(.06,.1),1.4,.9),
    oiseau:()=>{const f=R(1500,2100),n=2+Math.floor(R(0,3));for(let i=0;i<n;i++)goutte(f*R(.96,1.05),.0065,i*R(.13,.2),.07,pick([1.18,.86]),1);},
    grenouille:()=>{for(let i=0;i<3;i++)choc([[210,1,.05],[330,.4,.03]],.013,i*.16,.6);},
    ressort:()=>{const t=A.currentTime,q=A.createOscillator(),g=gain(0,out),m=A.createOscillator(),mg=gain(26);q.frequency.value=230;m.frequency.value=9;m.connect(mg).connect(q.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.013,t+.03);g.gain.setTargetAtTime(0,t+.05,.22);q.connect(g);g.connect(gain(.5,echo));q.start(t);m.start(t);q.stop(t+1.3);m.stop(t+1.3);},
    bois:()=>{for(let i=0;i<3;i++)choc(BOIS,.018,i*.13,.4);},enseigne:()=>{for(let i=0;i<3;i++)o.tone(118,112,.1+R(0,.1),'triangle',.016,i*R(.12,.3));},
    grelots:()=>{for(let i=0;i<6;i++)note(deg(12+Math.floor(R(0,6))),R(.004,.008),i*.11,'celesta',out,R(-.5,.5),1);},
    baleine:()=>{const t=A.currentTime,f=R(130,190),q=A.createOscillator(),g=gain(0,echo);q.frequency.setValueAtTime(f,t);q.frequency.linearRampToValueAtTime(f*1.45,t+1.5);q.frequency.linearRampToValueAtTime(f*.8,t+3.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+1);g.gain.linearRampToValueAtTime(0,t+3.7);q.connect(g);g.connect(gain(.3,out));q.start(t);q.stop(t+3.8);},
    sonar:()=>{note(698,.018,0,'verre',out,0,1.6);note(698,.007,.9,'verre',out,.4,1.6);},furin:()=>{const f=pick([1319,1568,1760]);note(f,.012,0,'verre',out,R(-.4,.4),1);note(f*1.12,.007,.21,'verre',out,R(-.4,.4),1);},
    bambou:()=>{souffle(.9,500,900,.012,0,1);choc([[260,1,.03],[610,.4,.016]],.04,.95,.7);},radio:()=>{for(let i=0;i<4;i++)o.tone(R(700,1050),R(700,1050),.11,'sine',.012,i*.17);},pulsar:()=>{for(let i=0;i<3;i++)note(98,.022,i*.5,'verre',out,0,1);},
    glissando:()=>{for(let i=0;i<9;i++)note(deg(i+3),.011,i*.075,'harpe',out,(i-4)*.12,1);},grillon:()=>{for(let i=0;i<7;i++)goutte(1950,.0035,i*.075,.028,1.02,.4);},clic:()=>{choc(PLASTIQUE,.024,0,.3);choc(PLASTIQUE,.018,.09,.3);}};
  function couche(f,q,t,v,lfo){const s=A.createBufferSource(),b=filtre(t,f,q),g=gain(v,am.g);s.buffer=rose;s.loop=true;s.connect(b).connect(g);s.start(0,R(0,2.5));am.l.push(s);if(lfo){const m=A.createOscillator(),mg=gain(v*lfo[1],g.gain);m.frequency.value=lfo[0];m.connect(mg);m.start();am.l.push(m);}}
  const couper=a=>{const t=A.currentTime;a.g.gain.cancelScheduledValues(t);a.g.gain.setTargetAtTime(0,t,.5);setTimeout(()=>{a.l.forEach(s=>{try{s.stop();}catch{}});a.g.disconnect();},2600);};
  // on : allume ou éteint ; sans argument, se met à la page de l'aquarium affiché
  o.ambiance=on=>{if(on!==undefined)actif=on;if(!A)return;const id=actif?monde():'';if(id===amId)return;amId=id;if(am)couper(am);am=null;ambB.gain.setTargetAtTime(id?1:0,A.currentTime,.4);if(!id)return;const T=ici();am={g:gain(0,ambB),l:[]};am.g.gain.setTargetAtTime(1,A.currentTime,.9);
    if(T.eau)couche(430,.9,'bandpass',.05*T.eau,[.23,.45]);if(T.eau)couche(950,2.2,'bandpass',.02*T.eau,[.9,.7]);if(T.vent)couche(300,.6,'bandpass',.055*T.vent,[.07,.8]);if(T.pluie)couche(2100,.4,'bandpass',.028*T.pluie,[.05,.25]);if(T.vague)couche(520,.4,'lowpass',.04*T.vague,[.11,.9]);if(T.feu)couche(180,.7,'lowpass',.03,[.6,.4]);
    for(const f of T.bourdon||[]){const s=A.createOscillator(),g=gain(.0075,am.g);s.type='sine';s.frequency.value=f;s.connect(g);s.start();am.l.push(s);}
    evT=T.ev.map(([k,a,b])=>({k,a,b,t:A.currentTime+R(a,b)*.6}));if(T.feu)evT.push({k:'feu',a:.25,b:1.4,t:A.currentTime+1});};
  EV.feu=()=>choc([[R(700,1500),1,.004]],R(.006,.016),0,.2);
  /* ---- musique : une phrase par aquarium, qui se répète et varie ---- */
  let mus=false,at=0,n=0,ph=null,der=7;
  const nappe=(f,t,d,v)=>{for(const k of[.997,1.003]){const q=A.createOscillator(),g=A.createGain(),b=filtre('lowpass',620,.2,g);q.type='triangle';q.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(0,t+d*1.12);q.connect(b);g.connect(musB);q.start(t);q.stop(t+d*1.15);}};
  const motif=T=>{const l=[];for(let i=0;i<T.n;i++)if(Math.random()<T.r*(i===0?1.7:i%2?.62:1.12))l.push([i,Math.round(R(-2,2)),i%2===0]);return l;};
  function mesure(T,m,t){const ac=T.acc[m%4];for(const k of ac)nappe(T.b/(T.b>250?2:1)*st(k),t,T.q*T.n,.012*T.nap);if(m%4===0)ph={a:motif(T),b:motif(T)};
    // gamme étalée sur deux octaves et demie ; sur les temps forts, on vise une note de l'accord
    const L=[];for(let k=-1;k<3;k++)for(const g of T.g){const x=g+12*k;if(x>=-3&&x<=22)L.push(x);}L.sort((a,b)=>a-b);
    for(const[i,d,fort]of m%4===2?ph.b:ph.a){der=borne(der+d,0,L.length-1);let x=L[der];if(fort){let b=99;for(const c of ac)for(const oc of[0,12]){const y=c+oc,e=Math.abs(y-x);if(e<b&&y>=-3&&y<=22){b=e;x=y;}}der=L.reduce((q,y,j)=>Math.abs(y-x)<Math.abs(L[q]-x)?j:q,0);}
      note(T.b*st(x),.058*(fort?1:.74)*R(.85,1),t-A.currentTime+i*T.q+R(0,.012),T.i,musB,R(-.3,.3),0);}
    if(m%2===0)note(T.b/2*st(ac[0]),.045,t-A.currentTime,T.i==='bol'?'bol':'marimba',musB,0,0);}
  o.musique=on=>{mus=on;at=0;n=0;ph=null;};
  // un extrait de huit secondes, pour la vitrine d'un aquarium ; la musique en cours se tait pendant ce temps
  let exB=null;const taire=()=>{if(!exB)return;const g=exB;exB=null;g.gain.cancelScheduledValues(A.currentTime);g.gain.setTargetAtTime(0,A.currentTime,.12);setTimeout(()=>g.disconnect(),1200);};
  o.extrait=k=>{if(!go())return 0;taire();if(!k)return 0;const T=PARTITION[k],d=T.q*T.n,N=Math.max(2,Math.ceil(8/d)),B0=musB,p0=ph,d0=der,h0=o.hors,t=A.currentTime+.08;exB=musB=gain(1.15,B0);ph=null;o.hors=true;for(let m=0;m<N;m++)mesure(T,m,t+m*d);musB=B0;ph=p0;der=d0;o.hors=h0;at=Math.max(at,t+N*d+.6);const g=exB;g.gain.setValueAtTime(1.15,t+N*d-.6);g.gain.linearRampToValueAtTime(0,t+N*d+1.2);return N*d;};
  o.battre=()=>{if(!A||typeof document!=='undefined'&&document.hidden&&!o.loin?.())return;const t=A.currentTime;if(muet())return;
    if(actif&&am)for(const e of evT)if(t>e.t){e.t=t+R(e.a,e.b);EV[e.k]?.();}
    if(!mus||o.solo)return;const T=ici();if(o.cle!==monde()){o.cle=monde();at=0;n=0;ph=null;}if(at<t)at=t+.12;while(at<t+.5){mesure(T,n++,at);at+=T.q*T.n;}};
  /* ---- le carillon : le jeu tient la mélodie, l'aquarium l'accompagne ---- */
  // temps confortable pour un doigt d'enfant, tiré du tempo de l'aquarium
  o.temps=()=>{const q=ici().q;return q>.8?q/2:q*Math.max(1,Math.round(.62/q));};
  o.seul=on=>{if(on===o.solo)return;o.solo=on;if(!on){at=0;n=0;ph=null;}};
  o.accord=(m,d,v=1)=>{if(!go())return;const T=ici(),ac=T.acc[m%4],t=A.currentTime+.02;for(const k of ac)nappe(T.b/(T.b>250?2:1)*st(k),t,d,.017*v);note(T.b/2*st(ac[0]),.05*v,.02,T.i==='bol'?'bol':'marimba',musB,0,0);note(T.b/2*st(ac[1]),.026*v,.02+d/2,'marimba',musB,0,0);};
  o.pouls=fort=>{if(go())choc(BOIS,fort?.02:.011,0,.2);};
  // degrés de l'accord en cours, pour que la mélodie tombe toujours juste
  o.justes=m=>{const T=ici(),L=T.g.length,r=[];for(let n=0;n<L*2;n++){const x=(T.g[n%L]+12*Math.floor(n/L))%12;if(T.acc[m%4].some(c=>((c%12)+12)%12===x))r.push(n);}return r;};
  if(typeof window!=='undefined'&&!window.__sansson)setInterval(o.battre,180);
  o.essai={note,goutte,souffle,choc,EV,deg,mesure,ici};
  return o;
}
