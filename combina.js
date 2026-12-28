// QUÉ VA CON QUÉ. Solo se sugiere lo que figura acá: si un plato no está contemplado, no se propone agregar nada.
// Familia de cada plato de almuerzo o cena, por nombre (la primera que coincide manda)
const FAM=[
["nada",/torta frita|chipa\b|tapas? de empanada|prepizza|arroz con leche|avena|panqueque|licuado/],
["frito",/^(medallon(es)?|milanesas?|mila|nuggets?|not chicken|bastones de (pollo|merluza))\b/],["fritura",/arrollad(it)?os? primavera|bunuelo|croqueta/],["papa",/^bastones de papa/],["parrilla",/hot dogs?|salchica|copetin|vienis+ima/],["completo",/strogonoff/],
["mano",/empanada|pizza|\btartas?\b|pascualina|calzone|faina|sopa paraguaya|sandwich|tostado|tostadas? (con|de)|pebete|wrap|shawarma|choripan|vaciopan|morcipan|lomito completo|pancho|superpancho|hamburguesas? (casera|simple|doble|de pollo$|vegetariana)|fajita|\btaco|burrito|nachos|sushi|bastones de|aros de/],
["sopa",/\bsopa|\bcaldo|ramen|fideos instant/],
["guiso",/guiso|carbonada|locro|buseca|puchero|estofado de|goulash|cazuela|mondongo|\bchili|humita|\btamal|a la olla|al disco|pasta e fagioli|ninos envueltos/],
["completo",/con (papa|papas|pure|batata|arroz|spaetzle)\b|pastel de|paella|arroz (con (pollo|carne|atun|huevo|lenteja)|salteado)|chaw fan|chop suey|\bwok\b|canelon|lasana|lasagna|(fideos|tallarines|pasta) .*(estofado|pollo|carne|atun|bolognesa|jamon)|bolognesa|raviol|sorrentin|cap[ae]l+et|agnolot|panzot|rellen[oa]s?|salteado con|ensalada (completa|rusa|cesar|de (atun|lenteja|garbanzo|poroto|arroz|fideos|pollo|papa y huevo|zanahoria y huevo))|gramajo|tortilla de papa|papas con huevo|revuelto de huevo y papa|porotos con|lentejas con/],
["condim",/aceituna|pickle|chucrut|palmito|anchoa|kanikama|hummus/],
["palta",/^palta/],
["lata",/\batun|\bjurel|caballa|sardina/],
["pescado",/merluza|salmon|trucha|pejerrey|corvina|pescado|camaron|calamar|langostino|gambon|squid|scampi|saumon|crevette|bacalao|choritos|mejillon|rabas|marisco|ceviche|surubi|lenguado/],
["parrilla",/chorizo parrillero|morcilla|salchicha|molleja|chinchulin|\brinon|rinoncito|^chorizo|longaniza/],
["fritura",/falafel|croqueta|bunuelo|maryland/],
["frito",/nugget|pollo frito|alitas|patitas|formitas|\bsuprem(a|it)|medallon|milanesa|\bpaty\b|hamburguesa|burger/],
["pastasalsa",/^(fideos|tallarines|macarrones|noquis|spaghetti) .*(con|a los|al)\b|^macarron|^noqui/],
["arrozplato",/^arroz (con|primavera)|risotto|^polenta con/],
["polenta",/^polenta/],["arroz",/^arroz|cuscus|quinoa/],["pasta",/^(fideo|pasta|tallarin|spaghetti)/],
["tortilla",/^(tortilla|omelette|revuelto|provoleta|budin de (zapallito|zanahoria))/],
["huevo",/^(huevo|clara|eggs?\b)/],
["ensalada",/^(ensalada|lechuga|rucula|tomate|radicheta|repollo|pepino|zanahoria rallada|apio|hinojo)/],
["papa",/^(pure|papas?\b|batatas?\b|mandioca|calabaza)/],
["legumbre",/^(lentejas?|garbanzos?|porotos?|arvejas partidas|habas|soja|beans)|poroto|garbanzo|lenteja|edamame/],
["verdura",/^(acelga|coliflor|espinaca|brocoli)/],
["salsa",/a la (crema|mostaza|criolla)|con salsa|braseada|mechada|curry/],
["proteina",/tofu|seitan/],
["carne",/^(pollo|pechuga|pata y muslo|carne|bifes?|lomo|cerdo|costilla|vacio|asado|matambre|peceto|cuadril|bondiola|pan de carne|cordero|pavo)\b/]];
// Lo que acompaña a cada familia. Códigos de ACOMP
const VA={mano:"ens",sopa:"pan",guiso:"pan ens",completo:"ens",palta:"pan huevo",lata:"arroz papa pasta ens pan huevo",pescado:"pure papa arroz ens",parrilla:"pure papa ens pan",frito:"pure papa arroz ens",fritura:"ens",
 pastasalsa:"carne pollo ens",arrozplato:"carne pollo ens",polenta:"carne ens",arroz:"pollo carne atun huevo ens",pasta:"pollo carne atun ens",tortilla:"ens pan",huevo:"papa arroz ens pan",
 ensalada:"pollo carne atun huevo papa arroz pan",papa:"pollo carne huevo ens",legumbre:"arroz huevo atun ens",salsa:"pure papa arroz pasta ens",proteina:"arroz papa ens",
 carne:"pure papa arroz pasta ens pan",verdura:"pollo carne huevo arroz papa",otro:"ens"};
