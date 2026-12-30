const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const KEY="magro-v1",DEF={v:4,meta:105,kcal:2350,hace:[1,1,1,1,1],pref:{},alto:0,edad:0,sexo:"",act:1.45,corte:8,maxkg:10,log:{},mine:[],have:[],peso:{},rut:{},barra:2,discos:[{kg:2.5,c:4},{kg:5,c:4}],desc:90,grad:true,lento:{},ses:{},enc:null,rinde:{},modo:"cocido",agua:{},aguaMeta:2000,combos:[],uni:{},bk:"",bkNo:"",train:{},exs:[]};
let S=structuredClone(DEF);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const num=v=>{const n=parseFloat(String(v??"").replace(",","."));return isFinite(n)&&n>=0?n:null};
const R=Math.round,fmt=(n,d=1)=>(+(+n).toFixed(d)).toLocaleString("es-AR");
const isObj=o=>o&&typeof o==="object"&&!Array.isArray(o);
function load(d){if(!isObj(d)||!isObj(d.log))throw 0;const o={...structuredClone(DEF),...d};
  for(const k in DEF)if(Array.isArray(DEF[k])!==Array.isArray(o[k])||typeof DEF[k]!==typeof o[k])o[k]=structuredClone(DEF[k]);return o}
let danado=false;try{const t=localStorage.getItem(KEY);if(t)try{S=load(JSON.parse(t))}catch(e){danado=true;localStorage.setItem(KEY+"-recuperar-"+Date.now(),t)}}catch(e){}
// Versión 2: rutinas sin ejercicios de pierna (siguen disponibles para agregar)
if((S.v||1)<2){for(const q in S.rut)S.rut[q]=S.rut[q].filter(i=>!["goblet","rumano","zanc","bulgara","rumano1","sentlibre"].includes(i));for(const q in S.rut)if(!S.rut[q].length)delete S.rut[q];S.v=2}
// Versión 3: rutinas nuevas con prioridad en brazos y hombros
if(S.v<3){S.rut={};S.v=3}
// Versión 4: discos cargados de antemano (se corrigen en Mis pesos)
if(S.v<4){if(!S.discos.length){S.discos=[{kg:2.5,c:4},{kg:5,c:4}];S.barra||=2}S.v=4}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("No se pudo guardar en el teléfono")}};
let tt;function toast(m,deshacer){const t=$("#toast");t.textContent=m;t.classList.toggle("act",!!deshacer);if(deshacer){const b=document.createElement("button");b.textContent="Deshacer";b.onclick=()=>{t.classList.remove("on","act");deshacer()};t.append(b)}t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on","act"),deshacer?6000:2000)}
// Borra y ofrece volver atrás
function borrar(f,m){const a=JSON.stringify(S);f();save();toast(m,()=>{S=load(JSON.parse(a));save();render();toast("Recuperado")})}

// Días y momentos
const MOM=["Desayuno","Almuerzo","Merienda","Cena","Aperitivo"];
// Comida que corresponde a esta hora. Aprende: si a esta hora se suele registrar otra, usa esa.
const nowMom=()=>{const h=new Date().getHours(),v=[0,0,0,0,0];for(let i=1;i<=21;i++)new Set((S.log[key(shift(today(),-i))]||[]).filter(e=>e.h!=null&&Math.min(Math.abs(e.h-h),24-Math.abs(e.h-h))<=1).map(e=>e.m)).forEach(m=>v[m]++);
  const mx=Math.max(...v);if(mx>=2)return v.indexOf(mx);return h<S.corte||h<5?4:h<12?0:h<16?1:h<20?2:3};
const order=()=>S.corte>=5?[0,1,2,3,4]:[4,0,1,2,3];
const today=()=>{const d=new Date(Date.now()-S.corte*36e5);return new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)};
const shift=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
let tab="hoy",off=0,routine=null,mom=0;
const curKey=()=>key(shift(today(),off));
const sum=a=>a.reduce((t,i)=>({k:t.k+(+i.k||0),p:t.p+(+i.p||0),c:t.c+(+i.c||0),f:t.f+(+i.f||0)}),{k:0,p:0,c:0,f:0});
const ofIng=m=>sum(Object.entries(m).map(([i,g])=>{const [,k,p,c,f]=ING[i];return{k:k*g/100,p:p*g/100,c:c*g/100,f:f*g/100}}));
const recipes=RECIPES.map(([n,m,prep,v])=>({n,m,prep,v,...ofIng(m),u:"plato",g:R(Object.values(m).reduce((a,b)=>a+b,0))}));
const total=()=>sum(S.log[key(today())]||[]);
function put(items,day=curKey(),m=mom){(S.log[day]||=[]).push(...items.map(i=>({...i,m,h:day===key(today())?new Date().getHours():undefined})));save()}
const EXT=["fi","az","so"],esc3=(f,z)=>Object.fromEntries(EXT.filter(x=>f[x]!=null).map(x=>[x,f[x]*z]));
const extTxt=o=>[["fi","Fibra","g"],["az","Azúcares","g"],["so","Sodio","mg"]].filter(([x])=>o[x]!=null).map(([x,n,u])=>`${n} ${fmt(o[x],u==="g"?1:0)} ${u}`).join(" · ");
const n2=v=>Math.round(v*100)/100,porNombre=new Map(FOODS.map(f=>[f.n,f])),fromLog=i=>i.food===1?porNombre.get(i.n):i.food;
const entry=(f,q,d,x={})=>({n:f.n,d,k:n2(f.k*q),p:n2(f.p*q),c:n2((f.c||0)*q),f:n2((f.f||0)*q),...Object.fromEntries(Object.entries(esc3(f,q)).map(([a,v])=>[a,n2(v)])),q:Math.round(q*1e4)/1e4,food:porNombre.get(f.n)===f?1:{...f,ing:undefined,own:undefined},...x});
// ed: registro que se está corrigiendo; sin ed, es uno nuevo
function commit(e,ed){if(e.k>4000&&!confirm(`Son ${fmt(R(e.k))} kcal en un solo registro. ¿Es correcto?`))return;if(ed){S.log[ed.day][ed.n]={...e,m:mom,h:S.log[ed.day][ed.n]?.h};save()}else put([e]);anotado()}

