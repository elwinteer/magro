// LECTURA DE ETIQUETAS: el texto se reconoce en el teléfono; la foto no se envía a ningún lado.
const plano=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
// Interpreta el texto de una tabla nutricional. Devuelve {g,k,p,c,f,n,ok}; null en lo que no encuentra.
function leerTabla(txt){
  const ls=plano(txt).split("\n").map(l=>l.replace(/(\d)\s*[,.]\s*(\d)/g,"$1.$2").replace(/\bo([.,]\d)/g,"0$1").replace(/(^|[^\d.])0(\d)/g,(_,x,y)=>x+"0."+y).replace(/\b[ol]\s?g\b/g,"0 g").replace(/\(\s*[9g]\s*[)|\]]/g,"(g)").trim()).filter(Boolean),all=ls.join("\n");
  const pm=all.match(/porcion(?!es)[^\d\n]{0,25}(\d+(?:\.\d+)?)\s*(?:g|ml|cm3|cc|9)?\b/);let por=pm?+pm[1]:null;if(por!=null&&(por<2||por>1000))por=null;
  const h=ls.find(l=>/100\s*(g|ml|9)\b/.test(l)&&!/energ|proteina|carboh|grasa/.test(l)),dos=!!h&&/porcion/.test(h),solo100=!!h&&!dos&&!por;
  const DEF={k:/valor\s*energ|energetico|energia|calorias/,c:/carbohidr|hidratos|glucidos/,p:/prote[i1l]n/,f:/grasas?\s*tot|lipidos|grasa total/},vals={},vd={};let kj=null;
  for(const q in DEF){let i=ls.findIndex(l=>DEF[q].test(l));if(i<0&&q==="f")i=ls.findIndex(l=>/^\W*grasas?\b/.test(l)&&!/satur|trans|insat/.test(l));if(i<0)continue;
    const get=l=>{const o=[],t=l.replace(/\d+(?:\.\d+)?\s*(?:%|kj|k\)|ki\b)/g," ");
      if(q==="k"){for(const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(?:kcal|cal|kca)/g))o.push({v:+m[1],u:1});if(!o.length)for(const m of t.matchAll(/\d+(?:\.\d+)?/g))o.push({v:+m[0],u:0})}
      else{for(const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(g\b)?/g))o.push({v:+m[1],u:!!m[2]});const g=o.filter(x=>x.u);if(g.length>1||(g.length&&!dos))return g}
      return o};
    let v=get(ls[i].slice(ls[i].search(DEF[q])));if(!v.length&&ls[i+1]&&/^\W*\d/.test(ls[i+1]))v=get(ls[i+1]);if(v.length)vals[q]=v;
    const re=ls[i].slice(ls[i].search(DEF[q])).replace(/\(g\)/g," "),nn=[...re.matchAll(/(\d+(?:\.\d+)?)\s*(kcal|kj|k\)|kl|mg|g)?/g)];if(q==="k"){const j=nn.find(m=>/^k[j)l]/.test(m[2]||""));if(j)kj=+j[1]}const ul=nn.at(-1);if(nn.length>1&&ul&&!ul[2]&&/^\d{1,2}$/.test(ul[1]))vd[q]=+ul[1]}
  // Datos opcionales: se toman de la misma columna; ante la duda quedan vacíos
  const extra=(re,mg)=>{const l=ls.find(l=>re.test(l));if(!l)return null;const t=l.slice(l.search(re)).replace(/\d+(?:\.\d+)?\s*%/g," "),o=[...t.matchAll(mg?/(\d+(?:\.\d+)?)\s*(mg|g)?\b/g:/(\d+(?:\.\d+)?)\s*(g)?\b/g)].map(m=>({v:+m[1]*(mg&&m[2]==="g"?1000:1),u:m[2]})),u=o.filter(x=>x.u);return(u.length?u:mg||dos||l.includes("(g)")?o:o.filter(x=>/\d9$/.test(x.v))).map(x=>!x.u&&!mg&&/\.\d9$/.test(x.v)?+String(x.v).slice(0,-1):!x.u&&!mg&&/^\d+9$/.test(x.v)&&!dos?+String(x.v).slice(0,-1):x.v)};
  // Columna: 0 o 1 cuando hay "por 100 g" y "por porción"
  let col=0,g=por;
  if(dos){const c100=h.search(/100\s*(g|ml|9)\b/)<h.search(/porcion/)?0:1;if(por&&vals.k?.length>1){col=1-c100}else{col=c100;g=100}}
  else if(solo100||(!por&&h))g=100;
  const at=q=>vals[q]?(vals[q][col]??vals[q][0]):null;
  // Con dos columnas, cada valor debe guardar la proporción de la porción con el de al lado
  const cruz=(q,v)=>{const o=dos&&por&&vals[q]?.length>1?vals[q][1-col]:null;if(!o||v==null)return 0;const esp=g===100?v*por/100:v*100/por,d=Math.min(...[o.v,o.v/10].map((y,i)=>Math.abs(y-esp)/Math.max(y,esp,.5)+i*.03));return d<.12?d*.2:.3};
  // Errores típicos: "12 g" leído como "129" y comas perdidas. Se elige la combinación que cierra con las calorías.
  const enG=dos||/\(g\)/.test(all),cand=x=>{if(!x)return[[null,0]];const s=String(x.v),n=x.v;
    // Las etiquetas usan un solo decimal: un segundo decimal es ruido de lectura
    if(n>=1&&/\.\d\d$/.test(s))return[[+s.slice(0,-1),0]];
    // Sin "g" detrás, la última cifra casi siempre es la propia "g" leída como 9, 8, 0 o 6
    if(!x.u&&!enG){const u=+s.slice(0,-1),m=/\.\d\d$/.test(s);if(m)return[[u,0],[n,.3]];if(/^\d+\.[98]$/.test(s))return[[+s.slice(0,-2),.02],[n,.12]];if(s.length>1&&/[9806]$/.test(s)){const z=/9$/.test(s)?0:.05,o=[[u,z],[n,.1]];if(s.length>2)o.push([u/10,.08],[n/10,.2]);else o.push([n/10,.17]);return o}}
    const o=[[n,0]];if(enG&&!x.u&&/^\d+(\.\d+)?9$/.test(s)&&s.length>1)o.push([+s.slice(0,-1),.1]);if(!s.includes(".")&&s.length>1)o.push([n/10,.06]);return o};
  const cd={k:vals.k?[[at("k").v,0]]:[]};for(const q of["p","c","f"])cd[q]=vals[q]?cand(at(q)).map(([v,s])=>[v,s+(at(q).u?0:dos||/\(g\)/.test(all)||/9$/.test(at(q).v)?.05:.16)+cruz(q,v)]):[];
  const K=at("k")?.v??null,A=at("p"),B=at("c"),C=at("f");let best=null;const tod=[];
  for(const [p,a] of cand(A))for(const [c,b] of cand(B))for(const [f,d] of cand(C)){const e=4*(p||0)+4*(c||0)+9*(f||0),mal=(g&&(p||0)+(c||0)+(f||0)>g*1.03)?5:0,err=K?Math.abs(e-K)/Math.max(K,20):0,s=(err<.12?err*.1:err)+a+b+d+mal+cruz("p",p)+cruz("c",c)+cruz("f",f);tod.push({s,p,c,f});if(!best||s<best.s)best={s,p,c,f,err}}
  const ex=(re,mg)=>{const v=extra(re,mg);if(!v?.length||dos&&v.length<2)return null;const x=v[dos?col:0];return mg?x:g&&x>g?null:x},fi=ex(/fibra/),az=ex(/azucares(?!\s*anad)/),so=ex(/sodio/,1),um=all.match(/porcion(?!es)[^\n(]*\(\s*(\d+(?:\.\d+)?)\s*(?:\/\s*(\d))?\s*(?!g\b|ml\b|plato|taza|vaso|cuchar)[a-z]/),nu=um&&g===por?+um[1]/(+um[2]||1):null;
  const n=[K,best.p,best.c,best.f].filter(x=>x!=null).length;{const l=ls.find(l=>/fibra/.test(l)),m=l&&!dos&&l.match(/\s(\d{1,2})\W*$/),n=l?.match(/\d/g)?.length;if(m&&n>1&&(l.match(/\d+(?:\.\d+)?/g)||[]).length>1)vd.fi=+m[1]}
  return{cd,vd,kj,g,k:K,p:best.p,c:best.c,f:best.f,fi,az:az!=null&&best.c!=null&&az>best.c?null:az,so,nu,n,ok:n===4&&best.err<.2&&best.s<.3&&!!g&&!tod.some(x=>x.s<best.s+.025&&["p","c","f"].some(q=>Math.abs(x[q]-best[q])>1))}}

let ocrW=null;
const lector=()=>ocrW||=(async()=>{if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="ocr/tesseract.min.js";s.onload=ok;s.onerror=no;document.head.append(s)});
  const u=new URL("ocr/",location.href).href;return Tesseract.createWorker("spa",1,{workerPath:u+"worker.min.js",corePath:u+"tesseract-core-simd-lstm.wasm.js",langPath:u,workerBlobURL:false})})().catch(e=>{ocrW=null;throw e});
