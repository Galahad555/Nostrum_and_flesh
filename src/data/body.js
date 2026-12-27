/**
 * The body, as parts and properties.
 *
 * This replaces the old list of named traits. A trait like "lengthened
 * fingers" was a dead end: it only went one way, and it only existed where
 * someone had written it down. Here the body is a set of parts made of
 * tissues, and six properties that every part has if it is made of the right
 * stuff. A reagent pushes a property up or down. "Lengthened" and "shortened"
 * are the same axis with opposite signs, and they work on any part with
 * cartilage in it — nose, ears, toes — without anyone writing them out.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/** Every property a part can have, and the tissues it lives in. */
export const PROPIEDADES = [
 {k:"tamano", rev:0, n:"Tamaño", u:"índice", base:100, paso:6,
  tej:["cartilago","oseo","adiposo","muscular","visceral","ocular"], vis:1.0,
  mas:"crece", menos:"se achica",
  d:"Longitud o volumen de la pieza. Crecer necesita material; achicar no."},
 {k:"dureza", rev:0, n:"Dureza", u:"índice", base:100, paso:5,
  tej:["oseo","cartilago","dermico"], vis:0.3,
  mas:"se endurece", menos:"se vuelve frágil",
  d:"Resistencia estructural. Deshacer una matriz mineralizada es más rápido que depositarla."},
 {k:"fuerza", rev:1, n:"Fuerza", u:"índice", base:100, paso:9,
  tej:["muscular"], vis:0.2,
  mas:"gana tensión", menos:"se atrofia",
  d:"Tensión que la pieza puede generar. Atrofiar sale barato; hipertrofiar, caro."},
 {k:"movilidad", rev:1, n:"Movilidad", u:"índice", base:100, paso:7,
  tej:["muscular","nervioso"], vis:0.3,
  mas:"gana recorrido", menos:"se agarrota",
  d:"Recorrido y velocidad. Sale del músculo y del nervio que lo manda, así que solo existe donde hay alguno de los dos."},
 {k:"sensibilidad", rev:1, n:"Sensibilidad", u:"índice", base:100, paso:11,
  tej:["nervioso","dermico","ocular"], vis:0.0,
  mas:"siente más", menos:"se adormece",
  d:"Lo que la pieza siente. Bajarla es anestesia; subirla es un problema."},
 {k:"irrigacion", rev:1, n:"Irrigación", u:"cap/mm²", base:320, paso:26,
  tej:["vascular","hematopoyetico","muscular","visceral"], vis:0.15,
  mas:"recibe más sangre", menos:"queda isquémica",
  d:"Sangre que le llega. Casi nadie la pide y casi todo la necesita."}
];
export const PROP = Object.fromEntries(PROPIEDADES.map(p=>[p.k,p]));

/**
 * Parts. `tej` is what it is made of, `esc` how much signal it takes to move
 * (a nose moves with far less than a thigh), `vis` how much a change on it
 * shows, `par` whether there is a left one and a right one. `med` is how its
 * size is measured on a person: what, the usual value, the unit.
 */
