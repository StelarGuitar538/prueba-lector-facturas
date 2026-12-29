// Arma los renglones de una factura con los textos leídos y controla las cuentas. No depende del proveedor.
(g=>{
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};
// Importe en centavos. Acepta 1.234,56 · 1,234.56 · 1234.56. Devuelve varias opciones si el $ se pudo leer como número.
// Con signo=true, la columna lleva «$»: si a este le falta y empieza con 5 u 8, ese número es el «$» mal leído.
const sinSigno=t=>/^[^\d$S]*[58]\s?\d/.test(t.replace(/^\s+/,''));
function importes(t,signo){const mal=signo&&sinSigno(t);t=t.replace(/\s/g,'').replace(/^[^\d]*?(?=\d)/,'').replace(/[^\d]+$/,'');const m=t.match(/^([\d.,']+)[.,](\d\d)$/);if(!m)return[];const e=m[1].split(/[.,']/),bien=x=>x.length===1?/^\d{1,9}$/.test(x[0]):/^\d{1,3}$/.test(x[0])&&x.slice(1).every(y=>y.length===3),R=[];
 if(bien(e)&&!mal)R.push(+(e.join('')+m[2]));if(/^[58]/.test(e[0])&&e[0].length>1){const f=[e[0].slice(1),...e.slice(1)];if(bien(f))R.push(+(f.join('')+m[2]))}return R}
const esImporte=t=>/\d[.,]\s?\d\d\s*$/.test(t)&&!/[%/]/.test(t)&&t.replace(/[^A-Za-z]/g,'').length<2&&importes(t).length>0;
const cierra=(q,u,t)=>q>=1&&q<=2000&&Math.abs(q*u-t)<=Math.max(1,q*.5+.6);
function pendiente(T){const L=T.filter(t=>t.w>t.h*5&&Math.abs(t.a)<.3);if(!L.length)return()=>0;const al=med(L.map(t=>t.h));return(x,y)=>{let s=0,n=0;for(const t of L){const dx=Math.max(0,t.x0-x,x-t.x1),dy=t.cy-y,k=t.w/(1+(dx*dx+9*dy*dy)/(al*al*16));s+=k*Math.tan(t.a);n+=k}return s/n}}
// Une cada texto con el que sigue a su derecha, acompañando la inclinación de la hoja en ese lugar.
function lineas(T){const f=pendiente(T),P=[];T.forEach((a,i)=>T.forEach((b,j)=>{if(i===j)return;const dx=b.x0-a.x1,al=Math.min(a.h,b.h);if(dx<-al*1.2||b.cx<=a.cx)return;const s=(f(a.x1,a.y1)+f(b.x0,b.y0))/2,dy=Math.abs(b.y0-a.y1-s*dx)/al;if(dy<.62)P.push([dy+Math.max(0,dx)/al/30,i,j])}));P.sort((a,b)=>a[0]-b[0]);
 const sig=new Map(),ant=new Map();for(const[,i,j]of P)if(!sig.has(i)&&!ant.has(j)){sig.set(i,j);ant.set(j,i)}const R=[];T.forEach((t,i)=>{if(ant.has(i))return;const l=[];for(let k=i;k!==undefined;k=sig.get(k))l.push(T[k]);R.push(l)});return R}
const cortar=(t,k)=>{const L1=t.L.slice(0,k),L2=t.L.slice(k),n=L=>L.map(x=>x.c).join('').trim();return[{...t,t:n(L1),L:L1,x1:t.x0+(t.x1-t.x0)*(L1.length?L1[L1.length-1].u:0)},{...t,t:n(L2),L:L2,x0:t.x0+(t.x1-t.x0)*(L2.length?L2[0].u:1)}]};
const minimo=t=>t.L.length?Math.min(...t.L.filter(x=>x.c!==' ').map(x=>x.p)):0;
const PIE=/sub ?total|^total|descuento|i\.?v\.?a|perc|neto|importe|unit|cantidad|recargo/i;
function armar(T){const P$=T.filter(t=>esImporte(t.t)),signo=P$.length>5&&P$.filter(t=>/[$S]\s?\d/.test(t.t)).length>P$.length*.45,LL=lineas(T),I=[],sueltos=[];
 for(const l of LL){const M=l.map((t,i)=>({i,t,v:esImporte(t.t)?importes(t.t,signo):[]})).filter(x=>x.v.length),tx=l.filter(t=>/[A-Za-z]{3}/.test(t.t)&&!esImporte(t.t));let e=null;
  if(M.length>1){const fin=M[M.length-1];for(const t of fin.v)for(const m of M.slice(0,-1).sort((a,b)=>b.v[0]-a.v[0]))for(const u of m.v){if(u<=0||e)continue;const q=Math.round(t/u);if(cierra(q,u,t))e={t,u,q,iu:m.i,it:fin.i,ok:true,mudo:!tx.length}}
   if(!e&&tx.length){const m=M[M.length-2];if(m.v[0]>999||fin.v[0]>999)e={t:fin.v[0],u:m.v[0],q:null,iu:m.i,it:fin.i,ok:false}}}
  else if(M.length===1&&tx.length&&l.indexOf(M[0].t)===l.length-1)e={t:M[0].v[0],u:null,q:null,iu:M[0].i,it:M[0].i,ok:false,solo:true};
  if(e&&!l.slice(0,e.iu).some(t=>PIE.test(t.t)&&t.t.length<30))I.push({...e,l,y:l[e.it].cy,al:l[e.it].h,xt:l[e.it].x1});else sueltos.push(l)}
 // La tabla es la columna de importes donde más renglones cierran.
 const B=I.filter(x=>x.ok&&!x.mudo);if(!B.length)return{items:[],textos:T.length};const y0=Math.min(...B.map(x=>x.y)),y1=Math.max(...B.map(x=>x.y)),paso=Math.max(...B.map(x=>x.al))*2.2,cerca=x=>{const v=[...B].sort((a,b)=>Math.abs(a.y-x.y)-Math.abs(b.y-x.y)).slice(0,5);return Math.abs(x.xt-med(v.map(b=>b.xt)))<x.al*4};
 const F=I.filter(x=>x.ok&&!x.mudo?cerca(x):x.y>y0-paso&&x.y<y1+paso&&cerca(x)).sort((a,b)=>a.y-b.y);for(const x of I)if(!F.includes(x))sueltos.push(x.l);
 for(const x of F){let iz=x.l.slice(0,x.iu).filter(t=>!/^\W*\d+([.,]\d+)?\s*%/.test(t.t));x.leida=null;
  // Cantidad impresa: sola, pegada al final de la descripción o adelante de todo.
  const num=t=>{const m=t.match(/^\W*(\d{1,4})(?:[.,]0{1,3})?\W*$/);return m?+m[1]:null},cand=iz.map((t,i)=>[i,num(t.t)]).filter(c=>c[1]!==null),d=cand.find(c=>c[1]===x.q)||cand[cand.length-1];
  if(d){x.leida=d[1];iz.splice(d[0],1)}
  else{const k=iz.length-1,m=k>=0&&iz[k].t.match(/(\d{1,4})[.,]\s?00\D{0,3}\d?$/);if(m){x.leida=+m[1];if(x.q&&x.leida!==x.q&&m[1].endsWith(String(x.q)))x.leida=x.q;const s=iz[k].t.slice(0,m.index+m[1].length-String(x.leida).length);iz[k]={...iz[k],t:s.replace(/[\s\-—~_.,>]+$/,'')}}}
  if(x.leida===0)x.leida=null;if(x.q===null&&x.leida&&x.u&&cierra(x.leida,x.u,x.t)){x.q=x.leida;x.ok=true}
  x.iz=iz.filter(t=>/[A-Za-z0-9]{2}/.test(t.t)&&!esImporte(t.t))}
 // Código y descripción. Si vienen pegados, se cortan donde empieza la descripción en los renglones vecinos.
 const dos=F.filter(x=>x.iz.length>1&&x.iz[0].t.length<26);
 for(const x of F){let[a,b]=x.iz;if(dos.length>=2&&a){const v=dos.filter(z=>z!==x).sort((p,q)=>Math.abs(p.y-x.y)-Math.abs(q.y-x.y)).slice(0,4);if(v.length>1){let mx=0,my=0,xy=0,yy=0;for(const z of v){mx+=z.iz[1].x0/v.length;my+=z.y/v.length}for(const z of v){xy+=(z.y-my)*(z.iz[1].x0-mx);yy+=(z.y-my)**2}const X=mx+(yy?xy/yy:0)*(x.y-my);
   if(a.x0>X-a.h*1.2){b=a;a=null}else if(a.x1>X+a.h*2.5&&!(b&&b.x0<X+a.h*2)){const k=a.L.findIndex(c=>a.x0+(a.x1-a.x0)*c.u>X+a.h*.42);if(k>2){[a,b]=cortar(a,k);a.pegado=true}}}}
  else if(a&&!b&&(/\s/.test(a.t)&&a.t.length>22)){b=a;a=null}
  x.cod=a||null;x.des=b?[b,...x.iz.slice(x.iz.indexOf(b)+1)].map(t=>t.t).join(' '):''}
 const items=F.map(x=>{const c=x.cod?x.cod.t.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,''):'',d=[];
  if(!x.ok)d.push('cuenta');else if(signo&&[x.l[x.iu],x.l[x.it]].some(t=>sinSigno(t.t)))d.push('importe');if(x.leida!==null&&x.q!==null&&x.leida!==x.q)d.push('cantidad');
  if(c.length<3||/\s/.test(c)||minimo(x.cod)<.92||x.cod.pegado||/\d[SOIBZQ](?=\d|$)/.test(c))d.push('codigo');
  const L=x.l,caja={x0:Math.min(...L.map(t=>t.x0)),x1:Math.max(...L.map(t=>t.x1)),h:med(L.map(t=>t.h)),sinCodigo:!c,puntos:L.flatMap(t=>[[t.x0,t.y0],[t.x1,t.y1]])};
  return{codigo:c,descripcion:x.des,cantidad:x.q??x.leida,leida:x.leida,unitario:x.u,importe:x.t,dudas:d,caja,cod:x.cod,tu:x.iu!==x.it?L[x.iu]:null,tt:L[x.it]}});
 // Un espacio grande entre dos renglones puede ser un producto que no se leyó.
 const Y=F.map(x=>x.y),sep=Y.slice(1).map((y,i)=>y-Y[i]),mp=sep.length>2?med(sep):0,huecos=[];sep.forEach((d,i)=>{if(mp&&d>mp*1.6)huecos.push(i+1)});
 const suma=items.reduce((s,x)=>s+x.importe,0),libres=sueltos.flat().filter(t=>esImporte(t.t)&&t.cy>y0).flatMap(t=>importes(t.t)).filter(v=>v>100);
 // El total impreso: igual a la suma, o a la suma más el IVA u otro importe también impreso.
 const mar=2+items.length*.6;let total=null,otros=0;for(const v of libres)if(Math.abs(v-suma)<=mar)total=total||v;for(const a of libres)for(const v of libres)if(a!==v&&a<suma&&v>suma&&Math.abs(suma+a-v)<=mar&&(!total||v>total)){total=v;otros=a}
 const todo=T.map(t=>t.t).join('\n'),n=todo.match(/\b(\d{4,5}-\d{8})\b/),fe=[...todo.matchAll(/\b(\d\d)[-/](\d\d)[-/](20\d\d)\b/g)].map(m=>({t:m[0],v:m[3]+m[2]+m[1],k:m.index}));
 // Fecha y vencimiento: por la palabra que tienen a la izquierda o arriba.
 const al=t=>T.filter(z=>z!==t&&((Math.abs(z.cy-t.cy)<t.h&&z.x1<=t.x0+t.h)||(t.cy-z.cy>0&&t.cy-z.cy<t.h*2.2&&Math.abs(z.cx-t.cx)<t.w))).sort((a,b)=>Math.hypot(a.x1-t.x0,a.cy-t.cy)-Math.hypot(b.x1-t.x0,b.cy-t.cy)).slice(0,2).map(z=>z.t).join(' ')+' '+t.t;
 let fecha=null,vence=null;for(const t of T){const m=t.t.match(/(\d\d)[-/](\d\d)[-/](20\d\d)/);if(!m)continue;const e=al(t),v={t:m[0],v:m[3]+m[2]+m[1]};if(/cae|inicio|activ/i.test(e))continue;if(/ven[ct]/i.test(e)){vence=vence||v}else if(!fecha)fecha=v}
 return{items,suma,signo,huecos,total,otros,numero:n?n[1]:'',fecha:fecha?fecha.t:'',vence:vence?vence.t:'',fechaMal:!!(fecha&&vence&&vence.v<fecha.v),hayImportes:libres.length>0,textos:T.length}}
g.Renglones={armar,importes,cierra};
})(typeof self!=='undefined'?self:globalThis);
