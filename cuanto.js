// CUÁNTO COMER: reparte lo que falta del día entre las comidas que quedan y calcula cantidades.
// Parte del día que le toca a cada comida: desayuno, almuerzo, merienda, cena y aperitivo
const PARTE=[.2,.33,.13,.28,.08],CHICAS=[0,2,4];
const partes=()=>{const w=PARTE.map((p,i)=>S.hace[i]?p:0),t=w.reduce((a,b)=>a+b,0);return PARTE.map((p,i)=>(S.hace[i]?p:Math.min(p,.13))/t)};
// Lo que corresponde a una comida: su parte de lo que falta, compartido con las que vienen después.
// Tope: un 15 % más de lo habitual para esa comida, así ninguna carga con lo atrasado. Se descuenta lo ya anotado en ella.
function metaComida(m){const d=S.log[key(today())]||[],W=partes(),o=order(),de=q=>sum(d.filter(i=>i.m===q)),ya=de(m),t=sum(d.filter(i=>i.m!==m)),hechas=q=>de(q).k>=S.kcal*W[q]*.4;
  const luego=o.slice(o.indexOf(m)+1).filter(q=>S.hace[q]&&!hechas(q)).reduce((a,q)=>a+W[q],0),z=W[m]/(W[m]+luego),v=(tot,com)=>Math.min(Math.max(0,tot-com)*z,tot*W[m]*1.15);
  return{m,w:W[m],k:v(S.kcal,t.k)-ya.k,p:v(S.meta,t.p)-ya.p,c:v(refC(),t.c)-ya.c,f:v(refF(),t.f)-ya.f}}
// Próxima comida: la de esta hora o, si ya está hecha, la siguiente habitual
function proxima(){const d=S.log[key(today())]||[],t=sum(d),o=order(),W=partes(),de=q=>sum(d.filter(i=>i.m===q)).k,ini=nowMom(),l=o.slice(o.indexOf(ini)).filter(q=>(S.hace[q]||q===ini)&&de(q)<S.kcal*W[q]*.4),m=l[0]??ini,x=metaComida(m),r={k:S.kcal-t.k,p:Math.max(0,S.meta-t.p)};
  return{...x,k:Math.max(0,x.k),p:Math.max(0,x.p),c:Math.max(0,x.c),f:Math.max(0,x.f),r,t,quedan:l.length,lleno:r.k<100||!l.length}}
