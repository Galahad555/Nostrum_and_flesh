/**
 * Who the subject is before you touch them.
 *
 * Every subject used to be the same body with three multipliers bolted on: the
 * same 4.5 cm tongue, the same 15 cm liver, a sensitivity drawn out of a hat
 * for no reason. Two people do not have the same tongue, and the differences
 * are not independent either — a taller, heavier person has longer bones and
 * bigger organs, and that is why their liver filters more.
 *
 * So a subject starts from a physique: sex, age, height, build and how much
 * fat they carry. Every measurement the body can have is derived from those,
 * each part following them as much as that part really does — the spine almost
 * entirely with height, a thigh's girth mostly with build, an eye with nothing
 * at all — plus the individual variation left over. The three multipliers the
 * engine already used are derived from the same place, so a frail subject is
 * frail for a reason you can read on their file.
 *
 * Nothing here is a trait or a treatment: this is the body the protocol
 * arrives at. The reference body (`patron`) is the average of all of it, which
 * is what the catalogue and the dosimetry quote against.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { PIEZAS, PIEZA } from './body.js';
import { ORGANOS } from './tissues.js';

/** The reference body every quoted figure is measured against. */
export const ALTURA_REF = 170;

/**
 * How much each part's measurement follows the physique, and how much is just
 * this person. `alt` height, `con` build, `gra` fat, `sex` how much bigger it
 * runs in men, `sd` the individual spread that is left.
 */
export const SIGUE = {
  nariz:      {alt:.20, sex:.05, sd:.09},
  oreja:      {alt:.20, sex:.04, sd:.08},
  mandibula:  {alt:.30, sex:.06, sd:.05},
  lengua:     {alt:.25, sex:.05, sd:.13},   // la que mas varia de todas
  ojo:        {alt:.05, sd:.02},            // un ojo es un ojo
  craneo:     {alt:.35, sex:.04, sd:.04},
  cuello:     {alt:.25, con:.50, sex:.09, sd:.05},
  torax:      {alt:.40, con:.70, gra:.20, sex:.06, sd:.05},
  abdomen:    {alt:.30, con:.85, gra:.55, sd:.06},
  columna:    {alt:.90, sd:.03},
  brazo:      {alt:.30, con:.70, gra:.20, sex:.08, sd:.06},
  antebrazo:  {alt:.35, con:.60, sex:.08, sd:.06},
  mano:       {alt:.60, sex:.05, sd:.04},
  dientes:    {alt:.10, sex:.04, sd:.07},
  pulgar:     {alt:.55, sex:.06, sd:.06},
  indice:     {alt:.60, sex:.05, sd:.06},
  mayor:      {alt:.60, sex:.05, sd:.06},
  anular:     {alt:.60, sex:.06, sd:.06},
  menique:    {alt:.58, sex:.05, sd:.07},
  muslo:      {alt:.30, con:.80, gra:.35, sd:.06},
  pantorrilla:{alt:.35, con:.65, gra:.20, sd:.06},
  pie:        {alt:.70, sex:.05, sd:.04},
  gordo:      {alt:.60, sd:.07},
  dedo2:      {alt:.58, sd:.08},
  dedo3:      {alt:.58, sd:.08},
  dedo4:      {alt:.57, sd:.09},
  dedo5:      {alt:.55, sd:.10},
  grasa:      {gra:1.60, con:.30, sd:.16},  // un pliegue de piel es casi todo grasa
  corazon:    {alt:.50, con:.35, sex:.05, sd:.06},
  higado:     {alt:.45, con:.35, sd:.07},
  rinon:      {alt:.40, con:.20, sd:.06}
};

/**
 * What a subject can already come with. Each one is a real thing a body can
 * have before anybody treats it, and it says what it costs: which organ holds
 * less, and how the subject answers a dose.
 */