// Búsqueda: primero lo que empieza igual, después el nombre y por último los sinónimos
function find(list,q){const w=norm(q).split(/\s+/).filter(Boolean),j=w.join(" ");return list.map((f,i)=>{const n=norm(f.n),a=n+" "+norm(f.al||"");if(!w.every(x=>a.includes(x)))return null;return[f,(n.startsWith(j)?0:n.split(/[ ,]+/).some(x=>x.startsWith(w[0]))?1:n.includes(w[0])?2:3)*1e6+i]}).filter(Boolean).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
// Productos argentinos incluidos en la app: [código, nombre, gramos por porción (0 = sin dato), kcal, prot, carb, grasas por 100 g]
let prods=null,prodP=null,prodIdx=[];
// Permite encontrar "Tallarín" o "Penne" buscando "fideos"
const ALIAS={fideos:"fideos pasta",fresca:"fideos pasta fresca",rellena:"pasta rellena",integral:"arroz",legumbres:"legumbres"};
const loadProds=()=>prodP||=fetch("productos.json").then(r=>r.ok?r.json():[]).then(a=>{prods=Array.isArray(a)?a:[];prodIdx=prods.map(p=>({n:p[1],al:ALIAS[tipo(fromProd(p))]||"",p}));return prods}).catch(()=>{prodP=null;return[]});
const uSrv=(t,g)=>{const m=String(t||"").match(/(\d+(?:[.,]\d+)?)\s*(?:unidad|galletit|u\b|un\b|rebanad|feta|bombon|alfajor|barrita|tostad|rodaja|caramelo|bizcoch)/i),n=m&&num(m[1]);return n&&g?g/n:0};
const fromProd=([,n,s,k,p,c,f,tags,x,un,cg])=>{const g=s||100,z=g/100;return{n,u:"porción",g,k:k*z,p:p*z,c:c*z,f:f*z,src:1,tags:tags||"",...(cg?{cg}:{}),...Object.fromEntries(EXT.map((e,i)=>[e,x?.[i]]).filter(e=>e[1]!=null).map(([e,v])=>[e,v*z])),...(un&&s?{uw:s/un}:{})}};

// HOY
// Reparto orientativo: 30 % de las calorías en grasas y el resto, descontada la proteína, en carbohidratos
const refF=()=>R(S.kcal*.3/9),refC=()=>Math.max(50,R((S.kcal*.7-S.meta*4)/4));
const item=(i,a,right)=>`<button class="it" ${a}><span><b>${esc(i.n)}</b><span class="mu">${esc(i.d)}</span></span><span class="r num">${right??`${fmt(R(i.k))}<br><span class="mu">${R(i.p)} g prot.</span>`}</span></button>`;
const bkDue=()=>{const t=key(today()),n=Object.keys(S.log).length;return n>=7&&(!S.bk||S.bk<key(shift(today(),-14)))&&(!S.bkNo||S.bkNo<=t)};
async function exportar(){const n=`magro-${key(new Date())}.json`,ant=S.bk;S.bk=key(today());const f=new File([JSON.stringify(S)],n,{type:"application/json"});
  if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});save();render();return}catch(e){if(e.name==="AbortError"){S.bk=ant;return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);save();render()}
// PROGRESO
function week(from){const a=[];for(let i=0;i<7;i++){const k=key(shift(today(),-from-i));a.unshift({k,t:S.log[k]?.length?sum(S.log[k]):null,tr:Object.values(S.train[k]||{}).some(x=>x.length)})}let w=a.filter(x=>x.t);if(!from&&w.length>1)w=w.filter(x=>x.k!==key(today()));
  return{a,n:w.length,p:w.length?w.reduce((s,x)=>s+x.t.p,0)/w.length:0,k:w.length?w.reduce((s,x)=>s+x.t.k,0)/w.length:0,ok:w.filter(x=>R(x.t.p)>=S.meta).length,tr:a.filter(x=>x.tr).length}}
const dl=k=>{const [y,m,d]=k.split("-");return `${+d}/${+m}`};
function line(pts,un){if(pts.length<2)return `<p class="mu" style="margin-top:8px">El gráfico aparece a partir de dos registros.</p>`;
  pts=pts.slice(-30);const T=pts.map(p=>+new Date(p.d+"T12:00")),v=pts.map(p=>p.v),a=Math.min(...v),b=Math.max(...v),pad=Math.max((b-a)*.25,.5),x=i=>8+(T[i]-T[0])/(T.at(-1)-T[0])*270,y=n=>96-(n-a+pad)/(b-a+2*pad)*84,z=pts.length-1;
  return `<svg class="ch num" viewBox="0 0 330 118" role="img" aria-label="Evolución"><path d="M8 96H278" stroke="#2b3453"/><polyline points="${pts.map((p,i)=>x(i)+","+y(p.v)).join(" ")}" fill="none" stroke="#ffc98a" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(z)}" cy="${y(v[z])}" r="4" fill="#fff6e2"/><text x="${x(z)+8}" y="${y(v[z])+4}" style="fill:#fff">${fmt(v[z])} ${un}</text><text x="8" y="112">${dl(pts[0].d)}</text><text x="278" y="112" text-anchor="end">${dl(pts[z].d)}</text></svg>`}