// Dibuja una zona de la foto enderezada, en gris y con el texto oscuro sobre fondo claro (inv: la etiqueta es de letras claras)
const CLAVE=/energ[eé]|carboh|prote[iíl1]n|grasas|sodio|fibra|saturad|az[uú]car|nutricion|porci[oó]n/i;
function zona(im,{x=0,y=0,w=im.width,h=im.height,ang=0,giro=0},largo,inv,alto=0){const lim=alto<=0;alto=Math.abs(alto);
  const g90=giro%180?1:0,z=largo/Math.max(w,h),W=Math.max(8,Math.round(w*z)),H=Math.max(8,Math.round(h*z)),cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d",{willReadFrequently:true});
  // x,y,w,h están medidos sobre la foto ya girada
  const iw=g90?im.height:im.width,ih=g90?im.width:im.height;c.fillStyle="#888";c.fillRect(0,0,W,H);c.translate(W/2,H/2);c.rotate(-ang);c.scale(z,z);c.translate(iw/2-x-w/2,ih/2-y-h/2);c.rotate(giro*Math.PI/180);c.imageSmoothingQuality="high";c.drawImage(im,-im.width/2,-im.height/2);
  const d=c.getImageData(0,0,W,H),a=d.data,g=new Uint8Array(W*H),K=W+1,I=new Float64Array(K*(H+1)),J=new Float64Array(K*(H+1));
  for(let i=0;i<g.length;i++){const v=.3*a[i*4]+.59*a[i*4+1]+.11*a[i*4+2];g[i]=inv?255-v:v}
  for(let r=0;r<H;r++){let s=0,t=0;for(let q=0;q<W;q++){const v=g[r*W+q];s+=v;t+=v*v;I[(r+1)*K+q+1]=I[r*K+q+1]+s;J[(r+1)*K+q+1]=J[r*K+q+1]+t}}
  // Cada punto se compara con el promedio y el contraste de su alrededor: compensa brillos y sombras
  const B=alto?Math.round(alto*1.6):Math.round(largo/45),o=new Uint8Array(W*H);
  const M=new Float32Array(W*H),D=new Float32Array(W*H),hs=new Uint32Array(256);
  for(let r=0;r<H;r++){const y0=Math.max(0,r-B),y1=Math.min(H,r+B);for(let q=0;q<W;q++){const x0=Math.max(0,q-B),x1=Math.min(W,q+B),n=(y1-y0)*(x1-x0),A=y1*K+x1,b=y0*K+x1,e=y1*K+x0,f=y0*K+x0,i=r*W+q,m=M[i]=(I[A]-I[b]-I[e]+I[f])/n;hs[Math.min(255,D[i]=Math.sqrt(Math.max(0,(J[A]-J[b]-J[e]+J[f])/n-m*m)))|0]++}}
  // El contraste mínimo sale de la propia zona: así el grano del fondo liso no se convierte en letras
  let asi=0;if(!alto)for(let i=0;i<g.length;i+=3)if(D[i]>22){const u=Math.max(-3,Math.min(3,(g[i]-M[i])/D[i]));asi+=u*u*u}
  let ac=0,pc=0;while(pc<255&&(ac+=hs[pc])<W*H*.8)pc++;const piso=alto?Math.max(14,pc*.75):14;
  for(let i=0;i<o.length;i++){const s=Math.max(D[i],piso);o[i]=255*Math.min(1,Math.max(0,1+(g[i]-M[i]+s*(alto?.35:.1))/(s*1.7)))}
  if(!lim)sinLineas(o,W,H,alto);
  for(let i=0;i<o.length;i++)a[i*4]=a[i*4+1]=a[i*4+2]=o[i];c.setTransform(1,0,0,1,0,0);c.putImageData(d,0,0);return{cv,o,W,H,z,asi}}
