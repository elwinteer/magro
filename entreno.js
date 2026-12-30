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
  const k=x.uno?2:4,m=new Map([[S.barra,[]]]);for(const {kg,c} of [...S.discos].sort((a,b)=>b.kg-a.kg)){const n=Math.min(10,Math.floor(c/k));for(const [t,l] of [...m])for(let i=1;i<=n;i++){const p=Math.round((t+2*kg*i)*100)/100,nl=[...l,...Array(i).fill(kg)];if(!m.has(p)||m.get(p).length>nl.length)m.set(p,nl)}}
  return[...m].map(([kg,l])=>({kg,l})).filter(p=>p.kg>0&&p.kg<=200).sort((a,b)=>a.kg-b.kg)}
const lado=(x,kg)=>{const p=pesosDe(x).find(p=>Math.abs(p.kg-kg)<.01);return!p?(kg>(pesosDe(x).at(-1)?.kg||0)?"Más que los discos cargados en Ajustes":"No se puede armar con los discos cargados."):p.l?(p.l.length?`Por lado: ${p.l.map(v=>fmt(v,2)).join(" + ")} kg`:"Solo la barra"):""};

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
  const kg=Math.min(...s.map(v=>v.kg));if(kg>W.at(-1).kg+.01)W.push({kg},{kg:kg+2.5});const sube=W.find(p=>p.kg>kg+.01),baja=W.filter(p=>p.kg<kg-.01).at(-1),igual=W.some(p=>Math.abs(p.kg-kg)<.01)?kg:(baja||W[0]).kg;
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

// SESIÓN
let D=null,wake=null,audio=null,sono=false;
function cerrarVieja(){const E=S.enc;if(E&&Date.now()-(E.ult||E.ini)>4*36e5){guardarSes(E.ult||E.ini);save()}}
function guardarSes(fin){const E=S.enc;S.enc=null;D=null;soltar();if(!cuantas(E.day))return;S.ses[E.day]={rut:E.rut,min:(S.ses[E.day]?.min||0)+Math.max(1,Math.round((fin-E.ini)/6e4))}}
async function pantalla(){try{if(S.enc&&!wake&&!document.hidden&&navigator.wakeLock){wake=await navigator.wakeLock.request("screen");wake.onrelease=()=>wake=null}}catch(e){}}
function soltar(){wake?.release?.().catch(()=>{});wake=null}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){pantalla();tic()}});
let bq=0;function bip(){try{const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.frequency.value=590;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.12)}catch(e){}}
function pitar(){try{const t=audio.currentTime;[0,.25,.5].forEach(d=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.18);o.connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+.2)})}catch(e){}navigator.vibrate?.([200,100,200])}
function tic(){const E=S.enc;if(E&&D?.t0){const s=Math.round((Date.now()-D.t0)/1e3),b=$("#gd");if(b)b.textContent=mmss(s);if(s>=D.obj&&!D.son){D.son=1;pitar()}return}if(!E||!E.rest)return;const q=Math.ceil((E.rest-Date.now())/1e3),d=$("#gd");
  if(q<=0){if(!sono&&q>-5){sono=true;pitar()}E.rest=0;save();finDescanso();return}if(q<=3&&q!==bq){bq=q;bip()}else if(q>3)bq=0;if(d)d.textContent=mmss(q);const a=$("#ar");if(a)a.style.strokeDashoffset=100-q/E.dur*100}
setInterval(tic,500);
// Corregir o eliminar una serie
function serie(day,id,i,volver){const s=S.train[day]?.[id]?.[i],x=ex(id);if(!s||!x)return atras();let e=s.e||2;open("Corregir serie",`<p class="mu">${esc(x.n)}, ${esc(fecha(day))}</p><div class="two">${x.t==="kg"?`<label>Kilos<input id="kg" inputmode="decimal" value="${fmt(s.kg,2)}"></label>`:""}<label>${x.t==="seg"?"Segundos":"Repeticiones"}<input id="re" inputmode="numeric" value="${s.r}"></label></div><div class="seg">${[1,2,3].map(v=>`<button data-f="${v}" class="${v===e?"on":""}">${ESF[v]}</button>`).join("")}</div><button class="pri w" id="ok">Guardar</button><button class="w" id="rm">Eliminar serie</button>`);
  const fin=()=>volver?verDia(day):atras();$$("[data-f]").forEach(b=>b.onclick=()=>{e=+b.dataset.f;$$("[data-f]").forEach(q=>q.classList.toggle("on",q===b))});
  $("#ok").onclick=()=>{const r=R(num($("#re").value)||0),k=x.t==="kg"?num($("#kg").value):0;if(!r||r>1000||x.t==="kg"&&(!k||k>200))return toast("Revisar los valores");Object.assign(s,x.t==="kg"?{kg:k,r,e}:{r,e});D=null;save();fin();toast("Serie corregida")};
  $("#rm").onclick=()=>{borrar(()=>{const t=S.train[day];t[id].splice(i,1);if(!t[id].length)delete t[id];if(!Object.keys(t).length){delete S.train[day];delete S.ses[day]}D=null},"Serie eliminada");fin()}}