const red=(v,p)=>Math.max(p,Math.round(v/p)*p),nom=n=>porNombre.get(n);
// Qué tan lejos queda una comida de lo que corresponde, mirando los cuatro valores a la vez.
// Pasarse de carbohidratos, grasas o calorías pesa más que quedarse corto; en proteína es al revés.
function perdida(t,x){const n=Math.max(.12,x.w||.25),B={k:S.kcal*n,p:S.meta*n,c:refC()*n,f:refF()*n},d=(q,menos,mas)=>{const v=(t[q]-x[q])/B[q];return v*v*(v>0?mas:menos)};return d("k",1.6,3)+d("p",1.1,.12)+d("c",.35,1.5)+d("f",.06,1.6)}
const mult=(f,q)=>({k:f.k*q,p:f.p*q,c:(f.c||0)*q,f:(f.f||0)*q}),mas2=(a,b)=>({k:a.k+b.k,p:a.p+b.p,c:a.c+b.c,f:a.f+b.f});
// Acompañamientos posibles: nombre y cantidades (gramos cocidos, o unidades con u)
const ran=(a,b,p)=>Array.from({length:Math.round((b-a)/p)+1},(_,i)=>a+i*p);
// nombre, cantidades, si va por unidades, cómo se nombra (singular, plural)
const ACOMP=[["Pechuga de pollo",ran(40,200,10),0,"pollo",0,"pollo"],["Bife de nalga",ran(60,180,10),0,"carne magra",0,"carne"],["Atún al natural en lata",[.5,1],1,"lata de atún",0,"atun"],["Huevo duro",[1,2],1,"huevo","huevos","huevo"],["Arroz blanco cocido",ran(60,280,20),0,"arroz cocido",0,"arroz"],["Papa hervida",ran(80,350,30),0,"papa hervida",0,"papa"],["Puré de papa",ran(100,350,25),0,"puré de papa",0,"pure"],["Fideos hervidos",ran(60,280,20),0,"fideos cocidos",0,"pasta"],["Pan francés",[.5,1],1,"pan mignón","panes mignón","pan"],["Ensalada de lechuga y tomate",[1],1,"ensalada",0,"ens"]];
const ACOMP_L=[["Yogur proteico",[1],1,"yogur proteico",0,"yogur"],["Yogur natural entero",[1],1,"yogur natural",0,"yogur"],["Huevo duro",[1,2],1,"huevo","huevos","huevoD"],["Jamón cocido",[2,3,4],1,"feta de jamón cocido","fetas de jamón cocido","jamon"],["Queso port salut",[1,2],1,"feta de queso port salut","fetas de queso port salut","queso"],["Ricota descremada",ran(50,100,25),0,"ricota descremada",0,"ricota"],["Leche descremada",[1],1,"vaso de leche descremada",0,"leche"],["Banana",[1],1,"banana",0,"banana"],["Manzana",[1],1,"manzana",0,"manzana"],["Pan lactal integral",[1,2,3],1,"rebanada de pan integral","rebanadas de pan integral","pan panL"],["Avena arrollada",[3,4,5],1,"cucharada de avena","cucharadas de avena","avena"]];
const decir=(o)=>{const[,,u,a,b]=o.d,f=/^(lata|ensalada|feta|banana|manzana|rebanada|cucharada)/.test(a);return!u?`${R(o.z*o.a.g)} g de ${a}`:o.z===.5?`${f?"media":"medio"} ${a}`:o.z===1?`${f?"una":"un"} ${a}`:`${fmt(o.z,1)} ${b||a}`};
const esLiviana=f=>["Panadería y dulces","Snacks","Bebidas","Suplementos","Frutas","Panes y cereales","Huevos y lácteos","Fiambres","Frutos secos y untables"].includes(f.cat)&&!/^(Tortilla de (papa|acelga|zap)|Omelette|Revuelto)/.test(f.n);
// Lo que se come con la mano se acompaña, como mucho, con ensalada o huevo
const esMano=f=>["Empanadas, tartas y pizzas","Sándwiches y rápidas"].includes(f.cat)&&!/^Papas/.test(f.n);
const ART=["el desayuno","el almuerzo","la merienda","la cena","el aperitivo"];
// Reconoce qué es un producto envasado por su nombre. Devuelve [categoría, clase]
const CLASES=[
[/^(batido proteina|barr?it?as? |barra\b|cereal bar|bon ?o ?bon|condimento|relleno (de |tarta|fajita|empanada)|snaks?\b|snacks?\b|dulce (de )?batata|crackeadas|dips\b|leche (de|en)\b)|cup noodle|(?<!con |choco |& ?)\bchips\b(?! de choco)|garbanzos (tostados|fritos)|\bridges\b|cheese balls|flavou?r\b|mac & cheese|texturizad|pasta para sopa|caramelizad[ao]s? (?!cook)/,"Snacks","neutro"],
[/burger buns|^(bagels?|ciabatta|marinerit?as|figacitas?|chatitas|pan\b.* cereales?|bizcochos? (salados )?de arroz)\b/,"Panes y cereales","pan"],
[/^(fajitas|wraps?|tortillas?|tortiya|tapas arabes)\b(?! de (papa|acelga|zapall|avena|verdura|espinaca))(?!.*(chips|pollo|carne))/,"Panes y cereales","pan"],
[/^dulces galle|^galle.*banada|deluxe de arroz|pasta ?frola|^(surtid[ao]s?|mellizas|merengadas|melitas|lincoln|morochitas|portenitas|polvorones|piononos?|macucas|cookids|duquesa|waffles)\b/,"Panadería y dulces","dulce"],
[/^granola|^almohadi(t|ll)as|^(cheerios|froot loops|coco ?pops|musli|corn flakes|fitness|bolitas de chocolate)\b|^avena (lista|instantanea|arrollada|tradicional|integral)/,"Panes y cereales","cereal"],
[/^(casa ?n?m?crem|casacrem|casan crem|crematto|blancrem|ricrem|qso|por salut|bocc?on?cc?ini|mini (bocconcini|burrata)|burrat|emmental|provola|halloumi|mascarpone|seleccion (gouda|sardo|pategras)|queso (de |doble )?crema)\b/,"Huevos y lácteos","queso"],
[/^(bebible|estilo griego|griego|skyr|dahi|colchon)\b/,"Huevos y lácteos","yogur"],
[/^(gambon|calamar|marinated squid|scampi|saumon|crevette|bacalao|rabas)|botones de calamar|^(salchicas?|hambruguesa|burguer|milas?|milanesas?|medallon(es)?|hamburguesas?|hot dogs?|not chori|not chicken|notmila|pechuga|bastones de (pollo|merluza)|breaded|seitan\w*|swift (casera|clasica))\b/,"Carnes y pescados","carne"],
[/^(champinones|alcauciles|morrones|remolachas?|repollitos|chauchas?|acelga)\b/,"Verduras y guarniciones","verdura"],
[/^(lomo (feteado|horneado)|fuet)\b/,"Fiambres","fiambre"],[/^sandiwch/,"Empanadas, tartas y pizzas","mano"],[/^bastones de papa|^papas noisette/,"Platos","plato"],
[/\b(croquetas?|patitas|supremitas|supremas|arrolladitos)\b/,"Carnes y pescados","carne"],
[/^(7 ?up|manaos|pritty|cachamate|infusion|cap+uc+ino|nescafe|dolca|mocha|pipore|cofler|block|marroc|rapanui|vauquita|membrillo|pipas|semillas|pasas|popcorn|noodles|maruchan|ramen|mantequilla|chantilly|salvado de|cocoa|toffees?|hard candy|doce de leite)\b|butter\b|\bsyrup|dressing|\bchocolates\b|condensad/,"Salsas y agregados","neutro"],
[/pure de (manzana|durazno|pera|fruta)|salsa.* pizza|^cebollas? caramel|(pasta|crema)? ?untable de|\bpate\b|\bdumpling/,"Salsas y agregados","neutro"],
[/^(?!queso|yogur|leche|tostad|pan |galle|risotto).*\b(sabor|gusto) (a |al? )?(cuatro |4 )?(queso|jamon|pizza|cheddar)|pita chips|^chips|papas? (jamon|queso)|grisines sabor/,"Snacks","neutro"],
[/yogur|yoghurt|yogh|^yog\b|danonino|kefir|actimel|activia|\bser pro/,"Huevos y lácteos","yogur"],
[/premezcla|\bharina|\btapas? (de|para)? ?(empanada|tarta|pascualina|enpanada)|\btapas? empanada|\bmasas?\b|levadura|almidon|fecula|maizena|rebozador|pan rallado|polvo para|en polvo|instantanea? sabor/,"Salsas y agregados","neutro"],
[/^(?!.*(queso|leche)).*(\bwhey|proteine?\b)|creatina|suplemento/,"Suplementos","neutro"],
[/\bsopa|\bcaldo|aceituna|pickle|pepinillo|hummus|\bmate\b|\byerba|stevia|edulcorante|sucaryl/,"Salsas y agregados","neutro"],
[/alfajor|alfaor|jor[gq]it|huevos? (de pascua|con confite|mecano|kinder)|oblea|bombon|\bcaramelos?\b|bon o bon|bizcochuelo|arroz con canela|gomit|mogul|turron|\bbudin|helado|palito frutal|postre|\bflan|barrita|\bbarra|\bbar\b|mantecol|bizcoch|factura|medialuna|magdalena|cookie|oreo|golosina|chocolate\b|chocolat |chocolinas|pan dulce|arroz con leche|gelatina|muffin|brownie|\btorta|galletitas? .*(dulce|rellena|surtida|chip|chocolate|limon|coco|vainilla|manteca|miel|merengue|frutilla)|galletitas rellenas|rumba\b|sonrisas|\bpepas\b|pepitos|melba|merengada|rhodesia|\btita\b|frutigran|vainillas\b|palmeritas|coquitas|coronitas|pitusas|masitas|biscoito|chocoarroz|tic tac|cadbury|\bmilka\b|rocklets|marshmallow|wafer|vizzio|cerebrito/,"Panadería y dulces","dulce"],
[/lay.?s\b|\bstax|pringles|chizito|cheetos|takis|palitos|nachos|doritos|\bsnack|puflito|pochoclo|pretzel|papas? (fritas|pay|chip|ondead|corte)|papa chips|\btubitos|\bmani\b|almendra|\bnuez|nueces|castana|pistacho|frutos secos|\bmix\b|baguetin|saladix|kesitas|\brex\b|tostex|bastoncito|\bjerky|semillas? de/,"Snacks","neutro"],
[/\batu[nm]\b|\btuna\b|caballa|sardina|\bjurel|choritos|mejillon|merluza|\bsalmon|\btrucha(?!.*(pate|untable))|gamberi|camaron|langostino/,"Carnes y pescados","carne"],
[/^(?!.*(sabor|gusto|tostada|salsa)).*(pizza|\bempanadas?\b|\btartas?\b|(?<!pan (de )?|mediatarde )sandwich|\bgyoza)/,"Empanadas, tartas y pizzas","mano"],
[/risotto|guiso|arroz con|comidas? listas?|lasagna|lasana|canelon|\bwok\b|paella|locro|\btofu\b/,"Platos","plato"],
[/mayonesa|hellman|ketchup|mostaza|\bsalsa|\bsauce|aceite|vinagre|aderezo|aceto|manteca\b|margarina|mermelada|\bjam\b|dulce de |manjar de|\bmiel\b|azucar\b|crema\b(?! .*(queso))(?!.*(yogur))|\bcream\b|\bcacao|nutella|nesquik|pure de tomate|pulpa|tomate (tritur|perita|desh)|extracto|condimento|especia|\bpate\b|picadillo|untable de/,"Salsas y agregados","neutro"],
[/^(?=quesos?\b|(?!.*(pan (de|para)|\bpapas?\b|\bpure|medallon|capal|capel|biscuit|sabor|gusto|galletit|tostad|hamburg))).*(queso|cheese|ricota|ricotta|cottage|casancrem|finlandia|parmesano|reggianito|\bsardo|fontina|pategras|port salut|roquefort|camembert|cremon\b|bocconcino|mendicrim|muzzarella|mozz?arella|provoleta|\bdambo|danbo)/,"Huevos y lácteos","queso"],
[/pan (de|para|p\/) ?(pancho|hamburg)|\bpan\b|\bpanes\b|\bbread\b|lactal|lacteado|\btostad(a|it|ist)|\btoast|rapidita|\bpita\b|tortillas? (de (trigo|maiz|harina|quinoa)|integral)|galletas?\b|galletitas?|crackers?|criollitas|cerealitas|traviata|hogarenas|arrocitas|grisin|\bbimbo|\bfargo|bizcochos? de arroz|discos? de arroz|dadito/,"Panes y cereales","pan"],
[/granola|\bavena|\bcereal|copos|muesli|almohadita|zucarita|corn flakes/,"Panes y cereales","cereal"],
[/^leche\b|proteina leche|\bleche (la|entera|desc|parc|uht|larga|zero|sin)|chocolatada|cindor|\bmilk\b/,"Huevos y lácteos","leche"],
[/^huevos?\b|^eggs?\b/,"Huevos y lácteos","huevo"],
[/gaseosa|\bcola\b|pepsi|sprite|fanta|seven|\bjugo|\bjuice|\bagua\b|cerveza|\bvino\b|energizante|energy|monster|\bbebida|\bdrink|\bsoda|\bcafe\b|fernet|powerade|gatorade|aquarius|\bte\b|\btea\b|tonica|levite|terma|baggio|cunnington|del valle|pura frutta|citric|cepita|batido|smoothie/,"Bebidas","neutro"],
[/^(?!.*(pancake|papas)).*(jamon|lomo de cerdo (fete|cocid)|mortadella|salame|salamin|mortadela|\bpaleta|fiambre|bondiola|panceta|pavita|leberwurst|longaniza)/,"Fiambres","fiambre"],
[/hamburguesa|\bburger|\bpaty\b|medallon|salchicha|milanesa|nugget|patitas|bocaditos? (de )?(pollo|tofu)|formita|\bsupremas?\b|supremita|\bpollo|chicken|\bbife|\bcarne|\bbeef|\bcerdo|pescado|morcilla|chorizo/,"Carnes y pescados","carne"],
[/lechuga|tomate|espinaca|zanahoria|brocoli|ensalada|arvejas?\b|choclo|chaucha|verdura|vegetales|jardinera|remolacha|champignon|palmito|esparrago/,"Verduras y guarniciones","verdura"],
[/^tortillas? de papa|lentejas?|porotos?|garbanzos?|alubia|\bpapas?\b|batata|\bpure\b/,"Legumbres y proteínas vegetales","plato"],
[/^(banana|manzana|pera|durazno|frutilla|ananas?|mandarina|kiwi|arandano|frambuesa)s?\b/,"Frutas","fruta"]];
const AFINES=[["pan","dulce","cereal"],["plato","verdura","carne"],["plato","mano"],["carne","mano"],["fiambre","carne"]];
const CATS={yogur:"Huevos y lácteos",leche:"Huevos y lácteos",queso:"Huevos y lácteos",huevo:"Huevos y lácteos",mano:"Empanadas, tartas y pizzas",fiambre:"Fiambres",carne:"Carnes y pescados",dulce:"Panadería y dulces",cereal:"Panes y cereales",pan:"Panes y cereales",plato:"Platos",verdura:"Verduras y guarniciones",fruta:"Frutas",neutro:"Salsas y agregados"};
// Nombres que ya dicen sin dudas qué es
const FIRME=/^(quesos?|yogur\w*|yoghurt|leche (entera|descremada|parcialmente|liviana|larga|semi)|huevos? (blanco|color|grande|mediano|fresco)|pan (lactal|integral|de (mesa|salvado|molde|pancho|hamburguesa)|blanco|arabe|lacteado)|atun|jamon|milanesas?|hamburguesas?|salchichas?|pizza|empanadas?|tarta de|galletitas?|alfajor\w*|tostadas|avena|granola|medallones|nuggets|rapiditas|salame|mozzarella|muzzarella|ricota|ricotta|lentejas?|garbanzos?|porotos?|arvejas?|jardinera|choclo|duraznos en mitades|criollitas|hogarenas|(mini )?crackers?|cerealitas|papas (baston|noisette))\b/;
const PROPIAS=[[/^(licuado|batido|smoothie|cafe|te |mate|jugo|limonada|trago|salsa|aderezo|pesto|panqueque|waffle|barrita)/,"Salsas y agregados","neutro"],[/^(galletit|galletas? (dulce|de avena|de choco)|oreo|alfajor|tortas?\b(?! frita)|budin(?! de (zap|zana|acel|verd|carne|atun|choclo))|brownie|bizcoch|factura|medialuna|cookie|muffin|chocotorta|flan|helado|postre|magdalena|chocolat|mousse|gelatina|tiramisu|cheesecake|arroz con leche|pan dulce)/,"Panadería y dulces","dulce"],[/^(yogur|yoghurt)(?! con avena)/,"Huevos y lácteos","yogur"],[/^(pan|tostadas?)\b(?! (de (carne|palta|atun|huevo)|con|relleno))/,"Panes y cereales","pan"],[/^granola/,"Panes y cereales","cereal"],[/^(ensalada de frutas|fruta)/,"Frutas","fruta"]];
function clase(f){if(f.cat){const c=f.cat,n=f.n;if(c==="Bebidas")return[c,/con leche|Licuado de banana|Submarino|Capuchino/.test(n)?"leche":"neutro"];if(c==="Salsas y agregados"||c==="Suplementos")return[c,"neutro"];if(c==="Panadería y dulces")return[c,"dulce"];if(c==="Snacks")return[c,"neutro"];if(c==="Frutas")return[c,"fruta"];if(c==="Fiambres")return[c,"fiambre"];
    if(c==="Frutos secos y untables")return[c,/^(Dulce|Merm|Miel|Crema|Pasta|Tahini|Semillas)/.test(n)?"neutro":"dulce"];if(c==="Panes y cereales")return[c,/^(Avena arr|Granola|Muesli|Copos|Cereal|Almohad)/.test(n)?"cereal":/^(Fécula|Harina|Pan rallado|Salvado|Germen)/.test(n)?"neutro":/^(Barrita|Pochoclo)/.test(n)?"dulce":/^Avena/.test(n)?"plato":"pan"];
    if(c==="Huevos y lácteos")return[c,/^(Tortilla|Omelette|Revuelto)/.test(n)?"plato":/^(Yogur|Kéfir)/.test(n)?"yogur":/^(Leche en polvo|Crema|Manteca|Yema|Queso rallado|Queso parm)/.test(n)?"neutro":/^Leche/.test(n)?"leche":/^(Huevo|Clara)/.test(n)?"huevo":"queso"];if(esMano(f))return[c,"mano"];if(c==="Carnes y pescados")return[c,"carne"];if(c==="Verduras y guarniciones"&&f.k/f.g<.8)return[c,"verdura"];return[c,"plato"]}
  // Comidas armadas por la persona: se reconocen por cómo empieza el nombre
  if(!f.src){const n=norm(f.n);for(const[re,c,k]of PROPIAS)if(re.test(n))return[c,k];return["Platos","plato"]}
  if(tipo(f))return["Platos","plato"];const n=norm(f.n).replace(/^[^a-z0-9]+/,"").split(" · ")[0]||norm(f.n),d=f.g?f.k/f.g:0,az=f.az!=null&&f.g?f.az/f.g*100:null,fin=(c,k)=>
    // Galletitas: el azúcar dice si van con queso y jamón o con leche. Sin ese dato, solo si el nombre es de una salada
    k==="pan"&&az>=12?["Panadería y dulces","dulce"]:k==="pan"&&az==null&&/gallet|^bagley/.test(n)&&!/agua|salad|cracker|salvado|arroz|integral|criollit|cerealit|marinera|sesamo|semilla|sin sal/.test(n)?[c,"neutro"]:
    // Si las calorías no son creíbles para esa clase (producto seco, concentrado o mal cargado), solo informa
    k==="leche"&&d>1.1||k==="yogur"&&d>2||k==="huevo"&&d>2||k==="plato"&&(d>3||d<.5)||k==="fruta"&&d>1.2||k==="verdura"&&d>1.6||k==="carne"&&(d>4||d<.6)||k==="queso"&&(d>4.3||d<.5||/rallad/.test(n))||k==="fiambre"&&d<.7||k==="cereal"&&d<2.5||k==="pan"&&d<1.8||k==="mano"&&d>4?[c,"neutro"]:[c,k];
  let r=null;for(const t of[n,norm(f.n)]){for(const[re,c,k]of CLASES)if(re.test(t)){r=[c,k];break}if(r)break}
  // Nombre y categoría de la base se controlan entre sí. Si el nombre no es claro y se contradicen, no se recomienda nada
  const g=f.cg,igual=r&&g&&(r[1]===g||AFINES.some(a=>a.includes(r[1])&&a.includes(g)));
  if(r)return!g||igual||FIRME.test(n)?fin(...r):["Otros","neutro"];
  if(g&&CATS[g])return fin(CATS[g],g);
  return["Otros","neutro"]}