const TIPOFAM={fideos:"pasta",fresca:"pasta",rellena:"completo",noquis:"pastasalsa",arroz:"arroz",integral:"arroz",quinoa:"arroz",cuscus:"arroz",polenta:"polenta",legumbres:"legumbre"};
function familia(f){const t=f.src&&tipo(f);if(TIPOFAM[t])return TIPOFAM[t];const t0=norm(f.n),n=t0.split(" · ")[0],[c]=clase(f);if(["Salsas y agregados","Bebidas","Snacks","Suplementos","Otros"].includes(c))return"nada";
  if(f.src&&/^hamburguesas?/.test(n))return"frito";
  for(const v of f.src?[n,t0]:[n])for(const[k,re]of FAM)if(re.test(v))return k==="condim"?"nada":k;
  return c==="Verduras y guarniciones"?"verdura":c==="Carnes y pescados"||c==="Platos"&&f.cat&&f.p*4/f.k>.32?"carne":f.cat||f.src?"otro":"nada"}
// Desayuno, merienda, aperitivo y comidas livianas
const AV=/^avena(?! (con|nocturna))/;
const DESAY={yogur:"avena banana manzana",avena:"yogur leche",cereal:"yogur leche",leche:"pan banana avena",infusion:"pan banana huevoD",queso:"panL",quesoblando:"panL banana",fiambre:"panL queso",pate:"panL",
 pan:"queso jamon ricota huevoD leche",panrelleno:"queso jamon huevoD",dulce:"leche yogur banana manzana",secos:"yogur banana manzana",fruta:"yogur",frutaL:"yogur leche",huevo:"panL banana",nada:""};
