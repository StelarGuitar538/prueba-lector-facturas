// Lee los textos de una foto con los modelos de PP-OCRv6 (detectar y reconocer). Trabaja con {data,w,h} en RGBA.
(g=>{
const PERMITIDOS=" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]_abcdefghijklmnopqrstuvwxyz°ºªÁÉÍÓÚÑÜáéíóúñü";
const redondo=(n,m)=>Math.max(m,Math.round(n/m)*m);
// Achica promediando; agranda interpolando.
function escalar(im,W,H){if(im.w===W&&im.h===H)return im;const o=new Uint8ClampedArray(W*H*4),{data:d,w,h}=im,fx=w/W,fy=h/H,n=Math.max(1,Math.min(3,Math.round(Math.max(fx,fy))));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const sx=Math.min(w-1.001,Math.max(0,(x+(i+.5)/n)*fx-.5)),sy=Math.min(h-1.001,Math.max(0,(y+(j+.5)/n)*fy-.5)),x0=sx|0,y0=sy|0,a=sx-x0,c=sy-y0,p=(y0*w+x0)*4,q=p+w*4,A=(1-a)*(1-c),B=a*(1-c),C=(1-a)*c,D=a*c;r+=d[p]*A+d[p+4]*B+d[q]*C+d[q+4]*D;g+=d[p+1]*A+d[p+5]*B+d[q+1]*C+d[q+5]*D;b+=d[p+2]*A+d[p+6]*B+d[q+2]*C+d[q+6]*D}
  const k=(y*W+x)*4,m=n*n;o[k]=r/m;o[k+1]=g/m;o[k+2]=b/m;o[k+3]=255}return{data:o,w:W,h:H}}
function girar(im){const{data:d,w,h}=im,o=new Uint8ClampedArray(d.length),s=new Uint32Array(d.buffer,d.byteOffset,w*h),t=new Uint32Array(o.buffer);for(let y=0;y<h;y++)for(let x=0;x<w;x++)t[x*h+(h-1-y)]=s[y*w+x];return{data:o,w:h,h:w}}
// Rectángulo de menor área que encierra los puntos: cáscara convexa y calibres.
function rect(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),m=Q=>{const s=[];for(const p of Q){while(s.length>1&&c(s[s.length-2],s[s.length-1],p)<=0)s.pop();s.push(p)}s.pop();return s};
 const H=[...m(P),...m([...P].reverse())];if(H.length<3)return null;let mejor=null;
 for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;const ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of H){const u=p[0]*ux+p[1]*uy,v=-p[0]*uy+p[1]*ux;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}const A=(u1-u0)*(v1-v0);if(!mejor||A<mejor.A){const cu=(u0+u1)/2,cv=(v0+v1)/2;mejor={A,cx:cu*ux-cv*uy,cy:cu*uy+cv*ux,w:u1-u0,h:v1-v0,a:Math.atan2(uy,ux)}}}
 let{a,w,h}=mejor;while(a>Math.PI/4){a-=Math.PI/2;[w,h]=[h,w]}while(a<=-Math.PI/4){a+=Math.PI/2;[w,h]=[h,w]}return{cx:mejor.cx,cy:mejor.cy,w,h,a}}
function cajas(pr,W,H,ex,ey){const m=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pr[y*W+x]>.3){m[y*W+x]=1;if(x+1<W)m[y*W+x+1]=1;if(y+1<H){m[(y+1)*W+x]=1;if(x+1<W)m[(y+1)*W+x+1]=1}}
 const R=[],pila=[];for(let s=0;s<W*H;s++)if(m[s]===1){m[s]=2;pila.push(s);const f=new Map();while(pila.length){const k=pila.pop(),x=k%W,y=(k-x)/W,e=f.get(y);if(!e)f.set(y,[x,x]);else{if(x<e[0])e[0]=x;if(x>e[1])e[1]=x}for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H&&m[Y*W+X]===1){m[Y*W+X]=2;pila.push(Y*W+X)}}}
  const P=[];for(const[y,[a,b]]of f){P.push([a,y]);if(b!==a)P.push([b,y])}if(P.length<3)continue;const r=rect(P);if(!r||Math.min(r.w,r.h)<3)continue;
  let t=0,n=0;const co=Math.cos(r.a),se=Math.sin(r.a),ra=(Math.abs(r.w*co)+Math.abs(r.h*se))/2+1,rb=(Math.abs(r.w*se)+Math.abs(r.h*co))/2+1;for(let y=Math.max(0,r.cy-rb|0);y<Math.min(H,r.cy+rb);y++)for(let x=Math.max(0,r.cx-ra|0);x<Math.min(W,r.cx+ra);x++){const u=(x-r.cx)*co+(y-r.cy)*se,v=-(x-r.cx)*se+(y-r.cy)*co;if(Math.abs(u)<=r.w/2+.5&&Math.abs(v)<=r.h/2+.5){t+=pr[y*W+x];n++}}
  if(!n||t/n<.5)continue;const d=r.w*r.h*1.6/(2*(r.w+r.h));R.push({cx:r.cx*ex,cy:r.cy*ey,w:(r.w+2*d)*ex,h:(r.h+2*d)*ey,a:r.a})}return R}
