// REGISTRO POR FRASE: "2 milanesas con puré, 200 g de arroz y un yogur". Reconocimiento local, sin IA.
const NUMS={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,doce:12,medio:.5,media:.5,"½":.5};
const COMUN={pollo:"Pechuga de pollo",fideo:"Fideos hervidos",tallarin:"Fideos hervidos",pasta:"Fideos hervidos",arroz:"Arroz blanco cocido",pan:"Pan francés",papa:"Papa hervida",pure:"Puré de papa",huevo:"Huevo duro",leche:"Leche entera",queso:"Queso cremoso",cafe:"Café solo",carne:"Bife de nalga",bife:"Bife de cuadril",asado:"Asado de tira",yogur:"Yogur natural entero",yogurt:"Yogur natural entero",factura:"Factura con dulce de leche",medialuna:"Medialuna de manteca",alfajor:"Alfajor de chocolate simple",galletita:"Galletitas dulces surtidas",ensalada:"Ensalada de lechuga y tomate",pizza:"Pizza de muzzarella",empanada:"Empanada de carne al horno",hamburguesa:"Hamburguesa casera completa",atun:"Atún al natural en lata",gaseosa:"Gaseosa común",coca:"Gaseosa común",cerveza:"Cerveza rubia",vino:"Vino tinto",mate:"Mate amargo",jamon:"Jamón cocido",mila:"Milanesa de carne",milanesa:"Milanesa de carne",pescado:"Merluza a la plancha",merluza:"Merluza a la plancha",helado:"Helado de crema",torta:"Torta de chocolate",tarta:"Tarta de jamón y queso",sopa:"Sopa de verduras",tostada:"Pan lactal blanco",lenteja:"Lentejas cocidas",garbanzo:"Garbanzos cocidos",poroto:"Porotos negros cocidos",avena:"Avena arrollada",manteca:"Manteca",aceite:"Aceite de girasol",sandwich:"Sándwich de jamón y queso",jugo:"Jugo de naranja exprimido",cacao:"Cacao azucarado",tortilla:"Tortilla de papa",polenta:"Polenta con tuco y queso",noqui:"Ñoquis de papa con tuco",raviol:"Ravioles de ricota con tuco",canelon:"Canelones de verdura",lasana:"Lasaña de carne",guiso:"Guiso de lentejas",chocolate:"Chocolate con leche",mani:"Maní tostado",cerdo:"Lomo de cerdo",salchicha:"Salchicha",te:"Té",agua:"Agua",flan:"Flan casero"};
const VACIAS=new Set(["de","del","la","el","los","las","con","y","e","a","al","en","mas","comi","tome","me","unos","unas","algo","tambien","despues","hoy","cene","almorce","desayune","merende","por","para","ademas","cocido","cocida","cocidos","cocidas","hervido","hervida","seco","seca","secos","secas","crudo","cruda","crudos","crudas"]);
const MED=/^(platos?|platitos?|vasos?|tazas?|porcion(es)?|fetas?|latas?|potes?|cucharadas?|cucharaditas?|punados?|unidad(es)?|rebanadas?|rodajas?|copas?|bochas?|trozos?|pedazos?)$/;
const sing=w=>w.length<4||/^(mas|arroz|tres|seis|dos)$/.test(w)?w:/[^aeiou]es$/.test(w)&&!/(che|que|gue|ble|te|me|ne|re|se)s$/.test(w)?w.slice(0,-2):w.replace(/s$/,"");
const claves=s=>norm(s).split(/[^a-z0-9ñ%]+/).filter(w=>w&&!["de","del","la","el","los","las","con","y","e","a","al","en"].includes(w)).map(sing);
const eq=(a,b)=>a===b||a.length>3&&b.length>3&&(a.startsWith(b)||b.startsWith(a))&&Math.abs(a.length-b.length)<3;
function candidatos(span,lista){const ws=claves(span.join(" ")),nexo=span.some(w=>w==="y"||w==="con"||w==="e");if(!ws.length)return[];
  const def=ws.length===1&&COMUN[ws[0]];
  return lista.map((f,i)=>{const n=claves(f.n),all=ws.every(w=>n.some(x=>eq(x,w)));let s;
    if(def&&f.n===def)s=-1;else if(all){const ex=n.length-ws.length;if(nexo&&(!eq(n[0],ws[0])||ex>1||span.includes("y")&&!norm(f.n).includes(" y ")))return null;s=(f.own?-2:0)+ex+(eq(n[0],ws[0])?0:3)}
    else if(!nexo&&f.al&&ws.every(w=>claves(f.al+" "+f.n).some(x=>eq(x,w))))s=6+n.length*.1;else return null;return[f,s+i*1e-4]}).filter(Boolean).sort((a,b)=>a[1]-b[1]).slice(0,8).map(x=>x[0])}
function leerFrase(txt,lista){
  const w=norm(txt).replace(/(\d),(\d)/g,"$1.$2").replace(/(\d)\s*\/\s*(\d)/g,(_,a,b)=>String(a/b)).replace(/(\d)(g|gr|grs|kg|ml|cc)\b/g,"$1 $2").replace(/[,;+\n]|\.(?!\d)/g," | ").split(/\s+/).filter(Boolean),out=[],no=[];
  let q=null,g=null,tam=1;const lim=()=>{q=g=null;tam=1};
  for(let i=0;i<w.length;){const t=w[i];
    if(t==="|"){lim();i++;continue}
    const n=NUMS[t]??(/^\d+(\.\d+)?$/.test(t)?+t:null);
    if(n!=null){const u=w[i+1];if(/^(g|gr|grs|gramos?|ml|cc|kg|kilos?)$/.test(u||"")){g=n*(/^k/.test(u)?1000:1);i+=2}else if((!u||u==="|")&&out.length&&w[i-1]!=="|"&&out.at(-1).g==null){out.at(-1).q=n;i++}else{q=n;i++}continue}
    if(MED.test(t)){if(q==null)q=1;i++;continue}
    const z=/^(chic[oa]s?|pequen[oa]s?)$/.test(t)?.7:/^grandes?$/.test(t)?1.4:/^median[oa]s?$/.test(t)?1:null;
    if(z!=null){if(q==null&&g==null&&out.length&&w[i-1]!=="|"&&!VACIAS.has(w[i-1]))out.at(-1).q*=z;else tam=z;i++;continue}
    if(/^(sec|crud)[oa]s?$/.test(t)&&out.length&&w[i-1]!=="|")out.at(-1).crudo=true;
    if(VACIAS.has(t)){i++;continue}
    let hit=null;for(let j=Math.min(w.length,i+7);j>i;j--){const sp=w.slice(i,j);if(sp.includes("|")||sp.some((x,k)=>k&&(/^\d/.test(x)||NUMS[x]!=null))||VACIAS.has(sp.at(-1)))continue;const c=candidatos(sp,lista);if(c.length){hit={c,j};break}}
    if(!hit){no.push(t);i++;continue}
    out.push({f:hit.c[0],alt:hit.c,q:g==null?(q??1)*tam:null,g});if(g!=null)out.at(-1).q=1;i=hit.j;lim()}
  return{items:out,no}}
