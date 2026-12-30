/**
 * The campaign as data: what is locked and what opens it. What gets said when it
 * does is in `data/story.js`.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/** Reagent packs. `base` is on the shelf from day one. */
export const PAQUETES = {
  base:["retinoico","hidroxiapatita","colageno","cortisol","calcitriol","adrenalina","cafeina",
        "lidocaina","capsaicina","salina","nacetilcisteina","cardomariano"],
  hueso:["testosterona","estradiol","colchicina","calcio","colagenoii","edta","citrato"],
  musculo:["oxandrolona","botulinica","creatina","leucina","magnesio","valeriana","efedrina"],
  riego:["minoxidil","ginkgo","ginseng","nicotina","epo","hierro","curcuma","dmso"],
  nervio:["orlistat","intralipido","citicolina","fosfolipidos","alopurinol","ciclodextrina"],
  endocrino:["somatotropina","insulina","clenbuterol","pentoxifilina","alendronato",
             "hialuronidasa","dexametasona"],
  biologico:["vegf","liposomas","deferoxamina"],
  frontera:["mecasermina","folistatina","ngf"]
};

export const TIERS = [
  {n:"Sótano",               acto:"Acto I"},
  {n:"Local",                acto:"Acto II"},
  {n:"Clínica de fondo",     acto:"Acto III"},
  {n:"Laboratorio",          acto:"Acto IV"},
  {n:"Red",                  acto:"Acto V"},
  {n:"Corporación fantasma", acto:"Final"}
];

/**
 * A milestone asks for a deed (`pide`: which counter, how many), costs money
 * to install, and opens something. Order inside a tier is free.
 */
const H = (k, tier, n, porque, pide, cuanto, costo, abre) =>
  ({k, tier, n, porque, pide, cuanto, costo, abre});

export const HITOS = [
  H("primer-cliente",0,"Primer cliente","Hasta que alguien pague, esto es un sótano con olor a alcohol.",
    "entregas",1, 0, {paquete:"hueso", contactos:1}),
  H("mesa-propia",0,"La mesa propia","Probar en cultivo es casi gratis. Probar más a la vez también.",
    "cultivos",3, 40000, {bancada:1}),
  H("sin-bajas",0,"Sin bajas","Un muerto en el sótano es el final del sótano.",
    "racha",4, 80000, {paquete:"musculo"}),

  H("clientela",1,"Clientela","Un local se paga con volumen.",
    "entregas",7, 150000, {paquete:"riego", plantel:1}),
  H("trabajo-serio",1,"Trabajo en serio","Los mandados no hacen reputación.",
    "nivel1",3, 120000, {paquete:"nervio"}),
  H("caja-fuerte",1,"Caja fuerte","Para que te tomen en serio tiene que haber pasado plata.",
    "ingresos",1000000, 200000, {camilla:1, caja:100000}),

  H("nombre",2,"Tener nombre","Los proveedores endocrinos no le venden a cualquiera.",
    "prestigio",30, 250000, {paquete:"endocrino", contactos:1}),
  H("vuelve",2,"El que vuelve","Alguien que se sienta dos veces en tu camilla confía en vos.",
    "veteranos",1, 150000, {bancada:1}),
  H("limpio",2,"Sin dejar marca","Cumplir es fácil. Cumplir sin que se note es un oficio.",
    "limpias",2, 300000, {paquete:"biologico"}),

  H("fino",3,"Lo que nadie agarra","Los encargos altos son los que abren la última puerta.",
    "nivel3",3, 600000, {paquete:"frontera"}),
  H("perfil-bajo",3,"Perfil bajo","Un mes entero sin que nadie mire.",
    "calma",30, 500000, {camilla:1}),
  H("volumen",3,"Volumen","Helix solo negocia con quien ya es un problema.",
    "ingresos",5000000, 400000, {bancada:1, plantel:1, caja:250000}),

  H("cima",4,"La cima del oficio","Dos encargos que no se le ofrecen a nadie más.",
    "nivel4",2, 1000000, {camilla:1, plantel:1}),
  H("trayectoria",4,"Trayectoria","Veinticinco cuerpos cambiados.",
    "entregas",25, 1500000, {bancada:1, contactos:1}),
  H("helix",4,"Lo de Helix","O ellos o vos.",
    "ingresos",10000000, 3000000, {helix:1}),

  H("cierre",5,"Cerrar el negocio","Un último trabajo imposible y después, lo que quede.",
    "nivel5",1, 2000000, {final:1})
];

/** Subjects are people. The name follows the code, so old saves have one too. */
export const NOMBRES_SUJETO = ["Marcus Bell","Dana Ruiz","Terrell Boyd","June Kowalski","Andre Pettway",
  "Carla Novak","Eli Brandt","Rosa Medina","Calvin Price","Nadia Haddad","Owen Fisk","Tasha Greene",
  "Pete Lindqvist","Imani Ross","Joel Sawyer","Mina Park","Dante Moreno","Ruth Abel","Kyle Draper",
  "Yusuf Amin","Lena Hart","Victor Sloan","Bree Coleman","Sam Ortiz"];