// Detalle de un día, con carga y corrección
const enRut=x=>+(rutina("A").includes(x.id)||rutina("B").includes(x.id));
function verDia(day,resumen){const t=S.train[day]||{},rc=records(day),s=S.ses[day],vol=Object.entries(t).reduce((a,[id,l])=>{const x=ex(id);return a+(x?.t==="kg"?l.reduce((b,v)=>b+v.kg*v.r*(x.uno?1:2),0):0)},0);
  open(resumen?"Sesión completa":may(fecha(day)),`${cuantas(day)?`<div class="mc num" style="margin-top:0"><div><span class="mu">Series</span><div><b>${cuantas(day)}</b></div></div><div><span class="mu">Duración</span><div><b>${s?.min?s.min+" min":"–"}</b></div></div><div><span class="mu">Kilos movidos</span><div><b>${fmt(R(vol))}</b></div></div></div>`:`<p class="mu">Sin series registradas.</p>`}
  ${rc.length?`<div class="card"><b class="ac">${rc.length===1?"Récord":"Récords"}</b><div>${rc.map(id=>esc(ex(id).n)).join(", ")}</div></div>`:""}
  ${Object.keys(t).filter(ex).map(id=>`<h3>${esc(ex(id).n)}</h3><div class="chips num" style="margin-top:0">${t[id].map((v,i)=>`<button data-s="${esc(id)}" data-i="${i}">${setTxt(v,ex(id).t)}${v.e&&v.e!==2?", "+ESF[v.e].toLowerCase():""}</button>`).join("")}</div>`).join("")}
  <h3>Agregar serie</h3><select id="ei" aria-label="Ejercicio">${allEx().sort((a,b)=>enRut(b)-enRut(a)).map(x=>`<option value="${esc(x.id)}">${esc(x.n)}</option>`).join("")}</select><div class="set"><input id="ek" inputmode="decimal" placeholder="kg" aria-label="Kilos"><input id="er" inputmode="numeric" placeholder="reps" aria-label="Repeticiones"><button id="ea">Agregar</button></div>${resumen?`<button class="pri w" id="ls">Listo</button>`:""}`);
  $$("[data-s]").forEach(b=>b.onclick=()=>serie(day,b.dataset.s,+b.dataset.i,1));if(resumen)$("#ls").onclick=shut;
  const tp=()=>{const x=ex($("#ei").value);$("#ek").disabled=x.t!=="kg";$("#er").placeholder=x.t==="seg"?"segundos":"reps"};if(verDia.u&&ex(verDia.u)){$("#ei").value=verDia.u;if(ex(verDia.u).t==="kg"&&t[verDia.u]?.length)$("#ek").value=fmt(t[verDia.u].at(-1).kg,2)}tp();$("#ei").onchange=tp;
  $("#ea").onclick=()=>{const x=ex($("#ei").value),k=num($("#ek").value),r=R(num($("#er").value)||0);if(!r||r>1000||x.t==="kg"&&(!k||k>200))return toast("Completar los valores");verDia.u=x.id;((S.train[day]||={})[x.id]||=[]).push(x.t==="kg"?{kg:k,r,e:2}:{r,e:2});save();verDia(day);toast("Serie agregada")}}
function newEx(r){open("Crear ejercicio",`<label>Nombre<textarea id="n" rows="1"></textarea></label><div class="two"><label>Tipo<select id="t"><option value="kg">Con peso</option><option value="rep">Peso corporal</option><option value="seg">Por tiempo</option></select></label><label>Músculo<select id="mu">${MUS.map(m=>`<option>${m}</option>`).join("")}</select></label><label>Series<input id="s" inputmode="numeric" value="3"></label><label>Máximo por serie<input id="h" inputmode="numeric" value="12"></label></div><button class="pri w" id="ok">Guardar en rutina ${r}</button>`);
  $("#ok").onclick=()=>{const n=$("#n").value.trim(),h=R(num($("#h").value)||0),s=R(num($("#s").value)||0);if(!n||!h||!s||s>10||h>600)return toast("Revisar los datos");const id="x"+Date.now();S.exs.push([id,n,s,Math.max(1,R(h*.66)),h,$("#t").value,"",$("#mu").value]);S.rut[r]=[...rutina(r),id];save();pila=pila.filter(p=>p.v!=="form"&&p.v!=="elegir");ve("baja",900);toast("Ejercicio agregado")}}
