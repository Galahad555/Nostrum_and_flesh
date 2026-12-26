/**
 * Subjects. Where they come from, what you are allowed to know, and what a
 * treatment leaves behind.
 *
 * A subject is not consumed. They stay in the laboratory until they die, walk
 * out, or are too worn to take anything else — which makes a well prepared
 * subject the most expensive thing the clinic owns.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { nuevoSujeto } from '../engine/subject.js';
import { ORGANOS, cero } from '../data/tissues.js';
import { PROP, nombreSlot } from '../data/body.js';
import { desvios } from '../engine/subject.js';

const ORIGENES = [
  {k:"voluntario", n:"Voluntario pago", precio:170000, info:0.90, tratos:3, calor:0,
   nota:"Historia clínica completa y consentimiento firmado."},
  {k:"derivado",   n:"Derivado de clínica", precio:95000, info:0.65, tratos:3, calor:0,
   nota:"Llega con parte de los estudios hechos."},
  {k:"cedido",     n:"Cedido por el cliente", precio:0, info:0.40, tratos:1, calor:1,
   nota:"Lo pone el cliente. No elegís vos y no hay estudios previos."},
  {k:"sinpapeles", n:"Sin documentación", precio:28000, info:0.10, tratos:1, calor:4,
   nota:"Barato. No sabés nada de él y nadie va a preguntar."}
];
export const origenDe = s => ORIGENES.find(o=>o.k===s.origen) || ORIGENES[0];

export let contadorSJ = 7100;
export function nuevoCandidato(forzar){
  let o = forzar ? ORIGENES.find(x=>x.k===forzar)
                 : ORIGENES[Math.floor(Math.random()*ORIGENES.length)];
  if(o.k==="sinpapeles" && !aceptaSinPapeles()) o = ORIGENES[1];
  const s = nuevoSujeto("SJ-"+(contadorSJ++), 19+Math.floor(Math.random()*34));
  s.origen = o.k; s.precio = o.precio; s.info = o.info;
  s.usos = 0; s.firmados = o.tratos;
  // a fixer gets better people out of the same channel
  if(o.k==="sinpapeles" && tiene("gestor")){ s.info = 0.45; s.firmados = 2; }
  s.reservaOrig = {...s.reserva};
  return s;
}

/* lo que el expediente te deja ver: un rango alrededor del valor real */
export function rango(valor, info){
  const err = (1-info)*0.30;
  if(err < 0.02) return valor.toFixed(2);
  return `${(valor-err).toFixed(2)} a ${(valor+err).toFixed(2)}`;
}

/** What has already been done to them, as short lines. */
export const rasgosDe = s => desvios(s).map(d=>
  `${nombreSlot(d.id).toLowerCase()} ${PROP[d.prop].n.toLowerCase()} ${d.etapa>0?"+":""}${d.etapa}`);

/** A bigger liver and kidney filter more, so the subject takes more next time. */
export function bonoReserva(s){
  const e=(s.etapa||{});
  const et = Math.max(0, ((e["higado|tamano"]||0) + (e["rinon:i|tamano"]||0))/2);
  return 1 + et*0.12;
}
/** A denser capillary bed delivers more of every later dose. */
export function bonoEntrega(s){
  return 1 + Math.max(0,(s.etapa||{})["vasos|irrigacion"]||0)*0.08;
}
export const agotado = s => !s.vivo || s.usos>=s.firmados ||
  ORGANOS.some(o=>s.reserva[o] < 28);

/**
 * What a treatment leaves behind for good: reserve that never fully returns,
 * one more use against what they signed, and thirty days of their life.
 * The day-by-day record is NOT cleared here — the player still has to read it.
 */
export function desgastar(s){
  s.usos = (s.usos||0)+1;
  for(const o of ORGANOS)
    s.reserva[o] = Math.max(12, s.reserva[o] - (s.cargaPico[o]||0)*0.08);
  s.dias = (s.dias||0)+30;
  if(s.dias>=365){ s.dias-=365; s.edad++; }
  if(s.edad>55) s.sens *= 0.97;
}