export const PIEZAS = [
 {k:"nariz",      n:"Nariz",        gr:"Cabeza", tej:{cartilago:.70,dermico:.30}, esc:.55, vis:1.00, med:["largo",5.0,"cm"]},
 {k:"oreja",      n:"Oreja",        gr:"Cabeza", par:1, tej:{cartilago:.80,dermico:.20}, esc:.45, vis:.95, med:["alto",6.3,"cm"]},
 {k:"mandibula",  n:"Mandíbula",    gr:"Cabeza", tej:{oseo:.55,cartilago:.35,dermico:.10}, esc:.80, vis:.90, med:["ancho",11.0,"cm"]},
 {k:"lengua",     n:"Lengua",       gr:"Cabeza", tej:{muscular:.85,nervioso:.15}, esc:.50, vis:.25, med:["largo fuera de la boca",4.5,"cm"]},
 {k:"ojo",        n:"Ojo",          gr:"Cabeza", par:1, masc:1, tej:{ocular:.80,nervioso:.20}, esc:.40, vis:.60, med:["diámetro",24.0,"mm"]},
 {k:"craneo",     n:"Cráneo",       gr:"Cabeza", masc:1, tej:{oseo:.90,cartilago:.10}, esc:1.30, vis:.50, med:["contorno",57.0,"cm"]},
 /* Los dientes van como una pieza sola: treinta y dos piezas separadas serian
    treinta y dos slots para una diferencia que nadie pide todavia. */
 {k:"dientes",    n:"Dientes",      gr:"Cabeza", masc:1, pl:1, tej:{oseo:.78,dermico:.22}, esc:.28, vis:.85, med:["alto de los incisivos",10.5,"mm"]},

 {k:"cuello",     n:"Cuello",       gr:"Tronco", masc:1, tej:{muscular:.45,oseo:.20,dermico:.35}, esc:.80, vis:.80, med:["contorno",37.0,"cm"]},
 {k:"torax",      n:"Caja torácica", c:"Tórax",gr:"Tronco", tej:{cartilago:.45,oseo:.30,muscular:.25}, esc:1.50, vis:.60, med:["contorno",96.0,"cm"]},
 {k:"abdomen",    n:"Abdomen",      gr:"Tronco", masc:1, tej:{adiposo:.45,muscular:.40,dermico:.15}, esc:1.40, vis:.65, med:["contorno",85.0,"cm"]},
 {k:"columna",    n:"Columna",      gr:"Tronco", tej:{oseo:.55,cartilago:.45}, esc:1.20, vis:.20, med:["largo de espalda",45.0,"cm"]},

 {k:"brazo",      n:"Brazo",        gr:"Brazos", par:1, masc:1, tej:{muscular:.60,oseo:.25,dermico:.15}, esc:1.00, vis:.80, med:["contorno",32.0,"cm"]},
 {k:"antebrazo",  n:"Antebrazo",    gr:"Brazos", par:1, masc:1, tej:{muscular:.45,oseo:.30,nervioso:.25}, esc:.80, vis:.80, med:["contorno",27.0,"cm"]},
 {k:"mano",       n:"Mano",         gr:"Brazos", par:1, tej:{oseo:.35,cartilago:.25,muscular:.20,nervioso:.20}, esc:.55, vis:.90, med:["largo",19.0,"cm"]},
 /* Un dedo es un dedo: el indice y el pulgar no son la misma pieza, y un
    encargo que pide el menique no pide los cinco. Cada uno lleva su escala
    (un menique mueve con menos senal que un pulgar) y su propio largo. */
 {k:"pulgar",     n:"Pulgar",       c:"Pulgar",  gr:"Dedos de la mano", par:1, masc:1, tej:{cartilago:.50,oseo:.33,nervioso:.17}, esc:.090, vis:.90, med:["largo",6.0,"cm"]},
 {k:"indice",     n:"Dedo índice",  c:"Índice",  gr:"Dedos de la mano", par:1, masc:1, tej:{cartilago:.55,oseo:.30,nervioso:.15}, esc:.080, vis:.90, med:["largo",7.5,"cm"]},
 {k:"mayor",      n:"Dedo mayor",   c:"Mayor",   gr:"Dedos de la mano", par:1, masc:1, tej:{cartilago:.55,oseo:.30,nervioso:.15}, esc:.085, vis:.90, med:["largo",8.0,"cm"]},
 {k:"anular",     n:"Dedo anular",  c:"Anular",  gr:"Dedos de la mano", par:1, masc:1, tej:{cartilago:.56,oseo:.29,nervioso:.15}, esc:.070, vis:.88, med:["largo",7.4,"cm"]},
 {k:"menique",    n:"Dedo meñique", c:"Meñique", gr:"Dedos de la mano", par:1, masc:1, tej:{cartilago:.58,oseo:.27,nervioso:.15}, esc:.055, vis:.86, med:["largo",5.8,"cm"]},

 {k:"muslo",      n:"Muslo",        gr:"Piernas", par:1, masc:1, tej:{muscular:.65,oseo:.20,adiposo:.15}, esc:1.40, vis:.50, med:["contorno",56.0,"cm"]},
 {k:"pantorrilla",n:"Pantorrilla",  gr:"Piernas", par:1, tej:{muscular:.70,oseo:.30}, esc:1.00, vis:.60, med:["contorno",37.0,"cm"]},
 {k:"pie",        n:"Pie",          gr:"Piernas", par:1, masc:1, tej:{oseo:.45,cartilago:.30,dermico:.25}, esc:.70, vis:.30, med:["largo",26.0,"cm"]},
 {k:"gordo",      n:"Dedo gordo",   c:"Gordo",    gr:"Dedos del pie", par:1, masc:1, tej:{cartilago:.52,oseo:.48}, esc:.090, vis:.18, med:["largo",5.0,"cm"]},
 {k:"dedo2",      n:"Segundo dedo", c:"2º dedo",  gr:"Dedos del pie", par:1, masc:1, tej:{cartilago:.55,oseo:.45}, esc:.055, vis:.15, med:["largo",3.6,"cm"]},
 {k:"dedo3",      n:"Tercer dedo",  c:"3º dedo",  gr:"Dedos del pie", par:1, masc:1, tej:{cartilago:.55,oseo:.45}, esc:.050, vis:.14, med:["largo",3.2,"cm"]},
 {k:"dedo4",      n:"Cuarto dedo",  c:"4º dedo",  gr:"Dedos del pie", par:1, masc:1, tej:{cartilago:.56,oseo:.44}, esc:.045, vis:.13, med:["largo",2.8,"cm"]},
 {k:"dedo5",      n:"Dedo chico",   c:"5º dedo",  gr:"Dedos del pie", par:1, masc:1, tej:{cartilago:.58,oseo:.42}, esc:.040, vis:.12, med:["largo",2.3,"cm"]},

 {k:"piel",       n:"Piel",         gr:"Sistémico", sis:1, tej:{dermico:1}, esc:2.00, vis:1.00},
 {k:"grasa",      n:"Tejido adiposo", c:"Grasa",gr:"Sistémico", sis:1, masc:1, tej:{adiposo:1}, esc:1.60, vis:.55, med:["pliegue de piel",20.0,"mm"]},
 {k:"corazon",    n:"Corazón",      gr:"Sistémico", sis:1, masc:1, tej:{muscular:1}, esc:.80, vis:0, med:["largo por ecografía",12.0,"cm"]},
 {k:"higado",     n:"Hígado",       gr:"Sistémico", sis:1, masc:1, tej:{visceral:1}, esc:1.00, vis:0, med:["largo por ecografía",15.0,"cm"]},
 {k:"rinon",      n:"Riñón",        gr:"Sistémico", sis:1, par:1, masc:1, tej:{visceral:1}, esc:.70, vis:0, med:["largo por ecografía",11.0,"cm"]},
 {k:"medula",     n:"Médula ósea", c:"Médula",  gr:"Sistémico", sis:1, tej:{hematopoyetico:1}, esc:1.00, vis:0},
 {k:"cerebro",    n:"Cerebro",      gr:"Sistémico", sis:1, masc:1, tej:{nervioso:1}, esc:1.20, vis:0},
 {k:"vasos",      n:"Lecho capilar", c:"Capilares",gr:"Sistémico", sis:1, masc:1, tej:{vascular:1}, esc:1.30, vis:.20}
];
export const PIEZA = Object.fromEntries(PIEZAS.map(p=>[p.k,p]));

