// ENTRENAMIENTO. CAT: nombre, series, rep. mín, máx, tipo (kg | rep | seg), indicación, músculos (el primero es el principal), opciones
// w: peso inicial sugerido, como fracción del máximo disponible
// uno: usa una sola mancuerna · dif: variante más exigente · d: descanso en segundos
const CAT={
goblet:["Sentadilla con mancuerna",3,8,12,"kg","Mancuerna contra el pecho, espalda recta.",["Cuádriceps","Glúteos"],{uno:1,dif:"bulgara",d:90}],
piso:["Press de pecho en el piso",3,8,12,"kg","Codos a 45 grados del cuerpo.",["Pecho","Tríceps"],{dif:"flexpies",d:90}],
remo1:["Remo a una mano",3,8,15,"kg","Apoyar una mano y llevar el codo hacia la cadera. Repeticiones por brazo.",["Espalda","Bíceps"],{uno:1,d:75,w:.65}],
hombros:["Press de hombros",3,8,15,"kg","Abdomen firme, sin arquear la espalda.",["Hombros","Tríceps"],{d:90,w:.45}],
curl:["Curl de bíceps",3,8,15,"kg","Codos quietos, bajar controlado.",["Bíceps","Antebrazos"],{d:75,w:.45}],
plancha:["Plancha",3,20,60,"seg","Cuerpo en línea recta.",["Abdomen"],{dif:"planchalat",d:45}],
rumano:["Peso muerto rumano",3,8,12,"kg","Cadera hacia atrás, espalda recta, rodillas apenas flexionadas.",["Isquiotibiales","Glúteos"],{dif:"rumano1",d:90}],
flex:["Flexiones de brazos",3,6,20,"rep","Con las rodillas apoyadas si hace falta.",["Pecho","Tríceps"],{dif:"flexpies",d:75}],
remo2:["Remo inclinado a dos manos",3,8,15,"kg","Torso inclinado y firme.",["Espalda","Bíceps"],{d:90,w:.65}],
zanc:["Zancadas",3,8,12,"kg","Repeticiones por pierna.",["Cuádriceps","Glúteos"],{dif:"bulgara",d:90}],
lat:["Elevaciones laterales",3,12,20,"kg","Hasta la altura del hombro, sin impulso.",["Hombros"],{d:60,w:.2}],
tri:["Extensión de tríceps",3,8,15,"kg","Una mancuerna con ambas manos, codos apuntando al techo.",["Tríceps"],{uno:1,d:75,w:.45}],
bulgara:["Sentadilla búlgara",3,8,12,"kg","Pie de atrás apoyado en una silla firme. Repeticiones por pierna.",["Cuádriceps","Glúteos"],{d:90}],
rumano1:["Peso muerto a una pierna",3,8,12,"kg","Cadera nivelada, apoyarse en la pared si hace falta. Repeticiones por pierna.",["Isquiotibiales","Glúteos"],{uno:1,d:90}],
flexpies:["Flexiones con pies elevados",3,8,20,"rep","Pies sobre una silla firme, cuerpo en línea recta.",["Pecho","Tríceps"],{d:90}],
planchalat:["Plancha lateral",3,15,45,"seg","Cadera arriba. Segundos por lado.",["Abdomen"],{d:45}],
puente:["Puente de glúteos",3,10,15,"kg","Mancuerna sobre la cadera, pausa de un segundo arriba.",["Glúteos","Isquiotibiales"],{uno:1,d:75}],
gemelos:["Elevación de talones",3,12,20,"kg","Subir y bajar completo, sin rebote.",["Gemelos"],{d:45}],
apert:["Aperturas en el piso",2,10,15,"kg","Codos apenas flexionados, bajar despacio.",["Pecho"],{d:60}],
pajaros:["Vuelos posteriores",2,12,20,"kg","Torso inclinado, abrir los brazos sin impulso.",["Hombros","Espalda"],{d:60,w:.2}],
martillo:["Curl martillo",2,8,15,"kg","Palmas enfrentadas, codos quietos.",["Bíceps","Antebrazos"],{d:60,w:.45}],
cerrado:["Flexiones con manos juntas",3,8,20,"rep","Manos bajo el pecho y codos cerca del cuerpo.",["Tríceps","Pecho"],{d:75}],
conc:["Curl concentrado",3,8,15,"kg","Sentado, codo apoyado en el muslo. Repeticiones por brazo.",["Bíceps"],{uno:1,d:60,w:.4}],
frances:["Extensión de tríceps en el piso",3,8,15,"kg","Acostado, codos fijos apuntando al techo.",["Tríceps"],{d:75,w:.35}],
muneca:["Curl de muñeca",2,12,20,"kg","Antebrazos apoyados en los muslos, recorrido completo.",["Antebrazos"],{d:45,w:.4}],
invertido:["Curl invertido",2,10,15,"kg","Palmas hacia abajo, muñecas firmes.",["Antebrazos","Bíceps"],{d:60,w:.25}],
crunch:["Abdominales cortos",3,10,20,"rep","Despegar los hombros sin tirar del cuello.",["Abdomen"],{d:45}],
granjero:["Caminata con mancuernas",3,20,60,"seg","Espalda erguida, pasos cortos.",["Espalda","Abdomen"],{d:60}],
sentlibre:["Sentadilla sin peso",3,10,20,"rep","Talones apoyados, bajar hasta donde sea cómodo.",["Cuádriceps","Glúteos"],{dif:"goblet",d:60}]};
// Prioridad: brazos, después hombros; espalda para sostener y poco pecho. Lo principal va primero.
const RUT={A:["hombros","curl","cerrado","remo1","lat","martillo"],B:["remo2","tri","conc","pajaros","flexpies","muneca"]};

