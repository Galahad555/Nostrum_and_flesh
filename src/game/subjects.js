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
import { PROP, PIEZAS, nombreSlot, pct, enReal } from '../data/body.js';
import { ANTEC, fisicoEnPalabras } from '../data/physique.js';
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
  `${nombreSlot(d.id).toLowerCase()} ${PROP[d.prop].n.toLowerCase()} ${pct(d.prop,d.etapa)}`);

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
  s.crisis = []; s.dano = null; s.sint = {}; s.deficit = {}; s.fuente = {};
  s.frenoAvisado = {}; s.topeAvisado = {}; s.historia = []; s.log = null;
  s.quietoAvisado = 0; s.medAnt = 0;
}

/**
 * What the file says about them. The three multipliers are still there, but
 * they are no longer the whole person: a subject is a body, and what you are
 * buying is that body — how tall, how built, how old, and what it is already
 * carrying. A file you did not pay for does not tell you the half of it.
 */
export function fichaSujeto(s, mio){
  const o = origenDe(s);
  const media = arr => Math.round(ORGANOS.reduce((a,x)=>a+arr[x],0)/ORGANOS.length);
  const res = Math.round(media(s.reserva)*bonoReserva(s));
  const orig = s.reservaOrig ? media(s.reservaOrig) : res;
  const rs = rasgosDe(s);
  const dato=(n,v)=>`<div><i>${n}</i><b>${v}</b></div>`;
  return `${s.fisico?`<div class="leyenda" style="margin:0 0 5px">${fisicoEnPalabras(s.fisico)}.
    <span class="g" onclick="event.stopPropagation();verMedidas('${s.cod}')">Ver sus medidas</span></div>
    ${antecedentesEn(s)}`:""}
  <div class="fs">
    ${dato("Sensibilidad","×"+rango(s.sens,s.info))}
    ${dato("Fragilidad","×"+rango(s.fragil,s.info))}
    ${dato("Nutrición","×"+rango(s.nutricion,s.info))}
    ${dato("Reserva media", s.info>0.6
      ? res+" UTX"+(mio&&res<orig?` <span class="u">de ${orig}</span>`:"") : "sin estudios")}
    ${mio?dato("Tratamientos",`${s.usos||0} de ${s.firmados}`):dato("Acepta",`${s.firmados} ${s.firmados===1?"tratamiento":"tratamientos"}`)}
    ${mio&&bonoEntrega(s)>1?dato("Entrega",`+${Math.round((bonoEntrega(s)-1)*100)}%`):""}
  </div>
  ${rs.length?`<div class="leyenda" style="margin-top:5px">Ya tiene: ${rs.join(" · ")}</div>`:""}`;
}

/**
 * What they are already carrying. A complete file names it; a cheap one says
 * there is something and leaves you guessing; no papers say nothing at all.
 */
export function antecedentesEn(s){
  const a=(s.fisico||{}).antecedentes||[];
  if(!a.length) return s.info>=0.6
    ? `<div class="leyenda" style="margin:0 0 5px">Sin antecedentes.</div>` : "";
  if(s.info<0.35) return `<div class="leyenda mal" style="margin:0 0 5px">Sin estudios: lo que traiga encima
    lo vas a descubrir tratándolo.</div>`;
  if(s.info<0.6) return `<div class="leyenda mal" style="margin:0 0 5px">${a.length===1
    ? "Algo tiene, pero el parte no dice qué" : `Tiene ${a.length} antecedentes y el parte no los detalla`}.</div>`;
  return `<div class="leyenda mal" style="margin:0 0 5px">${a.map(k=>
    `<b>${ANTEC[k].n}</b>: ${ANTEC[k].d}`).join(" ")}</div>`;
}

/** Their own measurements, against the reference body every figure is quoted in. */
export function verMedidas(cod){
  const s = (G.sujetos||[]).find(x=>x.cod===cod) || (G.candidatos||[]).find(x=>x.cod===cod)
    || (G.sujeto && G.sujeto.cod===cod ? G.sujeto : null);
  if(!s || !s.fisico) return;
  const f=s.fisico;
  const fila = p => { const mio=f.med[p.k], ref=p.med[1], d=(mio/ref-1)*100;
    return `<tr><td><span class="g">${p.c||p.n}</span><i>${p.med[0]}</i></td>
      <td>${mio.toFixed(p.med[2]==="mm"?1:1)} ${p.med[2]}</td>
      <td class="${d>2?"up":d<-2?"dn":""}">${Math.abs(d)<1?"igual":(d>0?"+":"−")+Math.abs(d).toFixed(0)+"%"}</td></tr>`; };
  abrirHoja(`${s.cod} · medidas`, `
    <p style="margin:0 0 8px">${fisicoEnPalabras(f)}. Todo lo que se mide en este cuerpo sale de ahí:
      los largos siguen a la altura, los contornos a la contextura y a la grasa, los órganos a las dos.
      La última columna es contra el cuerpo de referencia, que es en el que están escritos los encargos
      y el vademécum.</p>
    <table class="izq alcance"><tr><th>Pieza</th><th>Mide</th><th>vs. ref.</th></tr>
      ${PIEZAS.filter(p=>p.med).map(fila).join("")}</table>
    <div class="leyenda">Un encargo que pide un 12% más de tamaño pide un 12% de <b>esta</b> pieza,
      así que en centímetros cada sujeto da un número distinto.</div>`);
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
  for(const k of Object.keys(s.fuente||{}))
    if(k.split("|")[0] !== s.cultivo) delete s.fuente[k];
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
    s.log = (s.log||[]).filter(l=>!["sintoma","crisis","muerte"].includes(l.tipo)
      // nor can the dish say anything about a part that was never in it
      && [l.id,l.falta,l.freno].every(x=>!x || x===s.cultivo));
  }
  s.vivo = true;
}