async function detectar(ses,im,lado){const k=Math.min(1,lado/Math.max(im.w,im.h)),W=redondo(im.w*k,32),H=redondo(im.h*k,32),e=escalar(im,W,H).data,t=new Float32Array(3*W*H),n=W*H;for(let i=0;i<n;i++){t[i]=e[i*4+2]/127.5-1;t[n+i]=e[i*4+1]/127.5-1;t[2*n+i]=e[i*4]/127.5-1}
 const s=await ses.run({[ses.inputNames[0]]:new g.ort.Tensor('float32',t,[1,3,H,W])}),o=s[ses.outputNames[0]],r=cajas(o.data,W,H,im.w/W,im.h/H);o.dispose&&o.dispose();return r}
// Recorta el renglón derecho, de 48 puntos de alto, y lo lee. Devuelve cada letra con su seguridad y su lugar.
async function reconocer(ses,dic,im,c,op={}){const an=Math.min(2400,Math.ceil(48*c.w/c.h)),W=Math.max(160,Math.ceil(an/80)*80),t=new Float32Array(3*48*W),n=48*W,co=Math.cos(c.a),se=Math.sin(c.a),{data:d,w,h}=im,q=Math.max(1,Math.min(3,Math.round(c.h/48)));
 for(let y=0;y<48;y++)for(let x=0;x<an;x++){let r=0,v=0,b=0;for(let j=0;j<q;j++)for(let i=0;i<q;i++){const u=((x+(i+.5)/q)/an-.5)*c.w,z=((y+(j+.5)/q)/48-.5)*c.h,sx=Math.min(w-1.001,Math.max(0,c.cx+u*co-z*se)),sy=Math.min(h-1.001,Math.max(0,c.cy+u*se+z*co)),x0=sx|0,y0=sy|0,a=sx-x0,e=sy-y0,p=(y0*w+x0)*4,k=p+w*4,A=(1-a)*(1-e),B=a*(1-e),C=(1-a)*e,D=a*e;r+=d[p]*A+d[p+4]*B+d[k]*C+d[k+4]*D;v+=d[p+1]*A+d[p+5]*B+d[k+1]*C+d[k+5]*D;b+=d[p+2]*A+d[p+6]*B+d[k+2]*C+d[k+6]*D}
  const m=q*q*127.5,k=y*W+x;t[k]=b/m-1;t[n+k]=v/m-1;t[2*n+k]=r/m-1}
 if(op.contraste){let s=0,mi=1,ma=-1;for(let y=0;y<48;y++)for(let x=0;x<an;x++){const v=t[n+y*W+x];if(v<mi)mi=v;if(v>ma)ma=v}const f=1.9/Math.max(.3,ma-mi),c0=(ma+mi)/2;for(let k=0;k<3;k++)for(let y=0;y<48;y++)for(let x=0;x<an;x++){const i=k*n+y*W+x;t[i]=Math.max(-1,Math.min(1,(t[n+y*W+x]-c0)*f))}}
 const s=await ses.run({[ses.inputNames[0]]:new g.ort.Tensor('float32',t,[1,3,48,W])}),o=s[ses.outputNames[0]],[,T,K]=o.dims,D=o.data,L=[];let ant=0;
 for(let i=0;i<T;i++){let m=0,v=D[i*K];for(const k of dic.ids){const z=D[i*K+k];if(z>v){v=z;m=k}}if(m&&m!==ant)L.push({c:dic.letras[m],p:v,u:(i+.5)/T*W/an});else if(m&&L.length&&v>L[L.length-1].p)L[L.length-1].p=v;ant=m}
 o.dispose&&o.dispose();while(L.length&&L[0].c===' ')L.shift();while(L.length&&L[L.length-1].c===' ')L.pop();
 return L}