const MUS=["Pecho","Espalda","Hombros","Bíceps","Tríceps","Antebrazos","Cuádriceps","Isquiotibiales","Glúteos","Gemelos","Abdomen"],ESF=["","Fácil","Justa","Al límite"];
function ex(id){const c=CAT[id];if(c){const[n,sr,lo,hi,t,ind,m,o]=c;return{id,n,sr,lo,hi,t,ind,m,...o}}
  const p=S.exs.find(e=>e[0]===id);return p?{id,n:p[1],sr:p[2],lo:p[3],hi:p[4],t:p[5],ind:p[6]||"",m:p[7]?[p[7]]:[],d:75}:null}
const allEx=()=>[...Object.keys(CAT),...S.exs.map(e=>e[0])].map(ex);
const rutina=r=>(S.rut[r]||RUT[r]).filter(ex);
const sessions=id=>Object.keys(S.train).sort().filter(d=>S.train[d][id]?.length).map(d=>({d,s:S.train[d][id]}));
const setTxt=(s,t)=>t==="kg"?`${fmt(s.kg,2)} kg × ${s.r}`:t==="seg"?`${s.r} s`:`${s.r} rep.`;
const score=(s,t)=>Math.max(...s.map(x=>t==="kg"?(x.kg||0)*(1+x.r/30):x.r));
const dias=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);

// Pesos que se pueden armar por mancuerna, con los discos de cada lado. Un par necesita cuatro discos iguales; una sola, dos.
function pesosDe(x){if(!S.discos.length)return Array.from({length:Math.max(1,Math.floor(S.maxkg))},(_,i)=>({kg:i+1,l:null}));
  const k=x.uno?2:4,m=new Map([[S.barra,[]]]);for(const {kg,c} of [...S.discos].sort((a,b)=>b.kg-a.kg)){const n=Math.min(6,Math.floor(c/k));for(const [t,l] of [...m])for(let i=1;i<=n;i++){const p=Math.round((t+2*kg*i)*100)/100,nl=[...l,...Array(i).fill(kg)];if(!m.has(p)||m.get(p).length>nl.length)m.set(p,nl)}}
  return[...m].map(([kg,l])=>({kg,l})).filter(p=>p.kg>0&&p.kg<=80).sort((a,b)=>a.kg-b.kg)}
const lado=(x,kg)=>{const p=pesosDe(x).find(p=>Math.abs(p.kg-kg)<.01);return!p?"No se puede armar con los discos cargados.":p.l?(p.l.length?`Por lado: ${p.l.map(v=>fmt(v,2)).join(" + ")} kg`:"Solo la barra"):""};

// Vuelta gradual: dos semanas con una serie menos al empezar o después de tres semanas sin entrenar
function gradual(day){if(!S.grad)return false;const d=Object.keys(S.train).filter(k=>k<=day&&Object.keys(S.train[k]).length).sort();if(!d.length||dias(d.at(-1),day)>21)return true;let i=d.length-1;while(i>0&&dias(d[i-1],d[i])<=21)i--;return dias(d[i],day)<14}
const series=(x,day)=>{const n=gradual(day)?Math.max(1,x.sr-1):x.sr;return S.enc?.corta&&S.enc.day===day?Math.min(2,n):n};
const minutos=(ids,day,max=9)=>Math.max(5,Math.round(ids.reduce((a,id)=>{const x=ex(id);return a+Math.min(max,series(x,day))*(45+(x.d||75))+30},0)/300)*5);