// Gramos razonables como máximo y con qué combina cada clase
const TOPE={yogur:285,leche:375,huevo:150,queso:60,fiambre:80,pan:90,cereal:60,carne:250,plato:500};
// Gustos: baja lo que se descarta con "Otra opción" y sube lo que se registra o se come seguido
let salta=new Set(),saltaDe="";
const gusto=(n,h)=>-.014*Math.max(-6,Math.min(6,S.pref[n]||0))-Math.min(.035,(h.get(n)||0)*.007);
const subir=(n,d)=>S.pref[n]=Math.max(-6,Math.min(6,(S.pref[n]||0)+d));
// Consejo en vivo: prueba cantidades del alimento elegido junto con cada acompañamiento y se queda con lo que mejor cierra.
function consejo(f0,q,gr,m){if(!(q>0)||!f0.k&&!f0.c)return null;const[ct,cl]=clase(f0),f={...f0,cat:ct},chica=CHICAS.includes(m),liv=esLiv(cl)||cl==="huevo"&&chica||AV.test(norm(f0.n)),mano=cl==="mano",x0=metaComida(m),es=liv&&x0.k>450?450/x0.k:1,x=es<1?{...x0,k:x0.k*es,p:Math.max(0,x0.p)*es,c:x0.c*es,f:x0.f*es}:x0,T=v=>mult(f,v),act=T(q),fijo=!f.g||["dulce","fruta","verdura","neutro"].includes(cl);
  if(x.k<=30)return{t:`${MOM[m]} completo`.replace(/(Merienda|Cena) completo/,"$1 completa"),n:"Es una referencia: con hambre, corresponde comer.",x,tot:act,agr:[]};
  // Condimentos y bebidas, o un postre en el almuerzo o la cena: solo informa lo que queda
  if(cl==="neutro"||cl==="dulce"&&!chica){const k=x0.k-act.k;return{t:k>40?`Quedan unas ${fmt(red(k,10))} kcal para ${ART[m]}`:`${MOM[m]}: calorías cubiertas`,n:"",x:x0,tot:act,agr:[]}}
  const un=f.g&&f.u!=="plato"&&!f.src&&cl!=="carne"&&f.g>=20,top=Math.min((/at[uú]n|caballa|sardina/i.test(f.n)&&cl==="carne"?120:(!liv&&TOPEF[familia(f0)])||TOPE[cl]||(un?Math.min(400,Math.max(4*f.g,120)):500))/f.g+.01,x.k*1.15/f.k),alto=["k","c","f"].some(z=>act[z]>Math.max(0,x[z])*1.15+(z==="k"?30:3));let qs=[q];
  if(!fijo){if(un)for(let v=q%1&&q>1?q-Math.floor(q)+1:1;v<=top;v++)qs.push(v);else{const g0=gr(1);for(let g=20;g<=gr(top);g+=10)qs.push(g/g0)}}
  // Lo ya anotado en esta comida: no repetir carne con carne ni pasta con papa
  const ya=(S.log[key(today())]||[]).filter(e=>e.m===m),tiene=t=>!chica&&ya.some(e=>t==="carne"?e.p*4/(e.k||1)>.28&&e.p>=15:(e.c||0)*4/(e.k||1)>.5&&e.c>=35),H=new Map(history().map(o=>[o.f.n,o.n]));
  // Solo propone servirse menos si lo elegido se pasa en calorías, carbohidratos o grasas
  if(!alto)qs=qs.filter(v=>v>=q-1e-6);
  const min=fijo?q:Math.min(q,un?1:(cl==="carne"?80:liv?30:120)/f.g),va=combina(f0,m,ya),ac=(liv?ACOMP_L:ACOMP).filter(d=>d[5].split(" ").some(c=>va.has(c))).map(d=>({a:nom(d[0]),c:d[1],u:d[2],d})).filter(o=>o.a&&!salta.has(o.a.n)&&!ya.some(e=>e.n===o.a.n)&&o.a.n!==f.n&&!(tiene("carne")&&o.a.cat==="Carnes y pescados")&&!(tiene("base")&&(o.a.c||0)*4/o.a.k>.55));
  // Quedarse cerca de lo que la persona eligió vale un poco, y sumar otra comida cuesta un poco
  const cer=v=>.03*Math.min(1,Math.abs(v-q)/Math.max(q,.5)),sol=[];
  let solo=null;for(const v of qs){if(v<min-1e-6)continue;const t=T(v),e=perdida(t,x)+cer(v);if(!solo||e<solo.e)solo={e,v,t}}
  for(const o of ac){let b=null;for(const v of qs){if(v<min-1e-6)continue;const t=T(v),h=cer(v)+.05+gusto(o.a.n,H);for(const c of o.c){const z=o.u?c:c/o.a.g,t2=mas2(t,mult(o.a,z)),e=perdida(t2,x)+h;if(!b||e<b.e)b={e,v,t:t2,a:o.a,z,d:o.d}}}if(b)sol.push(b)}
  sol.sort((a,b)=>a.e-b.e);const usa=sol[0]&&sol[0].e<solo.e-.04,M=usa?sol[0]:solo,otra=usa?sol.find(o=>o!==M&&Math.abs(o.v-M.v)*(f.g||1)<=60&&o.e<M.e+.1&&(o.a.p*4/o.a.k>.4)===(M.a.p*4/M.a.k>.4)):null;
  // Si con uno solo no alcanza (verdura, por ejemplo), prueba una proteína y un acompañamiento juntos
  let par=null;if(!liv&&!mano&&!chica&&M.e>.12&&x.k-act.k>200)for(const v of[...new Set([q,M.v])]){const pr=ac.filter(o=>o.a.p*4/o.a.k>.4),cb=ac.filter(o=>(o.a.c||0)*4/o.a.k>.55);for(const a of pr)for(const c of a.c){const z=a.u?c:c/a.a.g,t1=mas2(T(v),mult(a.a,z));for(const b of cb)for(const h of b.c){const y=b.u?h:h/b.a.g,t2=mas2(t1,mult(b.a,y)),e=perdida(t2,x)+cer(v)+.09+gusto(a.a.n,H)+gusto(b.a.n,H);if(!par||e<par.e)par={e,v,t:t2,l:[{a:a.a,z,d:a.d},{a:b.a,z:y,d:b.d}]}}}}
  const doble=par&&par.e<M.e-.05,W=doble?par:M,agr=doble?par.l:usa?[M]:[],con=v=>agr.reduce((t,o)=>mas2(t,mult(o.a,o.z)),T(v));
  let dif=W.v-q;if(!un&&Math.abs(gr(dif))<20||un&&Math.abs(dif)<.5||perdida(con(q),x)<perdida(con(W.v),x)+.02)dif=0;const v=q+dif;
  const med=z=>un?`${fmt(z,1)} ${plu(f.u,z)}`:`${R(gr(z))} g`,tot=con(v);
  const t=dif>0?`Sumar ${med(dif)} más`:dif<0?`Para ${ART[m]}, alcanza con ${med(v)}`:agr.length?(fijo?`Para completar ${ART[m]}`:"Buena cantidad. Conviene acompañar"):`Buena cantidad para ${ART[m]}`;
  const n=[dif>0?`Serían ${med(v)}.`:"",agr.length?`Agregar ${agr.map(decir).join(" y ")}${!doble&&otra?`, o ${decir(otra)}`:""}.`:""].filter(Boolean).join(" ");
  return{t,n,q:dif?v:0,x,tot,agr}}
