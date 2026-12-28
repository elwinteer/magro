// LECTURA DE ETIQUETAS: el texto se reconoce en el teléfono; la foto no se envía a ningún lado.
const plano=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
// Interpreta el texto de una tabla nutricional. Devuelve {g,k,p,c,f,n,ok}; null en lo que no encuentra.
function leerTabla(txt){
  const ls=plano(txt).split("\n").map(l=>l.replace(/(\d)\s*[,.]\s*(\d)/g,"$1.$2").replace(/\bo([.,]\d)/g,"0$1").replace(/(^|[^\d.])0(\d)/g,(_,x,y)=>x+"0."+y).replace(/\b[ol]\s?g\b/g,"0 g").trim()).filter(Boolean),all=ls.join("\n");
  const pm=all.match(/porcion(?!es)[^\d\n]{0,25}(\d+(?:\.\d+)?)\s*(?:g|ml|cm3|cc|9)?\b/);let por=pm?+pm[1]:null;if(por!=null&&(por<2||por>1000))por=null;
  const h=ls.find(l=>/100\s*(g|ml|9)\b/.test(l)&&!/energ|proteina|carboh|grasa/.test(l)),dos=!!h&&/porcion/.test(h),solo100=!!h&&!dos&&!por;
  const DEF={k:/valor\s*energ|energetico|energia|calorias/,c:/carbohidr|hidratos|glucidos/,p:/prote[i1l]n/,f:/grasas?\s*tot|lipidos|grasa total/},vals={};
  for(const q in DEF){let i=ls.findIndex(l=>DEF[q].test(l));if(i<0&&q==="f")i=ls.findIndex(l=>/^\W*grasas?\b/.test(l)&&!/satur|trans|insat/.test(l));if(i<0)continue;
    const get=l=>{const o=[],t=l.replace(/\d+(?:\.\d+)?\s*(?:%|kj|k\)|ki\b)/g," ");
      if(q==="k"){for(const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(?:kcal|cal|kca)/g))o.push({v:+m[1],u:1});if(!o.length)for(const m of t.matchAll(/\d+(?:\.\d+)?/g))o.push({v:+m[0],u:0})}
      else{for(const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(g\b)?/g))o.push({v:+m[1],u:!!m[2]});const g=o.filter(x=>x.u);if(g.length>1||(g.length&&!dos))return g}
      return o};
    let v=get(ls[i].slice(ls[i].search(DEF[q])));if(!v.length&&ls[i+1]&&!Object.values(DEF).some(d=>d.test(ls[i+1])))v=get(ls[i+1]);if(v.length)vals[q]=v}
  // Datos opcionales: se toman de la misma columna; ante la duda quedan vacíos
  const extra=(re,mg)=>{const l=ls.find(l=>re.test(l));if(!l)return null;const t=l.slice(l.search(re)).replace(/\d+(?:\.\d+)?\s*%/g," "),o=[...t.matchAll(mg?/(\d+(?:\.\d+)?)\s*(mg|g)?\b/g:/(\d+(?:\.\d+)?)\s*(g)?\b/g)].map(m=>({v:+m[1]*(mg&&m[2]==="g"?1000:1),u:m[2]})),u=o.filter(x=>x.u);return(u.length?u:o).map(x=>x.v)};
  // Columna: 0 o 1 cuando hay "por 100 g" y "por porción"
  let col=0,g=por;
  if(dos){const c100=h.search(/100\s*(g|ml|9)\b/)<h.search(/porcion/)?0:1;if(por&&vals.k?.length>1){col=1-c100}else{col=c100;g=100}}
  else if(solo100||(!por&&h))g=100;
  const at=q=>vals[q]?(vals[q][col]??vals[q][0]):null;
  // Con dos columnas, cada valor debe guardar la proporción de la porción con el de al lado
  const cruz=(q,v)=>{const o=dos&&por&&vals[q]?.length>1?vals[q][1-col]:null;if(!o||v==null)return 0;const esp=g===100?v*por/100:v*100/por,d=Math.min(...[o.v,o.v/10].map((y,i)=>Math.abs(y-esp)/Math.max(y,esp,.5)+i*.03));return d<.12?d*.2:.3};
  // Errores típicos: "12 g" leído como "129" y comas perdidas. Se elige la combinación que cierra con las calorías.
  const cand=x=>{if(!x)return[[null,0]];const s=String(x.v);if(!x.u&&/\.\d9$/.test(s))return[[+s.slice(0,-1),0],[x.v,.02]];const o=[[x.v,0]];if(!x.u&&/^\d+(\.\d+)?9$/.test(s)&&s.length>1)o.push([+s.slice(0,-1),.02]);if(!s.includes(".")&&s.length>1){o.push([x.v/10,.06]);if(!x.u&&s.endsWith("9")&&s.length>2)o.push([+s.slice(0,-1)/10,.08])}return o};
  const K=at("k")?.v??null,A=at("p"),B=at("c"),C=at("f");let best=null;const tod=[];
  for(const [p,a] of cand(A))for(const [c,b] of cand(B))for(const [f,d] of cand(C)){const e=4*(p||0)+4*(c||0)+9*(f||0),mal=(g&&(p||0)+(c||0)+(f||0)>g*1.03)?5:0,err=K?Math.abs(e-K)/Math.max(K,20):0,s=(err<.12?err*.1:err)+a+b+d+mal+cruz("p",p)+cruz("c",c)+cruz("f",f);tod.push({s,p,c,f});if(!best||s<best.s)best={s,p,c,f,err}}
  const ex=(re,mg)=>{const v=extra(re,mg);if(!v?.length||dos&&v.length<2)return null;const x=v[dos?col:0];return mg?x:g&&x>g?null:x},fi=ex(/fibra/),az=ex(/azucares(?!\s*anad)/),so=ex(/sodio/,1),um=all.match(/porcion(?!es)[^\n(]*\(\s*(\d+(?:\.\d+)?)\s*(?!g\b|ml\b|plato|taza|vaso|cuchar)[a-z]/),nu=um&&g===por?+um[1]:null;
  const n=[K,best.p,best.c,best.f].filter(x=>x!=null).length;return{g,k:K,p:best.p,c:best.c,f:best.f,fi,az:az!=null&&best.c!=null&&az>best.c?null:az,so,nu,n,ok:n===4&&best.err<.2&&best.s<.3&&!!g&&!tod.some(x=>x.s<best.s+.025&&["p","c","f"].some(q=>Math.abs(x[q]-best[q])>1))}}

let ocrW=null;
const lector=()=>ocrW||=(async()=>{if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="ocr/tesseract.min.js";s.onload=ok;s.onerror=no;document.head.append(s)});
  const u=new URL("ocr/",location.href).href;return Tesseract.createWorker("spa",1,{workerPath:u+"worker.min.js",corePath:u+"tesseract-core-simd-lstm.wasm.js",langPath:u,workerBlobURL:false})})().catch(e=>{ocrW=null;throw e});