export const ANTECEDENTES = [
 {k:"higadograso", n:"Hígado graso", org:{higado:.70}, nut:.94, peso:1.06,
  d:"El hígado filtra menos de lo que su tamaño sugiere."},
 {k:"hipertension", n:"Hipertensión", org:{corazon:.80, rinon:.90}, edad:38,
  d:"El corazón trabaja de más desde antes de que llegue nada."},
 {k:"arritmia", n:"Arritmia", org:{corazon:.74},
  d:"Un episodio cardíaco de más lo encuentra peor parado."},
 {k:"rinonunico", n:"Riñón único", org:{rinon:.58},
  d:"Le queda uno. Todo lo que se elimina por orina pasa por ahí."},
 {k:"fumador", n:"Fumador de años", org:{corazon:.88, inmune:.86}, sens:1.05,
  d:"Menos reserva y peor irrigación de base."},
 {k:"anemia", n:"Anemia", org:{inmune:.86}, nut:.90,
  d:"Poca médula de donde sacar, y se cansa antes."},
 {k:"neuropatia", n:"Neuropatía", org:{nervioso:.72}, edad:35,
  d:"El nervio ya viene dañado: lo que se le pida al nervio arranca en falta."},
 {k:"diabetes", n:"Diabetes", org:{rinon:.80, inmune:.88}, nut:.90, edad:34, peso:1.08,
  d:"Cicatriza peor y el riñón aguanta menos."},
 {k:"hepatitis", n:"Hepatitis vieja", org:{higado:.66}, edad:30,
  d:"Hígado con cicatriz. Cualquier cosa que lo cargue, lo carga el doble."},
 {k:"desnutricion", n:"Desnutrición", org:{inmune:.80}, nut:.78, peso:.86, frag:1.10,
  d:"No tiene de dónde sacar material para construir nada."}
];
export const ANTEC = Object.fromEntries(ANTECEDENTES.map(a=>[a.k,a]));