const avgW=(a,b)=>{const v=[];for(let i=a;i<b;i++){const x=S.peso[key(shift(today(),-i))];if(x)v.push(x)}return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
// Un formulario se abre dentro de una pantalla; las pantallas están en pantallas.js
let cam=null;const stop=()=>{if(cam){const c=cam;cam=null;c.reset()}};
// Una sola cámara a la vez. iOS la puede dejar en negro al volver de otra app: se suelta al salir, se retoma al volver y se reinicia si no llega imagen
let tibia=null;const enfria=()=>{if(tibia){clearTimeout(tibia.t);tibia.s.getTracks().forEach(t=>t.stop());tibia=null}};document.addEventListener("visibilitychange",()=>document.hidden&&enfria());addEventListener("pagehide",enfria);
function camara(v,o){let st=null,id=0,vez=0;const suelta=()=>{id++;st?.getTracks().forEach(t=>t.stop());st=null;v.srcObject=null;if(o.luz)o.luz.hidden=true},
  me={reset(){document.removeEventListener("visibilitychange",vis);removeEventListener("pagehide",suelta);const s=me.listo()&&!document.hidden?st:null;if(s){enfria();id++;st=null;v.srcObject=null;tibia={s,t:setTimeout(enfria,1e4)}}else suelta()},listo:()=>!!st&&v.videoWidth>0&&!me.negro,negro:false},vis=()=>{if(document.hidden)suelta();else if(cam===me&&!st){vez=0;abre()}},
  cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});cv.width=cv.height=16;
  const vacia=()=>{if(!v.videoWidth)return true;cx.drawImage(v,0,0,16,16);const d=cx.getImageData(0,0,16,16).data;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>9)return false;return true},
  otra=()=>{suelta();if(cam!==me)return;vez++;if(vez===3)o.falla();setTimeout(()=>cam===me&&!st&&!document.hidden&&abre(),vez<3?350*vez:1800)};
  async function abre(){const n=++id;let s=null;if(tibia){clearTimeout(tibia.t);s=tibia.s;tibia=null;const k=s.getVideoTracks()[0];if(k.readyState!=="live"||k.muted){k.stop();s=null}}if(!s)try{s=await navigator.mediaDevices.getUserMedia({video:vez%2?{facingMode:"environment"}:{facingMode:"environment",width:{ideal:o.ancho},height:{ideal:o.alto}}})}catch(e){if(n!==id||cam!==me)return;if(e.name==="NotAllowedError"||e.name==="NotFoundError"){stop();return o.falla(e.name)}return otra()}
    if(n!==id||cam!==me||!v.isConnected||v.closest(".vieja")){s.getTracks().forEach(t=>t.stop());return}
    st=s;me.negro=true;v.srcObject=s;const tr=s.getVideoTracks()[0];tr.onended=()=>n===id&&otra();try{await v.play()}catch(e){}if(n!==id)return;
    if(o.luz&&tr.getCapabilities?.().torch){let on=false;o.luz.hidden=false;o.luz.textContent="Encender linterna";o.luz.onclick=async()=>{try{await tr.applyConstraints({advanced:[{torch:!on}]});on=!on;o.luz.textContent=on?"Apagar linterna":"Encender linterna"}catch(e){o.luz.hidden=true}}}
    const t0=Date.now(),tick=()=>{if(n!==id||cam!==me)return;if(!v.isConnected)return stop();if(me.negro){if(!vacia()){me.negro=false;vez=0;o.anda?.()}else if(Date.now()-t0>3000)return otra()}if(!me.negro)o.cuadro?.(me);setTimeout(tick,150)};tick()}
  stop();cam=me;document.addEventListener("visibilitychange",vis);addEventListener("pagehide",suelta);if(navigator.mediaDevices?.getUserMedia)abre();else{stop();o.falla()}}
// Nitidez de una toma: cuánto cambian los puntos vecinos en el centro de la imagen
function nitidez(c){const w=420,h=Math.round(w*c.height/c.width),k=document.createElement("canvas");k.width=w;k.height=h;const x=k.getContext("2d",{willReadFrequently:true});x.drawImage(c,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let s=0;for(let r=h*.2|0;r<h*.8;r++)for(let q=w*.15|0;q<w*.85;q++){const i=(r*w+q)*4+1,l=4*d[i]-d[i-4]-d[i+4]-d[i-w*4]-d[i+w*4];s+=l*l}return s}
const carga1=src=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)});
// Una sola cámara para todo: reconoce el código de barras sola (si conCodigo) y con el botón lee la tabla. No usa la de iOS, que se traba con "Repetir"
function sacaFoto(usa,galeria,conCodigo,pl){if($(".foto"))return;const d=document.createElement("div");d.className="foto";d.innerHTML=`<video playsinline muted autoplay></video><button class="fx" aria-label="Cerrar">${ico("x",26,2)}</button><p role="status">Abriendo la cámara</p><div><button class="tx" data-g>Fototeca</button><button class="obt" aria-label="Sacar foto" disabled></button><button class="tx" data-l hidden></button></div>${conCodigo?`<div class="dos"><button class="tx" data-p>Es un plato</button><button class="tx" data-n>Escribir código</button></div>`:""}`;document.body.append(d);
  const v=d.querySelector("video"),p=d.querySelector("p"),b=d.querySelector(".obt"),fin=()=>{stop();d.remove()},dice=conCodigo?"Apuntar al código de barras, o sacar foto de la tabla nutricional":pl?"Que entre todo el plato, con un cubierto al lado":"Centrar la tabla nutricional";let ocupada=false,ref=0,lee=null,prev="";
  d.querySelector(".fx").onclick=fin;d.querySelector("[data-g]").onclick=()=>{fin();galeria()};if(conCodigo){d.querySelector("[data-n]").onclick=()=>{fin();numero()};d.querySelector("[data-p]").onclick=()=>{fin();plato()}}
  b.onclick=async()=>{if(ocupada)return;ocupada=true;b.disabled=true;p.textContent="Sin mover";for(let i=0;i<60&&!cam?.listo()&&d.isConnected;i++)await new Promise(r=>setTimeout(r,100));let me=null,mj=-1;
    // Varias tomas seguidas y se queda con la más nítida
    const t0=Date.now();while(cam?.listo()&&Date.now()-t0<1800){const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);const n=nitidez(c);if(n>mj){if(me)me.width=0;me=c;mj=n}else c.width=0;if(mj>=ref*.85&&Date.now()-t0>250)break;await new Promise(r=>setTimeout(r,70))}
    if(!d.isConnected)return;if(!me){ocupada=false;p.textContent="La cámara está tardando. Se sigue intentando; también se puede elegir una foto de la Fototeca.";b.disabled=!cam?.listo();return}me.toBlob(x=>{fin();if(x)usa(x);else toast("No se pudo tomar la foto")},"image/jpeg",.93)};
  if(conCodigo)(window.ZXing?Promise.resolve():carga1("zxing.js")).then(()=>{const F=ZXing.BarcodeFormat,rd=new ZXing.MultiFormatReader(),cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});rd.setHints(new Map([[ZXing.DecodeHintType.POSSIBLE_FORMATS,[F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E]],[ZXing.DecodeHintType.TRY_HARDER,true]]));
    lee=()=>{const k=Math.min(1,1000/v.videoWidth);cv.width=v.videoWidth*k;cv.height=v.videoHeight*k;cx.drawImage(v,0,0,cv.width,cv.height);try{return rd.decodeWithState(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv)))).getText()}catch(e){return""}}}).catch(()=>{});
  camara(v,{ancho:2560,alto:1920,luz:d.querySelector("[data-l]"),anda(){p.textContent=dice;b.disabled=false},cuadro(){if(ocupada||!v.videoWidth)return;const m=document.createElement("canvas");m.width=420;m.height=Math.round(420*v.videoHeight/v.videoWidth);m.getContext("2d",{willReadFrequently:true}).drawImage(v,0,0,m.width,m.height);ref=Math.max(ref*.97,nitidez(m));if(!lee)return;const c=lee();if(c&&c===prev){fin();navigator.vibrate?.(40);byCode(c)}else if(c)prev=c},
    falla(m){b.disabled=true;p.textContent=m==="NotAllowedError"?"Falta el permiso de la cámara. También se puede elegir una foto de la Fototeca.":cam?"La cámara está tardando. Se sigue intentando; también se puede elegir una foto de la Fototeca.":"No se pudo usar la cámara. Elegir una foto de la Fototeca."}})}
