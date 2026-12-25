/**
 * Subject sourcing. What you are allowed to know about a candidate depends
 * on where they came from and on whether a physiologist reads the file.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { nuevoSujeto } from '../engine/subject.js';

const ORIGENES = [
  {k:"voluntario", n:"Voluntario pago", precio:170000, info:0.90,
   nota:"Historia clínica completa y consentimiento firmado."},
  {k:"derivado",   n:"Derivado de clínica", precio:95000, info:0.65,
   nota:"Llega con parte de los estudios hechos."},
  {k:"cedido",     n:"Cedido por el cliente", precio:0, info:0.40,
   nota:"Lo pone el cliente. No elegís vos y no hay estudios previos."},
  {k:"sinpapeles", n:"Sin documentación", precio:28000, info:0.10,
   nota:"Barato. No sabés nada de él y nadie va a preguntar."}
];
export let contadorSJ = 7100;
export function nuevoCandidato(forzar){
  const o = forzar ? ORIGENES.find(x=>x.k===forzar)
                   : ORIGENES[Math.floor(Math.random()*ORIGENES.length)];
  const s = nuevoSujeto("SJ-"+(contadorSJ++), 19+Math.floor(Math.random()*34));
  s.origen = o.k; s.precio = o.precio; s.info = o.info; s.usos = 0;
  return s;
}
/* lo que el expediente te deja ver: un rango alrededor del valor real */
export function rango(valor, info){
  const err = (1-info)*0.30*precisionInfo();
  if(err < 0.02) return valor.toFixed(2);
  return `${(valor-err).toFixed(2)} a ${(valor+err).toFixed(2)}`;
}
export function fichaSujeto(s, comprado){
  const o = ORIGENES.find(x=>x.k===s.origen);
  const res = Math.round(Object.values(s.reserva).reduce((a,b)=>a+b,0)/4*bonoReserva());
  return `<div class="det" style="border:0;padding:4px 0 0">
    <div class="kv"><span>Edad</span><b>${s.edad} años</b></div>
    <div class="kv"><span>Procedencia</span><b>${o.n}</b></div>
    <div class="kv"><span>Sensibilidad a la señal</span><b>×${rango(s.sens,s.info)}</b></div>
    <div class="kv"><span>Fragilidad orgánica</span><b>×${rango(s.fragil,s.info)}</b></div>
    <div class="kv"><span>Nutrición</span><b>×${rango(s.nutricion,s.info)}</b></div>
    <div class="kv"><span>Reserva media</span><b>${
      s.info>0.6?res+" UTX":"sin estudios"}</b></div>
    ${s.usos?`<div class="kv"><span>Tratamientos previos</span>
      <b style="color:var(--amber)">${s.usos} · reserva ya gastada</b></div>`:""}
  </div>`;
}