/* ---------- random helpers: normal enough, and always bounded ---------- */
const gauss = () => { let u=0,v=0; while(!u) u=Math.random(); while(!v) v=Math.random();
  return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
const acotado = (sd, max) => { const z=Math.max(-max,Math.min(max,gauss())); return z*sd; };

/**
 * A body. `patron` returns the reference one: the average of everything, no
 * history, which is what the dosimetry and the catalogue are quoted against.
 */
export function nuevoFisico(edad, patron){
  const sexo = patron ? "m" : (Math.random()<0.5 ? "f" : "m");
  const h = sexo==="m" ? 174 : 161;
  const altura = patron ? ALTURA_REF : Math.round(h + acotado(7.2, 2.6));
  // build and fat are what is left of a body after its height
  const contextura = patron ? 1 : +(1 + acotado(0.085, 2.4)).toFixed(3);
  const adiposo = patron ? 1 : +Math.max(0.45, 1 + acotado(0.26, 2.4)).toFixed(3);

  const ant = patron ? [] : sortearAntecedentes(edad);
  const extra = ant.reduce((a,k)=>a*(ANTEC[k].peso||1), 1);

  const f = {sexo, edad, altura, contextura, adiposo:+(adiposo*extra).toFixed(3),
             antecedentes:ant, med:{}};
  for(const p of PIEZAS){
    if(!p.med) continue;
    const r = SIGUE[p.k] || {sd:.06};
    // the reference body is the average of both sexes, so no factor applies to it
    const s = (r.sex && !patron) ? (sexo==="m" ? 1+r.sex : 1-r.sex) : 1;
    const v = p.med[1]
      * Math.pow(altura/ALTURA_REF, r.alt||0)
      * Math.pow(contextura,        r.con||0)
      * Math.pow(f.adiposo,         r.gra||0)
      * s
      * (patron ? 1 : Math.exp(acotado(r.sd, 2.5)))
      * envejecer(p.k, edad);
    f.med[p.k] = +v.toFixed(p.med[2]==="mm" ? 1 : 2);
  }
  f.peso = Math.max(40, Math.round(22.5*Math.pow(altura/100,2)*contextura*(0.78+0.22*f.adiposo)
                      * (sexo==="m"?1.04:0.96)));
  return f;
}

/** Organs lose a little size with age; bones and soft tissue do not. */
const envejecer = (k, edad) =>
  ORGANOS.includes(k) || k==="corazon" || k==="higado" || k==="rinon"
    ? 1 - Math.max(0, edad-45)*0.0022 : 1;

/** What they already carry. Most people carry nothing; age brings company. */
function sortearAntecedentes(edad){
  const out=[];
  const p = 0.30 + Math.max(0, edad-28)*0.016;      // 30% at twenty, over half at fifty
  for(let i=0; i<2; i++){
    if(Math.random() > (i ? p*0.35 : p)) break;
    const pool = ANTECEDENTES.filter(a=>!out.includes(a.k) && edad >= (a.edad||18));
    if(!pool.length) break;
    out.push(pool[Math.floor(Math.random()*pool.length)].k);
  }
  return out;
}

/**
 * The three numbers the engine has always used, derived from the body instead
 * of drawn at random: how hard the subject answers a dose, what they have to
 * build with, and how badly their organs take it.
 */
export function respuesta(f){
  const ant = f.antecedentes.map(k=>ANTEC[k]);
  const mult = (campo, d) => ant.reduce((a,x)=>a*(x[campo]||1), d);
  // a leaner, younger body answers a dose harder; a big one dilutes it
  const sens = (1 + (30-f.edad)*0.0042) * Math.pow(f.contextura,-0.45)
             * Math.pow(f.altura/ALTURA_REF,-0.25) * mult("sens",1) * Math.exp(acotado(.05,2));
  // material to build with comes from what they eat and what their liver does
  const nut  = (0.92 + 0.14*Math.min(1.35,f.adiposo)) * mult("nut",1) * Math.exp(acotado(.05,2));
  // organs take it worse with age and with a history
  const frag = (1 + Math.max(0,f.edad-32)*0.0075) * mult("frag",1) * Math.exp(acotado(.05,2));
  const corte = (v,a,b) => +Math.max(a,Math.min(b,v)).toFixed(3);
  return {sens:corte(sens,.70,1.32), nutricion:corte(nut,.66,1.26), fragil:corte(frag,.74,1.34)};
}

/** How much each organ holds, before anything is done to it. */
export function reservas(f){
  const ant = f.antecedentes.map(k=>ANTEC[k]);
  const out = {};
  for(const o of ORGANOS){
    // an organ you can measure carries in proportion to its own size
    const tam = f.med[o] && PIEZA[o] ? f.med[o]/PIEZA[o].med[1] : 1;
    const edad = 1 - Math.max(0, f.edad-30)*0.0045;
    const golpe = ant.reduce((a,x)=>a*((x.org||{})[o]||1), 1);
    out[o] = +Math.max(18, 100*tam*edad*golpe*Math.exp(acotado(.07,2.2))).toFixed(1);
  }
  out.corazon *= 0.78;        // el corazon avisa menos y aguanta menos
  out.corazon = +out.corazon.toFixed(1);
  return out;
}

/** The measurement of a part on this subject, or on the reference body. */
export const baseMed = (s, k) => (s && s.fisico && s.fisico.med[k]) ||
  (PIEZA[k] && PIEZA[k].med ? PIEZA[k].med[1] : null);

/** The file in words: "mujer de 34, 1,63 m, 58 kg, contextura chica". */
export function fisicoEnPalabras(f){
  const con = f.contextura<0.93 ? "contextura chica" : f.contextura>1.08 ? "contextura grande" : "contextura mediana";
  const gra = f.adiposo<0.75 ? "muy flaco" : f.adiposo>1.3 ? "con sobrepeso" : null;
  return `${f.sexo==="m"?"varón":"mujer"} de ${f.edad}, ${(f.altura/100).toFixed(2)} m, `+
    `${f.peso} kg, ${con}${gra?", "+gra:""}`
    .replace("varón de","varón de");
}