function inicial(x,W){const m=pesosDe({}).at(-1)?.kg||W.at(-1).kg,o=Math.min(m,W.at(-1).kg)*(x.w||.35);return W.reduce((a,p)=>Math.abs(p.kg-o)<Math.abs(a.kg-o)?p:a).kg}
// Repeticiones necesarias para que el peso siguiente salga al menos 4 veces (fórmula de Epley), con tope de 30
const paraSubir=(x,kg,sig)=>sig/kg<=1.2?x.hi:Math.min(30,Math.max(x.hi,Math.ceil((sig*(1+4/30)/kg-1)*30)));
// Sugerencia para hoy según la última vez, el esfuerzo y los pesos disponibles
function sugerir(x,day){const last=sessions(x.id).filter(s=>s.d<day).at(-1),W=x.t==="kg"?pesosDe(x):[],u=x.t==="seg"?"segundos":"repeticiones",top=x.t==="seg"?5:1;
  if(!last)return{kg:W.length?inicial(x,W):0,r:()=>x.lo,txt:x.t==="kg"?"Primera vez: elegir un peso cómodo que deje 2 o 3 repeticiones de reserva.":"Primera vez: parar antes de perder la técnica."};
  const s=last.s,full=s.length>=Math.min(x.sr,2)&&s.every(v=>v.r>=x.hi),lim=s.some(v=>v.e===3),fac=s.every(v=>v.e===1)&&s.every(v=>v.r>=x.lo),mas=i=>Math.min(x.hi,(s[Math.min(i,s.length-1)].r||x.lo)+top*(fac?4:1)),dif=x.dif&&ex(x.dif);
  if(x.t!=="kg"){if(full&&!lim)return{kg:0,r:()=>x.hi,txt:dif?`Objetivo cumplido. Conviene pasar a ${dif.n.toLowerCase()}.`:"Objetivo cumplido: hacerlo más lento.",dif:x.dif};return{kg:0,r:mas,txt:`Buscar ${top===5?"5 segundos":"una repetición"} más por serie, hasta ${x.hi} ${u}.`}}
  const kg=Math.min(...s.map(v=>v.kg)),sube=W.find(p=>p.kg>kg+.01),baja=W.filter(p=>p.kg<kg-.01).at(-1),igual=W.some(p=>Math.abs(p.kg-kg)<.01)?kg:(baja||W[0]).kg;
  if(dias(last.d,day)>21){const p=W.filter(p=>p.kg<=kg*.85).at(-1)||W[0];return{kg:p.kg,r:()=>x.lo,txt:`Pasaron más de tres semanas: retomar con ${fmt(p.kg,2)} kg.`}}
  const mr=Math.min(...s.map(v=>v.r)),pr=sube?paraSubir(x,kg,sube.kg):0;
  if(sube&&!lim&&s.length>=Math.min(x.sr,2)&&(mr>=pr||fac&&(sube.kg/kg<=1.2||mr>=x.hi))){const n=Math.max(4,Math.min(x.lo,Math.floor((kg*(1+mr/30)/sube.kg-1)*30)));return{kg:sube.kg,r:()=>n,txt:`Subir a ${fmt(sube.kg,2)} kg${n<x.lo?`. Es un salto grande: alcanza con ${n} repeticiones`:""}.`}}
  if(full&&!lim){if(sube)return{kg:igual,r:i=>Math.min(pr,(s[Math.min(i,s.length-1)].r||x.lo)+1),txt:`Mantener ${fmt(igual,2)} kg y sumar repeticiones hasta ${pr}: el peso siguiente es ${fmt(sube.kg,2)} kg, un salto grande.`};
    return{kg:igual,r:()=>S.lento[x.id]?x.hi:x.lo,max:1,dif:x.dif,txt:S.lento[x.id]?"Peso máximo con bajada lenta cumplido."+(dif?` Conviene pasar a ${dif.n.toLowerCase()}.`:" Sumar una serie."):"Peso máximo disponible alcanzado."}}
  if(lim&&s.some(v=>v.r<x.lo)&&baja)return{kg:baja.kg,r:()=>x.lo+1,txt:`Bajar a ${fmt(baja.kg,2)} kg para completar al menos ${x.lo} repeticiones.`};
  if(full&&lim)return{kg:igual,r:()=>x.hi,txt:`Repetir ${fmt(igual,2)} kg: la última vez fue al límite.`};
  return{kg:igual,r:mas,txt:`Mantener ${fmt(igual,2)} kg y ${fac?"sumar varias repeticiones":"buscar una repetición más"}, hasta ${x.hi}.`}}