/** Clear last time's readings so a new protocol starts from a clean chart. */
export function preparar(s){
  for(const o of ORGANOS){ s.carga[o]=0; s.cargaPico[o]=0; }
  s.crisis = []; s.dano = null; s.sint = {}; s.deficit = {};
  s.frenoAvisado = {}; s.topeAvisado = {}; s.historia = []; s.log = null;
  s.quietoAvisado = 0; s.medAnt = 0;
}

export function fichaSujeto(s, mio){
  const o = origenDe(s);
  const media = arr => Math.round(ORGANOS.reduce((a,x)=>a+arr[x],0)/ORGANOS.length);
  const res = Math.round(media(s.reserva)*bonoReserva(s));
  const orig = s.reservaOrig ? media(s.reservaOrig) : res;
  const rs = rasgosDe(s);
  return `<div class="det" style="border:0;padding:4px 0 0">
    <div class="kv"><span>Edad</span><b>${s.edad} años</b></div>
    <div class="kv"><span>Procedencia</span><b>${o.n}</b></div>
    <div class="kv"><span>Sensibilidad a la señal</span><b>×${rango(s.sens,s.info)}</b></div>
    <div class="kv"><span>Fragilidad orgánica</span><b>×${rango(s.fragil,s.info)}</b></div>
    <div class="kv"><span>Nutrición</span><b>×${rango(s.nutricion,s.info)}</b></div>
    <div class="kv"><span>Reserva media</span><b>${s.info>0.6
      ? res+" UTX"+(mio&&res<orig?` <s style="color:var(--amber)">de ${orig}</s>`:"")
      : "sin estudios"}</b></div>
    ${mio?`<div class="kv"><span>Tratamientos</span><b>${s.usos||0} de ${s.firmados} firmados</b></div>`:""}
    ${mio&&bonoEntrega(s)>1?`<div class="kv"><span>Entrega</span>
      <b class="pago">+${Math.round((bonoEntrega(s)-1)*100)}% por vascularización</b></div>`:""}
    ${rs.length?`<div class="kv"><span>Ya instalado</span><b>${rs.join(" · ")}</b></div>`:""}
  </div>`;
}

/**
 * A culture is a sample of one part in a bioreactor, run accelerated. Thirty
 * days of tissue time pass in two of calendar time, which is the whole point
 * of it — but a dish is not a body. It has no liver to poison and no second
 * part for the dose to spill into, so it cannot report either.
 *
 * A perfused chip, which is what a cultures technician sets up, carries
 * miniature organ modules, so that one can report load.
 */
export function recortarCultivo(s){
  for(const k of Object.keys(s.etapa))
    if(k.split("|")[0] !== s.cultivo) delete s.etapa[k];
  for(const k of Object.keys(s.detalle||{}))
    if(k.split("|")[0] !== s.cultivo) delete s.detalle[k];
  for(const h of s.historia){
    for(const k of Object.keys(h.etapa))
      if(k.split("|")[0] !== s.cultivo) delete h.etapa[k];
    for(const k of Object.keys(h.medidas||{}))
      if(k.split("|")[0] !== s.cultivo) delete h.medidas[k];
    h.slots = (h.slots||[]).filter(id=>id===s.cultivo);
    if(!s.chip){
      h.carga = cero(); h.dano = cero(); h.crisis = [];
      h.sumado = cero(); h.recuperado = cero(); h.prot = 0;
    }
  }
  if(!s.chip){
    s.carga = cero(); s.cargaPico = cero(); s.dano = cero(); s.crisis = []; s.sint = {};
    s.log = (s.log||[]).filter(l=>!["sintoma","crisis","muerte"].includes(l.tipo));
  }
  s.vivo = true;
}