// Escala, pasa a gris y compensa sombras comparando cada punto con el brillo de su zona
async function preparar(file){const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();
  const z=Math.min(3,1900/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*z),h=Math.round(im.naturalHeight*z),cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,w,h);
  const d=x.getImageData(0,0,w,h),a=d.data,gr=new Uint8Array(w*h),I=new Float64Array((w+1)*(h+1));
  for(let i=0;i<gr.length;i++)gr[i]=.3*a[i*4]+.59*a[i*4+1]+.11*a[i*4+2];
  for(let r=0;r<h;r++){let s=0;for(let c=0;c<w;c++){s+=gr[r*w+c];I[(r+1)*(w+1)+c+1]=I[r*(w+1)+c+1]+s}}
  let tot=I[I.length-1]/gr.length;const inv=tot<105,B=Math.round(Math.max(w,h)/28);
  for(let r=0;r<h;r++){const y0=Math.max(0,r-B),y1=Math.min(h,r+B);for(let c=0;c<w;c++){const x0=Math.max(0,c-B),x1=Math.min(w,c+B),m=(I[y1*(w+1)+x1]-I[y0*(w+1)+x1]-I[y1*(w+1)+x0]+I[y0*(w+1)+x0])/((y1-y0)*(x1-x0));
    let v=inv?255-(gr[r*w+c]-m)*1.9-20:gr[r*w+c]/Math.max(m,1)*235;if(!inv)v=(v-128)*1.5+138;const i=(r*w+c)*4;a[i]=a[i+1]=a[i+2]=v}}
  x.putImageData(d,0,0);return cv}finally{URL.revokeObjectURL(url)}}
async function leerFoto(file){const cv=await preparar(file),w=await lector();let best=null;
  for(const m of["6","4","11"]){await w.setParameters({tessedit_pageseg_mode:m,preserve_interword_spaces:"1"});const t=(await w.recognize(cv)).data.text,r=leerTabla(t);r.txt=t;if(!best||r.n+(r.ok?1:0)>best.n+(best.ok?1:0))best=r;if(best.ok)break}
  return best}