/** A slot is a part, or one side of a paired part. This is what the engine addresses. */
export const SLOTS = [];
for(const p of PIEZAS){
  // Spanish agrees in gender: "mano izquierda", but "pie izquierdo"
  const o = p.masc ? "o" : "a";
  if(p.par){ SLOTS.push({id:p.k+":i", k:p.k, lado:"izquierd"+o},
                        {id:p.k+":d", k:p.k, lado:"derech"+o}); }
  else SLOTS.push({id:p.k, k:p.k, lado:null});
}
export const SLOT = Object.fromEntries(SLOTS.map(s=>[s.id,s]));
export const nombreSlot = id => {
  const s=SLOT[id]; if(!s) return id;
  return PIEZA[s.k].n + (s.lado?" "+s.lado:"");
};
export const cortoPieza = k => PIEZA[k].c||PIEZA[k].n;
export const cortoSlot = id => {
  const s=SLOT[id]; if(!s) return id;
  return cortoPieza(s.k) + (s.lado?(s.lado[0]==="i"?" izq.":" der."):"");
};

/**
 * How much of reagent affinity `af` lands on property `prop` of slot `id`.
 * Only tissues the property actually lives in count, so a skin reagent moves
 * a nose's size not at all, however well it reaches the nose.
 */
export function acople(af, id, prop){
  const p = PIEZA[SLOT[id].k], tej = PROP[prop].tej;
  let w = 0;
  for(const [t,frac] of Object.entries(p.tej))
    if(tej.includes(t)) w += (af[t]||0)*frac;
  return w;
}
/** Does this part have this property at all? */
export const tieneProp = (id,prop) =>
  Object.keys(PIEZA[SLOT[id].k].tej).some(t=>PROP[prop].tej.includes(t));

