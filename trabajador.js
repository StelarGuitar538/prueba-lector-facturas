// Lee la foto aparte, para que la pantalla no se trabe. Al terminar se cierra y libera la memoria.
import * as ort from './ort.wasm.bundle.min.mjs';
self.ort=ort;await import('./motor.js?v=1');await import('./renglones.js?v=1');
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={wasm:new URL('./ort-wasm-simd-threaded.wasm',import.meta.url).href};
const CAJA='lector-facturas-1',dec=x=>self.postMessage(x);
async function bajar(n,av){let c=null;try{c=await caches.open(CAJA);const r=await c.match(n);if(r){const b=await r.arrayBuffer();av(b.byteLength);return b}}catch{}
 const r=await fetch(n);if(!r.ok)throw new Error('No se pudo bajar '+n+' ('+r.status+')');const l=r.body.getReader(),P=[];let t=0;for(;;){const{done,value}=await l.read();if(done)break;P.push(value);t+=value.length;av(t)}const b=await new Blob(P).arrayBuffer();try{await c.put(n,new Response(b.slice(0)))}catch{}return b}
let mo=null;const lista=(async()=>{const T=31.2e6,v={},av=n=>x=>{v[n]=x;dec({preparando:Math.min(1,Object.values(v).reduce((a,b)=>a+b,0)/T)})};
 const[d,l,le]=await Promise.all([bajar('detectar.onnx',av(1)),bajar('leer.onnx',av(2)),fetch('letras.json').then(r=>r.json())]);const op={executionProviders:['wasm'],enableCpuMemArena:false};
 mo={det:await ort.InferenceSession.create(d,op),rec:await ort.InferenceSession.create(l,op),dic:self.Motor.diccionario(le)};dec({listo:true})})().catch(e=>dec({error:String(e&&e.message||e).slice(0,200),donde:'carga'}));
self.onmessage=async e=>{try{await lista;if(!mo)return;const t=performance.now(),M=self.Motor,R=self.Renglones;dec({paso:'Buscando los renglones…',p:.05});
 const r=await M.leer(mo,e.data,{avance:p=>dec({paso:'Leyendo…',p:.15+p*.75})});dec({paso:'Controlando las cuentas…',p:.92});
 const f=await M.repasar(mo,r.im,r.textos,R.armar,R.cierra,R.importes,p=>dec({paso:'Controlando las cuentas…',p:.92+p*.08}));
 for(const x of f.items){delete x.cod;delete x.tu;delete x.tt}f.ms=Math.round(performance.now()-t);self.postMessage({factura:f,im:r.im},[r.im.data.buffer])}catch(x){dec({error:String(x&&x.message||x).slice(0,200),donde:'lectura'})}};
