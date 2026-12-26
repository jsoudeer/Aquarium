// Peint les poissons détaillés dans un fil séparé.
import {hdFrame} from './art.js';
onmessage=e=>{const{id,args,N}=e.data;for(let i=0;i<N;i++){const r=hdFrame(...args,i);postMessage({id,i,look:r.look,px:r.a.buffer},[r.a.buffer]);}};