const plu=(u,n)=>n===1||n<1?u:/[aeiou]$/.test(u)?u+"s":u.replace(/ón$/,"on").replace(/z$/,"c")+"es";
const porTxt=f=>`1 ${f.u}${f.g?` (${fmt(f.g)} g)`:""}`;
function history(){const m=new Map();Object.keys(S.log).sort().forEach(d=>S.log[d].forEach(i=>{const fd=fromLog(i);if(!fd)return;const x=m.get(i.n)||{f:fd,n:0};x.n++;x.f=fd;m.delete(i.n);m.set(i.n,x)}));return[...m.values()]}
function drawList(el,fs,empty){el.innerHTML=fs.map((f,i)=>item({n:f.n,d:porTxt(f),p:f.p,k:f.k,c:f.c||0,f:f.f||0},`data-i="${i}"`)).join("")||`<p class="mu" style="margin-top:16px">${empty}</p>`;el.onclick=e=>{const b=e.target.closest("[data-i]");if(b)pick(fs[+b.dataset.i])}}
function rapido(ed){const o=ed?S.log[ed.day][ed.n]:{},v=x=>o[x]==null?"":fmt(o[x]).replace(/\./g,"");open(ed?"Corregir registro":"Solo los números",`<p class="mu">Para una comida de la que solo se conocen los valores.</p><label>Nombre (opcional)<textarea id="n" rows="1">${esc(o.n||"")}</textarea></label><div class="two"><label>Proteínas (g)<input id="p" inputmode="decimal" value="${v("p")}"></label><label>Carbohidratos (g)<input id="c" inputmode="decimal" value="${v("c")}"></label><label>Grasas (g)<input id="f" inputmode="decimal" value="${v("f")}"></label><label>Calorías<input id="k" inputmode="decimal" placeholder="Automático" value="${v("k")}"></label></div><button class="pri w" id="ok">${ed?"Guardar":"Registrar"}</button>${ed?`<button class="w" id="rm">Quitar</button>`:""}`);
  if(ed)$("#rm").onclick=()=>quitaReg(ed);
  $("#ok").onclick=()=>{const g=i=>num($("#"+i).value),p=g("p")||0,c=g("c")||0,f=g("f")||0,k=g("k")??4*p+4*c+9*f;if(!k&&!p)return toast("Completar al menos un valor");commit({n:$("#n").value.trim()||"Carga directa",d:"Carga directa",k,p,c,f},ed)}}