// Borra las líneas de la tabla, que confunden al lector
function sinLineas(o,W,H,alto){const N=W*H,b=new Uint8Array(N),L=[alto*2.6,alto*1.7];
  const osc=(i,s)=>o[i]<185||o[i-s]<185||o[i+s]<185;
  for(let r=1;r<H-1;r++)for(let q=0,i0=0;q<=W;q++)if(q===W||!osc(r*W+q,W)){if(q-i0>L[0])for(let k=i0;k<q;k++)b[r*W+k]=1;i0=q+1}
  for(let q=1;q<W-1;q++)for(let r=0,i0=0;r<=H;r++)if(r===H||!osc(r*W+q,1)){if(r-i0>L[1])for(let k=i0;k<r;k++)b[k*W+q]=1;i0=r+1}
  for(let i=0;i<N;i++)if(b[i])o[i]=255}
// Inclinación fina: la que deja los renglones más parejos
function inclinacion(o,W,H,[xa,ya,xb,yb]){const pt=[];for(let r=Math.max(0,ya|0);r<Math.min(H,yb);r++)for(let q=Math.max(0,xa|0);q<Math.min(W,xb);q+=3)if(o[r*W+q]<110)pt.push(q-W/2,r);let me=[-1,0];
  const val=a=>{const t=Math.tan(a),h=new Float64Array(H*2);for(let i=0;i<pt.length;i+=2){const y=Math.round(pt[i+1]-pt[i]*t+H/2);if(y>=0&&y<h.length)h[y]++}let s=0;for(let i=1;i<h.length;i++)s+=(h[i]-h[i-1])**2;return s};
  for(let g=-8;g<=8;g+=.5){const s=val(g*Math.PI/180);if(s>me[0])me=[s,g]}const c0=me[1];for(let g=c0-.4;g<=c0+.4;g+=.1){const s=val(g*Math.PI/180);if(s>me[0])me=[s,g]}return me[1]*Math.PI/180}