// Récords: mejor marca del día contra todas las anteriores
const records=day=>Object.keys(S.train[day]||{}).filter(id=>{const x=ex(id),a=sessions(id).filter(s=>s.d<day);return x&&S.train[day][id].length&&a.length&&score(S.train[day][id],x.t)>Math.max(...a.map(s=>score(s.s,x.t)))+.001});
const cuantas=day=>Object.values(S.train[day]||{}).reduce((a,s)=>a+s.length,0);
function musculos(){const o={};for(let i=0;i<7;i++){const t=S.train[key(shift(today(),-i))]||{};for(const id in t){const x=ex(id);x?.m.forEach((m,j)=>o[m]=(o[m]||0)+t[id].length*(j?.5:1))}}return o}
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`,fecha=d=>new Date(d+"T12:00").toLocaleDateString("es-AR",{weekday:"short",day:"numeric",month:"short"});

// PANTALLA PRINCIPAL
function vTrain(){cerrarVieja();if(S.enc)return vSes();
  const td=key(today()),ds=Object.keys(S.train).sort().filter(d=>cuantas(d)),ld=ds.at(-1),de=d=>S.ses[d]?.rut||(Object.keys(S.train[d]).some(i=>RUT.B.includes(i))?"B":"A"),next=ld?(de(ld)==="A"?"B":"A"):"A",r=routine||next,ids=rutina(r),mu=musculos(),desc=ld&&ld!==td&&dias(ld,td)<2,tres=desc&&ds.includes(key(shift(today(),-2)));
  return `<h1>Entrenamiento</h1><p class="mu">${ld===td?"Entrenamiento de hoy registrado.":desc?tres?"Dos días seguidos de entrenamiento: hoy conviene descansar.":`Ayer hubo sesión. Con cansancio, conviene descansar hoy. Próxima: rutina ${next}.`:`Próxima: rutina ${next}. Tres o cuatro sesiones por semana.`}</p>
  ${seg([["A","Rutina A"],["B","Rutina B"]],r,"rout")}
  ${gradual(td)?`<div class="card"><b>Vuelta gradual</b><div class="mu">Una serie menos por ejercicio durante las primeras dos semanas.</div></div>`:""}
  <button class="pri w" data-a="eIni" data-v="${r}">Comenzar rutina ${r} · ${minutos(ids,td)} min</button>${ids.length>4?`<button class="w" data-a="eCor" data-v="${r}">Versión corta · ${minutos(ids.slice(0,4),td,2)} min</button>`:""}
  ${ids.map(id=>{const x=ex(id);return `<button class="it" data-a="eEx" data-v="${esc(id)}"><span><b>${esc(x.n)}</b><span class="mu">${sugerir(x,td).txt}</span></span><span class="r num mu">${series(x,td)} × ${x.lo}–${x.hi}${x.t==="seg"?" s":""}</span></button>`}).join("")}
  <div class="two"><button data-a="eRut" data-v="${r}">Editar rutina</button><button data-a="eEq">Mis pesos</button></div>
  <h3>Series por músculo, últimos 7 días</h3><div class="card" style="margin-top:0">${ds.length?MUS.filter(m=>mu[m]||["A","B"].some(q=>rutina(q).some(i=>ex(i).m.includes(m)))).map(m=>`<div class="ms num"><span>${m}</span><div class="bar"><i style="width:${Math.min(100,(mu[m]||0)*10)}%"></i></div><b>${fmt(mu[m]||0)}</b></div>`).join("")+`<p class="mu" style="margin-top:10px">La barra se completa con 10 series semanales, una referencia general. Al volver, con menos también se progresa.</p>`:`<p class="mu">Aparece al registrar el primer entrenamiento.</p>`}</div>
  <h3>Historial</h3>${ds.length?ds.slice(-6).reverse().map(filaSes).join(""):`<p class="mu">Sin entrenamientos registrados.</p>`}
  <div class="two">${ds.length>6?`<button data-a="eHis">Ver todo</button>`:""}<button data-a="eOtro">Cargar otro día</button></div>
  <p class="mu" style="margin-top:14px">Los kilos se registran por mancuerna. Ante dolor en una articulación, detener el ejercicio.</p>`}
const filaSes=d=>{const n=records(d).length,s=S.ses[d];return `<button class="it" data-a="eDia" data-v="${d}"><span><b>${esc(fecha(d))}</b><span class="mu">${s?.rut?`Rutina ${esc(s.rut)} · `:""}${cuantas(d)} series${s?.min?` · ${s.min} min`:""}</span></span><span class="r ac">${n?`${n} ${n===1?"récord":"récords"}`:"›"}</span></button>`};

// SESIÓN
let D=null,wake=null,audio=null,sono=false;
function cerrarVieja(){const E=S.enc;if(E&&Date.now()-(E.ult||E.ini)>4*36e5){guardarSes(E.ult||E.ini);save()}}
function guardarSes(fin){const E=S.enc;S.enc=null;D=null;soltar();if(!cuantas(E.day))return;S.ses[E.day]={rut:E.rut,min:(S.ses[E.day]?.min||0)+Math.max(1,Math.round((fin-E.ini)/6e4))}}
async function pantalla(){try{if(S.enc&&!wake&&!document.hidden&&navigator.wakeLock){wake=await navigator.wakeLock.request("screen");wake.onrelease=()=>wake=null}}catch(e){}}
function soltar(){wake?.release?.().catch(()=>{});wake=null}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){pantalla();tic()}});
function pitar(){try{const t=audio.currentTime;[0,.25,.5].forEach(d=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.18);o.connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+.2)})}catch(e){}navigator.vibrate?.([200,100,200])}
function tic(){const E=S.enc;if(!E)return;const el=$("#tpo");if(el)el.textContent=mmss(Math.max(0,Math.floor((Date.now()-E.ini)/1e3)));if(!E.rest)return;const q=Math.ceil((E.rest-Date.now())/1e3),d=$("#dsc");
  if(q<=0){if(!sono&&q>-5){sono=true;pitar()}E.rest=0;save();if(tab==="train"&&!$("#dlg").open){if(document.activeElement?.dataset?.ses)$("#dsw")?.remove();else render()}return}
  if(d){d.textContent=mmss(q);$("#dsb").style.width=Math.min(100,q/E.dur*100)+"%"}}
setInterval(tic,500);
function vSes(){const E=S.enc;E.ids=E.ids.filter(ex);if(!E.ids.length){S.enc=null;return vTrain()}E.i=Math.min(E.i,E.ids.length-1);const id=E.ids[E.i],x=ex(id),h=S.train[E.day]?.[id]||[],n=series(x,E.day),g=sugerir(x,E.day),last=sessions(id).filter(s=>s.d<E.day).at(-1),k=id+h.length;pantalla();
  if(D?.k!==k)D={k,kg:h.at(-1)?.kg??g.kg,r:g.r(h.length),e:2};const listo=h.length>=n,ult=E.i===E.ids.length-1,paso=(c,v,l,a)=>`<div class="ps"><button data-a="ePaso" data-v="${c}" data-i="-1" aria-label="Menos ${l}">−</button><label><input data-ses="${c}" inputmode="decimal" value="${fmt(v,2).replace(/\./g,"")}" aria-label="${l}"><span class="mu">${l}</span></label><button data-a="ePaso" data-v="${c}" data-i="1" aria-label="Más ${l}">+</button></div>${a||""}`;
  return `<div class="row"><span class="mu">Rutina ${esc(E.rut)}${E.corta?", versión corta":""} · ${E.i+1} de ${E.ids.length}</span><span class="mu num" id="tpo"></span></div>
  <div class="pg">${E.ids.map((q,i)=>{const c=(S.train[E.day]?.[q]||[]).length;return `<button data-a="eIr" data-v="${i}" class="${i===E.i?"on":""}" aria-label="${esc(ex(q).n)}"><i style="width:${Math.min(100,c/series(ex(q),E.day)*100)}%"></i></button>`}).join("")}</div>
  <h1 style="margin-top:8px;font-size:26px;line-height:1.15">${esc(x.n)}</h1><p class="mu">${esc(x.ind)}${S.lento[id]?" Bajada en 3 segundos.":""}</p>
  ${h.length&&!g.max&&!g.dif?"":`<div class="card"><b class="ac">${g.txt}</b>${last?`<div class="mu num">Anterior: ${last.s.map(s=>setTxt(s,x.t)).join(", ")}</div>`:""}${g.max&&!S.lento[id]?`<button class="w" data-a="eLen" data-v="${esc(id)}">Usar bajada en 3 segundos</button>`:""}${g.dif&&!E.ids.includes(g.dif)?`<button class="w" data-a="eDif" data-v="${esc(id)}">Cambiar por ${esc(ex(g.dif).n.toLowerCase())}</button>`:""}</div>`}
  ${E.rest>Date.now()?`<div class="card dsk" id="dsw"><div class="row"><span><span class="mu">Descanso</span><br><b class="num" id="dsc">${mmss(Math.ceil((E.rest-Date.now())/1e3))}</b></span><span style="white-space:nowrap"><button data-a="eDes" data-v="-15" aria-label="Quitar 15 segundos">−15</button> <button data-a="eDes" data-v="15" aria-label="Agregar 15 segundos">+15</button> <button data-a="eDes" data-v="0">Saltar</button></span></div><div class="bar"><i id="dsb" style="width:${Math.min(100,(E.rest-Date.now())/10/E.dur)}%"></i></div></div>`:""}
  ${h.length?`<div class="chips num">${h.map((s,i)=>`<button class="on" data-a="eSer" data-v="${esc(id)}" data-i="${i}">${setTxt(s,x.t)}${s.e&&s.e!==2?" · "+ESF[s.e].toLowerCase():""}</button>`).join("")}</div>`:""}
  <h3>${listo?"Serie extra":`Serie ${h.length+1} de ${n}`}</h3>${x.t==="kg"?paso("kg",D.kg,x.uno?"kg, una mancuerna":"kg por mancuerna",`<p class="mu num" id="lad" style="text-align:center;margin-top:6px">${lado(x,D.kg)}</p>`):""}${paso("r",D.r,x.t==="seg"?"segundos":"repeticiones")}
  <div class="seg">${[1,2,3].map(e=>`<button data-a="eEsf" data-v="${e}" class="${D.e===e?"on":""}">${ESF[e]}</button>`).join("")}</div>
  ${listo?`<button class="pri w" data-a="${ult?"eFin":"eIr"}" data-v="${E.i+1}">${ult?"Finalizar sesión":"Siguiente ejercicio"}</button><button class="w" data-a="eHecha">Registrar serie extra</button>`:`<button class="pri w" data-a="eHecha">Serie hecha</button>`}
  <div class="two"><button data-a="eIr" data-v="${E.i-1}" ${E.i?"":"disabled"}>Anterior</button><button data-a="eIr" data-v="${E.i+1}" ${ult?"disabled":""}>Saltear</button></div><button class="link" data-a="eFin" style="margin-top:12px;width:100%">Finalizar sesión</button>`}
document.addEventListener("input",e=>{const c=e.target.dataset.ses;if(!c||!D)return;const v=num(e.target.value);D[c]=v==null?0:c==="r"?Math.round(v):v;const l=$("#lad"),x=ex(S.enc?.ids[S.enc.i]);if(l&&x)l.textContent=lado(x,D.kg)});

const ENT={
  rout(v){routine=v;render()},
  eCor(v){ENT.eIni(v,0,1)},
  eIni(v,b,corta){if(S.enc)return render();const day=key(today());S.enc={day,rut:v,corta:corta===1,ids:rutina(v).slice(0,corta===1?4:99),i:0,ini:Date.now(),ult:0,rest:0,dur:90};D=null;if(!S.enc.ids.length){S.enc=null;return toast("La rutina no tiene ejercicios")}save();render(1)},
  ePaso(v,b){const s=+b.dataset.i,x=ex(S.enc.ids[S.enc.i]);if(v==="r")D.r=Math.max(1,D.r+s*(x.t==="seg"?5:1));else{const W=pesosDe(x),p=s>0?W.find(p=>p.kg>D.kg+.01):W.filter(p=>p.kg<D.kg-.01).at(-1);if(!p)return toast(s>0?"Es el peso máximo disponible":"Es el peso mínimo disponible");D.kg=p.kg}render()},
  eEsf(v){D.e=+v;render()},
  eHecha(){const E=S.enc,id=E.ids[E.i],x=ex(id);if(!D.r||x.t==="kg"&&!(D.kg>0)||D.r>1000||D.kg>200)return toast("Revisar los valores");try{audio||=new(window.AudioContext||window.webkitAudioContext)();audio.resume?.()}catch(e){}
    const antes=records(E.day).includes(id);((S.train[E.day]||={})[id]||=[]).push(x.t==="kg"?{kg:D.kg,r:D.r,e:D.e}:{r:D.r,e:D.e});E.ult=Date.now();const fin=S.train[E.day][id].length>=series(x,E.day)&&E.i===E.ids.length-1;E.dur=x.d||S.desc;E.rest=fin?0:Date.now()+E.dur*1e3;sono=false;save();render();if(!antes&&records(E.day).includes(id))toast(`Nuevo récord en ${x.n.toLowerCase()}`)},
  eDes(v){const E=S.enc;if(!E.rest)return;if(v==="0")E.rest=0;else{E.rest+=+v*1e3;E.dur=Math.max(E.dur,(E.rest-Date.now())/1e3)}save();render()},
  eIr(v){const E=S.enc;if(!E.ids[+v])return;E.i=+v;D=null;save();render(1)},
  eLen(v){S.lento[v]=1;D=null;save();render();toast("Bajada lenta activada")},
  eDif(v){const E=S.enc,d=ex(v).dif,r=S.rut[E.rut]=[...rutina(E.rut)],j=r.indexOf(v);if(j>=0&&!r.includes(d))r[j]=d;if(!(S.train[E.day]?.[v]||[]).length)E.ids[E.i]=d;else E.ids.splice(E.i+1,0,d);D=null;save();render(1);toast("Ejercicio cambiado en la rutina")},
  eFin(){const E=S.enc,falta=E.ids.filter(id=>!(S.train[E.day]?.[id]||[]).length).length;if(falta&&!confirm(falta===E.ids.length?"No hay series registradas. ¿Salir de la sesión?":`Quedan ${falta} ejercicios sin registrar. ¿Finalizar igual?`))return;const day=E.day,vacia=!cuantas(day);guardarSes(Date.now());save();render(1);if(!vacia)verDia(day,1)},
  eSer(v,b){serie(S.enc.day,v,+b.dataset.i)},eDia(v){verDia(v)},eEx(v){verEx(v)},eRut(v){editarRut(v)},eEq(){equipo()},
  eHis(){open("Historial",Object.keys(S.train).sort().filter(d=>cuantas(d)).reverse().slice(0,200).map(filaSes).join(""));$("#body").onclick=e=>{const b=e.target.closest("[data-a=eDia]");if(b){$("#body").onclick=null;verDia(b.dataset.v)}}},
  eOtro(){open("Cargar otro día",`<label>Fecha<input id="fd" type="date" max="${key(today())}" value="${key(shift(today(),-1))}"></label><button class="pri w" id="ok">Continuar</button>`);$("#ok").onclick=()=>{const d=$("#fd").value;if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>key(today()))return toast("Revisar la fecha");verDia(d)}}
};
// Corregir o eliminar una serie
function serie(day,id,i,volver){const s=S.train[day]?.[id]?.[i],x=ex(id);if(!s||!x)return render();let e=s.e||2;open("Corregir serie",`<p class="mu">${esc(x.n)} · ${esc(fecha(day))}</p><div class="two">${x.t==="kg"?`<label>Kilos<input id="kg" inputmode="decimal" value="${fmt(s.kg,2)}"></label>`:""}<label>${x.t==="seg"?"Segundos":"Repeticiones"}<input id="re" inputmode="numeric" value="${s.r}"></label></div><div class="seg">${[1,2,3].map(v=>`<button data-f="${v}" class="${v===e?"on":""}">${ESF[v]}</button>`).join("")}</div><button class="pri w" id="ok">Guardar</button><button class="w" id="rm">Eliminar serie</button>`);
  const fin=()=>volver?verDia(day):shut();$$("[data-f]").forEach(b=>b.onclick=()=>{e=+b.dataset.f;$$("[data-f]").forEach(q=>q.classList.toggle("on",q===b))});
  $("#ok").onclick=()=>{const r=R(num($("#re").value)||0),k=x.t==="kg"?num($("#kg").value):0;if(!r||r>1000||x.t==="kg"&&(!k||k>200))return toast("Revisar los valores");Object.assign(s,x.t==="kg"?{kg:k,r,e}:{r,e});D=null;save();fin();toast("Serie corregida")};
  $("#rm").onclick=()=>{borrar(()=>{const t=S.train[day];t[id].splice(i,1);if(!t[id].length)delete t[id];if(!Object.keys(t).length){delete S.train[day];delete S.ses[day]}D=null},"Serie eliminada");fin()}}
// Detalle de un día, con carga y corrección
function verDia(day,resumen){const t=S.train[day]||{},rc=records(day),s=S.ses[day],vol=Object.entries(t).reduce((a,[id,l])=>{const x=ex(id);return a+(x?.t==="kg"?l.reduce((b,v)=>b+v.kg*v.r*(x.uno?1:2),0):0)},0);
  open(resumen?"Sesión completa":fecha(day),`${cuantas(day)?`<div class="mc num" style="margin-top:0"><div><span class="mu">Series</span><div><b>${cuantas(day)}</b></div></div><div><span class="mu">Duración</span><div><b>${s?.min?s.min+" min":"–"}</b></div></div><div><span class="mu">Kilos movidos</span><div><b>${fmt(R(vol))}</b></div></div></div>`:`<p class="mu">Sin series registradas.</p>`}
  ${rc.length?`<div class="card"><b class="ac">${rc.length===1?"Récord":"Récords"}</b><div>${rc.map(id=>esc(ex(id).n)).join(", ")}</div></div>`:""}
  ${Object.keys(t).filter(ex).map(id=>`<h3>${esc(ex(id).n)}</h3><div class="chips num" style="margin-top:0">${t[id].map((v,i)=>`<button data-s="${esc(id)}" data-i="${i}">${setTxt(v,ex(id).t)}${v.e&&v.e!==2?" · "+ESF[v.e].toLowerCase():""}</button>`).join("")}</div>`).join("")}
  <h3>Agregar serie</h3><select id="ei" aria-label="Ejercicio">${allEx().map(x=>`<option value="${esc(x.id)}">${esc(x.n)}</option>`).join("")}</select><div class="set"><input id="ek" inputmode="decimal" placeholder="kg" aria-label="Kilos"><input id="er" inputmode="numeric" placeholder="reps" aria-label="Repeticiones"><button id="ea">Agregar</button></div>${resumen?`<button class="pri w" id="ls">Listo</button>`:""}`);
  $$("[data-s]").forEach(b=>b.onclick=()=>serie(day,b.dataset.s,+b.dataset.i,1));if(resumen)$("#ls").onclick=shut;
  const tp=()=>{const x=ex($("#ei").value);$("#ek").disabled=x.t!=="kg";$("#er").placeholder=x.t==="seg"?"segundos":"reps"};if(verDia.u&&ex(verDia.u)){$("#ei").value=verDia.u;if(ex(verDia.u).t==="kg"&&t[verDia.u]?.length)$("#ek").value=fmt(t[verDia.u].at(-1).kg,2)}tp();$("#ei").onchange=tp;
  $("#ea").onclick=()=>{const x=ex($("#ei").value),k=num($("#ek").value),r=R(num($("#er").value)||0);if(!r||r>1000||x.t==="kg"&&(!k||k>200))return toast("Completar los valores");verDia.u=x.id;((S.train[day]||={})[x.id]||=[]).push(x.t==="kg"?{kg:k,r,e:2}:{r,e:2});save();verDia(day);toast("Serie agregada")}}
function verEx(id){const x=ex(id),h=sessions(id).slice(-8).reverse(),g=sugerir(x,key(today()));if(!x)return;open(x.n,`<p class="mu">${esc(x.ind)}</p><p class="mu">${x.m.map(esc).join(", ")}</p><div class="card"><b class="ac">${g.txt}</b></div>${x.t==="kg"?`<label class="ck"><input type="checkbox" id="ln" ${S.lento[id]?"checked":""}> Bajada en 3 segundos</label>`:""}<h3>Últimas veces</h3>${h.map(s=>`<div class="it"><span>${esc(fecha(s.d))}</span><span class="mu num" style="text-align:right">${s.s.map(v=>setTxt(v,x.t)).join(", ")}</span></div>`).join("")||`<p class="mu">Sin registros.</p>`}`);
  if($("#ln"))$("#ln").onchange=e=>{if(e.target.checked)S.lento[id]=1;else delete S.lento[id];save()}}
function editarRut(r){const l=[...rutina(r)],g=()=>{S.rut[r]=[...l];save()};const ver=()=>{open(`Editar rutina ${r}`,`${l.map((id,i)=>`<div class="set" style="grid-template-columns:1fr 44px 44px 44px;gap:4px;align-items:center"><span>${esc(ex(id).n)}<br><span class="mu">${ex(id).m.map(esc).join(", ")}</span></span><button class="ic" data-m="${i}" data-d="-1" aria-label="Subir" ${i?"":"disabled"}>↑</button><button class="ic" data-m="${i}" data-d="1" aria-label="Bajar" ${i<l.length-1?"":"disabled"}>↓</button><button class="ic" data-x="${i}" aria-label="Quitar">×</button></div>`).join("")}
  <label>Agregar ejercicio<select id="ad"><option value="">Elegir</option>${MUS.map(m=>{const o=allEx().filter(x=>x.m[0]===m&&!l.includes(x.id));return o.length?`<optgroup label="${m}">${o.map(x=>`<option value="${esc(x.id)}">${esc(x.n)}</option>`).join("")}</optgroup>`:""}).join("")}${allEx().filter(x=>!x.m.length&&!l.includes(x.id)).map(x=>`<option value="${esc(x.id)}">${esc(x.n)}</option>`).join("")}</select></label><button class="w" id="nx">Crear ejercicio propio</button>
  <label class="ck"><input type="checkbox" id="gr" ${S.grad?"checked":""}> Vuelta gradual las primeras dos semanas</label><button class="w" id="rs">Restablecer rutina ${r}</button><button class="pri w" id="ls">Listo</button>`);
  $$("[data-m]").forEach(b=>b.onclick=()=>{const i=+b.dataset.m,j=i+ +b.dataset.d;[l[i],l[j]]=[l[j],l[i]];g();ver()});$$("#body [data-x]").forEach(b=>b.onclick=()=>{if(l.length===1)return toast("La rutina necesita al menos un ejercicio");l.splice(+b.dataset.x,1);g();ver()});
  $("#ad").onchange=e=>{if(e.target.value){l.push(e.target.value);g();ver()}};$("#nx").onclick=()=>newEx(r);$("#gr").onchange=e=>{S.grad=e.target.checked;save()};$("#rs").onclick=()=>{if(!confirm("¿Volver a los ejercicios originales?"))return;delete S.rut[r];save();editarRut(r)};$("#ls").onclick=shut};ver()}
function newEx(r){open("Crear ejercicio",`<label>Nombre<input id="n"></label><div class="two"><label>Tipo<select id="t"><option value="kg">Con peso</option><option value="rep">Peso corporal</option><option value="seg">Por tiempo</option></select></label><label>Músculo<select id="mu">${MUS.map(m=>`<option>${m}</option>`).join("")}</select></label><label>Series<input id="s" inputmode="numeric" value="3"></label><label>Máximo por serie<input id="h" inputmode="numeric" value="12"></label></div><button class="pri w" id="ok">Guardar en rutina ${r}</button>`);
  $("#ok").onclick=()=>{const n=$("#n").value.trim(),h=R(num($("#h").value)||0),s=R(num($("#s").value)||0);if(!n||!h||!s||s>10||h>600)return toast("Revisar los datos");const id="x"+Date.now();S.exs.push([id,n,s,Math.max(1,R(h*.66)),h,$("#t").value,"",$("#mu").value]);S.rut[r]=[...rutina(r),id];save();editarRut(r)}}
function equipo(){const l=S.discos.map(d=>({...d}));const com=()=>{const f=x=>pesosDe(x).map(p=>fmt(p.kg,2)).join(" · ")||"Ninguna combinación";return `<b>Dos mancuernas iguales</b><div class="mu num">${f({})} kg</div><b style="display:block;margin-top:10px">Una sola mancuerna</b><div class="mu num">${f({uno:1})} kg</div>`};const ver=()=>{open("Mis pesos",`<label>Peso de cada barra o mango vacío (kg)<input id="ba" inputmode="decimal" value="${S.barra?fmt(S.barra,2):""}" placeholder="0"></label><h3>Discos</h3><p class="mu">Peso de cada disco y cuántos hay en total.</p>${l.map((d,i)=>`<div class="set" style="align-items:center"><span class="num">${fmt(d.kg,2)} kg</span><span class="num">${d.c} discos</span><button data-x="${i}">Quitar</button></div>`).join("")}<div class="set"><input id="dk" inputmode="decimal" placeholder="kg" aria-label="Peso del disco"><input id="dc" inputmode="numeric" placeholder="cantidad" aria-label="Cantidad de discos"><button id="da">Agregar</button></div>
  ${l.length?`<div class="card" id="cmb">${com()}</div>`:`<label>Peso máximo por mancuerna (kg)<input id="mx" inputmode="decimal" value="${fmt(S.maxkg)}"></label><p class="mu" style="margin-top:6px">Sin discos cargados, las sugerencias suben de a 1 kg hasta este peso.</p>`}<button class="pri w" id="ls">Listo</button>`);
  const base=()=>{const b=num($("#ba").value)||0,m=$("#mx")&&num($("#mx").value);if(b<=20)S.barra=b;if(m&&m<=80)S.maxkg=m;D=null;save()};$("#ba").oninput=()=>{base();if($("#cmb"))$("#cmb").innerHTML=com()};if($("#mx"))$("#mx").onchange=base;
  $("#da").onclick=()=>{const k=num($("#dk").value),c=R(num($("#dc").value)||0);if(!k||k>25||c<1||c>40)return toast("Completar peso y cantidad");base();const e=l.find(d=>d.kg===k);if(e)e.c=c;else l.push({kg:k,c});l.sort((a,b)=>a.kg-b.kg);S.discos=l.map(d=>({...d}));D=null;save();ver()};
  $$("#body [data-x]").forEach(b=>b.onclick=()=>{l.splice(+b.dataset.x,1);S.discos=l.map(d=>({...d}));D=null;save();ver()});$("#ls").onclick=()=>{base();shut()}};ver()}