/**
 * Signal needed to reach a magnitude, before the part's own scale.
 *
 * This used to be four numbers in an array, which is where the old -4..+4
 * ceiling came from: nothing said a tongue stops at +24%, the list simply ran
 * out. It is a curve now, and it does not run out. Growth gets dearer the
 * further it goes, which is why there is no need to forbid it: what stops a
 * part is material, blood, the bone under it and what the organs pay to hold
 * it there.
 *
 * The curve reproduces the four thresholds it replaces (55, 150, 270, 410
 * against the old 55, 135, 250, 410), so nothing the game already quoted moved.
 */
export const U1 = 55, EXP_ET = 1.45;
export const umbral = e => U1 * Math.pow(Math.abs(e), EXP_ET);

/** What a clinic can actually measure: about 3% of a part. Below this, nothing
 *  happened as far as anyone can tell. */
export const MEDIBLE = 0.5;

/** The four magnitudes the game still talks in, for ladders and quotes. */
export const UMBRAL = [1,2,3,4].map(umbral);

/** The reference protocol the catalogue quotes against: four standard doses. */
export const ETAPA_REF = 4;

/**
 * Destroying is cheaper than building, and the model should say so.
 * Multiplies the thresholds when a property is pushed the negative way.
 */
export const COSTO_BAJA = {tamano:.60, dureza:.50, fuerza:.45,
                           movilidad:.55, sensibilidad:.40, irrigacion:.65};

/** Only growth and hardening need material. */
export const NECESITA_ANDAMIO = (prop,dir) =>
  dir>0 && (prop==="tamano" || prop==="dureza");

/** UR needed for a magnitude on this part. The sign is the direction. */
export const umbralDe = (id, prop, etapa) => umbral(etapa)
  * PIEZA[SLOT[id].k].esc * (etapa<0 ? COSTO_BAJA[prop] : 1);

/**
 * Magnitude a signed exposure reaches on a given slot and property: the curve
 * above, inverted. Continuous and unbounded — a part can sit at +2.4, and
 * nothing here says it cannot sit at +9 if the body can carry it.
 */
export function etapaDe(valor, id, prop){
  const dir = valor<0 ? -1 : 1, mag = Math.abs(valor);
  const esc = PIEZA[SLOT[id].k].esc * (dir<0 ? COSTO_BAJA[prop] : 1);
  const e = Math.pow(mag/(U1*esc), 1/EXP_ET);
  // below a hundredth there is only floating-point noise, and a save to bloat
  return e<0.01 ? 0 : dir*Math.round(e*100)/100;
}
/**
 * What the player reads instead of a magnitude.
 *
 * The magnitude is an internal number — "pasos" — and after the ceiling came
 * off there was no reason for anybody to learn it: what a part measures, and
 * how far that is from normal, says everything the step said and in units a
 * person already has. `pct` is the share of normal, which every property has;
 * `lee` is the reading itself, in centimetres where the part has a ruler.
 */
/* ----------------------------------------------------------------------
   One (slot, property) pair, written as "mano:d|fuerza".
   It is the key of s.etapa, s.auc, s.detalle, s.fuente and h.medidas, and it
   used to be taken apart by hand in thirty-two places. These four are the
   only ones that know the shape of it.
   ---------------------------------------------------------------------- */