async function reconocer(cv,modo){const w=await lector();await w.setParameters({tessedit_pageseg_mode:modo,preserve_interword_spaces:"1"});const d=(await w.recognize(cv,{},{text:true,blocks:true})).data;
  return{txt:d.text,ren:(d.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines))}}
// Arma los renglones por la posición de cada palabra, aunque el lector las haya separado en columnas
function porRenglon(ren,alto){const ws=ren.flatMap(l=>l.words).filter(w=>w.confidence>20&&/[a-z0-9]/i.test(w.text)).map(w=>({t:w.text,x:w.bbox.x0,y:(w.bbox.y0+w.bbox.y1)/2})).sort((a,b)=>a.y-b.y),fi=[];
  for(const w of ws){const f=fi.find(f=>Math.abs(f.y-w.y)<alto*.62);if(f){f.w.push(w);f.y+=(w.y-f.y)/f.w.length}else fi.push({y:w.y,w:[w]})}
  return fi.sort((a,b)=>a.y-b.y).map(f=>f.w.sort((a,b)=>a.x-b.x).map(w=>w.t).join(" ")).join("\n")}
// Lee cada renglón por separado: ubica el nombre del nutriente y recorta solo su valor, sin los vecinos
const FILAS=[["Valor energetico",/energ/i],["Carbohidratos",/carboh|hidratos/i],["Azucares totales",/az[uú]c/i],["Proteinas",/prote/i],["Grasas totales",/grasas?/i],["Fibra alimentaria",/fibra/i],["Sodio",/sodio/i]];
async function porFilas(v,ren,T){const ws=ren.flatMap(l=>l.words),cen=w=>(w.bbox.y0+w.bbox.y1)/2,num=ws.filter(w=>/^\W?\d[\d.,]*\s?(g|mg|kcal|9)?$/i.test(w.text)&&w.confidence>50),fi=[],pend=[];
  for(const[n,re]of FILAS){const l=ws.filter(w=>re.test(w.text)&&w.text.length>4&&(n!=="Grasas totales"||ws.some(o=>/^total/i.test(o.text)&&Math.abs(cen(o)-cen(w))<T*.5))).filter(w=>n!=="Azucares totales"||!ws.some(o=>/a[nñ]ad/i.test(o.text)&&Math.abs(cen(o)-cen(w))<T*.5))[0];if(!l)continue;
    const der=Math.max(...ws.filter(w=>Math.abs(cen(w)-cen(l))<T*.45&&/[a-záéíóú]{3}/i.test(w.text)&&!/kcal/i.test(w.text)).map(w=>w.bbox.x1));fi.push({n,x:der,y:cen(l),x0:l.bbox.x0});const a=num.filter(w=>w.bbox.x0>der&&Math.abs(cen(w)-cen(l))<T*.6).sort((p,q)=>p.bbox.x0-q.bbox.x0)[0];if(a)pend.push((cen(a)-cen(l))/(a.bbox.x0-l.bbox.x0))}
  if(fi.length<3)return"";pend.sort((a,b)=>a-b);const m=pend[pend.length>>1]||0,o=[];
  for(const f of fi){const x=f.x+T*.3,an=v.W-x,al=T*1.36,cv=document.createElement("canvas");if(an<T*2)continue;cv.width=an+T;cv.height=al+T;const c=cv.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,cv.width,cv.height);c.save();c.beginPath();c.rect(T/2,T/2,an,al);c.clip();c.translate(T/2,T/2+al/2);c.rotate(-Math.atan(m));c.drawImage(v.cv,-x,-(f.y+m*(x-f.x0)));c.restore();o.push(f.n+" "+(await reconocer(cv,"7")).txt.replace(/\n/g," "))}
  return o.join("\n")}