function livianaDe(f,cl){const n=norm(f.n);
  if(/^(galletitas? (de agua|salada|de salvado)|criollit|cuernito de grasa|bizcochitos de grasa)/.test(n))return"pan";
  if(cl==="dulce"&&!/^(galle|cookie|alfajor|mini alfajor|oreo|budin|bizco|madalena|magdalena|muffin|pan dulce|factura|medialuna|pep|cupcake|brownie|chocolinas|chocoarroz|pionono|donu)/.test(n)&&/chocolat|cacao|proteic|\bbar\b|^barr|bon ?o ?bon|bonobon|batido|arroz con|marroc|bocadit|bombo/.test(n))return"nada";
  if(cl==="dulce")return/flan|gelatina|mousse|postre|helad|palito|torta|rogel|tiramisu|cheesecake|lemon|selva|caramelo|gomita|mogul|chupetin|chicle|marshmallow|bombon|tic tac|garrapinada|queso y dulce|budin de pan|arroz con leche|con jamon|barra de prot|turron|mantecol|chocolate (con|amargo|blanco)|pochoclo|barrita|cadbury|milka|rocklets/.test(n)&&!/galletit|alfajor|factura|medialuna de/.test(n)?"nada":/^(mani|almendra|nuez|nueces|castana|avellana|pistacho|mix)/.test(n)?"secos":"dulce";
  if(cl==="fruta")return/^limon/.test(n)?"nada":/^(pasas|ciruelas pasas|orejones|datil)/.test(n)?"secos":/almibar|ensalada de|compota/.test(n)?"fruta":/^(banana|manzana|frutilla|durazno|pera|arandano)/.test(n)?"frutaL":"fruta";
  if(cl==="cereal")return/avena/.test(n)?"avena":"cereal";if(cl==="leche")return/cafe|cortado|\bte\b|mate|capuchino/.test(n)?"infusion":/licuado|submarino|chocolat|cindor/.test(n)?"infusion":"leche";
  if(cl==="queso")return/ricota|ricotta|cottage/.test(n)?"quesoblando":"queso";if(cl==="pan")return/pancho|hamburg|\bpita|tortilla|rapidita|fajita|wrap|buns|arabe/.test(n)?"panrelleno":"pan";
  if(cl==="fiambre")return/pate|leberwurst|picadillo|panceta|queso de cerdo/.test(n)?"pate":"fiambre";return cl==="yogur"||cl==="huevo"?cl:"nada"}
const esLiv=cl=>["yogur","leche","queso","fiambre","pan","cereal","dulce","fruta"].includes(cl);
const lista=s=>new Set((s||"").split(" ").filter(Boolean));
// Códigos que combinan con un alimento en ese momento, teniendo en cuenta lo que ya se anotó en la misma comida
function combina(f,m,ya=[]){const cl=clase(f)[1],chica=CHICAS.includes(m),n0=norm(f.n);
  const hay=ya.map(e=>fromLog(e)).filter(Boolean).map(g=>({g,cl:clase(g)[1]})).filter(o=>o.cl!=="neutro"),liv=esLiv(cl)||cl==="huevo"&&chica||AV.test(n0);
  const plato=o=>!esLiv(o.cl)&&!(o.cl==="huevo"&&chica);
  if(liv){if(cl==="neutro"||hay.some(plato))return new Set();
    const r=lista(DESAY[AV.test(n0)?"avena":livianaDe(f,cl)]),saca=(...k)=>k.forEach(x=>r.delete(x));
    // En el almuerzo o la cena, algo liviano se completa con algo salado
    if(!chica&&(cl==="pan"||cl==="queso"||cl==="fiambre"))saca("leche","banana");
    for(const o of hay){const k=livianaDe(o.g,o.cl);if(k==="yogur"||k==="leche"||k==="infusion")saca("yogur","leche");if(k==="pan"||k==="panrelleno"||k==="dulce"||k==="avena"||k==="cereal")saca("pan","panL","avena");if(k==="fruta"||k==="frutaL")saca("banana","manzana");if(k==="queso"||k==="quesoblando")saca("queso","ricota");if(k==="fiambre"||k==="pate")saca("jamon");if(k==="huevo")saca("huevoD");
      if(k==="dulce"||k==="nada")saca("queso","jamon","ricota","huevoD","pan","panL")}
    return r}
  // Un plato fuera del almuerzo o la cena: solo se ajusta la cantidad
  if(chica||cl==="neutro")return new Set();
  let r=lista(VA[cl==="huevo"?"huevo":familia(f)]);
  if(/ (con|y) pan\b/.test(n0))r.delete("pan");if(/^huevos? con (tomate y )?pan/.test(n0))r=lista("ens");
  for(const o of hay)if(plato(o)){const v=lista(VA[familia(o.g)]);r=new Set([...r].filter(x=>v.has(x)))}else if(o.cl==="pan")["pan","arroz","papa","pure","pasta"].forEach(x=>r.delete(x));
  return r}

// Cuánto se sirve como máximo de cada familia, en gramos ya cocidos
const TOPEF={papa:350,arroz:350,polenta:350,legumbre:350,arrozplato:420,pasta:400,pastasalsa:450,sopa:400,ensalada:300,verdura:300,carne:250,pescado:250,parrilla:200,frito:250,lata:120};
