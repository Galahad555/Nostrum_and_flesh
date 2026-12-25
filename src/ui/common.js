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
export function verG(k){ const e=GLOS[k]; if(!e) return;
  $("#sh-t").textContent=e[0]; $("#sh-b").innerHTML=e[1]; $("#sheet").classList.add("on"); }
export function cerrarG(ev){ if(ev && ev.target.closest(".pan") && !ev.target.classList.contains("x")) return;
  $("#sheet").classList.remove("on"); }
