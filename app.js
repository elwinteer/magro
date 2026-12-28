const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const KEY="magro-v1",DEF={v:1,meta:105,kcal:2350,alto:0,edad:0,sexo:"",act:1.45,corte:8,maxkg:10,log:{},mine:[],have:[],peso:{},rinde:{},modo:"cocido",combos:[],uni:{},bk:"",bkNo:"",train:{},exs:[]};
let S=structuredClone(DEF);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const num=v=>{const n=parseFloat(String(v??"").replace(",","."));return isFinite(n)&&n>=0?n:null};
const R=Math.round,fmt=(n,d=1)=>(+(+n).toFixed(d)).toLocaleString("es-AR");
const isObj=o=>o&&typeof o==="object"&&!Array.isArray(o);
function load(d){if(!isObj(d)||!isObj(d.log))throw 0;const o={...structuredClone(DEF),...d};
  for(const k in DEF)if(Array.isArray(DEF[k])!==Array.isArray(o[k])||typeof DEF[k]!==typeof o[k])o[k]=structuredClone(DEF[k]);return o}
let danado=false;try{const t=localStorage.getItem(KEY);if(t)try{S=load(JSON.parse(t))}catch(e){danado=true;localStorage.setItem(KEY+"-recuperar-"+Date.now(),t)}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("No se pudo guardar en el teléfono")}};
let tt;function toast(m,deshacer){const t=$("#toast");t.textContent=m;const pd=$("#dlg");(pd.open?pd:document.body).append(t);t.classList.toggle("act",!!deshacer);if(deshacer){const b=document.createElement("button");b.textContent="Deshacer";b.onclick=()=>{t.classList.remove("on","act");deshacer()};t.append(b)}t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on","act"),deshacer?6000:2000)}
// Borra y ofrece volver atrás
function borrar(f,m){const a=JSON.stringify(S);f();save();toast(m,()=>{S=load(JSON.parse(a));save();render();toast("Recuperado")})}

// Días y momentos
const MOM=["Mañana","Mediodía","Tarde","Noche","Madrugada"];
const nowMom=()=>{const h=new Date().getHours();return h<5?4:h<S.corte&&S.corte>=5?4:h<12?0:h<17?1:h<21?2:3};
const order=()=>S.corte>=5?[0,1,2,3,4]:[4,0,1,2,3];
const today=()=>{const d=new Date(Date.now()-S.corte*36e5);return new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)};
const shift=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
let tab="hoy",off=0,planT="op",routine=null,mom=0,regT="frec",dish=null,exSel=null,cat="Platos";
const curKey=()=>key(shift(today(),off));
const sum=a=>a.reduce((t,i)=>({k:t.k+(+i.k||0),p:t.p+(+i.p||0),c:t.c+(+i.c||0),f:t.f+(+i.f||0)}),{k:0,p:0,c:0,f:0});
const ofIng=m=>sum(Object.entries(m).map(([i,g])=>{const [,k,p,c,f]=ING[i];return{k:k*g/100,p:p*g/100,c:c*g/100,f:f*g/100}}));
const recipes=RECIPES.map(([n,m,prep,v])=>({n,m,prep,v,...ofIng(m),u:"plato",g:R(Object.values(m).reduce((a,b)=>a+b,0))}));
const total=()=>sum(S.log[key(today())]||[]);
function put(items,day=curKey(),m=mom){(S.log[day]||=[]).push(...items.map(i=>({...i,m})));save()}
const EXT=["fi","az","so"],esc3=(f,z)=>Object.fromEntries(EXT.filter(x=>f[x]!=null).map(x=>[x,f[x]*z]));
const extTxt=o=>[["fi","Fibra","g"],["az","Azúcares","g"],["so","Sodio","mg"]].filter(([x])=>o[x]!=null).map(([x,n,u])=>`${n} ${fmt(o[x],u==="g"?1:0)} ${u}`).join(" · ");
const n2=v=>Math.round(v*100)/100,porNombre=new Map(FOODS.map(f=>[f.n,f])),fromLog=i=>i.food===1?porNombre.get(i.n):i.food;
const entry=(f,q,d,x={})=>({n:f.n,d,k:n2(f.k*q),p:n2(f.p*q),c:n2((f.c||0)*q),f:n2((f.f||0)*q),...Object.fromEntries(Object.entries(esc3(f,q)).map(([a,v])=>[a,n2(v)])),q:Math.round(q*1e4)/1e4,food:porNombre.get(f.n)===f?1:{...f,ing:undefined,own:undefined},...x});
// ed: registro que se está corrigiendo; sin ed, es uno nuevo
function commit(e,ed){if(e.k>4000&&!confirm(`Son ${fmt(R(e.k))} kcal en un solo registro. ¿Es correcto?`))return;if(ed){S.log[ed.day][ed.n]={...e,m:mom};save()}else put([e]);shut();toast(ed?"Cambio guardado":"Registrado")}