export const clave  = (id, prop) => id + "|" + prop;
export const partes = k => { const i = k.indexOf("|"); return [k.slice(0,i), k.slice(i+1)]; };
export const slotDe = k => k.slice(0, k.indexOf("|"));
export const propDe = k => k.slice(k.indexOf("|") + 1);

/** A part and a property as they are said out loud, which is almost always
 *  how they are needed: "el dedo meñique izquierdo", "la dureza". */
export const nomPieza  = id => nombreSlot(id).toLowerCase();
export const nomCorto  = id => cortoSlot(id).toLowerCase();
export const nomProp   = prop => PROP[prop].n.toLowerCase();

/** "del" / "de la" / "de los": the gender the side names already needed. */
export const art = id => { const p = PIEZA[SLOT[id].k];
  return p.pl ? (p.masc ? "de los " : "de las ") : (p.masc ? "del " : "de la "); };
export const elArt = id => { const p = PIEZA[SLOT[id].k];
  return p.pl ? (p.masc ? "los " : "las ") : (p.masc ? "el " : "la "); };
/** The measurement's name on its own: "largo fuera de la boca" is how a tongue
 *  is measured, but a sentence only needs the first word of it. */
export const comoSeMide = n => n.split(/ (?:de|fuera|por) /)[0];

export const pct = (prop, e) => { const c = Math.round(PROP[prop].paso*e);
  return (c>0?"+":c<0?"-":"") + Math.abs(c) + "%"; };

export const lee = (id, prop, e, s) => { const r = enReal(id, prop, e, s);
  return r.u ? `${r.ahora}\u00a0${r.u}` : pct(prop, e); };

/** Plain-language name for a state, built rather than written down. */
export function describir(id, prop, etapa){
  if(!etapa) return null;
  const p=PROP[prop];
  return `${nombreSlot(id)}: ${p.n.toLowerCase()} ${pct(prop, etapa)}`;
}
export const verbo = (prop,etapa) => etapa>0 ? PROP[prop].mas : PROP[prop].menos;

/** Total tissue a reagent reaches in a slot, whatever property it moves. */
export function alcance(af, id){
  let w=0;
  for(const [t,frac] of Object.entries(PIEZA[SLOT[id].k].tej)) w += (af[t]||0)*frac;
  return w;
}
/** Of what lands on this slot, how much can move this property. */
export function fraccion(af, id, prop){
  const tot = alcance(af,id);
  return tot<=0 ? 0 : acople(af,id,prop)/tot;
}
/** The clinical reading for a property at a stage. */
export const medida = (prop, etapa) => PROP[prop].base + PROP[prop].paso*etapa;

/**
 * A magnitude in real units. Size uses the part's own measurement; the rest
 * are a percentage of normal, or their own unit when they have one.
 * The end value is start plus the rounded change, so what is shown adds up.
 *
 * `s` is the subject, when there is one: nobody's tongue measures what the
 * reference body's tongue measures, so a reading is always against their own.
 * Without a subject it quotes the reference body, which is what the catalogue,
 * the dosimetry and a contract's wording do.
 */
export function enReal(id, prop, etapa, s){
  const k = SLOT[id].k;
  let m = prop==="tamano" && PIEZA[k].med;
  const propia = m && s && s.fisico && s.fisico.med[k];
  if(propia) m = [m[0], propia, m[2]];
  const p = PROP[prop];
  if(!m && p.u==="índice"){
    const c=Math.round(p.paso*etapa/p.base*100);
    return {n:p.n.toLowerCase(), antes:"100%", ahora:(100+c)+"%", cambio:(c>0?"+":"")+c+"%"};
  }
  const [n,base,u] = m || [p.n.toLowerCase(), p.base, p.u], d = m ? 1 : 0;
  const c = +(base*p.paso*etapa/(m?100:base)).toFixed(d);
  return {n, u, antes:base.toFixed(d), ahora:(base+c).toFixed(d), cambio:(c>0?"+":"")+c.toFixed(d)+"\u00a0"+u};   // never split from its unit
}