function diccionario(l){const letras=['',...l];if(letras[letras.length-1]!==' ')letras.push(' ');const ids=[];letras.forEach((c,i)=>{if(i&&c.length===1&&PERMITIDOS.includes(c))ids.push(i)});return{letras,ids}}
const texto=(c,L)=>{const co=Math.cos(c.a),se=Math.sin(c.a);return{...c,t:L.map(x=>x.c).join(''),L,p:L.length?L.reduce((s,x)=>s+x.p,0)/L.length:0,x0:c.cx-c.w/2*co,y0:c.cy-c.w/2*se,x1:c.cx+c.w/2*co,y1:c.cy+c.w/2*se}};
async function leer(mo,im,op={}){const av=op.avance||(()=>{});let c=await detectar(mo.det,im,op.lado||1600);
 // Si casi todo está acostado, gira la foto. Después comprueba que no haya quedado al revés.
 if(!op.fija){let v=c.filter(x=>x.h>x.w*1.5).length;if(v>c.length*.6){im=girar(im);c=await detectar(mo.det,im,op.lado||1600)}
  const mu=[...c].filter(x=>x.w>x.h*4).sort((a,b)=>b.w-a.w).slice(4,12),nota=async(i,b)=>{let s=0;for(const x of b)s+=texto(x,await reconocer(mo.rec,mo.dic,i,x)).p;return b.length?s/b.length:1};
  if(mu.length>3&&await nota(im,mu)<.8){const o=girar(girar(im)),e=mu.map(x=>({...x,cx:im.w-x.cx,cy:im.h-x.cy}));if(await nota(o,e)>await nota(im,mu)+.05){im=o;c=c.map(x=>({...x,cx:im.w-x.cx,cy:im.h-x.cy}))}}}
 c=c.filter(x=>x.w>x.h*.5);const R=[];for(let i=0;i<c.length;i++){const x=texto(c[i],await reconocer(mo.rec,mo.dic,im,c[i],op));if(x.t&&x.p>.5)R.push(x);if(i%8===0)av(i/c.length)}av(1);return{im,textos:R}}
// Segunda mirada, solo donde hace falta: relee los importes que no cierran y todos los códigos, con otro recorte y más contraste.
async function repasar(mo,im,T,armar,cierra,importes,av=()=>{}){let f=armar(T);const alt=[];const otra=async(t,k,con)=>{const c={cx:t.cx+(k.dx||0),cy:t.cy,w:t.w+t.h*(k.w||0),h:t.h*(k.h||1),a:t.a};return texto(c,await reconocer(mo.rec,mo.dic,im,c,{contraste:con}))},V=[[{w:.4},true],[{w:.6,h:1.15},false],[{w:.2,h:.88},true]];let cambio=false;
 for(const x of f.items)if(x.dudas.includes('cuenta')&&x.tu){const U=[[x.tu,{...x.tu}]],R=[[x.tt,{...x.tt}]];for(const[k,c]of V){U.push([x.tu,await otra(x.tu,k,c)]);R.push([x.tt,await otra(x.tt,k,c)])}
  // Entre las combinaciones que cierran, gana la que más veces se leyó.
  const veces=(Z,v)=>Z.filter(z=>importes(z[1].t,f.signo).includes(v)).length;let ok=null,mejor=0;for(const u of U)for(const r of R)for(const a of importes(u[1].t,f.signo))for(const b of importes(r[1].t,f.signo)){const q=Math.round(b/a),n=veces(U,a)+veces(R,b);if(a>0&&n>mejor&&cierra(q,a,b)&&(x.leida===null||x.leida===q)){mejor=n;ok=[u,r]}}
  for(const u of U)for(const r of R)if(importes(u[1].t,f.signo).some(a=>importes(r[1].t,f.signo).some(b=>a>0&&cierra(Math.round(b/a),a,b))))alt.push([u,r]);
  if(ok&&mejor>=4)for(const[v,n]of ok)if(v!==n){v.t=n.t;v.L=n.L;cambio=true}}
 if(cambio)f=armar(T);
 // Si la suma no llega al total impreso, prueba las otras lecturas: el total decide.
 if(!f.total&&f.hayImportes)for(const p of alt){const g0=p.map(([v])=>[v,v.t,v.L]);for(const[v,n]of p){v.t=n.t;v.L=n.L}const h=armar(T);if(h.total){f=h;break}for(const[v,t,L]of g0){v.t=t;v.L=L}}
 const n=f.items.length;
 for(let i=0;i<n;i++){const x=f.items[i];av(i/n);const o=x.cod;if(o&&(o.x0<0||o.x1>im.w)){f.cortada=true;if(!x.dudas.includes('codigo'))x.dudas.push('codigo')}
  if(!x.cod||x.dudas.includes('codigo'))continue;const l=t=>t.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,''),b=await otra(x.cod,{w:.7},true);if(l(b.t)!==x.codigo){x.dudas.push('codigo');x.otra=l(b.t)}}
 av(1);return f}
g.Motor={leer,repasar,detectar,reconocer,texto,diccionario,escalar,girar};
})(typeof self!=='undefined'?self:globalThis);