// Comidas completas: proteína + acompañamiento + fijo. Las cantidades se resuelven para llegar a calorías y proteína.
const PLATOS=[["Pechuga de pollo","Arroz blanco cocido"],["Pechuga de pollo","Puré de papa"],["Bife de nalga","Papa hervida"],["Bife de nalga","Fideos hervidos"],["Carne picada especial","Fideos hervidos"],["Carne picada especial","Arroz blanco cocido"],["Atún al natural en lata","Arroz blanco cocido"],["Atún al natural en lata","Fideos hervidos"],["Lomo de cerdo","Papas al horno"],["Merluza cocida","Puré de papa"],["Milanesa al horno","Puré de papa"],["Huevo revuelto","Papas al horno"],["Pata y muslo de pollo sin piel","Papas al horno"],["Pechuga de pollo","Pan francés"],["Lentejas cocidas","Arroz blanco cocido"]];
const LIVIANAS=[["Yogur proteico","Avena arrollada"],["Yogur natural entero","Granola"],["Huevo duro","Pan lactal blanco"],["Jamón cocido","Pan francés"],["Leche entera","Avena arrollada"],["Atún al natural en lata","Pan lactal blanco"],["Ricota descremada","Banana"],["Queso port salut","Pan lactal integral"],["Yogur proteico","Banana"]];
const ENTERO=f=>/^(Huevo|Pan |Jamón|Queso|Banana|Milanesa|Yogur|Atún|Leche)/.test(f.n)&&f.n!=="Leche en polvo";
function resolver(a,b,K,P,fijo){const v=fijo?fijo.k:0,vp=fijo?fijo.p:0,k=K-v,p=Math.max(5,P-vp),det=a.p*b.k-b.p*a.k;let x=(p*b.k-b.p*k)/det,y=(a.p*k-p*a.k)/det;
  if(!isFinite(x)||!isFinite(y))return null;if(y<0){y=0;x=Math.min(p/a.p,k/a.k)}if(x<0){x=0}
  const paso=(f,q)=>ENTERO(f)?Math.round(q*(f.n.startsWith("Pan francés")||/^(Atún|Yogur|Leche|Milanesa)/.test(f.n)?2:1))/(f.n.startsWith("Pan francés")||/^(Atún|Yogur|Leche|Milanesa)/.test(f.n)?2:1):red(q*f.g,10)/f.g,max=f=>f.n==="Avena arrollada"?8:f.u==="plato"?350/f.g:/^Huevo/.test(f.n)?4:/^(Jamón|Queso|Pan lactal)/.test(f.n)?5:/^(Yogur|Leche|Atún|Banana)/.test(f.n)?2:2.2;
  // Porciones que uno se serviría: al menos 100 a 120 g de carne o una unidad, y el resto con el acompañamiento
  const min=a.cat==="Carnes y pescados"&&!ENTERO(a)?(K<550?100:120)/a.g:/^Jamón/.test(a.n)?2:/^Atún/.test(a.n)?.5:/^Lentejas/.test(a.n)?.8:1;x=Math.min(max(a),Math.max(x,min));y=Math.max(.13,Math.min(max(b),y));const qa=Math.max(ENTERO(a)?.5:0,paso(a,x));let qb=y>.12?paso(b,Math.max(0,(k-qa*a.k)/b.k)>max(b)?max(b):Math.max(0,(k-qa*a.k)/b.k)):0;
  const l=[[a,qa]];if(qb>0)l.push([b,qb]);if(fijo)l.push([fijo,1]);const t=sum(l.map(([f,q])=>({k:f.k*q,p:f.p*q,c:f.c*q,f:f.f*q})));return{l,t}}
function opciones(x){const h=new Map(history().map(o=>[o.f.n,o.n])),chica=x.k<380||CHICAS.includes(x.m),ens=nom("Ensalada de lechuga y tomate"),dia=today().getDate(),src=(chica?LIVIANAS:PLATOS).filter(([a])=>!(x.m===0&&/^Atún/.test(a)));
  return src.map(([a,b],i)=>{const o=resolver(nom(a),nom(b),x.k,x.p,!chica&&x.k>450?ens:null);if(!o)return null;o.e=perdida(o.t,x);o.s=o.e-Math.min(.12,((h.get(a)||0)+(h.get(b)||0))*.03)+((i*7+dia*3)%src.length)/src.length*.12;o.a=a;return o}).filter((o,i,l)=>o&&(o.e<.55||!l.some(z=>z&&z.e<.55)&&o.e<2)).sort((p,q)=>p.s-q.s).filter((o,i,l)=>l.findIndex(z=>z.a===o.a)===i).slice(0,5)}
const cant=(f,q)=>tipo(f)||f.u==="plato"?`${R(q*f.g)} g`:`${fmt(q,1)} ${plu(f.u,q)}${f.g&&!/^Huevo/.test(f.n)?` (${R(q*f.g)} g)`:""}`;