const mac=(f,q)=>`<b class="num" style="font-size:26px">${fmt(R(f.k*q))} kcal</b><div class="mu num">${R(f.p*q)} g de proteína, ${R((f.c||0)*q)} de carbohidratos y ${R((f.f||0)*q)} g de grasas</div>${extTxt(esc3(f,q))?`<div class="mu num">${extTxt(esc3(f,q))}</div>`:""}`;
// CRUDO Y COCIDO. Gramos cocidos que rinde 1 g crudo (promedios; editable por producto)
const TIPOS={fideos:["Fideos secos",2.25],arroz:["Arroz",2.8],integral:["Arroz integral",2.6],legumbres:["Legumbres secas",2.4],fresca:["Pasta fresca",1.3],rellena:["Pasta rellena",1.2],noquis:["Ñoquis",1.1],polenta:["Polenta",4.5],quinoa:["Quinoa",2.8],cuscus:["Cuscús",2.5],carne:["Carne, pollo o pescado",.75]};
const COC=/^(Fideos (integrales )?hervidos|Arroz (blanco|integral) cocido|Lentejas cocidas|Garbanzos cocidos|Porotos|Arvejas partidas|Quinoa|Cuscús|Polenta sola)/;
// Tipo según nombre, categorías y valores: un producto seco ronda las 350 kcal cada 100 g; uno ya cocido o en lata, mucho menos
function tipo(f){if(f.t!=null)return TIPOS[f.t]?f.t:"";if(!f.src&&f.cat==="Carnes y pescados"&&/^(Pechuga|Pata y muslo|Pollo desm|Bife de|Carne picada|Roast|Osobuco|Falda|Lomo de|Bondiola de|Merluza|Salmón|Trucha|Corvina|Pejerrey|Pavo|Conejo|Cordero)/.test(f.n))return"carne";if(!f.src&&!COC.test(f.n))return"";if(!f.g)return"";
  const n=norm(f.n),a=n+" "+(f.tags||""),k=f.k/f.g*100,gr=(f.f||0)/f.g*100;
  // Si el nombre ya dice qué es, las categorías genéricas de la base (cereales, harinas) no lo descartan
  const claro=/fideo|spag|espag|tallarin|tirabuz|mostach|macarr|penne|fus+il|codito|rigat|municion|farfal|dedalit|fet+uc|linguin|^arroz|lenteja|garbanzo|poroto/.test(n),b=claro?n+" "+(f.tags||"").replace(/[\w-]*(cereal|flour|harina|risotto)[\w-]*/g,""):a,pasta=/fus+il|mostach|penne|fideos? (de )?(harina|proteina)|proteina plus/.test(n);
  if(f.src&&/untable|frola|condimento|crackeada|\bdips\b|para sopa|flavou?r|instant noodle|instant-noodle|sopa|bizcoch|dadito|\bdiscos?\b|toast|\bpop\b|tortilla|medallon|proteina|texturizad|guiso|criollita|hogarena|crocant|relleno de|bolognesa|con carne|risotto|ensalada|salsa|gallet|tostad|alfajor|harina|flour|leche|milk|bebida|drink|postre|dessert|barra|snack|inflad|puffed|crocant|cereal|copos|cake|risotto|listo|prepared|fideos? instant|pasta de |pasta mani|vinagre|aceite/.test(pasta?b.replace(/multicereal|harina integral|proteina( plus)?|pasta de /g,""):b)&&!/polenta/.test(n))return"";
  const dry=!f.src||k>=290&&gr<9;
  if(/polenta/.test(a))return dry?"polenta":"";if(/quinoa|quinua/.test(a))return dry?"quinoa":"";if(/cuscus|couscous|cous cous/.test(a))return dry?"cuscus":"";
  if(/noqui|gnocchi/.test(a))return k>=300?(/pastas/.test(a)?"fideos":""):"noquis";
  if(/raviol|sorrentin|cap[ae]l+et|tortelet|agnolot|panzott|canelon|stuffed-pasta/.test(a))return k>=130?"rellena":"";
  if(/arroz|rices/.test(a)&&!/fideo|risoni|fusil/.test(n))return dry?(/integral|brown/.test(a)?"integral":"arroz"):"";
  if(/fideo|spag|espag|tallarin|tirabuz|mostach|macarr|penne|farfal|bucat+ini|fus+il|codito|monito|tagliatelle|pappardelle|conchiglion|paccheri|gemelli|vermicelli|anellini|letritas|dedalo|rigat|cintas|foratin|municion|dedalit|cabello de angel|linguin|fet+uc|lasagn|lasan|pastas|\bpasta\b|noodles/.test(a)){if(dry)return"fideos";if(k<190||gr>=9)return"";return!/fresc|fresh/.test(a)&&/\bsecos?\b|spag|espag|penne|fus+il|tirabuz|mostach|farfal|bucat+ini|rigat|codito|municion|matarazzo|lucchetti|luchetti|don vicente|marolio|favorita|terrabusi|canale|knorr|barilla|de cecco|molto|cica|bauza|arcor|dia\b|carrefour|coto/.test(a)?"fideos":"fresca"}
  if(/lenteja|garbanzo|poroto|arveja|legumes|lentils|chickpeas|beans|pulses/.test(a))return dry||k>=240&&gr<9&&/^(lenteja|garbanzo|poroto|arveja)/.test(n)?"legumbres":"";return""}
const rinde=f=>S.rinde[f.n]||TIPOS[tipo(f)]?.[1]||1;
// Pasa gramos pesados (crudos o cocidos) a porciones del alimento, según cómo estén expresados sus valores
const aPorc=(f,g,modo,y)=>(f.src?(modo==="crudo"?g:g/y):(modo==="crudo"?g*y:g))/f.g;
// Valores calculados sobre el peso ya cocido
const cooked=f=>["Platos","Pastas y arroces","Guisos y sopas","Carnes y pescados","Legumbres y proteínas vegetales"].includes(f.cat)&&!/lata|^Tofu|^Hummus|^Anchoas|^Kanikama/.test(f.n)||/^(Papas? |Puré de (papa|batata|calabaza)|Batata|Calabaza|Mandioca)|cocid|hervid/.test(f.n)&&f.cat!=="Snacks";
const keep=f=>{S.mine=[f,...S.mine.filter(m=>m.n!==f.n)];save()};
function create(){open("Crear comida",`<p class="mu">Para productos envasados, alcanza con una foto de la tabla nutricional.</p><button class="pri w" id="ph">Leer foto de la etiqueta</button><button class="w" id="b">Cargar datos a mano</button><button class="w" id="a">Armar plato por ingredientes</button><button class="w" id="rq">Registrar macros sueltos</button><input id="ff" type="file" accept="image/*" hidden>`);$("#a").onclick=()=>builder();$("#b").onclick=()=>label();$("#rq").onclick=()=>rapido();foto(()=>({}))}
// Conecta el botón de foto; prev() conserva lo ya escrito y el código escaneado
function foto(prev){$("#ph").onclick=()=>sacaFoto(f=>leeEtiqueta(f,prev()),()=>$("#ff")?.click());$("#ff").onchange=e=>{const f=e.target.files[0];if(f)leeEtiqueta(f,prev())}}
async function leeEtiqueta(f,p={}){
  open("Leyendo etiqueta",`<p class="mu">Puede demorar unos segundos. La primera vez se descarga el lector (unos 6 MB).</p>`);const el=$("#body").firstChild;let v=null;
  try{v=await leerFoto(f,t=>{if(el.isConnected)el.textContent=t+". Puede demorar unos segundos."})}catch(x){console.warn(x)}if(!el.isConnected)return;
  if(!v||!v.n)return label({...p,file:f},v?"No se encontró la tabla nutricional. Probar con una foto más cercana, derecha y con buena luz, o completar a mano.":"No se pudo usar el lector. Revisar la conexión y reintentar, o completar a mano.");
  label({...p,...v,lista:1,nom:p.nom||""})}