// Junta varias lecturas de la misma tabla: gana la combinación más repetida que además cierra con las calorías
// Controles que trae la misma etiqueta: el % de valor diario y los kJ. Referencias del rótulo argentino
const VDR={k:2000,p:75,c:300,f:55},CAMPOS=["k","p","c","f"];
function consenso(lec){const gs=lec.map(l=>l.g).filter(x=>x!=null),gm=[...gs].sort((a,b)=>gs.filter(x=>x===b).length-gs.filter(x=>x===a).length)[0];lec=lec.filter(l=>l.g==null||l.g===gm);
  const P=q=>{const m=new Map();lec.forEach(l=>l.cd[q].forEach(([v,s])=>m.set(v,(m.get(v)||0)+Math.exp(-s*12))));return[...m].sort((a,b)=>b[1]-a[1]).slice(0,8)},L=CAMPOS.map(P);if(L.slice(0,3).some(x=>!x.length))return null;
  const mv=(q,min)=>{const m=new Map();lec.forEach(l=>l[q]!=null&&m.set(l[q],(m.get(l[q])||0)+1));for(const v of[...m.keys()])if(q!=="so"&&m.has(v/10)&&v%1===0){m.set(v/10,m.get(v/10)+m.get(v));m.delete(v)}const x=[...m].sort((a,b)=>b[1]-a[1])[0];return x&&x[1]>=min?x[0]:null},g=mv("g",1);
  // Coincidencia con % VD (o kJ): cuántas lecturas lo confirman
  const vds=Object.fromEntries(CAMPOS.map(q=>[q,lec.map(l=>l.vd[q]).filter(x=>x!=null)])),kjs=lec.map(l=>l.kj).filter(Boolean),conf=(q,v)=>{let n=vds[q].filter(x=>Math.abs(v/VDR[q]*100-x)<=.75).length;if(q==="k")n+=kjs.filter(x=>Math.abs(x/4.184-v)<=Math.max(1.2,v*.012)).length;return n};
  const pt=L.map((l,j)=>{const q=CAMPOS[j],T=vds[q].length+(q==="k"?kjs.length:0);return l.map(([v,w])=>{const n=conf(q,v),dec=v%1===0&&l.some(([d,x])=>d%1&&Math.abs(d-v)<1&&x>.3);return{v,w,n,s:.35*(1-w/l[0][1])-(T?.14*n/T:0)+(dec?.1:0)}})});
  const tod=[];for(const K of pt[0])for(const A of pt[1])for(const B of pt[2])for(const C0 of[...pt[3],null]){const kv=K.v,pv=A.v,cv=B.v,C=C0||{v:Math.round((kv-4*pv-4*cv)/.9)/10,w:0,n:0,s:.42},fv=C.v;if(fv<0)continue;if(kv<5&&g>30||g&&(pv+cv+fv>g*1.03||kv>g*9.3))continue;const err=Math.abs(4*pv+4*cv+9*fv-kv)/Math.max(kv,20);tod.push({s:(err<.1?err*.6:.05+err*2)+K.s+A.s+B.s+C.s,err,k:K,p:A,c:B,f:C})}
  if(!tod.length)return null;tod.sort((a,b)=>a.s-b.s);const x=tod[0],duda=[];
  // Un valor queda firme si lo confirma su % VD o se repitió en lecturas distintas, y ningún otro valor posible compite
  for(const q of CAMPOS){const u=x[q],y=tod.find(o=>Math.abs(o[q].v-u.v)>Math.max(.05,u.v*.012)),firme=u.n>=1&&u.w>.5||u.w>1.9;window.RIV?.(q,u,y&&{...y[q],gap:y.s-x.s,o:CAMPOS.map(z=>y[z].v)});if(!firme||y&&y.s-x.s<.045)duda.push(q)}
  // Si los otros tres están firmes, las calorías alcanzan para confirmar el que falta
  const R={k:x.k.v,p:x.p.v,c:x.c.v,f:x.f.v};if(duda.length===1&&duda[0]!=="k"){const q=duda[0],m={p:4,c:4,f:9},e=(R.k-CAMPOS.slice(1).reduce((a,z)=>a+(z===q?0:m[z]*R[z]),0))/m[q],o=L[CAMPOS.indexOf(q)].filter(([v,w])=>w>.12&&Math.abs(v-e)<=Math.max(.13,e*.02)).sort((a,b)=>Math.abs(a[0]-e)-Math.abs(b[0]-e))[0];const tol=q==="f"?.3:.7,otro=o&&L[CAMPOS.indexOf(q)].some(([v,w])=>w>.12&&v!==o[0]&&Math.abs(v-e)<tol&&(v%1||!(o[0]%1)));if(o&&!otro){R[q]=o[0];duda.length=0}}
  if(x.err>.13)CAMPOS.forEach(q=>x[q].n||duda.includes(q)||duda.push(q));if(!g)duda.unshift("g");
  const az=mv("az",2),fv=lec.map(l=>l.vd.fi).filter(x=>x!=null),fok=v=>fv.some(x=>Math.abs(v/25*100-x)<=1);let fi=mv("fi",2);if(fi!=null&&fv.length&&!fok(fi))fi=fok(fi/10)?fi/10:null;return{g,...R,az:az!=null&&az<=R.c?az:null,fi:g&&fi>g?null:fi,so:mv("so",2),nu:mv("nu",1),n:4,duda,ok:!duda.length}}
