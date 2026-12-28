// Revisa cómo reconoce la app los productos reales: node tools/revisar.js productos.json
const fs=require("fs"),vm=require("vm"),D=__dirname+"/../",P=JSON.parse(fs.readFileSync(process.argv[2]||"productos.json"));
const app=fs.readFileSync(D+"app.js","utf8"),cu=fs.readFileSync(D+"cuanto.js","utf8"),corte=(s,a,b)=>{const i=s.indexOf(a);if(i<0)throw Error("falta "+a);return s.slice(i,s.indexOf(b,i))};
const cod=`const CHICAS=[0,2,4],fromLog=i=>i.food,S={mine:[],rinde:{}},EXT=["fi","az","so"],norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");`+corte(app,"const TIPOS=","const rinde=")+corte(app,"const fromProd=","\n")+corte(cu,"const esMano=","\n")+corte(cu,"const CLASES=","// Gramos razonables")+fs.readFileSync(D+"combina.js","utf8")+";R={fromProd,tipo,clase,combina,familia,livianaDe}";
const c={R:null};vm.createContext(c);vm.runInContext(cod,c);const G={},pal={};let n=0;
for(const p of P){const f=c.R.fromProd(p),t=c.R.tipo(f),[cat,k]=c.R.clase(f),g=t?"tipo:"+t:(cat==="Otros"?"sin reconocer":k);(G[g]||=[]).push(`${p[1]} [${p[3]} kcal]`);if(!t&&cat==="Otros"){n++;for(const w of new Set(p[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").split("·")[0].split(/[^a-z]+/).filter(w=>w.length>3)))pal[w]=(pal[w]||0)+1}}
console.log(P.length,"productos,",n,"sin reconocer");for(const g of Object.keys(G).sort((a,b)=>G[b].length-G[a].length)){const l=G[g],m=/sin reconocer/.test(g)?70:16;console.log(`## ${g}: ${l.length} | `+l.filter((_,i)=>i%Math.ceil(l.length/m)===0).join(" ; "))}
console.log("## palabras sin reconocer:",Object.entries(pal).sort((a,b)=>b[1]-a[1]).slice(0,120).map(x=>x.join(" ")).join(", "));

console.log("## posibles pastas, arroces o legumbres sin tipo:",P.filter(p=>{const f=c.R.fromProd(p),n=p[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").split(" · ")[0];return!c.R.tipo(f)&&f.k/f.g>2.4&&/fideo|spag|espag|tallarin|tirabuz|mostach|macarr|penne|fus+il|codito|rigat|municion|farfal|dedalit|fet+uc|^arroz|lenteja|garbanzo|poroto/.test(n)}).map(p=>`${p[1]} [${p[3]} kcal; ${p[7]}]`).join(" ; "));

const J={};for(const p of P){const f=c.R.fromProd(p),k=c.R.clase(f)[1];if(k==="neutro")continue;const a=[...c.R.combina(f,1)].join(" ")||"-",b=[...c.R.combina(f,2)].join(" ")||"-";(J[`almuerzo: ${a} / merienda: ${b}`]||=[]).push(p[1])}
for(const g of Object.keys(J).sort((a,b)=>J[b].length-J[a].length)){const l=J[g];console.log(`@@ ${g} (${l.length}) | `+l.filter((_,i)=>i%Math.ceil(l.length/45)===0).join(" ; "))}

const D2={};let con=0;for(const p of P){const f=c.R.fromProd(p);if(!f.cg)continue;con++;const x=c.R.clase({...f,cg:undefined})[1],y=c.R.clase(f)[1];if(x!==y&&!c.R.tipo(f))(D2[`${x} -> ${y} (categoría ${f.cg})`]||=[]).push(p[1])}
console.log("## con categoría:",con);for(const g of Object.keys(D2).sort((a,b)=>D2[b].length-D2[a].length).slice(0,40)){const l=D2[g];console.log(`%% ${g}: ${l.length} | `+l.filter((_,i)=>i%Math.ceil(l.length/9)===0).join(" ; "))}