const NOMC={g:"los gramos de la porción",k:"las calorías",p:"las proteínas",c:"los carbohidratos",f:"las grasas totales"};
let fotoURL=null;
function label(o={},note=""){if(typeof o==="string")o={n:o};const nom=typeof o.n==="string"?o.n:o.nom||"",val=x=>o[x]==null?"":fmt(o[x],2).replace(/\./g,"");if(fotoURL){URL.revokeObjectURL(fotoURL);fotoURL=null}if(o.file)fotoURL=URL.createObjectURL(o.file);
  // Leída de una foto: lo comprobado no se pregunta; arriba queda solo lo que falta
  const du=o.lista?o.duda||[]:null,cam=(k,t)=>`<label>${t}<input id="${k}" inputmode="decimal" value="${val(k)}"></label>`,TT={g:"Gramos o ml a los que corresponden los valores",k:"Calorías (kcal)",p:"Proteínas (g)",c:"Carbohidratos (g)",f:"Grasas totales (g)"},prin=["g","k","p","c","f"],arr=du?du:prin,abj=du?prin.filter(q=>!du.includes(q)):[],
    nomH=`<label>Nombre<textarea id="n" rows="1">${esc(nom)}</textarea></label>`,dos=l=>l.length?(l[0]==="g"?cam("g",TT.g):"")+`<div class="two">${l.filter(q=>q!=="g").map(q=>cam(q,TT[q])).join("")}</div>`:"",
    opc=`<h3>Opcionales</h3><div class="two" style="margin-top:0;grid-template-columns:1fr 1fr 1fr">${[["fi","Fibra (g)"],["az","Azúcares (g)"],["so","Sodio (mg)"]].map(([k,t])=>`<label style="margin-top:0">${t}<input id="${k}" inputmode="decimal" value="${val(k)}"></label>`).join("")}</div><label>Unidades en esa porción (por ejemplo, 6 galletitas)<input id="nu" inputmode="decimal" value="${val("nu")||(o.uw&&o.g?fmt(o.g/o.uw,2):"")}"></label>`,
    li=(l=>l.length>1?l.slice(0,-1).join(", ")+" y "+l.at(-1):l[0]||"")((du||[]).map(q=>NOMC[q]));
  if(du&&!du.length&&!nom)note="Etiqueta leída y comprobada. Falta el nombre.";else if(du?.length)note=`Falta confirmar ${li}. ${abj.length?"El resto ya está comprobado.":""}`;
  open(du?"Etiqueta":"Datos de etiqueta",`${note?`<p class="ac" style="font-size:15px">${note}</p>`:""}${du?.length&&o.img?`<img src="${o.img}" alt="Tabla de la etiqueta" style="width:100%;max-height:44vh;object-fit:contain;border-radius:14px;margin-top:12px;background:#fff">`:fotoURL?`<img src="${fotoURL}" alt="Foto de la etiqueta" style="width:100%;max-height:44vh;object-fit:contain;border-radius:12px;margin-top:10px;background:#000">`:""}${du?`${nom?"":nomH}${dos(arr)}<details><summary>Ver todos los datos</summary>${nom?nomH:""}${dos(abj)}${opc}<button class="w" id="ph">Usar otra foto</button></details>`:`<button class="w" id="ph">${fotoURL?"Usar otra foto":"Leer foto de la etiqueta"}</button>${nomH}${dos(prin)}${opc}`}<input id="ff" type="file" accept="image/*" hidden>${o.code?`<p class="mu" style="margin-top:12px">Código ${esc(o.code)}: la próxima vez se reconoce al escanearlo.</p>`:""}<button class="pri w" id="ok">Guardar y continuar</button>`);
  const v=i=>num($("#"+i).value);foto(()=>({nom:$("#n").value.trim(),code:o.code,old:o.old,t:o.t}));
  $("#ok").onclick=()=>{const n=$("#n").value.trim();const fa=du?.find(q=>v(q)==null);if(fa)return toast("Completar "+NOMC[fa]);if(!n||v("k")==null||v("p")==null)return toast("Completar nombre, calorías y proteínas");const e=4*v("p")+4*(v("c")||0)+9*(v("f")||0),k=v("k");
    if((v("g")&&v("p")+(v("c")||0)+(v("f")||0)>v("g")*1.05||Math.abs(e-k)>Math.max(40,k*.35))&&!confirm("Los valores no coinciden entre sí. ¿Guardar de todos modos?"))return;
    const f={n,u:"porción",g:v("g")||0,k,p:v("p"),c:v("c")||0,f:v("f")||0,src:1,tags:o.tags,...(o.t!=null?{t:o.t}:{}),...(o.code?{code:o.code}:{})};EXT.forEach(x=>{if(v(x)!=null)f[x]=v(x)});if(v("nu")&&f.g){f.uw=f.g/v("nu");delete S.uni[n]}
    if(o.old){if(o.old!==n&&S.rinde[o.old]){S.rinde[n]=S.rinde[o.old]}S.mine=S.mine.filter(m=>m.n!==o.old)}keep(f);pick(f);if(o.lista&&!du.length&&nom)toast("Etiqueta leída y comprobada")};if(o.lista&&!du.length&&nom)$("#ok").click()}
