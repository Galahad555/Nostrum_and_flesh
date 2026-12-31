/**
 * Shared UI helpers: DOM lookup, escaping, and the glossary sheet that any
 * underlined term opens.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { ajustarHistoria } from './atras.js';

const $ = s => document.querySelector(s);
export const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
export const g = (clave, texto) => `<span class="g" onclick="verG('${clave}')">${esc(texto||(GLOS[clave]?GLOS[clave][0]:clave))}</span>`;
/**
 * Open the sheet with a title and a body. Everything that fills the sheet
 * goes through here, so the scroll always starts at the top and the close
 * rule stays in one place.
 */
export function abrirHoja(titulo, html, volver){
  $("#sh-t").textContent = titulo;
  // the sheet ends with a way out, so there is never any doubt about where the
  // box finishes and whether something else is hiding below it
  $("#sh-b").innerHTML = (volver
    ? `<div class="volver" onclick="${volver}">← volver</div>` : "") + html +
    `<div class="hoja-fin"><button class="gh" onclick="cerrarG()">Cerrar</button></div>`;
  $("#sheet").classList.add("on");
  const pan = $("#sheet .pan"); if(pan) pan.scrollTop = 0;
  const cuerpo = $("#sh-b"); if(cuerpo){ cuerpo.scrollTop = 0; marcarHoja(); }
  ajustarHistoria();
}

/** Says "hay más abajo" only while there is, so a full sheet never pretends. */
export function marcarHoja(){
  const c = $("#sh-b"), pan = $("#sheet .pan"); if(!c || !pan) return;
  const mas = c.scrollHeight - c.clientHeight - c.scrollTop > 6;
  pan.classList.toggle("mas", mas);
}
export function verG(k){ const e=GLOS[k]; if(!e) return; abrirHoja(e[0], e[1]); }

/**
 * Close only on the backdrop or the cross.
 *
 * Not "anything outside .pan": a click inside the sheet often replaces the
 * sheet's own contents, which detaches the clicked node before this runs, and
 * closest() on a detached node finds nothing. Testing for the backdrop
 * directly cannot be fooled that way.
 */
export function cerrarG(ev){
  if(ev && ev.target.id!=="sheet" && !ev.target.classList.contains("x")) return;
  $("#sheet").classList.remove("on");
  ajustarHistoria();
}

/** Tabs as a grid: every one always on screen, none hidden to the side. */
/* ----------------------------------------------------------------------
   The shapes every screen is made of. They were written out by hand about a
   hundred times, which is why changing how a readout row looks used to mean a
   hundred edits. New code goes through these.
   ---------------------------------------------------------------------- */

/** A labelled value: the row that makes up every readout in the game. */
export const kv = (n, v, attrs) =>
  `<div class="kv"${attrs?" "+attrs:""}><span>${n}</span><b>${v}</b></div>`;

/** A titled block. `der` is the small text on the right of the heading. */
export const card = (titulo, cuerpo, der, cls) =>
  `<div class="card${cls?" "+cls:""}"><h3>${titulo}${der?`<span>${der}</span>`:""}</h3>`+
  `<div>${cuerpo}</div></div>`;

/** A note under something, in small type; `mal` paints it as a warning. */
export const leyenda = (txt, mal) => `<div class="leyenda${mal?" mal":""}">${txt}</div>`;

export const solapas = (lista, actual, accion, cols) =>
  `<div class="rowtab" style="grid-template-columns:${cols?`repeat(${cols},1fr)`:`repeat(${lista.length},auto)`}">${
    lista.map(([k,n])=>`<button class="tb ${actual===k?"on":""}" onclick="${accion.replace("$k",k)}">${n}</button>`).join("")}</div>`;

/** Banners across the top of the handset; a tap or a few seconds clears one. */
export function mostrarAviso(n){
  let caja=document.getElementById("avisos");
  if(!caja){ caja=document.createElement("div"); caja.id="avisos"; document.body.appendChild(caja); }
  const d=document.createElement("button");
  d.className="aviso-emergente t-"+n.tono;
  d.innerHTML=`<b>${esc(n.asunto)}</b><span>${esc(n.cuerpo)}</span>`;
  d.onclick=()=>d.remove();
  caja.appendChild(d);
  while(caja.children.length>3) caja.firstChild.remove();
  setTimeout(()=>d.remove(), 4000);
}
