{
'use strict';
const $=i=>document.getElementById(i),N=368,TS=10;/* casillas de construcción; el paisaje se genera en casillas del doble */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- Datos ---------- */
const GD={com:['Comida','#e8930c'],agu:['Agua','#2690c4'],fib:['Fibra','#d63a30'],pie:['Piedra','#7b7f8f'],men:['Mena','#7a5668'],met:['Metal','#3f6f86'],tel:['Tela','#c9508a'],her:['Herramientas','#8a5a2b'],vid:['Vidrio','#1fa08d'],amb:['Ámbar','#d98200'],cir:['Circuitos','#2a8a62'],cbl:['Combustible','#d9561c'],mod:['Módulos','#6a6f94']};
const SHP={com:'<circle cx="9" cy="11" r="6"/><path d="M9 5q0-4 5-4 0 4-5 4z"/>',agu:'<path d="M9 1q7 8 7 11a7 6 0 0 1-14 0q0-3 7-11z"/>',fib:'<path d="M8 17V9L3 5l1-2 4 3V1h2v5l4-3 1 2-5 4v8z"/>',pie:'<path d="M2 15l2-8 6-4 6 5v7z"/>',men:'<path d="M9 1l7 6-3 10H5L2 7z"/>',met:'<path d="M5 5h8l4 9H1z"/>',tel:'<path d="M3 2h12v11q-3 4-6 1t-6 2z"/>',her:'<path d="M2 3h11l3 3-3 3h-3v8H7V9H2z"/>',vid:'<path d="M9 1l6 8-6 8-6-8z"/>',amb:'<path d="M9 1l5 5-2 11H6L4 6z"/>',cir:'<path d="M5 5h8v8H5zM6 1h2v3H6zM10 1h2v3h-2zM6 14h2v3H6zM10 14h2v3h-2zM1 6h3v2H1zM1 10h3v2H1zM14 6h3v2h-3zM14 10h3v2h-3z"/>',cbl:'<path d="M3 3q0-2 2-2h5q2 0 2 2v14H3zM13 6l3 3v6q0 2-2 2v-7l-1-1z"/>',mod:'<path d="M3 5q6-5 12 0v9q-6 4-12 0z"/>',sal:'<path d="M7 2h4v5h5v4h-5v5H7v-5H2V7h5z"/>',sab:'<path d="M9 1l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',pop:'<circle cx="9" cy="5" r="4"/><path d="M2 17q0-7 7-7t7 7z"/>',ene:'<path d="M11 1L3 10h5l-1 7 8-9h-5z"/>',ani:'<path d="M9 16Q0 9 2 5t7-1q5-3 7 1t-7 11z"/>'};
const XC={sab:'#8a6a00',pop:'#0d3640',ene:'#b07800',ani:'#c9508a',sal:'#1d9a5a'};
const ico=g=>`<svg class="i" viewBox="0 0 18 18" fill="${GD[g]?GD[g][1]:XC[g]}" aria-hidden="true">${SHP[g]}</svg>`;
/* terreno: 0 mar 1 pradera 2 bosque 3 colina 4 montaña 5 hielo 6 fumarola */
const TN=['Mar','Pradera','Bosque de coral','Roca','Montaña','Hielo','Fumarola'];
const B={
nave:{n:'Nave madre',d:'Refugio, almacén y calor para los primeros colonos.',cap:420,store:1,home:[8,14],heat:28},
camino:{n:'Camino',d:'Por aquí viajan las carretas. Arrastra de un punto a otro.',cat:0,cost:{pie:.17},road:1},
calzada:{n:'Calzada',d:'El doble de rápida y aguanta mucho más tráfico. Se pone sobre caminos.',cat:0,cost:{pie:.125,met:.125},road:2,tech:'calz'},
quitar:{n:'Quitar caminos',d:'Arrastra el dedo sobre los tramos que sobran. También quita murallas.',cat:0,cost:{},road:3},
derribo:{n:'Derribar montaña',d:'Arrastra por las montañas que sobran. Se quitan desde el borde, dejan roca llana donde construir y algo de piedra.',cat:0,cost:{},road:5},
hogar:{n:'Hogar',d:'Casa para 5 personas. Recibe comida y agua.',cat:0,cost:{fib:12,pie:6},home:[5,10,18],need:{com:.55,agu:.45},bt:8},
huerto:{n:'Huerto',d:'Comida. Mejor en suelo fértil; casi nada en la Penumbra.',cat:0,cost:{fib:10},w:2,out:{com:1},rate:6.5,bt:6},
pozo:{n:'Captador',d:'Agua. Tiene que tocar el mar o el hielo.',cat:0,cost:{fib:8,pie:6},w:1,out:{agu:1},rate:8,bt:6},
tala:{n:'Podadora de coral',d:'Fibra. Rinde según el coral que tenga alrededor.',cat:0,cost:{fib:6,pie:4},w:2,out:{fib:1},rate:9,pol:1,bt:6},
cantera:{n:'Cantera',d:'Piedra. Sobre roca.',cat:0,cost:{fib:10},w:2,out:{pie:1},rate:5.5,pol:1,bt:6},
almacen:{n:'Almacén',d:'Guarda más de cada recurso y acorta los viajes.',cat:0,cost:{fib:16,pie:10},cap:360,store:1,bt:8},
mina:{n:'Mina',d:'Mena. Sobre una veta oscura; cuanta más veta pise, mejor.',cat:1,cost:{fib:16,pie:14},w:3,out:{men:1},rate:6,pol:3,tech:'metal',bt:10},
fundicion:{n:'Fundición',d:'2 mena y 1 fibra dan 1 metal.',cat:1,cost:{fib:12,pie:20},w:2,in:{men:2,fib:1},out:{met:1},rate:4,pol:4,tech:'metal',bt:12},
telar:{n:'Telar',d:'2 fibra dan 1 tela.',cat:1,cost:{fib:18,pie:8},w:2,in:{fib:2},out:{tel:1},rate:5.5,tech:'tejido',bt:10},
taller:{n:'Taller',d:'1 metal y 1 fibra dan 1 herramienta.',cat:1,cost:{fib:14,pie:12,met:6},w:2,in:{met:1,fib:1},out:{her:1},rate:3,pol:1,tech:'herr',bt:12},
vidrieria:{n:'Vidriería',d:'2 piedra dan 1 vidrio. Usa 2 de energía.',cat:1,cost:{pie:20,met:10},w:2,in:{pie:2},out:{vid:1},rate:3.5,en:-2,pol:2,tech:'vidrio',bt:12},
invernadero:{n:'Invernadero',d:'Comida todo el año a partir de agua. Usa 2 de energía.',cat:1,cost:{met:8,vid:12},w:2,in:{agu:1},out:{com:3},rate:4,en:-2,tech:'inver',bt:12},
estufa:{n:'Estufa común',d:'Calienta hogares a 20 casillas en la Penumbra. Quema fibra.',cat:2,cost:{fib:8,pie:14},in:{fib:1},heat:20,tech:'calor',bt:8},
plaza:{n:'Plaza',d:'Ocio para los hogares a 20 casillas. No necesita a nadie.',cat:2,sub:'Ocio',cost:{fib:10,pie:18,tel:6},joy:20,tech:'arte',bt:10},
jardin:{sub:'',n:'Jardín vivo',d:'Coral cuidado. Recupera el equilibrio del planeta.',cat:2,cost:{fib:10,tel:4},w:1,eq:5,tech:'simb',bt:10},
escuela:{n:'Escuela',d:'Da unos 4 puntos de saber por minuto para aprender tecnologías.',cat:3,cost:{fib:14,pie:8},w:2,sab:4,bt:10},
turbina:{n:'Turbina',d:'5 de energía. En colina o costa.',cat:3,cost:{fib:8,met:8},en:5,tech:'viento',bt:10},
solar:{n:'Placas solares',d:'4 de energía, sin gente ni materiales. Rinden más en la estación de la Luz y casi nada en la Penumbra.',cat:3,cost:{met:6,vid:8},en:4,tech:'solar',bt:8},
reactor:{n:'Reactor',d:'40 de energía en cualquier estación. Gasta mena y hay que refrigerarlo con mucha agua: si le falta, se calienta.',cat:3,cost:{pie:40,met:36,vid:16,her:10},w:4,in:{men:1,agu:7},en:40,tech:'fision',bt:22},
geo:{n:'Central geotérmica',d:'14 de energía. Sobre una fumarola.',cat:3,cost:{pie:20,met:18,her:4},w:1,en:14,tech:'geo',bt:14},
labo:{n:'Observatorio',d:'Da unos 12 puntos de saber por minuto. Gasta vidrio y 3 de energía.',cat:3,cost:{pie:16,met:12,vid:10},w:3,in:{vid:1},rate:1,sab:12,en:-3,tech:'labo',bt:14},
puerto:{n:'Puerto',d:'Guarda de todo y lo lleva en barcaza a tus otros puertos. Es la única forma de fundar en otro continente.',cat:0,cost:{fib:30,pie:24,met:8},cap:360,store:1,tech:'naveg',bt:14},
resinera:{n:'Resinera',d:'Ámbar. Solo hay vetas en los otros continentes.',cat:1,cost:{fib:16,pie:12,met:8},w:2,out:{amb:1},rate:4,tech:'resina',bt:12},
vigia:{n:'Vigía',d:'Barato y para todo: piedras a 12 casillas. Casi no hace nada contra las corazas. Gasta piedra.',cat:4,cost:{fib:14,pie:20},w:1,in:{pie:1},rg:12,tech:'guardia',bt:10},
muro:{n:'Muralla de coral',d:'Coral vivo: frena a las criaturas y se regenera. Arrastra de un punto a otro; deja paso en los caminos.',cat:4,cost:{fib:.5,pie:.5},road:4,tech:'guardia'},
chorro:{n:'Cañón de agua',d:'Empuja y frena grupos a 10 casillas. Lo que moja recibe casi el doble de las bobinas. Gasta agua.',cat:4,cost:{fib:10,pie:14,met:8},w:1,in:{agu:1},rg:10,tech:'hidro',bt:10},
arpon:{n:'Arponera',d:'Un arpón cada pocos segundos, a 17 casillas. Atraviesa corazas, baja a los velos y arrastra a la presa. Gasta metal.',cat:4,cost:{fib:16,pie:12,met:12,her:4},w:1,in:{met:1},rg:17,tech:'arpones',bt:12},
mantas:{n:'Estanque de mantas',d:'Tres mantas salen a cazar a 20 casillas. Las mejores contra ladrones y escupidores. Comen comida.',cat:4,cost:{fib:20,pie:12,tel:6},w:1,in:{com:1},rg:20,tech:'pacto',bt:12},
bobina:{n:'Bobina',d:'Un rayo que salta entre seis criaturas a 11 casillas. Mucho más fuerte contra lo mojado. Usa 6 de energía.',cat:4,cost:{pie:14,met:18,vid:8,her:4},w:1,en:-6,rg:11,tech:'arco',bt:14},
canto:{n:'Torre de canto',d:'A 11 casillas frena a todas, ablanda corazas, saca a los barrenos y despega a los velos. También cura nidos. Usa 3 de energía.',cat:4,cost:{pie:16,met:16,her:4},w:1,en:-3,rg:11,tech:'cantod',bt:14},
escudo:{n:'Escudo de ámbar',d:'A 14 casillas para el óxido, los velos no se posan, los golpes hacen mucho menos y las tormentas no rompen nada. Usa 4 de energía.',cat:4,cost:{met:14,vid:8,amb:12},en:-4,rg:14,tech:'escudo',bt:16},
circuitos:{n:'Fábrica de circuitos',d:'1 metal y 1 vidrio dan 1 circuito. Usa 3 de energía.',cat:1,cost:{pie:20,met:20,vid:10,her:6},w:2,in:{met:1,vid:1},out:{cir:1},rate:3,en:-3,pol:1,tech:'circ',bt:14},
/* ocio. fun: hay que atenderlo para que alegre. use: lo que gasta por minuto */
teatro:{n:'Teatro',d:'Ocio para los hogares a 22 casillas.',cat:2,sub:'Ocio',cost:{fib:24,pie:20,tel:8},w:1,joy:22,fun:1,tech:'juego',bt:12},
banos:{n:'Baños termales',d:'Ocio a 20 casillas, y también mejoran la salud. Gastan agua.',cat:2,sub:'Ocio',cost:{fib:10,pie:26,tel:4},w:1,in:{agu:2},use:{agu:3},joy:20,fun:1,tech:'banos',bt:12},
hipico:{n:'Centro hípico',d:'Unicornios de verdad, con su picadero y sus saltos. Ocio a 28 casillas. Comen lo suyo.',cat:2,sub:'Ocio',cost:{fib:22,pie:14,tel:6},w:2,in:{com:2},use:{com:3},joy:28,fun:1,tech:'equi',bt:14},
noria:{n:'Noria',d:'Ocio a 24 casillas. Usa 3 de energía.',cat:2,sub:'Ocio',cost:{fib:10,met:16,her:8,tel:8},w:2,en:-3,joy:24,fun:1,tech:'feria',bt:14},
estadio:{n:'Estadio',d:'Ocio para media ciudad: a 38 casillas.',cat:2,sub:'Ocio',cost:{pie:50,met:20,tel:14},w:2,joy:38,fun:1,tech:'depor',bt:20},
museo:{n:'Museo de los velha',d:'Ocio a 26 casillas. Da 2 de saber por minuto por cada ruina estudiada.',cat:2,sub:'Ocio',cost:{pie:40,vid:16,tel:10},w:2,joy:26,fun:1,tech:'museo',bt:16},
suenos:{n:'Cúpula de sueños',d:'Mundos inventados para quien quiera entrar. Ocio a 34 casillas. Usa 8 de energía.',cat:2,sub:'Ocio',cost:{met:20,vid:24,cir:12},w:1,en:-8,joy:34,fun:1,tech:'holo',bt:18},
/* salud. cure: alcance. cu: 1 clínica, 2 hospital */
clinica:{n:'Clínica',d:'Atiende los hogares a 22 casillas: los enfermos sanan tres veces antes. Gasta agua.',cat:2,sub:'Salud',cost:{fib:14,pie:14,tel:6},w:1,in:{agu:1},use:{agu:2},cure:22,cu:1,tech:'higiene',bt:10},
hospital:{n:'Hospital',d:'Atiende los hogares a 40 casillas y frena los contagios. Gasta tela y agua, y 3 de energía.',cat:2,sub:'Salud',cost:{pie:30,met:14,vid:14,tel:10},w:3,in:{tel:1,agu:2},use:{tel:.5,agu:3},en:-3,cure:40,cu:2,tech:'medic',bt:16},
/* inteligencia artificial y espacio */
nucleo:{n:'Núcleo de IA',d:'Coordina la colonia: toda la producción sube un 10 %, y hace falta para drones, centinelas y gestor. Usa 8 de energía.',cat:5,sub:'Inteligencia artificial',cost:{met:24,vid:20,cir:16},w:1,en:-8,ia:1,tech:'ia',bt:18},
hangar:{n:'Hangar de drones',d:'Tres drones que reparan averías solos, también durante un ataque. Usa 4 de energía y necesita un núcleo de IA.',cat:5,sub:'Inteligencia artificial',cost:{met:20,her:8,cir:10},en:-4,dr:1,tech:'drones',bt:14},
refin:{n:'Refinería',d:'3 agua dan 1 combustible. Usa 4 de energía.',cat:5,sub:'Industria del espacio',cost:{pie:16,met:24,vid:8,her:8},w:2,in:{agu:3},out:{cbl:1},rate:4,en:-4,pol:2,tech:'cohet',bt:16},
montaje:{n:'Nave de montaje',d:'3 metal, 1 circuito y 1 tela dan 1 módulo de nave. Usa 4 de energía.',cat:5,sub:'Industria del espacio',cost:{pie:20,met:30,her:10,cir:8},w:3,in:{met:3,cir:1,tel:1},out:{mod:1},rate:2,en:-4,pol:1,tech:'modul',bt:18},
radio:{n:'Radiotelescopio',d:'Escucha el cielo y va poniendo estrellas en el mapa de la galaxia. Usa 6 de energía.',cat:5,sub:'Exploración de la galaxia',cost:{met:40,vid:16,cir:12},w:2,en:-6,ra:1,tech:'teles',bt:18},
cosmo:{n:'Cosmódromo',d:'Aquí se preparan y despegan satélites, sondas y naves. Usa 6 de energía.',cat:5,sub:'Industria del espacio',cost:{pie:80,met:50,vid:20,her:12,cir:12},w:4,en:-6,ship:1,tech:'cohet',bt:26},
espira:{n:'Gran Espira',d:'La obra final. Las carretas deben llevar cada pieza.',cat:3,cost:{pie:40,met:20},w:4,big:{met:60,vid:60,tel:50,her:40},en:-8,tech:'reso',bt:20}
};
const AT=window.VELHARA_PIEZAS;/* js/piezas.js, generado por herramientas/piezas/pack.py */
/* tamaño en casillas: ancho x alto */
const SZ={nave:[8,8],hipico:[8,6],hogar:[4,4],huerto:[6,6],pozo:[4,4],tala:[4,4],cantera:[6,6],almacen:[6,6],mina:[6,6],fundicion:[6,6],telar:[5,5],taller:[5,5],vidrieria:[5,5],invernadero:[6,6],estufa:[2,2],plaza:[6,6],jardin:[4,4],escuela:[6,6],turbina:[4,4],solar:[4,4],reactor:[6,6],geo:[6,6],labo:[6,6],espira:[8,8],puerto:[6,6],resinera:[4,4],vigia:[4,4],chorro:[4,4],arpon:[4,4],bobina:[4,4],mantas:[5,5],canto:[4,4],escudo:[4,4],circuitos:[5,5],teatro:[6,6],banos:[5,5],noria:[6,6],estadio:[8,8],museo:[6,6],suenos:[6,6],clinica:[4,4],hospital:[6,6],nucleo:[6,6],hangar:[5,5],refin:[6,6],montaje:[6,6],cosmo:[10,10],radio:[6,6]};
Object.assign(SZ,{madre:[5,5],arbol:[6,6],esporas:[4,4],cuna:[5,5],perfo:[5,5],magma:[6,6],rail:[5,5]});for(const k in B)B[k].s=SZ[k]||[1,1];
const CATS=['Básico','Industria','Vida','Saber y energía','Defensa','IA y espacio'],CATO=[0,1,2,3,5,4];/* CATO: orden de las pestañas */
const T={
agro:{e:1,n:'Suelo vivo',c:20,d:'Los huertos rinden un 25 % más.'},
metal:{e:1,n:'Metalurgia',c:30,d:'Mina y fundición.'},
tejido:{e:1,n:'Tejido',c:25,d:'Telar, y hogares de nivel 2.'},
carto:{e:1,n:'Cartografía',c:20,d:'Las expediciones revelan más y cuestan la mitad.'},
calor:{e:1,n:'Calor común',c:25,d:'Estufa para pasar la Penumbra lejos de la nave.'},
herr:{e:2,n:'Oficios',c:50,d:'Taller de herramientas.',q:['metal']},
viento:{e:2,n:'Viento cautivo',c:50,d:'Turbina.',q:['metal']},
calz:{e:2,n:'Calzadas',c:45,d:'Vías rápidas para las rutas saturadas.',q:['metal']},
arte:{e:2,n:'Arte público',c:40,d:'Plaza.',q:['tejido']},
simb:{e:2,n:'Simbiosis',c:50,d:'Jardín vivo.',q:['agro']},
naveg:{e:2,n:'Navegación',c:80,d:'Puertos y barcazas para llegar a otros continentes cercanos.',q:['metal']},
guardia:{e:2,n:'Guardia',c:60,d:'Vigía y muralla de coral.',q:['metal']},
hidro:{e:2,n:'Agua a presión',c:60,d:'Cañón de agua.',q:['guardia']},
pacto:{e:3,n:'Pacto de las mantas',c:100,d:'Estanque de mantas guardianas.',q:['guardia','simb']},
arpones:{e:3,n:'Arponería',c:100,d:'Arponera.',q:['guardia','herr']},
arco:{e:3,n:'Arco voltaico',c:140,d:'Bobina.',q:['guardia','vidrio']},
altamar:{e:3,n:'Altamar',c:140,d:'Los puertos llegan a cualquier costa y las expediciones, el doble de lejos.',q:['naveg']},
resina:{e:3,n:'Resina',c:120,d:'Resinera, para extraer ámbar.',q:['naveg']},
cantod:{e:3,n:'Canto defensivo',c:130,d:'Torre de canto.',q:['guardia','viento']},
cuadri:{e:3,n:'Cuadrillas',c:90,d:'Los edificios averiados se reparan solos si hay piedra y fibra.',q:['herr']},
escudo:{e:4,n:'Bóvedas de ámbar',c:220,d:'Escudo de ámbar.',q:['resina','cantod']},
vidrio:{e:3,n:'Vidrio',c:90,d:'Vidriería.',q:['viento']},
solar:{e:3,n:'Captura solar',c:90,d:'Placas solares.',q:['vidrio']},
geo:{e:3,n:'Geotermia',c:100,d:'Central sobre fumarolas.',q:['viento','herr']},
inver:{e:3,n:'Cultivo cerrado',c:110,d:'Invernadero.',q:['vidrio','agro']},
labo:{e:3,n:'Observación',c:120,d:'Observatorio.',q:['vidrio']},
domo:{e:3,n:'Domos',c:120,d:'Hogares de nivel 3, para 18 personas.',q:['vidrio','tejido']},
fision:{e:4,n:'Fisión',c:220,d:'Reactor refrigerado con agua.',q:['geo','solar']},
auto:{e:4,n:'Autómatas',c:200,d:'Cada edificio necesita un tercio menos de gente.',q:['herr','labo']},
reso:{e:4,n:'Resonancia',c:260,d:'La Gran Espira.',q:['labo']},
juego:{e:2,n:'Artes escénicas',c:60,d:'Teatro.',q:['arte']},
banos:{e:2,n:'Aguas termales',c:60,d:'Baños termales: ocio y salud.',q:['arte']},
higiene:{e:2,n:'Higiene',c:60,d:'Clínica, para curar los brotes.',q:['tejido']},
equi:{e:2,n:'Doma de unicornios',c:70,d:'Centro hípico.',q:['arte']},
feria:{e:3,n:'Ferias',c:100,d:'Noria.',q:['juego','herr']},
depor:{e:3,n:'Deporte',c:120,d:'Estadio.',q:['juego']},
medic:{e:3,n:'Medicina',c:130,d:'Hospital.',q:['higiene','vidrio']},
museo:{e:4,n:'Memoria velha',c:200,d:'Museo de los velha.',q:['labo','juego']},
circ:{e:4,n:'Circuitos',c:200,d:'Fábrica de circuitos.',q:['labo','herr']},
ia:{e:4,n:'Inteligencia artificial',c:260,d:'Núcleo de IA.',q:['circ','auto']},
gen:{e:5,n:'Medicina genética',c:240,d:'Salud +10, y los enfermos sanan el doble de rápido.',q:['medic','ia']},
holo:{e:5,n:'Sueños compartidos',c:240,d:'Cúpula de sueños.',q:['museo','ia']},
drones:{e:5,n:'Drones',c:220,d:'Hangar de drones que reparan solos.',q:['ia','cuadri']},
centi:{e:5,n:'Centinelas',c:240,d:'Con un núcleo de IA, las defensas no necesitan gente, alcanzan un 20 % más y gastan la mitad.',q:['ia','arpones']},
gestor:{e:5,n:'Gestor autónomo',c:270,d:'La IA resuelve los sucesos corrientes, amplía hogares y vigila los reactores.',q:['ia']},
cohet:{e:5,n:'Cohetería',c:240,d:'Refinería y cosmódromo.',q:['circ','geo']},
satel:{e:5,n:'Satélites',c:220,d:'Desde el cosmódromo: abren la niebla, dan saber y avisan antes de los ataques.',q:['cohet']},
modul:{e:5,n:'Módulos orbitales',c:270,d:'Nave de montaje.',q:['cohet']},
flota:{e:5,n:'Astillero de guerra',c:280,d:'Naves de combate para salir a buscar al Enjambre. Se encargan en el cosmódromo.',q:['modul']},
colon:{e:5,n:'Colonización',c:360,d:'Naves colonia y de suministros para otros planetas.',q:['modul']},
comer:{e:5,n:'Comercio interplanetario',c:320,d:'Cada colonia autónoma envía a las demás lo que mejor se le da.',q:['colon']},
teles:{e:5,n:'Radioastronomía',c:240,d:'Radiotelescopio, para descubrir otras estrellas.',q:['satel']},
sonda:{e:5,n:'Sondas interestelares',c:280,d:'Desde el cosmódromo, para visitar las estrellas descubiertas.',q:['teles']},
astro:{e:6,n:'Minería de asteroides',c:320,d:'Plataformas, que se encargan en el cosmódromo y envían recursos desde otros sistemas.',q:['sonda','modul']},
xeno:{e:6,n:'Xenología',c:340,d:'Entender a otras civilizaciones y pactar con ellas.',q:['sonda']},
plieg:{e:6,n:'Pliegue del espacio',c:400,d:'Anillo de pliegue, que se encarga en el cosmódromo: doble de alcance y naves tres veces más rápidas.',q:['sonda','modul']},
arca:{e:6,n:'Naves arca',c:440,d:'Desde el cosmódromo, colonias en planetas de otras estrellas.',q:['plieg','colon']},
vacio:{e:6,n:'Cartografía del vacío',c:560,d:'Toda la galaxia queda al alcance de vuestras naves.',q:['plieg','xeno']}
};
const ERA=[,{n:'Campamento'},{n:'Aldea',t:3,p:16},{n:'Villa',t:7,p:38},{n:'Ciudad',t:11,p:75},{n:'Metrópoli',t:20,p:110},{n:'Civilización estelar',t:34,p:140}];
const CIV={
2:{q:'¿Cómo se decide aquí?',x:'Ya no sois una tripulación. Alguien propone votar cómo tomar las decisiones.',o:[['asam','Asamblea','Todos hablan. Ánimo +10.'],['sabi','Consejo de sabios','Deciden quienes más estudian. Saber +25 %.'],['grem','Gremios','Decide cada oficio. Producción +12 %.']]},
3:{q:'¿Qué le debemos al planeta?',x:'La villa se nota desde el aire: humo, caminos, claros en el coral.',o:[['cust','Custodios','Contaminación −40 %.'],['inge','Constructores','Construir cuesta un 25 % menos.'],['viaj','Caminantes','La población crece un 50 % más rápido y las expediciones son gratis.']]},
4:{q:'¿Para qué estamos aquí?',x:'Hay niños que nunca han visto otro cielo. Preguntan para qué se hizo todo esto.',o:[['memo','Para recordar','Saber +30 %.'],['abun','Para vivir bien','Se consume un 20 % menos.'],['llam','Para llamar a otros','La Gran Espira pide un 25 % menos.']]},
5:{q:'¿Qué hacemos con las máquinas que piensan?',x:'Ya resuelven en un segundo lo que a la asamblea le llevaba una semana. Hay quien duerme mejor y quien no duerme.',o:[['acon','Que aconsejen','La última palabra es de la gente. Ánimo +6.'],['deci','Que decidan','Producción +10 %.'],['ciel','Que nos lleven lejos','Las naves piden un 25 % menos.']]},
6:{q:'¿Qué buscáis ahí fuera?',x:'Ya se puede salir. Falta decidir para qué, y en eso la asamblea lleva tres noches sin dormir.',o:[['voces','Otras voces','Las sondas traen el doble de saber.'],['raiz','Otras raíces','Las naves colonia y las naves arca piden un 25 % menos.'],['resp','Respuestas','Las naves viajan un 30 % más rápido entre estrellas.']]}
};
const RUIN=[
['La primera piedra','Una torre hueca, retorcida como una caracola. Dentro hay miles de marcas de manos pequeñas, todas a la misma altura. Alguien contó algo aquí durante mucho tiempo.'],
['El calendario','Un suelo de losas con cuatro colores. La cuarta losa, la de la Penumbra, está desgastada: ahí se reunían. No le tenían miedo al frío. Lo esperaban.'],
['La sala sin puerta','No hay tumbas ni restos. Solo camas de piedra vacías y, sobre cada una, una rama de coral que ha crecido desde dentro hacia el techo.'],
['La última marca','La mano más grande está en el tronco de un coral vivo, y late. Los velha no se fueron. Se quedaron de la única manera que supieron: el bosque son ellos.']
];
const SAB0=2;/* puntos de saber por minuto que da la nave */
const SEA=[{n:'Deshielo',f:1,c:'#7cc6b8'},{n:'Luz',f:1.2,c:'#ffc83a'},{n:'Cosecha',f:1.6,c:'#ee7a3a'},{n:'Penumbra',f:.15,c:'#3b4a8c'}],SL=80;
/* u: solo pasa una vez en cada colonia. si: cuándo puede pasar */
const EV=[
{t:'Un rebaño en los huertos',x:'Animales planos como mantas se han posado sobre los cultivos. No parecen tener miedo.',o:[['Dejarlos comer','−15 comida, equilibrio +8',()=>{give('com',-15);G.eq+=8}],['Espantarlos','Equilibrio −5',()=>{G.eq-=5}]]},
{u:1,t:'La señal',x:'La radio recoge un pulso regular que viene del subsuelo. Dos técnicos quieren dejar su puesto para estudiarlo.',o:[['Que lo estudien','+18 saber, ánimo −4 un tiempo',()=>{G.sab+=18;mood(-4)}],['Primero, el trabajo','+12 fibra, +12 piedra',()=>{give('fib',12);give('pie',12)}]]},
{u:1,si:()=>G.t<SL*8&&popN()>(G.pid?12:8),t:'Primer nacimiento',x:'Ha nacido la primera persona de este planeta. La gente quiere celebrarlo.',o:[['Fiesta para todos','−12 comida, ánimo +12 un tiempo',()=>{give('com',-12);mood(12)}],['Un brindis breve','Ánimo +4 un tiempo',()=>mood(4)]]},
{t:'Discusión por el agua',x:'Dos familias se acusan de coger más agua de la que les toca.',o:[['Medir y publicar el reparto','−6 saber, ánimo +6 un tiempo',()=>{G.sab=Math.max(0,G.sab-6);mood(6)}],['Dar agua extra','−15 agua, ánimo +5 un tiempo',()=>{give('agu',-15);mood(5)}]]},
{t:'Una cápsula a la deriva',x:'Los restos de una cápsula de carga caen cerca. Uno de los módulos está sellado con aviso biológico.',o:[['Abrirlo todo','+20 metal, equilibrio −8',()=>{give('met',20);G.eq-=8}],['Solo lo seguro','+8 metal',()=>give('met',8)]]},
{t:'El coral canta',x:'Al anochecer el bosque emite una nota grave. Algunos no duermen; otros dicen que nunca han dormido mejor.',o:[['Escuchar juntos','+10 saber, equilibrio +4',()=>{G.sab+=10;G.eq+=4}],['Podar cerca de las casas','+20 fibra, equilibrio −7',()=>{give('fib',20);G.eq-=7}]]},
{t:'Quieren un día libre',x:'Las cuadrillas llevan semanas sin parar.',o:[['Un día de descanso','−10 comida, ánimo +10 un tiempo',()=>{give('com',-10);mood(10)}],['Ahora no','Ánimo −8 un tiempo, +10 piedra',()=>{mood(-8);give('pie',10)}]]},
{t:'Semillas en el hielo',x:'Un deshielo descubre semillas enormes, aún vivas.',o:[['Plantarlas','Equilibrio +10',()=>{G.eq+=10}],['Comerlas','+30 comida',()=>give('com',30)]]}
];
const has=t=>G.bs.filter(b=>b.t===t&&!b.bt).length;
const GOALS=[
['Planta un huerto','Construir > Básico. Busca el suelo verde: es fértil.',()=>has('huerto')>0,{fib:10}],
['Consigue agua','Pon un captador que toque el mar o el hielo.',()=>has('pozo')>0,{pie:10}],
['Asegura fibra y piedra','Podadora junto al coral y cantera sobre roca. Únelas a la nave con caminos.',()=>has('tala')>0&&has('cantera')>0,{fib:15,pie:15}],
['Levanta dos hogares','Cerca de la nave: así tendrán calor en la Penumbra.',()=>has('hogar')>1,{com:20}],
['Abre una escuela','Da puntos de saber, con los que se pagan las tecnologías.',()=>has('escuela')>0,{fib:15}],
['Aprende algo','Junta 20 puntos de saber y gástalos en la pestaña Saber.',()=>G.tech.length>0,{pie:15}],
['Mira más allá de la niebla','Toca la niebla y envía una expedición.',()=>G.exp>0,{agu:15}],
['Sobrevive a la primera Penumbra','Los huertos paran. Guarda comida y mantén los hogares calientes.',()=>G.t>=SL*4,{com:30,fib:20}],
['Conviértete en Aldea','3 tecnologías y 16 habitantes.',()=>G.era>1,{pie:30}],
['Funde 10 de metal','Mina en veta oscura, fundición y fibra.',()=>(G.made.met||0)>=10,{met:10}],
['Encuentra una ruina','Alguien vivió aquí antes. Explora la niebla.',()=>G.ruins.length>0,{tel:8}],
['Conviértete en Villa','7 tecnologías y 38 habitantes.',()=>G.era>2,{met:15,her:4}],
['Enciende un observatorio','Vidrio, energía y buenas manos.',()=>has('labo')>0,{vid:10}],
['Conviértete en Ciudad','11 tecnologías y 75 habitantes.',()=>G.era>3,{vid:20}],
['Cruza el mar','Con Navegación, un puerto aquí y otro en la costa de enfrente.',()=>lands().length>1,{fib:30,pie:30}],
['Extrae ámbar','Una resinera sobre una veta dorada, en otro continente.',()=>(G.made.amb||0)>=5,{vid:10}],
['Resiste un ataque','Vigías y murallas en la costa por donde llegan.',()=>G.wok>0,{met:15,amb:4}],
['Completa la Gran Espira','Lleva cada pieza por carretera hasta la obra.',()=>G.won,{}],
['Cura la Costra','Lleva torres de canto junto a los tres nidos de la tierra gris.',()=>G.ne.every(n=>n<=0),{}],
['Enciende un reactor','Aprende Fisión. Llévale mena, y agua sin falta para refrigerarlo.',()=>G.bs.some(b=>b.t==='reactor'&&b.pw>0),{met:20,vid:10}],
['Vence a una Madrépora','Llega cada siete ataques. Mójala con agua y descarga bobinas.',()=>G.mad>0,{vid:20,her:10}],
['Cuida de los enfermos','Aprende Higiene y pon una clínica entre los hogares.',()=>has('clinica')+has('hospital')>0,{tel:10,agu:20}],
['Dales algo que hacer','Tres lugares de ocio distintos. Cuanta más variedad cerca de casa, mejor ánimo.',()=>FUN.filter(t=>has(t)).length>2,{com:30,tel:10}],
['Enciende una mente','Circuitos, y después un núcleo de IA.',()=>has('nucleo')>0,{cir:10}],
['Conviértete en Metrópoli','20 tecnologías y 110 habitantes.',()=>G.era>4,{met:20,vid:20}],
['Lanza un satélite','Refinería y cosmódromo. Toca el cosmódromo para encargarlo.',()=>G.sat>0,{cir:10,cbl:10}],
['Que la colonia se baste sola','En Pueblo verás lo que falta para que sea autónoma.',()=>G.auto>0,{mod:4}],
['Funda en otro mundo','Aleja el mapa del todo para ver el sistema y elige un planeta.',()=>Object.keys(SY).length>0,{}],
['Escucha el cielo','Aprende Radioastronomía y levanta un radiotelescopio.',()=>has('radio')>0,{cir:10,vid:10}],
['Manda una sonda','Encárgala en el cosmódromo. Desde la vista del sistema, aleja otra vez para ver la galaxia.',()=>Object.values(GA.st).some(v=>v>1),{cbl:20}],
['Sed una civilización estelar','34 tecnologías y 140 habitantes.',()=>G.era>5,{met:30,cir:10}],
['Doblad el espacio','Aprende Pliegue del espacio y lanza el anillo.',()=>GA.an>0,{cbl:30}],
['Una luz en otra estrella','Una plataforma minera o una colonia fuera de vuestro sistema.',()=>ownS().length>1,{mod:6}],
['Seguid los ecos','Cinco estrellas guardan un eco de los velha.',()=>ecoN()>=ECO,{cbl:40}],
['Llegad al Corazón','Los ecos señalan el centro de la galaxia. Mandad una sonda.',()=>GA.ch[SCO]!==undefined,{}],
['Armad una flota','Aprende Astillero de guerra y encarga una nave de combate en el cosmódromo.',()=>GA.fl.length>0||!!GA.tr||GA.vi>0,{cbl:20}],
['Cazad a la Cosechadora','Sal de travesía con la flota y derrota a la nave madre del Enjambre.',()=>GA.vi>0,{mod:6}]
];
/* en los demás planetas la guía es más corta: ya se sabe jugar */
const GOALS2=[
['Echad raíces','Tres hogares cerca de la nave.',()=>has('hogar')>2,{com:30,agu:20}],
['Aprovecha este mundo','Toca el planeta en la vista del sistema para ver qué se da bien aquí.',()=>G.bs.length>11,{met:15,vid:8}],
['Llegad a cuarenta','Hogares, comida y agua para 40 personas.',()=>popN()>=40,{cir:8,her:8}],
['Enciende el núcleo','Sin un núcleo de IA esta colonia nunca podrá quedarse sola.',()=>has('nucleo')>0,{cir:8,tel:10}],
['Que se baste sola','En Pueblo verás lo que falta para que sea autónoma.',()=>G.auto>0,{mod:4,cbl:20}]
];
const FUN=['plaza','teatro','banos','hipico','noria','estadio','museo','suenos'],goals=()=>G.pid?GOALS2:RZ?RZ.goals_:GOALS;
/* ---------- Planetas del sistema ----------
   Los de otras estrellas se generan más abajo y llevan número sistema*10+k.
   mul: rendimiento de cada edificio frente a Velhara. cold: estaciones de frío. dark: penumbra permanente (0 a 1). st: cada cuánto hay tormentas.
   g: cómo se genera el mapa. e más o menos tierra, r roca, f bosque, fe suelo fértil, iy/im hielo, k tipo de cada continente (x: con Costra).
   col: colores del suelo que cambian. at: atmósfera. fl: dibujos que sustituyen a los corales. ex: lo que exporta con Comercio */
const PLN=[
{n:'Velhara',d:'Coral, niebla y mares tranquilos. Aquí empezó todo.',tr:['Equilibrado: se da de todo un poco'],mul:{},cold:[3],g:{},col:{},at:[.66,.93,.92],ex:{fib:20,amb:3},bn:'coral',sea:.47,ball:['#1c7f8f','#0d4a5c','#dcb35e','#9cba4c','#b98a68','#8c85a8'],cap:.80},
{n:'Ocre',d:'Un desierto de mesetas rojas con lagos pequeños. El sol no perdona ni descansa.',tr:['Placas solares +60 %','Minas y canteras +25 %','Huertos −45 %: conviene cultivar en invernaderos'],mul:{solar:1.6,mina:1.25,cantera:1.25,huerto:.55},cold:[3],g:{e:.035,r:-.012,f:.012,fe:-.03,iy:-9,k:'rcslrrxa'},at:[.98,.82,.60],ex:{vid:10,men:10},bn:'cactus',fl:'cact',sea:.37,ball:['#3f9c98','#1f5f68','#e2a35c','#c97f48','#a85c40','#7a4038'],cap:1.2,
 col:{sand:[250,226,168],lic:[234,176,102],lic2:[216,146,78],gr:[196,184,92],gr2:[166,158,72],gr3:[210,196,110],gr4:[226,206,124],fo:[208,138,78],fo2:[186,112,62],hi:[200,130,92],hi2:[168,100,74],mt:[156,98,86],cl:[180,102,64],cl2:[128,64,46],s0:[126,204,180],s1:[56,146,148],s2:[30,100,112],s3:[20,72,86],fs1:[236,176,110],fs2:[150,86,52]},ti:[1.02,1,.95]},
{n:'Nívea',d:'Un mundo de hielo azul con metal a flor de tierra. Hace frío media vida.',tr:['Minas +50 % y fundiciones +20 %','Agua +40 %','Frío en Deshielo y en Penumbra: hacen falta estufas','Huertos −50 %','Sin Costra: nadie ataca'],mul:{mina:1.5,fundicion:1.2,pozo:1.4,huerto:.5},cold:[0,3],g:{e:.01,r:-.012,fe:-.02,iy:.05,im:.45,k:'hcsmhrha'},at:[.78,.90,1],ex:{met:12,agu:20},bn:'cristal',fl:'cris',sea:.42,ball:['#4f97b8','#1f5478','#eef5fa','#cfe2ee','#a9bfd4','#8596b4'],cap:.42,
 col:{sand:[228,234,240],lic:[234,241,247],lic2:[210,225,238],gr:[184,212,206],gr2:[154,192,192],gr3:[202,224,220],gr4:[216,234,226],fo:[196,218,236],fo2:[170,198,222],hi:[172,184,200],hi2:[142,156,176],mt:[152,166,194],cl:[132,150,178],cl2:[92,110,142],s0:[176,222,232],s1:[92,164,194],s2:[46,106,146],s3:[26,66,102],fs1:[236,248,255],fs2:[140,176,206]},ti:[.98,1,1.03]},
{n:'Talasa',d:'Casi todo es mar. Islas verdes, viento constante y tormentas que no avisan mucho.',tr:['Huertos +40 % y turbinas +50 %','Sin Penumbra fría: aquí no hacen falta estufas','Tormentas el doble de frecuentes','Minas −30 %','Sin Costra: nadie ataca'],mul:{huerto:1.4,turbina:1.5,mina:.7},cold:[],st:.5,g:{e:-.035,f:-.012,fe:.02,iy:-9,k:'mcsmmrma'},at:[.62,.96,.98],ex:{com:30,tel:4},bn:'alga',fl:'alga',sea:.575,ball:['#2aa8b4','#0f6a86','#f2dc9c','#6fb858','#4f9a5c','#9a9484'],cap:.9,
 col:{sand:[252,238,190],lic:[186,210,118],lic2:[156,194,100],gr:[116,188,96],gr2:[88,164,80],gr3:[142,202,112],gr4:[176,220,128],fo:[112,168,98],fo2:[82,140,82],hi:[176,172,156],hi2:[146,146,134],mt:[148,152,150],cl:[146,124,88],cl2:[104,86,64],s0:[132,232,208],s1:[44,184,186],s2:[18,126,156],s3:[10,82,124],fs1:[176,214,120],fs2:[62,112,70]},ti:[1,1.01,1.01]},
{n:'Ígnea',d:'Basalto, ceniza y brasas bajo los pies. El calor sobra y la comida falta.',tr:['Centrales geotérmicas +80 %','Fundiciones +40 % y minas +30 %','Nunca hace frío','Huertos −60 %: conviene cultivar en invernaderos'],mul:{geo:1.8,fundicion:1.4,mina:1.3,huerto:.4},cold:[],g:{e:.02,r:-.016,f:.006,fe:-.02,iy:-9,k:'rccmlrxa'},at:[1,.62,.42],ex:{met:14,her:4},bn:'basalto',fl:'basa',sea:.43,ball:['#40465c','#23253a','#6a5a5e','#57494f','#8a4a34','#3c343c'],lava:1,cap:1.2,
 col:{sand:[136,118,114],lic:[122,106,104],lic2:[102,88,92],gr:[150,138,88],gr2:[126,116,74],gr3:[168,152,98],gr4:[184,166,108],fo:[104,82,82],fo2:[82,64,70],hi:[96,85,95],hi2:[74,65,77],mt:[84,73,87],fu:[176,72,40],me:[74,50,66],cl:[74,52,54],cl2:[48,33,39],s0:[150,150,150],s1:[84,98,124],s2:[50,58,86],s3:[33,37,62],fs1:[214,104,52],fs2:[52,40,46]},ti:[1.05,.99,.95]},
{n:'Umbra',d:'El último mundo, donde siempre anochece. El bosque pone la luz.',tr:['Escuelas y observatorios +60 %','Podadoras +25 %','Sin sol: las placas solares no funcionan','Huertos −35 %'],mul:{escuela:1.6,labo:1.6,tala:1.25,solar:0,huerto:.65},cold:[3],dark:.62,g:{f:-.018,iy:-9,k:'scsmlrxa'},at:[.52,.50,.98],ex:{sab:25,fib:14},bn:'seta',fl:'seta',sea:.45,ball:['#3c4a96','#1c2050','#6e669e','#3f8a90','#7a4f9c','#5a5488'],cap:.95,
 col:{sand:[150,140,178],lic:[116,110,162],lic2:[98,92,148],gr:[84,142,146],gr2:[66,120,130],gr3:[106,164,158],gr4:[130,186,170],fo:[104,80,148],fo2:[84,64,126],hi:[126,120,160],hi2:[104,98,138],mt:[114,110,162],fu:[104,72,120],me:[84,62,104],ru:[140,152,170],cl:[80,72,116],cl2:[54,48,86],s0:[104,150,200],s1:[60,82,164],s2:[36,46,116],s3:[22,26,76],fs1:[176,120,214],fs2:[58,42,96]},ti:[.98,.99,1.05]}
];
const PLL=[null,
['Vuestra meseta','Mesa Alta','Cañón Rojo','Oasis Largo','Los Dados','Mar de Dunas','Dientes de Cobre','La Costra','Costa Ámbar','Las Sueltas'],
['Vuestro glaciar','Corona Azul','Fuegos Fríos','Bosque de Vidrio','Témpanos','Llano Blanco','Sierra Helada','Pico Mudo','Bahía Dorada','Las Sueltas'],
['Vuestra isla','Isla Larga','Las Calderas','Atolón Verde','Las Semillas','Bajos de Arena','El Peñón','Isla Callada','Cala Ámbar','Las Sueltas'],
['Vuestra llanura','Corona Negra','Las Fraguas','Valle de Ceniza','Las Pavesas','Llano Tibio','Sierra Quemada','La Costra','Bahía de Brasa','Las Sueltas'],
['Vuestro claro','Alto Violeta','Los Respiraderos','Selva de Luz','Las Chispas','Prado Azul','Sierra Muda','La Costra','Bahía Ámbar','Las Sueltas']];
let SY={},GP={};/* SY: las demás colonias, por planeta. GP: ajustes del mapa que se está generando */
const PL=()=>PLN[G&&G.pid||0],pm=t=>rz_==='t'&&t==='huerto'?1:PL().mul[t]??1;/* la sal no depende del clima de cada planeta */
const TNP=[null,['Lago',,'Cactus','Roca roja','Meseta'],[,'Nieve','Bosque de cristal'],[,,'Bosque de algas'],['Mar mineral','Ceniza','Columnas de basalto','Basalto','Volcán apagado'],[,'Llano','Bosque de setas']],TNF={coral:'Bosque de coral',cactus:'Cactus',cristal:'Bosque de cristal',alga:'Bosque de algas',basalto:'Columnas de basalto',seta:'Bosque de setas'},tn=t=>t===2?TNF[PL().bn]:TNP[bOf(G.pid||0)]?.[t]||TN[t];
/* ---------- Estado y mapa ---------- */
let G,H=[],NB=[],ver=0,seed=1,cnt=[],cntT=[],run=false;
const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
/* mundo: paisaje en casillas de 20 px */
/* old: medidas exactas del mapa anterior, para que las partidas guardadas conserven su terreno */
const mkGEN=(N,old)=>{const TS=20,k=old?1:1.22,H=[],B={nave:{s:[4,4]}};let NB=[],PROPS=[],SDF;
for(let y=0;y<N;y++)for(let x=0;x<N;x++)H.push({i:y*N+x,gx:x,gy:y,x:(x+.5-N/2)*TS,y:(y+.5-N/2)*TS});
const T_=(x,y)=>x<0||y<0||x>=N||y>=N?null:H[y*N+x];
NB=H.map(h=>[[1,0],[0,1],[-1,0],[0,-1]].map(d=>T_(h.gx+d[0],h.gy+d[1])).filter(Boolean).map(o=>o.i));
const dist=(a,b)=>Math.hypot(a.gx-b.gx,a.gy-b.gy);
const near=(h,d)=>{const o=[];for(let y=Math.max(0,Math.ceil(h.gy-d));y<=Math.min(N-1,h.gy+d);y++)for(let x=Math.max(0,Math.ceil(h.gx-d));x<=Math.min(N-1,h.gx+d);x++){const t=H[y*N+x];if(dist(t,h)<=d)o.push(t)}return o};
/* huella de un edificio con esquina superior izquierda en i */
const foot=(t,i)=>{const[w,h]=B[t].s,a=H[i],o=[];if(a.gx+w>N||a.gy+h>N)return null;for(let y=0;y<h;y++)for(let x=0;x<w;x++)o.push(H[i+y*N+x]);return o};
const mid=(t,i)=>{const[w,h]=B[t].s,a=H[i];return{gx:a.gx+(w-1)/2,gy:a.gy+(h-1)/2,x:a.x+(w-1)*TS/2,y:a.y+(h-1)*TS/2}};
const ctr=b=>mid(b.t,b.i);
const ringOf=(t,i,d)=>{const[w,h]=B[t].s,a=H[i],o=[];for(let y=-d;y<h+d;y++)for(let x=-d;x<w+d;x++){if(x>=0&&y>=0&&x<w&&y<h)continue;const q=T_(a.gx+x,a.gy+y);if(q)o.push(q)}return o};
const mkN=()=>{const g=Array.from({length:400},rnd);return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,k=y-Y,s=v=>v*v*(3-2*v),a=(i,j)=>g[((i%20+20)%20)*20+((j%20+20)%20)];const u=s(f),v=s(k);return(a(X,Y)*(1-u)+a(X+1,Y)*u)*(1-v)+(a(X,Y+1)*(1-u)+a(X+1,Y+1)*u)*v}};
function genTry(sd){
  seed=sd;const e1=mkN(),e2=mkN(),m1=mkN(),m2=mkN(),c=(N-1)/2;
  for(const h of H){
    const x=h.gx-c,y=h.gy-c,d=Math.hypot(x,y)/(N/2);
    const e=e1(x/(13*k)+9,y/(13*k)+9)*.66+e2(x/(5*k)+5,y/(5*k)+5)*.34-Math.max(0,d-.52)*1.050+(old?.02:.045+(GP.e||0)),m=m1(x/(9*k)+3,y/(9*k)+3)*.75+m2(x/(3.5*k)+7,y/(3.5*k)+7)*.25;
    h.v=rnd();h.fert=h.mena=h.ruin=h.fc=h.rc=0;h.fog=1;h.road=0;h.b=0;
    h.t=e<.335?0:e>(old?.665:.70)?4:e>(old?.59:.628+(GP.r||0))?3:(y/(N/2)<(old?-.6:GP.iy??-.6)&&m>(old?.36:GP.im??.36))?(m>.575+(GP.f||0)&&!old&&GP.im?2:5):m>(old?.56:.575+(GP.f||0))?2:1;if(h.t===1&&m<.44+(old?0:GP.fe||0))h.fert=1;
  }
  /* nave: claro de 4x4 con todo cerca */
  let best=null,bs=-1;const C=mid('nave',0);
  for(let gy=12;gy<N-16;gy+=2)for(let gx=12;gx<N-16;gx+=2){const i=gy*N+gx;if(foot('nave',i).some(o=>o.t!==1)||ringOf('nave',i,1).some(o=>o.t!==1&&o.t!==2))continue;
    const n=near(mid('nave',i),old?10:12),k=f=>n.filter(f).length,a=[k(o=>o.t===2)/26,k(o=>o.t===3)/26,k(o=>o.t===0)/14,k(o=>o.fert)/34,k(o=>o.t===1&&!o.fert)/30].map(v=>Math.min(1,v)),s=Math.min(...a)*2+a.reduce((x,y)=>x+y)/5-Math.hypot(gx-c,gy-c)/N*.6;if(s>bs){bs=s;best={i,ok:Math.min(...a)>.6}}}
  return best;
}
function genMap(sd){
  let b=null;for(let k=0;k<40;k++){const o=genTry(sd+k*7919);if(o&&(o.ok||k===39)){b=o;break}if(o&&k>30){b=o;break}}
  if(!b){genTry(sd);b={i:((N>>1)-2)*N+(N>>1)-2}}
  const hm=mid('nave',b.i);for(const o of near(hm,old?3.6:5.6))if(o.t===2||o.t===0||o.t===4)o.t=1;
  const sh=a=>a.map(o=>[rnd(),o]).sort((x,y)=>x[0]-y[0]).map(o=>o[1]);
  let n=0;const vet=[];for(const o of sh(H.filter(o=>o.t===3&&dist(o,hm)>5)).sort((a,b)=>(dist(a,hm)>16)-(dist(b,hm)>16))){if(n>(old?10:14))break;if(near(o,1.5).filter(q=>q.t===3).length<7||vet.some(q=>dist(q,o)<8))continue;vet.push(o);n++;for(const q of near(o,1.9))if(q.t===3)q.mena=1}
  n=0;const sq=o=>near(o,1.5),fu=[];for(const o of sh(H.filter(o=>(o.t===1||o.t===3)&&dist(o,hm)>10))){if(n>(old?4:6))break;if(sq(o).length<9||sq(o).some(q=>q.t!==1&&q.t!==3||q.mena)||fu.some(q=>dist(q,o)<12))continue;fu.push(o);n++;o.fc=1;for(const q of sq(o)){q.t=6;q.fert=0}}
  n=0;const ru=[];for(const D of[16,9,5])for(const o of sh(H.filter(o=>o.t&&o.t!==4&&o.t!==6&&dist(o,hm)>(old?14:16)&&dist(o,hm)<(old?34:42)))){if(n>3)break;if(sq(o).length<9||sq(o).some(q=>!q.t||q.t===4||q.t===6||q.ruin)||ru.some(q=>dist(q,o)<D))continue;n++;ru.push(o);o.rc=1;for(const q of sq(o)){q.ruin=n;q.t=1;q.fert=q.mena=0}}
  /* distancia a la costa */
  SDF=new Float32Array(N*N).fill(99);const q=[];for(const h of H)if(NB[h.i].some(i=>(H[i].t===0)!==(h.t===0))){SDF[h.i]=.5;q.push(h.i)}for(let k=0;k<q.length;k++)for(const j of NB[q[k]])if(SDF[j]===99){SDF[j]=SDF[q[k]]+1;q.push(j)}for(const h of H)if(h.t===0)SDF[h.i]*=-1;
  decor();return b.i;
}
/* naturaleza: qué dibujo lleva cada casilla */
function decor(){
  PROPS=H.map(()=>null);const tk=new Uint8Array(N*N);
  for(const[z,a]of[[3,['pico3a','pico3b']],[2,['pico2a','pico2b']]])for(const h of H.filter(h=>h.t===4).sort((a,b)=>a.v-b.v)){const f=[];for(let y=0;y<z;y++)for(let x=0;x<z;x++)f.push(T_(h.gx+x,h.gy+y));if(f.some(o=>!o||o.t!==4||tk[o.i]))continue;f.forEach(o=>tk[o.i]=1);const l=f[f.length-1];PROPS[l.i]={n:a[h.v*50&1],x:h.x+(z-1)*TS/2,y:h.y+(z-1)*TS/2,s:1.120,k:1}}
  for(const h of H){if(PROPS[h.i]||tk[h.i])continue;const v=(h.v*977)%1,w=(h.v*3571)%1,P=(n,s=1,j=3)=>{PROPS[h.i]={n,x:h.x+(v-.5)*2*j,y:h.y+(w-.5)*2*j,s}};
    if(h.rc)PROPS[H[h.i+N+1].i]={n:'ruina',x:h.x,y:h.y,s:1,k:1};else if(h.fc)PROPS[H[h.i+N+1].i]={n:'fumarola',x:h.x,y:h.y,s:1,k:2};
    else if(h.t===6||h.ruin)continue;
    else if(h.t===4)P(v<.5?'pico1a':'pico1b',1.150);
    else if(h.t===2)P('coral'+Math.floor(w*6),.78+v*.45,4);
    else if(h.mena){if(v<.8)P(v<.4?'veta0':'veta1',.95)}
    else if(h.t===3){if(v<.42)P('roca'+Math.floor(w*3),.8+w*.4)}
    else if(h.t===5){if(v<.22)P(w<.6?'hielo0':'hielo1',1)}
    else if(h.t===1&&v<(h.fert?.16:.09))P(h.fert?'mata0':w<.8?'mata1':'roca2',.9,6)}
}
return{N,TS,H,run:sd=>genMap(sd),get SDF(){return SDF},get PROPS(){return PROPS}}};
/* mundo grande: el continente de partida va en el centro y otros ocho alrededor */
let LANDS=['Vuestro continente','Corona Blanca','Tierra de Ceniza','Selva Honda','Las Migas','Llano Verde','Sierra Rota','La Costra','Bahía Ámbar','Islas del Confín'];PLL[0]=LANDS;
const mkWLD=(N,GEN,old)=>{const TS=20,H=[],Q=(N-GEN.N)/2,Z=N/152,L=[,{x:76,y:18,a:27,b:15,k:'h'},{x:132,y:20,a:18,b:17,k:'c'},{x:133,y:76,a:17,b:29,k:'s'},{x:132,y:132,a:19,b:19,k:'m'},{x:76,y:134,a:28,b:15,k:'l'},{x:20,y:132,a:18,b:18,k:'r'},{x:19,y:76,a:16,b:27,k:'x'},{x:20,y:20,a:18,b:18,k:'a'}].map(l=>({x:l.x*Z,y:l.y*Z,a:l.a*Z,b:l.b*Z,k:l.k}));
  const LK=b=>GP.k?GP.k[b-1]:L[b].k;/* tipo de cada continente en este planeta */
  let PROPS=[],SDF,nests=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)H.push({i:y*N+x,gx:x,gy:y,x:(x+.5-N/2)*TS,y:(y+.5-N/2)*TS});
  const T=(x,y)=>x<0||y<0||x>=N||y>=N?null:H[y*N+x],NB=H.map(h=>[[1,0],[0,1],[-1,0],[0,-1]].map(d=>T(h.gx+d[0],h.gy+d[1])).filter(Boolean).map(o=>o.i));
  const nearC=(o,d)=>{const r=[];for(let y=Math.ceil(o.gy-d);y<=o.gy+d;y++)for(let x=Math.ceil(o.gx-d);x<=o.gx+d;x++){const q=T(x,y);if(q&&Math.hypot(q.gx-o.gx,q.gy-o.gy)<=d)r.push(q)}return r},D=(a,b)=>Math.hypot(a.gx-b.gx,a.gy-b.gy);
  const mkN=()=>{const g=Array.from({length:1600},rnd);return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,k=y-Y,s=v=>v*v*(3-2*v),a=(i,j)=>g[((i%40+40)%40)*40+((j%40+40)%40)],u=s(f),v=s(k);return(a(X,Y)*(1-u)+a(X+1,Y)*u)*(1-v)+(a(X,Y+1)*(1-u)+a(X+1,Y+1)*u)*v}};
  function run(sd){
    const hi=GEN.run(sd),M=GEN.N;seed=(sd*31+977)>>>0;const e1=mkN(),e2=mkN(),m1=mkN(),m2=mkN();
    for(const h of H){h.amb=h.cos=h.fert=h.mena=h.ruin=h.fc=h.rc=h.nc=0;h.v=rnd();const X=h.gx-Q,Y=h.gy-Q;
      if(X>=0&&Y>=0&&X<M&&Y<M){const o=GEN.H[Y*M+X];h.t=o.t;h.fert=o.fert;h.mena=o.mena;h.ruin=o.ruin;h.v=o.v;h.fc=o.fc;h.rc=o.rc;h.co=0;continue}
      let b=0,bd=9;for(let k=1;k<9;k++){const c=L[k],d=Math.hypot((h.gx-c.x)/c.a,(h.gy-c.y)/c.b);if(d<bd){bd=d;b=k}}h.co=b;const k=LK(b),z=k==='m'?1.9:1;
      const out=Math.max(Q-1-h.gx,h.gx-Q-M,Q-1-h.gy,h.gy-Q-M),ed=Math.min(h.gx,h.gy,N-1-h.gx,N-1-h.gy);
      let e=e1(h.gx/(9*Z)*z,h.gy/(9*Z)*z)*.6+e2(h.gx/(3.6*Z)*z+7,h.gy/(3.6*Z)*z+7)*.4+(k==='m'?-.03:.10)-Math.max(0,bd-.5)*.85-Math.max(0,5-out)*.14-Math.max(0,6-ed)*.12;
      const m=m1(h.gx/(8*Z)+3,h.gy/(8*Z)+3)*.7+m2(h.gx/(3.2*Z)+9,h.gy/(3.2*Z)+9)*.3,P={h:[.70,.6,2],c:[.68,.50,.8],s:[.78,.7,.40],m:[.80,.7,.52],l:[.78,.7,.72],r:[.60,.47,.66],x:[.74,.62,.5],a:[.70,.6,.6]}[k];
      h.t=e<.36?0:e>P[0]?4:e>P[1]?3:k==='h'&&m>.28?5:m>P[2]?2:1;if(h.t===1&&k!=='x'&&k!=='c'&&(k==='l'?m<.6:k==='s'?m<.36:m<.40))h.fert=1;if(k==='x'&&h.t)h.cos=1}
    const sh=a=>a.map(o=>[rnd(),o]).sort((x,y)=>x[0]-y[0]).map(o=>o[1]),sq=o=>nearC(o,1.5),all=(o,f)=>{const q=sq(o);return q.length===9&&q.every(f)};
    const spots=(co,n,gap,ok,put)=>{const u=[];for(const o of sh(H.filter(h=>h.co===co&&h.t&&h.t!==4))){if(u.length>=n)break;if(!all(o,ok)||u.some(q=>D(q,o)<gap))continue;u.push(o);put(o,u.length)}return u};
    nests=LK(7)!=='x'?[]:spots(7,3,9,q=>q.t===1||q.t===2||q.t===3,(o,n)=>{for(const q of sq(o)){q.t=1;q.nido=n}o.nc=n});for(const h of H)if(!nests.some(o=>D(o,h)<=1.5))h.nido=0;
    for(let c=1;c<9;c++){const k=LK(c);
      if(k!=='x')spots(c,k==='c'?4:1,8,q=>(q.t===1||q.t===3)&&!q.nido,o=>{o.fc=1;for(const q of sq(o)){q.t=6;q.fert=0}});
      spots(c,k==='r'||k==='c'?5:2,6,q=>q.t===3,o=>{for(const q of nearC(o,1.9))if(q.t===3)q.mena=1});
      spots(c,k==='a'?6:2,6,q=>(q.t===1||q.t===2||q.t===5||q.t===3)&&!q.nido&&!q.mena,o=>{for(const q of nearC(o,1.9))if(q.t===1||q.t===2||q.t===5||q.t===3)if(!q.nido&&!q.mena){q.amb=1;if(q.t===2)q.t=1;q.fert=0}})}
    fin(GEN.PROPS,M,Q);return((hi/M|0)+Q)*N+hi%M+Q}
  /* costa, mar abierto y naturaleza. src: dibujos ya decididos para el cuadro central de M casillas */
  function fin(src,M,Q){
    SDF=new Float32Array(N*N).fill(99);const q=[];for(const h of H)if(NB[h.i].some(i=>(H[i].t===0)!==(h.t===0))){SDF[h.i]=.5;q.push(h.i)}for(let k=0;k<q.length;k++)for(const j of NB[q[k]])if(SDF[j]===99){SDF[j]=SDF[q[k]]+1;q.push(j)}for(const h of H)if(h.t===0)SDF[h.i]*=-1;
    /* mar abierto, para distinguirlo de los lagos */
    for(const h of H)h.oc=0;{const o=[0];H[0].oc=1;for(const i of o)for(const j of NB[i])if(!H[j].t&&!H[j].oc){H[j].oc=1;o.push(j)}}
    /* naturaleza */
    PROPS=new Array(N*N).fill(null);src.forEach((p,i)=>{if(p)PROPS[((i/M|0)+Q)*N+i%M+Q]=p});const tk=new Uint8Array(N*N),OUT=H.filter(h=>h.gx<Q||h.gy<Q||h.gx>=Q+M||h.gy>=Q+M);
    for(const[z,a]of[[3,['pico3a','pico3b']],[2,['pico2a','pico2b']]])for(const h of OUT.filter(h=>h.t===4).sort((a,b)=>a.v-b.v)){const f=[];for(let y=0;y<z;y++)for(let x=0;x<z;x++)f.push(T(h.gx+x,h.gy+y));if(f.some(o=>!o||o.t!==4||tk[o.i]))continue;f.forEach(o=>tk[o.i]=1);PROPS[f[f.length-1].i]={n:a[h.v*50&1],x:h.x+(z-1)*TS/2,y:h.y+(z-1)*TS/2,s:1.12,k:1}}
    for(const h of OUT){if(PROPS[h.i]||tk[h.i])continue;const v=(h.v*977)%1,w=(h.v*3571)%1,P=(n,s=1,j=3)=>{PROPS[h.i]={n,x:h.x+(v-.5)*2*j,y:h.y+(w-.5)*2*j,s}};
      if(h.nc)PROPS[h.i+N+1]={n:'nido',x:h.x,y:h.y,s:1.05,k:3,j:h.nc-1};else if(h.fc)PROPS[h.i+N+1]={n:'fumarola',x:h.x,y:h.y,s:1,k:2};else if(h.t===6||h.nido||!h.t)continue;
      else if(h.amb){if(v<.72)P(v<.36?'ambar0':'ambar1',.95)}else if(h.t===4)P(v<.5?'pico1a':'pico1b',1.15);
      else if(h.cos){if(h.t===2){if(v<.8)P(w<.6?'seco0':'seco1',.8+v*.3,4)}else if(v<.16)P('costra0',.8+w*.4)}
      else if(h.t===2)P('coral'+Math.floor(w*6),.78+v*.45,4);else if(h.mena){if(v<.8)P(v<.4?'veta0':'veta1',.95)}else if(h.t===3){if(v<.42)P('roca'+Math.floor(w*3),.8+w*.4)}else if(h.t===5){if(v<.22)P(w<.6?'hielo0':'hielo1',1)}else if(h.t===1&&v<(h.fert?.16:.09))P(h.fert?'mata0':w<.8?'mata1':'roca2',.9,6)}
  }
  /* partida anterior: su mapa entero va en el centro y alrededor aparece un anillo de mar con islas nuevas */
  function paste(o,sd){
    const hi=o.run(sd),M=o.N,Q=(N-M)/2;seed=(sd*17+4099)>>>0;const e1=mkN(),e2=mkN(),m1=mkN();nests=o.nests;
    for(const h of H){h.amb=h.cos=h.fert=h.mena=h.ruin=h.fc=h.rc=h.nc=h.nido=0;h.v=rnd();const X=h.gx-Q,Y=h.gy-Q;
      if(X>=0&&Y>=0&&X<M&&Y<M){const g=o.H[Y*M+X];for(const k of['t','fert','mena','ruin','v','fc','rc','nc','amb','cos','co'])h[k]=g[k];h.nido=g.nido||0;continue}
      h.co=9;const ed=Math.min(h.gx,h.gy,N-1-h.gx,N-1-h.gy),e=e1(h.gx/7,h.gy/7)*.6+e2(h.gx/3,h.gy/3)*.4-Math.max(0,Math.abs(ed-7.5)-2.5)*.11-Math.max(0,3-Math.min(Math.abs(ed),Q-1-ed))*.12,m=m1(h.gx/6,h.gy/6);
      h.t=e<.47?0:e>.74?3:m>.58?2:1;if(h.t===1&&m<.42)h.fert=1}
    const l=[];for(const h of H.filter(h=>h.co===9&&(h.t===1||h.t===3)&&h.v<.3)){const q=nearC(h,1.5);if(q.length<9||q.some(p=>p.co!==9||!p.t||p.amb||p.mena)||l.some(p=>D(p,h)<11))continue;l.push(h);for(const p of q){p.fert=0;if(l.length%2){p.t=1;p.amb=1}else{p.t=3;p.mena=1}}}
    fin(o.PROPS,M,Q);return((hi/M|0)+Q)*N+hi%M+Q}
  return{N,TS,H,L,run,paste,get SDF(){return SDF},get PROPS(){return PROPS},get nests(){return nests}}};
const WLD=mkWLD(184,mkGEN(92,0),0);let WLDo=null;
/* casilla de construcción. Los caminos y murallas se apuntan en un conjunto para no recorrer el mundo entero */
const RS=new Set(),WS=new Set();
class Tile{constructor(x,y){this.i=y*N+x;this.gx=x;this.gy=y;this.x=(x+.5-N/2)*TS;this.y=(y+.5-N/2)*TS;this._r=0;this._w=0}
  get road(){return this._r}set road(v){this._r=v;v?RS.add(this.i):RS.delete(this.i)}
  get wall(){return this._w}set wall(v){this._w=v;v>0?WS.add(this.i):WS.delete(this.i)}}
for(let y=0;y<N;y++)for(let x=0;x<N;x++)H.push(new Tile(x,y));
const T_=(x,y)=>x<0||y<0||x>=N||y>=N?null:H[y*N+x];
NB=H.map(h=>[[1,0],[0,1],[-1,0],[0,-1]].map(d=>T_(h.gx+d[0],h.gy+d[1])).filter(Boolean).map(o=>o.i));
const dist=(a,b)=>Math.hypot(a.gx-b.gx,a.gy-b.gy);
const near=(h,d)=>{const o=[];for(let y=Math.max(0,Math.ceil(h.gy-d));y<=Math.min(N-1,h.gy+d);y++)for(let x=Math.max(0,Math.ceil(h.gx-d));x<=Math.min(N-1,h.gx+d);x++){const t=H[y*N+x];if(dist(t,h)<=d)o.push(t)}return o};
/* huella de un edificio con esquina superior izquierda en i */
const foot=(t,i)=>{const[w,h]=B[t].s,a=H[i],o=[];if(a.gx+w>N||a.gy+h>N)return null;for(let y=0;y<h;y++)for(let x=0;x<w;x++)o.push(H[i+y*N+x]);return o};
const mid=(t,i)=>{const[w,h]=B[t].s,a=H[i];return{gx:a.gx+(w-1)/2,gy:a.gy+(h-1)/2,x:a.x+(w-1)*TS/2,y:a.y+(h-1)*TS/2}};
const ctr=b=>mid(b.t,b.i);
const ringOf=(t,i,d)=>{const[w,h]=B[t].s,a=H[i],o=[];for(let y=-d;y<h+d;y++)for(let x=-d;x<w+d;x++){if(x>=0&&y>=0&&x<w&&y<h)continue;const q=T_(a.gx+x,a.gy+y);if(q)o.push(q)}return o};
/* copia el paisaje a las casillas de construcción */
let PR=[];
/* pone el planeta: colores, nombres y ajustes del mapa */
/* ---------- Galaxia ----------
   SIS: sistemas, ordenados por distancia a vuestra estrella (el 0) y con el centro al final. Siempre es la misma galaxia.
   st: tipo de estrella. pl: planetas. c: lo que se encuentra al visitarlo:
     mina  yacimiento: con una plataforma envía ex cada minuto
     suc   hallazgo con decisión. o: [título, explicación, {fx: efectos, ex: envíos por minuto, pk: ventajas permanentes, map: estrellas que revela}]
     civ   otra civilización: igual, pero hace falta Xenología para hablar
     eco   uno de los cinco ecos que llevan al centro
   pk.cal: calma a la Costra (ataques 20 % menores por punto). pk.sal: salud. pk.vel: naves un 30 % más rápidas por punto. */
const STR={am:['Estrella amarilla','#ffe29a','255,196,96'],na:['Estrella naranja','#ffc27a','255,150,70'],ro:['Enana roja','#ff9a7a','255,96,70'],az:['Gigante azul','#cfe4ff','110,160,255'],bl:['Enana blanca','#ffffff','200,225,255'],pu:['Púlsar','#e6fbff','90,230,255'],ne:['Nebulosa','#ffc9ec','230,110,210'],an:['Agujero negro','#1a1030','255,170,90']};
const SDAT=[
['Lumbre','am',0],
['Tessel','na',2,{k:'suc',t:'Una baliza que parpadea',x:'Gira sola desde hace siglos y repite una lista de números. La sonda tarda poco en entenderla: son estrellas.',o:[['Copiar la lista','Descubre cinco estrellas en el mapa',{map:5}],['Traer la baliza a casa','+12 circuitos y +20 metal',{fx:{cir:12,met:20}}]]}],
['Orbo','ro',2,{k:'mina',t:'Cinturón de hierro',x:'Millones de rocas con más metal que piedra, girando despacio y sin nadie que las reclame.',ex:{met:14,men:12}}],
['Nuara','az',1,{k:'eco',t:'Primer eco: la espira apagada',x:'En una órbita muerta flota una torre igual que la vuestra, pero apagada. En la base hay marcas de manos pequeñas, todas a la misma altura. Los velha no nacieron en Velhara. Llegaron, como vosotros.'}],
['Vadel','bl',0,{k:'mina',t:'Cometas cautivos',x:'La estrella murió, pero sus cometas siguen dando vueltas alrededor. Son hielo limpio, listo para fundir.',ex:{agu:30,cbl:10}}],
['Kesh','na',4],
['Iru','am',2,{k:'civ',t:'Los oru',x:'Viven en veleros de tela del tamaño de una ciudad y nunca han pisado un planeta. Os rodean, curiosos, y encienden faroles de colores.',o:[['Cambiar telas','8 de tela y 3 de ámbar por minuto',{ex:{tel:8,amb:3}}],['Pedirles sus cartas de viaje','Descubre seis estrellas y vuestras naves irán un 30 % más rápido',{map:6,pk:{vel:1}}],['Invitarlos a casa','Ánimo +12 y 10 de saber por minuto',{fx:{mood:12},ex:{sab:10}}]]}],
['Dal','an',0,{k:'suc',t:'Tiempo lento',x:'Cerca del agujero negro los relojes se frenan. Una nave vacía da vueltas en el borde: para ella, acaban de abandonarla.',o:[['Escuchar lo que dice','+180 saber',{fx:{sab:180}}],['Dejar allí un observatorio','14 de saber por minuto',{ex:{sab:14}}]]}],
['Marn','ro',3,{k:'mina',t:'Lluvia de vidrio',x:'En este planeta el viento funde la arena y llueve cristal de lado. Bastante peligroso y muy útil.',ex:{vid:16,pie:10}}],
['Quell','na',2,{k:'eco',t:'Segundo eco: el bosque sin suelo',x:'Un bosque de coral crece en el vacío, sin planeta debajo. Todas las ramas apuntan al mismo sitio: el centro de la galaxia.'}],
['Asta','pu',0,{k:'suc',t:'El faro',x:'El púlsar gira treinta veces por segundo. Su latido llega con pequeños retrasos, y los retrasos forman palabras.',o:[['Usarlo como reloj','Vuestras naves irán un 30 % más rápido',{pk:{vel:1}}],['Traducir las palabras','+220 saber',{fx:{sab:220}}]]}],
['Bruma','ne',0,{k:'mina',t:'Mar de gas',x:'Una nube donde todavía nacen estrellas. Se puede navegar y llenar los depósitos sin bajarse.',ex:{cbl:22}}],
['Lorn','am',5],
['Tesa','az',1,{k:'suc',t:'La flota dormida',x:'Cuarenta naves en formación perfecta, con las luces apagadas. No hay nadie dentro ni señales de pelea. Solo mesas puestas para cenar.',o:[['Llevarse lo que sirva','+30 metal, +12 módulos y +15 circuitos',{fx:{met:30,mod:12,cir:15}}],['Dejarla como está','Ánimo +10. Aquí alguien pensaba volver',{fx:{mood:10}}]]}],
['Onfal','bl',2,{k:'eco',t:'Tercer eco: el calendario',x:'Una luna entera tallada en losas de cuatro colores. La cuenta no mide años, mide distancias. Los velha contaban cuánto les faltaba para llegar.'}],
['Rasgo','ro',1,{k:'suc',t:'Donde nació la Costra',x:'El planeta entero está cubierto y late despacio. No os ataca. Se aparta de la sonda, como quien no está acostumbrado a las visitas.',o:[['Cantarle la nota de la espira','La Costra se calma: ataques un 40 % menores en todas las colonias',{pk:{cal:2}}],['Quemar la raíz','−60 combustible y equilibrio −12, pero los ataques bajan un 40 %',{fx:{cbl:-60,eq:-12},pk:{cal:2}}],['Observarla sin tocar nada','18 de saber por minuto',{ex:{sab:18}}]]}],
['Ilde','am',3,{k:'civ',t:'Los tisk',x:'Son un enjambre de cristales, y todos piensan lo mismo a la vez. Os saludan con una pregunta: por qué hay tantos de vosotros y ninguno está de acuerdo.',o:[['Intercambiar ideas','26 de saber por minuto',{ex:{sab:26}}],['Intercambiar piezas','6 circuitos por minuto',{ex:{cir:6}}],['Pedirles que hablen con la Costra','Ataques un 20 % menores',{pk:{cal:1}}]]}],
['Pardo','na',1,{k:'mina',t:'Resina de estrella',x:'Gotas de ámbar grandes como casas, con burbujas de luz dentro.',ex:{amb:10,tel:6}}],
['Cendra','ro',3],
['Uve','az',0,{k:'suc',t:'Estrella a punto',x:'Le quedan pocos siglos para estallar. Alguien ha dejado instrumentos alrededor para verlo de cerca.',o:[['Aprovechar los instrumentos','16 de saber por minuto',{ex:{sab:16}}],['Desmontarlos','+20 circuitos y +20 vidrio',{fx:{cir:20,vid:20}}]]}],
['Ondina','bl',2,{k:'eco',t:'Cuarto eco: la cuna',x:'Un almacén con miles de semillas de coral. Entre ellas crece la Costra. Son la misma semilla: una brotó acompañada y la otra sola.'}],
['Vela','pu',0,{k:'suc',t:'El correo',x:'Una estación diminuta recoge mensajes que nadie ha venido a buscar. El último es de hace seis mil años y pregunta si hay alguien.',o:[['Contestar','Ánimo +14: hay alguien',{fx:{mood:14}}],['Leerlos todos','+260 saber y seis estrellas en el mapa',{fx:{sab:260},map:6}]]}],
['Cardumen','ne',0,{k:'mina',t:'Praderas flotantes',x:'Algas que viven de la luz y no necesitan ni agua ni suelo. Se cosechan con red.',ex:{com:35,fib:20}}],
['Torda','am',4],
['Hondo','an',0,{k:'suc',t:'El borde',x:'Aquí el espacio está tan doblado que se ve la nuca de la sonda por delante. Es buen sitio para aprender a plegarlo mejor.',o:[['Estudiar el pliegue','Vuestras naves irán un 60 % más rápido',{pk:{vel:2}}],['Sacarle energía','30 de combustible por minuto',{ex:{cbl:30}}]]}],
['Elar','na',3,{k:'civ',t:'Los aen',x:'Gente de agua, sin forma fija. Cada uno recuerda todo lo que recordó quien bebió antes que él.',o:[['Pedirles que curen a los vuestros','Salud +12 en todas las colonias',{pk:{sal:12}}],['Pedirles que recuerden','+400 saber',{fx:{sab:400}}],['Comerciar','25 de comida y 30 de agua por minuto',{ex:{com:25,agu:30}}]]}],
['Miral','ro',2,{k:'eco',t:'Quinto eco: la espira que canta',x:'Esta sigue encendida. Su nota es la de la vuestra, y las dos juntas forman un acorde. Los cinco ecos dibujan un mapa, y el mapa señala el centro.'}],
['Gris','bl',1,{k:'suc',t:'El mundo máquina',x:'Un planeta cubierto de fábricas que siguen trabajando para nadie. Construyen, desmontan y vuelven a empezar.',o:[['Pedirles un encargo','8 circuitos y 3 módulos por minuto',{ex:{cir:8,mod:3}}],['Decirles que ya pueden parar','Ánimo +12 y 12 de saber por minuto. Os dan las gracias',{fx:{mood:12},ex:{sab:12}}]]}],
['Calma','am',5],
['Yunque','az',1,{k:'mina',t:'Forja natural',x:'La marea de la estrella aplasta y calienta este planeta sin descanso. El metal sale ya fundido.',ex:{her:8,met:20}}],
['Último Puerto','ro',2,{k:'suc',t:'El muelle',x:'Miles de naves de miles de pueblos, amarradas y vacías. Todas llegaron hasta aquí y siguieron a pie, hacia el centro.',o:[['Dejar la vuestra también','Ánimo +10 y salud +6',{fx:{mood:10},pk:{sal:6}}],['Leer los cuadernos de a bordo','+500 saber',{fx:{sab:500}}]]}],
['El Corazón','an',0,{k:'suc',fin:1,t:'El Corazón',x:'En el centro no hay silencio. Un bosque de coral más grande que mil mundos rodea la oscuridad y canta la nota de la espira. Los velha plantaron una hoja en cada planeta, y lleváis toda la vida viviendo en una. El bosque os pregunta, sin palabras, qué queréis hacer.',o:[['Sumar vuestra voz','La Costra deja de estar sola: ya no habrá más ataques en ninguna colonia',{pk:{cal:9},fx:{mood:20}}],['Aprender la canción entera','60 de saber por minuto y naves el doble de rápidas',{ex:{sab:60},pk:{vel:3}}],['Contarle quiénes sois','Salud +20 y ánimo +20. El bosque os recordará',{fx:{mood:20},pk:{sal:20}}]]}]];
const ECO=5,TWS=2.15,ARM=.6;/* espiral: ángulo = ARM + TWS * ln(r / 0.1) */
const SIS=(()=>{let r=77123;const R=()=>(r=(r*16807)%2147483647)/2147483647,ar=(q,k)=>ARM+k*Math.PI+TWS*Math.log(q/.1),hm=[Math.cos(ar(.57,0))*.57,Math.sin(ar(.57,0))*.57],l=[];
  for(let n=0;l.length<SDAT.length-2&&n<9000;n++){const q=.2+.72*R()**.85,a=ar(q,n%2)+(R()+R()-1)*(n%4<1?1.5:.42),x=Math.cos(a)*q,y=Math.sin(a)*q;if(Math.hypot(x-hm[0],y-hm[1])<.12||l.some(o=>Math.hypot(o[0]-x,o[1]-y)<.125))continue;l.push([x,y])}
  l.sort((a,b)=>Math.hypot(a[0]-hm[0],a[1]-hm[1])-Math.hypot(b[0]-hm[0],b[1]-hm[1]));l.unshift(hm);l.push([0,0]);
  return SDAT.map((d,i)=>({n:d[0],st:d[1],c:d[3]||null,x:l[i][0],y:l[i][1],pl:i?Array.from({length:d[2]},(_,k)=>i*10+k):[4,1,0,3,2,5]}))})();
const SCO=SIS.length-1,sidOf=p=>p>=900?'j'+(p-900):p<10?0:Math.floor(p/10),bOf=p=>PLN[p].b??p,okP=p=>Number.isInteger(p)&&p<900&&!!PLN[p];
/* planetas de las demás estrellas: parten de uno de los seis tipos, con otro color, otra vegetación, otros nombres y una ventaja más */
[25,24,19,22,17,21].forEach((r,i)=>{PLN[i].r=r});PLN[5].rg=1;
function genPL(){let r=4242;const R=()=>(r=(r*16807)%2147483647)/2147483647,pk=l=>l[Math.floor(R()*l.length)],used=new Set(SDAT.map(d=>d[0]));
  const nm=()=>{for(;;){const n=pk(['Or','Bel','Tan','Mir','Sel','Kar','Ud','Nov','Lis','Ter','Gal','Is','Ven','Rak','Ol','Dun','Per','Zar','Hel','Hin','Am','Bre'])+pk(['a','o','i','u','e'])+pk(['na','ra','lis','dor','va','run','sa','gos','la','bar','mir','nde','']);if(n.length>3&&!used.has(n)){used.add(n);return n}}};
  const YQ=(c,a)=>{const[u,v,w]=c,Y=.299*u+.587*v+.114*w,I=.596*u-.274*v-.322*w,Q=.211*u-.523*v+.312*w,s=Math.sin(a),k=Math.cos(a),i=I*k-Q*s,q=I*s+Q*k;return[Y+.956*i+.621*q,Y-.272*i-.647*q,Y-1.106*i+1.703*q].map(z=>Math.round(clamp(z,0,255)))};
  const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),xh=c=>'#'+c.map(z=>z.toString(16).padStart(2,'0')).join(''),wet=c=>{const o=c.slice();if(o[2]<o[0]+26)o[2]=Math.min(255,o[0]+26);return o};
  const MN={solar:'Placas solares',mina:'Minas',cantera:'Canteras',huerto:'Huertos',fundicion:'Fundiciones',pozo:'Captadores de agua',turbina:'Turbinas',geo:'Centrales geotérmicas',escuela:'Escuelas',labo:'Observatorios',tala:'Podadoras'};
  const DS=[['Un mundo templado, con mares y bosques. Casi parece casa.','Lluvia suave, valles largos y nadie que los haya pisado.'],['Un desierto con lagos escondidos entre mesetas.','Arena, piedra y una luz que no perdona. De noche, eso sí, es precioso.'],['Hielo hasta donde alcanza la vista, y metal debajo.','Silencio blanco. El suelo cruje como si avisara.'],['Un océano salpicado de islas, con viento a todas horas.','Más agua que tierra. Las mareas mandan y todo lo demás se adapta.'],['Un planeta joven que todavía echa humo.','El suelo está templado y a veces se mueve. Buen sitio para un horno.'],['Un mundo a oscuras que brilla por su cuenta.','Siempre anochece y nunca termina de hacerse de noche.']],FN={cact:'cactus',cris:'cristal',alga:'alga',basa:'basalto',seta:'seta'};
  const LN={h:'Hielos de',r:'Sierra de',c:'Calderas de',s:'Bosque de',m:'Islas de',l:'Llano de',a:'Bahía de'};
  for(let s=1;s<SIS.length;s++)SIS[s].pl.forEach((p,k)=>{const b=Math.floor(R()*6),P0=PLN[b],n=nm(),ga=(b===2?.25:1)*(R()<.5?-1:1)*(.35+R()*1.1),sa=(R()-.5)*.9,fl=R()<.5?P0.fl:pk([undefined,'cact','cris','alga','basa','seta']),mul={...P0.mul},ex=pk([['huerto',1.35],['mina',1.3],['tala',1.4],['turbina',1.4],['escuela',1.4],['geo',1.5],['pozo',1.4],['cantera',1.4],['labo',1.4],['fundicion',1.3]]);mul[ex[0]]=+((mul[ex[0]]??1)*ex[1]).toFixed(2);
    const col={},src={...COL0,...P0.col};for(const c in src)col[c]=/^s\d$/.test(c)?wet(YQ(src[c],sa)):['fu','me','ru','co','co2','am','ic'].includes(c)?src[c]:YQ(src[c],ga);
    const cos=R()<.4,ks=(P0.g.k||'hcsmlrxa').split('');ks[6]=cos?'x':ks[6]==='x'?'r':ks[6];const st=R()<.2?.5:P0.st,cold=P0.cold,tr=Object.entries(mul).filter(([,m])=>m!==1).sort((a,b)=>b[1]-a[1]).map(([t,m])=>m===0?`${MN[t]}: no llega sol suficiente`:`${MN[t]} ${m>1?'+':'−'}${Math.round(Math.abs(m-1)*100)} %`);
    tr.push(cold.length>1?'Frío la mitad del año':cold.length?'Penumbra fría':'Nunca hace frío');if(st)tr.push('Tormentas frecuentes');tr.push(cos?'Hay Costra':'Sin Costra: nadie ataca');
    PLN[p]={n,b,d:pk(DS[b]),tr,mul,cold,dark:P0.dark,st,g:{...P0.g,k:ks.join('')},col,at:YQ(P0.at.map(z=>z*255),ga*.6).map(z=>Math.max(.3,z/255)),ex:pk([{com:20},{met:10},{agu:20,fib:10},{vid:10},{sab:16},{cbl:12},{tel:6,fib:10},{her:5,met:6}]),bn:fl?FN[fl]:'coral',fl,sea:P0.sea+(R()-.5)*.06,ball:P0.ball.map((c,i)=>xh(YQ(hx(c),i<2?sa:ga))),lava:P0.lava,cap:P0.cap,ti:P0.ti,r:15+Math.floor(R()*13),rg:R()<.22?1:0};
    PLL[p]=[`Vuestro ${n}`,...ks.map((c,i)=>c==='x'?'La Costra':`${LN[c]} ${nm()}`),'Las Sueltas']})}
/* ---------- Exploración ----------
   GA es común a todas las colonias. st: 1 cartografiada, 2 visitada. ch: decisión tomada. mi: plataformas. sh: naves en vuelo. an: anillo de pliegue. ct: segundos de escucha */
const nGA=()=>({st:{},ch:{},mi:[],sh:[],an:0,ct:0,fl:[],tr:null,vi:0,cv:0,fu:0});let GA=nGA();
const gst=s=>s===0||typeof s==='string'?2:GA.st[s]||0,gd=(a,b)=>Math.hypot(SIS[a].x-SIS[b].x,SIS[a].y-SIS[b].y),ownS=()=>[...new Set([0,sidOf(G.pid),...Object.keys(SY).map(p=>sidOf(+p)),...GA.mi])];
const nearO=s=>{let m=9,k=0;for(const o of ownS()){const d=gd(o,s);if(d<m){m=d;k=o}}return[m,k]};
const optG=s=>{const c=SIS[s].c,j=GA.ch[s];return c&&c.o&&j!==undefined?c.o[j][2]:null},perk=k=>{let n=0;for(const s in GA.ch){const o=optG(s);if(o&&o.pk&&o.pk[k])n+=o.pk[k]}return n};
const ecoN=()=>SIS.reduce((n,s,i)=>n+(s.c&&s.c.k==='eco'&&gst(i)>1?1:0),0);
const rngS=()=>tec('vacio')?9:GA.an?.5:.26,rngR=()=>tec('vacio')?9:GA.an?.85:.42;/* alcance de las naves y del radiotelescopio */
const vSh=()=>(1+.3*perk('vel'))*(GA.an?3:1)*(civ('resp')?1.3:1),tSh=s=>Math.max(15,(45+nearO(s)[0]*420)/vSh());
/* lo que llega cada minuto de plataformas y pactos */
function galEx(){const o={},a=e=>{for(const g in e)o[g]=(o[g]||0)+e[g]};for(const s of GA.mi)a(SIS[s].c.ex);for(const s in GA.ch){const q=optG(s);if(q&&q.ex)a(q.ex)}return o}
const galPe=()=>{for(let s=1;s<SIS.length;s++){const c=SIS[s].c;if(GA.st[s]>1&&c&&c.o&&GA.ch[s]===undefined&&(c.k!=='civ'||tec('xeno')))return s}return null};
function chart(n,r=9){let k=0;const l=SIS.map((s,i)=>[nearO(i)[0],i]).filter(q=>q[1]&&!gst(q[1])&&q[0]<=r).sort((a,b)=>a[0]-b[0]).slice(0,n);for(const[,i]of l){GA.st[i]=1;k=i}return k}
function galTick(dt){
  const nr=G.bs.reduce((n,b)=>n+(b.t==='radio'&&b.ef>0?b.ef:0),0);if(nr){GA.ct+=dt*nr;if(GA.ct>=45){GA.ct=0;const i=chart(1,rngR());if(i){G.sab+=12;log(`Estrella cartografiada: ${SIS[i].n}.`);toast(`El radiotelescopio ha encontrado ${SIS[i].n}`)}}}
  for(let i=GA.sh.length-1;i>=0;i--){const f=GA.sh[i];f.t+=dt;if(f.t<f.d)continue;GA.sh.splice(i,1);
    if(f.k==='son'){const S=SIS[f.to];GA.st[f.to]=2;const q=civ('voces')?2:1;G.sab+=40*q;log(`La sonda llega a ${S.n}${S.c?`: ${S.c.t.toLowerCase()}`:''}.`);toast(`La sonda ha llegado a ${S.n}`);snd(640,.6);if(S.c&&S.c.k==='eco'){G.sab+=80*q;const n=ecoN();toast(n>=ECO?'Los cinco ecos señalan el centro de la galaxia':`Eco encontrado: ${n} de ${ECO}`)}}
    else if(f.k==='min'){if(!GA.mi.includes(f.to))GA.mi.push(f.to);log(`Plataforma en ${SIS[f.to].n}.`);toast(`La plataforma de ${SIS[f.to].n} empieza a trabajar`)}
    else if(f.k==='arc'&&!SY[f.to]&&f.to!==G.pid){SY[f.to]={nw:1,sd:newSeed()};log(`La nave arca llega a ${PLN[f.to].n}.`);toast(`La nave arca espera en órbita de ${PLN[f.to].n}`);snd(640,.6)}
    if(SYv)sysUi(1)}}
function choose(s,j){const S=SIS[s],c=S.c;if(!c||!c.o||!c.o[j]||GA.ch[s]!==undefined||gst(s)<2)return;const o=c.o[j],q=o[2];if(q.fx){for(const g in q.fx)if(GD[g]&&q.fx[g]<0&&tot(g)<-q.fx[g]){toast(`Falta ${GD[g][0].toLowerCase()}`,1);return}fxHere(q.fx)}GA.ch[s]=j;if(q.map)chart(q.map);log(`${S.n}: ${o[0].toLowerCase()}.`);snd(700,.7);
  if(c.fin){log(`Habéis llegado al Corazón en el año ${Math.floor(G.t/SL/4)+1}.`);ask('Ya no estáis solos',`${o[0]}. Lo oís todos a la vez, en ${Object.keys(SY).length+1>1?`las ${Object.keys(SY).length+1} colonias`:'toda la colonia'}: la nota de la espira, contestada desde el centro de la galaxia. Ocho personas salieron de una nave que no iba a volver a despegar.`,[['Seguir explorando','La partida continúa sin límite',()=>{}]])}
  save()}
function setPl(p){GP=PLN[p].g;LANDS=PLL[p];COL={...COL0,...PLN[p].col}}
const FLN={cact:3,cris:3,alga:3,basa:3,seta:3};
function genMap(sd,old){setPl(G.pid||0);const fl=PL().fl,pd=bOf(G.pid||0);const hi=old?WLD.paste(WLDo=WLDo||mkWLD(152,mkGEN(76,1),1),sd):WLD.run(sd),M=WLD.N;RS.clear();WS.clear();for(const h of H){const o=WLD.H[(h.gy>>1)*M+(h.gx>>1)];h.t=o.t;h.fert=o.fert;h.mena=o.mena;h.ruin=o.ruin;h.v=o.v;h.amb=o.amb;h.cos=o.cos;h.nido=o.nido||0;h.co=o.co;h.fog=1;h._r=0;h._w=0;h.b=0}
  PIG=[];PIN=[];DMG.clear();dmA=[];PR=new Array(H.length).fill(null);WLD.PROPS.forEach((p,i)=>{if(!p)return;const o=WLD.H[i],big=!!p.k||/^pico[23]/.test(p.n),c=clamp(Math.floor(p.y/TS+N/2),0,N-1)*N+clamp(Math.floor(p.x/TS+N/2),0,N-1);let n=p.n,f=/^coral/.test(n)?1:0,z=p.s;if(f&&fl){n=fl+(+n.slice(5)%3);z*=1.05}else if(pd&&/^mata/.test(n)){if(pd===2)n='hielo1',z*=.5;else if(pd===4)n='roca2',z*=.8;else if(pd===5)n='seta'+(o.i%3),z*=.38,f=2}const k=big?(2*o.gy+1)*N+2*o.gx:c;PR[k]={...p,n,s:z,f,big,c};picoG(i,n,k)});
  return WLD.H[hi].gy*2*N+WLD.H[hi].gx*2}
const NHP=800;/* resistencia de un nido */
const mkB=(t,i)=>({id:G.nid++,t,i,lv:0,bt:0,in:{},out:{},inc:{},pr:0,w:0,ef:0,pop:0,out2:0});
/* lo que se añadió después de la primera versión 5: las partidas que no lo traen empiezan así */
const DF=()=>({pid:0,sal:60,epT:160,auto:0,auT:0,inT:320,sat:0,fiT:0,exT:60,sk:[],hlp:0,rz:'',mon:[],dm:[]});
/* x: colonia en otro planeta. Trae lo aprendido y lo decidido, y una nave mejor cargada */
function newGame(sd,x){
  G={...DF(),v:5,wv:0,wT:-1,wd:null,wok:0,en:[],sq:[],gr:[],sn:[],wk:'',ne:[NHP,NHP,NHP],co:[],peace:0,sd,t:0,nid:1,bs:[],ca:[],tech:[],civ:[],era:1,sab:8,eq:82,mt:0,mv:0,mood:62,clear:0,exp:0,ex:[],ruins:[],made:{},goal:0,log:[],evT:100,evs:[],st:0,stT:260,won:false,ene:[0,0],flow:{},fl0:{},ft:0,snd:true,terr:[]};
  G.rz=rz_;if(x)Object.assign(G,{pid:x.pid,tech:x.tech.slice(),civ:x.civ.slice(),sab:x.sab,era:Math.max(5,x.era||5),snd:x.snd});
  G.home=genMap(sd);if(x&&!WLD.nests.length)G.ne=[0,0,0];/* planetas sin Costra */
  const n=mkB('nave',G.home);n.pop=8;n.out={com:70,agu:60,fib:70,pie:55,met:4};if(x){n.lv=1;n.pop=12;n.out={com:84,agu:67,fib:71,pie:63,met:38,tel:25,her:21,vid:29,cir:21}}G.bs.push(n);for(const o of foot('nave',G.home))o.b=n.id;
  const c=ctr(n);for(let y=8;y<14;y++){const o=H[G.home+y*N+3];if(o.t===1||o.t===3)o.road=1;else break}
  reveal(c,30);relink();log(x?`Una nave de ${PLN[x.fr].n} toca suelo en ${PL().n}. Empieza el año 1.`:'La nave toca suelo. Empieza el año 1.');cam.x=c.x;cam.y=c.y+10;resetG();
}
/* ---------- Montañas que se derriban ----------
   Se quitan por celdas de WLD (2×2 casillas). G.mon: celdas ya allanadas. G.dm: [celda, avance] de lo marcado, en orden.
   PIG: a qué pico pertenece cada celda; un pico grande se rehace con otros menores mientras le quedan celdas. */
let PIG=[],PIN=[],DMG=new Set(),dmA=[],dmMo=0,dmW=0;
const DMK=[0,1,N,N+1],esM=c=>WLD.H[c].t===4,dmT=()=>4.5/((tec('herr')?1.6:1)*(rz_==='t'?1.5:1)),dmN=()=>tec('herr')?3:2,dmC=()=>rz_==='t'?0:1,dmP=()=>rz_==='t'?1:.5;
function picoG(i,n,k){const z=/^pico(\d)/.exec(n);if(!z)return;const g={z:+z[1],i,ks:[k],id:PIN.length};PIN.push(g);for(let y=0;y<g.z;y++)for(let x=0;x<g.z;x++)PIG[i-y*WLD.N-x]=g;PR[k].g=g.id}
function picos(g){for(const k of g.ks)PR[k]=null;g.ks=[];const M=WLD.N,o=g.i-(g.z-1)*(M+1),us=new Set(),ok=c=>esM(c)&&!us.has(c),pon=(c,z)=>{const e=c+(z-1)*(M+1),q=WLD.H[e],h=WLD.H[c],k=(2*q.gy+1)*N+2*q.gx;for(let y=0;y<z;y++)for(let x=0;x<z;x++)us.add(c+y*M+x);PR[k]={n:`pico${z}${h.v*50&1?'b':'a'}`,x:h.x+(z-1)*WLD.TS/2,y:h.y+(z-1)*WLD.TS/2,s:1.13,f:0,big:true,c:fIx(e),g:g.id};g.ks.push(k)};
  for(let z=Math.min(2,g.z-1);z>0;z--)for(let y=0;y+z<=g.z;y++)for(let x=0;x+z<=g.z;x++){const c=o+y*M+x;let e=1;for(let b=0;b<z;b++)for(let a=0;a<z;a++)if(!ok(c+b*M+a))e=0;if(e)pon(c,z)}
  /* cascotes donde había pico */for(let y=0;y<g.z;y++)for(let x=0;x<g.z;x++){const c=o+y*M+x,h=WLD.H[c],v=(h.v*977)%1,w=(h.v*3571)%1;if(esM(c)||v>.4)continue;const k=fIx(c)+N;if(PR[k])continue;PR[k]={n:'roca'+Math.floor(w*3),x:h.x+(v-.2)*12,y:h.y+(w-.5)*8,s:.55+w*.3,f:0,big:false,c:k};g.ks.push(k)}
  PRo=null}
function allana(l,q){const gs=new Set();for(const c of l){if(!esM(c))continue;WLD.H[c].t=3;for(const k of DMK){const h=H[fIx(c)+k];h.t=3;h.fert=h.mena=0}G.mon.push(c);if(PIG[c])gs.add(PIG[c]);if(!q)F.mt[c]=0}
  for(const g of gs)picos(g);rc=null;ver++;if(q)return;if(wk)wk.postMessage({mt:l});
  /* se repintan los trozos de suelo que tocan; mientras, se sigue viendo el anterior */
  const M=WLD.N,s=new Set();for(const c of l)for(const a of[-2,2])for(const b of[-2,2]){const x=clamp(c%M+a,0,M-1)/CT|0,y=clamp((c/M|0)+b,0,M-1)/CT|0;s.add(y*CN+x)}for(const k of s){if(CH[k])CH[k].cp=0;CL[k]=null;if(WQ.has(k))SK_.add(k)}}
/* alguna casilla vecina a la que se llega andando: por ahí se empieza */
const dmLado=c=>{const r=reach();for(const k of DMK)for(const j of NB[fIx(c)+k])if(r[j])return j;return -1};
const dmNo=c=>{const h=H[fIx(c)];return!esM(c)?'Aquí no hay montaña':DMK.every(k=>H[fIx(c)+k].fog)?'Zona sin explorar':!DMK.some(k=>zone()[fIx(c)+k])?'Demasiado lejos de la colonia':''};
const dmHas=c=>G.dm.findIndex(d=>d[0]===c);
/* dmMo: el primer toque decide si el gesto marca o quita marcas */
function dmDedo(i){const c=cIx(i),w=cam.z<.75?1:0,M=WLD.N;if(!dmMo){const e=dmNo(c);if(e){if(mv<=7)toast(e,1);if(!esM(c))return}dmMo=dmHas(c)>=0?-1:1}let n=0;
  for(let b=-w;b<=w;b++)for(let a=-w;a<=w;a++){const q=c+b*M+a;if(!WLD.H[q]||dmNo(q))continue;const j=dmHas(q);if(dmMo>0?j<0&&G.dm.length<3000:j>=0){dmMo>0?G.dm.push([q,0]):G.dm.splice(j,1);n++}}
  if(n){dmW=0;snd(dmMo>0?300:220,.04);uiPlace()}}
function dmPico(i){const g=PIG[cIx(i)],o=[],M=WLD.N;if(g)for(let y=0;y<g.z;y++)for(let x=0;x<g.z;x++){const c=g.i-y*M-x;if(esM(c))o.push(c)}return o}
function dmTick(dt){dmA=[];if(!G.dm||!G.dm.length){if(DMG.size)DMG.clear();return}const n=dmN(),l=[];for(const d of G.dm)if(d[1]>0&&l.length<n)l.push(d);for(const d of G.dm){if(l.length>=n)break;if(d[1]>0||dmLado(d[0])<0)continue;if(dmC()&&!pay({fib:1})){if(!dmW){dmW=1;toast(`Falta ${GD.fib[0].toLowerCase()} para seguir derribando`,1)}break}dmW=0;d[1]=.001;l.push(d)}
  dmA=l;DMG.clear();const fin=[];for(const d of l){if(PIG[d[0]])DMG.add(PIG[d[0]].id);d[1]+=dt/dmT();if(d[1]>=1)fin.push(d[0])}if(!fin.length)return;
  G.dm=G.dm.filter(d=>!fin.includes(d[0]));allana(fin);give('pie',dmP()*fin.length);addFl('pie',dmP()*fin.length);snd(70,.25);
  if(!document.hidden)for(const c of fin){const o=WLD.H[c];if(FX.length<160)FX.push({k:'d',x:o.x,y:o.y,t:0,d:.9,s:2.6});if(!still&&parts.length<260)for(let i=0;i<9;i++)parts.push({x:o.x+(Math.random()-.5)*34,y:o.y+(Math.random()-.5)*26,l:1.4+Math.random(),m:2.4,c:i%3?'#cdbfae':'#a99fb4',r:4})}
  if(!G.dm.length){toast('Terreno despejado: ya se puede construir');dmA=[]}if(pl==='derribo')uiPlace()}
/* marcas sobre el mapa y cuadrilla trabajando */
function dmDraw(t,dt,X0,X1,Y0,Y1){if(!G.dm||!G.dm.length)return;const T2=WLD.TS,z=cam.z;for(const d of G.dm){const h=WLD.H[d[0]],x=h.x-T2/2,y=h.y-T2/2;if(x>X1||x+T2<X0||y>Y1||y+T2<Y0)continue;rect(cx,'rgba(255,200,58,.30)',x+1,y+1,T2-2,T2-2);cx.strokeStyle='rgba(255,214,96,.95)';cx.lineWidth=1.3/Math.max(.6,z);cx.setLineDash([5,4]);cx.strokeRect(x+1.5,y+1.5,T2-3,T2-3);cx.setLineDash([]);
    if(d[1]>0){rect(cx,IN,x+6,y+T2-9,T2-12,4.5);rect(cx,'#ffc83a',x+7,y+T2-8,(T2-14)*clamp(d[1],0,1),2.5)}}
  if(z>.6)for(const d of dmA){const j=dmLado(d[0]);if(j<0)continue;const o=WLD.H[d[0]],q=H[j];if(q.x<X0||q.x>X1||q.y<Y0||q.y>Y1)continue;const dx=o.x-q.x,dy=o.y-q.y,L=Math.hypot(dx,dy)||1;for(const s of[-1,1])person(q.x-dy/L*s*5+dx/L*3,q.y+dx/L*s*5+dy/L*3,d[0]+s+1,t*11+s);
    if(!still&&!cur&&Math.random()<dt*5){const x=q.x+dx/L*13+(Math.random()-.5)*10,y=q.y+dy/L*13;parts.push({x,y,l:1.1,m:1.1,c:'#cdbfae',r:2});if(FX.length<160&&Math.random()<.5)FX.push({k:'h',x,y,t:0,d:.25})}}}
let byId={};
/* unidades de cada recurso que cruzan cada casilla */
const GK=Object.keys(GD),GI=Object.fromEntries(GK.map((g,i)=>[g,i])),NG=GK.length,PSN=new Float32Array(N*N*NG),PSL=new Float32Array(N*N*NG);
function relink(){ver++;rc=null;byId={};for(const b of G.bs)byId[b.id]=b}
let fv=0,fs_=0;/* q: a medio viaje, sin rehacer todavía las rutas por mar */
const reveal=(h,d,q)=>{let c=0,nw=0;const l=[];for(const o of near(h,d))if(o.fog){o.fog=0;c++;l.push(o.i,dist(o,h)/d);if(o.t&&o.co&&!G.co.includes(o.co)){G.co.push(o.co);nw=o.co}}
  if(c){fv++;fogOpen(l,h,d)}if(!q)fs_++;if(nw){G.sab+=20;toast(`Habéis descubierto ${LANDS[nw]}: +20 saber`);log(`Primer avistamiento de ${LANDS[nw]}.`)}return c};
const rle=s=>s.replace(/(\d)\1*/g,m=>m[0]+m.length.toString(36)+'.'),unr=s=>s.replace(/(\d)([0-9a-z]+)\./g,(m,a,n)=>a.repeat(parseInt(n,36)));
const rleOf=k=>{let o='',v=H[0][k],n=0;for(let i=0;i<H.length;i++){const q=H[i][k];if(q===v)n++;else{o+=v+n.toString(36)+'.';v=q;n=1}}return o+v+n.toString(36)+'.'};
let fgS='',fgV=-1,rdS='',rdV=-1;
const saveObj=()=>({...G,...(Object.keys(SY).length?{sy:SY}:{}),ga:GA,wl:[...WS].map(i=>[i,Math.ceil(H[i].wall)]),fog:fgV===fv&&fgS?fgS:(fgV=fv,fgS=rleOf('fog')),road:rdV===ver&&rdS?rdS:(rdV=ver,rdS=rleOf('road')),cam:[cam.x,cam.y,cam.z]});
function loadObj(o){
  const v=o.v;G={...DF(),wv:0,wT:-1,wd:null,wok:0,en:[],ne:[NHP,NHP,NHP],co:[],peace:0,...o};rc=null;fgS=rdS='';fv++;if(v<5)G.viejo=1;const hm=genMap(G.sd,G.viejo);G.home=hm;
  if(v===2)upgrade(o,hm);else{const f=unr(o.fog),d=unr(o.road);
    if(v<5){/* los mapas anteriores eran más pequeños: van centrados en el actual */
      const O=v===3?152:304,k=(N-O)/2,q=i=>((i/O|0)+k)*N+i%O+k;for(let i=0;i<O*O;i++){const h=H[q(i)];h.fog=+f[i];if(d[i]!=='0')h.road=+d[i]}
      G.terr=o.terr.map(q);G.bs=o.bs.map(b=>({...b,i:q(b.i)}));G.ca=o.ca.map(c=>({...c,p:c.p.map(q)}));G.ex=o.ex.map(e=>({...e,i:q(e.i)}));if(o.wl)o={...o,wl:o.wl.map(w=>[q(w[0]),w[1]])};if(v===3&&G.goal>14)G.goal=14}
    else for(let i=0;i<H.length;i++){const h=H[i];h.fog=+f[i];if(d[i]!=='0')h.road=+d[i]}
    for(const i of G.terr)H[i].t=1;for(const b of G.bs)for(const q of foot(b.t,b.i))q.b=b.id;for(const[i,w]of o.wl||[])if(!H[i].b&&!H[i].road)H[i].wall=w}
  {const l=G.mon||[];G.mon=[];allana(l,1);G.dm=(G.dm||[]).filter(d=>esM(d[0]))}
  G.v=5;delete G.fog;delete G.road;delete G.cam;delete G.wl;delete G.sy;delete G.ga;
  if(o.cam)[cam.x,cam.y,cam.z]=o.cam;relink();resetG();
}
/* pasa una partida de casillas grandes a la cuadrícula fina: mismo mapa, calles la mitad de anchas */
function upgrade(o,hm){
  const M=76,f=unr(o.fog),d=unr(o.road),fi=i=>(((i/M)|0)*2+108)*N+(i%M)*2+108,occ={};const S2={nave:4,hogar:2,pozo:2,tala:2,estufa:1,jardin:2,turbina:2,espira:4},W2=t=>S2[t]||3,H2=t=>['telar','taller','vidrieria'].includes(t)?2:S2[t]||3;
  for(const b of o.bs)for(let y=0;y<H2(b.t);y++)for(let x=0;x<W2(b.t);x++)occ[b.i+y*M+x]=1;
  for(let i=0;i<M*M;i++)for(const k of[0,1,N,N+1])H[fi(i)+k].fog=+f[i];G.home=hm;if(G.goal>14)G.goal=14;
  const tr=o.terr;G.terr=[];for(const i of tr)for(const k of[0,1,N,N+1]){H[fi(i)+k].t=1;G.terr.push(fi(i)+k)}
  for(let i=0;i<M*M;i++)if(+d[i]){const q=fi(i),v=+d[i];H[q].road=v;if(i%M<M-1&&(+d[i+1]||occ[i+1]))H[q+1].road=v;if(i<M*(M-1)&&(+d[i+M]||occ[i+M]))H[q+N].road=v}
  G.bs=o.bs.map(b=>({...b,i:fi(b.i),inc:{},out2:0,in:{...b.in},out:{...b.out}}));G.ex=o.ex.map(e=>({...e,i:fi(e.i)}));
  const put=b=>{for(const q of foot(b.t,b.i))q.b=b.id},late=[];byId={};for(const b of G.bs)byId[b.id]=b;
  for(const b of G.bs)if(['telar','taller','vidrieria'].includes(b.t))late.push(b);else put(b);
  let lost=0;for(const b of late){const c=[0,1,-N,1-N].map(k=>b.i+k).find(i=>{const t=foot(b.t,i);return t&&t.every(q=>!q.b&&!q.road&&land(q)&&!q.ruin&&q.t!==6)});if(c===undefined){G.bs=G.bs.filter(x=>x!==b);const k=B[b.t].cost;for(const g in k)give(g,k[g]);lost++}else{b.i=c;put(b)}}
  for(const c of G.ca)give(c.g,c.n);G.ca=[];
  if(lost)setTimeout(()=>toast(`${lost} ${lost>1?'edificios no cabían y han vuelto':'edificio no cabía y ha vuelto'} como material`),900);
}
const KEY='velhara-2';
/* ---------- Archivos de partida ---------- */
const anio=o=>Math.floor(o.t/SL/4)+1,habs=o=>o.bs.reduce((a,b)=>a+Math.floor(b.pop||0),0);
/* Un archivo puede venir de cualquiera: se copia solo lo que el juego conoce, con su tipo y sus límites */
/* una nave del hangar o de una travesía. sv: sus piezas, tal como las manda el otro juego, que es quien las comprueba al usarlas */
const nombreN=v=>String(v??'').replace(/[^\p{L}\d .'-]/gu,'').slice(0,24);
const cleanN=v=>v&&typeof v==='object'&&Object.hasOwn(NVS,v.h)?{h:v.h,f:/^(yo|y_(pir|ohm|enj|cri|cla))$/.test(v.f)?v.f:'yo',n:nombreN(v.n)||NVS[v.h].n,xp:Number.isFinite(v.xp)?clamp(Math.round(v.xp),0,1e6):0,...(typeof v.sv==='string'&&v.sv.length<4000?{sv:v.sv}:{})}:null;
const cleanTR=t=>{if(!t||typeof t!=='object'||typeof t.id!=='string'||!/^[a-z0-9]{4,16}$/.test(t.id))return null;const naves=(Array.isArray(t.naves)?t.naves:[]).slice(0,8).map(cleanN).filter(Boolean);if(!naves.length)return null;const it=(v,d,a,b)=>Number.isFinite(v)?clamp(Math.round(v),a,b):d,len=it(t.len,3,2,8);
  return{id:t.id,conv:t.conv?1:0,len,df:['f','n','d'].includes(t.df)?t.df:'n',en:it(t.en,0,0,20),se:it(t.se,0,0,len),n:it(t.n,naves.length,0,12),naves,...(typeof t.sv==='string'&&t.sv.length<4e5?{sv:t.sv}:{})}};
function cleanGA(q){const o=nGA();if(!q||typeof q!=='object')return o;const nS=v=>Number.isInteger(v)&&v>0&&v<SIS.length,ob=v=>v&&typeof v==='object'?v:{};
  for(let s=1;s<SIS.length;s++){const v=ob(q.st)[s];if(v===1||v===2)o.st[s]=v;const j=ob(q.ch)[s],c=SIS[s].c;if(v===2&&c&&c.o&&Number.isInteger(j)&&c.o[j])o.ch[s]=j}
  o.mi=[...new Set((Array.isArray(q.mi)?q.mi:[]).filter(s=>nS(s)&&o.st[s]===2&&SIS[s].c?.k==='mina'))];o.an=q.an?1:0;o.ct=Number.isFinite(q.ct)?clamp(q.ct,0,45):0;
  for(const f of(Array.isArray(q.sh)?q.sh:[]).slice(0,20)){if(!f||!['son','min','arc'].includes(f.k)||!(f.k==='arc'?okP(f.to):nS(f.to)))continue;const d=Number.isFinite(f.d)?clamp(f.d,5,2000):60;o.sh.push({k:f.k,fr:Number.isInteger(f.fr)&&SIS[f.fr]?f.fr:0,to:f.to,d,t:Number.isFinite(f.t)?clamp(f.t,0,d):0})}
  o.fl=(Array.isArray(q.fl)?q.fl:[]).slice(0,HNG).map(cleanN).filter(Boolean);o.tr=cleanTR(q.tr);o.vi=Number.isInteger(q.vi)?clamp(q.vi,0,999):0;o.cv=Number.isInteger(q.cv)?clamp(q.cv,0,3):0;o.fu=q.fu?1:0;return o}
function clean(q,nst){
  const o=q&&q.partida||q;if(!o||typeof o!=='object'||!Array.isArray(o.bs)||typeof o.fog!=='string'||typeof o.road!=='string')throw new Error('formato');
  if(!(o.v>=2&&o.v<=5&&o.v%1===0))throw new Error(o.v>5?'nueva':'version');
  const num=(v,d=0,a=-1e9,b=1e9)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,int=(v,d,a,b)=>Math.round(num(v,d,a,b)),arr=v=>Array.isArray(v)?v:[],txt=v=>String(v??'').replace(/[<>&"]/g,'').slice(0,160),goods=(v,a=0)=>{const n={};for(const g in GD)if(v&&typeof v[g]==='number'&&isFinite(v[g]))n[g]=clamp(v[g],a,1e6);return n},uniq=v=>[...new Set(v)];
  const M=o.v===2?76*76:o.v===3?152*152:o.v===4?304*304:N*N,ok=i=>Number.isInteger(i)&&i>=0&&i<M,map=(v,mx)=>{if(v.length>6*M||!/^(\d[0-9a-z]+\.)+$/.test(v))throw new Error('mapa');let n=0;for(const m of v.matchAll(/(\d)([0-9a-z]+)\./g)){n+=parseInt(m[2],36);if(+m[1]>mx||n>M)throw new Error('mapa')}if(n!==M)throw new Error('mapa');return v};
  const rz=Object.hasOwn(PU,o.rz)?o.rz:'';
  const ids=new Set(),bs=[];for(const b of arr(o.bs).slice(0,3000)){if(!b||!Object.hasOwn(PB[rz],b.t)||!ok(b.i)||!Number.isInteger(b.id)||b.id<1||ids.has(b.id))continue;ids.add(b.id);const d=PB[rz][b.t];
    bs.push({id:b.id,t:b.t,i:b.i,lv:b.t==='hogar'?int(b.lv,0,0,2):b.t==='nave'?int(b.lv,0,0,1):0,...(b.ill>0&&b.t==='hogar'?{ill:num(b.ill,0,0,100)}:{}),...(b.t==='cosmo'&&b.mn?{mn:1}:{}),...(b.t==='cosmo'&&b.job&&Object.hasOwn(JOBS,b.job.k)?{job:{k:b.job.k,to:PK.includes(b.job.k)?okP(b.job.to)?b.job.to:0:int(b.job.to,0,0,SCO)}}:{}),bt:num(b.bt,0,0,60),in:goods(b.in),out:goods(b.out),inc:goods(b.inc),pr:num(b.pr,0,0,2),w:0,ef:0,pop:d.home?num(b.pop,0,0,40):0,out2:int(b.out2,0,0,60),...(b.off?{off:1}:{}),...(b.brk?{brk:1}:{}),...(b.hi?{hi:1}:{}),...(b.t==='reactor'?{ht:num(b.ht,0,0,99),stp:b.stp?1:0,mx:b.mx?1:0}:{}),...(typeof b.hp==='number'?{hp:num(b.hp,1,0,999)}:{})})}
  if(!bs.some(b=>b.t==='nave'))throw new Error('nave');
  const by=v=>ids.has(v),era=int(o.era,1,1,6),pid=o.v===5&&!o.viejo&&okP(o.pid)?o.pid:0,civs=Object.values(CIV).flatMap(c=>c.o.map(x=>x[0]));
  const ne=arr(o.ne).slice(0,3).map(n=>num(n,NHP,0,NHP));while(ne.length<3)ne.push(NHP);
  /* las otras colonias son partidas enteras: pasan por el mismo filtro */
  const sy={};if(!nst&&o.sy&&typeof o.sy==='object')for(const k of Object.keys(o.sy).map(Number).filter(okP).slice(0,12)){const c=o.sy[k];if(k===pid||!c||typeof c!=='object')continue;if(c.nw){sy[k]={nw:1,sd:int(c.sd,1,1,2e9)};continue}
    try{if(c.s)c.s.rz=rz;const s=clean(c.s,1);s.pid=k;sy[k]={s,au:c.au?1:0,nx:num(c.nx,300,0,1e4),aw:num(c.aw,0,0,1e8),al:c.al&&Object.hasOwn(INC,c.al.k)?{k:c.al.k,t:num(c.al.t,60,0,600)}:null,pop:habs(s)}}catch(e){}}
  return{pid,rz,sal:num(o.sal,60,0,100),epT:num(o.epT,160,0,1e4),auto:o.auto?1:0,auT:num(o.auT,0,0,60),inT:num(o.inT,320,0,1e4),sat:int(o.sat,0,0,4),fiT:num(o.fiT,0,0,1e4),hlp:num(o.hlp,0,0,90),exT:num(o.exT,60,0,1e3),sk:uniq(arr(o.sk).filter(k=>Number.isInteger(k)&&k>=0&&k<GOALS.length)),...(Number.isInteger(o.gm)?{gm:int(o.gm,0,0,GOALS.length)}:{}),...(Object.keys(sy).length?{sy}:{}),...(!nst?{ga:cleanGA(o.ga)}:{}),
    wv:int(o.wv,0,0,9999),wT:num(o.wT,-1,-1,1e4),wd:Array.isArray(o.wd)&&o.wd.length>1?[num(o.wd[0]),num(o.wd[1])]:null,wok:int(o.wok,0,0,9999),ne,co:uniq(arr(o.co).filter(k=>Number.isInteger(k)&&k>0&&k<10)),peace:o.peace?1:0,...(o.viejo?{viejo:1}:{}),
    en:arr(o.en).filter(e=>e&&Object.hasOwn(ENM,e.k)).slice(0,150).map(e=>({k:e.k,x:num(e.x,0,-3e3,3e3),y:num(e.y,0,-3e3,3e3),hp:num(e.hp,1,0,2e3),l:num(e.l,60,0,400),cd:0,sl:0,vx:0,vy:0,tg:0,br:int(e.br,0,0,4),...(e.ug?{ug:1}:{}),...(e.k==='pi'&&Array.isArray(e.lo)&&Object.hasOwn(GD,e.lo[0])?{lo:[e.lo[0],num(e.lo[1],1,0,20)]}:{})})),
    sq:arr(o.sq).filter(q=>Array.isArray(q)&&Object.hasOwn(ENM,q[0])&&ok(q[1])).slice(0,110).map(q=>[q[0],q[1]]),at:o.at?1:0,sn:Array.isArray(o.sn)?uniq(o.sn.filter(k=>typeof k==='string'&&Object.hasOwn(ENM,k))):undefined,wk:typeof o.wk==='string'&&Object.hasOwn(WAV,o.wk)?o.wk:'',wl_:typeof o.wl_==='string'&&Object.hasOwn(WAV,o.wl_)?o.wl_:'',wg:Array.isArray(o.wg)&&o.wg.length&&o.wg.every(ok)?o.wg.slice(0,2):null,mad:int(o.mad,0,0,999),
    gr:uniq(arr(o.gr).filter(g=>g&&ok(g.i)&&[0,1,2].includes(g.j)).map(g=>g.i+'|'+g.j)).slice(0,12).map(q=>{const[i,j]=q.split('|');return{i:+i,j:+j}}),wl:arr(o.wl).filter(w=>Array.isArray(w)&&ok(w[0])).slice(0,20000).map(w=>[w[0],num(w[1],1,1,WHP)]),
    v:o.v,sd:int(o.sd,1,1,2e9),t:num(o.t,0,0,1e8),nid:Math.max(int(o.nid,1,1,1e9),...bs.map(b=>b.id+1)),bs,
    ca:arr(o.ca).filter(c=>c&&Object.hasOwn(GD,c.g)&&by(c.to)&&Array.isArray(c.p)&&c.p.length>1&&c.p.length<5000&&c.p.every(ok)&&Number.isInteger(c.k)&&c.k>=0&&c.k<c.p.length-1).slice(0,600).map(c=>({p:c.p,k:c.k,f:num(c.f,0,0,1),g:c.g,n:num(c.n,1,0,99),to:c.to,fr:by(c.fr)?c.fr:0})),
    tech:uniq(arr(o.tech).filter(k=>Object.hasOwn(PT[rz],k))),civ:uniq(arr(o.civ).filter(c=>civs.includes(c))),era,sab:num(o.sab,0,0,1e7),eq:num(o.eq,80,0,100),mt:num(o.mt,0,0,999),mv:num(o.mv,0,-50,50),mood:num(o.mood,60,0,100),clear:num(o.clear,0,0,1e5),exp:int(o.exp,0,0,1e6),
    ex:arr(o.ex).filter(e=>e&&ok(e.i)).slice(0,5).map(e=>({i:e.i,f:num(e.f,0,0,1),d:num(e.d,20,1,500),m:e.m?1:0,c:int(e.c,0,0,1e6)})),ruins:uniq(arr(o.ruins).filter(k=>[1,2,3,4].includes(k))),made:goods(o.made),goal:int(o.goal,0,0,99),
    log:arr(o.log).filter(Array.isArray).slice(0,40).map(l=>[int(l[0],1,1,1e6),txt(l[1]),txt(l[2])]),evT:num(o.evT,100,0,1e9),evs:arr(o.evs).filter(k=>Number.isInteger(k)&&k>=0&&k<EV.length),st:num(o.st,0,0,60),stT:num(o.stT,260,0,1e9),won:!!o.won,ene:[0,0],flow:{},fl0:goods(o.fl0,-1e6),ft:num(o.ft,0,0,30),snd:o.snd!==false,...(o.tags===0?{tags:0}:{}),
    mon:uniq(arr(o.mon).filter(c=>Number.isInteger(c)&&c>=0&&c<SEA_M*SEA_M)),dm:[...new Map(arr(o.dm).filter(d=>Array.isArray(d)&&Number.isInteger(d[0])&&d[0]>=0&&d[0]<SEA_M*SEA_M).slice(0,3000).map(d=>[d[0],[d[0],num(d[1],0,0,1)]])).values()],
    terr:arr(o.terr).filter(ok),fog:map(o.fog,1),road:map(o.road,2),cam:Array.isArray(o.cam)?[num(o.cam[0]),num(o.cam[1]),num(o.cam[2],1.35,.3,3)]:undefined}}
const FERR={formato:'Ese archivo no es una partida de Velhara.',version:'Esa partida es de la primera versión del juego y ya no se puede abrir.',nueva:'Esa partida es de una versión más nueva. Recarga la página y prueba otra vez.',mapa:'El archivo está dañado: el mapa no está completo.',nave:'El archivo está dañado: falta la nave.'};
const fsay=(t,bad)=>{for(const i of['fmsg','ferr']){const e=$(i);if(!e)continue;e.textContent=t;e.hidden=!t;if(i==='fmsg')e.classList.toggle('warn',!!bad)}if(run&&!$('fmsg'))toast(t,bad)};
let dl=null,dlr=!window.claude?.use;if(!dlr)window.claude.use('downloads').then(d=>{dl=d;dlr=true},()=>{dlr=true});
async function fileSave(){
  const d=new Date(),p=n=>String(n).padStart(2,'0'),day=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`,o=saveObj();
  const name=`velhara-year${anio(o)}-${habs(o)}hab-${day}-${p(d.getHours())}${p(d.getMinutes())}.json`.replace('year','ano');
  const data=JSON.stringify({juego:'Velhara',guardado:d.toISOString(),resumen:{ano:anio(o),habitantes:habs(o),etapa:ERA[o.era].n},partida:o});
  save();
  if(!window.claude?.use){const u=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);fsay('Partida guardada en tus descargas.');return}
  if(!dl){fsay(dlr?'Aquí no se pueden guardar archivos. Abre el juego con tu cuenta en claude.ai, o usa "Pasar la partida como texto".':'Todavía se está preparando. Prueba otra vez en unos segundos.',1);return}
  try{await dl.save({filename:name,data});fsay('Partida guardada: '+name)}
  catch(e){const c=e&&e.code;fsay(c==='declined'?'No se ha guardado el archivo.':c==='rate_limited'?'Ya hay una descarga pendiente. Espera un momento y repite.':c==='host_unavailable'?'La aplicación no puede guardar archivos. Abre el juego en el navegador, o usa "Pasar la partida como texto".':'No se ha podido guardar el archivo. Puedes usar "Pasar la partida como texto".',1)}
}
const pickFile=()=>{const i=$('file');i.value='';i.click()};
async function fileLoad(f){if(!f)return;if(f.size>8e6){fsay(FERR.formato,1);return}let q;try{q=JSON.parse(await f.text())}catch(e){fsay(FERR.formato,1);return}try{askLoad(q)}catch(e){fsay(FERR[e.message]||FERR.formato,1)}}
/* enseña qué se va a cargar antes de sustituir la partida en curso */
function askLoad(q){const o=clean(q);let w='';const d=q&&q.guardado?new Date(q.guardado):null;if(d&&!isNaN(d))w=` Guardada el ${d.toLocaleDateString('es-ES',{day:'numeric',month:'long'})} a las ${d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}.`;
  const go=()=>{if(!run&&!LL&&!$('title').hidden){llegada('',go2);return}go2()},go2=()=>{const prev=run?saveObj():null;try{start(0,o);step(.1);toast('Partida cargada')}catch(e){console.error(e);if(prev)start(0,prev);else{run=false;$('title').hidden=false}fsay('No se ha podido abrir la partida. La anterior sigue como estaba.',1)}};
  if(!run&&!old){go();return}
  ask('¿Cargar esta partida?',`${PU[o.rz]?PU[o.rz].n+'. ':''}${ERA[o.era].n} en el año ${anio(o)}, con ${habs(o)} habitantes.${w} Sustituye a la que tienes guardada en este navegador.`,[['Cargar','',go],['Cancelar','La tuya sigue igual',()=>{}]])}
function save(){if(!run||VI)return;/* de visita: la partida propia ya está guardada */try{localStorage.setItem(KEY,JSON.stringify(saveObj()))}catch(e){}}
/* ---------- Pueblos ----------
   js/pueblos.js trae a los naiu y a los torek como cambios sobre B, T y los recursos. pueblo(r) los aplica en el sitio:
   el resto del juego sigue leyendo B y T sin saber de quién son. RZ es null con los colonos de las partidas antiguas. */
const PU=window.VELHARA_PUEBLOS||{},B0={...B},T0_={...T},GD0=Object.fromEntries(Object.keys(GD).map(g=>[g,GD[g].slice()])),SHP0={...SHP};
let RZ=null,rz_='';const capa=(base,ch)=>{const o={},add=(k,v)=>{o[k]=v;for(const j in ch)if(ch[j]&&!base[j]&&ch[j].tras===k)add(j,ch[j])};for(const k in base)if(ch[k]!==null)add(k,ch[k]?{...base[k],...ch[k]}:{...base[k]});return o};
const PB={'':B0},PT={'':T0_};for(const r in PU){const P=PU[r],b=PB[r]=capa(B0,P.B);PT[r]=capa(T0_,P.T);
  for(const k in b){const d=b[k];d.s=SZ[k]||[1,1];if(d.bt)d.bt=Math.max(2,Math.round(d.bt*P.bt));if(d.cost&&!d.road){const c={},own=P.B[k]&&P.B[k].cost;for(const g in d.cost){const v=own?d.cost[g]:Math.round(d.cost[g]*P.costo*(g==='pie'?P.pie:1));if(v>0)c[g]=v}d.cost=c}if(r==='t'&&d.w>2)d.w--}
  P.goals_=GOALS.map((g,i)=>P.goals[i]?[P.goals[i][0],P.goals[i][1],P.goals[i][2]?()=>P.goals[i][2]({has}):g[2],g[3]]:g)}
function pueblo(r){r=PU[r]?r:'';if(r===rz_)return;rz_=r;RZ=PU[r]||null;for(const[o,n]of[[B,PB[r]],[T,PT[r]],[SHP,{...SHP0,...(RZ&&RZ.SHP)}]]){for(const k in o)delete o[k];Object.assign(o,n)}for(const g in GD)GD[g]=(RZ&&RZ.GD[g]||GD0[g]).slice();for(const k in TG)delete TG[k];sala(r)}
/* cambia en un texto las palabras que en este pueblo son otras. vzH: lo mismo dentro de un trozo de página, sin tocar las etiquetas */
const vz=t=>RZ?RZ.w.reduce((s,q)=>s.replace(q[0],q[1]),String(t)):t,vzH=h=>RZ?h.replace(/(^|>)([^<]+)/g,(m,a,t)=>a+vz(t)):h;
const FIXC=()=>RZ?RZ.fix:{pie:4,fib:3},fixTx=()=>{const c=FIXC();return Object.keys(cure()).length?Object.keys(c).map(g=>c[g]+' '+GD[g][0].toLowerCase()).join(', '):'gratis'},cure=()=>rz_==='n'&&tec('cuadri')?{}:FIXC();
/* ---------- Reglas ---------- */
const tec=t=>G.tech.includes(t),civ=c=>G.civ.includes(c);
const stores=()=>G.bs.filter(b=>B[b.t].store&&!b.bt);
const tot=g=>{let s=0;for(const b of G.bs)if(B[b.t].store)s+=b.out[g]||0;return s};
const used=b=>{let s=0;for(const g in b.out)s+=b.out[g];return s};
function give(g,n){
  if(n>=0){for(const b of stores()){const k=Math.min(n,B[b.t].cap-used(b));if(k>0){b.out[g]=(b.out[g]||0)+k;n-=k}if(n<=0)break}}
  else{n=-n;for(const b of stores()){const k=Math.min(n,b.out[g]||0);b.out[g]=(b.out[g]||0)-k;n-=k;if(n<=0)break}}
}
const mood=v=>{G.mv=v;G.mt=90};
const costOf=(t)=>{if(B[t].road)return B[t].cost;const c={},m=civ('inge')&&!B[t].road?.75:1;for(const g in B[t].cost)c[g]=Math.ceil(B[t].cost[g]*m);return c};
const upCost=l=>RZ?RZ.up[l]:l===0?{fib:14,pie:10,tel:8}:{met:10,vid:14,tel:10};
const pay=c=>{for(const g in c)if(tot(g)<c[g])return false;for(const g in c)give(g,-c[g]);return true};
const can$=c=>Object.keys(c).every(g=>tot(g)>=c[g]);
const land=h=>h.t!==0&&h.t!==4;
let rc=null;const reach=()=>{if(rc)return rc;rc=new Uint8Array(H.length);const q=[G.home];for(const b of G.bs)if(b.t==='puerto')for(const o of foot(b.t,b.i))if(land(o))q.push(o.i);for(const i of q)rc[i]=1;while(q.length)for(const j of NB[q.pop()])if(!rc[j]&&land(H[j])&&!H[j].ruin&&!H[j].nido&&H[j].t!==6){rc[j]=1;q.push(j)}return rc};
const corN=(t,i)=>Math.round(ringOf(t,i,4).filter(o=>o.t===2&&!o.b&&!o.road).length/4);
/* casillas a 26 pasos o menos de la colonia */
let cz=null,czv=-1;const zone=()=>{if(czv===ver)return cz;czv=ver;cz=new Uint8Array(H.length);let q=[...RS];for(const b of G.bs)for(const o of foot(b.t,b.i))q.push(o.i);for(const i of q)cz[i]=1;for(let k=0;k<26&&q.length;k++){const n=[];for(const i of q)for(const j of NB[i])if(!cz[j]){cz[j]=1;n.push(j)}q=n}return cz};
const m0=(t,i)=>{const[w,h]=B[t].s;return{gx:H[i].gx+(w-1)/2,gy:H[i].gy+(h-1)/2}};
function can(t,i){
  const d=B[t],h=H[i];
  if(d.road){if(h.fog)return'Zona sin explorar';if(d.road===3)return h.road||h.wall?'':'No hay camino';if(d.road===5)return dmNo(cIx(i));if(h.t===4)return tn(4)+': antes hay que derribar';if(!land(h)||h.t===6)return'No se puede trazar por aquí';if(h.ruin||h.nido)return h.nido?'Aquí hay un nido':'Aquí hay una ruina';if(G.gr&&grT().has(h.i)&&openG().some(g=>dist(H[g.i],h)<=5))return'Aquí hay una grieta';if(h.b)return'Casilla ocupada';if(h.wall)return d.road===4?'Ya hay muralla':'Aquí hay una muralla';if(d.road===4)return h.road?'Aquí hay un camino':'';if(d.road===2?h.road!==1:h.road)return d.road===2?'La calzada va sobre un camino':'Ya hay camino';return''}
  const f=foot(t,i);if(!f)return'Fuera del mapa';
  if(f.some(o=>o.fog))return'Zona sin explorar';if(t==='puerto')return canPort(f,i);let e=f.find(o=>!land(o));if(f.some(o=>o.t===4)&&!f.some(o=>o.t===0))return`${tn(4)}: antes usa «${B.derribo.n}», en Básico`;if(e)return'No se puede construir en '+tn(e.t).toLowerCase();
  if(G.gr&&openG().some(g=>dist(H[g.i],m0(t,i))<11))return'Demasiado cerca de la grieta';if(f.some(o=>o.ruin))return'Aquí hay una ruina';if(f.some(o=>o.nido))return'Aquí hay un nido';if(f.some(o=>o.wall))return'Choca con una muralla';if(f.some(o=>o.b))return'Choca con otro edificio';if(f.some(o=>o.road))return'Pisa un camino';
  const m=mid(t,i),k=g=>f.filter(g).length/4,hs=H[G.home];
  if(f.some(o=>o.gx>=hs.gx-1&&o.gx<=hs.gx+8&&o.gy>=hs.gy-1&&o.gy<=hs.gy+8))return'Deja libre el borde de la nave: es para los caminos';
  if(!zone()[H[Math.round(m.gy)*N+Math.round(m.gx)].i])return'Demasiado lejos de la colonia';
  if(t==='geo')return k(o=>o.t===6)>=5?'':'Tiene que ir sobre una fumarola';if(k(o=>o.t===6))return'Solo admite una central geotérmica';
  if(!f.some(o=>reach()[o.i]))return'Para fundar aquí necesitas antes un puerto en esta costa';
  if(pm(t)===0)return`En ${PL().n} no llega sol suficiente`;
  if(t==='huerto'&&rz_==='n'){if(corN(t,i)<4)return`Necesita ${PL().bn} vivo alrededor`}else if(t==='huerto'&&!rz_&&k(o=>o.t===1||o.t===2)<9)return'Necesita pradera';
  if(t==='tala'&&rz_==='t'){if(k(o=>o.t===1||o.t===2)<2.7)return'Necesita terreno llano'}else if(t==='tala'&&corN(t,i)<6)return`Necesita más ${PL().bn} alrededor`;
  if(t==='cantera'&&k(o=>o.t===3)<5)return'Más de la mitad tiene que pisar roca';if(t==='mina'&&k(o=>o.mena)<3)return'Tiene que pisar más veta oscura';
  if(t==='resinera'&&k(o=>o.amb)<1.5)return'Tiene que pisar una veta de ámbar';
  if(t==='huerto'&&k(o=>o.cos)>1)return'En la Costra no crece nada';
  if(t==='pozo'&&rz_!=='n'&&!shore(t,i))return'Tiene que tocar el mar o el hielo';
  if(t==='turbina'&&k(o=>o.t===3)<2&&!ringOf(t,i,6).some(o=>o.t===0))return'Necesita roca o costa';
  if(t==='espira'&&G.bs.some(b=>b.t==='espira'))return'Ya hay una Gran Espira';
  return'';
}
/* ---------- Puertos y rutas por mar ---------- */
const ports=()=>G.bs.filter(b=>b.t==='puerto'&&!b.bt&&!b.brk),lands=()=>[...new Set(G.bs.filter(b=>!b.bt).map(b=>H[b.i].co))];
const SEA_M=WLD.N,D8=[[1,0,10],[0,1,10],[-1,0,10],[0,-1,10],[1,1,14],[1,-1,14],[-1,1,14],[-1,-1,14]],cIx=i=>((i/N|0)>>1)*SEA_M+((i%N)>>1),fIx=c=>((c/SEA_M|0)*2)*N+(c%SEA_M)*2;
const seaOK=c=>WLD.H[c].oc===1&&!H[fIx(c)].fog;
/* celdas de mar que tocan una huella */
const docks=f=>{const s=new Set();for(const o of f)for(const q of[o,...NB[o.i].map(j=>H[j])])if(q.t===0)s.add(cIx(q.i));return[...s].filter(seaOK)};
function seaFrom(f){const n=SEA_M*SEA_M,d=new Int32Array(n).fill(-1),p=new Int32Array(n).fill(-1),q=[[]],S=WLD.SDF;for(const c of docks(f)){d[c]=0;q[0].push(c)}
  for(let e=0;e<q.length;e++){if(!q[e])continue;for(const c of q[e]){if(d[c]!==e)continue;const x=c%SEA_M,y=c/SEA_M|0;for(const[a,b,w]of D8){const X=x+a,Y=y+b;if(X<0||Y<0||X>=SEA_M||Y>=SEA_M)continue;const j=Y*SEA_M+X;if(!seaOK(j))continue;if(a&&b&&(!seaOK(y*SEA_M+X)||!seaOK(Y*SEA_M+x)))continue;const v=e+w+(S[j]>-1?9:S[j]>-2?3:0);if(d[j]<0||v<d[j]){d[j]=v;p[j]=c;(q[v]||(q[v]=[])).push(j)}}}q[e]=0}return{d,p}}
let SRk='',SR={},SF={};
/* rutas entre todos los puertos; se rehacen si cambia algún puerto o lo explorado */
function seaNet(){const P=ports(),k=P.map(b=>b.id).join()+'|'+fs_;if(k===SRk)return SR;SRk=k;SR={};SF={};if(!P.length)return SR;for(const b of P)SF[b.id]=seaFrom(foot(b.t,b.i));
  for(const a of P)for(const b of P){if(a===b)continue;const m=SF[a.id];let e=-1;for(const c of docks(foot(b.t,b.i)))if(m.d[c]>=0&&(e<0||m.d[c]<m.d[e]))e=c;if(e<0)continue;const pt=[];for(let c=e;c>=0;c=m.p[c])pt.push(fIx(c));/* de b hacia a */
      const dk=(s,i)=>foot(s.t,s.i).reduce((u,o)=>dist(o,H[i])<dist(u,H[i])?o:u).i;(SR[a.id]=SR[a.id]||[]).push({to:b.id,d:m.d[e],pt,A:dk(a,pt[pt.length-1]),B:dk(b,pt[0])})}
  return SR}
function canPort(f,i){
  if(f.some(o=>o.ruin||o.nido))return'Aquí no se puede';if(f.some(o=>o.b))return'Choca con otro edificio';if(f.some(o=>o.road||o.wall))return'Pisa un camino o una muralla';
  if(f.some(o=>o.t===4||o.t===6))return'El terreno es demasiado abrupto';const s=f.filter(o=>o.t===0).length;if(s<8||s>26)return'Tiene que quedar entre la tierra y el mar';
  if(!docks(f).length)return'Tiene que dar al mar abierto, no a un lago';
  if(f.some(o=>land(o)&&reach()[o.i]))return f.some(o=>zone()[o.i])?'':'Demasiado lejos de la colonia';
  const P=ports();if(!P.length)return'Necesitas antes un puerto en vuestra costa';seaNet();let m=1e9;const D=docks(f);for(const b of P)for(const c of D){const v=SF[b.id].d[c];if(v>=0&&v<m)m=v}
  if(m===1e9)return'Ninguna ruta por mar llega hasta aquí. Explora el agua que os separa';if(m>760&&!tec('altamar'))return'Demasiado lejos: aprende Altamar';return''}
const shore=(t,i)=>{const[w,h]=B[t].s,a=H[i];return Math.ceil(ringOf(t,i,1).filter(o=>(o.t===0||o.t===5)&&((o.gx>=a.gx&&o.gx<a.gx+w)||(o.gy>=a.gy&&o.gy<a.gy+h))).length/2+foot(t,i).filter(o=>o.t===5).length/4)};
/* rendimiento según el sitio (a 4 casillas o menos) y los vecinos (a VR o menos, para poder dejar aire entre edificios) */
const VR=7;
function bon(t,i){
  const f=foot(t,i),r2=ringOf(t,i,4),ids=new Set(ringOf(t,i,VR).map(o=>o.b).filter(Boolean)),me=H[i].b;ids.delete(me);const nb={};for(const d of ids){const b=byId[d];if(b)nb[b.t]=(nb[b.t]||0)+1}
  const k=g=>f.filter(g).length/4,n=x=>nb[x]||0,w=[];let m=1;const add=(v,s)=>{if(Math.abs(v)>.005){m+=v;w.push(`${v>0?'+':'−'}${Math.round(Math.abs(v)*100)} % ${s}`)}};
  if(t==='huerto'){if(rz_==='n'){const c=corN(t,i);add(clamp((c-10)*.035,-.35,.5),(c<10?'poco ':'mucho ')+PL().bn)}else if(rz_==='t'){const c=k(o=>o.t===3||o.t===4)/9;add((c-.5)*.6,c<.5?'poca roca':'sobre roca')}else add((k(o=>o.fert)/9-1)*.45,'suelo pobre');add(Math.min(3,n('huerto'))*.08,'huertos vecinos');if(n('pozo'))add(.2,'captador al lado')}
  if(t==='tala'&&rz_==='t'){add((k(o=>o.t===1)-3.4)*.12,k(o=>o.t===1)<3.4?'poco llano':'todo llano');if(n('pozo'))add(.2,'captador al lado')}else if(t==='tala')add(clamp((corN(t,i)-14)*.035,-.4,.55),corN(t,i)<14?'poco '+PL().bn:'mucho '+PL().bn);
  if(t==='cantera'){add((k(o=>o.t===3)-7)*.05,k(o=>o.t===3)<7?'poca roca':'toda roca');add(Math.min(.35,r2.filter(o=>o.t===4).length*.01),'montaña al lado')}
  if(t==='mina')add((k(o=>o.mena)-5)*.1,k(o=>o.mena)<5?'poca veta':'mucha veta');
  if(t==='pozo'){const c=shore(t,i);if(c)add((c-1)*.08,'más orilla');else add(-.42,'lejos del agua')}if(t==='resinera')add((k(o=>o.amb)-3)*.15,k(o=>o.amb)<3?'poca veta':'mucha veta');
  if(t==='reactor'&&n('pozo')){m=1.01;w.push('Captador al lado: gasta un 25 % menos de agua')}
  if(t==='fundicion'&&n('mina'))add(.2,'mina al lado');if(t==='telar'&&n('tala'))add(.2,'podadora al lado');
  if(t==='escuela'||t==='labo'){add(Math.min(3,n('escuela')+n('labo'))*.1,'aulas vecinas');if(n('plaza'))add(.15,'plaza al lado');if(r2.some(o=>o.ruin))add(.4,'ruina al lado')}
  if(t==='jardin')add(Math.min(.6,r2.filter(o=>o.t===2).length*.0075),PL().bn+' alrededor');
  if(t==='turbina'&&k(o=>o.t===3)>1)add(.2,'altura');
  const q=pm(t);if(q!==1&&t!=='solar'&&t!=='geo'){m*=q;w.push(`${PL().n}: ${q>1?'+':'−'}${Math.round(Math.abs(q-1)*100)} %`)}
  return{m:Math.max(.15,m),w};
}
const bonB=b=>{if(b._bv!==ver){const v=bon(b.t,b.i);Object.defineProperty(b,'_b',{value:v,writable:true,configurable:true,enumerable:false});Object.defineProperty(b,'_bv',{value:ver,writable:true,configurable:true,enumerable:false})}return b._b};
const pass=h=>h.road>0||(h.b&&byId[h.b]&&B[byId[h.b].t].store);
/* Dijkstra por cubos desde un edificio: los caminos cuestan 2, las calzadas 1 */
/* índice compacto de casillas transitables: evita guardar el mundo entero por edificio */
const ND=new Int32Array(N*N).fill(-1);let NL=[],NV=-1;const nodes=()=>{if(NV===ver)return;NV=ver;for(const i of NL)ND[i]=-1;NL=[];const a=i=>{if(ND[i]<0){ND[i]=NL.length;NL.push(i)}};for(const i of RS)a(i);for(const b of G.bs)for(const o of foot(b.t,b.i))a(o.i)};
const fD=(f,i)=>ND[i]<0?-1:f.d[ND[i]];
function flow(b){
  if(b._v===ver)return b._f;nodes();
  const n=NL.length,d=new Int32Array(n).fill(-1),p=new Int32Array(n).fill(-1),sx=new Uint8Array(n),via={},q=[[]],net=seaNet(),dn=new Set();for(const o of foot(b.t,b.i)){d[ND[o.i]]=0;q[0].push(o.i)}
  const put=(j,e,i,s,v)=>{const k=ND[j];if(d[k]<0||e<d[k]){d[k]=e;p[k]=i;sx[k]=s;if(v)via[j]=v;else delete via[j];(q[e]||(q[e]=[])).push(j)}};
  for(let c=0;c<q.length;c++){if(!q[c])continue;for(let k=0;k<q[c].length;k++){const i=q[c][k],h=H[i],ki=ND[i];if(d[ki]!==c)continue;if(h.b!==b.id&&!pass(h))continue;
    if(h.b&&net[h.b]&&!dn.has(h.b)){dn.add(h.b);for(const r of net[h.b])put(r.B,c+24+Math.round(r.d*.22),i,1,r)}
    for(const j of NB[i]){const o=H[j];if(!o.road&&!o.b)continue;put(j,c+(o.road===2?1:2),i,sx[ki])}}}
  Object.defineProperty(b,'_f',{value:{d,p,sx,via,c:{}},writable:true,enumerable:false,configurable:true});
  Object.defineProperty(b,'_v',{value:ver,writable:true,enumerable:false,configurable:true});
  return b._f;
}
/* casilla de o más cercana y su distancia */
const at0=(f,o)=>{let c=f.c[o.id];if(!c){let bi=-1,bd=1e9;for(const q of foot(o.t,o.i)){const v=fD(f,q.i);if(v>=0&&v<bd){bd=v;bi=q.i}}c=f.c[o.id]=[bi<0?-1:bd,bi]}return c};
const linked=b=>{const f=flow(b);return stores().some(s=>s!==b&&at0(f,s)[0]>=0)};
const bySea=(f,o)=>{const i=at0(f,o)[1];return i>=0&&f.sx[ND[i]]};
function send(from,to,g,n){
  const f=flow(to),path=[];let i=at0(f,from)[1];while(i>=0){path.push(i);const v=f.via[i];if(v)for(const c of v.pt)path.push(c);i=f.p[ND[i]]}
  from.out[g]-=n;to.inc[g]=(to.inc[g]||0)+n;from.out2++;
  G.ca.push({p:path,k:0,f:0,g,n,to:to.id,fr:from.id});
}
const isJ=b=>B[b.t].big||B[b.t].ship&&b.job;
const inCap=(b,g)=>{const d=B[b.t];if(isJ(b))return Math.max(0,bigNeed(b)[g]-(b.in[g]||0));if(d.home)return 4+b.lv*3;if(d.rg)return 8;return(d.in[g]||0)*4};
const bigNeed=b=>{const o={};if(B[b.t].ship)return needK(b.job.k);for(const g in B.espira.big)o[g]=Math.ceil(B.espira.big[g]*(civ('llam')?.75:1));return o};
const wants=b=>{const d=B[b.t];if(b.bt||b.off||b.brk&&!d.home)return[];if(b.t==='puerto')return PG;if(d.big)return Object.keys(d.big);if(d.ship)return b.job?Object.keys(bigNeed(b)):[];if(d.need){const l=['com','agu'];if(b.lv>0)l.push('tel');return l}if(b.t==='estufa'&&!cold(20))return[];return d.in?Object.keys(d.in):[]};
const season=()=>Math.floor(G.t/SL)%4;
const cold=(pre=0)=>!(RZ&&!RZ.frio)&&PL().cold.includes(Math.floor((G.t+pre)/SL)%4);
/* la industria deja una reserva en los almacenes y se frena cuando sobra producto */
/* cada recurso tiene su parte del almacén: ninguno puede dejar sin sitio a otro */
const QT={com:.2,agu:.16,fib:.17,pie:.15,men:.05,met:.09,tel:.06,her:.05,vid:.07,amb:.05,cir:.05,cbl:.08,mod:.04},quota=(o,g)=>Math.round(B[o.t].cap*QT[g]);
const room=(o,g)=>quota(o,g)-(o.out[g]||0)-(o.inc[g]||0);
const PG=['com','agu','fib','pie','tel'];
const RES={fib:14,pie:14,met:6,agu:12},full=d=>d.out&&Object.keys(d.out).every(g=>g!=='com'&&tot(g)>=90);
/* carga por carreta: pequeña mientras haya sitio en las calles, para que el tráfico se vea */
const LD=()=>G.ca.length<80?1:G.ca.length<150?2:4;
/* se reparte en cinco turnos para no hacer todo el trabajo en un mismo fotograma */
let turn=0;function logistics(){
  turn=(turn+1)%5;for(let n=turn;n<G.bs.length;n+=5){const b=G.bs[n];
    if(b.bt)continue;const d=B[b.t];
    if(b.t==='puerto'){/* los puertos se reparten existencias entre continentes */
      if(!b.brk)for(const g of PG){const own=(b.out[g]||0)+(b.inc[g]||0),mx=quota(b,g)*.6;if(own>mx-6)continue;const f=flow(b);let s=null,bd=1e9;for(const o of G.bs){if(o===b||o.bt||!B[o.t].store||o.out2>30||(o.out[g]||0)<own*1.6+14)continue;const x=at0(f,o)[0];if(x>=0&&x<bd&&(o.t==='puerto'||H[o.i].co!==H[b.i].co)){bd=x;s=o}}if(s)send(s,b,g,Math.min(10,Math.floor(mx-own),Math.floor(s.out[g]/3)))}continue}
    for(const g of wants(b)){
      const J=isJ(b),c=J?b.in[g]>=bigNeed(b)[g]?0:bigNeed(b)[g]:inCap(b,g),w=c-(b.in[g]||0)-(b.inc[g]||0);
      if(w<1)continue;
      const ind=d.in&&b.t!=='estufa';if(ind&&full(d))continue;const low=ind&&tot(g)<(RES[g]||0);
      const f=flow(b);let s=null,bd=1e9;
      for(const o of G.bs){if(low&&B[o.t].store)continue;if(o===b||o.bt||!(o.out[g]>=1))continue;const x=at0(f,o)[0];if(x<0||o.out2>=(B[o.t].store?24:6))continue;const sc=x+(B[o.t].store?0:-1);if(sc<bd){bd=sc;s=o}}
      if(s)send(s,b,g,Math.min(bySea(f,s)?8:J?Math.max(2,LD()):LD(),Math.floor(w),Math.floor(s.out[g])));
    }
    if(d.out&&!d.store)for(const g in d.out)if(b.out[g]>=1&&b.out2<8){
      const f=flow(b);let s=null,bd=1e9;
      for(const o of G.bs){if(!B[o.t].store||o.bt)continue;const x=at0(f,o)[0];if(x<0||o.brk||room(o,g)<1)continue;if(x<bd){bd=x;s=o}}
      if(s&&!(bySea(f,s)&&b.out[g]<6))send(b,s,g,Math.min(bySea(f,s)?8:LD(),Math.floor(b.out[g])));
    }
  }
}
const addFl=(g,n)=>{G.flow[g]=(G.flow[g]||0)+n};
/* ---------- La Costra: criaturas y defensa ----------
   Cada criatura ataca una parte distinta de la colonia y cada defensa sirve contra unas más que contra otras.
   hp resistencia, v velocidad, dm daño, c lo que cuesta en una oleada, ar coraza que resta a cada golpe,
   fly vuela, n_ edificios que rompe antes de agotarse, q qué hace, w cómo se le vence. */
const WHP=45,ENM={
ab:{n:'Abrojo',s:'abrojo_0',hp:9,v:36,dm:4,c:1,n_:1,q:'Rueda en enjambre hacia lo que tenga más cerca.',w:'Cañón de agua y bobina, que alcanzan a muchos a la vez.'},
pi:{n:'Pinzas',s:'pinzas_1',hp:24,v:50,dm:3,c:3,n_:1,q:'No rompe nada: roba la carga de las carretas y huye con ella.',w:'Mantas guardianas. Si cae antes de escapar, recuperas la carga.'},
ve:{n:'Velo',s:'velo_0',hp:16,v:30,dm:1.5,c:2.5,fly:1,n_:1,q:'Pasa por encima de las murallas, se posa en un edificio y lo deja dormido.',w:'Arponera. El canto lo despega y el escudo no lo deja posarse.'},
es:{n:'Escupidor',s:'escupidor_1',hp:34,v:20,dm:8,c:5,n_:2,q:'Se queda lejos y escupe óxido, sobre todo a tus torres.',w:'Arponera y mantas. El escudo detiene lo que escupe.'},
to:{n:'Barreno',s:'barreno_1',hp:40,v:25,dm:10,c:4.5,ar:1.5,n_:2,q:'Cava por debajo de las murallas y sale en medio de la colonia. Bajo tierra no se le puede dar.',w:'Torre de canto: la nota lo saca a la superficie y lo aturde.'},
co:{n:'Costrón',s:'costron_1',hp:66,v:15,dm:13,c:6,ar:4.5,n_:2,q:'Lento y acorazado. Las piedras casi no le hacen nada y tira murallas.',w:'Arponera y bobina atraviesan la coraza. El canto se la quita unos segundos.'},
ma:{n:'Madrépora',s:'madrepora_1',hp:430,v:9,dm:26,c:30,ar:3,n_:4,q:'Una colonia entera que camina. Suelta abrojos mientras avanza.',w:'Mójala y descarga bobinas sobre ella. Al caer deja ámbar y saber.'}};
/* tipos de oleada: qué trae cada una */
const WAV={
enj:{n:'Enjambre',m:{ab:1},x:'Muchos abrojos a la vez.'},
saq:{n:'Saqueo',m:{pi:.6,ab:.4},x:'Vienen a por la carga de las carretas.'},
nube:{n:'Nube de velos',m:{ve:.7,ab:.3},x:'Llegan volando y duermen edificios.'},
ase:{n:'Asedio',m:{co:.4,es:.35,ab:.25},x:'Coraza por delante y óxido desde lejos.'},
tun:{n:'Temblor',m:{to:.65,ab:.35},x:'Vienen por debajo de las murallas.'},
mix:{n:'Marea gris',m:{ab:.3,ve:.16,pi:.14,es:.14,to:.13,co:.13},x:'De todo un poco.'},
mad:{n:'Madrépora',m:{ab:.55,es:.25,ve:.2},x:'Algo enorme se acerca.'}};
const INTRO=['','enj','saq','nube','ase','tun','mix','mad'];
const planWave=()=>{const w=G.wv+1;if(w<8)return INTRO[w];if(w%7===0)return'mad';const l=INTRO.slice(1,7).filter(k=>k!==G.wl_);return l[Math.floor(Math.random()*l.length)]};
const hpM=b=>(30+B[b.t].s[0]*B[b.t].s[1]*1.6)*(RZ?RZ.hp:1),nestP=j=>{const o=WLD.nests[j];return o?{x:o.x,y:o.y}:{x:-1390,y:0}};
const hpX=()=>1+Math.min(1.6,G.wv*.05),mhp=e=>ENM[e.k].hp*hpX();
let FX=[],shk=0;/* efectos solo visuales */
let foe=null;/* criatura marcada con el dedo: las torres le disparan primero */
const MT=new Map();/* mantas de cada estanque: solo viven mientras se juega, no se guardan */
const alive=()=>G.ne.map((n,j)=>n>0?j:-1).filter(j=>j>=0);
/* ---------- Grietas ----------
   Los ataques solo salen por grietas fijas de la costa. Cada una depende de un nido (g.j): si el nido se cura, la grieta se cierra.
   Hay tres en el continente de la nave y una más en cada continente donde la colonia tenga ocho edificios. */
const openG=()=>(G.gr||[]).filter(g=>G.ne[g.j]>0);
let grK='',grS=new Set();const grT=()=>{const k=(G.gr||[]).map(g=>g.i).join()+G.sd;if(k!==grK){grK=k;grS=new Set();for(const g of G.gr||[])for(const o of near(H[g.i],5))grS.add(o.i)}return grS};
const DIR=['este','sureste','sur','suroeste','oeste','noroeste','norte','noreste'],dirOf=g=>{const a=H[g.i],b=H[G.home];return DIR[(Math.round(Math.atan2(a.gy-b.gy,a.gx-b.gx)/(Math.PI/4))+8)%8]};
function pickRift(co,j){
  const S=WLD.SDF,B_=G.bs.map(ctr),hm=H[G.home],n=nestP(j),mine=G.gr.map(g=>H[g.i]);let best=-1,bs=-1e9;
  for(const gap of[16,10,6]){for(const h of H){if((h.gx+h.gy)%3||h.co!==co||!(h.t===1||h.t===2||h.t===3)||h.b||h.road||h.wall||h.ruin||h.nido||S[cIx(h.i)]>1.6)continue;
      const d=dist(h,hm);if(co===hm.co&&d<26)continue;let bd=1e9;for(const b of B_){const q=dist(b,h);if(q<bd)bd=q;if(q<gap)break}if(bd<gap)continue;let sp=70;for(const o of mine)sp=Math.min(sp,dist(o,h));if(sp<20)continue;
      if(near(h,3).filter(land).length<17)continue;const v=sp*1.1-Math.abs(bd-34)*.5-(mine.length?0:Math.hypot(n.x-h.x,n.y-h.y)/TS*.25)+h.v*3;if(v>bs){bs=v;best=h.i}}
    if(best>=0)break}
  if(best<0)return false;G.gr.push({i:best,j});/* se ve la grieta y el camino hasta la colonia */const a=H[best],b=nextTo(best);if(b){const L=Math.hypot(b.gx-a.gx,b.gy-a.gy),n=Math.ceil(L/6);for(let k=1;k<=n;k++)reveal({gx:a.gx+(b.gx-a.gx)*k/n,gy:a.gy+(b.gy-a.gy)*k/n},7,1)}reveal(a,9);return true}
function rifts(){
  if(!G.gr)G.gr=[];const hc=H[G.home].co,n={};for(const b of G.bs)if(b.t!=='puerto'&&!b.bt){const c=H[b.i].co;n[c]=(n[c]||0)+1}const k0=G.gr.length;
  for(let j=0;j<3;j++)if(G.ne[j]>0&&!G.gr.some(g=>g.j===j&&H[g.i].co===hc))pickRift(hc,j);
  for(const c in n)if(+c!==hc&&n[c]>=8&&!G.gr.some(g=>H[g.i].co===+c)){const l=alive();if(l.length)pickRift(+c,l[+c%l.length])}
  if(G.gr.length>k0){const a=G.gr.slice(k0);log(`Se abre la tierra gris: ${a.map(g=>LANDS[H[g.i].co]===LANDS[hc]?'al '+dirOf(g):'en '+LANDS[H[g.i].co]).join(', ')}.`);toast(a.length>1?`${a.length} grietas en la costa: la Costra solo puede salir por ahí`:'Se ha abierto una grieta: por ahí saldrán ataques',1);snd(75,.7)}}
/* por dónde saldrá el próximo ataque: una grieta, o dos cuando la Costra ya es fuerte */
function pickWave(){let l=openG().filter(g=>G.bs.some(b=>H[b.i].co===H[g.i].co));if(!l.length)l=openG();if(!l.length)return null;const pool=l.length>1?l.filter(g=>g.i!==G.lg):l,a=pool[Math.floor(Math.random()*pool.length)];G.wg=[a.i];G.lg=a.i;
  if(G.wv>=6&&l.length>1&&Math.random()<.4){const r=l.filter(g=>g!==a);G.wg.push(r[Math.floor(Math.random()*r.length)].i)}return[H[a.i].x,H[a.i].y]}
/* lo que tiene más cerca una grieta: hacia ahí irá casi todo */
const nextTo=i=>{const h=H[i];let b=null,bd=1e9;for(const o of G.bs){if(o.t==='nave'||o.brk||o.bt)continue;const c=ctr(o),q=Math.hypot(c.x-h.x,c.y-h.y);if(q<bd){bd=q;b=c}}return b};
/* golpe a una criatura. kind: pie piedra, met arpón, agu agua, ele descarga, man manta, son canto */
function hurt(e,n,kind){if(e.ug&&kind!=='son')return;const ar=ENM[e.k].ar;
  if(kind==='ele'&&e.we>0)n*=1.9;if(ar&&!(e.na>0)&&(kind==='pie'||kind==='man'||kind==='agu'))n=Math.max(n*.12,n-ar);e.hp-=n}
/* mejor blanco a menos de R: el marcado, o el que dé menos puntos en sc */
function aim(c,R,sc){let t=null,bs=1e9;for(const e of G.en){if(e.hp<=0||e.ug)continue;const q=Math.hypot(e.x-c.x,e.y-c.y);if(q>=R)continue;const s=e===foe?-1e9:sc(e,q);if(s<bs){bs=s;t=e}}return t}
const mkE=(k,x,y)=>({k,x,y,hp:ENM[k].hp*hpX(),l:k==='ma'?200:120,cd:1,sl:0,vx:0,vy:0,tg:0,...(k==='to'?{ug:1}:{})});
/* prepara la oleada: las criaturas van saliendo poco a poco de las grietas (G.sq) */
function spawn(){
  const pop=popN();let cal=perk('cal')+Math.min(2,GA.vi*.5),m=Math.min(85,(3+G.wv*1.7+pop*.02)*(1-.2*Math.min(4,cal))*(G.eq<45?1.3:1)*(.55+.15*alive().length));const W=WAV[G.wk]||WAV.mix;G.sq=G.sq||[];const ks=Object.keys(W.m),nw=[];
  const add=k=>{G.sq.push([k,G.wg[G.sq.length%G.wg.length]]);if(!G.sn.includes(k)){G.sn.push(k);nw.push(k)}};
  if(G.wk==='mad'){add('ma');m*=.45}
  while(m>0&&G.sq.length<110){let u=Math.random(),k='ab';for(const q of ks){u-=W.m[q];if(u<=0){k=q;break}}if(ENM[k].c>m+1.5)k=ks.includes('pi')&&m>2?'pi':'ab';m-=ENM[k].c;add(k)}
  for(const k of nw)if(G.wv>1)toast(`${ENM[k].n}: ${ENM[k].q}`,1);snd(G.wk==='mad'?55:90,.8);G.at=1;G.rob=0}
/* quita una carreta del camino y libera lo que tenía reservado */
const out1=dt=>{if(!G.sq||!G.sq.length)return;G.sT=(G.sT||0)-dt;while(G.sT<=0&&G.sq.length){G.sT+=Math.min(.45,14/(G.sq.length+4));const[k,i]=G.sq.shift(),h=H[i];G.en.push(mkE(k,h.x+(Math.random()-.5)*34,h.y+(Math.random()-.5)*26));FX.push({k:k==='ma'?'t':'d',x:h.x,y:h.y,t:0,d:.6,s:1.6})}};
function dropCart(c){const b=byId[c.to],f=byId[c.fr];if(f)f.out2=Math.max(0,f.out2-1);if(b)b.inc[c.g]=Math.max(0,(b.inc[c.g]||0)-c.n);G.ca=G.ca.filter(o=>o!==c)}
/* avanza hacia un punto; si hay muralla delante, la golpea */
function walkE(e,tx,ty,v,dt){const d=ENM[e.k],dx=tx-e.x,dy=ty-e.y,L=Math.hypot(dx,dy)||1,o=d.fly||e.ug?null:T_(Math.floor((e.x+dx/L*8)/TS+N/2),Math.floor((e.y+dy/L*8)/TS+N/2));
  if(o&&o.wall>0){if(e.cd<=0){e.cd=1.2;o.wall=Math.max(0,o.wall-d.dm);FX.push({k:'h',x:o.x,y:o.y,t:0,d:.3})}return}
  const z=o&&o.t===4?.6:1,wb=d.fly?Math.sin(G.t*2+e.y)*.35:0;v*=z*(e.sl>0?.45:1);e.vx=(dx/L-dy/L*wb)*v;e.vy=(dy/L+dx/L*wb)*v;e.x+=e.vx*dt;e.y+=e.vy*dt}
function hitB(b,n,e){if(tec('blind'))n*=.5;b.hp=(b.hp??hpM(b))-n;if(b.hp>0)return;b.hp=0;b.brk=1;b.mu=0;ver++;/* cada criatura se agota tras romper n_ edificios */e.br=(e.br||0)+1;if(e.br>=ENM[e.k].n_)e.hp=0;if(e.k==='to'&&e.hp>0){e.ug=1;e.tg=0}toast(`${B[b.t].n}: destrozado por la Costra`,1);snd(80,.3)}
/* Pinzas: busca una carreta (o un almacén, si no hay), coge la carga y escapa hacia el nido */
function thief(e,dt,T0){
  if(e.lo){let n=null,m=1e9;for(const g of openG()){const h=H[g.i],q=Math.hypot(h.x-e.x,h.y-e.y);if(q<m){m=q;n=h}}n=n||nestP(0);if(m<14||e.fl>60){e.gone=1;G.rob=(G.rob||0)+e.lo[1];toast('Unas Pinzas han escapado con la carga',1);return}e.fl=(e.fl||0)+dt;walkE(e,n.x,n.y,ENM.pi.v*.92,dt);return}
  if(!e.ct||!G.ca.includes(e.ct)||e.rt<0){e.rt=2;e.ct=null;let bd=900;for(const c of G.ca){const p=cartPos(c);if(p.sea)continue;const q=Math.hypot(p.x-e.x,p.y-e.y);if(q<bd){bd=q;e.ct=c}}}e.rt-=dt;
  if(e.ct){const p=cartPos(e.ct);if(Math.hypot(p.x-e.x,p.y-e.y)<9){e.lo=[e.ct.g,e.ct.n];dropCart(e.ct);e.ct=null;FX.push({k:'h',x:e.x,y:e.y,t:0,d:.3});toast('Las Pinzas se llevan una carga: ¡que no escapen!',1);snd(330,.12)}else walkE(e,p.x,p.y,ENM.pi.v,dt);return}
  let b=null,bd=1e9;for(const[o,c]of T0)if(B[o.t].store&&!o.brk){const q=Math.hypot(c.x-e.x,c.y-e.y);if(q<bd){bd=q;b=o}}
  if(!b){const h=ctr(byId[H[G.home].b]);bd=Math.hypot(h.x-e.x,h.y-e.y);b=byId[H[G.home].b]}const c=ctr(b);
  if(bd<B[b.t].s[0]*TS/2+8){const g=Object.keys(b.out).filter(g=>b.out[g]>=8).sort((p,q)=>b.out[q]-b.out[p])[0];if(g){b.out[g]-=8;e.lo=[g,8]}else e.l=0}else walkE(e,c.x,c.y,ENM.pi.v,dt)}
function creatures(dt){
  const T0=G.bs.filter(b=>!b.bt&&!b.brk&&b.t!=='nave').map(b=>[b,ctr(b)]),sh=G.bs.filter(b=>b.t==='escudo'&&b.ef>0).map(ctr),cov=c=>sh.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<=145);
  const tk=new Set();for(const e of G.en)if(e.k==='ve'&&e.tg)tk.add(e.tg);
  for(const e of G.en){const d=ENM[e.k];e.l-=dt;if(e.sl>0)e.sl-=dt;if(e.we>0)e.we-=dt;if(e.na>0)e.na-=dt;e.cd-=dt;e.vx=e.vy=0;if(e.sf>0){e.sf-=dt;continue}
    if(e.k==='pi'){thief(e,dt,T0);continue}
    let b=byId[e.tg];
    if(!b||b.brk||b.bt||(e.rt<0&&e.k!=='to'&&!e.pe)){let bd=1e9;b=null;e.pe=0;const all=T0.filter(([o])=>!o.brk);
      if(e.k==='to'){const l=all.filter(([o])=>!B[o.t].rg&&o.t!=='puerto').sort((p,q)=>Math.hypot(p[1].x-e.x,p[1].y-e.y)-Math.hypot(q[1].x-e.x,q[1].y-e.y)),n=Math.min(l.length,24);b=n?l[Math.floor(Math.random()*n)][0]:null}
      for(let r=0;r<2&&!b;r++)for(const[o,c]of all){const D_=B[o.t];if(!r&&e.k==='ve'&&(!(D_.out||D_.en>0||D_.sab)||cov(c)||tk.has(o.id)&&o.id!==e.tg))continue;const q=Math.hypot(c.x-e.x,c.y-e.y)*(D_.rg?(e.k==='es'?.5:.8):1);if(q<bd){bd=q;b=o}}
      e.tg=b?b.id:0;e.rt=3;if(b&&e.k==='ve')tk.add(b.id)}
    e.rt-=dt;if(!b){e.l=0;continue}
    const c=ctr(b),[w,h]=B[b.t].s,dx=c.x-e.x,dy=c.y-e.y,L=Math.hypot(dx,dy)||1,gap=Math.hypot(Math.max(0,Math.abs(dx)-w*TS/2),Math.max(0,Math.abs(dy)-h*TS/2));
    if(e.k==='ma'){e.sp=(e.sp??5)-dt;if(e.sp<=0){e.sp=10;e.nb=(e.nb||0)+1;/* seis veces como mucho */if(e.nb<=6&&G.en.length<110){for(const k of[-1,1])G.en.push(mkE('ab',e.x-dx/L*18+dy/L*k*16,e.y-dy/L*18-dx/L*k*16));FX.push({k:'d',x:e.x,y:e.y,t:0,d:.5,s:2})}}}
    if(e.k==='ve'&&!cov(c)&&(B[b.t].out||B[b.t].en>0||B[b.t].sab)){
      if(L>5){e.pe=0;walkE(e,c.x,c.y,d.v,dt)}else{if(!e.pe){e.pe=1;toast(`Un velo ha dormido: ${B[b.t].n}`,1)}b.mu=1.2;if(e.cd<=0){e.cd=1.2;hitB(b,d.dm*hpX(),e)}}continue}
    if(e.k==='es'&&gap<95&&gap>0){if(e.cd<=0){e.cd=3;const ok=!cov(c);FX.push({k:'s',x:e.x+dx/L*8,y:e.y-14,X:c.x,Y:c.y-8,t:0,d:.7,ok});snd(160,.08);if(ok)hitB(b,d.dm,e)}continue}
    if(gap>5){walkE(e,c.x,c.y,e.ug?d.v*1.15:d.v,dt);continue}
    if(e.ug){e.ug=0;e.sf=.7;FX.push({k:'t',x:e.x,y:e.y,t:0,d:.8});snd(70,.5);toast('Un barreno ha salido dentro de la colonia',1);continue}
    if(e.cd<=0){e.cd=1.2;FX.push({k:'h',x:e.x+dx/L*6,y:e.y+dy/L*6,t:0,d:.3});hitB(b,d.dm*(cov(c)?.35:1),e)}}
  /* que no se amontonen */
  for(let i=0;i<G.en.length;i++){const a=G.en[i];if(a.pe||a.ug)continue;for(let j=i+1;j<G.en.length;j++){const b=G.en[j];if(b.pe||b.ug)continue;const r=a.k==='ma'||b.k==='ma'?20:9,x=b.x-a.x,y=b.y-a.y,q=x*x+y*y;if(q<r*r&&q>.01){const l=Math.sqrt(q),k=(r-l)*.12/l;if(a.k!=='ma'){a.x-=x*k;a.y-=y*k}if(b.k!=='ma'){b.x+=x*k;b.y+=y*k}}}}
}
/* Mantas: tres por estanque. Salen a por lo que se acerque, primero los ladrones, y vuelven a dar vueltas */
function guard(b,c,R,dt){let l=MT.get(b.id);if(!l)MT.set(b.id,l=[0,1,2].map(i=>({x:c.x+i*9-9,y:c.y,vx:0,vy:0,cd:0,i})));const fed=b.in.com>0,got=[];
  for(const m of l){m.cd-=dt;const t=fed?aim(c,R,(e,q)=>Math.hypot(e.x-m.x,e.y-m.y)+(got.includes(e)?80:0)-(e.k==='pi'?160:0)):null;let X,Y,v;if(t){got.push(t);X=t.x;Y=t.y;v=92}else{const a=G.t*.55+m.i*2.09;X=c.x+Math.cos(a)*34;Y=c.y+Math.sin(a)*26-6;v=46}
    const dx=X-m.x,dy=Y-m.y,L=Math.hypot(dx,dy)||1,s=Math.min(v,L/dt*.5);m.vx=dx/L*s;m.vy=dy/L*s;m.x+=m.vx*dt;m.y+=m.vy*dt;if(L>1)m.a=Math.atan2(dy,dx);
    if(t&&L<11&&m.cd<=0){m.cd=.8;hurt(t,5.5,'man');t.sl=Math.max(t.sl,.7);b.in.com=Math.max(0,b.in.com-.06);addFl('com',-.06);FX.push({k:'h',x:t.x,y:t.y-4,t:0,d:.3})}}
  return got.length}
const cent=()=>tec('centi')&&G.ia>0;
function defend(dt){const ce=cent(),am=ce?.5:1;
  const nst=alive().map(j=>({j,...nestP(j)})),er=G.ene[1]?Math.min(1,G.ene[0]/G.ene[1]):0;
  for(const b of G.bs){const d=B[b.t];if(!d.rg)continue;b.ef=0;if(b.bt||b.brk||b.off)continue;const c=ctr(b),R=d.rg*TS*(ce&&b.t!=='escudo'?1.2:1)+10;
    if(b.t==='escudo'){b.ef=G.ene[1]>G.ene[0]*2?0:1;continue}
    if(needW(b)&&!b.w)continue;b.cd=(b.cd||0)-dt;
    if(b.t==='mantas'){b.ef=b.in.com>0?1:0;guard(b,c,R,dt);continue}
    if(b.t==='vigia'){if(!(b.in.pie>=.25))continue;b.ef=1;if(b.cd>0)continue;let t=aim(c,R,(e,q)=>q+(ENM[e.k].ar&&!(e.na>0)?70:0));if(!t)for(const q of nst)if(Math.hypot(q.x-c.x,q.y-c.y)<R+20)t=q;if(!t)continue;b.cd=1.1;b.in.pie-=.25*am;addFl('pie',-.25*am);
      FX.push({k:'p',x:c.x,y:c.y-42,X:t.x+(t.vx||0)*.4,Y:t.y+(t.vy||0)*.4,t:0,d:.4});if(t.j!==undefined)hitNest(t.j,2.5);else hurt(t,6.5,'pie');snd(210,.04)}
    else if(b.t==='arpon'){if(!(b.in.met>=.34))continue;b.ef=1;if(b.cd>0)continue;const t=aim(c,R,(e,q)=>-e.hp-(ENM[e.k].fly?60:0)-(e.k==='es'?50:0)+q*.05);if(!t){b.cd=.2;continue}b.cd=2.4;b.in.met-=.34*am;addFl('met',-.34*am);
      FX.push({k:'a',x:c.x+10,y:c.y-30,X:t.x,Y:t.y-6,t:0,d:.5});hurt(t,26,'met');t.pe=0;if(t.k!=='ma'){const q=Math.hypot(c.x-t.x,c.y-t.y)||1,k=Math.min(26,q*.4);t.x+=(c.x-t.x)/q*k;t.y+=(c.y-t.y)/q*k;t.sf=Math.max(t.sf||0,.5)}snd(170,.09)}
    else if(b.t==='chorro'){if(!(b.in.agu>=.2))continue;b.ef=1;if(b.cd>0)continue;const t=aim(c,R,(e,q)=>q-(e.pe?120:0)+(e.we>2?25:0));if(!t){b.cd=.2;continue}b.cd=.4;b.in.agu-=.18*am;addFl('agu',-.18*am);
      FX.push({k:'w',x:c.x+15,y:c.y-33,X:t.x+t.vx*.3,Y:t.y+t.vy*.3-3,t:0,d:.45});for(const e of G.en){if(e.ug||Math.hypot(e.x-t.x,e.y-t.y)>30)continue;const q=Math.hypot(e.x-c.x,e.y-c.y)||1,k=e.k==='ma'?0:e.k==='co'?2:6;e.x+=(e.x-c.x)/q*k;e.y+=(e.y-c.y)/q*k;e.we=4;e.sl=Math.max(e.sl,.7);e.pe=0;hurt(e,1.3,'agu')}snd(520,.02)}
    else if(b.t==='esporas'){if(!(b.in.agu>=.2))continue;b.ef=1;if(b.cd>0)continue;b.cd=1;let n=0;for(const e of G.en)if(!e.ug&&Math.hypot(e.x-c.x,e.y-c.y)<R){hurt(e,3.4,'esp');e.sl=Math.max(e.sl,1.3);e.na=Math.max(e.na||0,2);if(e.pe){e.pe=0;e.tg=0;e.sf=1}n++}if(n){b.in.agu-=.14*am;addFl('agu',-.14*am);FX.push({k:'g',x:c.x,y:c.y,R,t:0,d:1.5});if(Math.random()<.3)snd(240,.12)}}
    else if(b.t==='rail'){if(er<.4||!(b.in.pie>=.5))continue;b.ef=1;if(b.cd>0)continue;const t=aim(c,R,(e,q)=>-Math.min(e.hp,90)-G.en.filter(o=>!o.ug&&Math.hypot(o.x-e.x,o.y-e.y)<34).length*9+q*.03);if(!t){b.cd=.25;continue}b.cd=3;b.in.pie-=.5*am;addFl('pie',-.5*am);
      FX.push({k:'r',x:c.x+14,y:c.y-38,X:t.x,Y:t.y-4,t:0,d:.5});for(const e of G.en)if(!e.ug&&Math.hypot(e.x-t.x,e.y-t.y)<34){hurt(e,e===t?25*er:15*er,'met');e.pe=0;e.sf=Math.max(e.sf||0,.35)}snd(120,.16)}
    else if(b.t==='bobina'){if(er<.4)continue;b.ef=1;if(b.cd>0)continue;let t=aim(c,R,(e,q)=>q-(e.we>0?90:0));if(!t){b.cd=.2;continue}b.cd=1.5;const p=[[c.x,c.y-46]],hit=[];let n=11*er;
      while(t&&hit.length<6){hit.push(t);p.push([t.x,t.y-5]);hurt(t,n,'ele');n*=.84;let bd=62,u=null;for(const e of G.en){if(e.ug||e.hp<=0||hit.includes(e))continue;const q=Math.hypot(e.x-t.x,e.y-t.y)*(e.we>0?.6:1);if(q<bd){bd=q;u=e}}t=u}FX.push({k:'z',p,t:0,d:.32});snd(880,.05)}
    else{if(er<.4)continue;b.ef=1;if(b.cd>0)continue;let n=0;for(const e of G.en)if(Math.hypot(e.x-c.x,e.y-c.y)<R){hurt(e,4.5*er,'son');e.sl=1.6;e.na=5;if(e.ug){e.ug=0;e.sf=2.4;FX.push({k:'t',x:e.x,y:e.y,t:0,d:.8})}if(e.pe){e.pe=0;e.tg=0;e.sf=1.4}n=1}for(const q of nst)if(Math.hypot(q.x-c.x,q.y-c.y)<R+20){hitNest(q.j,7*er);n=1}if(n){b.cd=1.7;FX.push({k:'c',x:c.x,y:c.y,R,t:0,d:.9});snd(392,.25)}else b.cd=.3}}
}
function fallen(){
  for(const e of G.en)if(e.hp<=0){FX.push({k:'d',x:e.x,y:e.y,t:0,d:e.k==='ma'?1:.5,s:e.k==='ma'?4:e.k==='ab'||e.k==='ve'?1:2});if(e.lo){give(e.lo[0],e.lo[1]);toast('Carga recuperada')}
    if(e.k==='ma'){give('amb',20);G.sab+=40;G.mad=(G.mad||0)+1;snd(660,.8);log('Cae una Madrépora. Deja 20 de ámbar.');toast('La Madrépora ha caído: +20 ámbar, +40 saber')}}
  G.en=G.en.filter(e=>e.hp>0&&e.l>0&&!e.gone);if(foe&&!G.en.includes(foe))foe=null;
  if(!G.en.length&&!(G.sq&&G.sq.length)&&G.at){G.at=0;G.wok++;const br=G.bs.filter(b=>b.brk).length,r=[];if(br)r.push(`${br} ${br>1?'edificios averiados':'edificio averiado'}`);if(G.rob)r.push('se llevaron parte de la carga');toast(r.length?`Ataque rechazado: ${r.join(' y ')}`:'Ataque rechazado sin daños');log(`Ataque ${G.wv} de la Costra rechazado${G.wl_&&WAV[G.wl_]?` (${WAV[G.wl_].n.toLowerCase()})`:''}.`);snd(660,.4)}
}
const noAt=()=>G.peace||perk('cal')>8;/* sin ataques: por ajuste o porque la Costra ya no está sola */
function threats(dt,pop){
  if(!G.sn)G.sn=G.wv>0?['ab',...(G.wv>3?['ve','co']:[])]:[];
  if(!noAt()&&alive().length){
    if(G.wT<0){if(G.era>=3&&pop>=38&&!cur){G.wT=260;log('Llega una nube de polvo gris desde la Costra.');ask('Algo se mueve en la tierra gris','Desde la costa habéis visto polvo gris levantarse muy lejos, al oeste. Los velha tenían un nombre para eso: la Costra, coral que enfermó y olvidó cómo cantar. Se mueve hacia el calor. Tardará unos minutos en llegar.',[['Prepararse','Mira las grietas de la costa: solo pueden salir por ahí. En Construir > Defensa verás qué viene',()=>{}],['No quiero ataques','Se pueden volver a activar en Menú',()=>{G.peace=1}]])}}
    else{G.gT=(G.gT||0)-dt;if(G.gT<=0){G.gT=4;rifts()}const a=G.wT;G.wT-=dt;const wn=60+30*G.sat;/* los satélites ven venir los ataques */if(a>wn&&G.wT<=wn){G.wd=pickWave();G.wk=planWave();toast(`${WAV[G.wk].n} en ${G.sat?wn+' segundos':'un minuto'} por ${G.wg&&G.wg.length>1?'dos grietas':'la grieta del '+dirOf({i:(G.wg||[G.home])[0]})}. ${WAV[G.wk].x}`,1);snd(130,.6)}
      if(G.wT<=0){const p=G.wd&&G.wg?G.wd:pickWave();if(!G.wk)G.wk=planWave();G.wv++;G.wT=230+Math.random()*70;G.wd=null;if(p)spawn();G.wl_=G.wk;G.wk=''}}}
  for(const b of G.bs)if(b.mu>0)b.mu-=dt;
  out1(dt);if(G.en.length)creatures(dt);
  helpers(dt);defend(dt);
  if(G.en.length)fallen();
  /* drones: reparan aunque haya ataque */
  if(G.dr>0){G.dt=(G.dt||0)-dt;if(G.dt<=0){G.dt=4;let n=G.dr*2;for(const b of G.bs){if(n<1)break;if(b.brk&&pay(cure())){fixB(b);const c=ctr(b);FX.push({k:'u',x:c.x-20,y:c.y-20,w:40,h:40,t:0,d:.6});n--}}for(const b of G.bs)if(!b.brk&&b.hp!==undefined){b.hp+=5;if(b.hp>=hpM(b))delete b.hp}}}
  /* murallas y reparación */
  const calm=!G.en.length&&!(G.sq&&G.sq.length);if(calm)for(const i of WS)if(H[i].wall<WHP)H[i].wall=Math.min(WHP,H[i].wall+dt*2);
  G.rp=(G.rp||0)-dt;if(G.rp<=0){G.rp=3;if(calm){for(const b of G.bs)if(!b.brk&&b.hp!==undefined){b.hp+=6;if(b.hp>=hpM(b))delete b.hp}if(tec('cuadri')&&!G.dr){const b=G.bs.find(b=>b.brk);if(b&&pay(cure()))fixB(b)}}}
}
const fixB=b=>{b.brk=0;if(b.t==='reactor'){b.ht=0;b.stp=0}delete b.hp;ver++};
function hitNest(j,n){if(G.ne[j]<=0)return;G.ne[j]=Math.max(0,G.ne[j]-n);if(G.ne[j]>0)return;const l=alive().length;G.eq=clamp(G.eq+6,0,100);snd(880,.8);log('Un nido de la Costra vuelve a florecer.');
  if(l){const g=(G.gr||[]).filter(g=>g.j===j);toast(`Nido curado${g.length?`: se cierra la grieta del ${dirOf(g[0])}`:''}. ${l>1?'Quedan '+l:'Queda uno'}`);if(G.wg&&G.wg.some(i=>g.some(o=>o.i===i))){G.wg=null;G.wd=pickWave()}}else{G.en=[];G.sq=[];G.wd=null;G.wk='';ask('La Costra se calla','El último nido se abre como una flor y la nota que sale es la misma que la del bosque. La tierra gris no era un enemigo: era un coral que se había quedado solo. Ya no habrá más ataques.',[['Escuchar','Equilibrio +10',()=>{G.eq=clamp(G.eq+10,0,100)}]])}}
/* ---------- Energía ---------- */
const SOL=[1,1.35,1,.12];/* placas según la estación */
const extraE=()=>{const x=G.ene[0]-G.ene[1];return x>0?Math.min(.25,x/160):0};/* lo que sobra empuja a la industria */
/* Reactor. b.ht: temperatura de 0 a 100. b.stp: parada automática. b.mx: a máxima potencia, sin parada automática.
   Mientras funciona gasta mena y agua; con agua se queda templado, sin ella sube hasta fundirse. */
const RW=b=>(b.mx?22:12)*(tec('frio')?.58:1)*(bonB(b).m>1?.75:1);/* agua por minuto */
const hotR=()=>G.bs.find(b=>b.t==='reactor'&&!b.brk&&b.ht>=55);
const near1=(b,r)=>{const c=ctr(b);return G.bs.filter(o=>o!==b&&o.t!=='nave'&&!o.bt&&!o.brk&&dist(ctr(o),c)<=r).sort((p,q)=>dist(ctr(p),c)-dist(ctr(q),c))};
function reactor(b,dt){
  const h0=b.ht=b.ht||0,wt=RW(b)*dt/60,wet=(b.in.agu||0)>=wt;b.ef=b.pw=0;
  if(b.stp&&h0<=25&&(b.in.agu||0)>=8){b.stp=0;toast('Reactor frío: vuelve a funcionar')}
  const on=!b.brk&&!b.off&&!b.stp&&b.w>0&&b.in.men>0;
  if(on){const p=b.w/needW(b)*(b.mx?1.5:1);b.pw=p;b.ef=1;const m=(b.mx?3:2)*dt/60;b.in.men=Math.max(0,b.in.men-m);addFl('men',-m)}
  if(on&&!wet)b.ht=h0+(b.mx?1.7:1.1)*dt;
  else if(on){b.in.agu-=wt;addFl('agu',-wt);const g=b.mx?42:22;b.ht=h0>g?Math.max(g,h0-2.5*dt):Math.min(g,h0+.8*dt)}
  else{const k=h0>5&&(b.in.agu||0)>=wt*.5;if(k){b.in.agu-=wt*.5;addFl('agu',-wt*.5)}b.ht=Math.max(0,h0-(k?2.2:.6)*dt)}
  if(h0<55&&b.ht>=55)toast('El reactor se calienta: le falta agua',1);
  if(!b.mx&&b.ht>=75&&on){b.stp=1;log('El reactor se paró solo al calentarse.');toast('Parada automática del reactor: llévale agua',1);snd(150,.5)}
  if(b.mx&&h0<85&&b.ht>=85){toast('Reactor a punto de fundirse',1);snd(110,.9)}
  if(b.ht>=100){b.ht=60;b.brk=1;b.mx=0;b.pw=0;b.in.men=0;ver++;G.eq=clamp(G.eq-15,0,100);const l=near1(b,11).slice(0,3);for(const o of l)o.brk=1;const c=ctr(b);FX.push({k:'b',x:c.x,y:c.y,t:0,d:1.6});snd(60,1.2);log('El reactor se fundió por falta de agua.');
    ask('El reactor se ha fundido',`Se quedó sin agua y el núcleo reventó la cubierta. ${l.length?`También ha dañado ${l.length===1?'un edificio cercano':l.length+' edificios cercanos'}. `:''}El coral de alrededor se ha puesto blanco.`,[['Seguir','Equilibrio −15. Asegura el agua antes de repararlo',()=>{}]])}
}
/* ---------- Expediciones ----------
   e.f va de 0 a 1: la primera mitad es la ida. La nave abre la niebla por donde pasa. */
const exPos=(e,f=e.f)=>{const a=ctr(byId[H[G.home].b]),b=H[e.i],k=clamp(f<.5?f*2:2-f*2,0,1);return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,gx:a.gx+(b.gx-a.gx)*k,gy:a.gy+(b.gy-a.gy)*k}};
const SEE=()=>tec('carto')?11:8;
function voyage(e,dt){
  const f0=e.f;e.f=Math.min(1,f0+dt/e.d);
  if(!e.m){const p=exPos(e,Math.min(.5,e.f)),l=e.p;if(!l||Math.hypot(p.gx-l[0],p.gy-l[1])>=1.5){e.p=[p.gx,p.gy];e.c=(e.c||0)+reveal(p,SEE(),1)}
    if(e.f>=.5){e.m=1;arrive(e)}}
}
/* ---------- Ocio, salud, IA y espacio ----------
   Los servicios (ocio, clínicas, núcleo, drones y cosmódromo) funcionan si tienen gente, energía y lo que gastan. */
const FUNV=[0,0,6,11,15,18,20,22];/* ánimo según cuántos tipos de ocio distintos hay cerca de casa */
function serve(b,d,er,dt){
  let go=(!needW(b)||b.w>0)&&!(d.en<0&&er<.6);if(d.use)for(const g in d.use)if(!(b.in[g]>0))go=false;
  if(d.ship&&b.job){const n=bigNeed(b);let a=0,c=0;for(const g in n){a+=Math.min(n[g],b.in[g]||0);c+=n[g]}b.pr=c?a/c:0}
  b.ef=go?wrk(b):0;if(go&&d.use)for(const g in d.use){const u=d.use[g]*dt/60;b.in[g]=Math.max(0,b.in[g]-u);addFl(g,-u)}}
const extS=()=>4*G.sat+(G.bs.some(b=>b.t==='museo'&&b.ef>0)?2*G.ruins.length*G.bs.filter(b=>b.t==='museo'&&b.ef>0).length:0);/* saber de satélites y museos */
/* una vez por segundo: qué ocio y qué médicos tiene cada hogar a mano, y cómo van los enfermos */
let crT=0;function care(dt){crT-=dt;if(crT>0)return;crT=1;
  const J=[],K=[];for(const b of G.bs){const d=B[b.t];if(b.bt||b.brk)continue;if(d.joy&&(!d.fun||b.ef>0))J.push([ctr(b),d.joy,b.t]);if(d.cu&&b.ef>0)K.push([ctr(b),d.cure,d.cu])}
  const hs=G.bs.filter(b=>b.t==='hogar'&&!b.bt&&!b.brk),gen=tec('gen')?2:1;
  for(const b of G.bs){if(!B[b.t].home||b.bt)continue;const c=ctr(b),s=new Set();for(const q of J)if(dist(q[0],c)<=q[1])s.add(q[2]);let v=0;for(const q of K)if(q[2]>v&&dist(q[0],c)<=q[1])v=q[2];b.jk=s.size;b.jy=s.size?1:0;b.cv=v;b.im=Math.max(0,(b.im||0)-1)}
  let was=0,now=0;for(const b of hs){if(!(b.ill>0))continue;was=1;const v=b.cv||0;b.ill-=[.9,2.8,6][v]*gen;b.pop=Math.max(1,b.pop-[.014,.004,0][v]);
    if(Math.random()<[.013,.006,.0015][v]*(1.35-G.sal/100)){const c=ctr(b);let n=null,m=15;for(const o of hs){if(o.ill>0||o.im>0||o.pop<1)continue;const q=dist(ctr(o),c);if(q<m){m=q;n=o}}if(n)n.ill=100}
    if(b.ill<=0){b.ill=0;b.im=160}else now=1}
  if(was&&!now&&!hs.some(b=>b.ill>0)){toast('El brote ha pasado');log('El brote ha pasado.')}}
function sicken(n){const l=G.bs.filter(b=>b.t==='hogar'&&!b.bt&&!b.brk&&b.pop>=2&&!(b.ill>0)&&!(b.im>0)).map(b=>[Math.random()+(b.cv||0)*.45,b]).sort((a,b)=>a[0]-b[0]).slice(0,n);for(const[,b]of l)b.ill=100;return l.length}
/* salud de 0 a 100. Con poca salud los brotes llegan antes y se contagian más */
function health(dt,pop,cov,ok,frio,pol){
  const bn=G.bs.some(b=>b.t==='banos'&&b.ef>0)?6:0;G.salt=clamp(60+30*cov+bn+(tec('gen')?10:0)+perk('sal')+(RZ?RZ.sal:0)+(G.eq-60)*.1-20*(1-ok)-14*frio-Math.min(16,pol*.16)-Math.min(16,pop*.07),0,100);G.sal+=(G.salt-G.sal)*Math.min(1,dt*.02);
  if(pop<30||G.era<2)return;G.epT-=dt;if(G.epT>0)return;G.epT=150+G.sal*3.2+Math.random()*90;const n=sicken(G.sal<45?2:1);
  if(n){log('Brote de fiebre gris.');toast(has('clinica')+has('hospital')?'Brote de fiebre gris: las clínicas ya atienden':tec('higiene')?'Brote de fiebre gris: hace falta una clínica cerca':'Brote de fiebre gris. Con Higiene podréis abrir clínicas',1);snd(180,.4)}}
/* fiesta: comida y tela a cambio de buen ánimo */
const FIE={com:40,tel:5};function party(){if(G.fiT>0||!pay(FIE))return;G.fiT=240;mood(14);log('Fiesta en la colonia.');toast('¡Fiesta! El ánimo sube un rato');const l=G.bs.filter(b=>B[b.t].joy&&!b.bt&&!b.brk);if(!l.length)l.push(byId[H[G.home].b]);for(let i=0;i<22;i++){const c=ctr(l[i%l.length]);FX.push({k:'f',x:c.x+(Math.random()-.5)*70,y:c.y-40-Math.random()*50,t:-i*.42-Math.random()*.3,d:1.5,c:i%5})}for(let i=0;i<5;i++)setTimeout(()=>snd(300+i*90,.15),i*420)}
/* gestor autónomo: hace lo que haría una persona atenta */
const stew=()=>tec('gestor')&&G.ia>0;
let swT=0;function steward(dt){swT-=dt;if(swT>0||!stew())return;swT=6;
  for(const b of G.bs)if(b.t==='reactor'&&b.mx&&b.ht>55){b.mx=0;toast('El gestor baja el reactor a modo seguro')}
  const h=G.bs.find(b=>b.t==='hogar'&&!b.bt&&!b.brk&&b.lv<2&&tec(b.lv?'domo':'tejido'));if(h){const c=upCost(h.lv);if(Object.keys(c).every(g=>tot(g)>=c[g]*2)&&pay(c)){h.lv++;built(h)}}}
/* ---------- Colonia autónoma ----------
   Si todo esto se cumple durante un minuto, la colonia se basta sola: se puede fundar en otro planeta y seguirá viva sin vosotros. */
const dfN=()=>G.bs.filter(b=>B[b.t].rg&&b.ef>0).length;
function selfOK(){const n=dfN(),q=noAt()||!alive().length;return[
  ['Comida y agua para todos',(G.okS||0)>.97&&tot('com')>=60&&tot('agu')>=40,'Guarda al menos 60 de comida y 40 de agua'],
  ['Energía de sobra',G.ene[1]>0&&G.ene[0]>=G.ene[1],`Produces ${nf(G.ene[0])} y se necesitan ${Math.ceil(G.ene[1])}`],
  ['Gente sana y contenta',G.mood>=60&&G.sal>=55,`Ánimo ${nf(G.mood)} de 60, salud ${nf(G.sal)} de 55`],
  ['Se repara sola',G.dr>0,'Un hangar de drones en marcha, con un núcleo de IA'],
  ['Se defiende sola',q||cent()&&n>=6,tec('centi')?`${n} de 6 defensas activas con centinelas`:'Aprende Centinelas y ten 6 defensas activas'],
  ['Se gobierna sola',stew(),tec('gestor')?'El núcleo de IA está parado':'Aprende Gestor autónomo']]}
let alT=0;function alone(dt,pop){
  if(G.fiT>0)G.fiT-=dt;steward(dt);far_(dt);
  alT-=dt;if(alT<=0){alT=1;const ok=selfOK().every(q=>q[1]);G.auT=clamp(G.auT+(ok?1:-1),0,60);
    if(!G.auto&&G.auT>=60){G.auto=1;log(`${PL().n} ya se basta sola.`);snd(740,.9);ask('Ya no nos necesita',`${pop} personas, y hoy nadie ha tenido que dar una orden. La colonia come, se cura, se repara y se defiende sola. Desde ahora solo llamará si hay un accidente o un ataque que nadie esperaba.`,[['Mirar hacia arriba','Aleja el mapa del todo para ver el sistema y elegir otro planeta',()=>{}]])}
    else if(G.auto&&G.auT<=0){G.auto=0;toast(`${PL().n} ha dejado de ser autónoma: mira qué falta en Pueblo`,1)}}
  if(G.auto&&!cur&&!VI){G.inT-=dt;if(G.inT<=0){G.inT=280+Math.random()*240;trouble(pickInc(G))}}}
/* ---------- Imprevistos: lo único por lo que llama una colonia autónoma ----------
   Cada opción es una lista de efectos, para poder aplicarlos también a una colonia que no se está viendo. */
const INC={
fue:{t:'Fuego en la industria',x:'Arde un taller y el viento empuja las chispas hacia los almacenes.',o:[['Mandar los drones con agua','−30 agua, un edificio averiado',{agu:-30,brk:1}],['Aislar la zona y esperar','Cuatro edificios averiados',{brk:4}]]},
met:{t:'Lluvia de piedras',x:'Un cometa se ha roto cerca del planeta y los trozos caen sobre la colonia.',o:[['Todos a cubierto','Dos edificios averiados, ánimo −4',{brk:2,mood:-4}],['Salir a recoger el mineral','+30 mena, cuatro edificios averiados',{men:30,brk:4}]]},
bro:{t:'Una fiebre desconocida',x:'Los médicos no la habían visto nunca. No responde a nada de lo que tienen.',o:[['Buscar una cura','−40 saber, −10 tela',{sab:-40,tel:-10}],['Cuarentena','Tres hogares enfermos, ánimo −6',{ill:3,mood:-6}]]},
cer:{t:'El núcleo ha tomado una decisión',x:'La IA ha cerrado los huertos porque, según sus cuentas, sobraba comida. No sobraba.',o:[['Explicarle por qué se equivoca','−40 saber',{sab:-40}],['Que lo aprenda sola','−50 comida, ánimo −6',{com:-50,mood:-6}]]},
esc:{t:'Escape en los depósitos',x:'Una junta ha cedido y el suelo de alrededor empieza a oler a metal.',o:[['Quemar lo que sale','−20 combustible',{cbl:-20}],['Taparlo a mano','Equilibrio −8, dos edificios averiados',{eq:-8,brk:2}]]},
ata:{t:'Ataque inesperado',x:'Las criaturas han salido sin aviso, y son más que otras veces.'}};
const JOBS={
sat:{n:'Satélite',d:'Abre niebla, da 4 de saber por minuto y avisa 30 segundos antes de cada ataque. Hasta cuatro.',need:{met:14,cir:8,cbl:14},tech:'satel'},
col:{n:'Nave colonia',d:'Lleva a 12 personas a fundar en otro planeta.',need:{mod:12,cbl:36,com:60,tel:12},tech:'colon'},
sup:{n:'Nave de suministros',d:'Comida, fibra, piedra y metal para otra colonia.',need:{cbl:18,com:50,fib:40,pie:40,met:24},tech:'colon'},
son:{n:'Sonda interestelar',d:'Visita una estrella cartografiada y cuenta qué hay.',need:{met:10,cir:8,cbl:20},tech:'sonda'},
min:{n:'Plataforma minera',d:'Trabaja sola en un yacimiento de otra estrella y envía recursos cada minuto.',need:{met:36,mod:4,cir:8,cbl:28},tech:'astro'},
ani:{n:'Anillo de pliegue',d:'Se queda junto a vuestra estrella. Doble de alcance y naves tres veces más rápidas. Solo hace falta uno.',need:{met:44,mod:12,cir:18,vid:18},tech:'plieg'},
arc:{n:'Nave arca',d:'Lleva a 12 personas a un planeta de otra estrella.',need:{mod:16,cbl:48,com:80,tel:16,cir:8},tech:'arca'},
/* naves de la flota: nv es el casco, md los puntos de mando que ocupa */
nv_corbeta:{nv:'corbeta',md:1,n:'Corbeta',d:'La más rápida. A las armas pesadas les cuesta acertarle.',need:{mod:2,met:14,cir:4,cbl:10},tech:'flota'},
nv_fragata:{nv:'fragata',md:2,n:'Fragata',d:'Sirve para todo. La base de cualquier flota.',need:{mod:4,met:24,cir:6,cbl:16},tech:'flota'},
nv_escolta:{nv:'escolta',md:2,n:'Portacazas ligero',d:'Cuatro bahías de cazas en una nave pequeña.',need:{mod:4,met:22,cir:10,cbl:16},tech:'flota'},
nv_destructor:{nv:'destructor',md:3,n:'Destructor',d:'La nave más pequeña con un arma pesada.',need:{mod:6,met:36,cir:10,cbl:24},tech:'flota'},
nv_portanaves:{nv:'portanaves',md:3,n:'Portanaves',d:'Ocho bahías de cazas y poco más. Necesita compañía.',need:{mod:8,met:44,cir:16,cbl:30},tech:'flota'},
nv_crucero:{nv:'crucero',md:4,n:'Crucero',d:'Dos armas pesadas, buen aguante y dos bahías.',need:{mod:10,met:56,cir:16,cbl:36},tech:'flota'},
nv_convoy:{nv:'colonia',n:'Convoy de colonos',d:'Cisterna, carguero y nave colonia, con gente a bordo. Si acompaña a la flota y llega entero al final, fundáis en otra estrella.',need:{mod:10,met:26,cbl:40,com:60,tel:12},tech:'flota'}};
const NVS={corbeta:{n:'Corbeta',md:1},fragata:{n:'Fragata',md:2},escolta:{n:'Portacazas ligero',md:2},destructor:{n:'Destructor',md:3},portanaves:{n:'Portanaves',md:3},crucero:{n:'Crucero',md:4},asalto:{n:'Crucero de asalto',md:5},acorazado:{n:'Acorazado',md:6},nodriza:{n:'Nodriza',md:8},titan:{n:'Titán',md:9},soberano:{n:'Soberano',md:12},rapaz:{n:'Rapaz',md:2},dinamo:{n:'Dinamo',md:3},ninfa:{n:'Ninfa',md:4},prisma:{n:'Prisma',md:4},coloso:{n:'Coloso',md:6}},HNG=12,MDO=6;
const needK=k=>{const n=JOBS[k].need,o={},f=(civ('ciel')?.75:1)*(civ('raiz')&&(k==='col'||k==='arc')?.75:1)*(tec('semi')&&(k==='col'||k==='arc'||k==='nv_convoy')?.7:1)*(tec('forja')&&(['sat','son','min','ani'].includes(k)||JOBS[k].nv&&k!=='nv_convoy')?.7:1);for(const g in n)o[g]=Math.ceil(n[g]*f);return o},PK=['col','sup','arc'],tgt=j=>PK.includes(j.k)?PLN[j.to].n:j.k==='son'||j.k==='min'?SIS[j.to].n:'';
const pickInc=S=>{const l=['fue','met','bro','cer','esc'];if(!S.peace&&perk('cal')<9&&S.ne.some(n=>n>0)&&S.gr&&S.gr.length)l.push('ata','ata','ata');return l[Math.floor(Math.random()*l.length)]};
function fxHere(e){for(const k in e){const v=e[k];if(k==='brk'){const l=G.bs.filter(b=>b.t!=='nave'&&b.t!=='espira'&&!b.bt&&!b.brk);for(let i=0;i<v&&l.length;i++)l.splice(Math.floor(Math.random()*l.length),1)[0].brk=1;ver++}else if(k==='ill')sicken(v);else if(k==='mood')mood(v);else if(k==='sab')G.sab=Math.max(0,G.sab+v);else if(k==='eq')G.eq=clamp(G.eq+v,0,100);else give(k,v)}}
/* en la colonia que se está viendo */
function trouble(k){const q=INC[k];if(k==='ata'){if(!surprise())trouble('fue');return}snd(150,.6);log(`${q.t}.`);ask(q.t,q.x,q.o.map(o=>[o[0],o[1],()=>{fxHere(o[2]);log(`${q.t}: ${o[0].toLowerCase()}.`)}]))}
function surprise(){if(noAt()||!(G.wT>=0)||!alive().length||G.en.length||G.sq&&G.sq.length)return false;rifts();if(!openG().length||!pickWave())return false;G.wv++;G.wk=planWave();G.wd=null;spawn();G.wl_=G.wk;G.wk='';G.wT=Math.max(G.wT,150);toast('Ataque inesperado: han salido sin aviso',1);log('Ataque inesperado de la Costra.');return true}
/* ---------- Las demás colonias ----------
   SY[planeta]={s: partida, au: autónoma, aw: segundos desde que os fuisteis, nx: hasta el próximo imprevisto, al: aviso pendiente}.
   Las que no son autónomas se quedan en pausa hasta que volváis. */
const rTot=(S,g)=>S.bs.reduce((a,b)=>a+(B[b.t].store?b.out[g]||0:0),0);
const rGive=(S,g,n)=>{const l=S.bs.filter(b=>B[b.t].store&&!b.bt);for(const b of l){if(n>=0){const k=Math.min(n,Math.max(0,quota(b,g)*1.4-(b.out[g]||0)));b.out[g]=(b.out[g]||0)+k;n-=k}else{const k=Math.min(-n,b.out[g]||0);b.out[g]=(b.out[g]||0)-k;n+=k}}};
function fxFar(S,e){for(const k in e){const v=e[k];if(k==='brk'){const l=S.bs.filter(b=>b.t!=='nave'&&b.t!=='espira'&&!b.bt&&!b.brk);for(let i=0;i<v&&l.length;i++)l.splice(Math.floor(Math.random()*l.length),1)[0].brk=1}else if(k==='ill'){let n=v;for(const b of S.bs)if(n>0&&b.t==='hogar'&&b.pop>2){b.ill=100;n--}}else if(k==='mood'){S.mv=v;S.mt=90}else if(k==='sab')G.sab=Math.max(0,G.sab+v);else if(k==='eq')S.eq=clamp(S.eq+v,0,100);else rGive(S,k,v)}}
/* la colonia se defiende sin vosotros: cuantas más defensas, menos daños */
function selfDef(S){const n=S.bs.filter(b=>B[b.t].rg&&!b.brk&&!b.bt).length,v=clamp(Math.round((6+Math.min(30,S.wv||0)*.9-n*1.3)/2+Math.random()*2),0,8);S.wv=(S.wv||0)+1;S.wok=(S.wok||0)+1;fxFar(S,{brk:v});return v}
function settle(p,j){const c=SY[p],q=c&&c.al&&INC[c.al.k];if(!q)return;const nmP=PLN[p].n;if(c.al.k==='ata'){const v=selfDef(c.s);toast(`${nmP} rechaza el ataque${v?` con ${v} ${v>1?'edificios averiados':'edificio averiado'}`:' sin daños'}`,v>3);log(`${nmP} se defendió sola.`)}else{const o=q.o[j];fxFar(c.s,o[2]);log(`${nmP}. ${q.t}: ${o[0].toLowerCase()}.`);toast(`${nmP}: ${o[0].toLowerCase()}`)}c.al=null}
function far_(dt){galTick(dt);
  for(const p in SY){const c=SY[p];if(!c.s||!c.au)continue;c.aw+=dt;
    if(c.al){c.al.t-=dt;if(c.al.t<=0)settle(p,1)}
    else{c.nx-=dt;if(c.nx<=0){c.nx=280+Math.random()*260;c.al={k:pickInc(c.s),t:120};toast(`${PLN[p].n}: ${INC[c.al.k].t.toLowerCase()}`,1);snd(150,.6);sysUi(1)}}}
  /* cada minuto llegan los envíos de otras colonias, plataformas y pactos: hace falta un cosmódromo */
  if(G.bs.some(b=>b.t==='cosmo'&&!b.bt&&!b.brk)){G.exT-=dt;if(G.exT<=0){G.exT=60;let n=0;const put_=e=>{for(const g in e){n=1;if(g==='sab')G.sab+=e[g];else{give(g,e[g]);addFl(g,e[g])}}};if(tec('comer'))for(const p in SY)if(SY[p].au)put_(PLN[p].ex);put_(galEx());if(n)LZ.push({k:'dn',t:0})}}}
/* lo que ha pasado en una colonia autónoma mientras no mirabais */
function advance(c){const S=c.s;if(!c.au||!(c.aw>0))return S;const m=c.aw/60;S.t+=c.aw;if(S.fl0)for(const g in GD){const q=S.bs.filter(b=>B[b.t].store).reduce((a,b)=>a+quota(b,g),0),n=rTot(S,g),x=clamp(n+(S.fl0[g]||0)*m,Math.min(n,q*.3),Math.max(n,q*.9));rGive(S,g,x-n)}
  for(const g of['com','agu']){const n=rTot(S,g),q=g==='com'?90:70;if(n<q)rGive(S,g,q-n)}
  for(const b of S.bs){if(b.bt)b.bt=Math.max(.1,b.bt-c.aw);if(b.brk&&c.aw>60){b.brk=0;delete b.hp}if(b.ill&&c.aw>60)b.ill=0;if(b.t==='hogar'&&!b.bt&&c.aw>120)b.pop=Math.max(b.pop,B.hogar.home[b.lv]*.95)}
  if(S.wT>0)S.wT=Math.max(70,S.wT-c.aw%200);S.en=[];S.sq=[];S.wg=null;S.wd=null;S.wk='';S.at=0;S.st=0;S.inT=Math.max(200,S.inT||0);return S}
/* cambia de colonia. inc: imprevisto que os lleva allí */
function goTo(p,inc){const c=SY[p];if(!c)return;const from=G.pid,x={pid:p,tech:G.tech,civ:G.civ,sab:G.sab,snd:G.snd,fr:from,era:G.era,rz:G.rz},o=saveObj();delete o.sy;delete o.ga;SY[from]={s:JSON.parse(JSON.stringify(o)),au:G.auto?1:0,nx:260+Math.random()*200,aw:0,al:null,pop:popN()};delete SY[p];
  if(c.nw)start(c.sd,null,x);else{const S=advance(c);S.tech=[...new Set([...S.tech,...x.tech])];S.civ=[...new Set([...S.civ,...x.civ])];S.sab=x.sab;S.era=Math.max(S.era,x.era,5);S.snd=x.snd;S.pid=p;S.rz=x.rz;start(0,S,1)}
  if(inc==='ata'){if(!surprise())toast('Falsa alarma')}else if(inc)trouble(inc)}
/* ---------- Cosmódromo ---------- */
const LZ=[];/* despegues y aterrizajes en curso: solo se ven, el efecto ya está aplicado */
const jobOK=k=>tec(JOBS[k].tech)&&!(k==='nv_convoy'?GA.cv>2:JOBS[k].nv&&GA.fl.length>=HNG)&&!(k==='sat'&&G.sat>=4)&&!(k==='ani'&&GA.an);
/* qué impide un viaje entre estrellas, antes de pensar en las piezas */
function noGo(k,to){if(k==='son'){if(gst(to)>1)return'Ya la habéis visitado';if(!gst(to))return'Falta cartografiarla';if(to===SCO&&ecoN()<ECO)return'Faltan ecos para encontrar el camino'}if(k==='min'&&(gst(to)<2||GA.mi.includes(to)||SIS[to].c?.k!=='mina'))return'Ahí no hay nada que extraer';const q=k==='arc'?sidOf(to):to;if(GA.sh.some(f=>f.k===k&&f.to===to))return'Ya hay una nave en camino';if(nearO(q)[0]>rngS())return'Fuera del alcance de vuestras naves';return''}
function ready(b){if(!b.job||b.brk||b.bt||b.off)return'Parado';const n=bigNeed(b);for(const g in n)if((b.in[g]||0)<n[g])return'Faltan piezas';if(!b.w)return'Sin trabajadores';if(!(b.ef>0))return'Falta energía';const jk=b.job.k;if(jk==='son'||jk==='min'||jk==='arc'){const q=noGo(jk,b.job.to);if(q)return q}if(jk==='ani'&&GA.an)return'Ya tenéis un anillo';if(JOBS[jk].nv&&!jobOK(jk))return'No queda sitio en el hangar';if(jk==='nv_convoy'&&popN()<30)return'Hacen falta 30 habitantes';if(jk==='col'||jk==='arc'){if(Object.keys(SY).length>10)return'Ya cuidáis de doce colonias';if(SY[b.job.to]||b.job.to===G.pid)return'Ese planeta ya está ocupado';if(!G.auto)return'La colonia tiene que ser autónoma';if(popN()<40)return'Hacen falta 40 habitantes'}if(b.job.k==='sup'&&!(SY[b.job.to]&&SY[b.job.to].s))return'No hay nadie allí';return''}
/* despegue automático: cuando no falta nada, cuenta atrás de CDN segundos. b.mn: este cosmódromo espera a que lo pidan */
const CDN=5;function autoL(b,dt){if(VI)return;if(b.mn||!b.job||ready(b)){b.cn=0;return}if(!b.cn){b.cn=CDN;toast(`${JOBS[b.job.k].n} lista: despega en ${CDN} segundos`);snd(440,.3);return}b.cn-=dt;if(b.cn>.05)return;b.cn=0;launch(b,1)}
const lisTx=b=>b.mn?'Todo listo: falta que deis la orden.':`Todo listo: despega en ${Math.max(1,Math.ceil(b.cn||CDN))} s.`;
/* au: despega solo. No cambia de vista, para no interrumpir */
function launch(b,au){if(ready(b))return;const j=b.job,n=bigNeed(b);for(const g in n)b.in[g]=Math.max(0,(b.in[g]||0)-n[g]);b.job=null;b.pr=0;let to=-1;
  const crew=()=>{let k=12;for(const o of G.bs.filter(o=>o.t==='hogar').sort((p,q)=>q.pop-p.pop)){const m=Math.min(k,Math.floor(o.pop/2));o.pop-=m;k-=m;if(k<1)break}};
  if(j.k==='son'||j.k==='min'||j.k==='arc'){to=j.to;const q=j.k==='arc'?sidOf(to):to;if(j.k==='arc')crew();GA.sh.push({k:j.k,fr:nearO(q)[1],to,t:0,d:tSh(q)});log(j.k==='arc'?`Doce personas salen hacia ${PLN[to].n}, junto a ${SIS[q].n}.`:`${JOBS[j.k].n} hacia ${SIS[q].n}.`)}
  else if(j.k==='nv_convoy'){crew();GA.cv++;log('El convoy de colonos espera en órbita.')}
  else if(JOBS[j.k].nv){const q={h:JOBS[j.k].nv,f:'yo',n:nomN(),xp:0};GA.fl.push(q);log(`La ${q.n}, ${JOBS[j.k].n.toLowerCase()}, se une a la flota.`);if(au)toast(`La ${q.n} se une a la flota`)}
  else if(j.k==='ani'){GA.an=1;log('El anillo de pliegue se abre.')}
  else if(j.k==='sat'){G.sat++;log(`Satélite ${G.sat} en órbita.`);const l=H.filter(h=>h.fog&&(h.gx%8)===4&&(h.gy%8)===4);for(let i=0;i<4&&l.length;i++)reveal(l.splice(Math.floor(Math.random()*l.length),1)[0],30)}
  else if(j.k==='col'){crew();SY[j.to]={nw:1,sd:newSeed()};to=j.to;log(`Doce personas salen hacia ${PLN[to].n}.`)}
  else{for(const g in JOBS.sup.need)if(g!=='cbl')rGive(SY[j.to].s,g,JOBS.sup.need[g]);to=j.to;log(`Suministros para ${PLN[to].n}.`)}
  if(au)toast(`Despega: ${JOBS[j.k].n.toLowerCase()}${tgt(j)?` hacia ${tgt(j)}`:''}`);LZ.push({k:'up',b:b.id,t:0,j:j.k,to,au});snd(70,2.4);save();if(SYv)sysUi(1)}
const d_g=b=>B[b.t].gas;/* generadores propios de un pueblo: su energía depende de si tienen gente y lo que gastan */
function step(dt){
  dmTick(dt);const S0=season();G.t+=dt;const s=season(),sf=RZ?RZ.sf[s]:SEA[s].f;
  if(s!==S0){if(s===3){toast(!RZ?'Llega la Penumbra: los huertos casi paran':RZ.frio?'Llega la Penumbra: los frutales dan menos de la mitad':'Llega la Penumbra. A los torek no les importa');snd(150,.4)}if(s===0){log(`Empieza el año ${Math.floor(G.t/SL/4)+1} con ${popN()} habitantes.`);toast('Deshielo. Un año más en Velhara')}}
  if(!cold()&&cold(20)&&!cold(20-dt))toast('Quedan 20 segundos para la Penumbra',1);
  /* gente y trabajo */
  let pop=0;for(const b of G.bs)pop+=Math.floor(b.pop);
  let free=pop;const wk=G.bs.filter(b=>B[b.t].w&&!b.bt&&!b.off&&!b.brk);
  const PR={huerto:0,pozo:0,tala:1,cantera:2,invernadero:0};
  wk.sort((a,b)=>(b.hi||0)-(a.hi||0)||(PR[a.t]??3)-(PR[b.t]??3)||a.id-b.id);
  /* los enfermos no trabajan */{let q=0;for(const b of G.bs)if(b.ill>0)q+=b.pop*.6;G.sick=Math.floor(q);free=Math.max(0,free-G.sick)}
  for(const b of G.bs)b.w=0;for(const b of wk){const n=needW(b);b.w=Math.min(n,free);free-=b.w}
  G.free=free;
  /* energía */
  let ep=0,ed=0;for(const b of G.bs){const e=B[b.t].en;if(!e||b.bt||b.brk||b.off||b.mu>0)continue;const wr=wrk(b);if(B[b.t].ship&&!b.job)continue;if(e>0)ep+=b.t==='reactor'?e*(b.pw||0):e*(d_g(b)?b.ef||0:wr)*(b.t==='turbina'?bonB(b).m*(s===3?1.4:1):b.t==='solar'?SOL[s]*(G.st>0?.4:1)*pm('solar'):pm(b.t));else ed-=e*wr}
  G.ene=[ep,ed];const er=ed?Math.min(1,ep/ed):1,xe=extraE();
  const mf=.62+.55*G.mood/100;let pol=0,eqp=0,ia=0,dr=0;const iaM=(G.ia>0?1.1:1)*(civ('deci')?1.1:1);
  for(const b of G.bs){
    const d=B[b.t];if(b.bt){b.bt=Math.max(0,b.bt-dt);if(!b.bt){ver++;snd(520,.12);built(b);reveal(ctr(b),13)}continue}
    if(d.rg)continue;if(b.t==='reactor'){reactor(b,dt);pol+=3*(b.pw||0);continue}b.ef=0;if(b.brk||b.off||b.mu>0)continue;if(b.t==='solar'){b.ef=SOL[s]>.5?1:0;continue}
    if(d.gas){serve(b,d,1,dt);if(d.eqv)eqp+=d.eqv*b.ef;pol+=(d.polv||0)*b.ef;continue}
    if(d.fun||d.cu||d.ia||d.dr||d.ship||d.ra||d.cr){serve(b,d,er,dt);if(d.ship)autoL(b,dt);if(b.ef>0){if(d.ia)ia++;if(d.dr&&G.ia>0)dr++}continue}
    if(d.rate||d.sab||d.eq){
      let e=wrk(b)*mf*(d.out?iaM:1);if(d.en<0)e*=er;
      if(d.rate&&d.out||d.sab)e*=bonB(b).m;
      if((d.cat===1||d.cat===5)&&b.t!=='invernadero')e*=1+xe;if(civ('grem')&&d.out)e*=1.12;if(b.t==='huerto'){e*=sf*(tec('agro')?1.25:1)*(G.eq>80?1.1:1)}
      if(G.st>0&&(b.t==='huerto'||b.t==='tala'||b.t==='cantera'||b.t==='pozo'))e*=.5;
      if(d.sab)e*=(tec('corme')?1.2:1)*(civ('sabi')?1.25:1)*(civ('memo')?1.3:1);
      let go=true;if(d.in)for(const g in d.in)if((b.in[g]||0)<d.in[g])go=false;
      if(d.out)for(const g in d.out)if((b.out[g]||0)>=10)go=false;
      if(go&&e>0){b.ef=e;if(d.sab)G.sab+=d.sab*e*dt/60;if(d.eq)eqp+=d.eq*wrk(b)*bonB(b).m;
        if(d.rate){b.pr+=d.rate*e*dt/60;if(b.pr>=1){b.pr-=1;for(const g in d.in||{}){b.in[g]-=d.in[g];addFl(g,-d.in[g])}for(const g in d.out||{}){b.out[g]=(b.out[g]||0)+d.out[g];addFl(g,d.out[g]);G.made[g]=(G.made[g]||0)+d.out[g]}}}}
      pol+=(d.pol||0)*Math.min(1,b.ef);
    }
    if(b.t==='estufa'){b.ef=0;if(cold()&&b.in.fib>0){b.ef=1;b.in.fib=Math.max(0,b.in.fib-3*dt/60);addFl('fib',-3*dt/60)}}
    if(d.big&&!G.won&&b.w>=1&&er>=.99){const n=bigNeed(b);let a=0,c=0;for(const g in n){a+=Math.min(n[g],b.in[g]||0);c+=n[g]}b.ef=1;b.pr=a/c;if(a>=c)win()}
  }
  G.sab+=(SAB0+extS())*dt/60;G.pol=pol;G.ia=ia;G.dr=tec('drones')?dr:0;
  /* hogares */
  const warm=G.bs.filter(b=>B[b.t].heat&&!b.bt&&(b.t==='nave'||b.t==='madre'||b.ef>0)),abu=civ('abun')?.8:1;
  const gro=RZ?RZ.crece+(rz_==='t'?.4*Math.min(3,G.bs.filter(b=>b.t==='cuna'&&b.ef>0).length):0):1;
  let hn=.001,okN=0,jN=0,tN=0,cN=0,vN=0,uN=0;care(dt);
  for(const b of G.bs){const d=B[b.t];if(!d.home||b.bt)continue;
    if(b.brk){b.pop=Math.max(0,b.pop-dt/30);b.ok=0;b.wa=1;continue}
    const cap=d.home[b.lv];let ok=1;
    for(const[g,r]of[['com',RZ?RZ.com:.55],['agu',RZ?RZ.agu:.45]]){const u=b.pop*r*dt/60*abu,src=b.t==='nave'?b.out:b.in;if((src[g]||0)>=u){src[g]-=u;addFl(g,-u)}else{src[g]=0;ok=0}}
    let tl=0;if(b.lv>0&&d.need){const u=b.pop*.04*dt/60*abu;if((b.in.tel||0)>=u){b.in.tel-=u;tl=1;addFl('tel',-u)}}
    b.wa=!cold()||warm.some(o=>dist(ctr(o),ctr(b))<=B[o.t].heat)?1:0;b.ok=ok;
    const x=Math.max(1,b.pop);hn+=x;okN+=ok*x;jN+=(b.jy||0)*x;vN+=FUNV[Math.min(7,b.jk||0)]*x;uN+=[0,.7,1][b.cv||0]*x;tN+=tl*x;cN+=(1-b.wa)*x;
    if(ok&&b.wa){if(b.pop<cap&&!(b.ill>0))b.pop=Math.min(cap,b.pop+1.5*dt/60*gro*(civ('viaj')?1.5:1)*(G.mood/65)*(b.lv+1))}
    else{b.pop=Math.max(b.t==='nave'?2:0,b.pop-(ok?.5:1.3)*dt/60*Math.max(1,b.pop/4))}
  }
  if(G.mt>0)G.mt-=dt;else G.mv=0;
  G.mp=[['Necesidades',34*okN/hn],['Frío',-28*cN/hn],['Ocio cerca de casa',14*jN/hn],['Variedad de ocio',vN/hn],['Salud',(G.sal-60)*.2],['Tela',10*tN/hn],['Gobierno',(civ('asam')?10:0)+(civ('acon')?6:0)],['Una ciudad pide más que una aldea',-clamp((pop-60)*.1,0,14)],['Planeta',(G.eq-50)*(RZ?RZ.pl:.2)],['Sucesos',G.mv]];
  const mt=clamp(24+G.mp.reduce((a,x)=>a+x[1],0),0,100);G.mood+=(mt-G.mood)*Math.min(1,dt*.04);
  G.okS=okN/hn;health(dt,pop,uN/hn,okN/hn,cN/hn,pol);
  /* planeta */
  G.eqt=clamp(88-pol*(RZ?RZ.pol:1)*(civ('cust')?.6:1)*1.15-G.clear*1.2-pop*.08+eqp,0,100);
  G.eq=clamp(G.eq+(G.eqt-G.eq)*dt*.006,0,100);
  if(G.st>0){G.st-=dt;if(G.st<=0){G.stT=(170+G.eq*3)*(PL().st||1);toast('La tormenta ha pasado')}}
  else{const a=G.stT;G.stT-=dt;if(a>15&&G.stT<=15)toast('Se acerca una tormenta de esporas',1);
    if(G.stT<=0){G.st=26;snd(110,.7);const es=G.bs.filter(b=>b.t==='escudo'&&b.ef>0).map(ctr),c=G.bs.filter(b=>b.t!=='nave'&&!b.bt&&!b.brk&&b.t!=='espira'&&!es.some(q=>{const p=ctr(b);return Math.hypot(q.x-p.x,q.y-p.y)<=145})),n=Math.min(c.length>5?(G.eq<40?3:G.eq<70?2:1):0);for(let i=0;i<n;i++){const b=c.splice(Math.floor(Math.random()*c.length),1)[0];b.brk=1;toast(`${B[b.t].n}: averiada por la tormenta`,1)}}}
  /* carretas */
  threats(dt,pop);alone(dt,pop);
  for(const i of cntT)cnt[i]=0;cntT=[];for(const c of G.ca){const i=c.p[c.k];if(!cnt[i]++)cntT.push(i)}
  for(const c of G.ca){const h=H[c.p[c.k]],r2=h.road===2,over=h.t===0?0:Math.max(0,cnt[h.i]-(r2?4:2)),n=H[c.p[c.k+1]]||h;c.v=(h.t===0||n.t===0?7:r2?10:5)/(1+over*.5)/Math.max(1,dist(h,n));c.f+=dt*c.v;
    while(c.f>=1&&!c.end){c.f-=1;c.k++;PSN[c.p[c.k]*NG+GI[c.g]]+=c.n;if(c.k>=c.p.length-1)c.end=1}}
  if(G.ca.some(c=>c.end)){for(const c of G.ca)if(c.end){const b=byId[c.to],f=byId[c.fr];if(f)f.out2=Math.max(0,f.out2-1);if(b){b.inc[c.g]=Math.max(0,(b.inc[c.g]||0)-c.n);if(B[b.t].store)b.out[c.g]=(b.out[c.g]||0)+Math.min(c.n,Math.max(0,quota(b,c.g)*1.4-(b.out[c.g]||0)));else b.in[c.g]=(b.in[c.g]||0)+c.n}else give(c.g,c.n)}G.ca=G.ca.filter(c=>!c.end)}
  for(const e of G.ex)voyage(e,dt);if(G.ex.some(e=>e.f>=1)){for(const e of G.ex)if(e.f>=1){G.exp++;toast(`Expedición de vuelta: ${e.c||0} casillas nuevas`);snd(600,.15)}G.ex=G.ex.filter(e=>e.f<1)}
  /* contadores */
  G.ft+=dt;if(G.ft>=30){for(const q of RS)for(let i=q*NG;i<q*NG+NG;i++){PSL[i]=PSN[i]*60/G.ft;PSN[i]=0}G.fl0={};for(const g in G.flow)G.fl0[g]=G.flow[g]*60/G.ft;G.flow={};G.ft=0}
  G.evT-=dt;if(G.evT<=0&&!cur){G.evT=130+Math.random()*60;const que=()=>EV.map((_,i)=>i).filter(i=>!G.evs.includes(i)&&(!EV[i].si||EV[i].si()));let l=que();/* al agotarlos vuelven a empezar, menos los que solo pasan una vez y el último */if(!l.length){const u=G.evs[G.evs.length-1];G.evs=G.evs.filter(i=>EV[i].u||i===u);l=que()}const i=l.find(i=>EV[i].si)??l[Math.floor(Math.random()*l.length)];G.evs.push(i);const e=EV[i];if(stew()){/* el gestor elige por vosotros la primera opción */const o=e.o[0];o[2]();G.eq=clamp(G.eq,0,100);log(`${e.t}: el gestor decide «${o[0].toLowerCase()}».`);toast(`${e.t}: resuelto por el gestor`)}else ask(e.t,e.x,e.o.map(o=>[o[0],o[1],()=>{o[2]();G.eq=clamp(G.eq,0,100);log(`${e.t}: ${o[0].toLowerCase()}.`)}]))}
  const E=ERA[G.era+1];if(E&&G.tech.length>=E.t&&allN()>=E.p&&!cur){G.era++;const c=CIV[G.era];log(`Ya sois una ${E.n.toLowerCase()}.`);snd(660,.5);ask(`${E.n}. ${c.q}`,c.x,c.o.map(o=>[o[1],o[2],()=>{G.civ.push(o[0]);log(`${c.q} ${o[1]}.`)}]))}
  const g=goals()[G.goal];if(g&&g[2]()){for(const k in g[3])give(k,g[3][k]);toast(`Hecho: ${g[0].toLowerCase()}`);snd(780,.2);nextGoal();uiGoal()}
  if(pop<1&&!cur)ask('La colonia se apaga','No queda nadie que encienda las luces. El coral tardará poco en cubrir la nave.',G.pid?[['Volver a Velhara','',()=>{const p=G.pid,k=Object.keys(SY).find(k=>SY[k].s);if(k===undefined)start(newSeed());else{goTo(+k);delete SY[p]}}]]:[['Empezar de nuevo','Otro lugar del planeta',()=>elige(1)]]);
}
const needW=b=>{const w=B[b.t].w;if(!w||B[b.t].rg&&cent())return 0;return tec('auto')?Math.max(1,Math.round(w*.67)):w};
const wrk=b=>{const n=needW(b);return n?b.w/n:1};
/* gente de todas las colonias: es la que cuenta para subir de etapa */
const allN=()=>{let n=popN();for(const p in SY)if(SY[p].s)n+=SY[p].pop||0;return n};
const popN=()=>G.bs.reduce((a,b)=>a+Math.floor(b.pop),0);
const capN=()=>G.bs.reduce((a,b)=>a+(B[b.t].home&&!b.bt?B[b.t].home[b.lv]:0),0);
function arrive(e){
  const h=H[e.i];e.c=(e.c||0)+reveal(h,tec('carto')?18:14);
  for(const o of near(h,tec('carto')?18:14))if(o.ruin&&!G.ruins.includes(o.ruin)){G.ruins.push(o.ruin);const k=G.ruins.length-1,r=RUIN[k];G.sab+=25+k*15;log(`Ruina: ${r[0]}.`);
    const fin=k===3?()=>{G.eq=clamp(G.eq+10,0,100)}:()=>{};ask(r[0],r[1],[['Seguir',`+${25+k*15} saber${k===3?', equilibrio +10':''}`,fin]])}
}
/* objetivos: se pueden dejar para luego y vuelven al final */
function nextGoal(){const n=goals().length;G.gm=Math.max(G.gm??0,G.goal+1);if(G.pid||!G.sk)G.goal++;else if(G.gm<n)G.goal=G.gm;else G.goal=G.sk.length?G.sk.shift():n}
function win(){G.won=true;log(`La Gran Espira se enciende en el año ${Math.floor(G.t/SL/4)+1}.`);snd(880,1);
  const eq=G.eq>65,m=G.ruins.length>3;
  ask('La Gran Espira se enciende',(m?'La nota que sale de la torre es la misma que canta el bosque, y el bosque responde. ':'Una nota grave cruza el valle, y algo le contesta desde el coral. ')+(eq?'Donde dos pueblos podían estorbarse, ahora hay uno que escucha. ':'El coral de alrededor está gris, pero sigue en pie. Queda mucho por reparar. ')+`Sois ${popN()} personas y ya nadie os llama colonia.`,[['Seguir viviendo aquí','La partida continúa sin límite',()=>{}]])}
const SC=new WeakMap();/* el aviso de cada edificio se recalcula unas tres veces por segundo */
function statusC(b){const n=performance.now(),o=SC.get(b);if(o&&n<o.n&&o.k===b.brk)return o.s;const s=status(b);SC.set(b,{s,n:n+260+Math.random()*180,k:b.brk});return s}
function status(b){
  const d=B[b.t];if(b.bt)return['','En obras'];if(b.brk)return['!','Averiado: no funciona hasta que lo repares'];if(b.off)return['z','Parado'];if(b.mu>0)return['!','Un velo lo tiene dormido'];
  if(b.t!=='nave'&&(d.in||d.out||d.need||d.big||d.store)&&!linked(b)&&!(d.store&&G.bs.length<2))return['?','Sin camino hasta un almacén'];
  if(b.t==='solar')return G.st>0?['','La tormenta tapa el sol']:season()===3?['z','Penumbra: apenas da energía']:['','Dando energía'];
  if(b.t==='reactor'){if(b.stp)return['!','Parado solo: se enfría y espera agua'];if(b.ht>=55)return(b.in.agu||0)>=2?['.','Tiene agua otra vez: se está enfriando']:['!','Se calienta: le falta agua'];if(b.w===0)return['!','Sin trabajadores'];if(!(b.in.men>0))return['.','Espera mena'];if((b.in.agu||0)<4)return['!','Casi sin agua para refrigerarse'];return['','Funciona y está refrigerado']}
  if(needW(b)&&b.w===0)return['!','Sin trabajadores'];if(d.rg&&d.in){const g=Object.keys(d.in)[0];return b.in[g]>=.34?['',b.t==='mantas'?'Las mantas vigilan':'Vigilando']:['!',{vigia:'Sin piedra que lanzar',chorro:'Sin agua que disparar',arpon:'Sin metal para arpones',esporas:'Sin agua',rail:'Sin piedra que lanzar',mantas:'Las mantas tienen hambre: falta comida'}[b.t]]}
  if(b.ill>0)return['+',`Hay fiebre gris en casa. ${['Sanarán solos, pero despacio: ninguna clínica llega hasta aquí','Los atiende una clínica','Los atiende un hospital'][b.cv||0]}`];
  if(d.need){if(!b.ok)return['!','Falta comida o agua'];if(!b.wa)return['!','Pasan frío: acércalos a una estufa'];return['','Todo en orden']}
  if(d.en<0&&G.ene[1]>G.ene[0]+.01)return['!',`Falta energía (${Math.round(G.ene[0])} de ${Math.round(G.ene[1])})`];
  if(d.ship)return b.job?ready(b)?['',ready(b)==='Faltan piezas'?`Preparando: ${JOBS[b.job.k].n.toLowerCase()}`:ready(b)]:['',lisTx(b)]:['','Esperando un encargo'];
  if(d.dr&&!G.ia)return['!','Necesita un núcleo de IA en marcha'];
  if(d.in&&full(d)&&b.ef===0)return['z','En pausa: hay más de 90 en almacén'];
  if(d.in&&b.t!=='estufa')for(const g in d.in)if((b.in[g]||0)<d.in[g]&&b.ef===0)return['.','Espera '+GD[g][0].toLowerCase()];
  if(d.out)for(const g in d.out)if((b.out[g]||0)>=10)return['.','No cabe más en los almacenes, o la ruta va lenta'];
  if(b.w<(d.w?needW(b):0))return['.',`Trabajan ${b.w} de ${needW(b)}`];
  return['','Funciona bien'];
}
function build(t,i,q){
  const e=can(t,i),h=H[i];if(e){q||toast(e,1);return false}
  if(!pay(costOf(t))){toast('No hay materiales suficientes',1);return false}
  const cl=o=>{if(o.t===2){o.t=1;o.fert=0;G.terr.push(o.i);G.clear+=.03}};
  if(B[t].road&&B[t].road!==3&&FX.length<160)FX.push({k:'u',x:h.x-TS/2,y:h.y-TS/2,w:TS,h:TS,t:0,d:.45});
  if(B[t].road===5){if(dmHas(cIx(i))<0)G.dm.push([cIx(i),0]);return true}
  if(B[t].road===4){h.wall=WHP;cl(h);snd(260,.05);return true}
  if(B[t].road){if(B[t].road===3){h.road=0;h.wall=0}else{h.road=B[t].road;cl(h)}ver++;snd(300,.05);return true}
  const f=foot(t,i),b=mkB(t,i);f.forEach(cl);b.bt=B[t].bt;if(t==='puerto'&&!f.some(o=>land(o)&&reach()[o.i]))b.bt+=16;G.bs.push(b);for(const o of f)o.b=b.id;relink();snd(400,.1);{const[x,y,w,h]=boxT(t,i);FX.push({k:'u',x,y,w,h,t:0,d:.7})}return true;
}
/* ruta más corta con pocas curvas. cost(o) devuelve lo que cuesta pisar o, o 0 si no se puede */
const RD_=new Int32Array(N*N*5),RP_=new Int32Array(N*N*5);
function route(src,goal,cost,max=4500){
  RD_.fill(-1);const D=RD_,P=RP_,q=[[]],dv=[1,N,-1,-N];for(const i of src){const n=i*5+4;D[n]=0;P[n]=-1;q[0].push(n)}
  for(let e=0;e<q.length&&e<max;e++){if(!q[e])continue;for(let k=0;k<q[e].length;k++){const s=q[e][k],i=(s/5)|0,d=s%5;if(D[s]!==e)continue;const g=goal(H[i]);if(g===1){const r=[];let u=s;while(u>=0){r.push((u/5)|0);u=P[u]}return r.reverse()}if(g===2)continue;
    for(const j of NB[i]){const c=cost(H[j]);if(!c)continue;const z=dv.indexOf(j-i),w=e+c+(d!==4&&d!==z?7:0),n=j*5+z;if(D[n]<0||w<D[n]){D[n]=w;P[n]=s;(q[w]||(q[w]=[])).push(n)}}}}
  return null}
const paso=o=>o.fog||!land(o)||o.ruin||o.nido||o.wall||o.t===6?0:o.road?2:o.t===2?7:5;
function linkPath(b){let c=flow(byId[H[G.home].b]);const me=new Set(foot(b.t,b.i).map(o=>o.i));if(b.t==='puerto'&&!foot(b.t,b.i).some(o=>land(o)&&reach()[o.i]))return[];
  const r=route([...me],h=>me.has(h.i)?0:(h.b||h.road)&&fD(c,h.i)>=0&&pass(h)?1:h.b?2:0,o=>me.has(o.i)?0:o.b?1:paso(o));
  return r&&r.filter(i=>!me.has(i)&&!H[i].b&&!H[i].road)}
/* trazado con el dedo, de punta a punta */
function trace(a,b,lv){const e=H[b];if(lv===4)return route([a],h=>h.i===b?1:0,o=>o.fog||!land(o)||o.t===6||o.ruin||o.nido?0:o.b?9:5);if(lv===2)return route([a],h=>h.i===b?1:0,o=>o.road?5:0);if(e.b||!paso(e))return route([a],h=>h.i===b?1:h.b&&h.i!==a?2:0,o=>o.i===b?1:o.b?0:paso(o));return route([a],h=>h.i===b?1:0,o=>o.b?0:paso(o))}
const pieR=n=>Math.ceil(n*.17);
const layPath=r=>{if(!r||!pay({pie:pieR(r.length)}))return false;for(const i of r){const o=H[i];o.road=1;if(o.t===2){o.t=1;G.terr.push(i);G.clear+=.03}}ver++;return true};
/* ---------- Dibujo ---------- */
const cv=$('cv'),vx=cv.getContext('2d');let cx=vx,W=0,Hh=0,dpr=1,fd=true,VW=0,VH=0,SD=1;/* VW, VH, SD: tamaño y resolución de la escena que se pinta */
const cam={x:0,y:0,z:1.350};
/* Móvil en horizontal: los menús van apilados a la izquierda (ver el final de velhara.css) y el mapa ocupa el resto.
   LX: ancho de esa columna. BY: alto que tapan las barras de arriba y abajo en vertical */
const LS=matchMedia('(orientation:landscape) and (max-height:540px)');let LX=0,BY=124;
/* alto real de la barra de recursos: crece por filas según lo que haya que enseñar. --th lo usa el CSS para colocar lo que va debajo */
let topH=0;const barH=()=>{const h=Math.round($('top').getBoundingClientRect().height);if(h!==topH){topH=h;document.documentElement.style.setProperty('--th',h+'px')}return h+Math.round($('bar').getBoundingClientRect().height)};
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);LX=LS.matches?Math.round($('top').getBoundingClientRect().right):0;BY=LS.matches?0:barH();for(const e of[cv,$('gl')]){e.style.left=LX+'px';e.style.width=LX?`calc(100% - ${LX}px)`:''}W=Math.max(1,innerWidth-LX);Hh=innerHeight;cv.width=W*dpr;cv.height=Hh*dpr;if(globe.ok){globe.c.width=cv.width;globe.c.height=cv.height}};
/* ---------- Globo ----------
   La escena se pinta plana en un lienzo aparte y WebGL la dobla sobre una esfera centrada en la cámara.
   bend(t): distancia sobre el mapa (en radios) que se ve a distancia t del centro. Casi recta en el centro, se dispara en el horizonte. */
const bend=t=>t+.57*(1-Math.sqrt(Math.max(0,1-t*t*t*t))),TM=.972,BM=bend(TM);
const INV=Array.from({length:257},(_,i)=>{const d=i/256*BM;let a=0,b=TM;for(let k=0;k<22;k++){const m=(a+b)/2;bend(m)<d?a=m:b=m}return(a+b)/2});
const unb=d=>{const q=d/BM*256;if(q>=256)return 1;const i=q|0;return INV[i]+(INV[i+1]-INV[i])*(q-i)};
/* El mismo paso añade lo que se mueve sin repintar el mapa: oleaje, reflejos, sombras de nube y niebla que deriva.
   uM es un mapa pequeño del mundo (rojo: profundidad del agua, verde: niebla) y uX un ruido repetible. */
let mapT=1;/* 1: hay que volver a subir uM */
const TINT=[[1,1.012,1.0],[1.018,1.008,.975],[1.035,1.0,.945],[.99,1,1.03]];
const globe=(()=>{const c=$('gl'),o={c,ok:false,on:true,R:400,fx:1};let g=null;try{g=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'})}catch(e){}if(!g){c.hidden=true;return o}
  const sh=(t,x)=>{const h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));return h};
  try{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p,sh(g.FRAGMENT_SHADER,`precision highp float;uniform sampler2D s,uM,uX;uniform vec2 uW,uV,uC,uP;uniform float uD,uR,uN,uZ,uT,uF,uS;uniform vec3 uI,uA;
float bend(float t){return t+.57*(1.-sqrt(max(0.,1.-t*t*t*t)));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 tap(vec2 d,float r){return texture2D(s,d*uR*bend(min(r/uR,${TM.toFixed(3)}))/uV+.5).rgb;}
float nz(vec2 p){return texture2D(uX,p).r;}
void main(){vec2 p=vec2(gl_FragCoord.x/uD-uW.x*.5,uW.y*.5-gl_FragCoord.y/uD);float r=length(p),t=r/uR;vec2 d=r>.001?p/r:vec2(0.);
  vec3 sky=mix(vec3(.043,.235,.29),vec3(.016,.095,.15),smoothstep(1.,1.9,t));sky=mix(sky,sky*vec3(.55,.55,.9),uN);
  vec2 q=(p+uC)/26.,i=floor(q),f=fract(q)-.5;float h=hash(i);if(h>.62){vec2 o=(vec2(hash(i+7.),hash(i+13.))-.5)*.7;sky+=vec3(.95,1.,1.)*smoothstep(.055+.05*hash(i+3.),.0,length(f-o))*(.35+.65*hash(i+5.));}
  sky+=mix(uA*vec3(.64,.92,.93),mix(vec3(.30,.42,.95),uA*vec3(.5,.5,1.),.35),uN)*(exp(-(t-1.)*17.)*.75+exp(-(t-1.)*4.5)*.22);
  vec3 c=vec3(0.);
  if(t<1.01){if(t<.62){c=tap(d,r);if(uF>.5){vec2 e=vec2(1./uD,0.),b=d*uR*bend(t);vec3 n=texture2D(s,(b+e.xy)/uV+.5).rgb+texture2D(s,(b-e.xy)/uV+.5).rgb+texture2D(s,(b+e.yx)/uV+.5).rgb+texture2D(s,(b-e.yx)/uV+.5).rgb;c=clamp(c+(c*4.-n)*.16,0.,1.);}}else{for(int k=0;k<6;k++)c+=tap(d,r+(float(k)-2.5)/6./uD*1.15);c/=6.;}
    if(uF>.5){vec2 m=uP+d*uR*bend(min(t,.972))/uZ,w=m/uS+.5;vec4 M=texture2D(uM,w);float T=uT,day=1.-uN,fog=M.g;
      if(w.x<0.||w.y<0.||w.x>1.||w.y>1.){M.r=0.;fog=1.;}
      float dp=M.r*7.,sea=smoothstep(.10,.32,dp)*smoothstep(-.02,.07,c.b-c.r)*(1.-smoothstep(.15,.6,fog));
      if(sea>.01){
        vec2 a=m/330.+vec2(T*.0085,T*.0052),b=m/205.-vec2(T*.0068,-T*.0098);float h=nz(a)+nz(b),hx=nz(a+vec2(.006,0.))+nz(b+vec2(.0097,0.))-h,hy=nz(a+vec2(0.,.006))+nz(b+vec2(0.,.0097))-h;
        float sl=(-hx*.75+hy*.66);c*=1.+sea*(sl*1.25+(h-1.)*.10);
        float gl=smoothstep(.10,.24,sl)*smoothstep(.98,1.22,h);c+=sea*gl*mix(vec3(.20,.21,.18),vec3(.05,.08,.14),uN)*(.55+.45*smoothstep(.8,3.,dp));
        float ca=1.-abs(nz(m/120.+vec2(T*.013,0.))-nz(m/134.+vec2(.37,.21-T*.011)));c+=sea*(1.-smoothstep(.4,2.4,dp))*smoothstep(.955,1.,ca)*vec3(.10,.13,.11)*(1.-uN*.7);
        float wv=fract(dp*.62+T*.085+(nz(m/420.)-.5)*1.1),fo=smoothstep(.80,.95,wv)*(1.-smoothstep(.95,1.,wv));c=mix(c,vec3(.90,.98,.97)*mix(1.,.45,uN),sea*fo*(1.-smoothstep(.45,2.1,dp))*.34*smoothstep(.30,.62,nz(m/95.+T*.004)));}
      float cl=smoothstep(.52,.74,nz(m/2300.+vec2(T*.0021,T*.0009))*.72+nz(m/760.+vec2(T*.0034,0.))*.28);c*=1.-cl*.17*day*(1.-fog);
      if(fog>.02){float f=nz(m/900.+vec2(T*.0030,T*.0011))*.6+nz(m/370.-vec2(T*.0042,T*.0016))*.4;c*=1.+(f-.5)*.24*fog;}
      vec3 g=c*uI;float y=dot(g,vec3(.3,.59,.11));g=mix(vec3(y),g,1.03);g=mix(g,g*g*(3.-2.*g),.13)*.985;c=mix(c,clamp(g,0.,1.),day);}
    float l=dot(d,vec2(.74,-.42)),e=smoothstep(.45,1.,t);
    c*=1.-e*e*(.20+.30*max(0.,l))+e*.07*max(0.,-l);
    vec3 a=mix(uA,mix(vec3(.34,.46,.86),uA*vec3(.5,.55,1.),.4),uN);c=mix(c,a,pow(min(t,1.),11.)*(.62-.2*max(0.,l)));}
  gl_FragColor=vec4(mix(c,sky,smoothstep(uR-.7,uR+.7,r)),1.);}`));
    g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('link');g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    const u=n=>g.getUniformLocation(p,n),U={W:u('uW'),V:u('uV'),C:u('uC'),D:u('uD'),R:u('uR'),N:u('uN'),P:u('uP'),Z:u('uZ'),T:u('uT'),F:u('uF'),S:u('uS'),I:u('uI'),A:u('uA')},tx=(n,w)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,w&&k!==g.TEXTURE_MIN_FILTER&&k!==g.TEXTURE_MAG_FILTER?g.REPEAT:v)};tx(1);tx(2,1);g.uniform1i(u('uM'),1);g.uniform1i(u('uX'),2);tx(0);
    let nx=0,mp=null;const aux=()=>{if(!nx){nx=1;const q=new Uint8Array(NX.length);for(let i=0;i<q.length;i++)q[i]=NX[i]*255;g.activeTexture(g.TEXTURE2);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,NT,NT,0,g.LUMINANCE,g.UNSIGNED_BYTE,q);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
      if(mapT&&F.SDF){mapT=0;mp=mp||new Uint8Array(M*M*4);for(let y=0,k=0;y<M;y++)for(let x=0;x<M;x++,k+=4){const i=2*y*N+2*x;mp[k]=clamp(-F.SDF[y*M+x]/7*255,0,255);mp[k+1]=(FV[i]+FV[i+1]+FV[i+N]+FV[i+N+1])*63.75;mp[k+3]=255}g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,M,M,0,g.RGBA,g.UNSIGNED_BYTE,mp)}g.activeTexture(g.TEXTURE0)};let ti=[1,1,1];
    const src=document.createElement('canvas');o.src=src;o.sx=src.getContext('2d',{alpha:false});o.max=Math.min(4096,g.getParameter(g.MAX_TEXTURE_SIZE));
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();o.ok=false;c.hidden=true});
    o.show=(nt,t)=>{g.viewport(0,0,c.width,c.height);aux();const w=TINT[season()];const pt_=PL().ti||[1,1,1];ti=ti.map((v,i)=>v+(w[i]*pt_[i]-v)*.02);g.uniform3f(U.A,...PL().at);g.uniform2f(U.P,cam.x,cam.y);g.uniform1f(U.Z,cam.z);g.uniform1f(U.T,still?0:t%7200);g.uniform1f(U.F,o.fx);g.uniform1f(U.S,N*TS);g.uniform3f(U.I,...ti);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,src);g.uniform2f(U.W,W,Hh);g.uniform2f(U.V,VW,VH);g.uniform2f(U.C,cam.x*.16,cam.y*.16);g.uniform1f(U.D,dpr);g.uniform1f(U.R,o.R);g.uniform1f(U.N,nt);g.drawArrays(g.TRIANGLES,0,3)};
    o.ok=true}catch(e){console.warn('Sin globo:',e.message);c.hidden=true}
  return o})();
const round_=()=>globe.ok&&globe.on;
/* radio del planeta en pantalla y tamaño de la escena que hace falta pintar */
let QL=4.6,qt=0,qn=0;const tune=dt=>{if(document.hidden||dt>.09)return;qt+=dt;if(++qn<90)return;const m=qt/qn;qt=qn=0;if(m>.03&&QL<=1.5)globe.fx=0;if(m>.027&&QL>1.5)QL*=.78;else if(m<.0185&&QL<4.6&&QL*1.12<QX)QL*=1.12;if(m>.027)QX=Math.min(QX,QL*1.2)};let QX=9;
const PW=670;function view(){
  if(!round_()){cx=vx;VW=W;VH=Hh;SD=dpr;return}
  const R=globe.R=Math.min(PW*cam.z,Math.hypot(W/2,(Hh-BY)/2)*.985),w=W/2,h=Hh/2;let mx=0,my=0;
  for(let k=0;k<=24;k++){const f=k/24;for(const[x,y]of[[w,h*f],[w*f,h]]){let r=Math.hypot(x,y),q=Math.min(1,R*TM/r),X=x*q,Y=y*q;r*=q;const b=R*bend(r/R)/r;mx=Math.max(mx,X*b);my=Math.max(my,Y*b)}}
  if(R<w)mx=R*BM;if(R<h)my=R*BM;
  VW=Math.ceil(mx*2/64)*64+64;VH=Math.ceil(my*2/64)*64+64;SD=Math.min(dpr,Math.sqrt(QL*1e6/(VW*VH)),globe.max/VW,globe.max/VH);
  const a=Math.round(VW*SD),b=Math.round(VH*SD);if(globe.src.width!==a||globe.src.height!==b){globe.src.width=a;globe.src.height=b}cx=globe.sx}
/* pantalla <-> mapa */
const toMap=(x,y)=>{const X=x-W/2,Y=y-Hh/2;let k=1;if(round_()){const r=Math.hypot(X,Y),t=r/globe.R;if(t>=1)return null;if(r>1)k=bend(Math.min(t,TM))*globe.R/r}return[X*k/cam.z+cam.x,Y*k/cam.z+cam.y]};
const toScr=(X,Y)=>{const a=(X-cam.x)*cam.z,b=(Y-cam.y)*cam.z;let k=1;if(round_()){const d=Math.hypot(a,b),t=unb(d/globe.R);if(t>=1)return null;if(d>1)k=t*globe.R/d}return[a*k+W/2,b*k+Hh/2,k]};

{const f=()=>{size();if(run)lim()};addEventListener('resize',f);/* algunos móviles dan la medida buena un poco después de girar */addEventListener('orientationchange',()=>{setTimeout(f,120);setTimeout(f,450)})}size();
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const el=(c,f,x,y,a,b=a)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
const rect=(c,f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const poly=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
const IN='#0d3640';
const atl=new Image();/* la versión sale del propio índice: nunca se mezcla una lámina nueva con un índice viejo de la caché */atl.src='assets/piezas.webp?v='+JSON.stringify(AT).length;
/* PXP: píxeles por casilla de las piezas. ml: copias a la mitad y a la cuarta parte, para que de lejos no parpadeen */
const PXP=window.VELHARA_PX||64,K=20/PXP;let ml=[],pk=0,at_=atl;/* at_: la lámina ya descomprimida; dibujar desde la imagen original puede volver a descomprimirla en cada fotograma */
atl.addEventListener('load',()=>{if(window.createImageBitmap)createImageBitmap(atl).then(b=>{at_=b},()=>{});let s=atl;for(let i=0;i<2;i++){const c=mk(Math.ceil(s.width/2),Math.ceil(s.height/2)),x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height);ml.push(c);s=c}});
/* láminas de los pueblos: se cargan solo cuando hacen falta. Al llegar, sus piezas ocupan el sitio de las comunes en AT; a[6] dice de qué lámina son */
const AT0={...AT},LAM={};let mlR=[],atR=null;
const encoge=s0=>{const l=[];let s=s0;for(let i=0;i<2;i++){const c=mk(Math.ceil(s.width/2),Math.ceil(s.height/2)),x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height);l.push(c);s=c}return l};
/* la portada las va pidiendo para que al elegir pueblo ya estén en casa */
const pideL=()=>{for(const r in PU)if((window.VELHARA_PIEZAS_DE||{})[r]&&!LAM[r])new Image().src=`assets/piezas-${r}.webp?v=`+JSON.stringify(window.VELHARA_PIEZAS_DE[r]).length};
function sala(r){for(const k in AT)if(AT[k][6])delete AT[k];Object.assign(AT,AT0);atR=null;mlR=[];const I=(window.VELHARA_PIEZAS_DE||{})[r];if(!I)return;const L=LAM[r]||(LAM[r]={im:new Image()});
  const pon=()=>{if(rz_!==r)return;atR=L.bm||L.im;mlR=L.ml;for(const k in PB[r])for(const q of[k,k+'0',k+'1',k+'2',k+'3'])if(I[q])delete AT[q+'*'];for(const k in I)AT[k]=[...I[k],1];if(run)uiSheet(tab==='build'||tab==='menu'?undefined:true)};
  if(L.ok){pon();return}if(L.im.src)return;L.im.onload=()=>{L.ml=encoge(L.im);L.ok=1;pon();if(window.createImageBitmap)createImageBitmap(L.im).then(b=>{L.bm=b;if(rz_===r)atR=b},()=>{})};L.im.src=`assets/piezas-${r}.webp?v=`+JSON.stringify(I).length}
const lam=a=>a[6]?atR:at_,lamOK=()=>atl.complete&&(!RZ||!(window.VELHARA_PIEZAS_DE||{})[rz_]||!!(LAM[rz_]&&LAM[rz_].ok));
const put=(n,x,y,s=1,c=cx)=>{const a=AT[n];if(!a)return;const im=pk&&(a[6]?mlR:ml)[pk-1],q=im?.5**pk:1;c.drawImage(im||lam(a),a[0]*q,a[1]*q,a[2]*q,a[3]*q,x-a[4]*K*s,y-a[5]*K*s,a[2]*K*s,a[3]*K*s)};
const nameOf=b=>!AT[b.t]&&!SIN_[b.t]?'almacen':b.t==='hogar'?(b.id%2&&AT['hogar'+b.lv+'b']?'hogar'+b.lv+'b':'hogar'+b.lv):b.t==='espira'?'espira'+(G.won?3:b.pr>.66?2:b.pr>.33?1:0):b.t;
const SIN_={hogar:1,espira:1},nm=t=>!AT[t]&&!SIN_[t]&&!(B[t]&&B[t].road)?'almacen':t==='hogar'?'hogar0':t==='espira'?'espira3':t;
/* textura de ruido repetible */
const NT=512,mkNX=()=>{let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,o=new Float32Array(NT*NT);let A=0;for(const[p,a]of[[4,1],[8,.6],[16,.4],[32,.28],[64,.18],[128,.1]]){const g=Float32Array.from({length:p*p},r),q=NT/p;A+=a;for(let y=0;y<NT;y++){const Y=y/q|0,k=y/q-Y,v=k*k*(3-2*k),Y1=(Y+1)%p;for(let x=0;x<NT;x++){const X=x/q|0,f=x/q-X,u=f*f*(3-2*f),X1=(X+1)%p;o[y*NT+x]+=a*((g[Y*p+X]*(1-u)+g[Y*p+X1]*u)*(1-v)+(g[Y1*p+X]*(1-u)+g[Y1*p+X1]*u)*v)}}}let lo=9,hi=-9;for(const v of o){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<o.length;i++)o[i]=(o[i]-lo)/(hi-lo);return o},NX=mkNX();
const ns=(x,y)=>NX[((y&511)<<9)|(x&511)];
const nb=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;return(ns(i,j)*(1-u)+ns(i+1,j)*u)*(1-v)+(ns(i,j+1)*(1-u)+ns(i+1,j+1)*u)*v};
/* suelo por trozos: color continuo, relieve con luz, playas, taludes y agua con profundidad */
const CT=8,CPL=24,CPH=48,NK=16/32,M=WLD.N,CS=CT*WLD.TS,CF=CT*WLD.TS/TS,CN=Math.ceil(M/CT);let CH=[],F={};
const fld=()=>{const f=g=>Float32Array.from(WLD.H,g);return{mt:f(h=>h.t===4),hi:f(h=>h.t===3||h.t===4),fe:f(h=>h.fert),fo:f(h=>h.t===2&&!h.cos),ic:f(h=>h.t===5),fu:f(h=>h.t===6),me:f(h=>h.mena),ru:f(h=>h.ruin?1:0),co:f(h=>h.cos),am:f(h=>h.amb),SDF:shoreF()}};
/* distancia a la costa en línea recta y suavizada: orillas curvas en lugar de escalones */
function shoreF(){const h=WLD.H,S=WLD.SDF,o=new Float32Array(M*M),r=7;for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=y*M+x,w=h[i].t===0,lim=Math.min(r,Math.ceil(Math.abs(S[i])));let b=r*r;for(let q=-lim;q<=lim;q++)for(let p=-lim;p<=lim;p++){const X=x+p,Y=y+q,e=p*p+q*q;if(e<b&&X>=0&&Y>=0&&X<M&&Y<M&&(h[Y*M+X].t===0)!==w)b=e}o[i]=(w?-1:1)*(Math.sqrt(b)-.5)}
  let a=o;for(let k=0;k<2;k++){const b=new Float32Array(M*M);for(let y=0;y<M;y++)for(let x=0;x<M;x++){let s=0,n=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const X=x+p,Y=y+q;if(X<0||Y<0||X>=M||Y>=M)continue;const w=(p?1:2)*(q?1:2);s+=a[Y*M+X]*w;n+=w}const i=y*M+x,v=s/n;b[i]=o[i]<0?Math.min(v,-.1):Math.max(v,.1)}a=b}return a}
let CL=[],CU=0,wk=null,wkN=0,wkG=0;
function resetG(){for(const c of CH)if(c)c.width=0;CH=new Array(CN*CN).fill(null);CL=new Array(CN*CN).fill(null);RL=[];RV=-1;fogC=mk(N*FQ,N*FQ);F=fld();FD=[];for(let i=0;i<FV.length;i++)FV[i]=H[i].fog;mapT=1;fogBox(0,0,N,N);wkN=0;wkG++;
  if(wk===null){try{const src=`const NT=512,CT=${CT},M=${M};let COL=${JSON.stringify(COL)};const mkNX=${mkNX};const NX=mkNX();const ns=${ns};const nb=${nb};const q0=${q0};let F=null;const chunkPx=${chunkPx};onmessage=e=>{const d=e.data;if(d.F){F=d.F;COL=d.C;return}if(d.mt){for(const c of d.mt)F.mt[c]=0;return}const p=chunkPx(d.i,d.j,d.cp);postMessage({k:d.k,g:d.g,cp:d.cp,p},[p.buffer])}`;
      wk=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));wk.onerror=()=>{wk=false};wk.onmessage=e=>{const d=e.data;if(d.g!==wkG)return;wkN--;WQ.delete(d.k);const c=toCv(d.p,d.cp);c.cp=SK_.delete(d.k)?0:d.cp;c.u=CU;CH[d.k]=c}}catch(e){wk=false}}
  WQ.clear();SK_.clear();if(wk)wk.postMessage({F,C:COL})}
const SK_=new Set();/* trozos pedidos antes de un cambio: llegan viejos y se piden otra vez */
const WQ=new Set(),toCv=(p,cp)=>{const n=CT*cp,c=mk(n,n);c.getContext('2d').putImageData(new ImageData(p,n,n),0,0);return c};
const COL0={fs1:[226,150,92],fs2:[126,70,44],sand:[240,217,163],lic:[222,182,96],lic2:[206,158,78],gr:[156,186,76],gr2:[122,160,62],gr3:[176,196,92],gr4:[196,212,112],fo:[196,132,70],fo2:[173,108,58],hi:[186,160,132],hi2:[158,134,114],mt:[140,133,168],ic:[232,243,247],fu:[112,92,106],me:[128,104,118],ru:[176,184,156],co:[128,120,130],co2:[98,90,102],am:[214,160,72],s0:[106,205,190],s1:[42,152,158],s2:[20,104,120],s3:[13,74,92],cl:[150,98,62],cl2:[104,66,50]};let COL=COL0;genPL();/* COL cambia con el planeta (setPl) */
function chunkPx(cx0,cy0,CP){const NK=16/CP,SDF=F.SDF,HD=CP>20;
  const n=CT*CP,D=new Uint8ClampedArray(n*n*4),k1=M-1.001;
  const bil=(a,X,Y)=>{X=X<0?0:X>k1?k1:X;Y=Y<0?0:Y>k1?k1:Y;const i=X|0,j=Y|0,u=X-i,v=Y-j,o=j*M+i;return(a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[o+M]*(1-u)+a[o+M+1]*u)*v};
  const st=(v,a,b)=>{v=(v-a)/(b-a);return v<0?0:v>1?1:v*v*(3-2*v)},hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};let R=0,Gg=0,Bb=0;
  const mix=(c,a)=>{R+=(c[0]-R)*a;Gg+=(c[1]-Gg)*a;Bb+=(c[2]-Bb)*a},set=c=>{R=c[0];Gg=c[1];Bb=c[2]};
  for(let py=0;py<n;py++)for(let px=0;px<n;px++){
    const gx=(cx0*n+px)*NK,gy=(cy0*n+py)*NK,a=nb(gx*.5,gy*.5),b=nb(gx*.5+190,gy*.5+77),fi=nb(gx*2+31,gy*2+9),X=gx/16-.5+(a-.5)*1.1,Y=gy/16-.5+(b-.5)*1.1;
    const s=bil(SDF,X,Y);let sh=1;
    if(s>0){
      const q=a*.6+fi*.4-.5,big=nb(gx*.09+50,gy*.09+13);set(COL.lic);mix(COL.lic2,st(b+q*.4,.42,.72));
      const fe=bil(F.fe,X,Y)+q*.5;let gr=0;if(fe>.3){const w=st(fe,.34,.58);gr=w;mix(COL.gr,w);mix(COL.gr2,w*st(b+q*.6,.42,.66));mix(COL.gr3,w*st(big,.5,.75)*.55)}
      const fo=bil(F.fo,X,Y)+q*.5;let fw=0;if(fo>.3){fw=st(fo,.34,.62);mix(COL.fo,fw);mix(COL.fo2,fw*st(fi,.4,.75)*.8)}
      const hi=bil(F.hi,X,Y)+q*.45;let hw=0;if(hi>.3){hw=st(hi,.36,.52);mix(COL.hi,hw);mix(COL.hi2,hw*st(fi*.7+b*.3,.44,.62))}
      const mt=bil(F.mt,X,Y)+q*.4;if(mt>.3)mix(COL.mt,st(mt,.36,.57));
      const ic=bil(F.ic,X,Y)+q*.4;let iw=0;if(ic>.3){iw=st(ic,.36,.52);mix(COL.ic,iw);const cr=Math.abs(b-.5);if(cr<.016)mix([158,202,220],.65*st(ic,.5,.7)*(1-cr/.016))}
      const fu=bil(F.fu,X,Y)+q*.6;if(fu>.3)mix(COL.fu,st(fu,.34,.62));const me=bil(F.me,X,Y)+q*.6;if(me>.3)mix(COL.me,st(me,.36,.66)*.85);
      const ru=bil(F.ru,X,Y)+q*.5;if(ru>.3)mix(COL.ru,st(ru,.36,.7)*.8);
      const co=bil(F.co,X,Y)+q*.5;let cw=0;if(co>.3){cw=st(co,.36,.6);mix(COL.co,cw);mix(COL.co2,cw*st(fi*.6+b*.4,.42,.6))}const ab=bil(F.am,X,Y)+q*.6;if(ab>.3)mix(COL.am,st(ab,.36,.66)*.7);
      let be=0;if(ic<.4&&co<.5){be=st(.9+q*.9-s,.0,.42);mix(COL.sand,be)}
      /* relieve: luz desde la izquierda y abajo, a dos escalas */
      const am=1.7+st(hi,.3,.7)*2.8;sh=1+((nb(gx*.5+3,gy*.5-3)-nb(gx*.5-3,gy*.5+3))*-am)+(big-.5)*.14;
      if(HD){const d2=nb(gx*1.7+1.6,gy*1.7-1.6)-nb(gx*1.7-1.6,gy*1.7+1.6);sh-=d2*(.10+hw*.75+cw*.45+fw*.22)*(1-be*.7);
        const op=(1-hw)*(1-iw)*(1-cw)*(1-be);
        if(gr>.2){/* hierba: briznas finas y matas */const bl=nb(gx*5.1+gy*.8,gy*2.1);sh+=(bl-.5)*.26*gr*op;const tu=nb(gx*2.6+7,gy*2.6+3);if(tu>.62)mix(COL.gr4,st(tu,.62,.8)*.5*gr*op);
          const ux=gx/9,uy=gy/9,ix=Math.floor(ux),iy=Math.floor(uy),h=hs(ix,iy);if(h>.86){const d=Math.hypot(ux-ix-.2-hs(ix+9,iy)*.6,uy-iy-.2-hs(ix,iy+9)*.6);if(d<.085)mix(h>.955?[250,214,92]:h>.91?[244,236,220]:[232,130,168],op*gr*.95)}}
        else if(op>.4&&fw<.4)/* llanura seca: ondas del viento */sh+=Math.sin(gx*.55+gy*.95+a*22)*.012*op+(fi-.5)*.10;
        if(fw>.3){const u=nb(gx*3.3+90,gy*3.3+40);if(u>.64)mix(COL.fs1,st(u,.64,.8)*.55*fw*op);else if(u<.33)mix(COL.fs2,st(.33-u,0,.14)*.5*fw*op)}
        if(hw>.4){/* grietas y cantos */const r=Math.abs(nb(gx*.95+17,gy*.95+61)-.5);if(r<.022)sh*=1-.26*hw*(1-r/.022);const u=nb(gx*3.6+11,gy*3.6+29);if(u>.7)sh*=1+.12*hw}
        if(be>.5){const u=nb(gx*6+3,gy*6+8);if(u>.74)mix([255,246,222],.5*be);else if(u<.24)mix([204,172,116],.4*be)}}
      if(sh<.74)sh=.74+(sh-.74)*.25;else if(sh>1.2)sh=1.2+(sh-1.2)*.3;
      /* arena mojada */
      if(s<.3){const w=(1-st(s,.1,.3))*(1-iw);sh*=1-.13*w;Bb+=6*w}
    }else{
      /* talud visible en las orillas que miran al sur */
      const s2=bil(SDF,X,Y-.42);
      if(s2>0){const up=bil(SDF,X,Y-.1)>0?1:0;set(COL.cl);mix(COL.cl2,st(fi+Math.sin(gy*1.1+a*14)*.16,.42,.62));const ic=bil(F.ic,X,Y-.5);if(ic>.5)set([150,196,214]);sh=.92+(b-.5)*.5+(fi-.5)*.2;if(up)sh*=1.22;else if(bil(SDF,X,Y-.32)<=0)sh*=.8}
      else{const d=-Math.max(s,-6)+(a-.5)*.5;set(COL.s0);mix(COL.s1,st(d,.1,1.7));mix(COL.s2,st(d,1.2,3.6));mix(COL.s3,st(d,3,6.2));
        /* fondo de arena y algas donde se ve el suelo */
        if(d<1.5){const g=1-st(d,.1,1.5);mix([186,212,176],g*.26);if(HD){const u=nb(gx*1.4+140,gy*1.4+20);if(u>.6)mix([46,120,110],st(u,.6,.75)*g*.38)}}
        const w=Math.abs(nb(gx+b*40,gy*2+a*30)-.5);if(w<.02)mix([190,240,232],(1-w/.02)*.20*st(4.5-d,0,3));
        const d2=-Math.max(s,s2),e=q0(a,fi);if(d2<.115+e*.35)mix([244,252,249],.5+.36*st(fi,.3,.6));else if(d2<.3+e*.5)mix([206,240,234],.34*(1-st(d2-e*.5,.1,.3)));
        sh=1+(fi-.5)*.05;if(bil(SDF,X,Y-.8)>0)sh*=.86}
    }
    const o=(py*n+px)*4;D[o]=R*sh;D[o+1]=Gg*sh;D[o+2]=Bb*sh;D[o+3]=255;
  }
  return D;
}
/* mismo dibujo de nubes, repetible, para lo que queda más allá del mapa */
let cloud=null;const clouds=()=>{if(cloud)return cloud;const n=256,c=mk(n,n),x=c.getContext('2d'),im=x.createImageData(n,n),D=im.data;for(let y=0;y<n;y++)for(let X=0;X<n;X++){const a=ns(X*2,y*2),l=Math.max(.72,Math.min(1.12,.96+(ns(X*2-5,y*2+5)-ns(X*2+5,y*2-5))*1.7+(a-.5)*.12)),z=(y*n+X)*4;D[z]=208*l;D[z+1]=226*l;D[z+2]=228*l;D[z+3]=255}x.putImageData(im,0,0);return cloud=c};
const q0=(a,f)=>(a-.5)*.3+(f-.5)*.2;
/* niebla con volumen */
const FQ=3;let fogC=null;
/* FV: niebla que se ve, de 1 a 0. FD: claros que se están abriendo */
const FV=new Float32Array(N*N);let FD=[],fdT=0;
const fogBx=(h,d)=>[h.gx-d-9,h.gy-d-9,h.gx+d+9,h.gy+d+9];
function fogOpen(l,h,d){if(still||!run||document.hidden){for(let i=0;i<l.length;i+=2)FV[l[i]]=0;fogBox(...fogBx(h,d));mapT=1;return}FD.push({l,b:fogBx(h,d),t:0});if(FD.length>8)fogEnd(FD.shift())}
const fogEnd=f=>{for(let i=0;i<f.l.length;i+=2)FV[f.l[i]]=0;fogBox(...f.b);mapT=1};
function fogTick(dt){if(!FD.length)return;fdT+=dt;if(fdT<.06)return;const q=fdT;fdT=0;mapT=1;for(const f of FD){f.t+=q*1.25;for(let i=0;i<f.l.length;i+=2)FV[f.l[i]]=Math.min(FV[f.l[i]],clamp(1.25+f.l[i+1]*.5-f.t*1.75,0,1))}
  /* los recuadros que se pisan se pintan juntos, una sola vez */
  const q2=[];for(const f of FD){let b=f.b.slice();for(let i=0;i<q2.length;i++){const o=q2[i];if(b[0]<o[2]&&o[0]<b[2]&&b[1]<o[3]&&o[1]<b[3]){b=[Math.min(b[0],o[0]),Math.min(b[1],o[1]),Math.max(b[2],o[2]),Math.max(b[3],o[3])];q2.splice(i,1);i=-1}}q2.push(b)}for(const b of q2)fogBox(...b);FD=FD.filter(f=>f.t<1.05)}
/* solo se repinta el recuadro que cambia */
function fogBox(gx0,gy0,gx1,gy1){const n=N*FQ,X0=clamp(Math.floor(gx0*FQ),0,n),Y0=clamp(Math.floor(gy0*FQ),0,n),X1=clamp(Math.ceil(gx1*FQ),0,n),Y1=clamp(Math.ceil(gy1*FQ),0,n),w=X1-X0,h=Y1-Y0;if(w<1||h<1||!fogC)return;
  const x=fogC.getContext('2d'),im=x.createImageData(w,h),D=im.data,k=N-1.001;
  /* niebla suavizada solo en este recuadro, para que el borde sea vaporoso y no dentado */
  const tx=Math.max(0,Math.floor(X0/FQ)-5),ty=Math.max(0,Math.floor(Y0/FQ)-5),tw=Math.min(N,Math.ceil(X1/FQ)+6)-tx,th=Math.min(N,Math.ceil(Y1/FQ)+6)-ty,r=2,S1=new Float32Array(tw*th),S2=new Float32Array(tw*th);
  for(let j=0;j<th;j++)for(let i=0;i<tw;i++){let a=0;for(let q=-r;q<=r;q++)a+=FV[(j+ty)*N+tx+clamp(i+q,0,tw-1)];S1[j*tw+i]=a/(2*r+1)}
  for(let j=0;j<th;j++)for(let i=0;i<tw;i++){let a=0;for(let q=-r;q<=r;q++)a+=S1[clamp(j+q,0,th-1)*tw+i];S2[j*tw+i]=a/(2*r+1)}
  for(let y=Y0;y<Y1;y++)for(let X=X0;X<X1;X++){const a=ns(X*2,y*2),b=ns(X*3+99,y*3+40);let u=X/FQ-.5+(a-.5)*6,v=y/FQ-.5+(b-.5)*6;u=u<0?0:u>k?k:u;v=v<0?0:v>k?k:v;const i=u|0,j=v|0,p=u-i,q=v-j,o=(j-ty)*tw+i-tx,m=(S2[o]*(1-p)+S2[o+1]*p)*(1-q)+(S2[o+tw]*(1-p)+S2[o+tw+1]*p)*q;const ed=Math.min(X,y,n-1-X,n-1-y)/FQ-1.5-a*7,mm=ed<4?Math.max(m,1-ed/4):m;let al=(mm-.40-(b-.5)*.30)/.42;al=al<0?0:al>1?1:al;al=al*al*(3-2*al);
    const l=Math.max(.72,Math.min(1.12,.96+(ns(X*2-5,y*2+5)-ns(X*2+5,y*2-5))*1.7+(a-.5)*.12)),z=((y-Y0)*w+X-X0)*4;/* el borde deja una sombra suave en el suelo */const sw=.30*clamp((mm-.04)/.36,0,1),A=al+sw*(1-al),k1=A>0?al/A:0,vo=1-(1-l)*.62;D[z]=8+(216*vo-8)*k1;D[z+1]=30+(233*vo-30)*k1;D[z+2]=48+(236*vo-48)*k1;D[z+3]=255*A}
  x.putImageData(im,X0,Y0)}
/* calles: se pintan por trozos a partir de la distancia al eje, con curvas en los giros y firme con relieve */
const RP=24;let RL=[],RV=-1,RD=[];
const rseg=(x,y,a,b,c,d)=>{const p=c-a,q=d-b,t=clamp(((x-a)*p+(y-b)*q)/(p*p+q*q||1),0,1);return Math.hypot(x-a-p*t,y-b-q*t)};
/* un acceso por lado de cada edificio, en la calle más centrada */
function drives(){RD=new Uint8Array(N*N);for(const b of G.bs){const[w,h]=B[b.t].s,o=H[b.i],c=ctr(b);for(const[dx,dy,bit]of[[0,1,8],[0,-1,2],[1,0,4],[-1,0,1]]){let m=null,bd=9;for(let k=0;k<(dx?h:w);k++){const q=T_(o.gx+(dx>0?w:dx<0?-1:k),o.gy+(dy>0?h:dy<0?-1:k));if(!q||!q.road)continue;const e=dx?Math.abs(q.gy-c.gy):Math.abs(q.gx-c.gx);if(e<bd){bd=e;m=q}}if(m)RD[m.i]|=bit}}}
function roadChunk(ci,cj){
  const n=CF*RP,c=mk(n,n),x=c.getContext('2d'),im=x.createImageData(n,n),D=im.data,E=[[.5,0],[0,.5],[-.5,0],[0,-.5]];
  const sg=(v,a,b)=>{v=(v-a)/(b-a);return v<0?0:v>1?1:v*v*(3-2*v)};
  for(let ty=0;ty<CF;ty++)for(let tx=0;tx<CF;tx++){const h=T_(ci*CF+tx,cj*CF+ty);if(!h||!h.road)continue;
    const m=rmask(h),dr=RD[h.i],lv=h.road,ar=[0,1,2,3].filter(k=>m>>k&1),R=(dx,dy)=>{const o=T_(h.gx+dx,h.gy+dy);return o&&o.road};
    /* esquinas rellenas donde hay explanada de 2x2 */
    const fil=[[1,1],[-1,1],[-1,-1],[1,-1]].filter(q=>R(q[0],0)&&R(0,q[1])&&R(q[0],q[1]));
    const l3=ar.length>2,curve=ar.length===2&&(ar[1]-ar[0])%2===1&&!fil.length,ce=curve?[E[ar[0]][0]+E[ar[1]][0],E[ar[0]][1]+E[ar[1]][1]]:null;
    const dst=(X,Y)=>{let d=9;if(curve)d=Math.abs(Math.hypot(X-ce[0],Y-ce[1])-.5);else{if(!ar.length)d=Math.hypot(X,Y);const l=ar.map(k=>rseg(X,Y,0,0,E[k][0],E[k][1]));for(const v of l){const q=.2,e=Math.max(q-Math.abs(d-v),0)/q;d=Math.min(d,v)-(l.length>2&&d<8?e*e*q*.25:0)}}
      for(const q of fil)if(X*q[0]>=0&&Y*q[1]>=0)d=Math.min(d,0);if(l3)d=Math.min(d,Math.max(Math.abs(X),Math.abs(Y))-.05);return d};
    const ext=(X,Y)=>{if(curve)return Math.abs(Math.hypot(X-ce[0],Y-ce[1])-.5);let d=ar.length?9:Math.hypot(X,Y);for(const k of ar)d=Math.min(d,rseg(X,Y,0,0,E[k][0]*1.8,E[k][1]*1.8));for(const q of fil)if(X*q[0]>=0&&Y*q[1]>=0)d=Math.min(d,0);return d};
    const drv=(X,Y)=>{let d=9;for(let k=0;k<4;k++)if(dr>>k&1)d=Math.min(d,rseg(X,Y,0,0,E[k][0]*1.1,E[k][1]*1.1));return d};
    for(let py=0;py<RP;py++)for(let px=0;px<RP;px++){
      const X=(px+.5)/RP-.5,Y=(py+.5)/RP-.5,gx=(h.gx*RP+px),gy=(h.gy*RP+py),a=nb(gx*.7,gy*.7),b=ns(gx*3+70,gy*3+11),d=dst(X,Y),dd=dr?drv(X,Y):9;
      let R0,G0,B0,A,sh=1;
      if(lv===1){
        /* camino: losas irregulares sobre tierra; el borde lo forman las propias piedras */
        const e0=Math.min(d-.45-(a-.5)*.06,dd-.3);if(e0>.09)continue;
        const VS=2.15,vx=gx/RP*VS,vy=gy/RP*VS,ix=Math.floor(vx),iy=Math.floor(vy);let f1=9,f2=9,cx1=0,cy1=0,id=0;
        for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const A=ix+p,B2=iy+q,h1=Math.sin(A*127.1+B2*311.7)*43758.5,h3=Math.sin(A*269.5+B2*183.3)*24634.6,sx=A+.5+(h1-Math.floor(h1)-.5)*.72,sy=B2+.5+(h3-Math.floor(h3)-.5)*.72,q2=Math.hypot(vx-sx,vy-sy);if(q2<f1){f2=f1;f1=q2;cx1=sx;cy1=sy;id=h1-Math.floor(h1)}else if(q2<f2)f2=q2}
        const mx=cx1/VS-h.gx-.5,my=cy1/VS-h.gy-.5,dc=Math.min(ext(mx,my)-.40,dr?drv(mx,my)-.27:9),jt=f2-f1-(b-.5)*.05;
        A=.82*(1-sg(e0,-.05,.09));R0=134;G0=106;B0=76;sh=1+(b-.5)*.3;
        if(dc<0&&jt>.10){const ed=sg(jt,.10,.30),nx=(vx-cx1),ny=(vy-cy1),lt=(-nx*.62+ny*.52)*(1-ed)*.75;
          const P=id<.16?[205,166,146]:id<.3?[178,176,170]:[214-id*26,202-id*28,180-id*30];R0=P[0];G0=P[1];B0=P[2];sh=(.90+.12*ed)*(1+lt)+(b-.5)*.10;A=1}
        else if(dc<0||jt<=.10&&d<.36)A=Math.max(A,.95);
      }else{
        /* calzada: losas grandes con bordillo alto y línea de latón */
        const w=.47,e=Math.min(d-w,dd-.28);if(e>.02)continue;A=1-sg(e,-.012,.02);
        const gr=[(dst(X+.03,Y)-dst(X-.03,Y)),(dst(X,Y+.03)-dst(X,Y-.03))],lt=(-gr[0]*.62+gr[1]*.52)*9;
        if(d>.36&&dd>.26){R0=232;G0=221;B0=198;const bev=d>.42?1:d<.385?-1:0;sh=1+bev*lt*.22+(b-.5)*.05;if(d<.385)sh*=.86}
        else{const u=gx/RP*1.500,v=gy/RP*1.500,row=Math.floor(v),q=(u+(row&1)*.5)%1,jt=Math.min(q,1-q,v%1,1-v%1),id=Math.sin(Math.floor(u+(row&1)*.5)*12.9+row*78.2)*43758.5,tn=(id-Math.floor(id)-.5)*.10;
          R0=138;G0=151;B0=156;sh=1+tn+(b-.5)*.07;if(jt<.05)sh*=.80;else if(jt<.09)sh*=1.06;sh*=.82+.18*sg(.35-d,0,.12);
          if(d<.045&&ar.length===2&&((gx+gy)%(RP*2))/RP<1.1){R0=240;G0=184;B0=62;sh=1}}
      }
      const o=((ty*RP+py)*n+tx*RP+px)*4;D[o]=R0*sh;D[o+1]=G0*sh;D[o+2]=B0*sh;D[o+3]=255*A}
  }
  x.putImageData(im,0,0);return c}
/* solo se repinta el trozo cuyas calles han cambiado */
function roadLayer(i,j){const k=j*CN+i;let sg='',any=0;for(let y=j*CF;y<Math.min(N,(j+1)*CF);y++)for(let x=i*CF;x<Math.min(N,(i+1)*CF);x++){const h=H[y*N+x];if(h.road){any=1;sg+=h.i+':'+h.road+rmask(h)+'.'+RD[h.i]+(T_(x+1,y+1)?.road?1:0)+(T_(x-1,y+1)?.road?1:0)+(T_(x+1,y-1)?.road?1:0)+(T_(x-1,y-1)?.road?1:0)+','}}
  if(!any)return null;const o=RL[k];if(o&&o.s===sg)return o.c;if(o&&rbud<1)return undefined;rbud--;const c=roadChunk(i,j);RL[k]={s:sg,c};return c}
let rbud=1;
let RC=[];
function roadsDraw(i0,i1,j0,j1){rbud=1;if(RV!==ver){RV=ver;drives();RC=[]}const cs=CS,O=N*TS/2;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i>=CN||j>=CN)continue;const k=j*CN+i;if(RC[k]===undefined)RC[k]=roadLayer(i,j);const c=RC[k]===undefined?RL[k]?.c:RC[k];if(c)cx.drawImage(c,i*cs-O,j*cs-O,cs,cs)}}
const rmask=h=>{let m=0;const f=(dx,dy,b)=>{const o=T_(h.gx+dx,h.gy+dy);if(o&&o.road)m|=b};f(1,0,1);f(0,1,2);f(-1,0,4);f(0,-1,8);return m};
const CV_=[];let alrt=null,sel=-1,pl=null,ghost=-1,rp=null,over=false,parts=[],nd=0,walk=[];
const lite=mk(64,64);{const x=lite.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,180,80,.55)');g.addColorStop(.4,'rgba(255,150,60,.2)');g.addColorStop(1,'rgba(255,140,50,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
const blades=(x,y,t)=>{cx.save();cx.translate(x,y);cx.rotate(t);for(let i=0;i<3;i++){cx.rotate(Math.PI*2/3);poly(cx,'#c9c0ae',-1,0,-2,-6,.6,-23,1.600,-7,1.400,0);poly(cx,'#f7f0e0',-1,0,-2,-6,.4,-23,.2,-6,.4,0)}el(cx,'#cf4630',0,0,2.200);el(cx,'#ef7a5c',-.5,-.5,1);cx.restore()};
const PC=['#cf4630','#1f8f8f','#f0b232','#d9689a','#efe6d2','#5f7fb0'];
function person(x,y,c,t){if(RZ){const g=RZ.gente,b=still?0:Math.abs(Math.sin(t))*.7,p=g.p[c%g.p.length],h=g.c[c%2];el(cx,'rgba(20,30,40,.28)',x+.9,y-.1,1.7,.8);
    if(rz_==='n'){/* tallo, manto y una luz en la frente */poly(cx,p,x-1.4,y,x-.5,y-3.4-b,x+.5,y-3.4-b,x+1.4,y);el(cx,h,x,y-4.3-b,1,1.25);cx.strokeStyle='#7db35a';cx.lineWidth=.45;cx.beginPath();cx.moveTo(x,y-5.4-b);cx.quadraticCurveTo(x+.2,y-6.8-b,x+1.2,y-6.6-b);cx.stroke();el(cx,g.luz,x+1.3,y-6.5-b,.6)}
    else{/* bloque ancho con una grieta encendida */poly(cx,p,x-1.7,y,x-1.5,y-2.9-b*.4,x-.5,y-3.8-b*.4,x+.8,y-3.7-b*.4,x+1.7,y-2.5-b*.4,x+1.5,y);poly(cx,h,x-.8,y-3.5-b*.4,x-.4,y-4.9-b*.4,x+.6,y-4.8-b*.4,x+.9,y-3.4-b*.4);rect(cx,g.luz,x-.5,y-4.3-b*.4,1,.45);rect(cx,g.luz,x-.2,y-2.6-b*.4,.4,1.5)}return}el(cx,'rgba(20,30,40,.28)',x+.9,y-.1,1.700,.8);const b=still?0:Math.abs(Math.sin(t))*.7;poly(cx,PC[c%6],x-1.200,y,x-.8,y-3-b,x+.8,y-3-b,x+1.200,y);el(cx,c%3?'#e8b48c':'#94603f',x,y-4-b,1.050)}
/* vecinos paseando por las calles */
function walkers(dt){const n=Math.min(46,Math.floor(popN()/2.200));if(walk.length<n&&Math.random()<dt*4){const b=G.bs[Math.floor(Math.random()*G.bs.length)],r=ringOf(b.t,b.i,1).filter(o=>o.road);if(r.length){const o=r[Math.floor(Math.random()*r.length)];walk.push({a:o.i,b:o.i,f:1,c:Math.floor(Math.random()*30),l:20+Math.random()*40,s:.7+Math.random()*.5,o:Math.random()<.5?-1:1,p:-1})}}
  for(const w of walk){w.l-=dt;w.f+=dt*w.s*2*(spd||0);if(w.f>=1){w.f=0;const p=w.a;w.a=w.b;let l=NB[w.a].filter(i=>H[i].road&&i!==p);if(!l.length)l=NB[w.a].filter(i=>H[i].road);if(!l.length||!H[w.a].road||w.l<0){w.x=1;continue}w.b=l[Math.floor(Math.random()*l.length)]}}walk=walk.filter(w=>!w.x)}
const boxT=(t,i)=>{const[w,h]=B[t].s;return[H[i].x-TS/2,H[i].y-TS/2,w*TS,h*TS]};
const corners=(x,y,w,h,c)=>{cx.strokeStyle=c;cx.lineWidth=2;cx.lineCap='round';const k=6;cx.beginPath();for(const[X,Y,a,b]of[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){cx.moveTo(X+a*k,Y);cx.lineTo(X,Y);cx.lineTo(X,Y+b*k)}cx.stroke()};
const good=(t,h)=>t==='derribo'?h.t===4&&zone()[h.i]:t==='resinera'?h.amb:t==='puerto'?h.t===0&&NB[h.i].some(i=>land(H[i]))&&WLD.H[cIx(h.i)].oc:t==='huerto'?h.fert:t==='tala'?h.t===2:t==='cantera'?h.t===3:t==='mina'?h.mena:t==='geo'?h.t===6:t==='pozo'?(h.t===0||h.t===5)&&NB[h.i].some(i=>H[i].t!==h.t):0;
/* posición de una carreta entre dos pasos de simulación, con las curvas redondeadas */
function cartPos(c){let k=c.k,f=c.f+(cur?0:acc*(c.v||0));const L=c.p.length;if(f>=1&&k<L-2){k++;f-=1}if(f>1)f=1;const A=H[c.p[k]],Q=H[c.p[Math.min(k+1,L-1)]];let a,b,d,t;
  if(f<.5){const P=k?H[c.p[k-1]]:null;b=A;d={x:(A.x+Q.x)/2,y:(A.y+Q.y)/2};a=P?{x:(P.x+A.x)/2,y:(P.y+A.y)/2}:{x:A.x*2-d.x,y:A.y*2-d.y};t=f+.5}
  else{const R=k+2<L?H[c.p[k+2]]:null;b=Q;a={x:(A.x+Q.x)/2,y:(A.y+Q.y)/2};d=R?{x:(Q.x+R.x)/2,y:(Q.y+R.y)/2}:{x:Q.x*2-a.x,y:Q.y*2-a.y};t=f-.5}
  const u=1-t,x=u*u*a.x+2*u*t*b.x+t*t*d.x,y=u*u*a.y+2*u*t*b.y+t*t*d.y;let dx=u*(b.x-a.x)+t*(d.x-b.x),dy=u*(b.y-a.y)+t*(d.y-b.y);const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  return{x,y,dx,dy,d:(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8,lane:1.700,sea:A.t===0&&!A.b||Q.t===0&&!Q.b}}
/* índices por fila: naturaleza y farolas */
/* ---------- Obras ----------
   BN: edificios recién terminados, que dan un bote al soltarse el andamio */
const BN=new Map();
function built(b){const[x,y,w,h]=boxT(b.t,b.i);BN.set(b.id,performance.now());FX.push({k:'o',x,y,w,h,t:0,d:1.3})}
function putB(b,n,c,q){const t0=still?0:BN.get(b.id);if(t0){const k=(performance.now()-t0)/620;if(k>=1)BN.delete(b.id);else{const s=Math.sin(k*8.5)*(1-k)*(1-k)*.13,Y=q[1]+q[3];cx.save();cx.translate(c.x,Y);cx.scale(1-s*.55,1+s);put(n,0,c.y-Y);cx.restore();return}}put(n,c.x,c.y)}
const WOOD='#c98f4e',WOODD='#7a4c2a';
function plank(x0,y0,x1,y1,w){cx.lineCap='round';cx.strokeStyle=WOODD;cx.lineWidth=w+1;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke();cx.strokeStyle=WOOD;cx.lineWidth=w;cx.beginPath();cx.moveTo(x0-.2,y0-.3);cx.lineTo(x1-.2,y1-.3);cx.stroke()}
function obra(b,n,c,q,t,far){
  const a=AT[n],p=1-b.bt/B[b.t].bt,[x,y,w,h]=q,B_=y+h,top=c.y-a[5]*K,H_=Math.min(B_-top,92);if(still)t=0;t+=b.id*1.7;
  /* solar excavado y losa que se va llenando */
  rect(cx,'#6f5238',x+1,y+1,w-2,h-2);rect(cx,'#8a6848',x+2,y+3,w-4,h-5);const f=clamp(p/.16,0,1);if(f>0){rect(cx,'#a79c8c',x+3,y+4,(w-6)*f,h-7);rect(cx,'#c4b9a6',x+3,y+4,(w-6)*f,1.2)}
  if(!far&&p<.3){cx.strokeStyle='#f3ead2';cx.lineWidth=.6;cx.strokeRect(x+1.5,y-1,w-3,h-1);for(const[X,Y]of[[x+1.5,y+1],[x+w-1.5,y+1],[x+1.5,B_],[x+w-1.5,B_]])plank(X,Y,X,Y-5,1)}
  /* la forma final se adivina, y el edificio crece desde abajo */
  cx.globalAlpha=.17;put(n,c.x,c.y);cx.globalAlpha=1;const r=clamp((p-.14)/.8,0,1),cu=B_-(B_-top)*r;
  if(r>0){cx.save();cx.beginPath();cx.rect(x-40,cu,w+110,B_-cu+30);cx.clip();put(n,c.x,c.y);cx.restore()}
  if(far){rect(cx,IN,c.x-15,B_+2,30,4.5);rect(cx,'#ffc83a',c.x-14,B_+3,28*p,2.5);return}
  if(r>0&&r<1&&!still){/* chispas en la última hilada */for(let i=0;i<5;i++){const k=(t*1.6+i*.37)%1,X=x+4+((i*37+Math.floor(t*1.6+i*.37)*53)%100)/100*(w-8);cx.fillStyle=`rgba(255,${210-k*90|0},90,${1-k})`;cx.fillRect(X+(k*7-2)*(i%2?1:-1),cu-1-k*7+k*k*11,1.3,1.3);if(k<.35)el(cx,`rgba(255,240,190,${.55*(1-k*2.8)})`,X,cu,2.6)}}
  /* andamio: sube por delante de la obra y al final se desmonta */
  const up=clamp(p*1.25,0,1)*(p>.93?(1-p)/.07:1),ah=Math.max(5,Math.min(H_*.86,44)*up),px=[x+2,x+w/2,x+w-2],lv=Math.floor(ah/10);
  for(const X of px)plank(X,B_-.5,X,B_-ah-2,1.3);for(let i=1;i<=lv;i++)plank(x,B_-i*10,x+w,B_-i*10,1.7);for(let i=0;i<lv;i++){const m=i%2;plank(px[m],B_-i*10-1,px[m+1],B_-i*10-9,.7)}
  if(lv>0){cx.strokeStyle=WOODD;cx.lineWidth=.7;const X=x+w*.8;cx.beginPath();cx.moveTo(X,B_);cx.lineTo(X,B_-lv*10);cx.moveTo(X+3,B_);cx.lineTo(X+3,B_-lv*10);for(let i=1;i<lv*4;i++){cx.moveTo(X,B_-i*2.5);cx.lineTo(X+3,B_-i*2.5)}cx.stroke()}
  /* cuadrilla: uno pasea por el andamio y otros dos martillean */
  if(lv>0){const k=(Math.sin(t*.7)+1)/2;person(x+4+k*(w-8),B_-lv*10-.8,b.id,t*9)}
  for(let i=0;i<(w>45?3:2);i++){const X=x+w*(.2+i*.28),Y=B_+2.5+(i%2)*1.5,s=still?0:Math.max(0,Math.sin(t*7+i*2.1));person(X,Y,b.id+i+1,0);cx.save();cx.translate(X+1.3,Y-2.6);cx.rotate(-1.5+s*1.6);rect(cx,WOODD,0,-.35,3,.7);rect(cx,'#5d6a74',2.4,-1,1.3,2);cx.restore()}
  /* material que se va gastando */
  const pl_=Math.ceil((1-p)*5);for(let i=0;i<pl_;i++)rect(cx,i%2?'#c98f4e':'#b57c40',x-9,B_-1-i*1.8,8,1.6);for(let i=0;i<Math.ceil((1-p)*4);i++){rect(cx,'#8d857d',x+w+2+(i%2)*3.6,B_-3-(i>>1)*2.8,3.3,2.6);rect(cx,'#b5aca2',x+w+2+(i%2)*3.6,B_-3-(i>>1)*2.8,3.3,.8)}
  /* grúa: gira, baja la carga y vuelve a por otra */
  if(w>=40&&p<.95){const gx=x+w-3,gy=y+6,gh=Math.min(H_*.8,44)+18,ty=gy-gh,cy=(t*.16)%1,an=2.5+Math.sin(cy*6.283)*.95,J=w*.72,ex=gx+Math.cos(an)*J,ey=ty+Math.sin(an)*J*.42,dn=6+(.5-.5*Math.cos(cy*12.566))*Math.max(6,gh*.45),ld=cy<.5;
    el(cx,'rgba(20,30,45,.2)',ex+7,Math.min(B_-3,ey+gh*.9),4,2);cx.lineCap='round';const ln=(X,Y,x1,y1,w,c)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(x1,y1);cx.stroke()};
    ln(gx-1.6,gy,gx-1.6,ty,1.1,'#b97f14');ln(gx+1.6,gy,gx+1.6,ty,1.1,'#f0b232');cx.strokeStyle='#d99a20';cx.lineWidth=.6;cx.beginPath();for(let i=0;i*4<gh-3;i++){const Y=gy-i*4;cx.moveTo(gx-1.6,Y);cx.lineTo(gx+1.6,Y-4);cx.moveTo(gx+1.6,Y);cx.lineTo(gx-1.6,Y-4)}cx.stroke();
    const bx=gx-Math.cos(an)*J*.34,by=ty-Math.sin(an)*J*.14;ln(bx,by,ex,ey,2.4,'#9a6a10');ln(bx,by-.5,ex,ey-.5,1.5,'#ffc83a');ln(gx,ty-7,ex,ey,.5,'#5d6a74');ln(gx,ty-7,bx,by,.5,'#5d6a74');ln(gx,ty,gx,ty-7,1.2,'#f0b232');rect(cx,'#5d6a74',bx-2.4,by-1,4.8,4);rect(cx,'#d63a30',gx-2.4,ty-1.5,4.8,3.6);rect(cx,'#a9dfe0',gx-1.6,ty-.7,2,1.8);
    ln(ex,ey,ex,ey+dn,.55,'#3d4a52');if(ld){const m=[['#c98f4e','#8a5a2f'],['#b5aca2','#857c74'],['#cf4630','#96301f']][Math.floor(t*.16)%3];rect(cx,m[1],ex-3,ey+dn,6,4.6);rect(cx,m[0],ex-3,ey+dn,6,1.8)}else el(cx,'#3d4a52',ex,ey+dn+.6,.9)}
  if(!still&&Math.random()<.05)parts.push({x:x+Math.random()*w,y:B_-2,l:1.6,m:1.6,c:'#d9c6a0',r:2.2});
  rect(cx,IN,c.x-15,B_+7,30,4.5);rect(cx,'#ffc83a',c.x-14,B_+8,28*p,2.5);
}
/* ---------- Grietas, criaturas y disparos ---------- */
function drawRift(g,t,lights){const h=H[g.i],op=G.ne[g.j]>0;if(!op){put('flor',h.x,h.y,.7);return}
  const hot=G.wg&&(G.wd||G.sq&&G.sq.length)&&G.wg.includes(g.i),u=still?.6:.5+.5*Math.sin(t*(hot?7:1.6)+g.i),gr=cx.createRadialGradient(h.x,h.y,2,h.x,h.y,hot?52:34);gr.addColorStop(0,`rgba(255,96,40,${(hot?.55:.26)*(.5+u*.5)})`);gr.addColorStop(1,'rgba(255,80,30,0)');put('grieta',h.x,h.y,1);cx.fillStyle=gr;cx.fillRect(h.x-54,h.y-54,108,108);lights.push([h.x,h.y,'grieta*',h.x,h.y,64]);
  if(!still&&Math.random()<(hot?.3:.05))parts.push({x:h.x+(Math.random()-.5)*22,y:h.y-3,l:hot?1.8:2.8,m:hot?1.8:2.8,c:'#5a5260',r:3})}
/* camino previsto desde una grieta hasta lo que tiene más cerca */
function drawWay(i,t,strong){const b=nextTo(i),a=H[i];if(!b)return;const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,u=dx/L,v=dy/L,s=1/Math.max(.55,cam.z);cx.strokeStyle=`rgba(214,58,48,${strong?.9:.55})`;cx.lineWidth=(strong?3.2:2.2)*s;cx.lineCap='round';cx.setLineDash([1,8*s]);cx.lineDashOffset=still?0:-t*22;cx.beginPath();cx.moveTo(a.x+u*30,a.y+v*30);cx.lineTo(b.x-u*20,b.y-v*20);cx.stroke();cx.setLineDash([]);
  const X=b.x-u*16,Y=b.y-v*16,q=6*s;cx.fillStyle=`rgba(214,58,48,${strong?.95:.7})`;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X-u*q*1.7+v*q,Y-v*q*1.7-u*q);cx.lineTo(X-u*q*1.7-v*q,Y-v*q*1.7+u*q);cx.fill()}
const EH={ab:17,ve:22,pi:20,es:27,to:22,co:26,ma:74};
function drawFoe(e,x,y,t,lights){
  const D=(Math.round(Math.atan2(e.vy,e.vx)/(Math.PI/4))+8)%8;if(e.vx||e.vy)e.D=D;const q=e.D??2,go=e.vx||e.vy,bob=still?0:Math.abs(Math.sin(t*6+x*.1));let n,Y=y,s=1;
  if(e.ug){put('tierra',x,y,.95+(still?0:Math.sin(t*9)*.05));if(!still&&Math.random()<.12)parts.push({x:x-e.vx*.3+(Math.random()-.5)*6,y:y-e.vy*.3,l:1.4,m:1.4,c:'#a98660',r:2.4});return}
  if(e.k==='ab'){n='abrojo_'+(still?0:Math.floor(t*(go?11:3)+e.x*.1)&3);Y=y+3;s=1.05}
  else if(e.k==='ve'){n='velo_'+[0,1,2,1][still?1:Math.floor(t*5+e.x*.1)&3];Y=y-(e.pe?20:10)+(still?0:Math.sin(t*3+e.x)*2);s=1.1;if(e.pe){const g=.35+.2*Math.sin(t*3);el(cx,`rgba(60,40,80,${g})`,x,y-4,20,13)}}
  else{n={co:'costron_',pi:'pinzas_',es:'escupidor_',to:'barreno_',ma:'madrepora_'}[e.k]+q;Y=y+(go?bob*(e.k==='ma'?1.6:1):0);if(e.k==='es'&&e.cd>2.6)s=1.08;if(e.k==='ma'&&!still)s=1+Math.sin(t*2.2)*.012}
  if(e===foe){const r=(e.k==='ma'?34:13)+(still?0:Math.sin(t*6));cx.strokeStyle='#fff';cx.lineWidth=2.6;cx.beginPath();cx.ellipse(x,y,r,r*.7,0,0,7);cx.stroke();cx.strokeStyle='#d63a30';cx.lineWidth=1.4;cx.stroke()}
  if(e.sf>0&&!still)Y+=Math.sin(t*50)*.6;put(n,x,Y,s);if(AT[n+'*'])lights.push([x,Y-5,n+'*',x,Y,e.k==='ma'?90:22,s]);
  if(e.we>0){for(let i=0;i<3;i++){const k=still?.4:(t*1.3+i*.33)%1;el(cx,`rgba(90,190,225,${.85*(1-k)})`,x+(i-1)*5,Y-10+k*11,1,1.6)}}
  if(e.na>0){cx.strokeStyle=`rgba(143,240,224,${Math.min(.8,e.na*.3)})`;cx.lineWidth=1;cx.beginPath();cx.ellipse(x,y-2,e.k==='ma'?30:11,e.k==='ma'?17:7,0,0,7);cx.stroke()}
  const m=mhp(e),w=e.k==='ma'?40:13,by=y-EH[e.k]*(e.k==='ma'?1:1);if(e.hp<m*.98){rect(cx,'#0d3640',x-w/2-.5,by,w+1,e.k==='ma'?4:2.6);rect(cx,'#ff7a4a',x-w/2,by+.5,w*clamp(e.hp/m,0,1),e.k==='ma'?3:1.6)}}
const jag=(p,a)=>{cx.beginPath();cx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const[A,C]=p[i-1],[D,E]=p[i],n=5;for(let j=1;j<=n;j++){const k=j/n,o=j<n?(Math.random()-.5)*a:0;cx.lineTo(A+(D-A)*k-(E-C)/60*o,C+(E-C)*k+(D-A)/60*o+(j<n?(Math.random()-.5)*3:0))}}cx.stroke()};
function drawShot(e,k,t){
  if(e.k==='p'){const x=e.x+(e.X-e.x)*k,y=e.y+(e.Y-e.y)*k-Math.sin(k*Math.PI)*18;el(cx,'#4b4640',x,y,2.6);el(cx,'#b9aca0',x-.6,y-.7,1.5)}
  else if(e.k==='a'){const q=k<.3?k/.3:1-(k-.3)/.7,x=e.x+(e.X-e.x)*q,y=e.y+(e.Y-e.y)*q,an=Math.atan2(e.Y-e.y,e.X-e.x);cx.strokeStyle='#efe6d2';cx.lineWidth=.8;cx.beginPath();cx.moveTo(e.x,e.y);cx.quadraticCurveTo((e.x+x)/2,(e.y+y)/2+(k>.3?6:1),x,y);cx.stroke();cx.save();cx.translate(x,y);cx.rotate(an);rect(cx,'#5d6a74',-9,-.8,11,1.6);poly(cx,'#dfe6ea',7,0,0,-3,1.5,0,0,3);cx.restore()}
  else if(e.k==='w'){for(let i=0;i<9;i++){const q=k*1.5-i*.055;if(q<0||q>1)continue;const x=e.x+(e.X-e.x)*q,y=e.y+(e.Y-e.y)*q-Math.sin(q*Math.PI)*13;el(cx,i%3?'rgba(110,205,235,.85)':'rgba(235,252,255,.95)',x+Math.sin(i*5)*1.4,y+Math.cos(i*7)*1.2,2.3-i*.13)}if(k>.6){const q=(k-.6)/.4;cx.strokeStyle=`rgba(200,240,250,${1-q})`;cx.lineWidth=1.6;cx.beginPath();cx.ellipse(e.X,e.Y+3,6+q*24,4+q*16,0,0,7);cx.stroke()}}
  else if(e.k==='g'){for(let i=0;i<34;i++){const a=i*2.4,r=e.R*Math.sqrt((i+.5)/34)*(.55+.5*k),q=Math.sin(k*Math.PI);el(cx,`rgba(${i%3?'214,140,255':'168,255,224'},${.42*q})`,e.x+Math.cos(a+k)*r,e.y+Math.sin(a+k)*r*.8-8-k*14*(i%4)/2,2.2+(i%4)*1.5)}}
  else if(e.k==='r'){if(k<.22){const q=k/.22,x=e.x+(e.X-e.x)*q,y=e.y+(e.Y-e.y)*q;cx.lineCap='round';cx.strokeStyle='rgba(79,208,255,.45)';cx.lineWidth=5;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(x,y);cx.stroke();cx.strokeStyle='#e9fbff';cx.lineWidth=1.4;cx.stroke();el(cx,'#3a3a48',x,y,3.4);el(cx,'#ffb36a',x-.8,y-.9,1.6)}else{const q=(k-.22)/.78;cx.strokeStyle=`rgba(255,180,106,${.8*(1-q)})`;cx.lineWidth=2.4;cx.beginPath();cx.ellipse(e.X,e.Y+3,34*Math.sqrt(q),22*Math.sqrt(q),0,0,7);cx.stroke();for(let i=0;i<9;i++){const a=i*.7,r=26*q;el(cx,`rgba(150,152,170,${1-q})`,e.X+Math.cos(a)*r,e.Y+Math.sin(a)*r*.6-18*q*(1-q)*(1+i%3),2-q)}}}
  else if(e.k==='z'){cx.lineJoin='round';cx.lineCap='round';cx.strokeStyle=`rgba(79,208,255,${.4*(1-k)})`;cx.lineWidth=6;jag(e.p,0);cx.strokeStyle=`rgba(225,250,255,${1-k*.7})`;cx.lineWidth=1.5;jag(e.p,still?0:9);cx.strokeStyle=`rgba(143,233,255,${.8*(1-k)})`;cx.lineWidth=.8;jag(e.p,still?0:22);for(const q of e.p.slice(1))el(cx,`rgba(190,244,255,${.6*(1-k)})`,q[0],q[1],7)}
  else if(e.k==='s'){const q=Math.min(1,k/.72),x=e.x+(e.X-e.x)*q,y=e.y+(e.Y-e.y)*q-Math.sin(q*Math.PI)*34;if(k<.72){for(let i=3;i>=0;i--){const r=Math.max(0,q-i*.04);el(cx,i?'rgba(120,230,90,.4)':'#8dff7a',e.x+(e.X-e.x)*r,e.y+(e.Y-e.y)*r-Math.sin(r*Math.PI)*34,3.6-i*.6)}el(cx,'#e9ffd9',x-.9,y-1,1.2)}else{const r=(k-.72)/.28;if(e.ok)for(let i=0;i<8;i++){const a=i*.785;el(cx,`rgba(130,235,95,${1-r})`,e.X+Math.cos(a)*r*17,e.Y+Math.sin(a)*r*11-4*(1-r),2.6*(1-r)+.4)}else{cx.strokeStyle=`rgba(255,210,110,${1-r})`;cx.lineWidth=2.6;cx.beginPath();cx.ellipse(e.X,e.Y-8,20+r*10,15+r*8,0,0,7);cx.stroke()}}}
  else if(e.k==='t'){for(let i=0;i<14;i++){const a=i*.449+e.x,r=(9+(i*37%11))*k*1.7,q=k*(1-k)*4;poly(cx,['#8a6242','#6d4a34','#a98660'][i%3],e.x+Math.cos(a)*r-2,e.y+Math.sin(a)*r*.7-q*(8+i%5*3),e.x+Math.cos(a)*r+1.8,e.y+Math.sin(a)*r*.7-q*(8+i%5*3)-1.6,e.x+Math.cos(a)*r+.6,e.y+Math.sin(a)*r*.7-q*(8+i%5*3)+2.2)}el(cx,`rgba(169,134,96,${.5*(1-k)})`,e.x,e.y,10+k*20,7+k*13)}
  else if(e.k==='u'){const n=e.big?26:e.w>20?16:4;for(let i=0;i<n;i++){const u=i/n*4,s=u|0,f=u-s,x=s===0?e.x+f*e.w:s===1?e.x+e.w:s===2?e.x+e.w-f*e.w:e.x,y=s===0?e.y:s===1?e.y+f*e.h:s===2?e.y+e.h:e.y+e.h-f*e.h,ox=x-(e.x+e.w/2),oy=y-(e.y+e.h/2),m=k*(e.big?.45:.28),r=(e.w>20?4.5:2.4)*(.6+k)*(e.big?1.5:1);el(cx,`rgba(${i%2?'222,204,168':'200,180,146'},${.62*(1-k)})`,(e.big?e.x+e.w/2+ox*(.3+m*2+(i%3)*.2):x+ox*m),(e.big?e.y+e.h/2+oy*(.3+m*2+(i%3)*.2):y+oy*m)-k*5,r)}}
  else if(e.k==='o'){const X=e.x+e.w/2,Y=e.y+e.h/2,B_=e.y+e.h;if(k<.55){const q=k/.55;for(let i=0;i<18;i++){const a=i*.349;el(cx,`rgba(226,210,176,${.6*(1-q)})`,X+Math.cos(a)*e.w*(.5+q*.32),B_-4+Math.sin(a)*e.h*(.2+q*.16),(3+q*5)*(e.w>45?1.15:.9))}/* tablones que caen */for(let i=0;i<5;i++){cx.save();cx.translate(e.x+e.w*(i+.5)/5,B_-22*(1-q*q)+3);cx.rotate((i-2)*.5*q*2);cx.globalAlpha=1-q*q;rect(cx,WOODD,-6,-1,12,2.2);rect(cx,WOOD,-6,-1,12,1.5);cx.restore()}cx.globalAlpha=1}
    for(let i=0;i<20;i++){const a=i*2.4,v=16+(i*29%23),q=k*1.25,x=X+Math.cos(a)*v*q*1.5,y=Y-e.h*.35-(v*2.4*q-46*q*q)+Math.sin(a)*4;if(q>1.25)continue;cx.save();cx.globalAlpha=clamp((1-k)*2.2,0,1);cx.translate(x,y);cx.rotate(a+t*7);rect(cx,['#ffc83a','#d63a30','#1f8f8f','#fff','#d9689a'][i%5],-1.4,-.8,2.8,1.6*Math.abs(Math.cos(t*9+i))+.3);cx.restore()}}
}
/* unicornios del centro hípico: dan vueltas al picadero, saltan los obstáculos y el potro sigue a su madre */
const UNI=[[0,1,1],[-.44,1,.62],[2.35,.86,1],[4.15,1.05,.94]];/* por dónde van, a qué distancia del centro y tamaño */
function unis(b,c,t,lights,dt,far){const on=b.ef>0&&!b.brk&&!still,l=[],w=.52,o=(on?t*w:0)+b.id*1.7;for(const[f,r,z]of UNI){const a=o+f,x=c.x+Math.cos(a)*23.5*r,y=c.y+8.4+Math.sin(a)*11*r;
    /* saltos en lo más cerca y lo más lejos de la pista */const s=((a%Math.PI)+Math.PI)%Math.PI-Math.PI/2,j=on&&Math.abs(s)<.30?Math.cos(s/.30*1.5708)*(z<.7?5:6.5):0,q=Math.atan2(Math.cos(a)*10.6,-Math.sin(a)*23.5);l.push([y,x,((Math.round(q/(Math.PI/4))%8)+8)%8,j>.5?1:on?Math.floor(t*7.5+f*3)&3:0,z*.86,j])}
  l.sort((p,q)=>p[0]-q[0]);for(const[y,x,d,f,z,j]of l){const n='uni_'+d+'_'+f;if(j>0)el(cx,'rgba(20,30,40,.22)',x+2,y-.4,5*z,1.7*z);put(n,x,y-j,z);if(AT[n+'*'])lights.push([x,y-j,n+'*',x,y-j,0,z]);if(on&&!far&&z>.7&&Math.random()<dt*2.2)parts.push({x:x-Math.sin(d*.785)*2-4*Math.cos(d*.785),y:y-j-5,l:.9,m:.9,c:['#ffb3cf','#ffe08a','#a8ece0','#cdb4ff'][Math.random()*4|0],r:.5,z:.7,a:.95})}}
/* cestas de la noria */
function gondolas(c,a){const x=c.x,y=c.y-24.5,r=23.8;for(let i=0;i<12;i++){const q=a+i*.5236,X=x+Math.cos(q)*r,Y=y+Math.sin(q)*r;cx.strokeStyle='#5d6a74';cx.lineWidth=.5;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X,Y+2);cx.stroke();const k=['#1f8f8f','#d63a30','#f0b232','#d9689a'][i%4];rect(cx,'#0d3640',X-2.6,Y+1.6,5.2,4.6);rect(cx,k,X-2.2,Y+3.6,4.4,2.2);rect(cx,'#ffe7b0',X-2.2,Y+2,4.4,1.6)}}
/* cohete en la plataforma: se ve crecer según llegan las piezas */
function pad_(b,c){if(!b.job||b.brk)return;const X=c.x-7,Y=c.y+3,h=66*(b.pr||0);cx.globalAlpha=.15;put('cohete',X,Y);cx.globalAlpha=1;if(h>1){cx.save();cx.beginPath();cx.rect(X-40,Y+16-h-8,90,h+26);cx.clip();put('cohete',X,Y);cx.restore()}}
function flame(x,y,s,t){for(let i=0;i<3;i++)el(cx,['rgba(255,120,40,.55)','rgba(255,190,80,.8)','rgba(255,250,220,.95)'][i],x,y+(9-i*2.5)*s,(5.5-i*1.5)*s,(13-i*3.5)*s*(1+Math.sin(t*40+i)*.12))}
function flights(t,dt){for(let i=LZ.length-1;i>=0;i--){const f=LZ[i];let b=f.b?byId[f.b]:null;if(!b)b=G.bs.find(o=>o.t==='cosmo'&&!o.bt);if(!b){LZ.splice(i,1);continue}f.t+=dt*(cur?0:1);const c=ctr(b),X=c.x-7,Y=c.y+3;let y=0,on=1;
    if(f.k==='up'){const q=Math.max(0,f.t-1.3);y=-(q*q*46);if(f.t>5.2){LZ.splice(i,1);if(f.au){toast(f.j==='ani'?'El anillo de pliegue está abierto: el doble de alcance y naves tres veces más rápidas':f.j==='sat'?'Satélite en órbita: se abre la niebla y habrá más tiempo para preparar cada ataque':f.j==='col'?`La nave espera en órbita de ${PLN[f.to].n}: elegid cuándo bajar`:f.j==='sup'?`Suministros entregados en ${PLN[f.to].n}`:'En camino. Podéis seguirla en la galaxia');continue}if(f.j==='ani'){openSys();if(SYv)toast('El anillo de pliegue está abierto: el doble de alcance y naves tres veces más rápidas')}else if(f.j==='son'||f.j==='min')openGal(f.to);else if(f.to>=0&&sidOf(f.to)!==sidOf(G.pid))openGal(sidOf(f.to));else if(f.to>=0)openSys(f.to,{from:G.pid,to:f.to,t:0,k:f.j});else toast('Satélite en órbita: se abre la niebla y habrá más tiempo para preparar cada ataque');continue}}
    else{const T=f.t;if(T<3)y=-((3-T)**2)*60;else if(T<5)on=0;else y=-((T-5)**2)*60;if(T>8){LZ.splice(i,1);continue}}
    const j=on&&!still&&y>-40?(Math.random()-.5)*1.2:0;el(cx,`rgba(20,35,50,${clamp(.3+y/900,0,.3)})`,X-y*.35,Y+8-y*.1,13,8);if(on)flame(X+j,Y+6+y,1.15,t);put('cohete',X+j,Y+y);
    if(on&&!still&&y>-150)for(let k=0;k<2;k++)parts.push({x:X+(Math.random()-.5)*(y>-20?70:22),y:Y+12+(y>-60?(Math.random()-.5)*20:y+20),l:1.8,m:1.8,c:'#f4ece2',r:6})}}
function firework(e,k){const C=['#ffc83a','#ff7a5c','#6fd8ca','#ff9cc4','#fff1c9'][e.c];if(k<.28){const q=k/.28;el(cx,C,e.x,e.y+46*(1-q)*(1-q),1.3);return}const q=(k-.28)/.72,r=34*(1-(1-q)**3);cx.globalAlpha=1-q;for(let i=0;i<22;i++){const a=i*.2856,m=i%2?1:.62;el(cx,i%3?C:'#fff',e.x+Math.cos(a)*r*m,e.y+Math.sin(a)*r*m+q*q*14,1.5*(1-q*.6))}cx.globalAlpha=1}
/* tres drones por hangar: van a lo que esté roto o en obras, y si no hay nada patrullan. Solo dibujo */
const DR=new Map();
function dronesDraw(t,dt,X0,X1,Y0,Y1){const hs=G.bs.filter(b=>b.t==='hangar'&&!b.bt&&!b.brk&&b.ef>0&&G.dr>0);if(!hs.length)return;const w=G.bs.filter(b=>b.brk||b.hp!==undefined||b.bt);let n=0;
  for(const b of hs){const c=ctr(b);let l=DR.get(b.id);if(!l)DR.set(b.id,l=[0,1,2].map(i=>({x:c.x+i*12-12,y:c.y+12,i})));
    for(const d of l){const g=w.length?ctr(w[n++%w.length]):null,a=t*.35+d.i*2.09+b.id,X=g?g.x+Math.cos(t*1.7+d.i*2)*13:c.x+Math.cos(a)*(70+d.i*26),Y=g?g.y+Math.sin(t*1.7+d.i*2)*9:c.y+Math.sin(a*1.2)*(48+d.i*18),q=Math.hypot(X-d.x,Y-d.y)||1,v=Math.min(q,95*dt*(spd?1:0));d.x+=(X-d.x)/q*v;d.y+=(Y-d.y)/q*v;
      if(d.x<X0-30||d.x>X1+30||d.y<Y0-30||d.y>Y1+60)continue;const y=d.y-30+(still?0:Math.sin(t*4+d.i)*1.6);el(cx,'rgba(20,35,50,.25)',d.x+8,d.y+2,5,3);if(g&&q<22&&!still){cx.strokeStyle=`rgba(143,233,255,${.45+.4*Math.sin(t*22+d.i)})`;cx.lineWidth=1;cx.beginPath();cx.moveTo(d.x,y+4);cx.lineTo(g.x,g.y-6);cx.stroke();el(cx,'rgba(255,240,190,.8)',g.x+(Math.random()-.5)*6,g.y-6+(Math.random()-.5)*5,1.4)}put('dron',d.x,y,.62)}}}
let PRR=[],LR=[],PRo=null,LRv=-1;function index_(){if(PRo!==PR){PRo=PR;PRR=Array.from({length:N},()=>[]);PR.forEach((p,i)=>p&&PRR[(i/N)|0].push([p,H[i]]))}if(LRv!==ver){LRv=ver;LR=Array.from({length:N},()=>[]);for(const i of RS){const h=H[i];if((h.gx*7+h.gy*13)%17===0)LR[h.gy].push(h)}}}
function draw(ts,dt){
  index_();
  if(slide){const q=still||Math.abs(slide)<.5?slide:slide*Math.min(1,dt*9);cam.x+=q;slide-=q;lim()}
  view();const z=cam.z,t=ts/1000,X0=cam.x-VW/2/z,X1=cam.x+VW/2/z,Y0=cam.y-VH/2/z,Y1=cam.y+VH/2/z,O=N*TS/2,far=z<.62;
  if(cx!==vx){vx.setTransform(1,0,0,1,0,0);vx.clearRect(0,0,cv.width,cv.height)}
  cx.setTransform(SD,0,0,SD,0,0);cx.fillStyle='#c6dadd';cx.fillRect(0,0,VW,VH);
  cx.setTransform(SD*z,0,0,SD*z,SD*(VW/2-cam.x*z),SD*(VH/2-cam.y*z));cx.imageSmoothingEnabled=true;
  {const q=SD*z*K;pk=q<.3?2:q<.62?1:0}fogTick(dt);
  const t0=clamp(Math.floor((X0+O)/TS)-4,0,N-1),t1=clamp(Math.floor((X1+O)/TS)+4,0,N-1),u0=clamp(Math.floor((Y0+O)/TS)-2,0,N-1),u1=clamp(Math.floor((Y1+O)/TS)+13,0,N-1);
  /* suelo: primero una versión ligera, y la nítida llega del trabajador sin parar el dibujo */
  const cs=CS,CP=z*SD>1.15?CPH:CPL;let bl=4,bh=wk?3:1;CU++;const vk=(i,j)=>{for(let y=Math.max(0,j*CF-6);y<Math.min(N,(j+1)*CF+6);y+=3)for(let x=Math.max(0,i*CF-6);x<Math.min(N,(i+1)*CF+6);x+=3)if(!H[y*N+x].fog)return 1;return 0};
  const mxi=(t0+t1)/2/CF,mxj=(u0+u1)/2/CF,need=[];
  for(let j=u0/CF|0;j<=Math.min(CN-1,u1/CF);j++)for(let i=t0/CF|0;i<=Math.min(CN-1,t1/CF);i++){const k=j*CN+i,c=CH[k];if(c){c.u=CU;cx.drawImage(c,i*cs-O,j*cs-O,cs+.4,cs+.4);if(c.cp<CP)need.push([Math.hypot(i-mxi,j-mxj)+9,i,j,k]);continue}
    let l=CL[k];if(!l){if(CV_[k]===fv||(!vk(i,j)&&(CV_[k]=fv,1)))continue;if(bl-->0)l=CL[k]=toCv(chunkPx(i,j,6),6);else continue}
    cx.drawImage(l,i*cs-O,j*cs-O,cs+.4,cs+.4);if(z>.5)need.push([Math.hypot(i-mxi,j-mxj),i,j,k])}
  if(need.length){need.sort((a,b)=>a[0]-b[0]);for(const[,i,j,k]of need){if(bh<1)break;if(wk){if(wkN>2)break;if(WQ.has(k))continue;WQ.add(k);wkN++;wk.postMessage({i,j,k,g:wkG,cp:CP})}else (CH[k]=toCv(chunkPx(i,j,CP),CP)).cp=CP;bh--}
    if(CU%60===0){const a=CH.map((c,k)=>c?[c.u||0,k]:0).filter(Boolean);let px=a.reduce((s,q)=>s+CH[q[1]].width**2,0);if(px>13e6){a.sort((p,q)=>p[0]-q[0]);for(const[u,k]of a){if(px<11e6||u>=CU-2)break;px-=CH[k].width**2;CH[k].width=0;CH[k]=null}}}}
  /* destellos del agua */
  if(!still&&!far&&cx===vx)for(let y=u0&~1;y<=u1;y+=2)for(let x=t0&~1;x<=t1;x+=2){const h=H[y*N+x];if(h.t||h.fog||h.v<.86)continue;const p=(t*.35+h.v*40)%1,a=Math.sin(p*Math.PI)*.5;cx.strokeStyle=`rgba(225,250,245,${a})`;cx.lineWidth=1;cx.beginPath();cx.moveTo(h.x-6+p*5,h.y);cx.quadraticCurveTo(h.x-3+p*5,h.y-2,h.x+p*5,h.y);cx.quadraticCurveTo(h.x+3+p*5,h.y+2,h.x+6+p*5,h.y);cx.stroke()}
  if(!(LL&&LL.hid))roadsDraw(t0/CF|0,t1/CF|0,u0/CF|0,u1/CF|0);
  if(over)for(let y=u0;y<=u1;y++)for(let x=t0;x<=t1;x++){const h=H[y*N+x];if(h.road&&!h.fog){if(cnt[h.i]>0){const c=cnt[h.i]/(h.road===2?4:2);rect(cx,c>1?'#d63a30b0':c>.6?'#ffc83ab0':'#1d7d4f90',h.x-TS/2+1,h.y-TS/2+1,TS-2,TS-2)}}}
  /* rejilla y casillas buenas al colocar */
  if(pl){for(let y=u0;y<=u1;y++)for(let x=t0;x<=t1;x++){const h=H[y*N+x];if(!h.fog&&good(pl,h))rect(cx,'rgba(255,255,255,.28)',h.x-TS/2+.4,h.y-TS/2+.4,TS-.8,TS-.8)}
    cx.strokeStyle='rgba(255,255,255,.2)';cx.lineWidth=.5;cx.beginPath();for(let x=t0&~1;x<=t1+1;x+=2){cx.moveTo(x*TS-O,Math.max(Y0,-O));cx.lineTo(x*TS-O,Math.min(Y1,O))}for(let y=u0&~1;y<=u1+1;y+=2){cx.moveTo(Math.max(X0,-O),y*TS-O);cx.lineTo(Math.min(X1,O),y*TS-O)}cx.stroke()}
  if(rp){const k=rp.filter(i=>can(pl,i)===''),lack=nf(tot('pie')/.17);rp.forEach(i=>{const h=H[i];if(h.b)return;const n=k.indexOf(i);rect(cx,B[pl].road===1&&n>=lack?'rgba(214,58,48,.75)':'rgba(255,200,58,.85)',h.x-TS/2+.8,h.y-TS/2+.8,TS-1.6,TS-1.6)})}
  const area=(c,r)=>{cx.beginPath();cx.arc(c.x,c.y,(r+.5)*TS,0,7);cx.fillStyle='rgba(255,200,58,.16)';cx.fill();cx.strokeStyle='#ffc83a';cx.lineWidth=1.500;cx.setLineDash([6,5]);cx.stroke();cx.setLineDash([])};
  const dfn=pl&&(B[pl].rg||B[pl].road===4),hot=G.wg&&(G.wd||G.sq&&G.sq.length);
  if(hot)for(const i of G.wg){drawWay(i,t,1);if(!still){const k=(t*1.2)%1;cx.strokeStyle=`rgba(214,58,48,${1-k})`;cx.lineWidth=5;cx.beginPath();cx.arc(H[i].x,H[i].y,20+k*60,0,7);cx.stroke()}}
  if(dfn||tab==='build'&&cat===4)for(const g of openG()){if(!(hot&&G.wg.includes(g.i)))drawWay(g.i,t,0);if(dfn){cx.strokeStyle='rgba(214,58,48,.8)';cx.lineWidth=1.5;cx.setLineDash([4,5]);cx.beginPath();cx.arc(H[g.i].x,H[g.i].y,110,0,7);cx.stroke();cx.setLineDash([])}}
  const sb=sel>=0?byId[H[sel].b]:null;if(sel>=0){if(sb){const r=B[sb.t].heat||B[sb.t].joy||B[sb.t].rg;if(r)area(ctr(sb),r)}else corners(H[sel].x-TS/2-2,H[sel].y-TS/2-2,TS+4,TS+4,'#fff')}
  if(sb&&!pl){const ln={};for(const c of G.ca)if(c.to===sb.id||c.fr===sb.id)(ln[c.g]=ln[c.g]||[]).push(c);cx.lineJoin='round';cx.lineCap='round';let k=0;const ks=Object.keys(ln);for(const g of ks){const o=(k++-(ks.length-1)/2)*2.2;cx.strokeStyle=GD[g][1];cx.lineWidth=2.2;cx.globalAlpha=.9;cx.setLineDash([5,4]);cx.lineDashOffset=still?0:-t*14;cx.beginPath();for(const c of ln[g])c.p.forEach((i,n)=>n?cx.lineTo(H[i].x+o,H[i].y+o):cx.moveTo(H[i].x+o,H[i].y+o));cx.stroke()}cx.setLineDash([]);cx.globalAlpha=1}
  let bad='';if(pl&&ghost>=0){const r=B[pl].heat||B[pl].joy||B[pl].rg;bad=can(pl,ghost);if(r)area(mid(pl,ghost),r)}
  /* objetos por filas, de atrás adelante */
  const cr={};for(const c of G.ca){const p=cartPos(c);if(p.x<X0-20||p.x>X1+20||p.y<Y0-20||p.y>Y1+30)continue;const h=T_(Math.floor(p.x/TS+N/2),Math.floor(p.y/TS+N/2));if(!h||h.b||h.fog)continue;(cr[h.gy]||(cr[h.gy]=[])).push([p.y,0,c,p])}
  const lights=[],tags=[],sky=[],GT=grT();
  const la_=acc*(cur?0:1);for(const e of G.en){const x=e.x+e.vx*la_,y=e.y+e.vy*la_,gy=clamp(Math.floor(y/TS+N/2),0,N-1);if(x<X0-60||x>X1+60||y<Y0-60||y>Y1+90)continue;if(e.k==='ve'){sky.push([e,x,y]);continue}if(e.lo)tags.push([x,y-12,e.lo[0],1]);(cr[gy]||(cr[gy]=[])).push([y,2,e,x,y])}
  const wr={};for(const i of WS){const h=H[i];(wr[h.gy]||(wr[h.gy]=[])).push(h)}
  if(z>.8)for(const w of walk){const a=H[w.a],b=H[w.b],h=w.f<.5?a:b;(cr[h.gy]||(cr[h.gy]=[])).push([a.y+(b.y-a.y)*w.f,1,w,a,b])}
  const br={};for(const b of G.bs){const y=H[b.i].gy+B[b.t].s[1]-1;(br[y]||(br[y]=[])).push(b)}
  for(const g of G.gr||[]){const h=H[g.i];if(!h.fog&&h.x>X0-60&&h.x<X1+60&&h.y>Y0-60&&h.y<Y1+60)drawRift(g,t,lights)}
  for(let y=u0;y<=u1;y++){
    for(const h of LR[y])if(h.gx>=t0&&h.gx<=t1&&!h.fog&&!far){const m=rmask(h);if(m===5){put('farola',h.x,h.y-4.5,.8);lights.push([h.x,h.y-15,'farola*',h.x,h.y-4.5,24,.8])}else if(m===10){put('farola',h.x-4.5,h.y,.8);lights.push([h.x-4.5,h.y-10,'farola*',h.x-4.5,h.y,24,.8])}}
    for(const[p,h]of PRR[y]){if(h.gx<t0||h.gx>t1||h.fog||GT.has(h.i))continue;if(far&&p.n[0]==='m')continue;
      if(p.big){if(H[p.c].b)continue}else{if(h.road||h.b||(p.f===1&&h.t!==2))continue;const u=H[h.i-N],l=H[h.i-1],w=H[h.i+1];if(u&&(u.road||u.b&&p.f===1)||l&&l.b||w&&w.b)continue}
      put(p.k===3&&G.ne[p.j]<=0?'flor':p.n,p.x+(p.g!==undefined&&DMG.has(p.g)&&!still&&!cur?Math.sin(t*41)*.45:0),p.y,p.s);if(p.k===3){if(G.ne[p.j]>0){lights.push([p.x,p.y-20,'nido*',p.x,p.y,70]);if(!still&&!far&&Math.random()<dt*2)parts.push({x:p.x,y:p.y-26,l:3,m:3,c:'#6a6070',r:3})}}else if(p.k===2){if(!still&&Math.random()<dt*1.200)parts.push({x:p.x,y:p.y-12,l:3,m:3,c:'#f4ecec',r:3});lights.push([p.x,p.y-12,'fumarola*',p.x,p.y,40])}else if(p.n==='ruina')lights.push([p.x,p.y-20,'ruina*',p.x,p.y,0]);else if((h.mena||p.f&&!far&&nd>.02)&&AT[p.n+'*'])lights.push([p.x,p.y,p.n+'*',p.x,p.y,0,p.s])}
    for(const b of br[y]||[]){if(LL&&LL.hid&&b.t==='nave'||!lamOK())continue;const c=ctr(b),n=nameOf(b),a=AT[n],q=boxT(b.t,b.i);if(b===sb)corners(q[0]-1,q[1]-1,q[2]+2,q[3]+2,'#fff');
      if(b.bt){obra(b,n,c,q,t,far);continue}
      putB(b,n,c,q);if(b.brk){cx.globalAlpha=.42;rect(cx,'#2a2430',q[0]+1,q[1]+1,q[2]-2,q[3]-2);cx.globalAlpha=1;if(!still&&Math.random()<dt*2)parts.push({x:c.x+(Math.random()-.5)*q[2]*.5,y:c.y-8,l:2.600,m:2.600,c:'#4d4752',r:3})}else if(b.hp!==undefined){rect(cx,IN,c.x-11,q[1]+q[3]+1,22,3.500);rect(cx,'#ffc83a',c.x-10,q[1]+q[3]+2,20*clamp(b.hp/hpM(b),0,1),1.500)}
      if(b.t==='turbina')blades(c.x,c.y-43,still||b.brk?.4:t*2.200+b.id);
      if(!b.brk&&(B[b.t].home?b.pop>=1:b.ef>0||B[b.t].store||b.t==='plaza'))lights.push([c.x,c.y,n+'*',c.x,c.y,B[b.t].heat?110:q[2]*1.200]);
      if(!still&&b.ef>0&&Math.random()<dt*2.500){const P={fundicion:[-19,-52,2.600],vidrieria:[-15.500,-36,1.800],taller:[19,-32,1.400],estufa:[0,-26,1.200]}[b.t];if(P)parts.push({x:c.x+P[0],y:c.y+P[1],l:2.800,m:2.800,c:'#8f8d96',r:P[2]})}
      if(b.t==='reactor'){if(!still&&b.pw>0&&Math.random()<dt*7){const k=Math.random()<.5;parts.push({x:c.x+(k?-15:7),y:c.y-(k?43:43),l:3.6,m:3.6,c:'#ffffff',r:4.5})}
        if(b.ht>=55&&!b.brk){const k=still?.6:.5+.5*Math.sin(t*(b.ht>80?12:6));const g=cx.createRadialGradient(c.x-6,c.y+4,3,c.x-6,c.y+4,30);g.addColorStop(0,`rgba(255,70,30,${.65*k})`);g.addColorStop(1,'rgba(255,70,30,0)');cx.fillStyle=g;cx.fillRect(c.x-40,c.y-30,70,68)}}
      if(b.t==='hipico')unis(b,c,t,lights,dt,far);else if(b.t==='noria')gondolas(c,b.ef>0&&!still?t*.22:.2);else if(b.t==='cosmo')pad_(b,c);else if(b.t==='nucleo'&&b.ef>0){const k=still?.6:.55+.45*Math.sin(t*2.1);const g=cx.createRadialGradient(c.x,c.y-22,2,c.x,c.y-22,26);g.addColorStop(0,`rgba(143,233,255,${.5*k})`);g.addColorStop(1,'rgba(79,208,255,0)');cx.fillStyle=g;cx.fillRect(c.x-28,c.y-50,56,56)}
      if(!still&&b.t==='geo'&&b.w&&Math.random()<dt*3)parts.push({x:c.x+19,y:c.y-(Math.random()<.5?39:20),l:3,m:3,c:'#ffffff',r:3.500});
    }
    if(pl&&ghost>=0&&!B[pl].road&&H[ghost].gy+B[pl].s[1]-1===y){const q=boxT(pl,ghost),c=mid(pl,ghost);rect(cx,bad?'rgba(214,58,48,.5)':'rgba(255,255,255,.55)',...q);cx.globalAlpha=bad?.6:.92;put(nm(pl),c.x,c.y);if(pl==='turbina')blades(c.x,c.y-43,.4);cx.globalAlpha=1;corners(q[0],q[1],q[2],q[3],bad?'#d63a30':'#fff')}
    if(wr[y])for(const h of wr[y]){if(h.gx<t0||h.gx>t1)continue;cx.globalAlpha=h.wall<WHP*.4?.6:1;put('muro',h.x,h.y);cx.globalAlpha=1}
    if(cr[y])for(const q of cr[y].sort((p,q)=>p[0]-q[0])){
      if(q[1]===1){const w=q[2],a=q[3],b=q[4],dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y);person(a.x+(b.x-a.x)*w.f+(dy?w.o*3.6:0),a.y+(b.y-a.y)*w.f+(dx||!dy?w.o*3.2+1:0),w.c,t*9+w.c);continue}
      if(q[1]===2){drawFoe(q[2],q[3],q[4],t,lights);continue}
      const c=q[2],p=q[3];if(p.sea){put('barco_'+p.d,p.x,p.y+Math.sin(t*2+c.p[0])*.6,.95);tags.push([p.x,p.y-9,c.g,c.n])}
      else{const o=p.lane,X=p.x-o*p.dy,Y=p.y+o*p.dx+1;put('car_'+c.g+'_'+p.d,X,Y,.82);tags.push([X,Y,c.g,c.n])}}
  }
  dmDraw(t,dt,X0,X1,Y0,Y1);
  /* lo que vuela: mantas guardianas y velos */
  for(const b of G.bs)if(b.t==='mantas'&&!b.bt){const c=ctr(b);if(c.x<X0-260||c.x>X1+260||c.y<Y0-260||c.y>Y1+260)continue;if(b.brk||b.off||needW(b)&&!b.w)continue;const l=MT.get(b.id);if(l)for(const m of l){const x=m.x+m.vx*la_,y=m.y+m.vy*la_;cx.save();cx.translate(x,y-14+(still?0:Math.sin(t*3+m.i)*1.5));cx.rotate((m.a??0)-Math.PI/2);cx.scale((.82+(still?0:Math.sin(t*7+m.i*2)*.18))*.8,.8);put('manta',0,10);cx.restore()}}
  dronesDraw(t,dt,X0,X1,Y0,Y1);helpDraw(t,dt);flights(t,dt);
  for(const[e,x,y]of sky)drawFoe(e,x,y,t,lights);
  /* escudos, notas y disparos */
  for(const b of G.bs)if(b.t==='escudo'&&b.ef>0&&(b===sb||G.en.length||pl==='escudo')){const c=ctr(b),g=cx.createRadialGradient(c.x,c.y,90,c.x,c.y,145);g.addColorStop(0,'rgba(245,170,50,.03)');g.addColorStop(1,'rgba(245,170,50,.22)');cx.fillStyle=g;cx.beginPath();cx.arc(c.x,c.y,145,0,7);cx.fill();cx.strokeStyle='rgba(255,205,110,.75)';cx.lineWidth=1.500;cx.stroke()}
  for(const e of FX){e.t+=dt*(cur?0:Math.max(1,spd*.6));const k=e.t/e.d;if(k>=1||k<0)continue;
    if('pawzstuo'.includes(e.k))drawShot(e,k,t);
    else if(e.k==='c'){cx.strokeStyle=`rgba(143,240,224,${(1-k)*.85})`;for(const q of[1,.82]){cx.lineWidth=3*(1-k)+.6;cx.beginPath();cx.arc(e.x,e.y,e.R*Math.sqrt(k)*q,0,7);cx.stroke()}}
    else if(e.k==='b'){const r=20+150*Math.sqrt(k),g=cx.createRadialGradient(e.x,e.y,r*.2,e.x,e.y,r);g.addColorStop(0,`rgba(255,250,220,${(1-k)*.95})`);g.addColorStop(.6,`rgba(255,140,60,${(1-k)*.6})`);g.addColorStop(1,'rgba(255,90,40,0)');cx.fillStyle=g;cx.beginPath();cx.arc(e.x,e.y,r,0,7);cx.fill()}
    else if(e.k==='f')firework(e,k);
    else if(e.k==='h'){cx.fillStyle=`rgba(255,220,150,${1-k})`;for(let i=0;i<5;i++){const a=i*1.257+e.x;cx.fillRect(e.x+Math.cos(a)*k*9-1,e.y+Math.sin(a)*k*7-5,2,2)}}
    else{cx.fillStyle=`rgba(90,82,96,${(1-k)*.8})`;for(let i=0;i<7;i++){const a=i*.9+e.x;cx.beginPath();cx.arc(e.x+Math.cos(a)*k*12*e.s,e.y+Math.sin(a)*k*9*e.s-3,(1-k)*3.500*e.s,0,7);cx.fill()}}}
  if(FX.length)FX=FX.filter(e=>e.t<e.d);
  for(const p of parts){p.l-=dt;p.y-=dt*9;p.x+=dt*5;const k=1-p.l/p.m;cx.globalAlpha=Math.max(0,Math.min(1,k*6)*(1-k)*(p.a||.55));el(cx,p.c,p.x,p.y,p.r+k*(p.z??6))}cx.globalAlpha=1;parts=parts.filter(p=>p.l>0);
  if(!still)for(let i=0;i<4;i++){const a=t*.045+i*1.700,q=H[G.home],x=q.x+Math.cos(a)*(230+i*70),y=q.y+Math.sin(a*1.300)*(170+i*45),vx=-Math.sin(a),o=T_(Math.floor((x+O)/TS),Math.floor((y+O)/TS));if(o&&o.fog)continue;cx.save();cx.translate(x,y+Math.sin(t+i)*3);cx.scale((.86+Math.sin(t*2.200+i)*.14)*.95,.95);put('manta',0,0);cx.restore()}
  if(X0<-O||X1>O||Y0<-O||Y1>O){cx.save();cx.beginPath();cx.rect(X0-9,Y0-9,X1-X0+18,Y1-Y0+18);cx.rect(-O+1,-O+1,2*O-2,2*O-2);cx.clip('evenodd');const c=clouds(),k=256/FQ*TS;for(let y=Math.floor((Y0+O)/k);y*k-O<Y1;y++)for(let x=Math.floor((X0+O)/k);x*k-O<X1;x++)if(x*k<0||y*k<0||(x+1)*k>2*O||(y+1)*k>2*O)cx.drawImage(c,x*k-O,y*k-O,k+.5,k+.5);cx.restore()}
  cx.imageSmoothingEnabled=true;cx.drawImage(fogC,-O,-O,N*TS,N*TS);
  for(const e of G.ex){const ef=Math.min(1,e.f+(cur?0:acc/e.d)),go=ef<.5,A=exPos(e,0),E=exPos(e,.5),p=exPos(e,ef),an=Math.atan2(E.y-A.y,E.x-A.x)+(go?Math.PI/2:-Math.PI/2);
    cx.strokeStyle='rgba(13,54,64,.45)';cx.lineWidth=2.2/Math.max(.6,z);cx.lineCap='round';cx.setLineDash([1,9]);cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(go?E.x:A.x,go?E.y:A.y);cx.stroke();cx.setLineDash([]);if(go){cx.beginPath();cx.arc(E.x,E.y,7+(still?0:Math.sin(t*4)*1.5),0,7);cx.stroke()}
    el(cx,'rgba(20,35,50,.25)',p.x+12,p.y+4,9,5);if(!still)for(const k of[-5,5]){const w=Math.sin(t*30+k)*.8;cx.save();cx.translate(p.x,p.y-16);cx.rotate(an);el(cx,'rgba(255,190,90,.75)',k*.9,15,1.6,4+w);cx.restore()}
    cx.save();cx.translate(p.x,p.y-16);cx.rotate(an);put('bote',0,12*.8,.95);cx.restore()}
  /* luz del día y de la Penumbra */
  cx.setTransform(SD,0,0,SD,0,0);
  const ph=(G.t/SL)%4,tg=Math.max(PL().dark||0,ph>3?Math.min(1,(ph-3)*8,(4-ph)*8):0);nd+=(tg-nd)*Math.min(1,dt*3);
  if(nd>.01){cx.globalCompositeOperation='multiply';cx.globalAlpha=nd*.76;cx.fillStyle='#2f4390';cx.fillRect(0,0,VW,VH);cx.globalCompositeOperation='lighter';
    cx.setTransform(SD*z,0,0,SD*z,SD*(VW/2-cam.x*z),SD*(VH/2-cam.y*z));
    for(const l of lights){if(l[5]){cx.globalAlpha=nd*.42;cx.drawImage(lite,l[0]-l[5]/1.2,l[1]-l[5]/1.2,l[5]*1.670,l[5]*1.670)}cx.globalAlpha=nd*.9;put(l[2],l[3],l[4],l[6]||1)}
    cx.setTransform(SD,0,0,SD,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  if(G.st>0){cx.fillStyle='rgba(196,84,60,.2)';cx.fillRect(0,0,VW,VH)}
  /* a partir de aquí todo va sin deformar, sobre la pantalla */
  pk=0;if(cx!==vx)globe.show(nd,t);cx=vx;cx.setTransform(dpr,0,0,dpr,0,0);cx.globalAlpha=1;
  if(G.st>0&&!still){for(let i=0;i<90;i++){const s=(i*137.500)%100/100,x=((t*(160+s*240)+i*97)%(W+60))-30,y=((i*53.700+t*(30+s*50))%(Hh+20));cx.globalAlpha=.3+s*.5;cx.fillStyle=i%3?'#ffb08e':'#ffd9c2';cx.beginPath();cx.ellipse(x,y,2+s*5,1+s*1.200,.2,0,7);cx.fill()}cx.globalAlpha=1}
  /* qué lleva cada carreta */
  if(G.tags!==0){const u=z>1.05?1:z>.72?.8:0;if(!u)for(const q of tags){const p=toScr(q[0],q[1]-4);if(!p)continue;el(cx,'#fff',p[0],p[1],4.200*Math.min(1,p[2]+.2));el(cx,GD[q[2]][1],p[0],p[1],3.100*Math.min(1,p[2]+.2))}
    else{const put_=[];tags.sort((a,b)=>a[1]-b[1]);for(const q of tags){const p=toScr(q[0],q[1]);if(!p||p[2]<.5)continue;const m=u*Math.min(1,p[2]*1.05),w=22*m,x=p[0],y=p[1]-(9*z*p[2]+w*.72);if(put_.some(o=>o[2]===q[2]&&Math.abs(o[0]-x)<w*.8&&Math.abs(o[1]-y)<w*.8))continue;put_.push([x,y,q[2]]);const g=tagOf(q[2]);cx.drawImage(g,x-w/2-1*m,y-w/2-1*m,w*48/44*1,w*60/44)}}}
  /* hacia dónde mirar cuando hay peligro */
  {const tgt=G.en.length>0?[G.en.reduce((a,e)=>a+e.x,0)/G.en.length,G.en.reduce((a,e)=>a+e.y,0)/G.en.length]:G.wd||(hotR()?[ctr(hotR()).x,ctr(hotR()).y]:null);alrt=tgt;if(tgt){const p=toScr(tgt[0],tgt[1]);if(!p||p[2]<.5||p[0]<10||p[0]>W-10||p[1]<(BY?topH+8:10)||p[1]>Hh-(BY?70:10)){const a=Math.atan2(tgt[1]-cam.y,tgt[0]-cam.x),x=W/2+Math.cos(a)*(W/2-30),y=BY?clamp(Hh/2+Math.sin(a)*(Hh/2-100),topH+58,Hh-96):Hh/2+Math.sin(a)*(Hh/2-30),q=1+Math.sin(t*6)*.08;cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(q,q);poly(cx,'#fff',20,0,-9,-16,-9,16);poly(cx,'#d63a30',15,0,-6,-11,-6,11);cx.restore()}}}
  /* avisos */
  cx.textAlign='center';cx.textBaseline='middle';
  if(!pl)for(const b of G.bs){const s=statusC(b)[0];if(!s)continue;const c=ctr(b),q=toScr(c.x,c.y-Math.min(60,AT[nameOf(b)][5]*K));if(!q||q[2]<.42||(far&&s!=='!'&&s!=='?'&&s!=='+'))continue;const[x,y]=q;if(x<-20||x>W+20||y<-20||y>Hh+20)continue;const m=far?.6:1;if(s==='.'||s==='z'){el(cx,'#fff',x,y+6,5*m);el(cx,s==='z'?'#a9b6ba':'#4d6b72',x,y+6,3.500*m);continue}el(cx,'#fff',x,y,11*m);el(cx,s==='+'?'#1d9a5a':'#d63a30',x,y,9*m);cx.fillStyle='#fff';cx.font=`800 ${14*m}px Figtree,sans-serif`;cx.fillText(s,x,y+1)}
  if(!atl.complete){cx.fillStyle=IN;cx.font='800 16px Figtree,sans-serif';cx.fillText('Cargando el planeta',W/2,Hh/2)}
}
/* etiqueta con el icono de cada recurso */
const TG={};function tagOf(g){if(TG[g])return TG[g];const c=TG[g]=mk(96,120),x=c.getContext('2d');x.scale(2,2);x.fillStyle='rgba(13,54,64,.28)';x.beginPath();x.arc(24.500,25.500,21,0,7);x.fill();poly(x,GD[g][1],15,38,24,52,33,38);el(x,GD[g][1],24,23,21);el(x,'#fff',24,23,17.500);
  const im=new Image();im.onload=()=>x.drawImage(im,11.500,10.500,25,25);im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 18 18" fill="${GD[g][1]}">${SHP[g]}</svg>`);return c}
/* toque sobre la parte alta de un edificio también lo selecciona */
function pick(x,y,i){if(H[i].b)return i;const m=toMap(x,y);if(!m)return i;const[X,Y]=m;for(const b of G.bs){const c=ctr(b),a=AT[nameOf(b)],q=boxT(b.t,b.i);if(X>q[0]+q[2]*.15&&X<q[0]+q[2]*.85&&Y<q[1]&&Y>c.y-a[5]*K+4)return b.i}return i}
function thumbI(c,n){if(!n)return thumb(c,'calzada');if(!atl.complete){atl.addEventListener('load',()=>thumbI(c,n),{once:true});return}const x=c.getContext('2d'),a=AT[n],q=Math.min(190/a[2],180/a[3],2.6*64/PXP);x.drawImage(lam(a),a[0],a[1],a[2],a[3],99-a[2]*q/2,93-a[3]*q/2,a[2]*q,a[3]*q)}
function thumb(c,k){const x=c.getContext('2d');x.clearRect(0,0,198,186);if(!atl.complete){atl.addEventListener('load',()=>thumb(c,k),{once:true});return}
  if(B[k].road===4){const a=AT.muro;for(let i=0;i<4;i++)x.drawImage(lam(a),a[0],a[1],a[2],a[3],4+i*42,40+(i%2)*6,a[2]*1.7*64/PXP,a[3]*1.7*64/PXP);return}
  if(B[k].road===5){const D=(n,X,Y,q,al=1)=>{const a=AT[n];x.globalAlpha=al;x.drawImage(lam(a),a[0],a[1],a[2],a[3],X-a[2]*q/2,Y-a[3]*q,a[2]*q,a[3]*q);x.globalAlpha=1},q=150/AT.pico2a[2];D('pico2a',88,166,q);D('roca0',150,172,q*.8);D('roca1',116,180,q*.7);x.save();x.translate(134,70);x.rotate(.72);x.lineCap='round';for(const[w,c]of[[15,'#0d3640'],[8,'#c98f4e']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(0,-34);x.lineTo(0,58);x.stroke()}for(const[w,c]of[[21,'#0d3640'],[13,'#e8eef0']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-42,-18);x.quadraticCurveTo(0,-50,42,-18);x.stroke()}x.restore();return}
  if(B[k].road){const l=B[k].road===2?2:1;x.globalAlpha=B[k].road===3?.5:1;x.lineCap='round';const ln=(w,c,d)=>{x.strokeStyle=c;x.lineWidth=w;x.setLineDash(d||[]);x.beginPath();x.moveTo(26,150);x.bezierCurveTo(36,60,120,130,172,36);x.stroke()};
    if(l===1){ln(60,'#86694b');x.save();for(let q=0;q<26;q++){const t=q/25,u=1-t,px=u*u*u*26+3*u*u*t*36+3*u*t*t*120+t*t*t*172,py=u*u*u*150+3*u*u*t*60+3*u*t*t*130+t*t*t*36;for(const o of[-16,0,16]){x.fillStyle=['#d9cdb8','#c9b9a2','#cfa892','#e2d8c6'][(q*3+o/16*5+40)%4];x.beginPath();x.ellipse(px+o*.55+(q%3-1)*2,py+o*.85,7.5,6,q,0,7);x.fill()}}x.restore()}else{ln(60,'#b3a78e');ln(56,'#e8ddc6');ln(42,'#75838a');ln(38,'#8a979c');ln(4,'#f0b83e',[14,14]);x.setLineDash([])}x.globalAlpha=1;if(B[k].road===3){x.strokeStyle='#d63a30';x.lineWidth=12;x.beginPath();x.moveTo(60,50);x.lineTo(138,138);x.moveTo(138,50);x.lineTo(60,138);x.stroke()}return}
  const a=AT[nm(k)],s=Math.min(190/a[2],180/a[3]);x.drawImage(lam(a),a[0],a[1],a[2],a[3],99-a[2]*s/2,93-a[3]*s/2,a[2]*s,a[3]*s)}
/* ---------- Interfaz ---------- */
let spd=1,last=0,acc=0,la=0,ui=0,sv=0,tab='',cat=0,cur=null,qz=[];
let ac;function snd(f,d){if(!G||!G.snd||mudo)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')return;const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.250,ac.currentTime+d);g.gain.setValueAtTime(.09,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d+.08);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d+.1)}catch(e){}}
addEventListener('pointerdown',()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}},{passive:true});
/* mudo: de visita, lo que pasa en la simulación de la colonia ajena no avisa */
let mudo=false;function toast(t,bad){if(!run||mudo)return;t=vz(t);const e=document.createElement('div');e.className='toast'+(bad?' bad':'');e.textContent=t;const o=$('toasts');for(const c of o.children)if(c.textContent===t)c.remove();o.append(e);while(o.children.length>3)o.firstChild.remove();setTimeout(()=>e.remove(),4200)}
const log=t=>{G.log.unshift([Math.floor(G.t/SL/4)+1,SEA[season()].n,vz(t)]);G.log.length>40&&G.log.pop()};
function ask(t,x,o){if(VI)return;t=vz(t);x=vz(x);o=o.map(q=>[vz(q[0]),vz(q[1]),q[2]]);qz.push([t,x,o]);if(!cur)nextQ()}
function nextQ(){cur=qz.shift()||null;const m=$('modal');if(!cur){m.hidden=true;return}m.hidden=false;m.innerHTML=`<div role="dialog" aria-modal="true"><h2>${cur[0]}</h2><p>${cur[1]}</p>${cur[2].map((o,i)=>`<button class="op" data-op="${i}"><b>${o[0]}</b><span>${o[1]}</span></button>`).join('')}</div>`}
$('modal').onclick=e=>{const b=e.target.closest('[data-op]');if(!b||!cur)return;const o=cur[2][b.dataset.op];cur=null;o[2]();if(!cur)nextQ();uiAll()};
const nf=n=>Math.floor(n),kn=n=>n<1000?String(Math.floor(n)):n<1e4?(Math.floor(n/100)/10).toFixed(1).replace('.',',').replace(',0','')+'k':Math.floor(n/1000)+'k';
const cs=c=>!Object.keys(c).length?'':`<div class="cost">${Object.entries(c).map(([g,n])=>`<span class="${tot(g)<n?'no':''}" title="${GD[g][0]}">${ico(g)} ${n}</span>`).join('')}</div>`;
const csR=t=>t==='quitar'?'':t==='derribo'?dmC()?`<div class="cost">${ico('fib')} 1 cada 4 casillas</div>`:'<div class="cost">No gasta nada</div>':t==='muro'?`<div class="cost">${ico('fib')} 1 y ${ico('pie')} 1 cada 2 casillas</div>`:`<div class="cost">${t==='camino'?ico('pie')+' 1 cada 6 casillas':ico('pie')+' 1 y '+ico('met')+' 1 cada 8 casillas'}</div>`;
function uiTop(){
  const sh=Object.keys(GD).filter(g=>['com','agu','fib','pie'].includes(g)||tot(g)>0||G.made[g]);
  const ch=(g,v,x,m)=>`<button class="r" data-g="${g}" aria-label="${{pop:'Habitantes',sab:'Saber',ene:'Energía',ani:'Ánimo'}[g]||GD[g][0]}">${ico(g)}<span>${v}</span>${x?`<small class="${m?'m':''}">${x}</small>`:''}</button>`,fr=f=>(f<0?'−':'+')+Math.abs(f).toFixed(Math.abs(f)<9.95?1:0).replace('.',',');
  const gen=ch('pop',popN()+'/'+capN())+ch('sab',nf(G.sab),fr(sabR()))+ch('ani',nf(G.mood))+(G.ene[0]||G.ene[1]?ch('ene',nf(G.ene[0])+'/'+Math.ceil(G.ene[1]),'',G.ene[1]>G.ene[0]):''),h=`<div id="gen">${gen}</div><div id="gds">`+sh.map(g=>{const f=G.fl0[g]||0;const p=fillG(g),t=Math.abs(f)<.4?'':f<0?'▼':'▲';return`<button class="r c ${p>.97?'full':''}" data-g="${g}" aria-label="${GD[g][0]}: ${nf(tot(g))} de ${capG(g)}${p>.97?', lleno':''}">${ico(g)}<span>${kn(tot(g))}<em>/${kn(capG(g))}</em></span><small class="${f<0?'m':''}">${t}</small><i><b style="width:${(p*100).toFixed(0)}%;background:${GD[g][1]}"></b></i></button>`}).join('')+'</div>';
  if(h!==$('res')._h){$('res').innerHTML=h;$('res')._h=h;if(!LS.matches)BY=barH()}
  const a=(G.t/SL%4)/4*Math.PI*2,p=(r,k)=>`${(Math.sin(k)*r).toFixed(1)} ${(-Math.cos(k)*r).toFixed(1)}`;
  {const a=$('alarm'),nE=G.en.length+(G.sq?G.sq.length:0),v=nE?`Ataque: ${nE}`:G.wd?`${G.wk&&WAV[G.wk]?WAV[G.wk].n:'Ataque'} en ${Math.ceil(G.wT)} s`:hotR()?`Reactor caliente: ${nf(hotR().ht)} %`:farAl()!==null&&!LZ.length?SY[farAl()].al?`${PLN[farAl()].n}: ${INC[SY[farAl()].al.k].t.toLowerCase()}`:`Nave en órbita de ${PLN[farAl()].n}`:galPe()!==null&&!LZ.length?`Sonda en ${SIS[galPe()].n}`:'';a.hidden=!v;a.classList.toggle('ok',/^(Nave|Sonda) en/.test(v));document.body.classList.toggle('al',!!v);if(a.textContent!==v)a.textContent=v}
  $('dial').innerHTML=SEA.map((s,i)=>`<path d="M0 0L${p(20,i*Math.PI/2)}A20 20 0 0 1 ${p(20,(i+1)*Math.PI/2)}z" fill="${s.c}"/>`).join('')+`<circle r="11" fill="#0d3640"/><path d="M${p(12,a)}L${p(19,a)}" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/><text y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${Math.floor(G.t/SL/4)+1}</text>`;
  $('dial').setAttribute('aria-label',`Año ${Math.floor(G.t/SL/4)+1}, ${SEA[season()].n}`);
  $('bar').children[1].classList.toggle('hot',tab!=='tech'&&Object.keys(T).some(k=>techOk(k)&&G.sab>=T[k].c));
}
const capG=g=>stores().reduce((a,b)=>a+quota(b,g),0),fillG=g=>{const c=capG(g);return c?Math.min(1,tot(g)/c):0};
const sabR=()=>SAB0+extS()+G.bs.reduce((a,b)=>a+(B[b.t].sab&&!b.bt?B[b.t].sab*b.ef:0),0);
const dec=n=>n.toFixed(1).replace('.',','),mins=m=>m<1?'menos de 1 min':`unos ${Math.ceil(m)} min`;
/* cabecera de la pestaña Saber: qué es, cuánto entra y de dónde */
function sabHead(){const e=G.bs.filter(b=>B[b.t].sab&&!b.bt),n=e.filter(b=>b.ef>0),t=e.length?`${e.length===1?'tu escuela u observatorio da':`tus ${e.length} escuelas y observatorios dan`} ${dec(sabR()-SAB0)}`:'';
  return`<div class="sab"><div><b>${nf(G.sab)}</b><span>puntos de saber</span></div><div><b>+${dec(sabR())}</b><span>por minuto</span></div></div><p class="note">Cada tecnología se paga con puntos de saber. La nave da ${SAB0} por minuto${t?` y ${t}`:''}.${e.length>n.length?' <b class="warn">Alguna está parada: mira si tiene gente y camino.</b>':''}</p><button class="btn ${e.length?'alt':''}" style="width:100%" data-b="escuela">${e.length?'Construir otra escuela':'Construir una escuela: +4 por minuto'}</button>`}
/* ficha de cada recurso al tocar la barra de arriba */
let gd0='';const GINFO={com:'La come todo el mundo. Sin ella se va la gente.',agu:'La beben los hogares, la usa el invernadero y refrigera los reactores.',fib:'Madera de coral: para construir casi todo, y para el telar, la fundición y la estufa.',pie:'Para construir y para trazar caminos.',men:'Se convierte en metal en la fundición y es el combustible del reactor.',met:'Para industria, energía y calzadas.',tel:'Sube el nivel de los hogares y su ánimo.',her:'Para la geotermia y la Gran Espira.',vid:'Para observatorios, invernaderos y domos.',amb:'Resina antigua de coral. Hace falta para los escudos. Solo se encuentra en otros continentes.',cir:'Para el núcleo de IA, los drones, los módulos y los satélites.',cbl:'Lo queman las naves que despegan del cosmódromo.',mod:'Piezas de nave colonia.'};
function goodHtml(){const g=gd0;
  if(g==='sab')return hd('Saber')+sabHead();
  if(g==='pop')return hd('Habitantes')+`<p>Sois ${popN()} y hay sitio para ${capN()}. ${G.free||0} no tienen trabajo ahora. La población crece sola si hay sitio, comida, agua y calor.</p><div class="acts"><button class="btn" data-b="hogar">Construir un hogar</button></div>`;
  if(g==='ani')return hd('Ánimo')+`<p>Va de 0 a 100. Con más ánimo se trabaja y se crece más rápido. En Pueblo verás qué lo sube y qué lo baja.</p><p class="sec">Cada hogar disfruta del ocio que tenga cerca, y cuantos más tipos distintos, mejor.</p><div class="acts">${FUN.map(k=>tec(B[k].tech)?`<button class="btn ${has(k)?'alt':''}" data-b="${k}">${B[k].n}${has(k)?` (${has(k)})`:''}</button>`:'').join('')}</div>`;
  if(g==='ene')return hd('Energía')+`<p>Produces ${nf(G.ene[0])} y se necesitan ${Math.ceil(G.ene[1])}. ${G.ene[1]>G.ene[0]?'<b class="warn">No llega: los edificios que la usan van más lentos.</b>':extraE()>.005?`Lo que sobra acelera la industria un ${Math.round(extraE()*100)} %.`:'Si sobra, la industria va más rápida.'}</p><div class="flow sec">${['turbina','solar','geo','reactor'].map(k=>{const l=G.bs.filter(b=>b.t===k&&!b.bt&&!b.brk&&!b.off);if(!l.length)return'';const e=l.reduce((a,b)=>a+(k==='reactor'?B[k].en*(b.pw||0):B[k].en*(k==='solar'?SOL[season()]*(G.st>0?.4:1)*pm(k):k==='turbina'?bonB(b).m*(season()===3?1.4:1):wrk(b)*pm(k))),0);return`<div>${B[k].n} (${l.length})<b>+${dec(e)}</b></div>`}).join('')}</div><h3 class="sec">Construir</h3><div class="acts" style="margin-top:8px">${['turbina','solar','geo','reactor'].map(k=>`<button class="btn ${tec(B[k].tech)?'':'alt'}" data-b="${k}" ${tec(B[k].tech)?'':'disabled'}>${tec(B[k].tech)?B[k].n:`${B[k].n}: aprende ${T[B[k].tech].n}`}</button>`).join('')}</div>`;
  const mk=Object.keys(B).filter(k=>B[k].out&&B[k].out[g]),f=G.fl0[g]||0;
  return hd(GD[g][0])+`<p>${RZ&&RZ.info[g]||GINFO[g]}</p><div class="cap"><i><b style="width:${(fillG(g)*100).toFixed(0)}%;background:${GD[g][1]}"></b></i><span><b>${nf(tot(g))}</b> de ${capG(g)}${fillG(g)>.97?'. <b class="warn">Lleno: lo que se produzca de más se queda parado.</b>':''}</span></div><div class="flow sec"><div>Balance por minuto<b class="${f<0?'warn':''}">${f<0?'−':'+'}${dec(Math.abs(f))}</b></div></div><div class="acts">${mk.map(k=>{const ok=!B[k].tech||tec(B[k].tech);return`<button class="btn" data-b="${k}" ${ok?'':'disabled'}>${ok?`Construir: ${B[k].n}`:`${B[k].n}: aprende antes ${T[B[k].tech].n}`}</button>`}).join('')}<button class="btn alt" data-b="almacen">Construir un almacén: +${Math.round(B.almacen.cap*QT[g])} de sitio</button></div>`}
$('res').onclick=e=>{const c=e.target.closest('[data-g]');if(!c||!run||VI)return;pl=null;ghost=-1;sel=-1;if(tab==='good'&&gd0===c.dataset.g)tab='';else{gd0=c.dataset.g;tab='good'}uiSheet();uiPlace()};
function uiGoal(){if(!G)return;$('flb').hidden=!run||!!VI||!(GA.tr||GA.fl.length||GA.fu);$('flb').classList.toggle('on',!!GA.tr);const g0=goals()[G.goal],g=g0&&[vz(g0[0]),vz(g0[1])],e=$('goal');e.hidden=!g||!run||!!pl||!!tab;if(g)e.innerHTML=e._c?`<b>${g[0]}</b>`:`<b>${g[0]}</b><span>${g[1]}</span>${!G.pid&&G.goal>13&&(G.goal<GOALS.length-1||G.sk.length)?'<u data-skip>Dejar para luego</u>':''}`;document.documentElement.style.setProperty('--gh',(e.hidden?0:e.offsetHeight+6)+'px')}
let hb=0;$('homeb').onclick=()=>{/* nave y, uno a uno, los puertos de otras tierras */const l=[byId[H[G.home].b],...G.bs.filter(b=>b.t==='puerto'&&H[b.i].co)];if(performance.now()-hb>4000)l.n=0;hn_=performance.now()-hb<4000?(hn_+1)%l.length:0;hb=performance.now();const c=ctr(l[hn_]);cam.x=c.x;cam.y=c.y};let hn_=0;
/* pantalla completa: solo se ofrece donde el navegador la permite (en iPhone no existe para páginas) */
const fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement||null,fsOk=()=>{const d=document,e=d.documentElement;return!!(e.requestFullscreen||e.webkitRequestFullscreen)&&d.fullscreenEnabled!==false&&d.webkitFullscreenEnabled!==false};
const fsNo=()=>toast('Aquí no se puede poner a pantalla completa. Prueba a abrir el juego en el navegador',1);
function fsGo(){const d=document,e=d.documentElement;try{const p=fsOn()?(d.exitFullscreen||d.webkitExitFullscreen).call(d):e.requestFullscreen?e.requestFullscreen({navigationUI:'hide'}):e.webkitRequestFullscreen();if(p&&p.catch)p.catch(fsNo)}catch(x){fsNo()}}
function fsUi(){const b=$('fsb'),on=!!fsOn();b.hidden=!fsOk();b.setAttribute('aria-label',on?'Salir de pantalla completa':'Pantalla completa');b.querySelector('path').setAttribute('d',on?'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');if(tab==='menu')uiSheet();setTimeout(()=>{size();lim()},120)}
for(const x of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(x,fsUi);
$('fsb').onclick=fsGo;
const farAl=()=>{for(const p in SY)if(SY[p].al)return+p;for(const p in SY)if(SY[p].nw)return+p;return null};
$('alarm').onclick=()=>{if(!alrt&&farAl()!==null){openSys(farAl());return}if(!alrt&&galPe()!==null){openGal(galPe());return}if(alrt){cam.x=alrt[0];cam.y=alrt[1];cam.z=Math.min(cam.z,1);lim()}};
$('flb').onclick=()=>{if(GA.tr&&!VI)flAbre();else{tab='flota';sel=-1;flS=null;uiSheet();uiPlace()}};
$('goal').onclick=e=>{if(e.target.closest('[data-skip]')){G.sk.push(G.goal);nextGoal();uiGoal();return}$('goal')._c=!$('goal')._c;uiGoal()};
const icoW=`<svg class="i" viewBox="0 0 18 18" fill="#fff" aria-hidden="true">${SHP.sab}</svg>`;
/* lo que falta para la etapa de una tecnología, y su nombre con la etapa si todavía no se puede aprender */
const eraGap=e=>{const E=ERA[e],t=E.t-G.tech.length,p=E.p-allN(),l=[];if(e>G.era+1)return`antes hay que pasar por ${ERA[G.era+1].n}`;if(t>0)l.push(`${t} ${t>1?'tecnologías':'tecnología'}`);if(p>0)l.push(`${p} ${p>1?'habitantes':'habitante'}`);return l.length?`${t+Math.max(0,p)===1&&l.length===1?'falta':'faltan'} ${l.join(' y ')}`:'a punto de empezar'};
const nT=k=>T[k].e>G.era?`${T[k].n}, de la etapa ${ERA[T[k].e].n}`:T[k].n;
const techOk=k=>!tec(k)&&T[k].e<=G.era&&(T[k].q||[]).every(tec);
const hd=(t,s='')=>`<div class="hd"><h2>${t}</h2>${s}<button class="x" data-a="close" aria-label="Cerrar">×</button></div>`;
function uiSheet(keep){
  const s=$('sheet'),y=s.scrollTop;for(const b of $('bar').children)b.classList.toggle('on',b.dataset.tab===tab);
  if(!tab){s.hidden=true;uiGoal();return}s.hidden=false;let h='';
  if(tab==='build'){
    h=hd('Construir')+`<div class="tabs">${CATO.map(i=>`<button data-cat="${i}" class="${i===cat?'on':''}">${CATS[i]}</button>`).join('')}</div>`+(l=>[...new Set(l.map(k=>B[k].sub||''))].sort((a,b)=>!!a-!!b).map(u=>(u?`<h3 class="sub">${u}</h3>`:'')+l.filter(k=>(B[k].sub||'')===u).map(k=>{const d=B[k],ok=!d.tech||tec(d.tech);return`<button class="card ${ok?'':'off'}" ${ok?`data-b="${k}"`:'disabled'}><canvas data-s="${k}" width="198" height="186"></canvas><span><h3>${d.n}</h3><p>${ok?d.d:`Se desbloquea con ${nT(d.tech)}`}${ok&&!d.road?` Ocupa ${d.s[0]}×${d.s[1]}.`:''}${ok&&d.w?` ${d.w} ${d.w>1?'trabajadores':'trabajador'}.`:''}</p>${ok?(d.road?csR(k):cs(costOf(k))):''}</span></button>`}).join('')).join(''))(Object.keys(B).filter(k=>B[k].cat===cat));if(cat===4)h=h.replace('Defensa</button></div>','Defensa</button></div>'+warHtml())+beasts();
    /* lo que no se construye: se encarga en el cosmódromo */
    if(cat===5){const l=Object.keys(JOBS).filter(k=>tec(JOBS[k].tech)&&!JOBS[k].nv),c=G.bs.find(b=>b.t==='cosmo'&&!b.bt);if(l.length)h+=`<h3 class="sub">Se encargan en el cosmódromo</h3>${c?`<button class="btn" style="width:100%" data-a="tocos">Ir al cosmódromo</button>`:'<p class="note">Construye antes un cosmódromo.</p>'}${l.map(k=>`<div class="job"><h3>${JOBS[k].n}</h3><p>${JOBS[k].d}${k==='ani'&&GA.an?' Ya lo tenéis.':''}</p>${cs(needK(k))}</div>`).join('')}`;h+=`<h3 class="sub">Flota y travesías</h3><p class="note">Naves de combate para salir a cazar al Enjambre y fundar lejos de aquí.</p><button class="btn" style="width:100%" data-a="flota">${tec('flota')?'Ver la flota':'Cómo se consigue una flota'}</button>`}
  }else if(tab==='tech'){
    h=hd('Saber')+sabHead()+(G.era<ERA.length-1?(e=>{const E=ERA[e],n=G.tech.length,p=allN();return`<div class="sec"><h3>Próxima etapa: ${E.n}</h3><div class="pb"><i style="width:${Math.min(100,n/E.t*100)}%"></i><span>${n} de ${E.t} tecnologías</span></div><div class="pb" style="margin-top:6px"><i style="width:${Math.min(100,p/E.p*100)}%"></i><span>${p} de ${E.p} habitantes</span></div><p class="note" style="margin:8px 0 0">Al llegar se podrán aprender: ${Object.keys(T).filter(k=>T[k].e===e).map(k=>T[k].n).join(', ')}.</p></div>`})(G.era+1):'')+[1,2,3,4,5,6].map(e=>{const E=ERA[e],op=e<=G.era;return`<div class="sec"><h3>${E.n}${op?'':`: necesita ${E.t} tecnologías (tienes ${G.tech.length}) y ${E.p} habitantes (sois ${allN()})`}</h3>${(l=>l.length?`<p style="color:var(--ok);font-weight:600;font-size:15px;margin-bottom:8px">Aprendido: ${l.join(', ')}</p>`:'')(G.tech.filter(k=>T[k].e===e).map(k=>T[k].n))}${op||e===G.era+1?Object.keys(T).filter(k=>T[k].e===e&&!tec(k)).map(k=>{const q=T[k],d=tec(k),m=(q.q||[]).filter(x=>!tec(x));const bk=Object.keys(B).find(b=>B[b].tech===k&&!B[b].road),en=G.sab>=q.c,ok=techOk(k);return`<div class="tech"><canvas ${bk?`data-s="${bk}"`:`data-i="${k}"`} width="198" height="186"></canvas><div><h3>${q.n}</h3><p>${q.d}${m.length?` Antes: ${m.map(nT).join('; ')}.`:''}</p>${ok?en?`<button class="btn" data-t="${k}">Aprender por ${q.c} ${icoW}</button>`:`<div class="pb"><i style="width:${Math.min(100,G.sab/q.c*100)}%"></i><span>${nf(G.sab)} de ${q.c} puntos, ${mins((q.c-G.sab)/sabR())}</span></div>`:`<p><b>Cuesta ${q.c} puntos</b></p>${op?'':`<p class="warn">Se abre con la etapa ${E.n}: ${eraGap(e)}.</p>`}`}</div></div>`}).join(''):''}</div>`}).join('');
  }else if(tab==='folk'){
    const kv=(n,v,x)=>`<span>${n}</span><i><b style="width:${clamp(v,0,100)}%"></b></i><b>${x}</b>`;
    h=hd(G.pid?PL().n:ERA[G.era].n)+`<div class="kv">${kv('Habitantes',popN()/capN()*100,`${popN()} de ${capN()}`)}${kv('Ánimo',G.mood,nf(G.mood))}${kv('Salud',G.sal,`${nf(G.sal)}${G.sick?`, ${G.sick} enfermos`:''}`)}${kv('Equilibrio',G.eq,`${nf(G.eq)}, va a ${nf(G.eqt??G.eq)}`)}</div>${RZ?`<div class="sec"><h3>Sois ${RZ.los}</h3><p>${RZ.lema}.</p>${pros(RZ)}</div>`:''}
    <div class="sec"><h3>Qué mueve el ánimo</h3><div class="flow">${(G.mp||[]).filter(m=>Math.abs(m[1])>=.5).map(m=>`<div>${m[0]}<b>${m[1]>0?'+':'−'}${Math.abs(Math.round(m[1]))}</b></div>`).join('')}</div></div>
    <div class="acts"><button class="btn" data-a="party" ${G.fiT>0||!can$(FIE)?'disabled':''}>${G.fiT>0?`Otra fiesta en ${Math.ceil(G.fiT/60)} min`:'Celebrar una fiesta (40 comida, 5 tela)'}</button></div>
    ${G.era>3?`<div class="sec"><h3>${G.auto?'Colonia autónoma: se basta sola':'Para que se baste sola'}</h3><p class="note">${G.auto?'Solo llamará si hay un accidente o un ataque inesperado. Ya puede fundar en otro planeta.':`Cuando todo esto se cumpla durante un minuto podréis fundar en otro planeta y dejarla sola.${G.auT>0?` Llevas ${nf(G.auT)} s.`:''}`}</p><div class="chk">${selfOK().map(q=>`<div class="${q[1]?'y':''}"><b>${q[0]}</b>${q[1]?'':`<span>${q[2]}</span>`}</div>`).join('')}</div></div>`:''}
    <div class="acts"><button class="btn alt" data-a="sys">Ver el sistema planetario</button></div>
    <div class="sec"><h3>Almacenes y balance por minuto</h3><div class="stk">${Object.keys(GD).filter(g=>tot(g)>=1||G.made[g]||G.fl0[g]).map(g=>{const f=G.fl0[g]||0;return`<span>${ico(g)} ${GD[g][0]}</span><i><b style="width:${(fillG(g)*100).toFixed(0)}%;background:${GD[g][1]}"></b></i><span><b>${nf(tot(g))}</b>/${capG(g)}</span><span class="${f<-.05?'warn':''}">${f<-.05?'−':'+'}${dec(Math.abs(f))}</span>`}).join('')}</div></div>
    <div class="acts"><button class="btn alt" data-a="traffic">${over?'Ocultar tráfico':'Ver tráfico'}</button>${G.bs.some(b=>b.brk)?`<button class="btn" data-a="fixall">Reparar todo</button>`:''}</div>
    ${G.civ.length?`<div class="sec"><h3>Lo que habéis decidido</h3><div class="log">${G.civ.map(c=>{for(const e in CIV)for(const o of CIV[e].o)if(o[0]===c)return`<div><b>${o[1]}</b> ${o[2]}</div>`}).join('')}</div></div>`:''}
    <div class="sec"><h3>Crónica</h3><div class="log">${G.log.slice(0,14).map(l=>`<div><b>Año ${l[0]}, ${l[1]}.</b> ${l[2]}</div>`).join('')}</div></div>`;
  }else if(tab==='menu'){
    if(keep)return;
    h=hd('Menú')+`<h3>Partida</h3><p class="note">Se guarda sola en este navegador. Con un archivo puedes tener varias o seguir en otro dispositivo.</p><div class="acts" style="margin-top:0"><button class="btn" data-a="fsave">Guardar en archivo</button><button class="btn alt" data-a="fload">Cargar archivo</button></div><p id="fmsg" class="note" role="status" style="margin:8px 0 0"></p><div class="acts"><button class="btn alt" data-a="new">Nueva colonia</button></div>
    <div class="sec"><h3>Varios jugadores</h3><p class="note">${netOn()?`Conectado con ${[...NET.ps.values()].filter(p=>p.on).map(p=>esc(p.n)).join(', ')}.`:NET.sala?`Partida ${NET.sala.codigo} abierta.`:'Hasta cuatro, cada uno con su colonia. Basta con un código.'}</p></div><div class="acts" style="margin-top:0"><button class="btn alt" data-a="net">Jugar con otros</button></div>
    <div class="sec"><h3>Ajustes</h3></div><div class="acts" style="margin-top:0">${fsOk()?`<button class="btn alt" data-a="fs">${fsOn()?'Salir de pantalla completa':'Pantalla completa'}</button>`:''}<button class="btn alt" data-a="snd">${G.snd?'Quitar sonido':'Poner sonido'}</button><button class="btn alt" data-a="tags">${G.tags===0?'Mostrar cargas':'Ocultar cargas'}</button><button class="btn alt" data-a="peace">${G.peace?'Activar ataques':'Quitar ataques'}</button>${globe.ok?`<button class="btn alt" data-a="globe">${globe.on?'Ver mapa plano':'Ver planeta curvo'}</button>`:''}</div><details class="sec"><summary>Pasar la partida como texto</summary><p class="note" style="margin-top:8px">Por si no puedes guardar archivos: copia este código y pégalo en el otro dispositivo.</p><textarea id="code" aria-label="Código de partida" placeholder="Pega aquí un código"></textarea><div class="acts"><button class="btn alt" data-a="copy">Copiar código</button><button class="btn alt" data-a="load">Cargar código</button></div></details>
${MIA?`<p class="note sec">Versión ${MIA}.</p>`:''}
    <div class="sec"><h3>Cómo funciona</h3><div class="log"><div><b>Saber.</b> Son puntos: los dan la nave, las escuelas y los observatorios, y se gastan en tecnologías.</div><div><b>Caminos.</b> Todo viaja en carretas. Un edificio tiene que tocar un camino que llegue a la nave o a un almacén.</div><div><b>Vecinos.</b> Arrastra el edificio antes de ponerlo y verás cuánto rinde. Cuentan los vecinos a 7 casillas o menos, así que puedes dejar aire entre edificios.</div><div><b>Montañas.</b> Se pueden quitar con «${B.derribo.n}», en Construir > Básico, o tocando una. Queda roca llana. Piénsalo cerca de las grietas: a la Costra le cuesta cruzarlas.</div><div><b>Penumbra.</b> La cuarta estación. Los huertos casi paran y los hogares lejos del calor pierden gente.</div><div><b>Equilibrio.</b> La industria y la tala lo bajan. Con poco equilibrio las tormentas llegan antes y rompen más.</div><div><b>Cargas.</b> El globo sobre cada carreta dice qué lleva. Toca una calle para ver cuánto pasa por ella, o un edificio para ver sus rutas en curso.</div><div><b>Energía.</b> Turbinas y placas dependen del sitio y de la estación. El reactor da mucha más, pero gasta mena y necesita agua sin parar: sin ella se calienta, y a máxima potencia puede fundirse. La energía que sobra acelera la industria.</div><div><b>Defensa.</b> La Costra solo sale por las grietas de la costa, y cada grieta depende de un nido. Un minuto antes de cada ataque se sabe qué viene y por dónde. Cada criatura tiene su punto débil, y puedes tocar una para que todas las torres le disparen primero.</div>${RZ?`<div><b>Vuestro pueblo.</b> ${RZ.x} ${RZ.si.join('. ')}. En cambio: ${RZ.no.map(t=>t[0].toLowerCase()+t.slice(1)).join('; ')}.</div>`:''}<div><b>Expediciones.</b> Toca la niebla para enviar una. Abre el terreno por donde pasa, a la ida, y estudia las ruinas del destino.</div><div><b>Ocio.</b> Teatro, baños, noria, estadio… Cada hogar cuenta los tipos distintos que tiene cerca. Una ciudad grande pide más que una aldea.</div><div><b>Salud.</b> A partir de 30 habitantes hay brotes. Los enfermos no trabajan y contagian a los vecinos. Las clínicas y los hospitales los curan antes. La salud baja con la contaminación, el frío y la aglomeración.</div><div><b>Inteligencia artificial.</b> El núcleo coordina la colonia y hace falta para los drones, los centinelas y el gestor. Con todo ello puede llegar a bastarse sola: en Pueblo está la lista.</div><div><b>Otros planetas.</b> Aleja el mapa del todo y verás el sistema. Con una colonia autónoma y un cosmódromo se puede fundar en otro mundo. Las colonias autónomas siguen vivas sin vosotros; las demás se quedan en pausa.</div><div><b>Varios jugadores.</b> En Menú, Jugar con otros. Uno invita y el otro lee su código QR; después al revés. Los planetas de los demás aparecen en la vista del sistema: tócalos para visitarlos, enviarles recursos o ayudarlos en un ataque. También se comparte el mapa de estrellas.</div><div><b>La galaxia.</b> Desde la vista del sistema, aleja otra vez. El radiotelescopio pone estrellas en el mapa y las sondas las visitan. Hay yacimientos, otras civilizaciones, planetas donde fundar y cinco ecos que llevan al centro.</div><div><b>Flota.</b> Con Astillero de guerra, el cosmódromo monta naves de combate. En Construir, IA y espacio, está la hoja Flota y travesías: elegid quién sale y zarpad. Podéis volver a la colonia cuando queráis y seguir después donde estabais. Si os acompaña un convoy y cae la Cosechadora, fundáis en otra estrella.</div><div><b>Otros continentes.</b> Explora el mar, aprende Navegación y pon dos puertos: uno en casa y otro en la costa nueva. Las barcazas llevan comida, agua, fibra, piedra y tela.</div><div><b>La Costra.</b> A partir de Villa llegan criaturas desde la tierra gris. El aviso rojo dice cuándo y por dónde. Las torres de canto junto a los nidos acaban con los ataques.</div><div><b>Tráfico.</b> Si se juntan más de 2 carretas en una casilla, se frenan. Usa almacenes, rutas alternativas o calzadas. Deja huecos entre edificios para poder prolongar las calles.</div></div></div>`;
  }else if(tab==='flota')h=flHtml();else if(tab==='sel')h=selHtml();else if(tab==='good')h=goodHtml();
  if(tab==='flota'&&keep&&s._h===h)return;s._h=h;
  s.innerHTML=vzH(h);s.scrollTop=keep?y:0;{const t=s.querySelector('.tabs'),o=t&&t.querySelector('.on');if(o)t.scrollLeft=o.offsetLeft-t.offsetLeft-(t.clientWidth-o.offsetWidth)/2}
  s.querySelectorAll('canvas[data-s]').forEach(c=>thumb(c,c.dataset.s));
  s.querySelectorAll('canvas[data-i]').forEach(c=>thumbI(c,{agro:'mata0',carto:'bote',calz:'',domo:'hogar2',auto:'car_met_0',gen:'hospital',centi:'bobina',gestor:'nucleo',satel:'cohete',flota:'cohete',colon:'cohete',comer:'cohete',teles:'radio',sonda:'sonda',astro:'sonda',xeno:'sonda',plieg:'radio',arca:'cohete',vacio:'radio',...(RZ&&RZ.iconos),...Object.fromEntries(Object.keys(ENM).map(k=>['foe_'+k,ENM[k].s]))}[c.dataset.i]));
  uiGoal();
}
/* qué viene, por dónde y qué criaturas se conocen */
function warHtml(){
  if(!G.peace&&noAt())return'<p class="note">La Costra ya no está sola. No habrá más ataques.</p>';
  if(G.peace)return'<p class="note">Los ataques están desactivados. Se activan en Menú.</p>';if(!alive().length)return'<p class="note">La Costra ya no ataca: todos los nidos han florecido.</p>';if(!(G.wT>=0)||!G.gr)return'<p class="note">Nadie os amenaza todavía.</p>';
  const w=G.wd&&WAV[G.wk],n=G.en.length+(G.sq?G.sq.length:0);
  return`<div class="war"><h3>${n?'Os están atacando':w?`${w.n} en ${Math.ceil(G.wT)} s`:`Próximo ataque en unos ${Math.max(2,Math.round(G.wT/60))} min`}</h3><p>${n?'Toca una criatura para que todas las torres le disparen primero.':w?w.x:'Un minuto antes sabréis qué viene y por qué grieta.'}</p><div class="acts">${openG().map(g=>`<button class="btn alt ${G.wg&&(w||n)&&G.wg.includes(g.i)?'red':''}" data-go="${g.i}">${H[g.i].co===H[G.home].co?`Grieta del ${dirOf(g)}`:LANDS[H[g.i].co]}</button>`).join('')}</div></div>`}
function beasts(){const l=Object.keys(ENM).filter(k=>(G.sn||[]).includes(k));return l.length?`<div class="sec"><h3>Criaturas que conocéis</h3>${l.map(k=>`<div class="tech"><canvas data-i="foe_${k}" width="198" height="186"></canvas><div><h3>${ENM[k].n}</h3><p>${ENM[k].q} <b>${ENM[k].w}</b></p></div></div>`).join('')}</div>`:''}
function selHtml(){
  const h=H[sel];if(!h)return'';const b=byId[h.b];
  if(h.fog){const c=expCost(),ok=near(h,tec('altamar')?58:29).some(o=>!o.fog);return hd('Niebla')+`<p>${ok?'Una expedición puede llegar hasta aquí. Irá descubriendo el terreno por donde pase.':'Queda demasiado lejos. Explora antes una zona más cercana.'}</p>${ok&&Object.keys(c).length?cs(c):''}<div class="acts"><button class="btn" data-a="exp" ${ok&&can$(c)&&G.ex.length<2?'':'disabled'}>${G.ex.length>1?'Ya hay dos expediciones fuera':'Enviar expedición'}</button></div>`}
  if(!b&&grT().has(h.i)&&!h.road){const g=G.gr.find(g=>dist(H[g.i],h)<=5);if(g){const op=G.ne[g.j]>0;return hd(op?'Grieta de la Costra':'Grieta cerrada')+`<p>${op?`Por aquí salen los ataques. Se cerrará cuando curéis su nido (resistencia ${Math.ceil(G.ne[g.j]/NHP*100)} %), en el continente de La Costra.`:'Su nido ha florecido: por aquí ya no saldrá nada.'}</p>${op?`<div class="acts"><button class="btn alt" data-nest="${g.j}">Ver dónde está su nido</button></div>`:''}`}}
  if(!b){if(h.ruin)return hd('Ruina velha')+`<p>${G.ruins.includes(h.ruin)?'Ya la habéis estudiado. Una escuela al lado rinde un 40 % más.':'Todavía guarda algo. Envía una expedición.'}</p>${G.ruins.includes(h.ruin)?'':`<div class="acts"><button class="btn" data-a="exp" ${can$(expCost())?'':'disabled'}>Enviar expedición</button></div>`}`;
    const x=h.nido?`Un nido de la Costra. ${G.ne[h.nido-1]>0?`Resistencia ${Math.ceil(G.ne[h.nido-1]/NHP*100)} %. Una torre de canto cerca lo cura y cierra la grieta que depende de él.`:'Ya ha florecido.'}`:h.amb?'Veta de ámbar: aquí puede ir una resinera.':h.t===1&&RZ?RZ.suelo[h.fert?'fert':'llano']:h.t===2&&RZ?RZ.suelo.coral:h.t===3&&!h.mena&&RZ&&RZ.suelo.roca?RZ.suelo.roca:h.t===0&&RZ&&RZ.suelo.mar?RZ.suelo.mar:h.t===1?(h.fert?'Suelo fértil: el mejor para huertos.':'Suelo pobre, bueno para construir.'):h.t===2?'Da fibra. Talarlo del todo baja el equilibrio.':h.t===3?(h.mena?'Veta oscura: aquí puede ir una mina.':'Da piedra. También es buen sitio para turbinas.'):h.t===0?'Un captador en la orilla da agua.':h.t===5?'Un captador al lado da agua.':h.t===6?'Calor del subsuelo. Sirve para una central geotérmica.':'No se puede construir encima, pero mejora las canteras vecinas y frena a la Costra. Derribada deja roca llana.';
    return hd(h.road?(h.road===2?'Calzada':'Camino'):h.nido?'Nido':h.wall?'Muralla de coral':tn(h.t)+(h.fert?' fértil':''))+(h.t?`<p class="note" style="margin:0 0 4px">${LANDS[h.co]}</p>`:'')+`<p>${h.road?`${cnt[sel]||0} carretas pasando ahora. Se frenan a partir de ${h.road===2?4:2}.`:x}</p>${h.road?`<div class="flow sec">${GK.map((g,k)=>PSL[sel*NG+k]>=.5?`<div>${ico(g)} ${GD[g][0]}<b>${Math.round(PSL[sel*NG+k])}/min</b></div>`:'').join('')||'<div>Nada en el último medio minuto.</div>'}</div><div class="acts"><button class="btn alt" data-a="unroad">Quitar</button></div>`:''}${h.t===4?(e=>`${e?`<p class="warn">${e}.</p>`:''}<div class="acts"><button class="btn ${dmPico(sel).some(c=>dmHas(c)>=0)?'alt':''}" data-a="derr" ${e?'disabled':''}>${dmPico(sel).some(c=>dmHas(c)>=0)?'Dejarla en pie':'Derribarla'}</button><button class="btn alt" data-a="derrm">Marcar varias</button></div>`)(dmNo(cIx(sel))):''}`}
  const d=B[b.t],s=status(b),L=[],bo=(d.out&&!d.store)||d.sab||b.t==='reactor'?bonB(b):null;let hx='';
  if(needW(b))L.push(`<div>${ico('pop')} Trabajan<b>${b.w} de ${needW(b)}</b></div>`);
  if(d.home)L.push(`<div>${ico('pop')} Viven<b>${nf(b.pop)} de ${d.home[b.lv]}</b></div>`);
  if(b.t==='hogar'&&!b.bt)L.push(`<div>${ico('ani')} Ocio cerca<b>${b.jk||0} ${b.jk===1?'tipo':'tipos'}</b></div>`,`<div>${ico('sal')} Médicos<b>${['No llegan','Clínica','Hospital'][b.cv||0]}</b></div>`);
  const need=isJ(b)?bigNeed(b):null;
  for(const g of need?Object.keys(need):d.need?['com','agu',...(b.lv?['tel']:[])]:Object.keys(d.in||{}))L.push(`<div>${ico(g)} ${GD[g][0]}<b>${nf(b.in[g]||0)} / ${need?need[g]:inCap(b,g)}</b></div>`);
  if(d.out&&!d.store)for(const g in d.out)L.push(`<div>${ico(g)} ${GD[g][0]} por min<b>${(d.rate*d.out[g]*b.ef).toFixed(1).replace('.',',')}</b></div>`);
  if(d.sab)L.push(`<div>${ico('sab')} Saber por min<b>${(d.sab*b.ef).toFixed(1).replace('.',',')}</b></div>`);
  if(b.t==='solar')L.push(`<div>${ico('ene')} Energía<b>${dec(d.en*SOL[season()]*(G.st>0?.4:1)*pm('solar'))}</b></div>`);
  if(b.t==='reactor'){const t=nf(b.ht||0);L.push(`<div>${ico('ene')} Energía<b>${nf(d.en*(b.pw||0))}</b></div>`,`<div>${ico('agu')} Agua por min<b>${nf(RW(b))}</b></div>`);const c=t<45?'#1d7d4f':t<75?'#e8930c':'#d63a30';hx=`<div class="heat sec"><span>Temperatura <b style="color:${c}">${t<45?'estable':t<75?'alta':'peligrosa'}</b></span><i><b style="width:${Math.max(3,t)}%;background:${c}"></b></i></div><p class="sec" style="font-size:14px;color:var(--soft)">${b.mx?'A máxima potencia: 60 de energía y casi el doble de agua. No se para solo: si se queda seco, se funde.':'En modo seguro: si se calienta demasiado, se para solo hasta que vuelva a tener agua.'}</p>`}
  if(d.store){for(const g in b.out)if(b.out[g]>=1)L.push(`<div>${ico(g)} ${GD[g][0]}<b>${nf(b.out[g])} / ${quota(b,g)}</b></div>`)}
  if(d.ship&&!b.bt)hx=shipHtml(b);
  if(d.ra&&!b.bt){const n=SIS.filter((q,i)=>i&&gst(i)).length,fu=!SIS.some((q,i)=>i&&!gst(i)&&nearO(i)[0]<=rngR());hx=`<div class="sec"><h3>Estrellas en el mapa: ${n} de ${SCO}</h3>${fu?`<p>${n<SCO?'Ha escuchado todo lo que tiene al alcance. '+(GA.an?`Con ${nT('vacio')}, oirá toda la galaxia.`:`Con un anillo de pliegue oirá más lejos (${nT('plieg')}).`):'La galaxia entera está en el mapa.'}</p>`:`<div class="pb"><i style="width:${nf(GA.ct/.45)}%"></i><span>Escuchando</span></div>`}<div class="acts"><button class="btn" data-a="gal">Ver la galaxia</button></div></div>`}
  let up='';if(b.t==='hogar'&&b.lv<2&&!b.bt){const k=b.lv?'domo':'tejido',c=upCost(b.lv);up=tec(k)?`<div class="sec"><h3>Ampliar a ${d.home[b.lv+1]} personas</h3><p style="font-size:14px;color:var(--soft)">Pedirá tela además de comida y agua.</p>${cs(c)}</div>`:''}
  const nl=b.t!=='nave'&&(d.in||d.out||d.need||d.big||d.store)&&!linked(b),lp=nl&&linkPath(b);
  return hd(d.n+(b.t==='hogar'&&b.lv?` ${b.lv+1}`:''))+`<p class="${s[0]==='!'||nl?'warn':''}">${nl&&b.bt?'En obras. Le falta un camino hasta la nave o un almacén.':s[1]}</p><div class="flow sec">${L.join('')}</div>${hx}${bo&&bo.w.length?`<p class="sec" style="font-size:14px;color:var(--soft)">${bo.w.join('. ')}.</p>`:''}${up}<div class="acts">${nl?`<button class="btn" data-a="link" ${lp&&tot('pie')>=pieR(lp.length)?'':'disabled'}>${lp?`Trazar camino (${pieR(lp.length)} piedra)`:'No hay paso por tierra'}</button>`:''}${b.brk?`<button class="btn" data-a="fix">Reparar (${fixTx()})</button>`:''}${up?`<button class="btn" data-a="up" ${can$(upCost(b.lv))?'':'disabled'}>Ampliar</button>`:''}${needW(b)&&!b.bt?`<button class="btn alt" data-a="hi">${b.hi?'Quitar prioridad':'Dar prioridad'}</button><button class="btn alt" data-a="off">${b.off?'Reanudar':'Parar'}</button>`:''}${b.t==='reactor'&&!b.bt&&!b.brk?`<button class="btn alt" data-a="max">${b.mx?'Volver a modo seguro':'A máxima potencia'}</button>`:''}${b.t!=='nave'?'<button class="btn alt" data-a="del">Demoler</button>':''}</div>`;
}
/* encargos del cosmódromo */
const modoL=b=>`<div class="sec"><h3>Despegue</h3><p>${b.mn?'Las naves esperan a que pulséis «Lanzar ya».':'Las naves despegan solas en cuanto tienen todas las piezas.'}</p><div class="acts"><button class="btn alt" data-a="modoL">${b.mn?'Que despeguen solas':'Lanzarlas a mano'}</button></div></div>`;
function shipHtml(b){if(b.job){const j=JOBS[b.job.k],r=ready(b);return`<div class="sec"><h3>${j.n}${tgt(b.job)?` a ${tgt(b.job)}`:''}</h3><div class="pb"><i style="width:${nf((b.pr||0)*100)}%"></i><span>${nf((b.pr||0)*100)} % de las piezas</span></div>${r&&b.pr>=1?`<p class="warn" style="margin-top:6px">${r}</p>`:''}<div class="acts"><button class="btn" data-a="launch" ${r?'disabled':''}>Lanzar ya</button><button class="btn alt" data-a="nojob">Cancelar encargo</button></div></div>${modoL(b)}`}
  const l=Object.keys(JOBS).filter(k=>!JOBS[k].nv&&!(k==='ani'&&GA.an)),no=l.filter(k=>!tec(JOBS[k].tech));
  return`<div class="sec"><button class="btn" style="width:100%;margin-bottom:12px" data-a="flota">Flota y travesías</button><h3>Encargar</h3>${l.filter(k=>tec(JOBS[k].tech)).map(k=>{const j=JOBS[k],ok=jobOK(k),di=k==='sat'||k==='ani',st_=k==='son'||k==='min'||k==='arc';return`<div class="job"><h3>${j.n}</h3><p>${j.d}</p>${cs(needK(k))}<button class="btn ${ok?'':'alt'}" ${!ok?'disabled':di?`data-job="${k}"`:`data-a="${st_?'gal':'sys'}"`}>${!ok?'Ya hay cuatro':di?`Preparar ${j.n.toLowerCase()}`:st_?'Elegir estrella':'Elegir planeta'}</button></div>`}).join('')}${no.length?`<p class="note" style="margin:10px 0 0">Con más saber: ${no.map(k=>`${j_(k)} (${nT(JOBS[k].tech)})`).join('; ')}.</p>`:''}</div>${modoL(b)}`}
const j_=k=>JOBS[k].n.toLowerCase();
const freeC=()=>G.bs.find(b=>b.t==='cosmo'&&!b.bt&&!b.brk&&!b.job);
function setJob(k,to){const s=byId[H[sel]?.b],b=s&&s.t==='cosmo'&&!s.job&&!s.bt?s:freeC();if(!b||!jobOK(k))return false;b.job={k,to};b.pr=0;toast(`Encargo: ${JOBS[k].n.toLowerCase()}. Las carretas llevarán las piezas`);snd(500,.2);return true}
const expCost=()=>civ('viaj')?{}:tec('carto')?{com:6,agu:4}:{com:12,agu:8};
function uiPlace(){
  const p=$('place');p.hidden=!pl;uiGoal();if(!pl)return;const d=B[pl];let t,btn='';
  if(d.road===5){const n=G.dm.length,s=n&&G.dm.some(q=>q[1]>0||dmLado(q[0])>=0);t=`<b>${d.n}</b><br>${!n?'Arrastra por encima de las que sobran.':!s?'Ahí no llega nadie: marca también el borde de la montaña.':dmC()&&tot('fib')<1?`Falta ${GD.fib[0].toLowerCase()} para seguir.`:`${n*4} casillas marcadas, ${mins(n*dmT()/dmN()/60)}. Toca una marca para quitarla.`}`}
  else if(d.road)t=d.road===3?`<b>${d.n}</b><br>Arrastra por encima para borrar.`:d.road===4&&!rp?`<b>${d.n}</b><br>Arrastra de un punto a otro. ${nf(Math.min(tot('fib'),tot('pie'))*2)} tramos posibles.`:rp?`<b>${d.n}</b><br>${rp.filter(i=>!can(pl,i)).length} casillas. Suelta para construir.`:`<b>${d.n}</b><br>Arrastra de un punto a otro. Tienes ${nf(tot('pie'))} de piedra.`;
  else if(ghost<0)t=`<b>${d.n}</b><br>Toca donde lo quieras.`;
  else{const e=can(pl,ghost),b=e?0:bon(pl,ghost),tl=e?0:foot(pl,ghost).filter(o=>o.t===2).length;t=e?`<b>${d.n}</b><br>${e}`:`<b>${d.n}</b>${(d.out||d.sab||d.eq||pl==='turbina')&&pl!=='reactor'?` rinde ×${b.m.toFixed(2).replace('.',',')}`:''}<br>${b.w.length?b.w.join('. ')+'.':pl==='puerto'?LANDS[(foot(pl,ghost).find(land)||H[ghost]).co]+'.':'Buen sitio.'}${tl?` Tala ${tl} de coral.`:''}${exits(pl,ghost)?'':' <b>Quedaría sin salida a los caminos.</b>'}`;if(!e)btn=`<button class="btn" data-p="ok" ${can$(costOf(pl))?'':'disabled'}>${can$(costOf(pl))?'Poner':'Faltan materiales'}</button>`}
  p.innerHTML=`<div>${vzH(t)}</div>${btn||'<span></span>'}<button class="btn alt" data-p="end">Hecho</button>`;
}
const uiAll=()=>{uiTop();uiSheet(true);uiPlace();uiGoal()};
$('place').onclick=e=>{const a=e.target.closest('[data-p]');if(!a)return;if(a.dataset.p==='end'){pl=null;ghost=-1}else putGhost();uiAll()};
function putGhost(){const t=pl,i=ghost;if(build(t,i)){ghost=-1;if(!can$(costOf(t)))pl=null;if(!B[t].road){const b=byId[H[i].b];if(!linked(b)&&B[t].bt&&(B[t].out||B[t].in||B[t].need||B[t].store||B[t].big)){pl=null;sel=i;tab='sel'}}}}
$('bar').onclick=e=>{const b=e.target.closest('button');if(!b||!run)return;pl=null;ghost=-1;sel=-1;tab=tab===b.dataset.tab?'':b.dataset.tab;uiSheet();uiPlace()};
/* en Construir, deslizar el dedo hacia los lados cambia de pestaña */
{let sw=null;$('sheet').addEventListener('pointerdown',e=>{sw=tab==='build'&&e.isPrimary&&e.pointerType!=='mouse'&&!e.target.closest('.tabs')?{x:e.clientX,y:e.clientY}:null});
addEventListener('pointercancel',()=>{sw=null});
addEventListener('pointerup',e=>{const s=sw;sw=null;if(!s||!e.isPrimary||tab!=='build'||$('sheet').hidden)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.6)return;catGo(dx<0?1:-1)})}
function catGo(d){const i=CATO.indexOf(cat)+d;if(i<0||i>=CATO.length)return;cat=CATO[i];uiSheet();desT=performance.now();if(!still)for(const e of $('sheet').children)if(!e.matches('.hd,.tabs')&&e.animate)e.animate([{transform:`translateX(${d*46}px)`,opacity:.2},{transform:'none',opacity:1}],{duration:190,easing:'cubic-bezier(.2,.8,.3,1)'})}
let desT=0;$('spd').onclick=()=>{if(VI)return;spd=[1,2,4,0][[0,1,2,4].indexOf(spd)];$('spd').textContent=spd?spd+'×':'❚❚'};
$('sheet').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,s=byId[H[sel]?.b];
  if(D.go||D.nest){const o=D.go?H[+D.go]:nestP(+D.nest);cam.x=o.x-(LS.matches?$('sheet').offsetWidth/2/cam.z:0);cam.y=o.y+(!LS.matches&&W<700?60/cam.z:0);if(D.nest)cam.z=Math.min(cam.z,.8);lim();if(D.nest){tab='';sel=-1;uiSheet()}return}
  if(performance.now()-desT<350)return;/* el toque que cierra un deslizamiento no elige nada */
  if(D.cat){cat=+D.cat;uiSheet();return}
  if(D.b){rp=null;pl=D.b;tab='';sel=-1;ghost=B[pl].road?-1:suggest(pl);uiSheet();uiPlace();return}
  if(D.job){setJob(D.job,G.pid);uiAll();return}
  if(D.f){flDo(D.f,D.v);return}
  if(D.t){if(techOk(D.t)&&G.sab>=T[D.t].c){G.sab-=T[D.t].c;G.tech.push(D.t);log(`Aprendido: ${T[D.t].n}.`);toast(Object.values(JOBS).some(j=>j.tech===D.t)?`Aprendido: ${T[D.t].n}. Se encarga en el cosmódromo`:`Aprendido: ${T[D.t].n}`);snd(700,.25)}uiAll();return}
  switch(D.a){
    case'close':tab='';sel=-1;break;
    case'exp':{const c=expCost();if(pay(c)){G.ex.push({i:sel,f:0,d:10+dist(H[sel],H[G.home])*.22});toast('Expedición en camino');tab='';sel=-1}break}
    case'link':{if(layPath(linkPath(s)))snd(300,.1);break}
    case'party':party();break;case'tocos':{const l=G.bs.filter(b=>b.t==='cosmo'&&!b.bt),b=l.find(b=>!b.job)||l[0];if(b){sel=b.i;tab='sel';const c=ctr(b);cam.x=c.x;cam.y=c.y+(!LS.matches&&W<700?60/cam.z:0);lim();uiAll();uiSheet()}return}
    case'flota':tab='flota';sel=-1;flS=null;uiSheet();uiPlace();return;case'sys':openSys();return;case'gal':openGal();return;case'launch':launch(s);if(!s.job){tab='';sel=-1;const c=ctr(s);cam.x=c.x;cam.y=c.y-(W<Hh?60:20)/cam.z;lim()}break;
    case'modoL':s.mn=s.mn?0:1;s.cn=0;break;
    case'nojob':{s.cn=0;for(const g in s.in)if(s.in[g]>=1){give(g,Math.floor(s.in[g]));s.in[g]=0}s.job=null;s.pr=0;break}
    case'fix':if(pay(cure())){fixB(s);snd(450,.1)}else toast(`Para reparar hacen falta ${fixTx()}`,1);break;
    case'fixall':for(const o of G.bs)if(o.brk&&pay(cure()))fixB(o);if(G.bs.some(o=>o.brk))toast(`No alcanza para reparar todo: cada uno pide ${fixTx()}`,1);break;
    case'up':if(pay(upCost(s.lv))){s.lv++;built(s);snd(620,.2)}break;
    case'hi':s.hi=s.hi?0:1;break;case'off':s.off=s.off?0:1;break;case'max':s.mx=s.mx?0:1;s.stp=0;toast(s.mx?'Máxima potencia: vigila el agua':'Modo seguro',s.mx);break;
    case'del':{const c=costOf(s.t);for(const g in c)give(g,Math.floor(c[g]/2));G.bs=G.bs.filter(o=>o!==s);for(const o of foot(s.t,s.i))o.b=0;relink();{const[x,y,w,h]=boxT(s.t,s.i);FX.push({k:'u',x,y,w,h,t:0,d:1,big:1})}if(B[s.t].store)for(const g in s.out)give(g,s.out[g]);tab='';sel=-1;toast('Demolido: vuelve la mitad del material');break}
    case'unroad':H[sel].road=0;ver++;tab='';sel=-1;break;
    case'derr':{const l=dmPico(sel),q=l.some(c=>dmHas(c)>=0);G.dm=G.dm.filter(d=>!l.includes(d[0]));if(!q){for(const c of l)if(!dmNo(c))G.dm.push([c,0]);dmW=0;if(!G.dm.some(d=>dmLado(d[0])>=0))toast('Está rodeada de montaña: marca también el borde',1)}snd(300,.05);tab='';sel=-1;break}
    case'derrm':pl='derribo';ghost=-1;tab='';sel=-1;break;
    case'traffic':over=!over;break;
    case'snd':G.snd=!G.snd;uiSheet();return;
    case'fs':fsGo();return;
    case'peace':G.peace=G.peace?0:1;if(G.peace){G.en=[];G.sq=[];G.wk='';G.wg=null;G.wd=null;G.wT=-1;G.at=0}uiSheet();return;
    case'tags':G.tags=G.tags===0?1:0;uiSheet();return;
    case'globe':globe.on=!globe.on;globe.c.hidden=!globe.on;try{localStorage.setItem('velhara-plano',globe.on?'':'1')}catch(x){}lim();uiSheet();return;
    case'copy':{const c=btoa(unescape(encodeURIComponent(JSON.stringify(saveObj()))));$('code').value=c;navigator.clipboard?.writeText(c).then(()=>toast('Código copiado'),()=>{$('code').select();toast('Copia el texto seleccionado')});return}
    case'load':try{askLoad(JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))))}catch(x){toast('Ese código no es de una partida de Velhara',1)}return;
    case'net':netOpen();return;
    case'fsave':fileSave();return;
    case'fload':pickFile();return;
    case'new':ask('¿Fundar otra colonia?','La partida actual se borrará de este navegador. Si quieres conservarla, guárdala antes en un archivo.',[['Empezar de nuevo','Elegid pueblo. El mapa será distinto',()=>elige()],['Seguir con esta','',()=>{}]]);return;
  }
  uiAll();if(!tab)uiSheet();
};
/* ---------- Flota y travesías ----------
   La colonia construye las naves y la travesía se juega en flota/, dentro de un marco. GA.fl: naves en el hangar. GA.cv: convoyes listos.
   GA.tr: travesía en curso, con la partida del otro juego dentro (sv), así que va con la partida de la colonia y sus archivos.
   GA.vi: Cosechadoras vencidas. GA.fu: hay gente esperando en órbita a que se elija planeta. */
let FLO=null,flS=null,flT=0;
const NOM=['Alcotán','Brisa','Centella','Duna','Escila','Faro','Garza','Hidra','Jara','Lince','Marea','Nácar','Orión','Quimera','Siroco','Tizona','Umbral','Vendaval','Yunque','Zafiro','Cierzo','Tramontana','Galerna','Bóreas'],nomN=()=>{const u=new Set([...GA.fl,...(GA.tr?GA.tr.naves:[])].map(s=>s.n)),l=NOM.filter(n=>!u.has(n));return l.length?l[Math.floor(Math.random()*l.length)]:'Alba'};
const flP=()=>rz_==='t'?'t':'n',FFA={pir:'p',ohm:'o',enj:'e',cri:'c',cla:'f'},flI=(h,f='yo')=>`<img src="flota/mini/${f==='yo'?flP():FFA[f.slice(2)]||'p'}_${h}.webp${MIA?'?v='+MIA:''}" alt="" width="54" height="63">`;
const SUM={com:40,cbl:20,met:20},flMd=l=>l.reduce((a,s)=>a+NVS[s.h].md,0),flSel=()=>GA.fl.filter((s,i)=>flS.on.has(i));
/* lo que cabe: seis puntos de mando, y al menos una nave */
const flOK=()=>{const l=flSel(),m=flMd(l);return!l.length?'Elige al menos una nave':l.length>1&&m>MDO?`Son ${m} puntos de mando y como mucho caben ${MDO}`:''};
function flHtml(){let h=hd('Flota');const T_=GA.tr;
  if(GA.fu)h+=`<div class="war"><p>Hay gente en órbita esperando a que elijáis dónde fundar.</p><div class="acts"><button class="btn red" data-f="fu">Elegir planeta</button></div></div>`;
  if(T_){const q=sumNo();h+=`<div class="sec"><h3>De travesía: mapa ${Math.min(T_.len,T_.se+1)} de ${T_.len}</h3><div class="flr">${T_.naves.map(s=>flI(s.h,s.f)).join('')}${T_.conv?flI('colonia'):''}</div><p>La colonia sigue a su ritmo mientras la flota está fuera, y la flota espera cuando volvéis aquí.</p><div class="acts"><button class="btn" data-f="ir">Ir con la flota</button></div></div><div class="sec"><h3>Mandar suministros</h3><p>${T_.conv?'Combustible, víveres y piezas':'Piezas'} para la flota. Un envío por cada mapa.</p>${cs(SUM)}<div class="acts"><button class="btn alt" data-f="sum" ${q?'disabled':''}>${q||'Enviar'}</button></div></div>`}
  if(!tec('flota')){h+=`<p>La Costra ha aprendido a volar. Ahí fuera la llaman el Enjambre, y tiene una nave madre: la Cosechadora. Con una flota podéis salir a buscarla y, si os acompaña un convoy, fundar en otra estrella.</p><p class="note sec">Se desbloquea con ${nT('flota')}.</p>`;return h}
  if(!T_){flS=flS||{on:new Set(),conv:GA.cv>0,len:3,df:'n',v:0};const e=flOK();
    h+=GA.fl.length?`<div class="sec"><h3>Quién sale de travesía</h3><p>Caben ${MDO} puntos de mando. Las que vuelven conservan sus piezas y su veteranía.</p><div class="fll">${GA.fl.map((s,i)=>`<button data-f="on" data-v="${i}" aria-pressed="${flS.on.has(i)}">${flI(s.h,s.f)}<b>${s.n}</b><span>${NVS[s.h].n}, mando ${NVS[s.h].md}${s.xp?', veterana':''}</span></button>`).join('')}${GA.cv?`<button data-f="conv" aria-pressed="${flS.conv}">${flI('colonia')}<b>Convoy</b><span>Para fundar al llegar</span></button>`:''}</div>${GA.cv?'':'<p class="note" style="margin-top:8px">Sin convoy la travesía es solo de combate. Con él se gestionan también combustible, víveres y gente, y al final podéis fundar.</p>'}
      <h3 style="margin-top:12px">Hasta dónde</h3><div class="seg">${[[2,'2 mapas'],[3,'3 mapas'],[5,'5 mapas']].map(q=>`<button data-f="len" data-v="${q[0]}" aria-pressed="${flS.len===q[0]}">${q[1]}</button>`).join('')}</div><p class="note" style="margin:6px 0 0">Cuanto más largo el viaje, más traen a casa.</p><h3 style="margin-top:12px">Dificultad</h3><div class="seg">${[['f','Fácil'],['n','Normal'],['d','Difícil']].map(q=>`<button data-f="df" data-v="${q[0]}" aria-pressed="${flS.df===q[0]}">${q[1]}</button>`).join('')}</div><div class="acts"><button class="btn" data-f="zarpa" ${e?'disabled':''}>${e||'Zarpar'}</button></div></div>`:'<div class="sec"><h3>El hangar está vacío</h3><p>Encarga abajo la primera nave. Con una fragata y dos corbetas ya se puede salir.</p></div>'}
  const c=freeC(),w=G.bs.find(b=>b.t==='cosmo'&&!b.bt&&b.job&&JOBS[b.job.k].nv);
  h+=`<div class="sec"><h3>Astillero</h3>${w?`<div class="pb"><i style="width:${nf((w.pr||0)*100)}%"></i><span>${JOBS[w.job.k].n}: ${nf((w.pr||0)*100)} % de las piezas</span></div>${ready(w)&&w.pr>=1?`<p class="warn" style="margin-top:6px">${ready(w)}</p>`:''}`:''}${c?'':`<p class="note">${G.bs.some(b=>b.t==='cosmo')?'El cosmódromo está ocupado. Cuando acabe podréis encargar otra nave.':'Las naves se montan en un cosmódromo. Construye uno.'}</p>`}${Object.keys(JOBS).filter(k=>JOBS[k].nv).map(k=>{const j=JOBS[k],ok=jobOK(k);return`<div class="job flj">${flI(j.nv)}<div><h3>${j.n}${j.md?`, mando ${j.md}`:''}</h3><p>${j.d}</p>${cs(needK(k))}<button class="btn alt" ${ok&&c?`data-f="job" data-v="${k}"`:'disabled'}>${ok?'Encargar':'No queda sitio en el hangar'}</button></div></div>`}).join('')}</div>`;
  if(GA.vi)h+=`<p class="note sec">Cosechadoras vencidas: ${GA.vi}. Los ataques de la Costra son un ${Math.round(Math.min(2,GA.vi*.5)*20)} % menores.</p>`;return h}
const sumNo=()=>!GA.tr?'No hay travesía':GA.tr.en>GA.tr.se?'Ya enviados en este mapa':!G.bs.some(b=>b.t==='cosmo'&&!b.bt&&!b.brk)?'Hace falta un cosmódromo':!can$(SUM)?'Faltan recursos':'';
function flDo(k,v){if(VI)return;
  if(k==='on'){const i=+v;flS.on.has(i)?flS.on.delete(i):flS.on.add(i)}else if(k==='conv')flS.conv=!flS.conv;else if(k==='len')flS.len=+v;else if(k==='df')flS.df=v;
  else if(k==='job'){setJob(v,G.pid)}else if(k==='ir'){flAbre();return}else if(k==='fu'){tab='';uiAll();uiSheet();fundar();return}
  else if(k==='sum'){if(!sumNo()&&pay(SUM)){GA.tr.en++;LZ.push({k:'up',b:(G.bs.find(b=>b.t==='cosmo'&&!b.bt)||{}).id,t:0,j:'sup',to:-1,au:1});snd(70,2.4);log('Suministros para la flota.');toast('Suministros en camino: los tendrán al volver con ellos');save()}}
  else if(k==='zarpa'){flZarpa();return}uiAll();uiSheet(true)}
function flZarpa(o){if(o)flS={on:new Set(),conv:false,len:3,df:'n',...o};if(GA.tr||flOK())return;const naves=flSel(),c=flS.conv&&GA.cv>0?1:0;GA.fl=GA.fl.filter(s=>!naves.includes(s));if(c)GA.cv--;
  GA.tr={id:Math.random().toString(36).slice(2,10).padEnd(6,'0'),conv:c,len:flS.len,df:flS.df,en:0,se:0,n:naves.length,naves};log(`La flota zarpa: ${naves.map(s=>s.n).join(', ')}${c?' y el convoy':''}.`);flS=null;tab='';uiAll();uiSheet();save();flAbre()}
/* el marco con el otro juego */
const flE=()=>$('flo');
function flAbre(){if(FLO||!GA.tr||VI)return;const f=document.createElement('iframe');f.title='Flota';f.setAttribute('allow','fullscreen');f.src='flota/index.html'+(MIA?'?v='+MIA:'');FLO={f,fin:0};flE().replaceChildren(f);flE().hidden=false;pt.clear();tab='';uiSheet();
  /* si el marco no contesta (sin conexión, o una página que no los permite), se vuelve a la colonia */const F=FLO;setTimeout(()=>{if(FLO===F&&!F.ok){flCierra();toast('No se ha podido abrir la travesía. La flota espera: prueba otra vez en un momento',1)}},15000)}
function flCierra(){if(!FLO)return;const q=FLO.fin;FLO=null;flE().replaceChildren();flE().hidden=true;if(SYv&&e3()){SYv.fz=0;SYv.mz=2.7}last=performance.now();clearTimeout(flT);save();uiAll();if(q)flCuenta(q)}
addEventListener('message',e=>{if(!FLO||e.source!==FLO.f.contentWindow||location.origin!=='null'&&e.origin!==location.origin)return;const m=e.data;if(!m||m.de!=='flota')return;const t=GA.tr;
  if(m.t==='lista'){FLO.ok=1;if(t)FLO.f.contentWindow.postMessage({de:'velhara',t:'ir',tr:{...t,pu:flP(),gal:[SIS[0].x,SIS[0].y,...FL3]}},location.origin==='null'?'*':location.origin)}
  else if(m.t==='volver')flCierra();
  else if(t&&m.id===t.id){if(m.t==='estado'&&typeof m.sv==='string'&&m.sv.length<4e5){t.sv=m.sv;t.se=clamp(m.se|0,0,t.len);t.n=clamp(m.n|0,0,12);clearTimeout(flT);flT=setTimeout(save,1200)}else if(m.t==='fin'&&!FLO.fin)FLO.fin=flFin(m)}});
/* se acabó la travesía. m: win, ret (dieron la vuelta), naves que vuelven, conv, se, sc. Devuelve lo que hay que contar */
function flFin(m){const t=GA.tr;if(!t)return 0;GA.tr=null;const vu=(Array.isArray(m.naves)?m.naves:[]).map(cleanN).filter(Boolean);GA.fl=[...GA.fl,...vu].slice(0,HNG);const win=!!m.win,ret=!win&&!!m.ret,bot={},P=win?t.len:ret?clamp(m.se|0,0,t.len)*.6:0,ch=clamp(+m.sc||0,0,5000);
  if(win||ret){Object.assign(bot,{met:Math.round(P*18+ch*.08),mod:Math.round(P*3),cir:Math.round(P*5)});if(win)bot.amb=P*4;for(const g in bot){if(!bot[g]){delete bot[g];continue}give(g,bot[g]);addFl(g,bot[g])}}
  const sab=win?t.len*70:ret?Math.round(P*40):0;G.sab+=sab;if(win){GA.vi++;mood(14);if(m.conv&&t.conv)GA.fu=1}else if(!ret)mood(-8);
  log(win?`La Cosechadora ha caído. Vuelven ${vu.length} naves.`:ret?`La flota regresa antes de tiempo con ${vu.length} naves.`:'La flota no volverá.');save();return{win,ret,vu,bot,sab,fu:GA.fu,lost:t.naves.filter(s=>!vu.some(v=>v.n===s.n)).map(s=>s.n)}}
function flCuenta(q){const b=Object.keys(q.bot).map(g=>`${q.bot[g]} de ${GD[g][0].toLowerCase()}`),tr=b.length||q.sab?` Traen ${[...b,...(q.sab?[`${q.sab} de saber`]:[])].join(', ')}.`:'',pe=q.lost.length&&(q.win||q.ret)?` No ${q.lost.length>1?'han vuelto':'ha vuelto'} ${q.lost.join(', ')}.`:'';
  ask(q.win?'La Cosechadora ha caído':q.ret?'La flota está en casa':'Nadie contesta',q.win?`La noticia llega antes que las naves, y esa noche nadie duerme.${tr}${pe} Sin su nave madre, los ataques de la Costra serán menores en todas las colonias.`:q.ret?`Han dado la vuelta a tiempo.${tr}${pe}`:`La radio lleva tres días en silencio. En la plaza alguien ha dejado ${q.lost.length} ${q.lost.length>1?'luces':'luz'}: ${q.lost.join(', ')}.`,[[q.fu?'Elegir dónde fundar':'Seguir','',()=>{if(GA.fu)fundar()}]])}
/* tres mundos de otras estrellas para la gente del convoy */
function fundar(){if(!GA.fu||VI)return;if(Object.keys(SY).length>10){GA.fu=0;mood(6);ask('Ya cuidáis de doce colonias','La gente del convoy se reparte entre las que hay. En todas les hacen sitio.',[['Bienvenidos','Ánimo +6',()=>{}]]);save();return}
  const l=[],S=SIS.map((s,i)=>i).filter(i=>i&&SIS[i].pl.some(p=>!SY[p]&&p!==G.pid));for(let i=S.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[S[i],S[j]]=[S[j],S[i]]}for(const s of S.slice(0,3)){const q=SIS[s].pl.filter(p=>!SY[p]&&p!==G.pid);l.push([s,q[Math.floor(Math.random()*q.length)]])}if(!l.length){GA.fu=0;return}
  ask('¿Dónde bajáis?','La nave colonia ha pasado cerca de tres estrellas durante la travesía. En las tres hay un mundo donde se puede vivir.',l.map(([s,p])=>[`${PLN[p].n}, junto a ${SIS[s].n}`,`${PLN[p].d} ${PLN[p].tr.slice(0,2).join('. ')}.`,()=>{GA.fu=0;GA.st[s]=2;SY[p]={nw:1,sd:newSeed()};log(`La gente del convoy llega a ${PLN[p].n}, junto a ${SIS[s].n}.`);toast(`La nave colonia espera en órbita de ${PLN[p].n}`);snd(640,.6);save();uiAll()}]))}
/* gestos */
const pt=new Map();let mv=0,pin=0,rd=-1;
const at=(x,y)=>{const m=toMap(x,y);if(!m)return-1;const X=Math.floor(m[0]/TS+N/2),Y=Math.floor(m[1]/TS+N/2);return X<0||Y<0||X>=N||Y>=N?-1:Y*N+X};
let zo=0,zt=0;/* zo: cuánto se ha seguido alejando ya en el tope. zt: zoom al que se va solo tras aterrizar */
const LM=N*TS/2,ZX=3,zm=()=>round_()?Math.max(.25,Math.min(.5,Math.min(W,Hh-BY)*.47/PW)):.6;
const lim=()=>{cam.z=clamp(cam.z,zm(),ZX);cam.x=clamp(cam.x,-LM,LM);cam.y=clamp(cam.y,-LM,LM)};
/* esquina de la huella para que quede centrada en el dedo */
const cen=(t,i)=>{const[w,h]=B[t].s,o=H[i];return clamp(o.gy-(h>>1),0,N-h)*N+clamp(o.gx-(w>>1),0,N-w)};
/* mejor sitio a la vista, o el mejor de la colonia */
function suggest(t){const l=[],zn=t==='puerto'?null:zone(),S_=WLD.SDF;for(const h of H){if(h.fog||(zn?!zn[h.i]:Math.abs(S_[cIx(h.i)])>3)||(h.gx+G.home%N)%2||(h.gy+(G.home/N|0))%2||can(t,h.i))continue;const m=mid(t,h.i),v=Math.abs(m.x-cam.x)<W/cam.z*.4&&Math.abs(m.y-cam.y)<Hh/cam.z*.32;l.push([bon(t,h.i).m*2.500-Math.hypot(m.x-cam.x,m.y-cam.y)/TS*.045+(v?1.5:0)-foot(t,h.i).filter(o=>o.t===2).length*.03-ringOf(t,h.i,2).filter(o=>o.b).length*.03,h.i,m])}
  l.sort((a,b)=>b[0]-a[0]);const g=l.slice(0,24).find(o=>exits(t,o[1]))||l[0];if(!g)return-1;const m=g[2];if(Math.abs(m.x-cam.x)>W/cam.z*.42||Math.abs(m.y-cam.y)>Hh/cam.z*.3){cam.x=m.x;cam.y=m.y+40/cam.z}return g[1]}
const exits=(t,i)=>t==='puerto'&&!foot(t,i).some(o=>land(o)&&reach()[o.i])?[]:linkPath({id:-1,t,i});
const zoomAt=(k,x,y)=>{zt=0;if(k<1&&!VI&&cam.z<=zm()*1.001){zo+=1-k;if(zo>.16){zo=0;pt.clear();openSys();return}}else if(k>1||cam.z>zm()*1.05)zo=0;view();const a=toMap(x,y);cam.z=clamp(cam.z*k,zm(),ZX);view();const b=toMap(x,y);if(a&&b){cam.x+=a[0]-b[0];cam.y+=a[1]-b[1]}lim()};
/* arrastrar: el punto del planeta sigue al dedo, también cerca del borde */
const pan=(x0,y0,x1,y1,f=1)=>{const a=toMap(x0,y0),b=toMap(x1,y1),L=3*Math.hypot(x1-x0,y1-y0)/cam.z;let dx=(x0-x1)/cam.z,dy=(y0-y1)/cam.z;if(a&&b){dx=a[0]-b[0];dy=a[1]-b[1];const d=Math.hypot(dx,dy);if(d>L){dx*=L/d;dy*=L/d}}cam.x+=dx*f;cam.y+=dy*f};
let dg=null,rlast=-1;
/* camino: se elige principio y fin arrastrando. quitar: borra bajo el dedo */
const road=(x,y)=>{const i=at(x,y);if(i<0)return;const lv=B[pl].road;if(lv===5){dmDedo(i);return}
  if(lv===3){let n=0;const g=H[i],w=cam.z<1.6?1:0;for(let b=-w;b<=w;b++)for(let a=-w;a<=w;a++){const o=T_(g.gx+a,g.gy+b);if(o&&(o.road||o.wall)&&!o.fog){o.road=0;o.wall=0;n=1}}if(n){ver++;uiTop()}return}
  if(rd<0){rd=i;rlast=-1}if(i===rlast)return;rlast=i;rp=i===rd?[i]:trace(rd,i,lv);uiPlace()};
const roadEnd=()=>{if(!rp){if(rlast>=0&&rd!==rlast)toast(B[pl].road===2?'La calzada va sobre caminos que ya existen':'No hay paso hasta ahí',1);return}
  let n=0;for(const i of rp)if(!can(pl,i)){if(!can$(costOf(pl))){toast('No queda material para seguir',1);break}build(pl,i,1);n++}if(!n&&rp.length===1)toast(can(pl,rp[0])||'Arrastra de un punto a otro',1);rp=null;uiPlace();uiTop()};
let slide=0;
cv.onpointerdown=e=>{if(!run)return;slide=0;zt=0;cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX-LX,e.clientY]);if(pt.size===1){mv=0;rd=-1;dg=null;dmMo=0;if(pl&&!B[pl].road&&ghost>=0){const i=at(e.clientX-LX,e.clientY),[w,h]=B[pl].s,g=H[ghost],o=H[i];if(o&&o.gx>=g.gx-2&&o.gx<=g.gx+w+1&&o.gy>=g.gy-2&&o.gy<=g.gy+h+1)dg=[o.gx-g.gx,o.gy-g.gy]}}else{mv=99;rp=null;rd=-2;const[a,b]=[...pt.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}};
cv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-LX-p[0],dy=e.clientY-p[1];
  if(pt.size===1){mv+=Math.abs(dx)+Math.abs(dy);if(pl&&B[pl].road&&rd>-2){if(mv>5){if(rd<0)road(p[0],p[1]);road(e.clientX-LX,e.clientY)}}else if(dg){if(mv>7){const o=H[at(e.clientX-LX,e.clientY)];if(o){const[w,h]=B[pl].s,n=clamp(o.gy-dg[1],0,N-h)*N+clamp(o.gx-dg[0],0,N-w);if(n!==ghost){ghost=n;uiPlace()}}}}else if(mv>7)pan(p[0],p[1],e.clientX-LX,e.clientY)}
  else{pan(p[0],p[1],e.clientX-LX,e.clientY,.5);pt.set(e.pointerId,[e.clientX-LX,e.clientY]);const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoomAt(d/pin,(a[0]+b[0])/2,(a[1]+b[1])/2);pin=d}
  pt.set(e.pointerId,[e.clientX-LX,e.clientY]);lim()};
cv.onpointerup=cv.onpointercancel=e=>{const had=pt.delete(e.pointerId);if(had&&!pt.size&&pl&&B[pl].road&&B[pl].road<3&&mv>5&&rd>=0){if(e.type==='pointercancel')rp=null;else roadEnd();rd=-1;return}if(!had||pt.size||e.type==='pointercancel'||mv>7)return;const i=at(e.clientX-LX,e.clientY);
  if(pl){if(B[pl].road){rd=-1;road(e.clientX-LX,e.clientY);if(B[pl].road<3)roadEnd();rd=-1;return}if(i<0)return;if(dg&&H[i].gx-H[ghost].gx<B[pl].s[0]&&H[i].gy-H[ghost].gy<B[pl].s[1]&&!can(pl,ghost))putGhost();else ghost=cen(pl,i);uiAll();if(tab)uiSheet();return}
  if(VI)return;/* de visita se mira, no se toca */
  if(G.en.length){const m=toMap(e.clientX-LX,e.clientY);let f=null,bd=Math.max(13,20/cam.z);if(m)for(const o of G.en){if(o.ug)continue;const q=Math.hypot(o.x-m[0],o.y-(o.k==='ma'?24:6)-m[1])-(o.k==='ma'?22:0);if(q<bd){bd=q;f=o}}if(f){foe=f===foe?null:f;toast(foe?`Objetivo: ${ENM[f.k].n}. ${ENM[f.k].w}`:'Objetivo retirado');snd(500,.05);return}}
  const j=i<0?-1:pick(e.clientX-LX,e.clientY,i);if(j<0||(sel>=0&&(j===sel||(H[j].b&&H[j].b===H[sel].b)))){sel=-1;tab=''}else{sel=j;tab='sel'}uiSheet();
  /* en horizontal la ficha sale por la izquierda: si tapa lo que se ha tocado, el mapa se aparta */
  if(LS.matches&&sel>=0&&!$('sheet').hidden){const w=$('sheet').offsetWidth+70,x=e.clientX-LX;if(x<w)slide=(x-w)/cam.z}};
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX-LX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{if(!run||/TEXTAREA|INPUT/.test(e.target.tagName))return;const k=40/cam.z;if(e.key==='ArrowLeft')cam.x-=k;if(e.key==='ArrowRight')cam.x+=k;if(e.key==='ArrowUp')cam.y-=k;if(e.key==='ArrowDown')cam.y+=k;if(e.key==='Escape'){pl=null;tab='';sel=-1;uiAll();uiSheet()}if(e.key===' '&&e.target===document.body){e.preventDefault();$('spd').click()}lim()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);
/* ---------- Sistema planetario ----------
   Vista aparte que se abre al seguir alejando el zoom. SYv.dir: 1 al alejarse, -1 al volver. SYv.t: 0 (planeta) a 1 (sistema).
   La simulación sigue corriendo; el mapa no se dibuja mientras tanto. */
/* SYv.sy: sistema a la vista. SYv.g: 0 (sistema) a 1 (galaxia) */
let SYv=null,syB=null;const sysC=$('sys'),sysX=sysC.getContext('2d'),TX={},BL=[];
/* textura de cada planeta: mapa de 512x256 con su paleta, casquetes, luces y nubes */
function tex(p){if(TX[p])return TX[p];const bi=bOf(p);const w=512,h=256,o={c:new Uint8Array(w*h*3),k:new Uint8Array(w*h),n:new Uint8Array(w*h)},P=PLN[p],q=P.ball.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),s=p*61,st=(v,a,b)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,X=x+s,Y=y+s*3,e=nb(X,Y)*.72+ns(X*2,Y*2)*.28,m=ns(X+190,Y+77),f=ns(X*3+40,Y*3+9),la=Math.abs(y/h-.5)*2+(f-.5)*.14,v=e-P.sea;let c;const mix=(a,b,t)=>a.map((z,j)=>z+(b[j]-z)*t);
    if(v<0)c=mix(q[0],q[1],st(-v,.01,.16));else{c=mix(q[2],q[3],st(m,.42,.6));c=mix(c,q[4],st(v,.10,.2));c=mix(c,q[5],st(v,.2,.3));if(v<.018)c=mix(c,[255,250,230],.35)}
    if(la>P.cap)c=mix(c,[240,248,252],st(la,P.cap,P.cap+.07));const l=1+(ns(X*2-4,Y*2+4)-ns(X*2+4,Y*2-4))*(v<0?.12:.9)+(f-.5)*.12;for(let j=0;j<3;j++)o.c[i*3+j]=clamp(c[j]*l,0,255);
    /* k: 1 agua, 2 brasa o luz propia, 4 ciudad */
    let k=v<0?1:0;if(P.lava&&v>0&&Math.abs(ns(X*2+70,Y*2+30)-.5)<.022)k|=2;if(P.dark&&v>0&&f>.70)k|=2;if(v>.012&&v<.17&&ns(X*7+3,Y*7+5)>.63&&m>.4&&la<.8)k|=4;o.k[i]=k;
    const n=nb((x*.5+s)*2,(y*.9+s)*2)*.65+ns(x*2+300,y*3+90)*.35;o.n[i]=st(n,bi===1||bi===4?.66:.56,.8)*(bi===5?150:225)}
  return TX[p]=o}
/* esfera: para cada píxel, su normal y su longitud y latitud con el eje algo inclinado */
const SR0=92;function ballGeo(){if(syB)return syB;const n=SR0*2,l=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=(x+.5-SR0)/SR0,Y=(y+.5-SR0)/SR0,r=Math.hypot(X,Y);if(r>1.012)continue;const z=Math.sqrt(Math.max(0,1-r*r)),a=.32,u=X*Math.cos(a)+Y*Math.sin(a),v=-X*Math.sin(a)+Y*Math.cos(a);l.push([y*n+x,X,Y,z,Math.atan2(u,z)/6.2832*512,clamp(Math.acos(clamp(-v,-1,1))/3.1416*256,0,255)|0,clamp((1-r)*SR0+.5,0,1)])}
  const o={n:l.length,i:new Int32Array(l.length),f:new Float32Array(l.length*5),v:new Uint8Array(l.length)};l.forEach((q,k)=>{o.i[k]=q[0]*4;o.f.set([q[1],q[2],q[3],q[4],q[6]*255],k*5);o.v[k]=q[5]});return syB=o}
function ball(p,lx,ly,t){let b=BL[p];if(!b){const c=mk(SR0*2,SR0*2),x=c.getContext('2d');b=BL[p]={c,x,im:x.createImageData(SR0*2,SR0*2)}}
  const g=ballGeo(),X=tex(p),D=b.im.data,A=PLN[p].at,ro=(t*(3.2+p%10*.35)+p*90)|0,rc_=(t*4.6)|0,L=Math.hypot(lx,ly,.62),l0=lx/L,l1=ly/L,l2=.62/L,town=p===G.pid?popN():SY[p]&&SY[p].s?SY[p].pop||20:p>=900&&frOf(p)?frOf(p).st.pop:0,C=X.c,Q=X.k,Nn=X.n,F=g.f;
  for(let k=0,j=0;k<g.n;k++,j+=5){const z=F[j+2],lo=F[j+3],row=g.v[k]*512,o=row+((lo+ro+1024)&511),c3=o*3,d=F[j]*l0+F[j+1]*l1+z*l2;let dy=(d+.10)*1.75;dy=dy<0?0:dy>1?1:dy*dy*(3-2*dy);const cl=Nn[row+((lo+rc_+1024)&511)]/255,li=.045+dy*1.0,kk=Q[o];
    let r=C[c3]*li,v=C[c3+1]*li,w=C[c3+2]*li;if(kk&1){const h=d*2*z-l2;if(h>.86){const s=(h-.86)*620*dy;r+=s;v+=s;w+=s}}if(kk&2){const e=PLN[p].lava?[255,96,30]:[120,230,235],m=PLN[p].lava?.75:.85*(1-dy*.6);r+=e[0]*m;v+=e[1]*m;w+=e[2]*m}
    r+=(250*li-r)*cl*.82;v+=(250*li-v)*cl*.82;w+=(252*li-w)*cl*.82;if(town&&kk&4&&dy<.5){const m=(1-dy*2)*Math.min(1,.45+town/160);r+=255*m;v+=196*m;w+=96*m}
    const rim=(1-z)*(1-z)*(1-z)*(.18+dy*.9);r+=(A[0]*255-r)*rim;v+=(A[1]*255-v)*rim;w+=(A[2]*255-w)*rim;const i=g.i[k];D[i]=r;D[i+1]=v;D[i+2]=w;D[i+3]=F[j+4]}
  b.x.putImageData(b.im,0,0);return b.c}
/* fondo de estrellas y polvo, pintado una vez por tamaño */
let syBg=null;function sysBg(w,h){const s=Math.min(1,900/Math.max(w,h)),a=Math.ceil(w*s),b=Math.ceil(h*s);if(syBg&&syBg.width===a&&syBg.height===b)return syBg;const c=syBg=mk(a,b),x=c.getContext('2d'),im=x.createImageData(a,b),D=im.data;
  for(let y=0;y<b;y++)for(let X=0;X<a;X++){const u=X*.55,v=y*.55,n=nb(u,v)*.7+nb(u*2.3+50,v*2.3+20)*.3,m=nb(u*.6+200,v*.6+90),k=clamp((n-.5)*2.6,0,1),q=clamp((m-.5)*3,0,1),i=(y*a+X)*4;D[i]=6+k*(18+q*44);D[i+1]=22+k*(44-q*22);D[i+2]=36+k*(48+q*28);D[i+3]=255}x.putImageData(im,0,0);
  let r=99;const R_=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<a*b/900;i++){const z=R_();x.globalAlpha=.25+R_()*.75;el(x,z>.9?'#ffe1b0':z>.8?'#b9dcff':'#fff',R_()*a,R_()*b,z>.96?1.3:.35+z*.5)}x.globalAlpha=1;return c}
/* dónde va todo: en vertical la estrella queda arriba y los planetas bajan en zigzag; en horizontal, de izquierda a derecha */
function sysLay(t){if(e3()&&SYv&&SYv.L)return SYv.L;const w=innerWidth,h=innerHeight,pn=$('sysp'),P=pn.getBoundingClientRect(),port=!LS.matches&&w<h||w<700&&!LS.matches,l=[],O=plOf(SYv?SYv.sy:0),m=Math.max(4,O.length),mk_=Math.min(1,6.6/m),o0=(m-O.length)/2;
  if(port){const B_=h-P.height-14,T0=84,S=clamp((B_-T0)/520,.55,1.5)*Math.min(1.25,w/390);O.forEach((p,k)=>{l[p]=[w*(k%2?.70:.30)+Math.sin(t*.07+k*1.9)*w*.02,T0+(B_-T0)*(k+o0+.42)/m,PLN[p].r*S*mk_,k%2?-1:1]});return{l,s:[w*.5,-26,Math.min(96,w*.2)],port}}
  const x0=P.right,S=clamp((w-x0)/760,.7,1.7)*clamp(h/420,.8,1.35);O.forEach((p,k)=>{l[p]=[x0+112*Math.min(1,S)+(w-x0-150*Math.min(1,S))*(k+o0+.35)/m,h*(k%2?.68:.30)+Math.sin(t*.07+k*1.9)*h*.015,PLN[p].r*S*1.12*mk_,0]});return{l,s:[x0-42,h*.5,Math.min(100,h*.24)],port}}
const ease=t=>t*t*(3-2*t);
function openSys(p,fl){if(!run||SYv||VI||still_())return;if(E3)E3.abre();pl=null;ghost=-1;tab='';sel=-1;uiSheet();uiPlace();let cap=null;
  if(round_()&&!(e3()&&cam.z>zm()*1.06)){draw(last,0);const r=globe.R*dpr,n=Math.ceil(r*2);cap=mk(n,n);const x=cap.getContext('2d');x.beginPath();x.arc(r,r,r,0,7);x.clip();x.drawImage(globe.c,W/2*dpr-r,Hh/2*dpr-r,n,n,0,0,n,n)}
  const hs=sidOf(p??G.pid);SYv={dir:1,t:0,sy:hs,g:0,gd:0,gs:hs,cx:0,cy:0,z:3,sel:p??G.pid,f:hs===sidOf(G.pid)?G.pid:-1,cap,fl:fl||null,h:''};if(e3())abre3(SYv);$('sy3').hidden=!e3();document.body.classList.add('sy');for(const i of['sys','sysl','sysp'])$(i).hidden=false;sysUi(1);snd(240,.35);}
const still_=()=>!!cur;
/* go: planeta al que se viaja; inc: imprevisto que espera allí */
function closeSys(go,inc){if(!SYv||SYv.dir<0)return;const to=sidOf(go!==undefined&&(SY[go]||go>=900)?go:G.pid);if(SYv.g>0){toSis(to);SYv.then=()=>closeSys(go,inc);return}SYv.sy=to;SYv.dir=-1;SYv.fl=null;SYv.ka=0;if(go!==undefined&&go!==G.pid&&(SY[go]||go>=900)){SYv.go=go;SYv.inc=inc;SYv.f=go;SYv.cap=null}else{SYv.f=G.pid;cam.z=zm()*1.02;lim()}}
function sysEnd(){const f=SYv.end;SYv=null;document.body.classList.remove('sy');for(const i of['sy3','sys','sysl','sysp'])$(i).hidden=true;$('sysl').style.opacity='';uiAll();if(f)f()}
function sysFrame(ts,dt){
  const v=SYv,w=innerWidth,h=innerHeight,q=Math.min(2,devicePixelRatio||1),x=sysX,t=still?20:ts/1000;if(sysC.width!==Math.round(w*q)||sysC.height!==Math.round(h*q)){sysC.width=Math.round(w*q);sysC.height=Math.round(h*q)}
  const D3=e3();v.t=clamp(v.t+v.dir*dt/(still?.01:D3?v.len_||1.55:1),0,1);if(v.dir<0&&v.go!==undefined&&v.t<(D3?.16:.42)){const g=v.go;delete v.go;if(g>=900){if(v.vs)enterVisit(...v.vs)}else goTo(g,v.inc);cam.z=zm();zt=Math.min(W,Hh)<700?1.35:1.65;v.t=D3?.16:.42;if(D3){zt=0;v.zf=1;v.len_=3.4;v.foto=0}last=0}if(v.dir<0&&v.t<=0){if(v.zf)zt=Math.min(W,Hh)<700?1.35:1.65;sysEnd();return}
  if(v.t>=1&&v.wg!==undefined&&!v.g&&!v.fl){const g=v.wg;delete v.wg;toGal(g)}
  if(v.gd){v.g=clamp(v.g+v.gd*dt/(still?.01:D3?2.1:1.15),0,1);if(v.g<=0||v.g>=1){v.gd=0;sysUi(1);if(v.g>=1&&v.irJ){const j=v.irJ;delete v.irJ;if(SIS[j])setTimeout(()=>{if(SYv===v&&v.g>=1&&!v.gd)toSis(j)},still?0:900)}if(!v.g&&v.then){const f=v.then;delete v.then;f()}}}
  if(D3){sys3(v,x,w,h,q,t,dt);v.u=(v.u||0)+dt;if(v.u>.5){v.u=0;sysUi()}return}
  const ge=ease(v.g),La=sysLay(t),e=ease(v.t),S=La.s,al=(v.dir>0?clamp(v.t*4,0,1):clamp(v.t/.4,0,1))*clamp(1-ge*1.7,0,1),OR=plOf(v.sy),out=clamp((v.t-.45)/.5,0,1);
  x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);if(v.g>0){x.globalAlpha=1;galDraw(x,w,h,t,dt)}else if(v.t>=1)galWarm();
  if(v.g<1){x.globalAlpha=al;x.drawImage(sysBg(w,h),0,0,w,h);x.save();if(v.g>0){const T_=galPos(v.sy),k=1-.96*ge;x.translate(S[0]+(T_[0]-S[0])*ge,S[1]+(T_[1]-S[1])*ge);x.scale(k,k);x.translate(-S[0],-S[1])}
  x.globalAlpha=al*out;/* órbitas */x.lineWidth=1;for(const p of OR){const o=La.l[p];x.strokeStyle='rgba(190,230,235,.17)';x.beginPath();x.arc(S[0],S[1],Math.hypot(o[0]-S[0],o[1]-S[1]),0,7);x.stroke()}
  starBig(x,S,SIS[v.sy].st,t);if(v.sy===0&&GA.an)ringF(x,S[0]+S[2]*(La.port?1.5:1.25),S[1]+S[2]*(La.port?.95:-1.35),La.port?17:20,t);
  /* rutas entre vuestras colonias */{const own=[G.pid,...Object.keys(SY).filter(k=>SY[k].s).map(Number)].filter(p=>La.l[p]);x.setLineDash([2,6]);x.lineCap='round';for(let a=1;a<own.length;a++){const A=La.l[own[0]],B_=La.l[own[a]];x.strokeStyle=tec('comer')&&SY[own[a]]&&SY[own[a]].au?'rgba(255,200,58,.75)':'rgba(255,255,255,.28)';x.lineWidth=1.6;x.beginPath();x.moveTo(A[0],A[1]);const mx=(A[0]+B_[0])/2+(B_[1]-A[1])*.16,my=(A[1]+B_[1])/2-(B_[0]-A[0])*.16;x.quadraticCurveTo(mx,my,B_[0],B_[1]);x.stroke();if(tec('comer')&&SY[own[a]]&&SY[own[a]].au){const k=(t*.11+a*.37)%1,u=1-k;el(x,'#ffe9b0',u*u*B_[0]+2*u*k*mx+k*k*A[0],u*u*B_[1]+2*u*k*my+k*k*A[1],2.6)}}x.setLineDash([])}
  /* dos esferas por fotograma: basta para que giren suaves */
  v.n=(v.n||0)+1;const gR=round_()?globe.R:Math.max(W,Hh)*.6,gx=W/2+LX,gy=Hh/2;
  OR.forEach((p,k)=>{const o=La.l[p],foc=p===v.f;let X=o[0],Y=o[1],r=o[2],a=al*out;if(foc){X=gx+(o[0]-gx)*e;Y=gy+(o[1]-gy)*e;r=gR+(o[2]-gR)*e;a=al}
    if(!BL[p]||(v.n+k)%3===0||foc&&v.t<1){if(BL[p]||foc||v.n>2+k)ball(p,(S[0]-X)/300,(S[1]-Y)/300,t)}if(!BL[p])return;
    x.globalAlpha=a;const A=PLN[p].at,g=x.createRadialGradient(X,Y,r*.94,X,Y,r*1.28);g.addColorStop(0,`rgba(${A.map(c=>c*255|0)},.42)`);g.addColorStop(1,`rgba(${A.map(c=>c*255|0)},0)`);x.fillStyle=g;x.fillRect(X-r*1.3,Y-r*1.3,r*2.6,r*2.6);
    if(PLN[p].rg)ringP(x,X,Y,r,-1,p);x.drawImage(BL[p].c,X-r,Y-r,r*2,r*2);if(PLN[p].rg)ringP(x,X,Y,r,1,p);
    if(foc&&v.cap&&v.t<.8){x.globalAlpha=a*clamp(1-v.t/.75,0,1);x.drawImage(v.cap,X-r,Y-r,r*2,r*2)}
    if(p===G.pid&&G.sat)for(let i=0;i<G.sat;i++){const z=t*.7+i*6.283/G.sat,zx=Math.cos(z)*r*1.45,zy=Math.sin(z)*r*.5;if(Math.sin(z)<0&&Math.hypot(zx,zy)<r)continue;x.globalAlpha=al*out;el(x,'#fff',X+zx,Y+zy,1.8)}
    if(p===v.sel&&out>0){x.globalAlpha=al*out;x.strokeStyle='#ffc83a';x.lineWidth=2;x.beginPath();x.arc(X,Y,r+7+(still?0:Math.sin(t*3)*1.2),0,7);x.stroke()}
    if(SY[p]&&(SY[p].al||SY[p].nw)&&out>0){const u=still?.5:(t*1.1)%1;x.globalAlpha=al*out*(1-u);x.strokeStyle=SY[p].nw?'#ffc83a':'#ff6a55';x.lineWidth=3;x.beginPath();x.arc(X,Y,r+6+u*18,0,7);x.stroke()}
    const b=v.g<.5&&$('sysl').children[k];if(b){const m=La.port;b.style.opacity=out*(1-ge*2);b.style.transform=m?o[3]>0?`translate(${X+r+12}px,${Y-22}px)`:`translate(${X-r-12}px,${Y-22}px) translateX(-100%)`:`translate(${X}px,${Y+r+8}px) translateX(-50%)`;b.dataset.s=m?o[3]>0?'l':'r':'c'}});
  /* nave en camino */
  if(v.fl&&v.t>=1&&La.l[v.fl.from]&&La.l[v.fl.to]){const f=v.fl;f.t+=dt/(still?.2:5.5);const A=La.l[f.from],B_=La.l[f.to],k=ease(Math.min(1,f.t)),u=1-k,mx=(A[0]+B_[0])/2+(B_[1]-A[1])*.3,my=(A[1]+B_[1])/2-(B_[0]-A[0])*.3,X=u*u*A[0]+2*u*k*mx+k*k*B_[0],Y=u*u*A[1]+2*u*k*my+k*k*B_[1],dx=2*u*(mx-A[0])+2*k*(B_[0]-mx),dy=2*u*(my-A[1])+2*k*(B_[1]-my);
    x.globalAlpha=1;x.strokeStyle='rgba(255,200,58,.8)';x.lineWidth=2;x.setLineDash([3,6]);x.beginPath();x.moveTo(X,Y);const m2x=u*mx+k*B_[0],m2y=u*my+k*B_[1];x.quadraticCurveTo(m2x,m2y,B_[0],B_[1]);x.stroke();x.setLineDash([]);
    x.save();x.translate(X,Y);x.rotate(Math.atan2(dy,dx)+Math.PI/2);const s=Math.max(.34,Math.sin(Math.min(1,f.t)*3.14)*.62);if(!still)for(let i=0;i<3;i++)el(x,['rgba(255,120,40,.5)','rgba(255,190,80,.8)','#fff8e0'][i],0,(16-i*4)*s,(6-i*1.7)*s,(18-i*5)*s*(1+Math.sin(t*38+i)*.12));put('cohete',0,8*s,s,x);x.restore();
    if(f.t>=1){v.fl=null;v.sel=f.to;sysUi(1);snd(620,.5);if(f.k==='sup')toast(`Suministros entregados en ${PLN[f.to].n}`)}}
  x.restore()}
  x.globalAlpha=1;v.u=(v.u||0)+dt;if(v.u>.5){v.u=0;sysUi()}}
/* anillo de Umbra: la mitad de atrás se pinta antes que la esfera */
function ringP(x,X,Y,r,s,p){const A=PLN[p].at.map(c=>c*200+55|0);x.save();x.translate(X,Y);x.rotate(-.35);x.beginPath();x.rect(-r*3,s>0?0:-r*3,r*6,r*3);x.clip();for(const[a,w,c]of[[1.95,.16,`rgba(${A},.5)`],[1.68,.10,`rgba(${A[1]},${A[2]},${A[0]},.35)`]]){x.strokeStyle=c;x.lineWidth=r*w;x.beginPath();x.ellipse(0,0,r*a,r*a*.30,0,0,7);x.stroke()}x.restore()}
const stP=p=>p>=900?(q=>!q.on?'Sin conexión':q.st.at?'¡Los atacan!':`Jugador, ${q.st.pop} habitantes`)(frOf(p)):GA.sh.some(f=>f.k==='arc'&&f.to===p)?'Nave arca en camino':p===G.pid?`${popN()} habitantes`:!SY[p]?'Sin colonizar':SY[p].nw?'Nave en órbita':SY[p].al?INC[SY[p].al.k].t:SY[p].au?'Autónoma':'En pausa';
function sysUi(f){const v=SYv;if(!v)return;const gm=v.g>.5||v.gd>0;if(v.sel===undefined)v.sel=G.pid;const L=gm?sisL().map(i=>`<button class="g ${i===v.gs?'on':''} ${frJ(i)>=0?'jug':''}" data-si="${i}"><b>${gst(i)||i===SCO?esc(SIS[i].n):'Sin cartografiar'}</b><span>${stS(i)}</span></button>`).join('')+(e3()&&GA.tr?`<button class="g fl" data-fl="1"><b>Vuestra flota</b><span>Mapa ${Math.min(GA.tr.se+1,GA.tr.len)} de ${GA.tr.len}</span></button>`:''):plOf(v.sy).map(p=>`<button data-pl="${p}" class="${e3()?'d3':''} ${p===v.sel?'on':''} ${SY[p]&&SY[p].al||p>=900&&frOf(p).on&&frOf(p).st.at?'al':''}"><b>${esc(PLN[p].n)}</b><span>${stP(p)}</span></button>`).join('');const l=$('sysl');if(l._h!==L){const st=[...l.children].map(b=>[b.style.transform,b.style.opacity,b.dataset.s]);l.innerHTML=L;l._h=L;st.forEach((q,i)=>{const b=l.children[i];if(b){b.style.transform=q[0];b.style.opacity=q[1];if(q[2])b.dataset.s=q[2]}})}
  const h=vzH(gm?galHtml(v.gs):sysHtml(v.sel)),e=$('sysp'),ky=gm?'g'+v.gs:v.sel;if(f||e._h!==h){const y=v.ls===ky?e.scrollTop:0;e.innerHTML=h;e._h=h;e.scrollTop=y;v.ls=ky}}
function sysHtml(p){if(p>=900)return frHtml(p);const P=PLN[p],c=SY[p],here=p===G.pid,far=sidOf(p)!==sidOf(G.pid),b=G.bs.find(b=>b.t==='cosmo'&&b.job&&PK.includes(b.job.k)&&b.job.to===p),tr=`<ul class="tr">${P.tr.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  let h=`<div class="hd"><h2>${P.n}</h2><span class="bs"><button class="btn alt" data-y="gal">Galaxia</button><button class="btn alt" data-y="back">Volver</button></span></div>`;
  if(c&&c.al){const q=INC[c.al.k];h+=`<div class="war"><h3>${q.t}</h3><p>${q.x} Si nadie decide en ${Math.ceil(c.al.t/10)*10} s, se las arreglarán solos.</p><div class="ops">${c.al.k==='ata'?`<button class="op" data-y="go" data-i="1"><b>Ir a defenderla</b><span>El ataque empieza cuando lleguéis</span></button><button class="op" data-y="set" data-j="1"><b>Que se defienda sola</b><span>Los daños dependen de sus defensas</span></button>`:q.o.map((o,j)=>`<button class="op" data-y="set" data-j="${j}"><b>${o[0]}</b><span>${o[1]}</span></button>`).join('')}</div></div>`}
  h+=`<p>${P.d}</p>`;
  if(sidOf(p)===sidOf(G.pid))h+=jugHtml();
  if(here)return h+`<p class="sec"><b>${G.auto?'Colonia autónoma. ':''}</b>${popN()} habitantes, ánimo ${nf(G.mood)}, salud ${nf(G.sal)}.${G.sat?` ${G.sat} ${G.sat>1?'satélites':'satélite'} en órbita.`:''}</p>${tr}`;
  if(c&&c.nw)return h+tr+`<div class="acts"><button class="btn" data-y="go">Aterrizar</button></div><p class="note" style="margin:8px 0 0">${G.auto?`${PL().n} seguirá viva sin vosotros y os avisará si pasa algo.`:`${PL().n} se quedará en pausa hasta que volváis.`}</p>`;
  const bar=b?`<div class="sec"><h3>${JOBS[b.job.k].n} en preparación</h3><div class="pb"><i style="width:${nf((b.pr||0)*100)}%"></i><span>${nf((b.pr||0)*100)} % de las piezas</span></div>${ready(b)&&b.pr>=1?`<p class="warn" style="margin-top:6px">${ready(b)}</p>`:ready(b)?'':`<p style="margin-top:6px"><b>${lisTx(b)}</b></p>`}<div class="acts"><button class="btn" data-y="launch" data-b="${b.id}" ${ready(b)?'disabled':''}>Lanzar ya</button></div></div>`:'';
  if(c)return h+`<p class="sec"><b>${c.au?'Colonia autónoma':'En pausa hasta que volváis'}.</b> ${c.pop||0} habitantes.${c.au&&tec('comer')?` Envía cada minuto: ${Object.entries(P.ex).map(([g,n])=>`${n} de ${g==='sab'?'saber':GD[g][0].toLowerCase()}`).join(' y ')}.`:''}</p>${tr}<div class="acts"><button class="btn" data-y="go">Ir a ${P.n}</button>${!b&&tec('colon')?`<button class="btn alt" data-y="job" data-k="sup" ${freeC()?'':'disabled'}>${freeC()?'Preparar suministros':'Sin cosmódromo libre'}</button>`:''}</div>${bar}`;
  if(b)return h+tr+bar;
  if(GA.sh.some(f=>f.k==='arc'&&f.to===p))return h+tr+'<p class="note" style="margin:10px 0 0">Una nave arca viene hacia aquí.</p>';
  const rq=[...(far?[[`Aprender ${nT('arca')}`,tec('arca')],['Dentro del alcance de vuestras naves',nearO(sidOf(p))[0]<=rngS()]]:[[`Aprender ${nT('colon')}`,tec('colon')]]),[`${PL().n} tiene que bastarse sola`,G.auto>0],['Un cosmódromo libre',!!freeC()]];
  return h+tr+`<div class="sec"><h3>Para fundar aquí</h3><div class="chk">${rq.map(r=>`<div class="${r[1]?'y':''}"><b>${r[0]}</b></div>`).join('')}</div></div><div class="acts"><button class="btn" data-y="job" data-k="${far?'arc':'col'}" ${rq.every(r=>r[1])?'':'disabled'}>Preparar ${far?'nave arca':'nave colonia'}</button></div>`}
$('sysl').onclick=e=>{const b=e.target.closest('[data-pl],[data-si],[data-fl]');if(!b||!SYv)return;if(b.dataset.fl){aFlota();return}if(b.dataset.si){pickS(/^j/.test(b.dataset.si)?b.dataset.si:+b.dataset.si);return}elige3(+b.dataset.pl);sysUi(1);snd(420,.06)};
$('sysp').onclick=e=>{const b=e.target.closest('[data-y]');if(!b||b.disabled||!SYv)return;const D=b.dataset,p=SYv.g>.5&&frJ(SYv.gs)>=0?frJ(SYv.gs):SYv.sel;if(D.y==='jug'){veJ(+D.j);return}
  if(p>=900&&['vis','hp','sa','gf'].includes(D.y)){const q=frOf(p);if(!q)return;if(D.y==='vis')askVisit(q.id);else if(D.y==='hp')ayuda(q.id);else if(D.y==='gf')regala(q.id,D.g);else{tx({k:'sa'},q.id);toast(`Habéis saludado a ${q.n}`)}sysUi(1);return}
  if(D.y==='gal')toGal(SYv.sy);else if(D.y==='ent')toSis(SYv.gs);else if(D.y==='cho'){choose(SYv.gs,+D.j);sysUi(1)}else if(D.y==='gjob'){sel=-1;if(setJob(D.k,SYv.gs))sysUi(1)}
  else if(D.y==='back')closeSys();else if(D.y==='go'){const c=SY[p],k=c&&c.al?c.al.k:undefined;if(c&&c.al)c.al=null;closeSys(p,D.i?k:undefined)}
  else if(D.y==='set'){settle(p,+D.j);sysUi(1)}else if(D.y==='job'){sel=-1;if(setJob(D.k,p))sysUi(1)}
  else if(D.y==='launch'){const q=byId[+D.b];if(q&&q.job&&!ready(q)){const c=ctr(q);SYv.end=()=>{cam.x=c.x;cam.y=c.y-60;zt=1.1;lim();launch(q)};closeSys()}}};
/* gestos. En el sistema: acercar entra en el planeta y alejar lleva a la galaxia. En la galaxia: arrastrar, acercar y alejar */
{const m=new Map();let d0=0;const L_=$('sysl');/* los nombres también cuentan: un dedo puede caer encima */
  const two=()=>{const[a,b]=[...m.values()];return[Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]};
  let a0=0,y0=0;sysC.oncontextmenu=e=>e.preventDefault();const ang=()=>{const[a,b]=[...m.values()];return Math.atan2(b[1]-a[1],b[0]-a[0])};sysC.onpointerdown=L_.onpointerdown=e=>{if(SYv)SYv.va=0;if(e.currentTarget===sysC)sysC.setPointerCapture(e.pointerId);m.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);if(m.size===2){d0=two()[0];a0=ang();y0=two()[2]}};
  sysC.onpointermove=L_.onpointermove=e=>{const q=m.get(e.pointerId),v=SYv;if(!q||!v)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];q[0]=e.clientX;q[1]=e.clientY;
    if(e3()){if(v.t<1||v.gd||v.dir<0)return;if(m.size===1){if(Math.hypot(q[0]-q[2],q[1]-q[3])>7)gesto3(v,dx,dy,q[0],q[1],e.buttons===2||e.shiftKey)}else if(m.size===2){const[d,x,y]=two(),a=ang(),da=Math.atan2(Math.sin(a-a0),Math.cos(a-a0));dos3(v,d/d0,da,y-y0,dx/2,x,y,enter,()=>m.clear());d0=d;a0=a;y0=y}return}
    if(v.g>=1&&!v.gd){if(m.size===1){if(Math.hypot(q[0]-q[2],q[1]-q[3])>7){const V=galView();v.mv=null;v.cx-=dx/(V.B*v.z);v.cy-=dy/(V.B*v.z*GY);galLim()}}else if(m.size===2){const[d,x,y]=two();galZoom(d/d0,x,y);d0=d}}
    else if(m.size===2&&v.t>=1&&!v.g){const d=two()[0];if(d>d0*1.22)enter();else if(d<d0*.8){m.clear();toGal(v.sy)}}};
  const up=e=>{const q=m.get(e.pointerId);m.delete(e.pointerId);if(!q||!SYv||e.type!=='pointerup'||Math.hypot(q[0]-q[2],q[1]-q[3])>9||SYv.gd)return;let k=-1,bd=44;
    if(SYv.g>=1){bd=36;sisL().forEach(i=>{const o=galPos(i),z=Math.hypot(o[0]-q[0],o[1]-q[1])-(gst(i)?4:0);if(z<bd){bd=z;k=i}});if(k>=0)pickS(k);return}
    const l=sysLay(last/1000).l;l.forEach((o,p)=>{const z=Math.hypot(o[0]-q[0],o[1]-q[1])-o[2];if(z<bd){bd=z;k=p}});if(k>=0){elige3(k);sysUi(1);snd(420,.06)}};sysC.onpointerup=sysC.onpointercancel=L_.onpointerup=L_.onpointercancel=up;
  /* al acercarse se entra en el planeta elegido si hay colonia; si no, se vuelve al vuestro */
  const enter=()=>{m.clear();const p=SYv.sel;if(p>=900){const q=frOf(p);if(q)askVisit(q.id);return}closeSys(p!==G.pid&&SY[p]&&!SY[p].al?p:undefined)};let wh=0;
  const wheel=e=>{e.preventDefault();const v=SYv;if(!v||v.t<1||v.gd)return;if(v.g>=1){galZoom(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY);return}if(e3()){dos3(v,Math.exp(-e.deltaY*.0016),0,0,0,0,0,enter,()=>{});return}wh=(wh*e.deltaY<0?0:wh)+e.deltaY;if(wh<-90){wh=0;enter()}else if(wh>200){wh=0;toGal(v.sy)}};sysC.addEventListener('wheel',wheel,{passive:false});L_.addEventListener('wheel',wheel,{passive:false})}
$('sysb').onclick=()=>openSys();
/* ---------- Vista de la galaxia ----------
   Coordenadas de la galaxia: de -1 a 1. v.cx, v.cy y v.z son el centro y el aumento de la cámara. GY: inclinación. */
const GY=.82,GN=820;let GT=null,GP_=null;const GLW={};
const galView=()=>{const w=innerWidth,h=innerHeight,P=$('sysp').getBoundingClientRect(),port=!LS.matches&&w<h||w<700&&!LS.matches;return port?{X:w/2,Y:(h-P.height)/2+8,B:Math.min(w,h-P.height)/2*.98,x0:0,y1:h-P.height,port}:{X:(P.right+w)/2,Y:h/2,B:Math.min(w-P.right,h)/2*.98,x0:P.right,y1:h,port}};
/* entre el sistema y la galaxia la cámara se acerca hasta 26 aumentos sobre la estrella, y ese punto no se mueve de sitio */
function galCam(){const v=SYv,g=ease(v.g);if(v.g>=1)return[v.cx,v.cy,v.z];const Z=26,z=Z**(1-g)*v.z**g,k=(1/z-1/Z)/(1/v.z-1/Z),s=SIS[v.sy];return[s.x+(v.cx-s.x)*k,s.y+(v.cy-s.y)*k,z]}
let gC=[0,0,1],gV=null;const galPos=i=>e3()?E3.pr(pS(i)):[gV.X+(SIS[i].x-gC[0])*gV.B*gC[2],gV.Y+(SIS[i].y-gC[1])*gV.B*gC[2]*GY];
const galLim=()=>{const v=SYv,r=v.z<1.05?.12:.95;v.cx=clamp(v.cx,-r,r);v.cy=clamp(v.cy,-r,r)};
function galZoom(k,x,y){if(e3())return zoom3(k,x,y);const v=SYv,V=galView(),z=clamp(v.z*k,.92,9);if(k>1&&v.z*k>9){let n=-1,m=90;sisL().forEach(i=>{const o=galPos(i),d=Math.hypot(o[0]-x,o[1]-y);if(d<m&&gst(i)>1&&SIS[i].pl.length){m=d;n=i}});if(n!==-1){v.gs=n;toSis(n);return}}
  const u=v.cx+(x-V.X)/(V.B*v.z),w=v.cy+(y-V.Y)/(V.B*v.z*GY);v.mv=null;v.z=z;v.cx=u-(x-V.X)/(V.B*z);v.cy=w-(y-V.Y)/(V.B*z*GY);galLim()}
function openGal(s){if(!SYv)openSys();if(SYv)toGal(s??galPe()??sidOf(G.pid))}
function toGal(s){const v=SYv;if(!v||v.dir<0)return;if(v.g>=1&&!v.gd){pickS(s);return}if(v.t<1||v.gd){v.wg=s;return}const a=SIS[v.sy],b=SIS[s],d=Math.hypot(a.x-b.x,a.y-b.y);v.fl=null;v.gs=s;v.z=clamp(d?.85/d:2.7,1.15,2.7);v.cx=(a.x+b.x)/2;v.cy=(a.y+b.y)/2;v.gd=1;v.g=.001;snd(180,.6);sysUi(1)}
function toSis(s){const v=SYv,P=SIS[s].pl;if(!v||v.gd)return;if(!P.length){toast(`${SIS[s].n} no tiene planetas`);return}for(const p in TX)if(!P.includes(+p)&&+p!==G.pid){delete TX[p];delete BL[p]}if(e3()){for(const p of E3.mapas())if(!P.includes(p)&&p!==G.pid)E3.olvida(p);v.zs=1;v.ap={}}
  v.sy=s;v.sel=P.includes(G.pid)?G.pid:P.find(p=>SY[p])??P[0];v.f=P.includes(G.pid)?G.pid:-1;v.n=0;if(e3())gira3(v);v.gd=-1;v.g=Math.min(v.g,.999);snd(260,.4);sysUi(1)}
function pickS(s){const v=SYv;v.gs=s;const o=galPos(s),V=gV,m=46;if(o[0]<V.x0+m||o[0]>innerWidth-m||o[1]<m+20||o[1]>V.y1-m)v.mv=[SIS[s].x,SIS[s].y];sysUi(1);snd(420,.06)}
/* la espiral, píxel a píxel. Se va pintando por franjas mientras se mira el sistema para que al alejar ya esté lista */
function galTex(n){if(!GT){const c=mk(GN,GN),x=c.getContext('2d');GT={c,x,im:x.createImageData(GN,GN),y:0}}if(GT.ok)return;const D=GT.im.data,st=(v,a,b)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
  for(const e=Math.min(GN,GT.y+n);GT.y<e;GT.y++)for(let X=0;X<GN;X++){const u=(X/GN*2-1)*1.1,w=(GT.y/GN*2-1)*1.1,r=Math.hypot(u,w),i=(GT.y*GN+X)*4;D[i+3]=255;if(r>1.09)continue;
    const n1=nb(u*8+300,w*8+300),n2=nb(u*24+90,w*24+140)*.6+nb(u*55+30,w*55+20)*.4,n3=nb(u*38+400,w*38+200),ph=Math.atan2(w,u)+(n1-.5)*.75-ARM-TWS*Math.log(Math.max(r,.03)/.1),a1=(.5+.5*Math.cos(2*ph))**3,a2=(.5+.5*Math.cos(4*ph+1.3))**4*.4,ed=1-st(r,.62,1.06),core=Math.exp(-r*r/.012)*1.25+Math.exp(-r/.15)*.72;
    let d=(.12+a1+a2)*ed*(.12+3.2*n2*n2)*Math.exp(-r*.6)*st(r,.03,.24);const du=(.5+.5*Math.cos(2*(ph+.5)))**7*st(r,.07,.2)*ed*(.35+n2),k=1-clamp(du*.95,0,.86),hi=st(n3,.56,.72)*(.25+.75*a1)*ed*st(r,.14,.26),c=st(n1,.35,.7),y=Math.exp(-r*3.2);
    D[i]=clamp((core*255+d*(105+y*150-c*35)+hi*165)*k,0,255);D[i+1]=clamp((core*212+d*(140+y*60+c*45)+hi*52)*k,0,255);D[i+2]=clamp((core*150+d*(250-y*90)+hi*120)*k,0,255)}
  if(GT.y>=GN){GT.x.putImageData(GT.im,0,0);GT.im=null;GT.ok=1}}
const galWarm=()=>galTex(20);
/* estrellas sueltas: dan nitidez al acercarse */
function galStars(){if(GP_)return GP_;let r=5150;const R=()=>(r=(r*16807)%2147483647)/2147483647,C=['rgba(188,212,255,.85)','rgba(255,255,255,.95)','rgba(255,226,176,.85)','rgba(159,234,240,.7)','rgba(255,170,205,.75)','rgba(200,215,255,.4)'],l=C.map(()=>[]);
  for(let i=0;i<3400;i++){const c=R()<.2,q=c?.16*R()**.7*1.6:.1+.92*R()**.8,a=c?R()*6.283:ARM+(i%2)*Math.PI+TWS*Math.log(q/.1)+(R()+R()+R()-1.5)*(R()<.3?2.2:.62);l[c?(R()<.5?2:1):Math.floor(R()*6)].push(Math.cos(a)*q,Math.sin(a)*q,.35+R()**5*1.5)}return GP_={C,l}}
const glow=t=>{if(GLW[t])return GLW[t];const c=mk(96,96),x=c.getContext('2d'),q=STR[t][2],g=x.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,`rgba(${q},.95)`);g.addColorStop(.18,`rgba(${q},.5)`);g.addColorStop(.5,`rgba(${q},.13)`);g.addColorStop(1,`rgba(${q},0)`);x.fillStyle=g;x.fillRect(0,0,96,96);return GLW[t]=c};
function galDraw(x,w,h,t,dt){const v=SYv;galTex(GN);if(v.mv){const k=Math.min(1,dt*5);v.cx+=(v.mv[0]-v.cx)*k;v.cy+=(v.mv[1]-v.cy)*k;if(Math.hypot(v.mv[0]-v.cx,v.mv[1]-v.cy)<.004)v.mv=null}
  gV=galView();gC=galCam();const V=gV,z=gC[2],U=V.B*z,ge=ease(v.g),PX=(a,b)=>[V.X+(a-gC[0])*U,V.Y+(b-gC[1])*U*GY],o=PX(0,0),a0=clamp(ge*1.6,0,1);
  x.fillStyle='#040d18';x.fillRect(0,0,w,h);x.globalAlpha=.30;x.drawImage(sysBg(w,h),0,0,w,h);x.globalAlpha=clamp(.88-z*.03,.4,1);x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;x.drawImage(GT.c,o[0]-U*1.1,o[1]-U*1.1*GY,U*2.2,U*2.2*GY);x.globalAlpha=1;
  const S=galStars(),k=.75*Math.min(2.1,z**.42);S.l.forEach((l,c)=>{x.fillStyle=S.C[c];for(let i=0;i<l.length;i+=3){const X=V.X+(l[i]-gC[0])*U,Y=V.Y+(l[i+1]-gC[1])*U*GY;if(X<0||Y<0||X>w||Y>h)continue;const s=l[i+2]*k;x.fillRect(X-s/2,Y-s/2,s,s)}});x.globalCompositeOperation='source-over';
  x.globalAlpha=a0;const own=ownS(),R=rngS(),me=sidOf(G.pid);
  if(R<5&&tec('sonda')){x.beginPath();for(const s of own){const p=galPos(s);x.moveTo(p[0]+R*U,p[1]);x.ellipse(p[0],p[1],R*U,R*U*GY,0,0,7)}x.fillStyle='rgba(120,230,235,.085)';x.fill()}
  const line=(A,B,c,d)=>{x.strokeStyle=c;x.setLineDash(d);x.lineWidth=1.6;x.beginPath();x.moveTo(A[0],A[1]);const mx=(A[0]+B[0])/2+(B[1]-A[1])*.14,my=(A[1]+B[1])/2-(B[0]-A[0])*.14;x.quadraticCurveTo(mx,my,B[0],B[1]);x.stroke();x.setLineDash([]);return(k)=>{const u=1-k;return[u*u*A[0]+2*u*k*mx+k*k*B[0],u*u*A[1]+2*u*k*my+k*k*B[1],Math.atan2(2*u*(my-A[1])+2*k*(B[1]-my),2*u*(mx-A[0])+2*k*(B[0]-mx))]}};
  SIS.forEach((s,i)=>{if(s.c&&s.c.k==='eco'&&gst(i)>1)line(galPos(i),galPos(SCO),'rgba(200,160,255,.55)',[2,5])});
  for(const s of own)if(s!==me){const f=line(galPos(s),galPos(me),'rgba(255,200,58,.6)',[2,6]),p=f((t*.09+s*.31)%1);el(x,'#ffe9b0',p[0],p[1],2.4)}
  for(const j of frS()){const c=JCO[+j.slice(1)],f=line(galPos(j),galPos(me),c,[2,6]),p=f(still?.5:(t*.12)%1);el(x,c,p[0],p[1],2.6)}
  sisL().forEach(i=>{const s=SIS[i],p=galPos(i);if(p[0]<-40||p[1]<-40||p[0]>w+40||p[1]>h+40)return;const g=gst(i),q=STR[s.st],m=Math.min(1.7,.72+z*.17),on=own.includes(i);
    if(i===SCO){const r=11*m+(still?0:Math.sin(t*1.3));x.strokeStyle='rgba(200,160,255,.9)';x.lineWidth=1.6;x.beginPath();x.arc(p[0],p[1],r,0,7);x.stroke()}
    else if(!g)el(x,'rgba(225,238,255,.75)',p[0],p[1],1.7*m);
    else{const r=(g>1||on?17:11)*m*(s.st==='ne'?1.5:1);x.globalCompositeOperation='lighter';x.drawImage(glow(s.st),p[0]-r,p[1]-r,r*2,r*2);x.globalCompositeOperation='source-over';if(s.st==='an'){el(x,'#ffb46a',p[0],p[1],3.8*m);el(x,'#05060d',p[0],p[1],2.5*m)}else el(x,q[1],p[0],p[1],(g>1?3.1:2.4)*m)
      if(s.st==='pu'&&!still){const a=t*2.2;x.strokeStyle='rgba(160,240,255,.7)';x.lineWidth=1.2;x.beginPath();x.moveTo(p[0]-Math.cos(a)*10*m,p[1]-Math.sin(a)*10*m);x.lineTo(p[0]+Math.cos(a)*10*m,p[1]+Math.sin(a)*10*m);x.stroke()}
      if(g>1)for(let j=0;j<s.pl.length;j++){const a=j*2.4+t*.12,c=PLN[s.pl[j]];el(x,s.pl[j]===G.pid||SY[s.pl[j]]?'#ffc83a':c.ball[3],p[0]+Math.cos(a)*(8+j*1.7)*m,p[1]+Math.sin(a)*(8+j*1.7)*m*.6,1.35*m)}}
    if(frJ(i)>=0){x.strokeStyle=JCO[+i.slice(1)];x.lineWidth=2.2;x.beginPath();x.arc(p[0],p[1],11*m,0,7);x.stroke()}
    if(on){x.strokeStyle='#7fe6df';x.lineWidth=1.8;x.beginPath();x.arc(p[0],p[1],11*m,0,7);x.stroke()}
    if(i===v.gs){x.strokeStyle='#ffc83a';x.lineWidth=2.2;x.beginPath();x.arc(p[0],p[1],15*m+(still?0:Math.sin(t*3)*1.2),0,7);x.stroke()}
    if(galPn(i)){const u=still?.5:(t*1.1)%1;x.globalAlpha=a0*(1-u);x.strokeStyle='#ffc83a';x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],(10+u*18)*m,0,7);x.stroke();x.globalAlpha=a0}});
  for(const f of GA.sh){const to=f.k==='arc'?sidOf(f.to):f.to,L=line(galPos(f.fr),galPos(to),'rgba(255,200,58,.85)',[4,5]),q=L(clamp(f.t/f.d,0,1));x.save();x.translate(q[0],q[1]);x.rotate(q[2]+1.571);const s=f.k==='arc'?.42:.95;if(!still)el(x,'rgba(255,190,80,.8)',0,12*(f.k==='arc'?1:.6),2.4,6+Math.sin(t*30));put(f.k==='arc'?'cohete':'sonda',0,f.k==='arc'?8:6,s,x);x.restore()}
  galLab(own,z,w,h,ge)}
const galPn=i=>{const c=SIS[i].c;return GA.st[i]>1&&c&&c.o&&GA.ch[i]===undefined&&(c.k!=='civ'||tec('xeno'))};
/* nombres: primero los importantes, y solo los que caben sin pisarse */
function galLab(own,z,w,h,ge){const v=SYv,l=$('sysl').children;const I_=sisL();if(l.length<I_.length)return;const bx=flLab(l[I_.length],ge),pr=I_.map((i,k)=>[i===v.gs?0:frJ(i)>=0?.5:galPn(i)?1:own.includes(i)?2:i===SCO?3:gst(i)>1?4:gst(i)?5:9,i,k]).sort((a,b)=>a[0]-b[0]);
  for(const[p,i,k]of pr){const b=l[k],q=galPos(i),W_=b._w||(b._w=b.offsetWidth||80),X=clamp(q[0]-W_/2,gV.x0+4,w-W_-4),Y0=q[1]+16*Math.min(1.35,.8+z*.14),pisa=Y=>bx.some(o=>X<o[0]+o[2]&&X+W_>o[0]&&Y<o[1]+31&&Y+31>o[1]);let Y=Y0;if(e3()&&p<3&&pisa(Y)&&!pisa(q[1]*2-Y0-33))Y=q[1]*2-Y0-33;let ok=(p<4||p<9&&z>1.6)&&!(p===1&&z<1.5);if(q[0]<gV.x0-10||q[0]>w+10||q[1]<10||q[1]>gV.y1-6)ok=false;if(ok&&pisa(Y))ok=p===0;if(ok)bx.push([X,Y,W_]);b.style.visibility=ok?'visible':'hidden';b.style.opacity=ok?clamp(ge*3-2,0,1):0;b.dataset.s='c';b.style.pointerEvents=ok?'':'none';b.style.transform=`translate(${X}px,${Y}px)`}}
const stS=i=>{if(frJ(i)>=0)return stP(frJ(i));const f=GA.sh.find(f=>(f.k==='arc'?sidOf(f.to):f.to)===i),s=SIS[i],n=[G.pid,...Object.keys(SY).map(Number)].filter(p=>sidOf(p)===i).length;return f?`${f.k==='son'?'Sonda':f.k==='min'?'Plataforma':'Nave arca'} en camino`:galPn(i)?'Hay que decidir':n?`${n} ${n>1?'colonias':'colonia'}`:GA.mi.includes(i)?'Plataforma':gst(i)>1?s.c?s.c.t.split(':')[0]:`${s.pl.length} planetas`:gst(i)?STR[s.st][0]:i===SCO?'El centro':''};
const exT=e=>Object.entries(e).map(([g,n])=>`${n} de ${g==='sab'?'saber':GD[g][0].toLowerCase()}`).join(', ').replace(/, ([^,]*)$/,' y $1');
function galHtml(i){if(frJ(i)>=0)return frHtml(frJ(i),1);const s=SIS[i],g=gst(i),c=s.c,nP=s.pl.length,pt=nP?`${nP} ${nP>1?'planetas':'planeta'}`:'Sin planetas',sh=GA.sh.find(f=>(f.k==='arc'?sidOf(f.to):f.to)===i),b=G.bs.find(b=>b.t==='cosmo'&&b.job&&(b.job.k==='son'||b.job.k==='min')&&b.job.to===i);
  let h=`<div class="hd"><h2>${g||i===SCO?s.n:'Sin cartografiar'}</h2><button class="btn alt" data-y="back">Volver</button></div>`;
  const ch=l=>`<div class="chk">${l.map(r=>`<div class="${r[1]?'y':''}"><b>${r[0]}</b></div>`).join('')}</div>`;
  const bar=b?`<div class="sec"><h3>${JOBS[b.job.k].n} en preparación</h3><div class="pb"><i style="width:${nf((b.pr||0)*100)}%"></i><span>${nf((b.pr||0)*100)} % de las piezas</span></div>${ready(b)&&b.pr>=1?`<p class="warn" style="margin-top:6px">${ready(b)}</p>`:ready(b)?'':`<p style="margin-top:6px"><b>${lisTx(b)}</b></p>`}<div class="acts"><button class="btn" data-y="launch" data-b="${b.id}" ${ready(b)?'disabled':''}>Lanzar ya</button></div></div>`:'';
  const go=sh?`<div class="sec"><h3>${stS(i)}</h3><div class="pb"><i style="width:${nf(sh.t/sh.d*100)}%"></i><span>Llega en ${Math.ceil((sh.d-sh.t)/5)*5} s</span></div></div>`:'';
  if(i===SCO&&g<2){const n=ecoN();return h+`<p>El centro de la galaxia. Las señales se pierden mucho antes de llegar. ${n<ECO?`Hace falta saber el camino, y el camino está repartido en cinco ecos: tenéis ${n}.`:'Con los cinco ecos ya conocéis el camino.'}</p>`+(go||bar||`<div class="sec">${ch([[`Aprender ${nT('sonda')}`,tec('sonda')],['Tenerlo cartografiado',g>0],[`Los cinco ecos (${n} de ${ECO})`,n>=ECO],[`Dentro del alcance de vuestras naves${GA.an?'':'. Para llegar más lejos: anillo de pliegue'}`,nearO(i)[0]<=rngS()],['Un cosmódromo libre',!!freeC()]])}${cs(needK('son'))}</div><div class="acts"><button class="btn" data-y="gjob" data-k="son" ${tec('sonda')&&freeC()&&!noGo('son',i)?'':'disabled'}>Preparar sonda</button></div>`)}
  if(!g){const n=SIS.filter((q,j)=>j&&gst(j)).length;return h+`<p>Un punto de luz sin nombre. Un radiotelescopio puede decir qué clase de estrella es y si tiene planetas.</p><div class="sec">${ch([[`Aprender ${nT('teles')}`,tec('teles')],['Un radiotelescopio en marcha',G.bs.some(b=>b.t==='radio'&&b.ef>0)],['Al alcance del radiotelescopio',nearO(i)[0]<=rngR()]])}</div><p class="note" style="margin:10px 0 0">En el mapa: ${n} de ${SCO} estrellas.</p>`}
  if(i===0){const e=galEx();return h+`<p>Vuestra estrella. Seis planetas y el lugar donde empezó todo.</p>${GA.an?'<p class="sec">El anillo de pliegue está abierto junto a ella.</p>':''}${Object.keys(e).length?`<p class="sec"><b>Cada minuto llegan:</b> ${exT(e)}.</p>`:''}<div class="acts"><button class="btn" data-y="ent">Ver sus planetas</button></div><p class="note" style="margin:10px 0 0">Estrellas en el mapa: ${SIS.filter((q,j)=>j&&gst(j)).length} de ${SCO}. Visitadas: ${SIS.filter((q,j)=>j&&gst(j)>1).length}. Ecos: ${ecoN()} de ${ECO}.</p>`}
  h+=`<p>${STR[s.st][0]}. ${pt}.</p>`;
  if(g<2){const d={mina:'Hay mucho material suelto alrededor.',suc:'Algo emite una señal que no parece natural.',civ:'Hay luces que se mueven por su cuenta.',eco:'Su ruido de fondo se parece a una nota que ya conocéis.'}[c&&c.k]||'Parece un sitio tranquilo.';
    return h+`<p>${d}</p>`+(go||bar||`<div class="sec"><h3>Para enviar una sonda</h3>${ch([[`Aprender ${nT('sonda')}`,tec('sonda')],[`Dentro del alcance de vuestras naves${GA.an?'':'. Para llegar más lejos: anillo de pliegue'}`,nearO(i)[0]<=rngS()],['Un cosmódromo libre',!!freeC()]])}${cs(needK('son'))}</div><div class="acts"><button class="btn" data-y="gjob" data-k="son" ${tec('sonda')&&freeC()&&!noGo('son',i)?'':'disabled'}>Preparar sonda</button></div><p class="note" style="margin:8px 0 0">El viaje dura unos ${Math.round(tSh(i)/10)*10} s.</p>`)}
  if(c){const o=GA.ch[i];h+=`<div class="sec"><h3>${c.t}</h3><p>${c.x}</p>`;
    if(c.k==='mina')h+=GA.mi.includes(i)?`<p class="ok">Vuestra plataforma envía cada minuto ${exT(c.ex)}.</p>`:`<p>Una plataforma enviaría cada minuto ${exT(c.ex)}.</p>${sh||b?'':`${cs(needK('min'))}<div class="acts"><button class="btn" data-y="gjob" data-k="min" ${tec('astro')&&freeC()&&!noGo('min',i)?'':'disabled'}>${!tec('astro')?(T.astro.e>G.era?`Falta la etapa ${ERA[T.astro.e].n}`:'Aprende Minería de asteroides'):!freeC()?'Sin cosmódromo libre':noGo('min',i)||'Preparar plataforma'}</button></div>`}`;
    else if(c.o)h+=c.k==='civ'&&!tec('xeno')?'<p class="warn">Os hablan, pero no hay forma de entenderlos. Hace falta aprender '+nT('xeno')+'.</p>':o!==undefined?`<p class="ok">Elegisteis: ${c.o[o][0].toLowerCase()}. ${c.o[o][1]}.</p>`:`<div class="ops">${c.o.map((q,j)=>`<button class="op" data-y="cho" data-j="${j}"><b>${q[0]}</b><span>${q[1]}</span></button>`).join('')}</div>`;
    else if(c.k==='eco')h+=`<p class="ok">Ecos encontrados: ${ecoN()} de ${ECO}.</p>`;h+='</div>'}
  return h+go+bar+(nP?`<div class="acts"><button class="btn ${c?'alt':''}" data-y="ent">Ver ${nP>1?'sus planetas':'su planeta'}</button></div>`:'')}
/* estrella grande de la vista del sistema, según su tipo */
function starBig(x,S,k,t){const q=STR[k],pu=1+(still?0:Math.sin(t*.9)*.02),z=k==='bl'||k==='pu'?.55:k==='ro'?.8:k==='az'?1.15:1,R=S[2]*pu*z,X=S[0],Y=S[1];x.globalCompositeOperation='lighter';for(const[m,a]of k==='ne'?[[6,.3],[3,.4]]:[[4.2,.20],[2.1,.34]]){const g=x.createRadialGradient(X,Y,R*.5,X,Y,R*m);g.addColorStop(0,`rgba(${q[2]},${a})`);g.addColorStop(1,`rgba(${q[2]},0)`);x.fillStyle=g;x.fillRect(X-R*m,Y-R*m,R*m*2,R*m*2)}
  if(k==='pu'){const a=still?.7:t*1.6;x.save();x.translate(X,Y);x.rotate(a);for(const s of[-1,1]){const g=x.createLinearGradient(0,0,0,s*R*9);g.addColorStop(0,'rgba(170,240,255,.55)');g.addColorStop(1,'rgba(170,240,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(-R*1.1,s*R*9);x.lineTo(R*1.1,s*R*9);x.fill()}x.restore()}x.globalCompositeOperation='source-over';
  if(k==='an'){x.save();x.translate(X,Y);x.rotate(-.25);for(const[a,w,c]of[[1.75,.34,'rgba(255,150,60,.55)'],[1.45,.22,'rgba(255,210,140,.8)']]){x.strokeStyle=c;x.lineWidth=R*w;x.beginPath();x.ellipse(0,0,R*a,R*a*.42,0,0,7);x.stroke()}el(x,'#03050b',0,0,R);x.strokeStyle='rgba(255,220,160,.9)';x.lineWidth=2;x.beginPath();x.arc(0,0,R,0,7);x.stroke();x.beginPath();x.rect(-R*3,0,R*6,R*3);x.clip();x.strokeStyle='rgba(255,190,110,.9)';x.lineWidth=R*.2;x.beginPath();x.ellipse(0,0,R*1.5,R*.6,0,0,7);x.stroke();x.restore();return}
  const g=x.createRadialGradient(X,Y,R*.1,X,Y,R);g.addColorStop(0,'#fffdf2');g.addColorStop(.65,q[1]);g.addColorStop(1,`rgb(${q[2]})`);el(x,g,X,Y,R)}
/* anillo de pliegue */
function ringF(x,X,Y,r,t){const a=x.globalAlpha;x.save();x.translate(X,Y+(still?0:Math.sin(t*.8)*2));x.rotate(.3);x.scale(1,.72);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(210,190,255,.95)');g.addColorStop(.5,'rgba(110,190,255,.6)');g.addColorStop(1,'rgba(60,90,190,.25)');el(x,g,0,0,r);for(let i=0;i<3;i++){x.strokeStyle=`rgba(255,255,255,${.5-i*.13})`;x.lineWidth=1.1;x.beginPath();x.arc(0,0,r*(.3+i*.23),t*(1.6-i*.4)+i*2,t*(1.6-i*.4)+i*2+3.6);x.stroke()}x.strokeStyle='#e9e2d2';x.lineWidth=r*.22;x.beginPath();x.arc(0,0,r*1.08,0,7);x.stroke();x.strokeStyle='#1f8f8f';x.lineWidth=r*.07;x.beginPath();x.arc(0,0,r*1.2,0,7);x.stroke();for(let i=0;i<8;i++){const q=i*.785+t*.25;el(x,i%2?'#ffc83a':'#d63a30',Math.cos(q)*r*1.08,Math.sin(q)*r*1.08,r*.1)}x.restore();x.globalAlpha=a}
/* ---------- Varios jugadores ----------
   Cada uno lleva su propia partida; por la conexión solo viajan mensajes cortos y, al visitar, una copia de la colonia.
   Quien invita hace de anfitrión y reenvía los mensajes de unos a otros.
     hi  presentación      ls  lista de jugadores     st  cómo va mi colonia (cada 2,5 s)    gx  estrellas descubiertas
     vq  déjame verla      sn  copia de la colonia    gf  recursos                           hp  refuerzos              sa  saludo
   Lo que llega de otro aparato no es de fiar: los nombres se escapan, los números se acotan y las colonias pasan por clean(). */
const NMX=3,NET={sala:null,av:'',me:'',n:'',host:0,ps:new Map(),ln:new Map(),gx:'',box:[]};
{let o=null;try{o=JSON.parse(localStorage.getItem('velhara-yo')||'null')}catch(e){}NET.me=o&&/^[a-z0-9]{8,12}$/.test(o.id)?o.id:Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>(b%36).toString(36)).join('');NET.n=nomJ(o&&o.n)}
function nomJ(s){return String(s??'').replace(/[^\p{L}\p{N} .'’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),yoSave=()=>{try{localStorage.setItem('velhara-yo',JSON.stringify({id:NET.me,n:NET.n}))}catch(e){}};
const netOn=()=>[...NET.ln.values()].some(l=>l.abierto),frPs=()=>[...NET.ps.values()].filter(p=>p.st).map(p=>900+p.k),frOf=p=>[...NET.ps.values()].find(q=>900+q.k===p),plOf=s=>SIS[s]?SIS[s].pl:[];
/* cada jugador tiene su propia estrella, cerca de la vuestra: SIS.j0, SIS.j1 y SIS.j2. No cuentan al recorrer SIS, que solo tiene las del mapa */
const frS=()=>[...NET.ps.values()].filter(p=>p.st).map(p=>'j'+p.k),sisL=()=>[...SIS.keys(),...frS()],frJ=i=>typeof i==='string'?900+ +i.slice(1):-1;
const JST=['ro','az','na'],JCO=['#ff9ab0','#8fc6ff','#ffc27a'],JPO=(()=>{const h=SIS[0],l=[];for(let k=0;k<3;k++){let b=null,bd=-1;for(let r=.09;r<.25;r+=.01)for(let a=0;a<6.28;a+=.12){const x=h.x+Math.cos(a)*r,y=h.y+Math.sin(a)*r;let d=9;for(const o of[...SIS,...l])d=Math.min(d,Math.hypot(o.x-x,o.y-y));d-=r*.18;if(d>bd){bd=d;b={x,y}}}l.push(b)}return l})();
/* ---------- El espacio en tres dimensiones ----------
   js/espacio.js pinta la escena; aquí se mueve la cámara y se decide dónde va cada cosa. Es la misma cámara del planeta a la galaxia:
     planeta   justo encima de la colonia, con la esfera del mismo tamaño que en el mapa
     sistema   v.az, v.el (giro e inclinación) y v.zs (aumento; al acercarse, la cámara se va hacia el planeta elegido)
     galaxia   v.gaz, v.gel, y v.cx, v.cy, v.z como en la vista plana
   La distancia cambia en proporción, no en pasos iguales: hay casi cuatro mil veces entre un extremo y otro.
   Sin WebGL 2 nada de esto se usa y queda la vista plana. */
const E3=window.VelharaEspacio?VelharaEspacio($('sy3')):null,e3=()=>!!(E3&&E3.ok),SU3=E3?E3.SU:1,mez=(a,b,k)=>a+(b-a)*k,gir=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k,sua=(v,a,b)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
/* cada estrella está algo por encima o por debajo del plano */
const hS=i=>i===SCO?0:Math.sin((typeof i==='string'?40+ +i.slice(1):i+1)*12.9898)*.024,pS=i=>[SIS[i].x,hS(i),SIS[i].y];
const oR3=(k,m)=>m<2?.76:m===2?.6+k*.4:.46+.54*k/(m-1),rP3=p=>(.058+Math.min(PLN[p].r,30)*.0031)*SU3,STK={pu:1,ne:2,an:3},RS3={bl:.6,pu:.5,ro:.8,az:1.2};
const col3=s=>STR[s][2].split(',').map(z=>z/255);
let S3=null;/* medidas de la cámara de cada fotograma */
const aP3=(v,k,t)=>v.th+k*2.4+(still?0:t*.011);
function pP3(v,p,t){const O=plOf(v.sy),k=O.indexOf(p),S=pS(v.sy);if(k<0)return S;const a=oR3(k,O.length)*SU3,q=aP3(v,k,t);return[S[0]+Math.cos(q)*a,S[1],S[2]+Math.sin(q)*a]}
/* el planeta que interesa empieza delante y a la izquierda */
function gira3(v){const O=plOf(v.sy),k=Math.max(0,O.indexOf(v.f>=0?v.f:v.sel)),V=galView();v.th=(V.port?2.25:2.5)-v.az-k*2.4-(still?0:(last/1000)*.011);v.el=V.port?.80:.50}
function abre3(v){Object.assign(v,{az:.3,el:.8,gaz:0,gel:galView().port?.98:.82,zs:1,va:0,ka:0,ap:{},th:0});gira3(v);if(v.f>=0)E3.hornea(v.f,PLN[v.f],bOf(v.f));if(v.cap){E3.foto(v.cap);v.ka=1;v.cap=null}else if(round_()&&v.f>=0&&cam.z>zm()*1.06){v.pre=1;zt=0}
  try{if(!localStorage.getItem('velhara-3d')){localStorage.setItem('velhara-3d','1');setTimeout(()=>{if(SYv===v)toast('Arrastra para girar la vista. Pellizca para acercarte a un planeta o alejarte a la galaxia')},2300)}}catch(e){}}
function elige3(p){const v=SYv;if(e3()&&p!==v.sel){v.sa=[v.sel,0]}v.sel=p}
/* coloca la cámara según el momento del viaje. Devuelve lo que hace falta para pintar */
function cam3(v,t){const w=innerWidth,h=innerHeight,V=gV=galView(),fo=1.05*Math.max(w,h),e=ease(v.t),g=ease(v.g),S=pS(v.sy),Bw=(w-V.x0)/2,Bh=V.y1/2,el0=V.port?.80:.50,nO=plOf(v.sy).length,oM=Math.max(.72,oR3(nO-1,nO)),Ds0=SU3*fo*Math.max((oM+.22)/Bw,(Math.sin(el0)*1.08*oM+.34)/Bh),Ds=Ds0/v.zs;
  let T=S;const kz=sua(v.zs,1,2.7);if(kz>0&&plOf(v.sy).includes(v.sel)){let P=pP3(v,v.sel,t);if(v.sa&&v.sa[1]<1){const A=pP3(v,v.sa[0],t),k=ease(v.sa[1]);P=P.map((z,i)=>mez(A[i],z,k))}T=S.map((z,i)=>mez(z,P[i],kz))}
  let D=Ds,az=v.az,el=v.el,x=V.X,y=V.Y,K=null;
  if(e<1){const f=v.f>=0&&plOf(v.sy).includes(v.f)?v.f:-1,gR=round_()?globe.R:Math.max(W,Hh)*.6,gx=W/2+LX,gy=Hh/2,r=f>=0?rP3(f):0,Dp=f>=0?r*Math.sqrt(1+(fo/gR)**2):Ds0*.5,P=f>=0?pP3(v,f,t):S,ap=v.az-.55,ep=Math.min(1.4,v.el+.42);
    E3.cam(P,Dp,ap,ep,gx,gy,fo);K={f:fo/gR,d:Dp/r,b:[E3.F.map(z=>-z),E3.R,E3.V]};D=Dp*(Ds/Dp)**e;const k=(D-Dp)/(Ds-Dp);T=P.map((z,i)=>mez(z,T[i],k));az=gir(ap,v.az,e);el=mez(ep,v.el,e);x=mez(gx,V.X,e);y=mez(gy,V.Y,e)}
  if(g>0){const Dg=fo/(V.B*v.z);D=Ds*(Dg/Ds)**g;const k=(D-Ds)/(Dg-Ds),G_=[v.cx,0,v.cy];T=T.map((z,i)=>mez(z,G_[i],k));az=gir(az,v.gaz,g);el=mez(el,v.gel,g)}
  E3.cam(T,D,az,el,x,y,fo);return S3={e,g,S,K,w,h,V,sel:Math.sin(el)}}
/* arco entre dos puntos de la escena, algo levantado. Devuelve sus puntos en pantalla */
function arc3(A,B,al,n=30){const d=Math.hypot(A[0]-B[0],A[2]-B[2])*al,l=[];for(let i=0;i<=n;i++){const k=i/n;l.push(E3.pr([mez(A[0],B[0],k),mez(A[1],B[1],k)+Math.sin(k*Math.PI)*d,mez(A[2],B[2],k)]))}return l}
const tira=(x,l)=>{x.beginPath();let b=0;for(const p of l)if(p[2]>0){b?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);b=1}else b=0;x.stroke()},enA=(l,k)=>{const u=clamp(k,0,1)*(l.length-1),i=Math.min(l.length-2,u|0),f=u-i,a=l[i],b=l[i+1];return[mez(a[0],b[0],f),mez(a[1],b[1],f),Math.atan2(b[1]-a[1],b[0]-a[0])]};
let q3=0,m3n=0,m3t=0;/* en aparatos lentos se pinta con menos puntos */
function sys3(v,x,w,h,q,t,dt){
  if(dt<.09&&v.t>=1){m3t+=dt;if(++m3n>=50){const m=m3t/m3n;m3n=m3t=0;if(m>.031&&q3>1&&!E3.fijo)q3=Math.max(1,q3*.78)}}if(!q3)q3=Math.min(2,devicePixelRatio||1);
  E3.mide(w,h,Math.min(q3,q));if(v.va&&!v.gd){v.az+=v.va*dt;v.va*=Math.exp(-dt*3.4);if(Math.abs(v.va)<.01)v.va=0}if(v.sa){v.sa[1]+=dt/.7;if(v.sa[1]>=1)v.sa=null}
  if(v.g>=1&&v.zs!==1&&!v.gd)v.zs=1;if(v.mv){const k=Math.min(1,dt*(v.fz?3.4:5));v.cx+=(v.mv[0]-v.cx)*k;v.cy+=(v.mv[1]-v.cy)*k;if(!v.fz&&Math.hypot(v.mv[0]-v.cx,v.mv[1]-v.cy)<.004)v.mv=null}
  if(v.mz){v.z*=(v.mz/v.z)**Math.min(1,dt*3.2);if(!v.fz&&Math.abs(v.mz/v.z-1)<.01)v.mz=0}
  const foto=()=>{const r=globe.R*dpr,n=Math.ceil(r*2),c=mk(n,n);c.getContext('2d').drawImage(globe.c,W/2*dpr-r,Hh/2*dpr-r,n,n,0,0,n,n);E3.foto(c)};
  /* si el mapa estaba cerca, primero se aleja hasta que se ve el planeta entero */
  if(v.pre){v.t=0;E3.c.style.opacity=0;$('sysl').style.opacity=0;cam.z*=(zm()*.98/cam.z)**Math.min(1,dt*4.6);if(v.dir<0||cam.z<=zm()*1.012||still){v.pre=0;cam.z=zm();lim();draw(last,0);foto();v.ka=1}else return}
  /* al volver, foto nueva del mapa para pegarla en la esfera */
  if(v.dir<0&&v.go===undefined&&v.f>=0&&round_()&&(v.t<.29&&!v.foto||v.t<.17)){if(v.zf&&!v.foto)draw(last,0);foto();if(!v.foto)v.ka=0;v.foto=v.kb=1}
  if(v.kb)v.ka=Math.min(1,v.ka+dt*4);
  const C=cam3(v,t),{e,g,S}=C,O=plOf(v.sy),al=v.dir>0?clamp(v.t*14,0,1):clamp(v.t/(round_()?.07:.3),0,1),out=sua(v.t,.45,.9),port=C.V.port,ds=sua(g,.35,.85),sis=1-sua(g,.05,.4),me=sidOf(G.pid),own=ownS();E3.c.style.opacity=al;{const b=$('sysl').firstChild,G_=!!b&&b.dataset.si!==undefined,m=v.g>.5||v.gd>0;if(v.gm!==m){v.gm=m;sysUi(1)}$('sysl').style.opacity=G_?ds:v.g<.5?1:0}
  {const n=1-sua(g,.55,1),z=1/(1+.24*Math.max(0,v.z-1));E3.fondo(n,{ex:mez(1.15*z*clamp(C.sel/.8,.42,1.1),.13,n),pu:mez(clamp(.26+.13*v.z,.36,.62),.75,n)})}
  /* las demás estrellas, siempre en su sitio */
  const mg=Math.min(1.7,.72+v.z*.17);for(const i of sisL()){if(i===v.sy&&g<.999)continue;const p=E3.pr(pS(i));if(!p[2])continue;const k=gst(i),s=SIS[i],r=mez(1.1,(i===SCO?4.4:k>1||own.includes(i)?3.5:k?2.5:1.25)*mg,ds)*(s.st==='ne'&&k?1.25:1);E3.estrella(p[0],p[1],r,k||i===SCO?col3(s.st):[.82,.90,1],k||i===SCO?STK[s.st]||0:0,t,1,k?.9:.35)}
  const Sp=E3.pr(S),st=SIS[v.sy].st,Rs=(RS3[st]||1)*.150*SU3,sR=Math.max(Rs*Sp[2],3.5*mg*sua(g,.2,.9),.8),lu=C.e<1?C.e:1;
  /* de una en una se hornean los planetas que falten */
  if(v.t>.12||v.dir<0){const f=O.find(p=>!E3.hay(p,PLN[p]));if(f!==undefined)E3.hornea(f,PLN[f],bOf(f))}
  E3.orbitas(S,O.map((p,k)=>[oR3(k,O.length),aP3(v,k,t),p===v.sel?1:0]),col3(st),mez(.5,1,out)*sis);
  const L=[],cu=[{d:Sp[3],s:1}];O.forEach(p=>{const P=pP3(v,p,t),X=E3.pr(P);L[p]=[X[0],X[1],rP3(p)*X[2],0];cu.push({d:X[3],p,P,X})});cu.sort((a,b)=>b.d-a.d);
  for(const c of cu){if(c.s){if(Sp[2])E3.estrella(Sp[0],Sp[1],sR,col3(st),STK[st]||0,t,1);continue}const p=c.p;if(!E3.hay(p,PLN[p]))continue;const a=v.ap[p]=Math.min(1,(v.ap[p]??(p===v.f?1:0))+dt*3),r=L[p][2],D=c.P.map((z,i)=>S[i]-z),n=Math.hypot(...D)||1,m=c.P.map((z,i)=>E3.C[i]-z),q_=Math.hypot(...m)||1,sl=D.map((z,i)=>z/n+m[i]/q_*.85),c0=C.K&&p===v.f?C.K:null,lz=c0?sl.map((z,i)=>mez(m[i]/q_*1.1-E3.R[i]*.55+E3.V[i]*.35,z,lu)):sl,town=p===G.pid?popN():SY[p]&&SY[p].s?SY[p].pop||20:p>=900&&frOf(p)?frOf(p).st.pop:0;
    E3.planeta(p,PLN[p],c.P,rP3(p),lz,{gi:-(still?0:t*(.0050+p%7*.0006))+p*.37,nu:still?0:t*.0013,ci:town?Math.min(1.1,.5+town/160):0,a:a*sua(r,.5,2),in:.28+(p*7%5)*.07,ya:p*1.9,k:c0?{...c0,a:v.ka*(1-sua(e,v.dir>0?.05:.02,v.dir>0?.55:.4)),l:1-lu}:null})}
  v.L={l:L,s:[Sp[0],Sp[1],sR],port};
  /* encima, lo que se dibuja con líneas: rutas, naves, marcas y nombres */
  x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);const a1=al*out*sis;
  if(a1>.01){x.globalAlpha=a1;x.lineCap='round';if(v.sy===0&&GA.an){const p=E3.pr([S[0]+.27*SU3*Math.cos(v.th+1.1),S[1]+.10*SU3,S[2]+.27*SU3*Math.sin(v.th+1.1)]);const r=p[2]*.062*SU3;ringF(x,p[0],p[1],r,t);v.rF=[p[0]-r,p[1]-r,r*2,r*2]}
    const ow=[G.pid,...Object.keys(SY).filter(k=>SY[k].s).map(Number)].filter(p=>L[p]);for(let a=1;a<ow.length;a++){const B_=ow[a],l=arc3(pP3(v,ow[0],t),pP3(v,B_,t),.24).filter(p=>Math.hypot(p[0]-L[ow[0]][0],p[1]-L[ow[0]][1])>L[ow[0]][2]+4&&Math.hypot(p[0]-L[B_][0],p[1]-L[B_][1])>L[B_][2]+4);if(l.length<3)continue;const c=tec('comer')&&SY[B_]&&SY[B_].au;x.strokeStyle=c?'rgba(255,200,58,.8)':'rgba(255,255,255,.36)';x.lineWidth=1.6;x.setLineDash([2,6]);tira(x,l);x.setLineDash([]);if(c){const k=enA(l,1-(t*.11+a*.37)%1);el(x,'#ffe9b0',k[0],k[1],2.6)}}
    O.forEach(p=>{const[X,Y,r]=L[p];if(p===G.pid&&G.sat)for(let i=0;i<G.sat;i++){const z=t*.7+i*6.283/G.sat,zx=Math.cos(z)*r*1.5,zy=Math.sin(z)*r*1.5*C.sel;if(Math.sin(z)<0&&Math.hypot(zx,zy)<r)continue;x.globalAlpha=a1;el(x,'#fff',X+zx,Y+zy,Math.max(1.2,r*.055))}
      if(p===v.sel){const R=r*(PLN[p].rg?1.32:1.16)+6+(still?0:Math.sin(t*3)*1.2);x.globalAlpha=a1;x.strokeStyle='#ffc83a';x.lineWidth=2.2;for(let i=0;i<4;i++){x.beginPath();x.arc(X,Y,R,i*1.571+.785-.34,i*1.571+.785+.34);x.stroke()}}
      if(SY[p]&&(SY[p].al||SY[p].nw)){const u=still?.5:(t*1.1)%1;x.globalAlpha=a1*(1-u);x.strokeStyle=SY[p].nw?'#ffc83a':'#ff6a55';x.lineWidth=3;x.beginPath();x.arc(X,Y,r+6+u*18,0,7);x.stroke()}});
    x.globalAlpha=a1;if(v.fl&&v.t>=1&&L[v.fl.from]&&L[v.fl.to]){const f=v.fl;f.t+=dt/(still?.2:5.5);const k=ease(Math.min(1,f.t)),l=arc3(pP3(v,f.from,t),pP3(v,f.to,t),.34,44),p=enA(l,k);x.strokeStyle='rgba(255,200,58,.8)';x.lineWidth=2;x.setLineDash([3,6]);tira(x,[[p[0],p[1],1],...l.slice(Math.ceil(k*44))]);x.setLineDash([]);
      x.save();x.translate(p[0],p[1]);x.rotate(p[2]+Math.PI/2);const s=Math.max(.34,Math.sin(Math.min(1,f.t)*3.14)*.62);if(!still)for(let i=0;i<3;i++)el(x,['rgba(255,120,40,.5)','rgba(255,190,80,.8)','#fff8e0'][i],0,(16-i*4)*s,(6-i*1.7)*s,(18-i*5)*s*(1+Math.sin(t*38+i)*.12));put('cohete',0,8*s,s,x);x.restore();
      if(f.t>=1){v.fl=null;elige3(f.to);sysUi(1);snd(620,.5);if(f.k==='sup')toast(`Suministros entregados en ${PLN[f.to].n}`)}}}
  if(v.g<.5)lab3(v,L,O,a1,w);if(ds>0)gal3(v,x,w,h,t,g,ds,own,me);x.globalAlpha=1}
/* nombres de los planetas: debajo si caben; si no, encima o a un lado */
function lab3(v,L,O,a,w){const l=$('sysl').children;if(l.length!==O.length)return;const S=v.L.s,bx=O.map(p=>[L[p][0]-L[p][2]*.8,L[p][1]-L[p][2]*.8,L[p][2]*1.6,L[p][2]*1.6]);bx.push([S[0]-S[2]*1.05,S[1]-S[2]*1.05,S[2]*2.1,S[2]*2.1]);if(v.rF)bx.push(v.rF);
  O.map((p,k)=>[p===v.sel?0:SY[p]||p===G.pid?1:2,-L[p][1],p,k]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).forEach(([pr,,p,k])=>{const b=l[k],[X,Y,r]=L[p],W_=b._w||(b._w=b.offsetWidth||80),H_=40,R=r*(PLN[p].rg?1.25:1),o=[[X-W_/2,Y+R+7,'c'],[X-W_/2,Y-R-H_-6,'c'],[X+R*1.2+9,Y-H_/2,'l'],[X-R*1.2-9-W_,Y-H_/2,'r']];v.lo=v.lo||{};
    const ok=q=>{const x=clamp(q[0],gV.x0+5,Math.max(gV.x0+5,w-W_-5));if(Math.abs(x-q[0])>(q[2]==='c'?W_*.42:2)||q[1]<8||q[1]+H_>gV.y1-2)return null;return bx.some((c,i)=>i!==k&&x<c[0]+c[2]&&x+W_>c[0]&&q[1]<c[1]+c[3]&&q[1]+H_-4>c[1])?null:[x,q[1],W_,H_]};
    let n=v.lo[p]||0,z=ok(o[n]);for(let i=0;!z&&i<4;i++){z=ok(o[i]);if(z)n=i}const vis=!!z||pr===0;if(!z)z=[clamp(o[0][0],gV.x0+5,w-W_-5),clamp(o[0][1],8,gV.y1-H_),W_,H_];v.lo[p]=n;if(vis)bx.push(z);b._a=mez(b._a??0,vis?1:0,.16);if(vis&&b._a<.02)b._a=.02;v.lx=v.lx||{};const u=v.lx[p],f=u&&v.g===0&&v.t>=1&&Math.hypot(u[0]-z[0],u[1]-z[1])<150?.2:1,X_=u?mez(u[0],z[0],f):z[0],Y_=u?mez(u[1],z[1],f):z[1];v.lx[p]=[X_,Y_];b.style.opacity=a*b._a;b.style.pointerEvents=vis?'':'none';b.style.transform=`translate(${X_.toFixed(1)}px,${Y_.toFixed(1)}px)`;b.dataset.s=o[n][2]})}
/* marcas de la galaxia: alcance, rutas, sondas y qué estrella es cuál */
function gal3(v,x,w,h,t,g,a0,own,me){const R=rngS(),se=S3.sel,m=Math.min(1.7,.72+v.z*.17);x.globalAlpha=a0;x.lineCap='round';
  if(R<5&&tec('sonda')){x.beginPath();for(const s of own){let b=0;for(let i=0;i<=60;i++){const q=i*.10472,p=E3.pr([SIS[s].x+Math.cos(q)*R,0,SIS[s].y+Math.sin(q)*R]);if(p[2]){b?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);b=1}}x.closePath()}x.fillStyle='rgba(120,230,235,.085)';x.fill('nonzero')}
  const line=(A,B,c,d,al=.16)=>{const l=arc3(A,B,al);x.strokeStyle=c;x.setLineDash(d);x.lineWidth=1.6;tira(x,l);x.setLineDash([]);return k=>enA(l,k)};
  /* el pie de cada estrella en el plano da la profundidad */
  x.lineWidth=1;for(const i of sisL()){if(!gst(i)&&i!==v.gs)continue;const p=E3.pr(pS(i)),b=E3.pr([SIS[i].x,0,SIS[i].y]);if(!p[2]||!b[2]||Math.abs(p[1]-b[1])<9||p[0]<-40||p[0]>w+40)continue;x.strokeStyle='rgba(170,225,235,.38)';x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(b[0],b[1]);x.stroke();x.beginPath();x.ellipse(b[0],b[1],4*m,4*m*se,0,0,7);x.stroke()}
  SIS.forEach((s,i)=>{if(s.c&&s.c.k==='eco'&&gst(i)>1)line(pS(i),pS(SCO),'rgba(200,160,255,.55)',[2,5])});
  for(const s of own)if(s!==me){const p=line(pS(s),pS(me),'rgba(255,200,58,.6)',[2,6])((t*.09+(+s||0)*.31)%1);el(x,'#ffe9b0',p[0],p[1],2.4)}
  for(const j of frS()){const c=JCO[+j.slice(1)],p=line(pS(j),pS(me),c,[2,6])(still?.5:(t*.12)%1);el(x,c,p[0],p[1],2.6)}
  const aro=(p,r,c,l)=>{x.strokeStyle=c;x.lineWidth=l;x.beginPath();x.ellipse(p[0],p[1],r,r*se,0,0,7);x.stroke()};
  sisL().forEach(i=>{const s=SIS[i],p=E3.pr(pS(i));if(!p[2]||p[0]<-40||p[1]<-40||p[0]>w+40||p[1]>h+40)return;const k=gst(i);if(k>1)for(let j=0;j<s.pl.length;j++){const a=j*2.4+t*.12,c=PLN[s.pl[j]],r=(8.5+j*1.8)*m;el(x,s.pl[j]===G.pid||SY[s.pl[j]]?'#ffc83a':c.ball[3],p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r*se,1.35*m)}
    if(i===SCO&&!k)aro(p,14*m,'rgba(200,160,255,.75)',1.6);if(frJ(i)>=0)aro(p,13*m,JCO[+i.slice(1)],2.2);if(own.includes(i))aro(p,13*m,'#7fe6df',1.8);if(i===v.gs)aro(p,18*m+(still?0:Math.sin(t*3)*1.4),'#ffc83a',2.2);
    if(galPn(i)){const u=still?.5:(t*1.1)%1;x.globalAlpha=a0*(1-u);aro(p,(12+u*20)*m,'#ffc83a',3);x.globalAlpha=a0}});
  for(const f of GA.sh){const to=f.k==='arc'?sidOf(f.to):f.to,q=line(pS(f.fr),pS(to),'rgba(255,200,58,.85)',[4,5],.22)(clamp(f.t/f.d,0,1));x.save();x.translate(q[0],q[1]);x.rotate(q[2]+1.571);const s=f.k==='arc'?.42:.95;if(!still)el(x,'rgba(255,190,80,.8)',0,12*(f.k==='arc'?1:.6),2.4,6+Math.sin(t*30));put(f.k==='arc'?'cohete':'sonda',0,f.k==='arc'?8:6,s,x);x.restore()}
  if(GA.tr)flo3(x,t,m,se);galLab(own,v.z,w,h,sua(g,.3,1))}
/* la travesía de la flota: de vuestra estrella a la guarida de la Cosechadora, con una parada por mapa */
const FL3=(()=>{const h=SIS[0];let b=null,m=-1;for(let a=0;a<6.28;a+=.05){let d=9;for(let k=.35;k<=1.01;k+=.13)for(const s of[...SIS.slice(1),...JPO])d=Math.min(d,Math.hypot(h.x+Math.cos(a)*.42*k-s.x,h.y+Math.sin(a)*.42*k-s.y));const e=Math.hypot(h.x+Math.cos(a)*.42,h.y+Math.sin(a)*.42);if(e<.86&&d>m){m=d;b=a}}return[Math.cos(b)*.42,Math.sin(b)*.42]})();
const pF3=k=>[SIS[0].x+FL3[0]*k,hS(0)*(1-k)+.05*Math.sin(k*3.14),SIS[0].y+FL3[1]*k],kF3=()=>GA.tr?(clamp(GA.tr.se||0,0,GA.tr.len-1)+.62)/GA.tr.len:0;
function flo3(x,t,m,se){const l=[],n=GA.tr.len,k0=kF3();for(let i=0;i<=40;i++)l.push(E3.pr(pF3(i/40)));x.lineWidth=2;x.strokeStyle='rgba(255,115,82,.34)';x.setLineDash([2,6]);tira(x,l.slice(Math.floor(k0*40)));x.setLineDash([]);x.strokeStyle='rgba(143,216,255,.85)';tira(x,l.slice(0,Math.ceil(k0*40)+1));
  for(let i=1;i<n;i++){const p=E3.pr(pF3(i/n));x.strokeStyle=i/n<k0?'#8fd8ff':'rgba(255,170,140,.8)';x.fillStyle='#0b2026';x.lineWidth=1.6;x.beginPath();x.ellipse(p[0],p[1],3.4*m,3.4*m*Math.max(.5,se),0,0,7);x.fill();x.stroke()}
  const f=E3.pr(pF3(1)),u=still?.5:t*1.5%1;x.strokeStyle='#ff5a3c';x.lineWidth=2;x.beginPath();x.arc(f[0],f[1],4.5*m,0,7);x.stroke();const a=x.globalAlpha;x.globalAlpha=a*(1-u);x.beginPath();x.arc(f[0],f[1],(4.5+u*9)*m,0,7);x.stroke();x.globalAlpha=a;
  const p=E3.pr(pF3(k0)),q=E3.pr(pF3(Math.min(1,k0+.03))),d=Math.atan2(q[1]-p[1],q[0]-p[0]);for(const[i,j,s]of[[0,0,1.25],[-7,-5.5,.85],[-7,5.5,.85]]){const s_=s*m,X=p[0]+(Math.cos(d)*i-Math.sin(d)*j)*m,Y=p[1]+(Math.sin(d)*i+Math.cos(d)*j)*m;x.save();x.translate(X,Y);x.rotate(d);x.fillStyle='#ffc83a';x.strokeStyle='#0b2026';x.lineWidth=1;x.beginPath();x.moveTo(6*s_,0);x.lineTo(-4*s_,3.6*s_);x.lineTo(-2.4*s_,0);x.lineTo(-4*s_,-3.6*s_);x.closePath();x.stroke();x.fill();x.restore()}}
/* rótulo de la flota: va el primero y los demás se apartan */
function flLab(b,g){if(!b||!GA.tr||!e3())return[];const p=E3.pr(pF3(kF3())),W_=b._w||(b._w=b.offsetWidth||100),X=clamp(p[0]+13,gV.x0+4,innerWidth-W_-4),Y=p[1]-15,ok=p[0]>gV.x0&&p[0]<innerWidth&&p[1]>10&&p[1]<gV.y1-10;b.style.visibility=ok?'visible':'hidden';b.style.opacity=ok?clamp(g*3-2,0,1):0;b.dataset.s='l';b.style.transform=`translate(${X}px,${Y}px)`;return ok?[[X,Y,W_]]:[]}
/* tocar la flota: la cámara va hasta ella y se abre su mapa */
function aFlota(){const v=SYv;if(!GA.tr||VI||!v||v.fz||v.gd)return;const p=pF3(kF3());v.fz=1;v.mv=[p[0],p[2]];v.mz=15;snd(150,.8);setTimeout(()=>{if(SYv===v&&v.fz)flAbre()},still?0:1050)}
/* dedos y ratón */
function gesto3(v,dx,dy,X,Y,gi){if(v.fz)return;v.mz=0;if(v.g>=1&&!gi){cam3(v,last/1000);const a=E3.suelo(X-dx,Y-dy),b=E3.suelo(X,Y);v.mv=null;v.cx+=a[0]-b[0];v.cy+=a[1]-b[1];galLim();return}
  if(v.g>=1){v.gaz-=dx*.0062;v.gel=clamp(v.gel+dy*.0048,.32,1.5)}else{v.az-=dx*.0062;v.el=clamp(v.el+dy*.0048,.10,1.5);{const n=performance.now(),d=clamp(n-(v.tg||0),8,60);v.tg=n;v.va=clamp(mez(v.va||0,-dx*6.2/d,.35),-1.5,1.5)}}}
function dos3(v,k,da,dy,dx,X,Y,entra,suelta){if(v.fz)return;if(v.g>=1){v.gaz+=da;v.gel=clamp(v.gel+dy*.0042,.32,1.5);galZoom(k,X,Y);return}
  v.az+=da;v.el=clamp(v.el+dy*.0042,.10,1.5);v.zs=clamp(v.zs*k,.45,6.5);if(k<1&&v.zs<.56){suelta();toGal(v.sy)}else if(k>1&&v.zs>3.6){const p=v.sel;if(p===G.pid||SY[p]&&!SY[p].al||p>=900&&frOf(p)){suelta();entra()}}}
function zoom3(k,X,Y){const v=SYv,t=last/1000,z=clamp(v.z*k,.8,14);v.mz=0;if(k>1&&v.z*k>14){let n=-1,m=230;sisL().forEach(i=>{const o=galPos(i),d=Math.hypot(o[0]-X,o[1]-Y);if(d<m&&gst(i)>1&&SIS[i].pl.length){m=d;n=i}});if(n!==-1){v.gs=n;toSis(n);return}}
  cam3(v,t);const a=E3.suelo(X,Y);v.mv=null;v.z=z;cam3(v,t);const b=E3.suelo(X,Y);v.cx+=a[0]-b[0];v.cy+=a[1]-b[1];galLim()}
/* mismo tipo de mundo con otros colores, para no confundirlo con el vuestro */
const gira=(c,a)=>{const[r,g,b]=c,Y=.299*r+.587*g+.114*b,I=.596*r-.274*g-.322*b,Q=.211*r-.523*g+.312*b,s=Math.sin(a),k=Math.cos(a),i=I*k-Q*s,q=I*s+Q*k;return[Y+.956*i+.621*q,Y-.272*i-.647*q,Y-1.106*i+1.703*q].map(z=>Math.round(clamp(z,0,255)))},JGI=[2.1,-1.7,3.6];
/* su planeta se dibuja como el mundo en el que está, con otro mapa */
function slotP(p){const b=p.st&&okP(p.st.pid)?p.st.pid:0;if(p.b===b)return;p.b=b;const k=900+p.k;const P=PLN[b],a=JGI[p.k];PLN[k]={...P,b:bOf(b),n:'Planeta de '+p.n,r:44,rg:p.k===1?1:0,ball:P.ball.map(c=>'#'+gira([1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),a).map(z=>z.toString(16).padStart(2,'0')).join('')),at:gira(P.at.map(z=>z*255),a).map(z=>Math.max(.3,z/255))};SIS['j'+p.k]={n:'Estrella de '+p.n,st:JST[p.k],c:null,...JPO[p.k],get pl(){return p.st?[k]:[]}};delete TX[k];delete BL[k]}
function addP(id,n){let p=NET.ps.get(id);if(!p){const u=new Set([...NET.ps.values()].map(q=>q.k));let k=0;while(u.has(k))k++;if(k>=NMX)return null;p={id,k,st:null};NET.ps.set(id,p)}if(p.n!==n)p.b=undefined;p.n=n;p.on=1;p.t=Date.now();slotP(p);return p}
function dropP(id){const p=NET.ps.get(id);if(!p)return;NET.ps.delete(id);delete PLN[900+p.k];delete TX[900+p.k];delete BL[900+p.k];const j='j'+p.k;if(SYv){if(SYv.sel===900+p.k)SYv.sel=G.pid;if(SYv.gs===j)SYv.gs=sidOf(G.pid);if(SYv.sy===j){SYv.sy=sidOf(G.pid);SYv.f=G.pid}}delete SIS[j];sysUi(1)}
const myS=()=>VI?{...VI.st,sp:0}:{pid:G.pid,rz:G.rz,pop:popN(),all:allN(),mood:Math.round(G.mood),sal:Math.round(G.sal),at:G.en.length,era:G.era,cs:Object.keys(SY).filter(k=>SY[k].s).length+1,y:Math.floor(G.t/SL/4)+1,sp:cur?0:spd};
const cst=s=>{const n=(v,a,b)=>Number.isFinite(v)?Math.round(clamp(v,a,b)):a;s=s&&typeof s==='object'?s:{};return{pid:okP(s.pid)?s.pid:0,rz:PU[s.rz]?s.rz:'',pop:n(s.pop,0,9999),all:n(s.all,0,99999),mood:n(s.mood,0,100),sal:n(s.sal,0,100),at:n(s.at,0,200),era:n(s.era,1,ERA.length-1),cs:n(s.cs,1,12),y:n(s.y,1,1e5),sp:[0,1,2,4].includes(s.sp)?s.sp:1}};
/* envío: el anfitrión habla con cada uno; los demás, a través de él */
function tx(o,to){if(to)o.to=to;if(NET.host){if(to){const l=NET.ln.get(to);if(l)l.envia(o)}else for(const l of NET.ln.values())l.envia(o)}else for(const l of NET.ln.values())l.envia(o)}
const lista=()=>{if(NET.host)tx({k:'ls',ps:[{id:NET.me,n:NET.n,on:1},...[...NET.ps.values()].map(p=>({id:p.id,n:p.n,on:p.on}))]})};
function enlaza(l){l.mensaje=m=>{try{recibe(l,m)}catch(e){}};l.estado=s=>{if(s==='abierto'){l.envia({k:'hi',v:2,id:NET.me,n:NET.n});despierta()}else if(s==='cerrado'&&l.id&&NET.ln.get(l.id)===l){NET.ln.delete(l.id);const p=NET.ps.get(l.id);if(p)seFue(p);if(!NET.host)for(const q of NET.ps.values())q.on=0;lista();netUi()}}}
function seFue(p){if(!p.on)return;p.on=0;toast(`Se ha cortado la conexión con ${p.n}`,1);if(VI&&VI.id===p.id)exitVisit(`${p.n} se ha desconectado: volvéis a casa`);sysUi(1)}
function recibe(l,m){
  if(m.k==='hi'){const id=m.id,n=nomJ(m.n)||'Alguien';if(!/^[a-z0-9]{8,12}$/.test(id))return;if(id===NET.me){l.envia({k:'no',r:'yo'});setTimeout(()=>l.cierra(),400);return}if(m.v!==2){l.envia({k:'no',r:'version'});return}
    if(NET.host&&!NET.ps.has(id)&&NET.ps.size>=NMX){const off=[...NET.ps.values()].find(p=>!p.on);if(off)dropP(off.id);else{l.envia({k:'no',r:'lleno'});setTimeout(()=>l.cierra(),400);return}}
    const old=NET.ln.get(id);if(!addP(id,n))return;l.id=id;NET.ln.set(id,l);if(old&&old!==l){old.envia({k:'no',r:'otra'});setTimeout(()=>old.cierra(),400)}NET.gx='';lista();netTick();toast(`${n} se ha conectado`);snd(640,.5);if(NU&&NU.on)NU.on();netUi();return}
  if(m.k==='no'){if(NET.sala&&NET.sala.anf)return;if(m.r==='yo'&&NET.sala&&!NET.sala.anf){/* dos ventanas del mismo navegador: esta pasa a ser otra persona */const c=NET.sala.codigo;NET.me=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>(b%36).toString(36)).join('');cierraS();setTimeout(()=>abreS(c,0),300);return}if(NET.sala&&!NET.sala.anf)cierraS();netErr({yo:'Los dos aparatos usan el mismo jugador. Borra los datos de la página en uno de ellos.',lleno:'Ya sois cuatro.',otra:'Has entrado en la partida desde otra ventana.',version:'Uno de los dos tiene una versión antigua del juego. Recargad la página en los dos.'}[m.r]||'No se ha podido conectar.');return}
  if(!l.id)return;
  if(NET.host){m.f=l.id;if(m.to&&m.to!==NET.me){if(['vq','sn','gf','hp','sa'].includes(m.k)){const q=NET.ln.get(m.to);if(q)q.envia(m)}return}if(m.k==='st'||m.k==='gx')for(const[i,q]of NET.ln)if(i!==l.id)q.envia(m);if(m.k==='ls')return}
  else if(!m.f)m.f=l.id;
  if(m.k==='ls'){if(!Array.isArray(m.ps))return;const v=new Set();for(const q of m.ps.slice(0,NMX+1)){if(!q||!/^[a-z0-9]{8,12}$/.test(q.id)||q.id===NET.me)continue;v.add(q.id);const e=NET.ps.get(q.id);if(e&&!q.on){if(q.id!==l.id)seFue(e)}else if(q.on&&(!e||!e.on||e.n!==nomJ(q.n)))addP(q.id,nomJ(q.n)||'Alguien')}for(const id of[...NET.ps.keys()])if(!v.has(id))dropP(id);netUi();return}
  const p=NET.ps.get(m.f);if(!p)return;p.t=Date.now();p.on=1;
  if(m.k==='st'){const a=p.st?p.st.at:0;p.st=cst(m.s);slotP(p);if(p.st.at>0&&!a){toast(`Atacan a ${p.n}`,1);snd(150,.5)}if(!a!==!p.st.at||!p.ui){p.ui=1;sysUi(1)}}
  else if(m.k==='gx'){if(m.st&&typeof m.st==='object')aCasa({k:'gx',st:m.st,n:p.n})}
  else if(m.k==='vq'){if(Date.now()-(p.vq||0)<1200)return;p.vq=Date.now();tx({k:'sn',s:copia()},p.id)}
  else if(m.k==='sn'){let s;try{s=clean(m.s,1)}catch(e){if(VQ&&VQ.id===p.id){VQ=null;toast('No se ha podido abrir su colonia',1)}return}s.pid=okP(m.s.pid)?m.s.pid:0;
    if(VI&&VI.id===p.id)refresca(s);else if(VQ&&VQ.id===p.id){VQ=null;if(SYv){SYv.vs=[p.id,s];closeSys(900+p.k)}else enterVisit(p.id,s)}}
  else if(m.k==='gf'){const g=m.g,n=Number.isFinite(m.n)?clamp(Math.round(m.n),0,40):0;if(!Object.hasOwn(GD,g)||n<1||Date.now()-(p.gt||0)<300)return;p.gt=Date.now();aCasa({k:'gf',g,n,q:p.n})}
  else if(m.k==='hp'){if(Date.now()-(p.ht||0)<2000)return;p.ht=Date.now();aCasa({k:'hp',q:p.n})}
  else if(m.k==='sa'){if(Date.now()-(p.sa||0)<2500)return;p.sa=Date.now();toast(`${p.n} os saluda`);snd(700,.3)}}
/* lo que cambia la colonia propia espera si se está de visita */
function aCasa(o){if(VI){NET.box.push(o);if(NET.box.length>60)NET.box.shift();if(o.k!=='gx')toast(o.k==='gf'?`${o.q} envía ${o.n} de ${GD[o.g][0].toLowerCase()} a vuestra colonia`:`${o.q} envía refuerzos a vuestra colonia`);return}
  if(o.k==='gf'){give(o.g,o.n);addFl(o.g,o.n);log(`${o.q} envía ${o.n} de ${GD[o.g][0].toLowerCase()}.`);toast(`${o.q} envía ${o.n} de ${GD[o.g][0].toLowerCase()}`);snd(560,.4);if(!LZ.some(f=>f.k==='dn')&&G.bs.some(b=>b.t==='cosmo'&&!b.bt&&!b.brk))LZ.push({k:'dn',t:0})}
  else if(o.k==='hp'){G.hlp=Math.min(90,(G.hlp||0)+35);log(`${o.q} envía refuerzos.`);toast(`${o.q} envía drones de refuerzo${G.en.length?'':': esperarán al próximo ataque'}`);snd(520,.6)}
  else if(o.k==='gx'){let n=0;for(let s=1;s<SIS.length;s++){const v=o.st[s];if((v===1||v===2)&&v>gst(s)){GA.st[s]=v;n+=v>1?1:0}}if(n){toast(`${o.n} comparte ${n>1?`${n} estrellas visitadas`:'una estrella visitada'}`);sysUi(1)}NET.gx=JSON.stringify(GA.st)}}
/* copia para enseñar: sin otras colonias, sin galaxia y con los números cortos */
function copia(){const o={...(VI?VI.o:saveObj())};delete o.sy;delete o.ga;delete o.cam;o.log=[];const r=v=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*100)/100:v;return JSON.parse(JSON.stringify(o,(k,v)=>r(v)))}
function netTick(){if(!run||!G||!NET.ps.size)return;tx({k:'st',s:myS()});if(!VI){const g=JSON.stringify(GA.st);if(g!==NET.gx){NET.gx=g;tx({k:'gx',st:GA.st})}}
  /* si los mensajes pasan por el servidor, la visita se refresca más despacio */const t=Date.now();if(VI&&(t-(VI.tq||0)>7000||![...NET.ln.values()].some(l=>l.rele))){VI.tq=t;tx({k:'vq'},VI.id)}for(const p of NET.ps.values())if(p.on&&t-p.t>16000){const l=NET.ln.get(p.id);if(l)l.cierra();else if(!NET.host)seFue(p)}}
setInterval(netTick,2500);
/* que la pantalla no se apague mientras hay alguien conectado */
let wkl=null;async function despierta(){try{if(!wkl&&navigator.wakeLock&&!document.hidden){wkl=await navigator.wakeLock.request('screen');wkl.addEventListener('release',()=>{wkl=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&netOn()){for(const p of NET.ps.values())p.t=Date.now();despierta();netTick()}});
const regala=(id,g)=>{const p=NET.ps.get(id);if(!p||!p.on)return;if(!pay({[g]:20})){toast(`Hacen falta 20 de ${GD[g][0].toLowerCase()}`,1);return}addFl(g,-20);tx({k:'gf',g,n:20},id);log(`Enviado a ${p.n}: 20 de ${GD[g][0].toLowerCase()}.`);toast(`Enviado a ${p.n}: 20 de ${GD[g][0].toLowerCase()}`);snd(480,.2)};
const HCO={met:12};function ayuda(id){const p=NET.ps.get(id);if(!p||!p.on)return;if(Date.now()-(p.hs||0)<2500)return;if(VI){if(rTot(VI.o,'met')<12){toast('Vuestra colonia no tiene 12 de metal',1);return}rGive(VI.o,'met',-12)}else if(!pay(HCO)){toast('Hacen falta 12 de metal',1);return}p.hs=Date.now();tx({k:'hp'},id);toast(`Drones de refuerzo en camino hacia ${p.n}`);snd(520,.4)}
/* refuerzos: drones de otros jugadores que disparan a lo que ataca */
let hlT=0;const HL=[];function helpers(dt){if(!(G.hlp>0)||!G.en.length)return;G.hlp=Math.max(0,G.hlp-dt);hlT-=dt;if(hlT>0)return;hlT=.3;const e=G.en[Math.floor(Math.random()*G.en.length)],d=HL[Math.floor(Math.random()*HL.length)];hurt(e,16,'son');FX.push({k:'z',p:[[d?d.x:e.x+20,d?d.y-30:e.y-60],[e.x,e.y-5]],t:0,d:.22})}
function helpDraw(t,dt){if(!(G.hlp>0)||!G.en.length){HL.length=0;return}const e=G.en[0];while(HL.length<5)HL.push({x:e.x+(Math.random()-.5)*260,y:e.y-260,i:HL.length});for(const d of HL){const q=G.en[d.i%G.en.length],a=t*1.1+d.i*1.26,X=q.x+Math.cos(a)*46,Y=q.y+Math.sin(a)*30,m=Math.hypot(X-d.x,Y-d.y)||1,v=Math.min(m,170*dt*(spd?1:0));d.x+=(X-d.x)/m*v;d.y+=(Y-d.y)/m*v;el(cx,'rgba(20,35,50,.25)',d.x+8,d.y+2,5,3);put('dron',d.x,d.y-30+(still?0:Math.sin(t*4+d.i)*1.6),.7);el(cx,'#ffc83a',d.x,d.y-34,1.6)}}
/* ---- visitas ---- */
let VI=null,VQ=null;/* VI: visita en curso, con la partida propia guardada en o. VQ: visita pedida */
function askVisit(id){const p=NET.ps.get(id);if(!p||!p.on||VI||VQ)return;VQ={id};toast(`Abriendo la colonia de ${p.n}…`);tx({k:'vq'},id);const q=VQ;setTimeout(()=>{if(VQ===q){VQ=null;toast(`${p.n} no contesta. Puede que tenga el juego en segundo plano`,1)}},9000)}
function enterVisit(id,s){const p=NET.ps.get(id);if(!p)return;save();const st=myS(),o=saveObj(),snd_=G.snd;VI={id,o,st,t0:Date.now(),n:p.n};document.body.classList.add('vi');s.snd=snd_;start(0,s);const c=ctr(byId[H[G.home].b]);cam.x=c.x;cam.y=c.y;G.ne=G.ne||[];visUi();netTick()}
function exitVisit(t){const v=VI;if(!v)return;VI=null;document.body.classList.remove('vi');$('vis').hidden=true;let o=v.o;pueblo(o.rz||'');if(o.auto)o=advance({s:JSON.parse(JSON.stringify(o)),au:1,aw:(Date.now()-v.t0)/1000});start(0,o);const b=NET.box;NET.box=[];for(const q of b)aCasa(q);toast(t||(o.auto?'De vuelta en casa. Ha seguido sola sin vosotros':'De vuelta en casa'));netTick()}
/* copia nueva de la colonia visitada, sin rehacer el mapa si es el mismo */
function refresca(s){s.snd=G.snd;if(s.sd!==G.sd||(s.rz||'')!==(G.rz||'')||(s.pid||0)!==(G.pid||0)||s.terr.length!==G.terr.length||(s.mon||[]).length!==(G.mon||[]).length||!s.viejo!==!G.viejo){const z=cam.z;start(0,s);const c=ctr(byId[H[G.home].b]);cam.x=c.x;cam.y=c.y;cam.z=z;visUi();return}
  const f=unr(s.fog),d=unr(s.road),hm=G.home;let ch=0;for(let i=0;i<H.length;i++){const h=H[i],q=+f[i],r=+d[i];h.b=0;if((h.road||0)!==r)h.road=r;if(h.wall)h.wall=0;if(h.fog!==q){h.fog=q;FV[i]=q;ch=1}}
  const ol=new Set(G.bs.map(b=>b.id));G={...DF(),...s,home:hm};fgS=rdS='';fgV=rdV=-1;delete G.fog;delete G.road;delete G.cam;delete G.wl;for(const b of G.bs)for(const q of foot(b.t,b.i))q.b=b.id;for(const[i,w]of s.wl||[])if(!H[i].b&&!H[i].road)H[i].wall=w;
  foe=null;relink();if(ch){fv++;fogBox(0,0,N,N)}for(const b of G.bs)if(!ol.has(b.id)&&!b.bt)BN.set(b.id,performance.now());crT=0;visUi()}
function visUi(){const e=$('vis');if(!VI){e.hidden=true;return}const p=NET.ps.get(VI.id),a=G.en.length||p&&p.st&&p.st.at,h=`<div><b>Visitando a ${esc(VI.n)}</b><span>${RZ?RZ.n+', ':''}${popN()} habitantes${a?'. ¡Los atacan!':''}</span></div>${a?`<button class="btn" data-v="hp">Refuerzos (12 metal)</button>`:''}<button class="btn alt" data-v="out">Volver a casa</button>`;e.hidden=false;if(e._h!==h){e._h=h;e.innerHTML=h}}
$('vis').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||!VI)return;if(b.dataset.v==='out')exitVisit();else ayuda(VI.id)};
/* ficha de otro jugador en la vista del sistema */
/* otros jugadores, desde vuestro sistema: un botón para ir al planeta de cada uno */
const jugHtml=()=>{const l=[...NET.ps.values()].filter(p=>p.st);return l.length?`<div class="sec"><h3>Otros jugadores</h3><div class="acts" style="margin-top:6px">${l.map(p=>`<button class="btn" data-y="jug" data-j="${p.k}">Ir al planeta de ${esc(p.n)}</button>`).join('')}</div></div>`:''};
/* lleva la vista a la estrella de otro jugador, desde donde se esté */
function veJ(k){const p=[...NET.ps.values()].find(p=>p.k===k);if(!p||!p.st){toast('Todavía no ha llegado su planeta. Prueba en un momento');return}const j='j'+k;if(!SYv){openSys(900+k);return}if(SYv.g>=1)toSis(j);else if(SYv.t>=1&&!SYv.gd&&SYv.sy!==j){toGal(j);const v=SYv;v.irJ=j}}
function frHtml(v,ga){const p=frOf(v);if(!p||!p.st)return'';const s=p.st,l=GK.filter(g=>tot(g)>=20);return`<div class="hd"><h2>Planeta de ${esc(p.n)}</h2><span class="bs">${ga?'<button class="btn alt" data-y="ent">Ver de cerca</button>':'<button class="btn alt" data-y="gal">Galaxia</button>'}<button class="btn alt" data-y="back">Volver</button></span></div><p>${p.on?`${PU[s.rz]?`Lleva a ${PU[s.rz].los}. `:''}Es ${s.era===1?'un':'una'} ${ERA[s.era].n.toLowerCase()} y va por el año ${s.y}.`:'Sin conexión. Así estaba la última vez.'}</p><p class="sec">${s.pop} habitantes, ánimo ${s.mood}, salud ${s.sal}.${s.cs>1?` Tiene ${s.cs} colonias y ${s.all} habitantes en total.`:''}</p>${s.at?`<p class="warn" style="margin-top:8px">Lo están atacando ${s.at} criaturas.</p>`:''}
  ${p.on?`<div class="acts"><button class="btn" data-y="vis">${VQ?'Abriendo…':'Visitar'}</button><button class="btn alt" data-y="hp" ${tot('met')>=12?'':'disabled'}>Enviar refuerzos (12 metal)</button><button class="btn alt" data-y="sa">Saludar</button></div><div class="sec"><h3>Enviar 20 de…</h3><div class="gfs">${l.map(g=>`<button class="btn alt" data-y="gf" data-g="${g}">${ico(g)} ${GD[g][0]}</button>`).join('')||'<p class="note">No tenéis 20 de nada todavía.</p>'}</div></div>${G.auto?'':'<p class="note" style="margin:10px 0 0">Mientras visitas, tu colonia se queda en pausa. Cuando sea autónoma seguirá sola.</p>'}`:''}`}
/* ---- ventana de conexión ---- */
let NU=null;/* v: paso. l: enlace a medias. cam: vídeo abierto */
const NER={'sin-red':'No encuentro la red. Conectad los dos aparatos a la misma wifi y probad otra vez.',codigo:'Ese código no es de Velhara o está incompleto.',version:'Uno de los dos tiene una versión antigua del juego. Recargad la página en los dos.','es-invitacion':'Ese es un código para unirse. Falta leer el que sale en el otro aparato después.','es-respuesta':'Ese es el código de respuesta. Empezad por el primero, el de quien invita.',carga:'No se ha podido cargar el lector de códigos. Comprueba la conexión.'};
const netErr=t=>{if(NU){NU.err=t;netUi()}else toast(t,1)},codeOf=t=>{t=String(t).trim();const m=t.match(/#u=([\w-]{60,400})/)||t.match(/^VELHARA:([\w-]{60,400})$/)||t.match(/^([\w-]{60,400})$/);return m?m[1]:null};
function netOpen(code){if(!run||VI)return;tab='';sel=-1;pl=null;uiAll();uiSheet();NU={v:'casa',err:''};if(code)NU.code=code;netUi()}
function netStop(k){if(!NU)return;NU.tok=0;if(NU.para)NU.para();NU.para=null;if(NU.cam){for(const q of NU.cam.getTracks())q.stop();NU.cam=null}if(!k&&NU.l&&!NU.l.id)NU.l.cierra();if(!k)NU.l=null}
function netClose(){netStop(1);if(NU&&NU.l&&!NU.l.abierto)NU.l.cierra();NU=null;$('net').hidden=true;$('net').innerHTML='';$('net')._h=''}
function yo(){const i=$('nnom');if(i){NET.n=nomJ(i.value);yoSave()}if(!NET.n){NU.err='Pon un nombre para que los demás sepan quién eres.';netUi();return false}return true}
const npaso=(v,x)=>{NU.v=v;NU.err='';Object.assign(NU,x||{});netUi()};
/* la cámara se pide antes de crear el código: con ese permiso el navegador deja ver la dirección real dentro de la wifi y conecta mejor */
async function abreCam(){if(NU.cam)return true;try{NU.cam=await VelharaRed.camara(NU.cara);return true}catch(e){NU.nocam=1;return false}}
async function mira(ok){const u=NU,v=$('nvid'),qs=u.v==='leeqr';if(!v)return;if(!(await abreCam())){if(NU===u)netUi();return}if(NU!==u){return}v.srcObject=u.cam;try{await v.play()}catch(e){}try{u.para=await VelharaRed.lee(v,t=>{const c=qs?(String(t).match(/#s=([A-Za-z0-9]{6})$/)||[])[1]:codeOf(t);if(!c)return false;ok(c);return true})}catch(e){netErr(NER.carga)}}
async function invita(){if(!yo())return;NU.err='';npaso('espera',{tx:'Preparando el código…'});const u=NU;NET.host=1;await abreCam();if(NU!==u)return;try{u.l=await VelharaRed.anfitrion();enlaza(u.l);if(NU!==u){u.l.cierra();return}u.qr=`${/^https:/.test(location.protocol)&&!window.claude?location.origin+location.pathname:'https://alfredosancho.github.io/Velhara/'}#u=${u.l.codigo}`;u.on=()=>netListo();npaso('inv1')}catch(e){NET.host=NET.ln.size?1:0;npaso('casa');netErr(NER[e.message]||'No se ha podido preparar la conexión.')}}
async function leido(c){const u=NU;if(!u||!u.l)return;netStop(1);npaso('espera',{tx:'Conectando…'});try{await u.l.termina(c)}catch(e){npaso('inv2');netErr(NER[e.message]||NER.codigo);return}setTimeout(()=>{if(NU===u&&u.v==='espera'&&!u.l.id){u.l.cierra();u.l=null;npaso('casa');netErr('No se han encontrado. Comprobad que estáis en la misma wifi. Las redes de invitados y algunas de hotel u oficina no dejan que los aparatos se hablen.')}},20000)}
function une(){if(!yo())return;if(NU.code){const c=NU.code;NU.code=null;contesta(c);return}npaso('uni1')}
async function contesta(c){const u=NU;if(!u)return;netStop();npaso('espera',{tx:'Preparando la respuesta…'});NET.host=0;for(const l of NET.ln.values())l.cierra();NET.ln.clear();try{u.l=await VelharaRed.invitado(c);enlaza(u.l);if(NU!==u){u.l.cierra();return}u.qr=`VELHARA:${u.l.codigo}`;u.on=()=>netListo();npaso('uni2')}catch(e){npaso('casa');netErr(NER[e.message]||'No se ha podido preparar la conexión.')}}
function netListo(){if(!NU)return;netStop(1);NU.l=null;NU.on=null;npaso('casa')}
/* ---- partida con un solo código ----
   NET.sala: lo que devuelve VelharaRed.sala(). NET.av: cómo va (abre, lista, red, busca, conecta, dentro, nadie). Se recuerda un rato, para seguir si se recarga la página */
const SKEY='velhara-sala',salaG=()=>{try{const s=NET.sala;if(s)sessionStorage.setItem(SKEY,JSON.stringify({c:s.codigo,h:s.anf?1:0,t:Date.now()}));else sessionStorage.removeItem(SKEY)}catch(e){}};
const urlS=c=>(/^https?:/.test(location.protocol)&&!window.claude?location.origin+location.pathname:'https://alfredosancho.github.io/Velhara/')+'#s='+c;
const nombra=()=>{const i=$('nnom');if(i)NET.n=nomJ(i.value);if(!NET.n)NET.n=(RZ?RZ.n:'Colono')+' '+(10+Math.floor(Math.random()*90));yoSave()};
function cierraS(){const s=NET.sala;NET.sala=null;NET.av='';if(s)s.cierra()}
async function abreS(c,h,q){cierraS();for(const l of NET.ln.values()){l.id=null;l.cierra()}NET.ln.clear();NET.host=h?1:0;NET.av=h?'abre':'busca';const y=NET.tk={};if(!q)netUi();
  try{const s=await VelharaRed.sala({codigo:c,anf:h,yo:NET.me,enlace:enlaza,aviso:a=>{if(NET.tk!==y)return;NET.av=a;netUi()}});if(NET.tk!==y){s.cierra();return}NET.sala=s;salaG();despierta();netUi()}catch(e){if(NET.tk!==y)return;NET.host=0;NET.av='';if(!q)netErr(e.message==='codigo'?'Ese código no vale: son seis letras o números.':'Este navegador no permite conectar aparatos.')}}
function entraS(t){if(!run)return;const c=VelharaRed.limpia(t);if(!VelharaRed.valido(c)){if(!NU)netOpen();netErr('Ese código no vale: son seis letras o números.');return}if(NET.sala&&NET.sala.codigo===c){if(!NU)netOpen();return}nombra();if(!NU)netOpen();abreS(c,0)}
addEventListener('hashchange',()=>{const m=location.hash.match(/^#s=([A-Za-z0-9]{6})$/);if(m&&run){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}entraS(m[1])}});
/* si se recarga la página a media partida, se vuelve a la misma */
let sgS=0;function sigueS(){let o=null;try{o=JSON.parse(sessionStorage.getItem(SKEY)||'null')}catch(e){}if(!o||NET.sala||hs||hu||!window.VelharaRed||!VelharaRed.hay()||!VelharaRed.valido(String(o.c))||!(Date.now()-o.t<36e5*3))return;abreS(o.c,o.h?1:0,1)}
setInterval(()=>{if(NET.sala&&netOn())salaG()},60000);
function salir(){NET.tk=null;cierraS();salaG();for(const l of NET.ln.values()){l.id=null;l.cierra()}NET.ln.clear();for(const id of[...NET.ps.keys()])dropP(id);NET.host=0;if(wkl)wkl.release().catch(()=>{});npaso('casa')}
function netUi(){const e=$('net');if(!NU){e.hidden=true;return}e.hidden=false;const u=NU,on=netOn(),ps=[...NET.ps.values()],head=(t,b)=>`<div class="hd"><h2>${t}</h2><button class="x" data-n="${b||'fin'}" aria-label="Cerrar">×</button></div>`,er=u.err?`<p class="warn" role="alert">${u.err}</p>`:'';let h='';
  const txt=(q,k)=>`<details class="sec"><summary>${k?'Sin cámara: usar texto':'O enviarlo como texto'}</summary>${q?`<textarea readonly aria-label="Código" id="ncod">${esc(q)}</textarea><div class="acts"><button class="btn alt" data-n="copia">Copiar</button>${navigator.share?'<button class="btn alt" data-n="comparte">Compartir</button>':''}</div>`:''}${k?`<textarea id="npeg" aria-label="Pega aquí el código" placeholder="Pega aquí el código"></textarea><div class="acts"><button class="btn alt" data-n="pega">Usar este código</button></div>`:''}</details>`;
  const video=`<div class="vd"><video id="nvid" playsinline muted></video></div>${u.nocam?'<p class="warn">No puedo usar la cámara. Da permiso en el navegador o usa el texto de abajo.</p>':'<div class="acts"><button class="btn alt" data-n="gira">Usar la otra cámara</button></div>'}`;
  const lis=ps.length?`<div class="sec"><h3>En la partida</h3><div class="chk">${ps.map(p=>`<div class="${p.on?'y':''}"><b>${esc(p.n)}</b><span>${p.on?p.st?`${p.st.pop} habitantes`:'Conectando':NET.sala?'Sin conexión. Volverá a entrar solo':'Sin conexión. Repetid el código para volver a uniros'}</span></div>`).join('')}</div></div>`:'',nota='<p class="note" style="margin:10px 0 0">Tened el juego en pantalla: si alguien cambia de aplicación mucho rato se corta, y al volver entra solo. Cada uno conserva siempre su partida.</p>';
  if(u.v==='casa'&&NET.av&&NET.host){const c=NET.sala?NET.sala.codigo:'';h=head('Vuestra partida')+er+`<p>Pasad este código o el enlace. Con eso basta: los demás entran sin que tengáis que hacer nada más.</p><div class="cod" aria-label="Código de la partida">${c?c.slice(0,3)+' '+c.slice(3):'···'}</div>${c?`<canvas id="nqr" class="qr ${on?'mini':''}" role="img" aria-label="Código QR para entrar"></canvas>`:''}<div class="acts">${navigator.share?'<button class="btn" data-n="comparte">Compartir enlace</button>':''}<button class="btn ${navigator.share?'alt':''}" data-n="copia">Copiar enlace</button></div>${NET.av==='red'?'<p class="warn" role="status">Sin conexión con el punto de encuentro. Comprueba internet; sigo intentándolo.</p>':`<p class="note" role="status" style="margin:10px 0 0">${NET.av==='abre'?'Abriendo la partida…':ps.filter(p=>p.on).length>=NMX?'Ya estáis los cuatro.':on?'Todavía puede entrar alguien más.':'Esperando a que entre alguien…'}</p>`}${lis}
    <div class="acts">${on&&ps.length?`<button class="btn" data-n="ver">${ps.length>1?'Ver sus planetas':'Ir a su planeta'}</button>`:''}<button class="btn alt" data-n="fin">Seguir jugando</button><button class="btn alt" data-n="sal">Cerrar la partida</button></div>${nota}`;if(c)u.qr=urlS(c)}
  else if(u.v==='casa'&&NET.av){const A={busca:'Buscando la partida…',conecta:'Conectando…',dentro:'Conectado',nadie:'Nadie contesta con ese código. Comprueba que esté bien y que quien invita tenga el juego abierto en pantalla. Sigo buscando.',red:'Sin conexión con el punto de encuentro. Comprueba internet; sigo intentándolo.'};
    h=head(on?'Estáis juntos':'Entrando en la partida')+er+`${NET.sala?`<div class="cod">${NET.sala.codigo.slice(0,3)} ${NET.sala.codigo.slice(3)}</div>`:''}${on?'':`<p class="${/nadie|red/.test(NET.av)?'warn':'esp'}" role="status">${A[NET.av]||A.busca}</p>`}${lis}<div class="acts">${on&&ps.length?`<button class="btn" data-n="ver">${ps.length>1?'Ver sus planetas':'Ir a su planeta'}</button><button class="btn alt" data-n="fin">Seguir jugando</button>`:''}<button class="btn alt" data-n="sal">${on?'Salir de la partida':'Dejarlo'}</button></div>${on?nota:''}`}
  else if(u.v==='casa'){h=head('Jugar con otros')+er+(window.VelharaRed&&VelharaRed.hay()&&!window.claude?`<p>Hasta cuatro jugadores, cada uno con su colonia. Podéis visitaros, enviaros recursos y ayudaros en los ataques.</p><label class="sec">Tu nombre<input id="nnom" maxlength="14" autocomplete="off" placeholder="Como quieras" value="${esc(NET.n)}"></label>
    ${lis}${on?`<div class="acts">${ps.length?`<button class="btn" data-n="ver">${ps.length>1?'Ver sus planetas':'Ir a su planeta'}</button>`:''}${NET.host?'<button class="btn alt" data-n="inv">Invitar a alguien más</button>':''}<button class="btn alt" data-n="sal">Salir de la partida</button></div>`:u.code?'<div class="acts"><button class="btn" data-n="uni">Unirme con este código</button></div>':`<div class="acts"><button class="btn" data-n="crea">Crear partida</button></div>
    <div class="sec"><h3>Entrar en la de otro</h3><div class="ent"><input id="ncode" aria-label="Código de la partida" placeholder="Código" maxlength="7" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button class="btn" data-n="entra">Entrar</button></div><div class="acts"><button class="btn alt" data-n="leeqr">Leer su código QR</button></div></div>
    <details class="sec"><summary>Sin internet</summary><p class="note" style="margin:8px 0">En la misma wifi también se puede sin internet, con dos códigos: cada aparato lee el del otro.</p><div class="acts" style="margin-top:0"><button class="btn alt" data-n="inv">Invitar</button><button class="btn alt" data-n="uni">Unirme a otro</button></div></details>`}
    <p class="note" style="margin:10px 0 0">Para encontraros, los aparatos se presentan a través de un servicio público de mensajes, con todo cifrado con vuestro código.</p>`:`<p>Aquí no se puede conectar con otros. Se juega desde la página del juego: <b>alfredosancho.github.io/Velhara</b></p>`)}
  else if(u.v==='leeqr')h=head('Leer el código','atras')+er+'<p>Apunta al QR que sale en el aparato de quien invita.</p>'+video;
  else if(u.v==='espera')h=head('Jugar con otros','atras')+`<p class="esp">${u.tx}</p>`;
  else if(u.v==='inv1')h=head('Paso 1 de 2','atras')+er+'<p>En el otro aparato: <b>Menú, Jugar con otros, Unirme a otro</b>, y que lea este código.</p><canvas id="nqr" class="qr" role="img" aria-label="Código QR de invitación"></canvas><div class="acts"><button class="btn" data-n="sig">Ya lo ha leído</button></div>'+txt(u.qr);
  else if(u.v==='inv2')h=head('Paso 2 de 2','atras')+er+'<p>Ahora ha salido un código en el otro aparato. Léelo con la cámara.</p>'+video+txt('',1)+'<div class="acts"><button class="btn alt" data-n="ant">Enseñar otra vez el mío</button></div>';
  else if(u.v==='uni1')h=head('Unirme a otro','atras')+er+'<p>Lee con la cámara el código de quien te invita.</p>'+video+txt('',1);
  else if(u.v==='uni2')h=head('Casi está','atras')+er+'<p>Enseña este código a quien te invita. Tiene que pulsar <b>Ya lo ha leído</b> y leerlo con su cámara.</p><canvas id="nqr" class="qr" role="img" aria-label="Código QR de respuesta"></canvas>'+txt(u.qr);
  h=`<div role="dialog" aria-modal="true" aria-label="Jugar con otros">${h}</div>`;if(e._h===h)return;const f=$('nnom')&&document.activeElement===$('nnom')?$('nnom').value:null;e._h=h;e.innerHTML=h;if(f!==null&&$('nnom')){$('nnom').value=f;$('nnom').focus()}
  if($('nqr'))VelharaRed.dibuja($('nqr'),u.qr).catch(()=>netErr(NER.carga));if($('nvid')&&!u.nocam)mira(oido())}
const oido=()=>NU.v==='inv2'?leido:NU.v==='leeqr'?c=>{netStop();npaso('casa');entraS(c)}:contesta;
$('net').onclick=e=>{const b=e.target.closest('[data-n]');if(!b||b.disabled||!NU)return;const k=b.dataset.n,c=()=>{const t=$('ncod');navigator.clipboard?.writeText(NU.qr).then(()=>{b.textContent='Copiado'},()=>t.select())};
  if(k==='fin'){const i=$('nnom');if(i){NET.n=nomJ(i.value)||NET.n;yoSave()}netClose()}else if(k==='atras'){netStop();if(!NET.ln.size)NET.host=0;NU.on=null;npaso('casa')}else if(k==='inv')invita();else if(k==='uni')une();else if(k==='sal')salir();else if(k==='ver'){const l=frS();netClose();if(l.length===1)veJ(+l[0].slice(1));else if(l.length)openGal(l[0]);else toast('Todavía no ha llegado su planeta. Prueba en un momento')}
  else if(k==='sig')npaso('inv2');else if(k==='ant'){if(NU.para)NU.para();npaso('inv1')}else if(k==='copia')c();else if(k==='comparte')navigator.share(NU.v==='casa'?{title:'Velhara',text:'Entra en mi partida de Velhara:',url:NU.qr}:{text:NU.qr}).catch(()=>{});
  else if(k==='pega'){const t=codeOf($('npeg').value);if(!t){netErr(NER.codigo);return}if(NU.v==='inv2')leido(t);else contesta(t)}
  else if(k==='gira'){if(NU.para)NU.para();if(NU.cam)for(const q of NU.cam.getTracks())q.stop();NU.cam=null;NU.cara=NU.cara==='user'?'environment':'user';mira(oido())}
  else if(k==='crea'){nombra();NU.err='';abreS(null,1)}else if(k==='entra')entraS($('ncode').value);else if(k==='leeqr'){nombra();npaso('leeqr')}};
$('net').onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='ncode')entraS(e.target.value)};
/* si el código se lee con la cámara del teléfono, abre esta página con #u=… */
const hu=(location.hash.match(/^#u=([\w-]{60,400})$/)||[])[1],hs=(location.hash.match(/^#s=([A-Za-z0-9]{6})$/)||[])[1];if(hu||hs)try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
/* bucle */
function sim(s){acc+=s;mudo=!!VI;try{while(acc>=.1&&!cur){acc-=.1;step(.1);logistics()}}finally{mudo=false}if(cur)acc=0}
function frame(ts){
  requestAnimationFrame(frame);
  const dt=Math.min(.1,(ts-last)/1000||0);last=ts;if(FLO)return;if(LL&&!llegaF(dt))return;
  if(run&&G){if(!cur&&!LL){{const q=VI&&NET.ps.get(VI.id);sim(dt*(VI?q&&q.st?q.st.sp:1:spd))}walkers(dt)}if(zt){cam.z+=(zt-cam.z)*Math.min(1,dt*2.4);if(Math.abs(zt-cam.z)<.01)zt=0;lim()}if(E3&&!E3.pre&&!LL){E3.pre=1;(window.requestIdleCallback||(f=>setTimeout(f,900)))(()=>E3.prepara(),{timeout:6000})}if(!SYv||SYv.dir<0&&(!e3()||SYv.t<.3)||SYv.t<.05){draw(ts,dt);tune(dt)}if(SYv)sysFrame(ts,dt);ui+=dt;if(ui>.5){ui=0;uiTop();if(VI)visUi();if(NU&&NU.v==='casa'&&NET.ps.size)netUi();if(tab&&tab!=='menu'&&tab!=='build'&&!pt.size&&!hold)uiSheet(true)}sv+=dt;if(sv>15){sv=0;(window.requestIdleCallback||(f=>setTimeout(f,60)))(save,{timeout:2000})}}
  }
let hold=0;$('sheet').addEventListener('pointerdown',()=>hold=1);for(const x of['pointerup','pointercancel'])addEventListener(x,()=>setTimeout(()=>hold=0,60));
/* ---------- Portada y llegada ----------
   js/inicio.js pinta la escena. LL existe mientras dura la bajada: la simulación espera y la interfaz está escondida.
   hid: la nave todavía no ha tocado suelo, así que ni ella ni su camino se dibujan en el mapa. n: fotogramas del mapa ya pintados bajo las nubes */
const VIN=window.VelharaInicio;let LL=null;
const portadaFuera=()=>{$('title').hidden=true;document.body.classList.remove('por');if(VIN)VIN.oculta()};
function portada(){document.body.classList.add('por');if(VIN)VIN.muestra().then(()=>setTimeout(pideL,400))}
/* p: pueblo que aterriza, o '' para volver a una colonia que ya existe. go() prepara la partida */
function llegada(p,go){if(LL)return;const e=$('pue'),q=[$('title'),e];LL={t:0,n:0,hid:!!p,op:0,z:0};document.body.classList.add('lleg');for(const o of q)o.classList.add('sale');const quita=()=>{for(const o of q){o.classList.remove('sale');o.hidden=true}e.innerHTML=''};
  setTimeout(()=>{try{go()}catch(x){LL=null;document.body.classList.remove('lleg');quita();portadaFuera();throw x}
    LL.z=cam.z;const nv=()=>G.bs.find(b=>b.t==='nave');
    LL.ya=VIN&&VIN.baja({p,col:PL().col&&PL().col.sand?PL().col.sand.map(v=>v/255):undefined,abre(){if(LL)LL.op=1;document.body.classList.remove('por')},
      des(){const b=nv(),c=ctr(b),o=toScr(c.x,c.y)||[W/2,Hh/2],l=toScr(c.x-40,c.y),r=toScr(c.x+40,c.y);/* e: píxeles por casilla */return{x:o[0]+LX,y:o[1],e:l&&r?(r[0]-l[0])/4:20*cam.z}},
      suelo(){if(!LL||!LL.hid)return;LL.hid=0;snd(68,1.3);setTimeout(()=>snd(rz_==='t'?330:520,.7),260)},
      fin(){llegaFin()}});
    if(!LL.ya){/* sin escena: un fundido */LL.hid=0;document.body.classList.add('fun');portadaFuera();requestAnimationFrame(()=>{llegaFin();setTimeout(()=>document.body.classList.remove('fun'),700)})}
    setTimeout(quita,480)},p?70:40)}
function llegaFin(){if(!LL)return;if(LL.z)cam.z=LL.z;LL=null;lim();document.body.classList.remove('lleg','por','eli');last=performance.now();uiAll();uiSheet();save()}
/* devuelve si hay que pintar el mapa en este fotograma */
function llegaF(dt){if(!LL.ya)return!LL.op;if(!LL.op){if(!VIN.nublado)return false;if(++LL.n>7&&lamOK())LL.ya();cam.z=Math.max(zm(),LL.z*.46);return true}LL.t+=dt;const k=clamp((LL.t-.25)/2.7,0,1);cam.z=Math.max(zm(),LL.z*(.46+.54*(ease(k)*.7+(1-(1-k)*(1-k))*.3)));return true}
addEventListener('pointerdown',e=>{if(LL&&VIN&&VIN.bajando){e.preventDefault();e.stopPropagation();VIN.salta()}},true);
/* ---------- Elegir pueblo ---------- */
const pros=P=>`<ul class="pros">${P.si.map(t=>`<li class="y">${t}</li>`).join('')}${P.no.map(t=>`<li>${t}</li>`).join('')}</ul>`;
function elige(fijo,luego){const e=$('pue');portada();document.body.classList.add('eli');e.innerHTML=`<div class="in"><div class="hd"><h2>¿Quién llega al planeta?</h2>${fijo?'':'<button class="x" data-r="" aria-label="Cerrar">×</button>'}</div><p>Cada pueblo tiene sus edificios, sus tecnologías y su manera de vivir aquí. No se puede cambiar a mitad de partida.</p><div class="cols">${Object.keys(PU).map(r=>{const P=PU[r];return`<section><img src="assets/${r==='n'?'naiu':'torek'}.jpg${MIA?'?v='+MIA:''}" alt="" width="720" height="440"><div><h3>${P.n}</h3><p class="lema">${P.lema}</p><p>${P.x}</p>${pros(P)}<p class="note">Solo ellos tienen: ${P.esp[0].toLowerCase()+P.esp.slice(1)}.</p><button class="btn" data-r="${r}">Empezar con ${P.los}</button></div></section>`}).join('')}</div></div>`;e.hidden=false;e.scrollTop=0;
  e.onclick=q=>{const b=q.target.closest('[data-r]');if(!b)return;if(!b.dataset.r){e.hidden=true;e.innerHTML='';document.body.classList.remove('eli');if(run)portadaFuera();return}const r=b.dataset.r;for(const o of e.querySelectorAll('button'))o.disabled=true;b.textContent='Rumbo al planeta';llegada(r,()=>{rzN=r;start(newSeed());if(luego)luego()})}}
let rzN='n';/* pueblo de la próxima partida nueva */
const newSeed=()=>Math.floor(Math.random()*1e9)+1;
function start(sd,o,x){pueblo(o?o.rz||'':x?x.rz:rzN);if(o){if(!x){SY=o.sy||{};GA={...nGA(),...o.ga}}}else if(!x){SY={};GA=nGA()}LZ.length=0;DR.clear();crT=0;run=true;PSN.fill(0);PSL.fill(0);rc=null;qz=[];cur=null;$('modal').hidden=true;if(!LL)portadaFuera();pl=null;tab='';sel=-1;parts=[];cnt=new Int16Array(H.length);cntT=[];FX=[];MT.clear();BN.clear();foe=null;SRk='';cam.z=Math.min(W,Hh)<700?1.35:1.650;walk=[];if(o)loadObj(o);else newGame(sd,x);uiAll();uiSheet();save();if(!sgS&&!VI){sgS=1;setTimeout(sigueS,1200)}if(GA.fu)setTimeout(()=>{if(run&&GA.fu)fundar()},900)}
try{if(localStorage.getItem('velhara-plano')){globe.on=false;globe.c.hidden=true}}catch(e){}
let old=null;try{old=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
let v1=0;try{v1=!old&&localStorage.getItem('velhara-1')}catch(e){}
if(v1)$('nota').hidden=false;
if(old&&old.bs){$('cont').hidden=false;$('new').classList.add('alt');$('new').textContent='Nueva colonia';try{$('cont').querySelector('span').textContent=`${PU[old.rz]?PU[old.rz].n+', a':'A'}ño ${anio(old)}, ${habs(old)} habitantes`}catch(e){}}
$('openf').onclick=pickFile;$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';fileLoad(f)};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();fileLoad(e.dataTransfer?.files[0])});
$('cont').onclick=()=>llegada('',()=>start(0,old));$('new').onclick=()=>elige();
const hot=window.claude?.hot;
if(!run)portada();
const boot=d=>{if(d&&d.g&&d.g.v>=2)start(0,d.g);if(hu){if(!run&&old&&old.bs)start(0,old);if(run)netOpen(hu);else elige(0,()=>netOpen(hu))}else if(hs){if(!run&&old&&old.bs)start(0,old);if(run)entraS(hs);else elige(0,()=>entraS(hs))}requestAnimationFrame(frame)};
/* ---------- Versión nueva ----------
   El navegador puede guardar la página unos minutos. Se mira si hay otra publicada: en la portada se carga sola; en partida, se avisa. */
const MIA=+((document.querySelector('script[src*="velhara.js"]')?.src.match(/[?]v=(\d+)/)||[])[1]||0);let nueva=0,mirT=0;
const actualiza=()=>{save();location.replace(location.pathname+'?v='+nueva+location.hash)};
async function mirar(){if(!MIA||document.hidden||Date.now()-mirT<60000)return;mirT=Date.now();try{const r=await fetch(location.pathname,{cache:'reload'});/* pide la dirección normal y, de paso, renueva la copia que guarda el navegador */if(!r.ok)return;const v=+(((await r.text()).match(/velhara\.js[?]v=(\d+)/)||[])[1]||0);if(!(v>MIA)||v===nueva)return;nueva=v;
  if(!run&&$('pue').hidden&&!hu&&!location.search.includes('v='+v)){actualiza();return}$('nver').hidden=false}catch(e){}}
$('nver').onclick=e=>{if(e.target.closest('[data-x]')){$('nver').hidden=true;return}if(VI)exitVisit();actualiza()};
mirar();setInterval(mirar,300000);document.addEventListener('visibilitychange',mirar);
fsUi();
hot?.snapshot?.(()=>run?{g:VI?VI.o:saveObj()}:{});
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
window.__v={E3,get PR(){return PR},allana,dmDedo,dmPico,dmNo,dmTick,cIx,fIx,PU,PB,PT,pueblo,get RZ(){return RZ},set rzN(r){rzN=r},elige,vz,AT,hurt,mkE,defend,spawn,NET,netOpen,get VI(){return VI},get NU(){return NU},askVisit,exitVisit,regala,ayuda,netTick,copia,refresca,SIS,PLL,noGo,nearO,rngS,rngR,choose,chart,galPe,galEx,perk,openGal,toGal,toSis,ecoN,get GA(){return GA},PLN,TX,INC,JOBS,get SY(){return SY},openSys,closeSys,get sys(){return SYv},goTo,launch,ready,setJob,selfOK,sicken,trouble,surprise,party,LZ,farAl,pm,nextGoal,GOALS,GOALS2,flAbre,flZarpa,flFin,fundar,get FLO(){return FLO},newGame,newSeed,SZ,ENM,WAV,MT,rifts,hitNest,get foe(){return foe},WLD,ports,seaNet,flow,send,lands,cartPos,threats,LANDS,reveal,RS,WS,get FX(){return FX},get wk(){return wk},CHn:()=>CH.filter(Boolean).length,clean,saveObj,step,toScr,toMap,globe,view_:()=>[VW,VH,SD],trace,route,PR_:()=>PR,loadObj,exits,ctr,foot,mid,layPath,suggest,near,H_:()=>H,get G(){return G},H,B,T,NB,build,can,bon,sim,start,linkPath,dist,tot,pay,upCost,techOk,status,byId:()=>byId,ask:()=>cur,pick:i=>{const o=cur[2][i];cur=null;o[2]();if(!cur)nextQ()},bump:()=>ver++,popN,cam,expCost,uiAll};
}