const ingPor=x=>tipo(x.f)?aPorc(x.f,x.g,x.modo||"cocido",rinde(x.f)):x.g/x.f.g,ingPeso=x=>tipo(x.f)&&x.modo==="crudo"?x.g*rinde(x.f):x.g;
function builder(o){const m=o?o.ing.map(x=>({...x})):[];
  open(o?"Editar plato":"Plato por ingredientes",`<label>Nombre<textarea id="n" rows="1">${esc(o?.n||"")}</textarea></label><label>Agregar ingrediente<textarea id="i" rows="1" placeholder="Buscar comida o producto"></textarea></label><div id="sr"></div><div id="l"></div><label>Porciones que rinde<input id="s" inputmode="decimal" value="${o?.por?fmt(o.por,2):1}"></label><div class="card" id="pv"></div><button class="pri w" id="ok">Guardar y continuar</button><p class="mu" style="margin-top:10px">Pesos sin piel ni hueso. En fideos, arroz, legumbres y carnes se puede elegir crudo o cocido.</p>`);
  const get=()=>{const s=num($("#s").value)||1,t=sum(m.map(x=>{const z=ingPor(x);return{k:x.f.k*z,p:x.f.p*z,c:(x.f.c||0)*z,f:(x.f.f||0)*z}}));return{u:"plato",g:R(m.reduce((a,x)=>a+ingPeso(x),0)/s),k:t.k/s,p:t.p/s,c:t.c/s,f:t.f/s,por:s}},upd=()=>$("#pv").innerHTML=mac(get(),1)+'<div class="mu">por porción</div>';
  const draw=()=>{$("#l").innerHTML=m.map((x,i)=>`<div class="set" style="grid-template-columns:1fr 78px auto;align-items:center"><span>${esc(x.f.n)}${tipo(x.f)?`<br><button class="link" data-o="${i}" style="min-height:32px;font-size:14px">${x.modo==="crudo"?"Peso crudo":"Peso cocido"} ⇄</button>`:""}</span><input inputmode="decimal" data-g="${i}" value="${fmt(x.g).replace(/\./g,"")}" aria-label="Gramos de ${esc(x.f.n)}"><button data-x="${i}">Quitar</button></div>`).join("");
    $$("[data-g]").forEach(x=>x.oninput=()=>{m[x.dataset.g].g=num(x.value)||0;upd()});$$("[data-o]").forEach(x=>x.onclick=()=>{const y=m[x.dataset.o];y.modo=y.modo==="crudo"?"cocido":"crudo";draw()});$$("[data-x]").forEach(x=>x.onclick=()=>{m.splice(+x.dataset.x,1);draw()});upd()};
  const src=[...S.mine.filter(f=>f.n!==o?.n),...FOODS].filter(f=>f.g>0);let hits=[];loadProds();
  $("#i").oninput=e=>{const q=e.target.value.trim();hits=q?[...find(src,q).slice(0,6),...find(prodIdx,q).slice(0,6).map(x=>fromProd(x.p))]:[];$("#sr").innerHTML=hits.map((f,i)=>item({n:f.n,d:porTxt(f),p:f.p,k:f.k},`data-h="${i}"`)).join("")};
  $("#sr").onclick=e=>{const b=e.target.closest("[data-h]");if(!b)return;const {ing,...f}=hits[+b.dataset.h];m.push({f,g:f.g,modo:tipo(f)?"cocido":undefined});$("#i").value="";$("#sr").innerHTML="";draw()};
  $("#s").oninput=upd;draw();
  $("#ok").onclick=()=>{const n=$("#n").value.trim(),g=get();if(!n||!g.g)return toast("Completar nombre e ingredientes");const f={n,...g,ing:m};if(o)S.mine=S.mine.filter(x=>x.n!==o.n);keep(f);pick(f)}}
function recipe(r){open(r.n,`<div class="card">${mac(r,1)}</div><h3>Ingredientes para una porción</h3>${Object.entries(r.m).map(([i,g])=>`<div class="it"><span>${ING[i][0]}</span><span class="mu num">${g} g</span></div>`).join("")}<p class="mu" style="margin-top:8px">Pesos ya cocidos cuando corresponde.</p><h3>Preparación</h3><p>${r.prep}</p>${r.v?'<p class="mu" style="margin-top:8px">Apta para vianda: conservar en frío y consumir dentro de los 3 días.</p>':""}<button class="pri w" id="ok">Elegir porción y registrar</button>`);$("#ok").onclick=()=>pick(deReceta(r))}
const deReceta=r=>({n:r.n,u:"plato",g:r.g,k:r.k,p:r.p,c:r.c,f:r.f});
function pesos(){const l=Object.keys(S.peso).sort().reverse();open("Registros de peso",`<div class="two" style="grid-template-columns:1fr 1fr"><label style="margin-top:0">Fecha<input id="fd" type="date" max="${key(today())}" value="${key(today())}"></label><label style="margin-top:0">Peso (kg)<input id="kv" inputmode="decimal"></label></div><button class="pri w" id="ok">Guardar</button>${l.slice(0,60).map(d=>`<div class="set" style="grid-template-columns:1fr auto auto;align-items:center"><span>${new Date(d+"T12:00").toLocaleDateString("es-AR",{day:"numeric",month:"short",year:"numeric"})}</span><b class="num">${fmt(S.peso[d])} kg</b><button data-x="${esc(d)}">Quitar</button></div>`).join("")}`);
  $("#ok").onclick=()=>{const v=num($("#kv").value),d=$("#fd").value;if(!v||v<30||v>300||!/^\d{4}-\d\d-\d\d$/.test(d)||d>key(today()))return toast("Revisar fecha y peso");S.peso[d]=v;save();pesos();toast("Peso guardado")};
  $$("[data-x]").forEach(b=>b.onclick=()=>{borrar(()=>delete S.peso[b.dataset.x],"Peso eliminado");pesos()})}
// OPEN FOOD FACTS
const FLD="code,product_name,product_name_es,brands,nutriments,serving_quantity,serving_size,categories_tags",OFF="https://world.openfoodfacts.org";
function fromOFF(x){const u=x.nutriments||{},v=a=>num(u[a+"_100g"]),k=v("energy-kcal")??(v("energy")!=null?v("energy")/4.184:null),p=v("proteins");if(k==null||p==null)return null;const q=num(x.serving_quantity)||0,g=q||100,z=g/100;
  return{n:[x.product_name_es||x.product_name||"Producto",String(x.brands||"").split(",")[0].trim()].filter(Boolean).join(" · "),u:"porción",g,k:k*z,p:p*z,c:(v("carbohydrates")||0)*z,f:(v("fat")||0)*z,src:1,tags:(x.categories_tags||[]).filter(t=>/pasta|rice|gnocchi|legume|lentil|bean|pulse|chickpea|polenta|noodle|quinoa|couscous/.test(t)).join(" "),...Object.fromEntries([["fi",v("fiber"),1],["az",v("sugars"),1],["so",v("sodium"),1000]].filter(e=>e[1]!=null).map(([e,n,m])=>[e,n*m*z])),...(q&&uSrv(norm(x.serving_size||""),q)?{uw:uSrv(norm(x.serving_size||""),q)}:{})}}
async function getJ(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==404)throw 0;return await r.json()}finally{clearTimeout(t)}}
async function byCode(c){open("Buscando producto",`<p class="mu">Código ${esc(c)}</p>`);const el=$("#body").firstChild;
  const z=c.replace(/^0+/,""),own=S.mine.find(m=>m.code&&m.code.replace(/^0+/,"")===z);if(own)return pick(own);await loadProds();if(!el.isConnected)return;const loc=prods?.find(p=>p[0].replace(/^0+/,"")===z);if(loc)return pick(fromProd(loc));
  try{const j=await getJ(`${OFF}/api/v2/product/${encodeURIComponent(c)}.json?fields=${FLD}`);if(!el.isConnected)return;const f=j.product&&fromOFF(j.product);if(f)pick(f);else label({nom:j.product?.product_name||"",code:c},"El producto no está en la base. Alcanza con una foto de la tabla nutricional o cargar los datos a mano.")}
  catch(e){if(el.isConnected){open("Sin respuesta",`<p class="mu">La base de productos no respondió.</p><button class="pri w" id="r">Reintentar</button><button class="w" id="l">Cargar datos de etiqueta</button>`);$("#r").onclick=()=>byCode(c);$("#l").onclick=()=>label({code:c})}}}