async function leerFoto(file,avisa=()=>{}){const url=URL.createObjectURL(file);let best={g:null,k:null,p:null,c:null,f:null,fi:null,az:null,so:null,nu:null,n:0,ok:false};
  const suma=t=>{const r=leerTabla(t);r.txt=t;if(r.n+(r.ok?1:0)+(r.g?.5:0)>best.n+(best.ok?1:0)+(best.g?.5:0))best=r;return best.ok};
  try{const im=new Image();im.src=url;await im.decode();await lector();
    const osc=zona(im,{},1500,false).asi>0;
    // 1. Ubicar la tabla en la foto, con letras oscuras o claras; si no aparece, probar con la foto de costado
    let sitio=null;const prueba=async(giro,inv,L)=>{const v=zona(im,giro%180?{w:im.height,h:im.width,giro}:{giro},L,inv),{txt,ren}=await reconocer(v.cv,"11"),k=ren.filter(l=>CLAVE.test(l.text)&&l.bbox.x1-l.bbox.x0>(l.bbox.y1-l.bbox.y0)*1.5);if(k.length>=2&&(!sitio||k.length>sitio.k.length))sitio={k,giro,inv,z:v.z,W:v.W,H:v.H};if(k.length>=3)suma(txt);return k.length>=4};
    avisa("Buscando la tabla");
    for(const[gi,iv,L]of[[0,osc,1500],[0,!osc,1500],[90,osc,1500],[270,osc,1500],[0,osc,2300],[0,!osc,2300],[90,!osc,1500],[270,!osc,1500]]){if(sitio&&(gi||L>1500))break;if(await prueba(gi,iv,L))break}
    // 2. Recortar solo esa zona, enderezarla y leerla en grande
    let img=null;if(sitio){avisa("Leyendo los valores");const{k,giro,inv,z}=sitio,med=a=>a.sort((p,q)=>p-q)[a.length>>1],al=med(k.map(l=>med(l.words.map(w=>w.bbox.y1-w.bbox.y0)))),la=k.flatMap(l=>l.words.filter(w=>CLAVE.test(w.text))),x0=Math.min(...la.map(w=>w.bbox.x0)),y0=Math.min(...k.map(l=>l.bbox.y0)),y1=Math.max(...k.map(l=>l.bbox.y1)),an=Math.max(...k.map(l=>l.bbox.x1))-x0;
      const X=Math.max(0,x0-al*1.2),Y=Math.max(0,y0-al*4),X1=Math.min(sitio.W,x0+Math.max(an*1.25,al*22)),Y1=Math.min(sitio.H,y1+al*(k.some(l=>/sodio/i.test(l.text))?1.5:4)),caja={x:X/z,y:Y/z,w:(X1-X)/z,h:(Y1-Y)/z,giro},lec=[];
      const chico=zona(im,caja,Math.max(caja.w,caja.h)*16*z/al,inv,-16),u=chico.z/z,ang=inclinacion(chico.o,chico.W,chico.H,[(x0-X)*u,(y0-Y)*u,(x0-X+Math.max(an*1.15,al*18))*u,(y1-Y)*u]),esc=al/z;
      fin:for(const T of[30,40,34,48])for(const modo of T===30||T===40?["6","11","4"]:["11","6"]){if(T===34&&modo==="11"&&!lec.some(l=>l.g)){const m=Math.min(caja.y,al*4/z);caja.y-=m;caja.h+=m}const L=Math.min(3000,Math.max(caja.w,caja.h)*T/esc),v=zona(im,{...caja,ang},L,inv,T),{txt,ren}=await reconocer(v.cv,modo);img=v.cv;const por=porRenglon(ren,T),a=leerTabla(por),b=leerTabla(txt);suma(por);suma(txt);lec.push(a.n>=b.n?a:b);
        let c=consenso(lec);if(c)best=c;if(c?.ok&&lec.length>1)break fin;
        if(modo==="11"){const s=await porFilas(v,ren,T);if(s){const y=leerTabla(s);y.g=null;y.nu=null;lec.push(y);c=consenso(lec);if(c)best=c;if(c?.ok)break fin}}}}
    else{const v=zona(im,{},1900,osc);suma((await reconocer(v.cv,"6")).txt)}
    if(img)best.img=img.toDataURL("image/png");if(!best.duda){best.duda=["g","k","p","c","f"];best.p=best.c=best.f=best.fi=best.az=best.so=null}if(best.duda.length)best.ok=false;return best}finally{URL.revokeObjectURL(url)}}