// Búsqueda: primero lo que empieza igual, después el nombre y por último los sinónimos
function find(list,q){const w=norm(q).split(/\s+/).filter(Boolean),j=w.join(" ");return list.map((f,i)=>{const n=norm(f.n),a=n+" "+norm(f.al||"");if(!w.every(x=>a.includes(x)))return null;return[f,(n.startsWith(j)?0:n.split(/[ ,]+/).some(x=>x.startsWith(w[0]))?1:n.includes(w[0])?2:3)*1e6+i]}).filter(Boolean).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
// Productos argentinos incluidos en la app: [código, nombre, gramos por porción (0 = sin dato), kcal, prot, carb, grasas por 100 g]
let prods=null,prodP=null,prodIdx=[];
// Permite encontrar "Tallarín" o "Penne" buscando "fideos"
const ALIAS={fideos:"fideos pasta",fresca:"fideos pasta fresca",rellena:"pasta rellena",integral:"arroz",legumbres:"legumbres"};
const loadProds=()=>prodP||=fetch("productos.json").then(r=>r.ok?r.json():[]).then(a=>{prods=Array.isArray(a)?a:[];prodIdx=prods.map(p=>({n:p[1],al:ALIAS[tipo(fromProd(p))]||"",p}));return prods}).catch(()=>{prodP=null;return[]});
const uSrv=(t,g)=>{const m=String(t||"").match(/(\d+(?:[.,]\d+)?)\s*(?:unidad|galletit|u\b|un\b|rebanad|feta|bombon|alfajor|barrita|tostad|rodaja|caramelo|bizcoch)/i),n=m&&num(m[1]);return n&&g?g/n:0};
const fromProd=([,n,s,k,p,c,f,tags,x,un])=>{const g=s||100,z=g/100;return{n,u:"porción",g,k:k*z,p:p*z,c:c*z,f:f*z,src:1,tags:tags||"",...Object.fromEntries(EXT.map((e,i)=>[e,x?.[i]]).filter(e=>e[1]!=null).map(([e,v])=>[e,v*z])),...(un&&s?{uw:s/un}:{})}};

// HOY
// Reparto orientativo: 30 % de las calorías en grasas y el resto, descontada la proteína, en carbohidratos
const refF=()=>R(S.kcal*.3/9),refC=()=>Math.max(50,R((S.kcal*.7-S.meta*4)/4));
function hints(miss){const need=Math.min(miss,40),o=[`${R(need/.31/10)*10} g de pollo cocido`,`${R(need/.29/10)*10} g de carne magra cocida`];
  if(need<=26)o.unshift(`${Math.ceil(need/6)} ${Math.ceil(need/6)===1?"huevo":"huevos"}`);else{const l=Math.ceil(need/12.5)/2;o.splice(1,1,`${fmt(l)} latas de atún`)}return o.slice(0,2).join(" o ")}
const item=(i,a,right)=>`<button class="it" ${a}><span><b>${esc(i.n)}</b><span class="mu">${esc(i.d)}</span>${i.c==null?"":`<br><span class="mu num">Prot. ${R(i.p)} · Carb. ${R(i.c)} · Grasas ${R(i.f||0)} g</span>`}</span><span class="r num">${right??`${fmt(R(i.k))} kcal${i.c==null?`<br><span class="mu">${R(i.p)} g prot.</span>`:""}`}</span></button>`;
function vHoy(){
  const it=S.log[curKey()]||[],t=sum(it),d=shift(today(),off),miss=Math.max(0,S.meta-R(t.p)),L=2*Math.PI*104;
  const ttl=off===0?"Hoy":off===-1?"Ayer":d.toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"short"});
  const prev=S.log[key(shift(today(),-1))]||[];
  return `<div class="row"><h1>${esc(ttl[0].toUpperCase()+ttl.slice(1))}</h1><div style="white-space:nowrap"><button class="ic" data-a="day" data-v="-1" aria-label="Día anterior">‹</button><button class="ic" data-a="day" data-v="1" aria-label="Día siguiente" ${off>=0?"disabled":""}>›</button><button class="ic" data-a="cfg" aria-label="Ajustes"><svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" style="vertical-align:middle"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg></button></div></div>
  <div class="ring"><svg viewBox="0 0 228 228"><circle cx="114" cy="114" r="104" stroke="#222"/>${t.k>0?`<circle class="v" cx="114" cy="114" r="104" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-Math.min(1,t.k/S.kcal))}"/>`:""}</svg><div class="num"><b>${fmt(R(t.k))}</b><span class="mu">de ${fmt(S.kcal)} kcal</span></div></div>
  <div class="mc num">${[["Proteína",t.p,S.meta],["Carbohidratos",t.c,refC()],["Grasas",t.f,refF()]].map(([n,v,m])=>`<div><span class="mu">${n}</span><div><b>${R(v)}</b><span class="mu"> / ${m} g</span></div><div class="bar"><i style="width:${Math.min(100,v/m*100)}%"></i></div></div>`).join("")}</div>${(()=>{const o={};it.forEach(i=>EXT.forEach(x=>{if(i[x]!=null)o[x]=(o[x]||0)+i[x]}));const x=extTxt(o);return x?`<p class="mu num" style="text-align:center;margin-top:10px">${x}<br>Solo de productos que informan el dato.</p>`:""})()}
  ${off===0?`<div class="card"><b>${R(t.k)<S.kcal?`Quedan ${fmt(S.kcal-R(t.k))} kcal`:"Calorías del día completas"}${R(t.k)>S.kcal?` (${fmt(R(t.k)-S.kcal)} por encima)`:""}</b><div class="mu">${miss?`Faltan ${miss} g de proteína. ${miss>40?"Para la próxima comida":"Para completar"}: ${hints(miss)}.`:"Meta de proteína cumplida."}</div></div>`:""}
  ${off===0&&bkDue()?`<div class="card"><b>Copia de seguridad pendiente</b><div class="mu">Los registros se guardan solo en este teléfono.</div><div class="two"><button class="pri" data-a="exportar">Exportar</button><button data-a="bkNo">Más tarde</button></div></div>`:""}
  ${order().map(m=>{const g=it.map((i,n)=>[i,n]).filter(([i])=>i.m===m);if(!g.length)return"";
    return `<button class="row" data-a="momS" data-v="${m}" style="background:none;width:100%;padding:0;margin-top:14px"><h3 style="margin:0">${MOM[m]}</h3><span class="mu num">${fmt(R(sum(g.map(x=>x[0])).k))} kcal ›</span></button>${g.map(([i,n])=>item(i,`data-a="ent" data-v="${n}"`)).join("")}`}).join("")}
  ${it.length?(off?`<button class="w" data-a="repD">Repetir el día completo hoy</button>`:`<button class="w" data-a="copy">Copiar resumen del día</button>`)
   :`<p class="mu" style="margin-top:22px;text-align:center">Sin registros.</p>${off===0&&prev.length?`<button class="w" data-a="repY">Repetir el día de ayer</button>`:""}`}`;
}
const toToday=(a,msg)=>{const k=key(today());(S.log[k]||=[]).push(...a.map(i=>({...i})));save();off=0;render();toast(msg)};

const bkDue=()=>{const t=key(today()),n=Object.keys(S.log).length;return n>=7&&(!S.bk||S.bk<key(shift(today(),-14)))&&(!S.bkNo||S.bkNo<=t)};
async function exportar(){const n=`magro-${key(new Date())}.json`,ant=S.bk;S.bk=key(today());const f=new File([JSON.stringify(S)],n,{type:"application/json"});
  if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});save();if(!$("#dlg").open)render();return}catch(e){if(e.name==="AbortError"){S.bk=ant;return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);save();if(!$("#dlg").open)render()}
// COMBOS
function momSheet(m){const day=curKey(),l=(S.log[day]||[]).filter(i=>i.m===m),t=sum(l);open(MOM[m],`<div class="card">${mac(t,1)}</div>${l.map(i=>item(i,"disabled style='opacity:1'")).join("")}
  ${off?`<button class="pri w" id="rp">Repetir hoy</button>`:""}<h3>Guardar como combo</h3><p class="mu">Para registrar estas comidas juntas con un toque.</p><div class="set" style="grid-template-columns:1fr auto"><input id="cn" placeholder="Nombre, por ejemplo Desayuno" aria-label="Nombre del combo"><button id="cg">Guardar</button></div>`);
  if(off)$("#rp").onclick=()=>{shut();toToday(l,"Comida repetida hoy")};
  $("#cg").onclick=()=>{const n=$("#cn").value.trim();if(!n)return toast("Completar el nombre");if(S.combos.some(c=>c.n===n)&&!confirm("Ya existe un combo con ese nombre. ¿Reemplazarlo?"))return;S.combos=[{n,items:l.map(({m,...i})=>i)},...S.combos.filter(c=>c.n!==n)];save();shut();toast("Combo guardado")}}
function comboSheet(c){const t=sum(c.items);open(c.n,`<div class="card">${mac(t,1)}</div>${c.items.map((i,n)=>`<div class="set" style="grid-template-columns:1fr auto;align-items:center"><span>${esc(i.n)}<br><span class="mu">${esc(i.d)}</span></span><button data-x="${n}">Quitar</button></div>`).join("")}${momSel()}<button class="pri w" id="ok">Registrar combo</button><button class="w" id="rm">Eliminar combo</button>`);bindMom();
  $$("[data-x]").forEach(b=>b.onclick=()=>{if(c.items.length===1)return toast("El combo necesita al menos una comida");c.items.splice(+b.dataset.x,1);save();comboSheet(c)});
  $("#ok").onclick=()=>{put(c.items);shut();toast("Combo registrado")};$("#rm").onclick=()=>{borrar(()=>S.combos=S.combos.filter(x=>x!==c),"Combo eliminado");shut()}}

// PLANIFICAR
const seg=(o,cur,a)=>`<div class="seg">${o.map(([v,t])=>`<button data-a="${a}" data-v="${v}" class="${v===cur?"on":""}">${t}</button>`).join("")}</div>`;
function vPlan(){
  const miss=Math.max(0,S.meta-R(total().p)),target=Math.min(45,Math.max(20,miss));
  let h=`<h1>Planificar</h1><p class="mu">${miss?`Hoy faltan ${miss} g de proteína.`:"Meta de proteína cumplida por hoy."}</p>${seg([["op","Opciones"],["comp","Completar plato"],["via","Viandas"]],planT,"planT")}`;
  if(planT==="comp"){
    const pl=FOODS.filter(f=>["Platos","Pastas y arroces","Guisos y sopas","Empanadas, tartas y pizzas","Sándwiches y rápidas","Verduras y guarniciones"].includes(f.cat)),f=pl.find(x=>x.n===dish);
    h+=`<label>Plato ya cocinado<select id="dish"><option value="">Elegir</option>${pl.map(x=>`<option ${x.n===dish?"selected":""}>${esc(x.n)}</option>`).join("")}</select></label>`;
    if(f){const gap=35-f.p;h+=`<div class="card"><b>${esc(f.n)}</b><div class="mu">${f.g} g · ${f.p} g de proteína · ${f.k} kcal</div></div>`;
      if(gap<=5)h+=`<p class="mu" style="margin-top:14px">El plato ya aporta buena proteína. Conviene acompañarlo con ensalada o verdura.</p><button class="w" data-a="addDish" data-v="">Registrar plato</button>`;
      else h+=`<h3>Agregar para llegar a unos 35 g</h3>`+adds(gap).map((a,i)=>`<button class="it" data-a="addDish" data-v="${i}"><span><b>${a.d} de ${a.n.toLowerCase()}</b><span class="mu">Total: ${R(f.p+a.p)} g de proteína · ${R(f.k+a.k)} kcal</span></span><span class="ac">Registrar</span></button>`).join("")+`<p class="mu" style="margin-top:12px">Sumar ensalada o verdura completa el plato.</p>`}
    return h}
  if(planT==="op")h+=`<h3>Ingredientes disponibles</h3><div class="chips" style="margin-top:0">${Object.entries(ING).filter(([i])=>i!=="aceite").map(([i,x])=>`<button data-a="have" data-v="${i}" class="${S.have.includes(i)?"on":""}" aria-pressed="${S.have.includes(i)}">${x[0]}</button>`).join("")}</div>`;
  else h+=`<p class="mu" style="margin-top:14px">Para el turno noche. Guardar en la heladera apenas se enfríen, consumir dentro de los 3 días y trasladar con frío.</p>`;
  const l=recipes.map((r,i)=>({r,i,f:Object.keys(r.m).filter(x=>x!=="aceite"&&!S.have.includes(x))})).filter(x=>planT==="op"||x.r.v)
    .sort((a,b)=>(S.have.length?a.f.length-b.f.length:0)||Math.abs(a.r.p-target)-Math.abs(b.r.p-target)).slice(0,planT==="op"?8:20);
  return h+`<h3>${planT==="op"?(S.have.length?"Mejores opciones":"Sugerencias"):"Viandas"}</h3>`+l.map(({r,i,f})=>item({n:r.n,d:!S.have.length?"Una porción de "+r.g+" g":f.length?"Falta: "+f.map(x=>ING[x][0].toLowerCase()).join(", "):"Ingredientes completos",p:r.p,k:r.k},`data-a="rec" data-v="${i}"`)).join("");
}
const adds=gap=>[["pollo",10],["atun",10],["huevo",50],["carne",10]].map(([i,s])=>{const g=Math.ceil(gap/ING[i][2]*100/s)*s;return{n:ING[i][0],d:i==="huevo"?`${g/50} ${g===50?"unidad":"unidades"}`:g+" g",g,...ofIng({[i]:g})}}).filter(a=>a.n!=="Huevo"||a.g<=200);

// ENTRENAMIENTO
const allEx=()=>[...EX.A,...EX.B,...S.exs];
const sessions=id=>Object.keys(S.train).sort().filter(d=>S.train[d][id]?.length).map(d=>({d,s:S.train[d][id]}));
const setTxt=(s,t)=>t==="kg"?`${fmt(s.kg)} kg × ${s.r}`:t==="seg"?`${s.r} s`:`${s.r} rep.`;
function advice(e,last){const [,,n,lo,hi,t]=e;if(!last)return t==="kg"?"Primera vez: elegir un peso cómodo y dejar 2 o 3 repeticiones de reserva.":"Primera vez: parar antes de perder la técnica.";
  const full=last.s.length>=n&&last.s.every(s=>s.r>=hi);
  if(t!=="kg")return full?(t==="seg"?"Objetivo cumplido: sumar 5 segundos por serie.":"Objetivo cumplido: bajar más lento o sumar 2 repeticiones."):`Objetivo: ${n} series de ${hi} ${t==="seg"?"segundos":"repeticiones"}.`;
  const kg=Math.min(...last.s.map(s=>s.kg));if(!full)return `Mantener ${fmt(kg)} kg hasta completar ${n} × ${hi}.`;
  return kg+1<=S.maxkg?`Subir a ${fmt(kg+1)} kg.`:"Peso máximo disponible: sumar 2 repeticiones o bajar en 3 segundos."}
function vTrain(){
  const td=key(today()),days=Object.keys(S.train).sort().filter(d=>d<td&&Object.keys(S.train[d]).length),ld=days.at(-1);
  const next=S.train[td]&&EX.B.some(e=>S.train[td][e[0]])?"B":S.train[td]&&EX.A.some(e=>S.train[td][e[0]])?"A":ld&&EX.A.some(e=>S.train[ld][e[0]])?"B":"A";
  const r=routine||next,l=r==="P"?S.exs:EX[r];
  return `<h1>Entrenamiento</h1><p class="mu">Rutina sugerida: ${next}. Dos o tres sesiones por semana, con un día de descanso entre medio.</p>${seg([["A","Rutina A"],["B","Rutina B"],["P","Propios"]],r,"rout")}
  ${l.map(e=>{const [id,n,sr,lo,hi,t,ind]=e,ss=sessions(id),last=ss.filter(x=>x.d<td).at(-1),now=S.train[td]?.[id]||[],dk=now.at(-1)?.kg??last?.s.at(-1).kg??"";
    return `<div class="card"><div class="row"><b>${esc(n)}</b><span class="mu num">${sr} × ${lo}–${hi}${t==="seg"?" s":""}</span></div>${ind?`<div class="mu">${esc(ind)}</div>`:""}
    <div class="mu num" style="margin-top:8px">${last?`Anterior: ${last.s.map(s=>setTxt(s,t)).join(", ")}`:""}</div><div class="ac" style="font-size:14px">${advice(e,last)}</div>
    ${now.length?`<div class="chips num">${now.map((s,i)=>`<button class="on" data-a="delSet" data-v="${esc(id)}" data-i="${i}" aria-label="Eliminar serie ${i+1}">${setTxt(s,t)} ×</button>`).join("")}</div>`:""}
    <div class="set" ${t==="kg"?"":'style="grid-template-columns:1fr auto"'}>${t==="kg"?`<input inputmode="decimal" placeholder="kg" aria-label="Kilos por mancuerna" value="${dk===""?"":esc(String(dk).replace(".",","))}">`:""}<input inputmode="numeric" placeholder="${t==="seg"?"segundos":"reps"}" aria-label="${t==="seg"?"Segundos":"Repeticiones"}"><button class="pri" data-a="addSet" data-v="${esc(id)}" data-t="${t}">Serie</button></div></div>`}).join("")}
  ${r==="P"?`<button class="w" data-a="newEx">Agregar ejercicio</button>`:`<p class="mu" style="margin-top:14px">Los kilos se registran por mancuerna. Ante dolor en una articulación, detener el ejercicio.</p>`}`;
}

// PROGRESO
function week(from){const a=[];for(let i=0;i<7;i++){const k=key(shift(today(),-from-i));a.unshift({k,t:S.log[k]?.length?sum(S.log[k]):null,tr:Object.values(S.train[k]||{}).some(x=>x.length)})}let w=a.filter(x=>x.t);if(!from&&w.length>1)w=w.filter(x=>x.k!==key(today()));
  return{a,n:w.length,p:w.length?w.reduce((s,x)=>s+x.t.p,0)/w.length:0,k:w.length?w.reduce((s,x)=>s+x.t.k,0)/w.length:0,ok:w.filter(x=>R(x.t.p)>=S.meta).length,tr:a.filter(x=>x.tr).length}}
const dl=k=>{const [y,m,d]=k.split("-");return `${+d}/${+m}`};
function bars(w){const mx=Math.max(S.meta*1.15,...w.a.map(x=>x.t?.p||0)),y=v=>112-v/mx*96;
  return `<svg class="ch num" viewBox="0 0 330 134" role="img" aria-label="Proteína por día">${w.a.map((x,i)=>{const X=8+i*42,v=x.t?.p||0;return `<rect x="${X}" y="${y(v)}" width="26" height="${Math.max(0,112-y(v))}" rx="4" fill="${v&&R(v)>=S.meta?"#c98a5b":"#5b4637"}"/>${v?`<text x="${X+13}" y="106" text-anchor="middle" style="fill:${R(v)>=S.meta?"#1a0f07":"#f3f1ee"}">${R(v)}</text>`:""}<text x="${X+13}" y="128" text-anchor="middle">${new Date(x.k+"T12:00").toLocaleDateString("es-AR",{weekday:"narrow"})}</text>`}).join("")}<path d="M4 ${y(S.meta)}H300" stroke="#f3f1ee" stroke-opacity=".55" stroke-dasharray="3 4"/><text x="303" y="${y(S.meta)+4}">${S.meta}</text></svg>`}
function line(pts,un){if(pts.length<2)return `<p class="mu" style="margin-top:8px">El gráfico aparece a partir de dos registros.</p>`;
  pts=pts.slice(-30);const T=pts.map(p=>+new Date(p.d+"T12:00")),v=pts.map(p=>p.v),a=Math.min(...v),b=Math.max(...v),pad=Math.max((b-a)*.25,.5),x=i=>8+(T[i]-T[0])/(T.at(-1)-T[0])*270,y=n=>96-(n-a+pad)/(b-a+2*pad)*84,z=pts.length-1;
  return `<svg class="ch num" viewBox="0 0 330 118" role="img" aria-label="Evolución"><path d="M8 96H278" stroke="#2c2c2c"/><polyline points="${pts.map((p,i)=>x(i)+","+y(p.v)).join(" ")}" fill="none" stroke="#c98a5b" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(z)}" cy="${y(v[z])}" r="4" fill="#c98a5b"/><text x="${x(z)+8}" y="${y(v[z])+4}" style="fill:#f3f1ee">${fmt(v[z])} ${un}</text><text x="8" y="112">${dl(pts[0].d)}</text><text x="278" y="112" text-anchor="end">${dl(pts[z].d)}</text></svg>`}
const avgW=(a,b)=>{const v=[];for(let i=a;i<b;i++){const x=S.peso[key(shift(today(),-i))];if(x)v.push(x)}return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
const score=(s,t)=>Math.max(...s.map(x=>t==="kg"?(x.kg||0)*(1+x.r/30):x.r));
function vProg(){
  const w=week(0),o=week(7),pw=Object.keys(S.peso).sort().map(d=>({d,v:S.peso[d]})),a=avgW(0,7),b=avgW(7,14);
  const done=allEx().filter(e=>sessions(e[0]).length),ex=done.find(e=>e[0]===exSel)||done[0],un=ex?.[5]==="kg"?"kg":ex?.[5]==="seg"?"s":"rep.";
  const s=[];if(w.n){s.push(`${w.n} ${w.n===1?"día registrado":"días registrados"}, ${w.ok} con la meta de proteína cumplida.`);if(o.n){const d=R(w.p-o.p);s.push(d?`La proteína promedio ${d>0?"subió":"bajó"} ${Math.abs(d)} g respecto de los 7 días anteriores.`:"La proteína promedio se mantuvo.")}}
  if(w.tr||w.n)s.push(`${w.tr} ${w.tr===1?"entrenamiento":"entrenamientos"}.`);
  if(a&&b){const d=a-b;s.push(Math.abs(d)<.2?"El peso se mantuvo estable.":`El peso promedio ${d>0?"subió":"bajó"} ${fmt(Math.abs(d))} kg.`)}
  return `<h1>Progreso</h1><h3>Últimos 7 días</h3><div class="card" style="margin-top:0">${w.n?`<div class="two num" style="margin:0"><div><b style="font-size:30px">${R(w.p)} g</b><div class="mu">proteína promedio</div></div><div><b style="font-size:30px">${fmt(R(w.k))}</b><div class="mu">kcal promedio (ref. ${fmt(S.kcal)})</div></div></div><div class="mu" style="margin-top:6px">Días completos, sin contar hoy.</div>${bars(w)}`:""}<p style="margin-top:${w.n?12:0}px">${s.join(" ")||"Sin registros esta semana."}</p></div>
  <h3>Peso corporal</h3><div class="card" style="margin-top:0">${pw.length?`<b class="num" style="font-size:30px">${fmt(a??pw.at(-1).v)} kg</b><div class="mu">${a?"promedio de los últimos 7 días":"último registro"}</div>`:""}${line(pw,"kg")}<div class="set" style="grid-template-columns:1fr auto"><input id="kg" inputmode="decimal" placeholder="Peso de hoy (kg)" aria-label="Peso de hoy"><button class="pri" data-a="peso">Guardar</button></div><button class="link" data-a="pesos" style="margin-top:6px">Ver y corregir registros</button></div>
  <h3>Fuerza por ejercicio</h3><div class="card" style="margin-top:0">${ex?`<select id="exSel" aria-label="Ejercicio">${done.map(e=>`<option value="${esc(e[0])}" ${e===ex?"selected":""}>${esc(e[1])}</option>`).join("")}</select>${line(sessions(ex[0]).map(x=>({d:x.d,v:score(x.s,ex[5])})),un)}<div class="mu">${ex[5]==="kg"?"Máximo estimado para una repetición, según la mejor serie.":"Mejor serie de cada sesión."}</div>`:`<p class="mu">Aparece al registrar el primer entrenamiento.</p>`}</div>`;
}

function render(anim){$("#main").innerHTML={hoy:vHoy,plan:vPlan,train:vTrain,prog:vProg}[tab]();$$("#nav [data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));
  if(anim){scrollTo(0,0);const m=$("#main");m.style.animation="none";m.offsetWidth;m.style.animation=""}}
$("#nav").onclick=e=>{const b=e.target.closest("[data-tab]");if(b){tab=b.dataset.tab;if(tab==="hoy")off=0;render(1)}};
$("#main").onchange=e=>{if(e.target.id==="dish"){dish=e.target.value;render()}if(e.target.id==="exSel"){exSel=e.target.value;render()}};
$("#main").onclick=e=>{const b=e.target.closest("[data-a]");if(!b)return;const v=b.dataset.v,it=S.log[curKey()]||[];({
  day(){off=Math.min(0,off+ +v);render(1)},cfg:settings,ent(){entrySheet(+v)},
  momS(){momSheet(+v)},exportar,bkNo(){S.bkNo=key(shift(today(),7));save();render()},repD(){toToday(it,"Día repetido hoy")},repY(){toToday(S.log[key(shift(today(),-1))],"Día repetido")},
  copy(){const t=sum(it);copy(`Magro, ${curKey()}: ${it.map(i=>`${i.n} (${i.d})`).join("; ")}. Total: ${R(t.p)} de ${S.meta} g de proteína, ${R(t.k)} de ${S.kcal} kcal, ${R(t.c)} g de carbohidratos, ${R(t.f)} g de grasas.`)},
  planT(){planT=v;render()},have(){S.have=S.have.includes(v)?S.have.filter(x=>x!==v):[...S.have,v];save();render()},rec(){recipe(recipes[+v])},
  addDish(){const f=FOODS.find(x=>x.n===dish),a=v===""?null:adds(35-f.p)[+v],l=[entry(f,1,`Mediana (${f.g} g)`)];if(a)l.push(entry({n:a.n,u:"porción",g:a.g,k:a.k,p:a.p,c:a.c,f:a.f},1,a.d));put(l,key(today()),nowMom());toast("Registrado en Hoy");render()},
  rout(){routine=v;render()},
  addSet(){const i=$$("input",b.parentElement),t=b.dataset.t,kg=t==="kg"?num(i[0].value):0,r=R(num(i.at(-1).value)||0);if(kg==null||!r)return toast(t==="kg"?"Completar kilos y repeticiones":"Completar el valor");const d=S.train[key(today())]||={};(d[v]||=[]).push(t==="kg"?{kg,r}:{r});save();render();toast("Serie registrada")},
  delSet(){const k=key(today()),d=S.train[k];if(!d?.[v])return;borrar(()=>{d[v].splice(+b.dataset.i,1);if(!d[v].length)delete d[v];if(!Object.keys(d).length)delete S.train[k]},"Serie eliminada");render()},pesos,
  newEx,peso(){const n=num($("#kg").value);if(!n||n<30||n>300)return toast("Revisar el peso ingresado");S.peso[key(today())]=n;save();render();toast("Peso guardado")}
}[b.dataset.a])?.()};

// PANEL
let cam=null;const stop=()=>{if(cam){const c=cam;cam=null;c.reset()}};
function open(t,h){stop();$("#dt").textContent=t;$("#body").innerHTML=h;const d=$("#dlg");if(!d.open)d.showModal();d.scrollTop=0}
const shut=()=>{$("#dlg").close();document.body.append($("#toast"));render()};$("#close").onclick=shut;$("#dlg").onclose=()=>{if($("#dlg").open)return;document.body.append($("#toast"));stop();$("#body").innerHTML="";render()};
const momSel=()=>`<label>Momento<select id="mom">${order().map(m=>`<option value="${m}" ${m===mom?"selected":""}>${MOM[m]}</option>`).join("")}</select></label>`;
const bindMom=()=>$("#mom").onchange=e=>mom=+e.target.value;
const plu=(u,n)=>n===1||n<1?u:/[aeiou]$/.test(u)?u+"s":u.replace(/ón$/,"on").replace(/z$/,"c")+"es";
const porTxt=f=>`1 ${f.u}${f.g?` (${fmt(f.g)} g)`:""}`;
function history(){const m=new Map();Object.keys(S.log).sort().forEach(d=>S.log[d].forEach(i=>{const fd=fromLog(i);if(!fd)return;const x=m.get(i.n)||{f:fd,n:0};x.n++;x.f=fd;m.delete(i.n);m.set(i.n,x)}));return[...m.values()]}
function drawList(el,fs,empty){el.innerHTML=fs.map((f,i)=>item({n:f.n,d:porTxt(f),p:f.p,k:f.k,c:f.c||0,f:f.f||0},`data-i="${i}"`)).join("")||`<p class="mu" style="margin-top:16px">${empty}</p>`;el.onclick=e=>{const b=e.target.closest("[data-i]");if(b)pick(fs[+b.dataset.i])}}
function register(){
  open(off?"Registrar en "+dl(curKey()):"Registrar",`<input id="q" type="search" placeholder="Buscar comida o producto" aria-label="Buscar"><div class="two" style="grid-template-columns:1fr 1fr 1fr"><button class="pri" id="scan">Escanear</button><button id="fr">Frase</button><button id="make">Crear</button></div><div id="sg"></div><div id="cb"></div><div id="res"></div><div id="pres"></div><button class="w" id="web" hidden>Buscar más en Open Food Facts</button><div id="wres"></div>`);
  const drawProds=q=>{const el=$("#pres");if(!q||!prods?.length){el.innerHTML="";return}const m=find(prodIdx,q).slice(0,40).map(x=>fromProd(x.p));if(!m.length){el.innerHTML="";return}el.innerHTML="<h3>Productos envasados</h3><div></div>";drawList(el.lastChild,m,"")};
  if(!prods)loadProds().then(()=>{const i=$("#q");if(i)drawProds(norm(i.value.trim()))});
  const draw=()=>{const q=norm($("#q").value.trim()),h=history();$("#wres").innerHTML="";$("#web").hidden=!q;
    $("#sg").innerHTML=q?"":seg([["frec","Frecuentes"],["rec","Recientes"],["all","Categorías"],["mine","Propias"]],regT,"regT")+(regT==="all"?`<label>Categoría<select id="cat">${[...new Set(FOODS.map(f=>f.cat))].map(c=>`<option ${c===cat?"selected":""}>${c}</option>`).join("")}</select></label>`:"");if($("#cat"))$("#cat").onchange=e=>{cat=e.target.value;draw()};
 const cs=S.combos.filter(c=>q?norm(c.n).includes(q):regT==="frec"||regT==="mine");$("#cb").innerHTML=cs.length?"<h3>Combos</h3>"+cs.map((c,i)=>{const t=sum(c.items);return item({n:c.n,d:c.items.map(x=>x.n).join(", "),...t},`data-c="${i}"`)}).join("")+(q?"":"<h3>Comidas</h3>"):"";$("#cb").onclick=e=>{const b=e.target.closest("[data-c]");if(b)comboSheet(cs[+b.dataset.c])};
    drawProds(q);
    const all=[...S.mine,...FOODS.filter(f=>!S.mine.some(m=>m.n===f.n))];
    const l=q?find(all,q).slice(0,40):regT==="frec"?h.sort((a,b)=>b.n-a.n).slice(0,20).map(x=>x.f):regT==="rec"?h.reverse().slice(0,20).map(x=>x.f):regT==="mine"?S.mine:FOODS.filter(f=>f.cat===cat);
    drawList($("#res"),l,q?"Sin coincidencias en la lista.":regT==="mine"?"Todavía no hay comidas propias.":"Aparecen a medida que se registran comidas.")};
  if(regT==="frec"&&!history().length&&!S.combos.length)regT="all";
  $("#q").oninput=draw;$("#sg").onclick=e=>{const b=e.target.closest("[data-v]");if(b){regT=b.dataset.v;draw()}};$("#scan").onclick=scan;$("#make").onclick=create;$("#fr").onclick=()=>frase();$("#web").onclick=webSearch;draw();
}
$("#add").onclick=()=>{if(tab!=="hoy")off=0;mom=nowMom();regT=history().length||S.combos.length?"frec":"all";register()};
function frase(txt=""){open("Registrar con una frase",`<label>Qué comiste<textarea id="tx" rows="3" placeholder="2 milanesas con puré, 200 g de arroz y un yogur">${esc(txt)}</textarea></label><p class="mu" style="margin-top:6px">También se puede dictar con el micrófono del teclado. Los gramos se toman ya cocidos.</p><div id="fl"></div>${momSel()}<div class="card" id="pv" hidden></div><button class="pri w" id="ok">Registrar</button>`);bindMom();
  const src=[...S.combos.map(c=>({n:c.n,u:"combo",g:0,...sum(c.items),combo:c,own:1})),...S.mine.map(f=>({...f,own:1})),...FOODS.filter(f=>!S.mine.some(m=>m.n===f.n))];let it=[];
  const por=x=>x.g&&x.f.g?(tipo(x.f)?aPorc(x.f,x.g,"cocido",rinde(x.f)):x.g/x.f.g):x.q,tot=()=>{$("#pv").hidden=!it.length;$("#pv").innerHTML=mac(sum(it.map(x=>entry(x.f,por(x),""))),1)};
  const draw=no=>{$("#fl").innerHTML=it.map((x,i)=>`<div class="set" style="grid-template-columns:1fr 74px 44px;align-items:center"><select data-f="${i}" aria-label="Comida">${x.alt.map((f,j)=>`<option value="${j}" ${f===x.f?"selected":""}>${esc(f.n)}</option>`).join("")}</select><input data-q="${i}" inputmode="decimal" aria-label="${x.g?"Gramos":"Cantidad"}" value="${fmt(x.g||x.q,2).replace(/\./g,"")}"><button class="ic" data-x="${i}" aria-label="Quitar">×</button></div><div class="mu">${x.g?"gramos":"× "+esc(porTxt(x.f))}</div>`).join("")+(no?.length?`<p class="ac" style="font-size:14px;margin-top:12px">Sin reconocer: ${esc(no.join(", "))}.</p>`:"");
    $$("[data-f]").forEach(e=>e.onchange=()=>{const x=it[e.dataset.f];x.f=x.alt[+e.value];draw(no)});$$("[data-q]").forEach(e=>e.oninput=()=>{const x=it[e.dataset.q],v=num(e.value)||0;x.g?x.g=v||.01:x.q=v;tot()});$$("[data-x]").forEach(e=>e.onclick=()=>{it.splice(+e.dataset.x,1);draw(no)});tot()};
  $("#tx").oninput=()=>{const x=leerFrase($("#tx").value,src);it=x.items;draw(x.no)};if(txt)$("#tx").oninput();
  $("#ok").onclick=()=>{const l=it.filter(x=>por(x)>0);if(!l.length)return toast("Escribir al menos una comida");put(l.flatMap(x=>x.f.combo?Array(Math.max(1,R(x.q))).fill(0).flatMap(()=>x.f.combo.items):[entry(x.f,por(x),x.g?R(x.g)+" g":x.f.u==="plato"&&x.q!==1?`${fmt(x.q,2)} platos (${R(x.f.g*x.q)} g)`:`${fmt(x.q,2)} ${plu(x.f.u,x.q)}${x.f.g?` (${R(x.f.g*x.q)} g)`:""}`,x.g&&tipo(x.f)?{gr:x.g,modo:"cocido"}:{})]));shut();toast("Registrado")}}
function rapido(ed){const o=ed?S.log[ed.day][ed.n]:{},v=x=>o[x]==null?"":fmt(o[x]).replace(/\./g,"");open(ed?"Corregir registro":"Macros sueltos",`<p class="mu">Para una comida de la que solo se conocen los números.</p><label>Nombre (opcional)<input id="n" value="${esc(o.n||"")}"></label><div class="two"><label>Proteínas (g)<input id="p" inputmode="decimal" value="${v("p")}"></label><label>Carbohidratos (g)<input id="c" inputmode="decimal" value="${v("c")}"></label><label>Grasas (g)<input id="f" inputmode="decimal" value="${v("f")}"></label><label>Calorías<input id="k" inputmode="decimal" placeholder="Automático" value="${v("k")}"></label></div>${momSel()}<button class="pri w" id="ok">${ed?"Guardar":"Registrar"}</button>`);bindMom();
  $("#ok").onclick=()=>{const g=i=>num($("#"+i).value),p=g("p")||0,c=g("c")||0,f=g("f")||0,k=g("k")??4*p+4*c+9*f;if(!k&&!p)return toast("Completar al menos un valor");commit({n:$("#n").value.trim()||"Macros sueltos",d:"Carga directa",k,p,c,f},ed)}}
const mac=(f,q)=>`<b class="num" style="font-size:26px">${fmt(R(f.k*q))} kcal</b><div class="mu num">${R(f.p*q)} g de proteína · ${R((f.c||0)*q)} g de carbohidratos · ${R((f.f||0)*q)} g de grasas</div>${extTxt(esc3(f,q))?`<div class="mu num">${extTxt(esc3(f,q))}</div>`:""}`;
// CRUDO Y COCIDO. Gramos cocidos que rinde 1 g crudo (promedios; editable por producto)
const TIPOS={fideos:["Fideos secos",2.25],arroz:["Arroz",2.8],integral:["Arroz integral",2.6],legumbres:["Legumbres secas",2.4],fresca:["Pasta fresca",1.3],rellena:["Pasta rellena",1.2],noquis:["Ñoquis",1.1],polenta:["Polenta",4.5],quinoa:["Quinoa",2.8],cuscus:["Cuscús",2.5],carne:["Carne, pollo o pescado",.75]};
const COC=/^(Fideos (integrales )?hervidos|Arroz (blanco|integral) cocido|Lentejas cocidas|Garbanzos cocidos|Porotos|Arvejas partidas|Quinoa|Cuscús|Polenta sola)/;
// Tipo según nombre, categorías y valores: un producto seco ronda las 350 kcal cada 100 g; uno ya cocido o en lata, mucho menos
function tipo(f){if(f.t!=null)return TIPOS[f.t]?f.t:"";if(!f.src&&f.cat==="Carnes y pescados"&&/^(Pechuga|Pata y muslo|Pollo desm|Bife de|Carne picada|Roast|Osobuco|Falda|Lomo de|Bondiola de|Merluza|Salmón|Trucha|Corvina|Pejerrey|Pavo|Conejo|Cordero)/.test(f.n))return"carne";if(!f.src&&!COC.test(f.n))return"";if(!f.g)return"";
  const n=norm(f.n),a=n+" "+(f.tags||""),k=f.k/f.g*100,gr=(f.f||0)/f.g*100;
  if(f.src&&/instant noodle|instant-noodle|sopa|ensalada|salsa|gallet|tostad|alfajor|harina|flour|leche|milk|bebida|drink|postre|dessert|barra|snack|inflad|puffed|crocant|cereal|copos|cake|risotto|listo|prepared|fideos? instant|pasta de |pasta mani|vinagre|aceite/.test(a)&&!/polenta/.test(n))return"";
  const dry=!f.src||k>=290&&gr<9;
  if(/polenta/.test(a))return dry?"polenta":"";if(/quinoa|quinua/.test(a))return dry?"quinoa":"";if(/cuscus|couscous|cous cous/.test(a))return dry?"cuscus":"";
  if(/noqui|gnocchi/.test(a))return k>=300?(/pastas/.test(a)?"fideos":""):"noquis";
  if(/raviol|sorrentin|capelet|tortelet|agnolot|panzott|canelon|stuffed-pasta/.test(a))return k>=130?"rellena":"";
  if(/arroz|rices/.test(a))return dry?(/integral|brown/.test(a)?"integral":"arroz"):"";
  if(/fideo|spag|espag|tallarin|tirabuz|mostachol|macarr|penne|fus+il|codito|monito|rigat|cintas|foratin|municion|dedalit|cabello de angel|linguin|fet+uc|lasagn|lasan|pastas|\bpasta\b|noodles/.test(a)){if(dry)return"fideos";if(k<190||gr>=9)return"";return!/fresc|fresh/.test(a)&&/matarazzo|lucchetti|luchetti|don vicente|marolio|favorita|terrabusi|canale|knorr|barilla|de cecco|molto|cica|bauza|arcor|dia\b|carrefour|coto/.test(a)?"fideos":"fresca"}
  if(/lenteja|garbanzo|poroto|arveja|legumes|lentils|chickpeas|beans|pulses/.test(a))return dry?"legumbres":"";return""}
const rinde=f=>S.rinde[f.n]||TIPOS[tipo(f)]?.[1]||1;
// Pasa gramos pesados (crudos o cocidos) a porciones del alimento, según cómo estén expresados sus valores
const aPorc=(f,g,modo,y)=>(f.src?(modo==="crudo"?g:g/y):(modo==="crudo"?g*y:g))/f.g;
function pickSeco(f,ed){const t=tipo(f),M=t==="carne"?(f.src?150:f.g):250,Z={Chica:R(M*.7),Mediana:M,Grande:R(M*1.4)},o=ed&&S.log[ed.day][ed.n];let y=rinde(f),modo=o?.modo||(S.modo==="crudo"?"crudo":"cocido"),g=o?(o.gr??o.q*f.g*(f.src&&modo==="cocido"?y:1)):modo==="crudo"?R(M/y):M,edit=!!o;
  open(f.n,`<p class="mu">${f.src?"Valores del producto, en crudo":"Valores estimados, en cocido"} · ${fmt(f.k/f.g*100,0)} kcal y ${fmt(f.p/f.g*100)} g de proteína cada 100 g</p><div class="seg"><button data-m="crudo">Pesado crudo</button><button data-m="cocido">Pesado cocido</button></div>
  <label><span id="gl"></span><input id="gr" inputmode="decimal"></label><div class="chips">${Object.keys(Z).map(x=>`<button data-z="${x}">${x}</button>`).join("")}</div><p class="ac num" id="eq" style="font-size:14px;margin-top:10px"></p><div class="card" id="pv"></div>${momSel()}
  <button class="pri w" id="ok">${ed?"Guardar cambio":"Registrar"}</button><label>Rendimiento: 100 g crudos equivalen a (g cocidos)<input id="ri" inputmode="decimal" value="${R(y*100)}"></label><p class="mu" style="margin-top:6px">Promedio para ${TIPOS[t][0].toLowerCase()}. Para mayor precisión, pesar una vez crudo y cocido: el valor queda guardado para este alimento.</p>
  ${S.mine.some(m=>m.n===f.n)?`<div class="two"><button id="edt">Editar</button><button id="del">Quitar de propias</button></div>`:`<button class="w" id="keep">Guardar en propias</button>`}${f.src?`<label>Tipo de alimento<select id="tp">${Object.entries(TIPOS).map(([k,x])=>`<option value="${k}" ${k===t?"selected":""}>${x[0]}</option>`).join("")}<option value="">No requiere cocción</option></select></label>`:""}`);
  const upd=w=>{$$("[data-m]").forEach(b=>b.classList.toggle("on",b.dataset.m===modo));$("#gl").textContent=modo==="crudo"?"Gramos en crudo":"Gramos ya cocido";if(w)$("#gr").value=R(g);
    $("#eq").textContent=modo==="crudo"?`Equivale a unos ${R(g*y)} g cocidos.`:`Equivale a unos ${R(g/y)} g en crudo.`;$("#pv").innerHTML=mac(f,aPorc(f,g,modo,y));const c=modo==="crudo"?g*y:g;$$("[data-z]").forEach(b=>b.classList.toggle("on",Math.abs(Z[b.dataset.z]-c)<3))};
  $$("[data-m]").forEach(b=>b.onclick=()=>{if(b.dataset.m===modo)return;modo=b.dataset.m;if(!edit)g=modo==="crudo"?g/y:g*y;S.modo=modo;save();upd(!edit)});
  $$("[data-z]").forEach(b=>b.onclick=()=>{edit=false;g=modo==="crudo"?Z[b.dataset.z]/y:Z[b.dataset.z];upd(1)});
  $("#gr").oninput=e=>{edit=true;g=num(e.target.value)||0;upd()};
  $("#ri").onchange=e=>{const v=num(e.target.value);if(!v||v<50||v>800){e.target.value=R(y*100);return toast("Revisar el rendimiento")}y=v/100;S.rinde[f.n]=y;save();upd();toast("Rendimiento guardado")};
  bindMom();upd(1);
  $("#ok").onclick=()=>{if(!g)return toast("Completar los gramos");commit(entry(f,aPorc(f,g,modo,y),`${R(g)} g ${modo==="crudo"?"en crudo":"ya cocido"}`,{gr:g,modo}),ed)};
  mineBtns(f);if($("#tp"))$("#tp").onchange=e=>{const x={...f,t:e.target.value};delete S.rinde[f.n];keep(x);pick(x,ed)}}
function mineBtns(f){if($("#keep"))$("#keep").onclick=e=>{S.mine.unshift(f);save();e.target.disabled=true;e.target.textContent="Guardada"};
  if($("#edt"))$("#edt").onclick=()=>{const m=S.mine.find(m=>m.n===f.n);m.ing?builder(m):label({...m,nom:m.n,old:m.n})};
  if($("#del"))$("#del").onclick=()=>{borrar(()=>S.mine=S.mine.filter(m=>m.n!==f.n),"Quitada de propias");shut()}}
// Valores calculados sobre el peso ya cocido
const cooked=f=>["Platos","Pastas y arroces","Guisos y sopas","Carnes y pescados","Legumbres y proteínas vegetales"].includes(f.cat)&&!/lata|^Tofu|^Hummus|^Anchoas|^Kanikama/.test(f.n)||/^(Papas? |Puré de (papa|batata|calabaza)|Batata|Calabaza|Mandioca)|cocid|hervid/.test(f.n)&&f.cat!=="Snacks";
function pick(f,ed){
  const my=f.src&&S.mine.find(m=>m.n===f.n&&m.t!=null);if(my&&f.t==null)f={...f,t:my.t};if(tipo(f))return pickSeco(f,ed);
  const pl=f.u==="plato"&&f.g,Z={Chica:.7,Mediana:1,Grande:1.4},o=ed&&S.log[ed.day][ed.n];let q=o?.q??1,z=pl?Object.keys(Z).find(x=>Math.abs(Z[x]-q)<.005)||null:null,uw=f.src?S.uni[f.n]||f.uw||0:0;
  open(f.n,`<p class="mu">Referencia: ${esc(porTxt(f))}${f.src?"":". Valores estimados."}</p>${cooked(f)?`<p class="ac" style="font-size:14px;margin-top:4px">Pesar ya cocido, listo para comer.</p>`:""}${pl?`<div class="chips">${Object.keys(Z).map(x=>`<button data-z="${x}">${x}</button>`).join("")}</div>`:`<div class="${f.src&&f.g?"two":""}" style="margin-top:0"><label>Cantidad (${esc(f.u)})<input id="qty" inputmode="decimal"></label>${f.src&&f.g?`<label><span id="ul"></span><input id="un" inputmode="decimal" placeholder="Falta el peso"></label>`:""}</div>`}
  ${f.g?`<label>${cooked(f)?"Gramos ya cocido":"Gramos o ml"}<input id="gr" inputmode="decimal"></label>`:""}${momSel()}<div class="card" id="pv"></div><button class="pri w" id="ok">${ed?"Guardar cambio":"Registrar"}</button>${f.src&&f.g?`<label>Peso de una unidad (g), para contar por unidades<input id="uw" inputmode="decimal" value="${uw?fmt(uw,2):""}" placeholder="Una galletita, por ejemplo"></label>`:""}${S.mine.some(m=>m.n===f.n)?`<div class="two"><button id="edt">Editar</button><button id="del">Quitar de propias</button></div>`:`<button class="w" id="keep">Guardar en propias</button>`}${f.src&&f.g?`<label>Si se cocina antes de comer, indicar el tipo<select id="tp"><option value="">No corresponde</option>${Object.entries(TIPOS).map(([k,x])=>`<option value="${k}">${x[0]}</option>`).join("")}</select></label>`:""}`);
  const F=n=>fmt(n,2).replace(/\./g,""),upd=de=>{$("#pv").innerHTML=mac(f,q);$$("[data-z]").forEach(b=>b.classList.toggle("on",b.dataset.z===z));if($("#qty")&&de!=="qty")$("#qty").value=F(q);if(f.g&&de!=="gr")$("#gr").value=R(q*f.g);
    if($("#un")){$("#un").disabled=!uw;$("#ul").textContent=uw?`Unidades (${fmt(uw,1)} g)`:"Unidades";if(de!=="un")$("#un").value=uw?F(q*f.g/uw):""}};
  let porUn=o?.un!=null;
  $$("[data-z]").forEach(b=>b.onclick=()=>{z=b.dataset.z;q=Z[z];upd()});
  if($("#qty"))$("#qty").oninput=e=>{q=num(e.target.value)||0;porUn=false;upd("qty")};
  if($("#un"))$("#un").oninput=e=>{q=(num(e.target.value)||0)*uw/f.g;porUn=true;upd("un")};
  if(f.g)$("#gr").oninput=e=>{q=(num(e.target.value)||0)/f.g;z=null;porUn=false;upd("gr")};
  if($("#uw"))$("#uw").onchange=e=>{const v=num(e.target.value);if(!v){delete S.uni[f.n];uw=0}else{uw=v;S.uni[f.n]=v;q=uw/f.g;porUn=true}save();upd()};
  bindMom();upd();
  $("#ok").onclick=()=>{if(!q)return toast("Completar la cantidad");const n=porUn&&uw?q*f.g/uw:null;commit(entry(f,q,n!=null?`${fmt(n,2)} ${n===1?"unidad":"unidades"} (${R(f.g*q)} g)`:pl?(z?`${z} (${R(f.g*q)} g)`:R(f.g*q)+" g"):`${fmt(q,2)} ${plu(f.u,q)}${f.g?` (${R(f.g*q)} g)`:""}`,n!=null?{un:n}:{}),ed)};
  mineBtns(f);if($("#tp"))$("#tp").onchange=e=>{if(!e.target.value)return;const x={...f,t:e.target.value};keep(x);pick(x,ed)};
}
const keep=f=>{S.mine=[f,...S.mine.filter(m=>m.n!==f.n)];save()};
function create(){open("Crear comida",`<p class="mu">Para productos envasados, alcanza con una foto de la tabla nutricional.</p><button class="pri w" id="ph">Leer foto de la etiqueta</button><button class="w" id="b">Cargar datos a mano</button><button class="w" id="a">Armar plato por ingredientes</button><button class="w" id="rq">Registrar macros sueltos</button><input id="ff" type="file" accept="image/*" hidden>`);$("#a").onclick=()=>builder();$("#b").onclick=()=>label();$("#rq").onclick=()=>rapido();foto(()=>({}))}
// Conecta el botón de foto; prev() conserva lo ya escrito y el código escaneado
function foto(prev){$("#ph").onclick=()=>$("#ff").click();$("#ff").onchange=async e=>{const f=e.target.files[0];if(!f)return;const p=prev();
  open("Leyendo etiqueta",`<p class="mu">Puede demorar unos segundos. La primera vez se descarga el lector (unos 6 MB).</p>`);const el=$("#body").firstChild;let v=null;
  try{v=await leerFoto(f)}catch(x){console.warn(x)}if(!el.isConnected)return;
  if(!v||!v.n)return label({...p,file:f},v?"No se encontró la tabla nutricional. Probar con una foto más cercana, derecha y con buena luz, o completar a mano.":"No se pudo usar el lector. Revisar la conexión y reintentar, o completar a mano.");
  label({...p,...v,file:f},v.ok?"Datos leídos de la foto. Comparar con la etiqueta antes de guardar.":"Lectura incompleta o con valores que no coinciden entre sí. Revisar cada número con la etiqueta.")}}
let fotoURL=null;
function label(o={},note=""){if(typeof o==="string")o={n:o};const nom=typeof o.n==="string"?o.n:o.nom||"",val=x=>o[x]==null?"":fmt(o[x],2).replace(/\./g,"");if(fotoURL){URL.revokeObjectURL(fotoURL);fotoURL=null}if(o.file)fotoURL=URL.createObjectURL(o.file);
  open("Datos de etiqueta",`${note?`<p class="ac" style="font-size:14px">${note}</p>`:""}${fotoURL?`<img src="${fotoURL}" alt="Foto de la etiqueta" style="width:100%;max-height:44vh;object-fit:contain;border-radius:12px;margin-top:10px;background:#000">`:""}<button class="w" id="ph">${fotoURL?"Usar otra foto":"Leer foto de la etiqueta"}</button><input id="ff" type="file" accept="image/*" hidden>
  <label>Nombre<input id="n" value="${esc(nom)}"></label><label>Gramos o ml a los que corresponden los valores<input id="g" inputmode="decimal" value="${val("g")}"></label><div class="two"><label>Calorías (kcal)<input id="k" inputmode="decimal" value="${val("k")}"></label><label>Proteínas (g)<input id="p" inputmode="decimal" value="${val("p")}"></label><label>Carbohidratos (g)<input id="c" inputmode="decimal" value="${val("c")}"></label><label>Grasas totales (g)<input id="f" inputmode="decimal" value="${val("f")}"></label></div><h3>Opcionales</h3><div class="two" style="margin-top:0;grid-template-columns:1fr 1fr 1fr"><label style="margin-top:0">Fibra (g)<input id="fi" inputmode="decimal" value="${val("fi")}"></label><label style="margin-top:0">Azúcares (g)<input id="az" inputmode="decimal" value="${val("az")}"></label><label style="margin-top:0">Sodio (mg)<input id="so" inputmode="decimal" value="${val("so")}"></label></div><label>Unidades en esa porción (por ejemplo, 6 galletitas)<input id="nu" inputmode="decimal" value="${val("nu")||(o.uw&&o.g?fmt(o.g/o.uw,2):"")}"></label>${o.code?`<p class="mu" style="margin-top:12px">Código ${esc(o.code)}: la próxima vez se reconoce al escanearlo.</p>`:""}<button class="pri w" id="ok">Guardar y continuar</button>`);
  const v=i=>num($("#"+i).value);foto(()=>({nom:$("#n").value.trim(),code:o.code,old:o.old,t:o.t}));
  $("#ok").onclick=()=>{const n=$("#n").value.trim();if(!n||v("k")==null||v("p")==null)return toast("Completar nombre, calorías y proteínas");const e=4*v("p")+4*(v("c")||0)+9*(v("f")||0),k=v("k");
    if((v("g")&&v("p")+(v("c")||0)+(v("f")||0)>v("g")*1.05||Math.abs(e-k)>Math.max(40,k*.35))&&!confirm("Los valores no coinciden entre sí. ¿Guardar de todos modos?"))return;
    const f={n,u:"porción",g:v("g")||0,k,p:v("p"),c:v("c")||0,f:v("f")||0,src:1,tags:o.tags,...(o.t!=null?{t:o.t}:{}),...(o.code?{code:o.code}:{})};EXT.forEach(x=>{if(v(x)!=null)f[x]=v(x)});if(v("nu")&&f.g){f.uw=f.g/v("nu");delete S.uni[n]}
    if(o.old){if(o.old!==n&&S.rinde[o.old]){S.rinde[n]=S.rinde[o.old]}S.mine=S.mine.filter(m=>m.n!==o.old)}keep(f);pick(f)}}
const ingPor=x=>tipo(x.f)?aPorc(x.f,x.g,x.modo||"cocido",rinde(x.f)):x.g/x.f.g,ingPeso=x=>tipo(x.f)&&x.modo==="crudo"?x.g*rinde(x.f):x.g;
function builder(o){const m=o?o.ing.map(x=>({...x})):[];
  open(o?"Editar plato":"Plato por ingredientes",`<label>Nombre<input id="n" value="${esc(o?.n||"")}"></label><label>Agregar ingrediente<input id="i" type="search" placeholder="Buscar comida o producto"></label><div id="sr"></div><div id="l"></div><label>Porciones que rinde<input id="s" inputmode="decimal" value="${o?.por?fmt(o.por,2):1}"></label><div class="card" id="pv"></div><button class="pri w" id="ok">Guardar y continuar</button><p class="mu" style="margin-top:10px">Pesos sin piel ni hueso. En fideos, arroz, legumbres y carnes se puede elegir crudo o cocido.</p>`);
  const get=()=>{const s=num($("#s").value)||1,t=sum(m.map(x=>{const z=ingPor(x);return{k:x.f.k*z,p:x.f.p*z,c:(x.f.c||0)*z,f:(x.f.f||0)*z}}));return{u:"plato",g:R(m.reduce((a,x)=>a+ingPeso(x),0)/s),k:t.k/s,p:t.p/s,c:t.c/s,f:t.f/s,por:s}},upd=()=>$("#pv").innerHTML=mac(get(),1)+'<div class="mu">por porción</div>';
  const draw=()=>{$("#l").innerHTML=m.map((x,i)=>`<div class="set" style="grid-template-columns:1fr 78px auto;align-items:center"><span>${esc(x.f.n)}${tipo(x.f)?`<br><button class="link" data-o="${i}" style="min-height:32px;font-size:14px">${x.modo==="crudo"?"Peso crudo":"Peso cocido"} ⇄</button>`:""}</span><input inputmode="decimal" data-g="${i}" value="${fmt(x.g).replace(/\./g,"")}" aria-label="Gramos de ${esc(x.f.n)}"><button data-x="${i}">Quitar</button></div>`).join("");
    $$("[data-g]").forEach(x=>x.oninput=()=>{m[x.dataset.g].g=num(x.value)||0;upd()});$$("[data-o]").forEach(x=>x.onclick=()=>{const y=m[x.dataset.o];y.modo=y.modo==="crudo"?"cocido":"crudo";draw()});$$("[data-x]").forEach(x=>x.onclick=()=>{m.splice(+x.dataset.x,1);draw()});upd()};
  const src=[...S.mine.filter(f=>f.n!==o?.n),...FOODS].filter(f=>f.g>0);let hits=[];loadProds();
  $("#i").oninput=e=>{const q=e.target.value.trim();hits=q?[...find(src,q).slice(0,6),...find(prodIdx,q).slice(0,6).map(x=>fromProd(x.p))]:[];$("#sr").innerHTML=hits.map((f,i)=>item({n:f.n,d:porTxt(f),p:f.p,k:f.k},`data-h="${i}"`)).join("")};
  $("#sr").onclick=e=>{const b=e.target.closest("[data-h]");if(!b)return;const {ing,...f}=hits[+b.dataset.h];m.push({f,g:f.g,modo:tipo(f)?"cocido":undefined});$("#i").value="";$("#sr").innerHTML="";draw()};
  $("#s").oninput=upd;draw();
  $("#ok").onclick=()=>{const n=$("#n").value.trim(),g=get();if(!n||!g.g)return toast("Completar nombre e ingredientes");const f={n,...g,ing:m};if(o)S.mine=S.mine.filter(x=>x.n!==o.n);keep(f);pick(f)}}
function entrySheet(n){const day=curKey(),i=S.log[day]?.[n],ed={day,n};if(!i)return render();const fd=fromLog(i);mom=i.m;
  open(i.n,`<p class="mu">${esc(i.d)}</p><div class="card">${mac(i,1)}</div>${momSel()}<button class="pri w" id="ok">Guardar momento</button><button class="w" id="cq">Corregir cantidad</button>${fd?`<button class="w" id="re">Registrar otra vez</button>`:""}<button class="w" id="rm">Eliminar</button>`);bindMom();
  $("#ok").onclick=()=>{i.m=mom;save();shut()};$("#cq").onclick=()=>fd?pick(fd,ed):rapido(ed);if(fd)$("#re").onclick=()=>pick(fd);
  $("#rm").onclick=()=>{borrar(()=>{S.log[day].splice(n,1);if(!S.log[day].length)delete S.log[day]},"Registro eliminado");shut()}}
function recipe(r){off=0;mom=nowMom();open(r.n,`<div class="card">${mac(r,1)}</div><h3>Ingredientes para una porción</h3>${Object.entries(r.m).map(([i,g])=>`<div class="it"><span>${ING[i][0]}</span><span class="mu num">${g} g</span></div>`).join("")}<p class="mu" style="margin-top:8px">Pesos ya cocidos cuando corresponde.</p><h3>Preparación</h3><p>${r.prep}</p>${r.v?'<p class="mu" style="margin-top:8px">Apta para vianda: conservar en frío y consumir dentro de los 3 días.</p>':""}<button class="pri w" id="ok">Elegir porción y registrar</button>`);$("#ok").onclick=()=>pick({n:r.n,u:"plato",g:r.g,k:r.k,p:r.p,c:r.c,f:r.f})}
function pesos(){const l=Object.keys(S.peso).sort().reverse();open("Registros de peso",`<div class="two" style="grid-template-columns:1fr 1fr"><label style="margin-top:0">Fecha<input id="fd" type="date" max="${key(today())}" value="${key(today())}"></label><label style="margin-top:0">Peso (kg)<input id="kv" inputmode="decimal"></label></div><button class="pri w" id="ok">Guardar</button>${l.slice(0,60).map(d=>`<div class="set" style="grid-template-columns:1fr auto auto;align-items:center"><span>${new Date(d+"T12:00").toLocaleDateString("es-AR",{day:"numeric",month:"short",year:"numeric"})}</span><b class="num">${fmt(S.peso[d])} kg</b><button data-x="${esc(d)}">Quitar</button></div>`).join("")}`);
  $("#ok").onclick=()=>{const v=num($("#kv").value),d=$("#fd").value;if(!v||v<30||v>300||!/^\d{4}-\d\d-\d\d$/.test(d)||d>key(today()))return toast("Revisar fecha y peso");S.peso[d]=v;save();pesos();toast("Peso guardado")};
  $$("[data-x]").forEach(b=>b.onclick=()=>{borrar(()=>delete S.peso[b.dataset.x],"Peso eliminado");shut()})}
function newEx(){open("Agregar ejercicio",`<label>Nombre<input id="n"></label><label>Tipo<select id="t"><option value="kg">Con peso</option><option value="rep">Peso corporal</option><option value="seg">Por tiempo</option></select></label><div class="two"><label>Series<input id="s" inputmode="numeric" value="3"></label><label>Máximo por serie<input id="h" inputmode="numeric" value="12"></label></div><button class="pri w" id="ok">Guardar</button>`);
  $("#ok").onclick=()=>{const n=$("#n").value.trim(),h=R(num($("#h").value)||0),s=R(num($("#s").value)||0);if(!n||!h||!s)return toast("Completar los datos");S.exs.push(["x"+Date.now(),n,s,Math.max(1,R(h*.66)),h,$("#t").value,""]);save();shut()}}

// OPEN FOOD FACTS
const FLD="code,product_name,product_name_es,brands,nutriments,serving_quantity,serving_size,categories_tags",OFF="https://world.openfoodfacts.org";
function fromOFF(x){const u=x.nutriments||{},v=a=>num(u[a+"_100g"]),k=v("energy-kcal")??(v("energy")!=null?v("energy")/4.184:null),p=v("proteins");if(k==null||p==null)return null;const q=num(x.serving_quantity)||0,g=q||100,z=g/100;
  return{n:[x.product_name_es||x.product_name||"Producto",String(x.brands||"").split(",")[0].trim()].filter(Boolean).join(" · "),u:"porción",g,k:k*z,p:p*z,c:(v("carbohydrates")||0)*z,f:(v("fat")||0)*z,src:1,tags:(x.categories_tags||[]).filter(t=>/pasta|rice|gnocchi|legume|lentil|bean|pulse|chickpea|polenta|noodle|quinoa|couscous/.test(t)).join(" "),...Object.fromEntries([["fi",v("fiber"),1],["az",v("sugars"),1],["so",v("sodium"),1000]].filter(e=>e[1]!=null).map(([e,n,m])=>[e,n*m*z])),...(q&&uSrv(norm(x.serving_size||""),q)?{uw:uSrv(norm(x.serving_size||""),q)}:{})}}
async function getJ(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==404)throw 0;return await r.json()}finally{clearTimeout(t)}}
async function webSearch(){const q=$("#q").value.trim(),el=$("#wres");el.innerHTML='<p class="mu" style="margin-top:12px">Buscando</p>';
  try{const j=await getJ(`${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=24&tagtype_0=countries&tag_contains_0=contains&tag_0=argentina&fields=${FLD}`);if(el.isConnected)drawList(el,(j.products||[]).map(fromOFF).filter(Boolean),"Sin resultados. Probar con la marca o cargar los datos de la etiqueta.")}
  catch(e){el.innerHTML='<p class="mu" style="margin-top:12px">La base de productos no respondió. Reintentar en un minuto.</p>'}}
async function byCode(c){open("Buscando producto",`<p class="mu">Código ${esc(c)}</p>`);const el=$("#body").firstChild;
  const z=c.replace(/^0+/,""),own=S.mine.find(m=>m.code&&m.code.replace(/^0+/,"")===z);if(own)return pick(own);await loadProds();if(!el.isConnected)return;const loc=prods?.find(p=>p[0].replace(/^0+/,"")===z);if(loc)return pick(fromProd(loc));
  try{const j=await getJ(`${OFF}/api/v2/product/${encodeURIComponent(c)}.json?fields=${FLD}`);if(!el.isConnected)return;const f=j.product&&fromOFF(j.product);if(f)pick(f);else label({nom:j.product?.product_name||"",code:c},"El producto no está en la base. Alcanza con una foto de la tabla nutricional o cargar los datos a mano.")}
  catch(e){if(el.isConnected){open("Sin respuesta",`<p class="mu">La base de productos no respondió.</p><button class="pri w" id="r">Reintentar</button><button class="w" id="l">Cargar datos de etiqueta</button>`);$("#r").onclick=()=>byCode(c);$("#l").onclick=()=>label({code:c})}}}
function scan(){open("Escanear código",`<video id="v" playsinline muted autoplay></video><button class="w" id="luz" hidden>Encender linterna</button><p class="mu" id="st">Centrar el código de barras en la imagen.</p><label>Número del código<input id="cd" inputmode="numeric"></label><button class="w" id="go">Buscar por número</button>`);
  const v=$("#v"),fail=()=>{if(v.isConnected){v.remove();$("#st").textContent="No se pudo usar la cámara. Revisar el permiso o ingresar el número."}};
  $("#go").onclick=()=>{const c=$("#cd").value.replace(/\D/g,"");c.length>=8?byCode(c):toast("Revisar el número")};
  const go=async()=>{if(!v.isConnected)return;const F=ZXing.BarcodeFormat,rd=new ZXing.MultiFormatReader(),cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});
    rd.setHints(new Map([[ZXing.DecodeHintType.POSSIBLE_FORMATS,[F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E]],[ZXing.DecodeHintType.TRY_HARDER,true]]));
    try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment",width:{ideal:1280},height:{ideal:720}}}),me={reset(){st.getTracks().forEach(t=>t.stop())}};
      if(!v.isConnected||!$("#dlg").open)return me.reset();cam=me;v.srcObject=st;await v.play();const tr=st.getVideoTracks()[0];if(tr?.getCapabilities?.().torch){let on=false;const b=$("#luz");b.hidden=false;b.onclick=async()=>{try{await tr.applyConstraints({advanced:[{torch:!on}]});on=!on;b.textContent=on?"Apagar linterna":"Encender linterna"}catch(e){b.hidden=true}}}let prev="";
      const tick=()=>{if(cam!==me)return;if(v.videoWidth){const k=Math.min(1,1000/v.videoWidth);cv.width=v.videoWidth*k;cv.height=v.videoHeight*k;cx.drawImage(v,0,0,cv.width,cv.height);
        try{const c=rd.decodeWithState(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv)))).getText();if(c===prev){stop();return byCode(c)}prev=c}catch(e){}}
        setTimeout(tick,150)};tick()}catch(e){if(v.isConnected){stop();fail()}}};
  if(window.ZXing)return go();const s=document.createElement("script");s.src="zxing.js";s.onload=go;s.onerror=fail;document.head.append(s)}