function scan(){const f=document.createElement("input");f.type="file";f.accept="image/*";f.hidden=true;f.onchange=()=>{if(f.files[0])leeEtiqueta(f.files[0]);f.remove()};document.body.append(f);sacaFoto(x=>{f.remove();leeEtiqueta(x)},()=>f.click(),true)}
function numero(){open("Número del código",`<label>Los 8 a 13 números debajo de las barras<textarea id="cd" rows="1" inputmode="numeric"></textarea></label><button class="pri w" id="go">Buscar</button>`);$("#go").onclick=()=>{const c=$("#cd").value.replace(/\D/g,"");c.length>=8?byCode(c):toast("Revisar el número")};$("#cd").focus()}

// Mifflin-St Jeor por nivel de actividad. Los datos quedan solo en el teléfono.
const ACT=[[1.35,"Sentado casi todo el día"],[1.45,"Actividad liviana y algo de entrenamiento"],[1.6,"De pie o entrenamiento 3 a 5 veces por semana"],[1.75,"Trabajo físico o entrenamiento diario"]];
function calcular(){const up=Object.keys(S.peso).sort().at(-1);open("Calcular referencias",`<div class="two"><label>Peso (kg)<input id="a" inputmode="decimal" value="${up?fmt(S.peso[up]):""}"></label><label>Altura (cm)<input id="b" inputmode="numeric" value="${S.alto||""}"></label><label>Edad<input id="c" inputmode="numeric" value="${S.edad||""}"></label><label>Sexo<select id="d"><option value="">Elegir</option><option value="h" ${S.sexo==="h"?"selected":""}>Hombre</option><option value="m" ${S.sexo==="m"?"selected":""}>Mujer</option></select></label></div><label>Actividad<select id="e">${ACT.map(([v,t])=>`<option value="${v}" ${v===S.act?"selected":""}>${t}</option>`).join("")}</select></label><div class="card" id="pv" hidden></div><button class="pri w" id="ok">Usar estas referencias</button><p class="mu" style="margin-top:10px">Estimación para mantener el peso en adultos. Puede variar unos cientos de calorías: el promedio de peso de cada semana es la mejor guía.</p>`);let o=null;
  const upd=()=>{const p=num($("#a").value),h=num($("#b").value),e=num($("#c").value),x=$("#d").value,f=+$("#e").value;o=p>=35&&p<=250&&h>=130&&h<=220&&e>=18&&e<=100&&x?{p,h,e,x,f,k:R((10*p+6.25*h-5*e+(x==="h"?5:-161))*f/50)*50,g:R(p*1.6)}:null;$("#pv").hidden=!o;if(o)$("#pv").innerHTML=`<b class="num" style="font-size:26px">${fmt(o.k)} kcal</b><div class="mu num">${o.g} g de proteína por día (1,6 g por kilo)</div>`};
  ["a","b","c"].forEach(i=>$("#"+i).oninput=upd);["d","e"].forEach(i=>$("#"+i).onchange=upd);upd();
  $("#ok").onclick=()=>{if(!o)return toast("Completar los datos con valores válidos");S.kcal=o.k;S.meta=o.g;S.alto=o.h;S.edad=o.e;S.sexo=o.x;S.act=o.f;S.peso[key(today())]=o.p;save();atras();toast("Referencias actualizadas")}}

// AJUSTES
async function copy(t){try{await navigator.clipboard.writeText(t);toast("Resumen copiado")}catch(e){prompt("Copiar el texto:",t)}}
// Versión instalada y actualización a pedido: borra solo los archivos de la app, nunca los registros (están en localStorage)
const sello=async()=>("caches"in window?(await caches.keys()).filter(k=>/^magro-(?!datos)/.test(k)):[]).map(k=>k.slice(6,13)),publicada=async()=>{const r=await fetch("sw.js?t="+Date.now(),{cache:"no-store"});return(/V="([^"]+)"/.exec(await r.text())||[])[1]?.slice(0,7)};
async function verVersion(){try{const v=(await sello()).at(-1);const e=$("#vv");if(e&&v)e.textContent="Versión "+v;const p=await publicada();if(p&&v&&$("#vv"))$("#vv").textContent=p===v?`Versión ${v}, al día`:`Versión ${v}. Hay una más nueva`}catch(e){}}
async function renueva(){toast("Actualizando");try{const r=await fetch("index.html?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0}catch(e){return toast("Sin conexión: no se pudo actualizar")}
  try{const g=await navigator.serviceWorker?.getRegistrations?.()||[];await Promise.all(g.map(x=>x.unregister()));for(const k of await caches.keys())if(k!=="magro-datos")await caches.delete(k);
    /* que el navegador tampoco use copias viejas de cada archivo */await Promise.all(["index.html","./","style.css",...[...document.scripts].map(s=>s.src).filter(Boolean)].map(u=>fetch(u,{cache:"reload"}).catch(()=>{})))}catch(e){}
  try{sessionStorage.setItem("sin-entrada",1)}catch(e){}location.replace("./?n="+Date.now())}
navigator.storage?.persist?.().catch(()=>{});if("serviceWorker"in navigator){let nueva=false;const habia=!!navigator.serviceWorker.controller,entra=()=>{if(nueva&&!pila.length&&!cam&&(!S.enc||performance.now()<15e3)&&!$(".foto")&&!$("#toast.act.on")){nueva=false;try{sessionStorage.setItem("sin-entrada",1)}catch(e){}location.reload()}};navigator.serviceWorker.addEventListener("controllerchange",()=>{if(habia){nueva=true;entra()}});setInterval(entra,3e3);const act=()=>navigator.serviceWorker.getRegistration().then(g=>g?.update()).catch(()=>{});navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(act).catch(()=>{});document.addEventListener("visibilitychange",()=>{if(!document.hidden)act()})}
