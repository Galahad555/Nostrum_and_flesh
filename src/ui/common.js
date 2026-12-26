/**
 * Shared UI helpers: DOM lookup, escaping, and the glossary sheet that any
 * underlined term opens.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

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
  $("#sh-b").innerHTML = (volver
    ? `<div class="volver" onclick="${volver}">← volver</div>` : "") + html;
  $("#sheet").classList.add("on");
  const pan = $("#sheet .pan"); if(pan) pan.scrollTop = 0;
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
}

/** Tabs as a grid: every one always on screen, none hidden to the side. */
export const solapas = (lista, actual, accion, cols) =>
  `<div class="rowtab" style="grid-template-columns:${cols?`repeat(${cols},1fr)`:`repeat(${lista.length},auto)`}">${
    lista.map(([k,n])=>`<button class="tb ${actual===k?"on":""}" onclick="${accion.replace("$k",k)}">${n}</button>`).join("")}</div>`;