// Mifflin-St Jeor por nivel de actividad. Los datos quedan solo en el teléfono.
const ACT=[[1.35,"Sentado casi todo el día"],[1.45,"Actividad liviana y algo de entrenamiento"],[1.6,"De pie o entrenamiento 3 a 5 veces por semana"],[1.75,"Trabajo físico o entrenamiento diario"]];
function calcular(){const up=Object.keys(S.peso).sort().at(-1);open("Calcular referencias",`<div class="two"><label>Peso (kg)<input id="a" inputmode="decimal" value="${up?fmt(S.peso[up]):""}"></label><label>Altura (cm)<input id="b" inputmode="numeric" value="${S.alto||""}"></label><label>Edad<input id="c" inputmode="numeric" value="${S.edad||""}"></label><label>Sexo<select id="d"><option value="">Elegir</option><option value="h" ${S.sexo==="h"?"selected":""}>Hombre</option><option value="m" ${S.sexo==="m"?"selected":""}>Mujer</option></select></label></div><label>Actividad<select id="e">${ACT.map(([v,t])=>`<option value="${v}" ${v===S.act?"selected":""}>${t}</option>`).join("")}</select></label><div class="card" id="pv" hidden></div><button class="pri w" id="ok">Usar estas referencias</button><p class="mu" style="margin-top:10px">Estimación para mantener el peso en adultos. Puede variar unos cientos de calorías: el promedio de peso de cada semana es la mejor guía.</p>`);let o=null;
  const upd=()=>{const p=num($("#a").value),h=num($("#b").value),e=num($("#c").value),x=$("#d").value,f=+$("#e").value;o=p>=35&&p<=250&&h>=130&&h<=220&&e>=18&&e<=100&&x?{p,h,e,x,f,k:R((10*p+6.25*h-5*e+(x==="h"?5:-161))*f/50)*50,g:R(p*1.6)}:null;$("#pv").hidden=!o;if(o)$("#pv").innerHTML=`<b class="num" style="font-size:26px">${fmt(o.k)} kcal</b><div class="mu num">${o.g} g de proteína por día (1,6 g por kilo)</div>`};
  ["a","b","c"].forEach(i=>$("#"+i).oninput=upd);["d","e"].forEach(i=>$("#"+i).onchange=upd);upd();
  $("#ok").onclick=()=>{if(!o)return toast("Completar los datos con valores válidos");S.kcal=o.k;S.meta=o.g;S.alto=o.h;S.edad=o.e;S.sexo=o.x;S.act=o.f;S.peso[key(today())]=o.p;save();shut();toast("Referencias actualizadas")}}

// AJUSTES
function settings(){open("Ajustes",`<label>Meta de proteína (g por día)<input id="me" inputmode="numeric" value="${S.meta}"></label><label>Referencia de calorías (kcal por día)<input id="kr" inputmode="numeric" value="${S.kcal}"></label><button class="w" id="calc">Calcular con mis datos</button><label>Hora en que empieza el día (0 a 12)<input id="co" inputmode="numeric" value="${S.corte}"></label><label>Peso máximo por mancuerna (kg)<input id="mx" inputmode="decimal" value="${S.maxkg}"></label><button class="pri w" id="ok">Guardar</button><h3>Copia de seguridad</h3><p class="mu">Los datos se guardan solo en este teléfono.</p><button class="w" id="ex">Exportar datos</button><button class="w" id="im">Restaurar copia</button><input id="fi" type="file" accept=".json,application/json" hidden><h3>Información</h3><p class="mu">Los valores de comidas caseras son estimados. Productos envasados: Open Food Facts, base abierta y colaborativa (licencia ODbL).</p>`);
  $("#calc").onclick=calcular;
  $("#ok").onclick=()=>{const kr=R(num($("#kr").value)||0);if(kr<1200||kr>6000)return toast("Revisar la referencia de calorías");const a=R(num($("#me").value)||0),c=num($("#co").value),m=num($("#mx").value);if(a<20||a>300||c==null||c>12||!m)return toast("Revisar los valores");S.meta=a;S.kcal=kr;S.corte=Math.floor(c);S.maxkg=m;off=0;save();shut();toast("Ajustes guardados")};
  $("#ex").onclick=exportar;
  $("#im").onclick=()=>$("#fi").click();$("#fi").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=load(JSON.parse(await f.text()));if(!confirm("¿Reemplazar los datos actuales por los de la copia?"))return;S=d;save();shut();toast("Copia restaurada")}catch(x){toast("El archivo no es una copia válida")}}}
async function copy(t){try{await navigator.clipboard.writeText(t);toast("Resumen copiado")}catch(e){prompt("Copiar el texto:",t)}}
let lastDay=key(today());document.addEventListener("visibilitychange",()=>{const k=key(today());if(!document.hidden&&k!==lastDay&&!$("#dlg").open){lastDay=k;off=0;render()}});
navigator.storage?.persist?.().catch(()=>{});if("serviceWorker"in navigator){const act=()=>navigator.serviceWorker.getRegistration().then(g=>g?.update()).catch(()=>{});navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(act).catch(()=>{});document.addEventListener("visibilitychange",()=>{if(!document.hidden)act()})}
render();
if(danado)toast("Los datos no se pudieron leer. Se guardó una copia: restaurar la última exportada.");
