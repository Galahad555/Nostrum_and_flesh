/**
 * Saved formulas: a named snapshot of a whole protocol, ready to reload.
 *
 * Sheets instead of prompt(): the game often runs inside an embedded page,
 * where prompt() silently does nothing.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/** Everything the bench holds. Zeros are dropped: they are most of the list. */
export function mezclaActual(){
  return {partes:Object.fromEntries(Object.entries(G.partes).filter(([,d])=>d>0)),
          ph:G.ph, via:G.via, guia:G.guia,
          usaGuia:G.usaGuia, tomas:G.tomas, cada:G.cada, dosis:G.dosis};
}
/** The formula behind the report on screen, if it kept one. */
export const formulaVista = () => {
  const c=corridaVista();
  return c ? c.formula : (G.historial[G.verHist]||{}).formula;
};
let porGuardar = null;

/** Ask for a name. `f` is the bench by default, or the formula of a report. */
export function pedirNombre(f){
  porGuardar = f || mezclaActual();
  const base=cortoSlot(porGuardar.guia); let n=1;
  while(G.formulas.some(x=>x.nombre===base+" "+n)) n++;
  abrirHoja("Guardar fórmula", `
    <p style="margin:0 0 8px">${resumenFormula(porGuardar)}</p>
    <input id="f-nombre" class="busca" maxlength="32" aria-label="Nombre de la fórmula" value="${esc(base+" "+n)}"
      onkeydown="if(event.key==='Enter')guardarFormula()">
    <div class="leyenda">Si repetís un nombre, reemplaza a la que ya estaba.</div>
    <button class="go" style="margin-top:8px" onclick="guardarFormula()">Guardar</button>`);
}
export function guardarFormula(){
  const nombre=$("#f-nombre").value.trim();
  if(!nombre || !porGuardar) return;
  const f={...porGuardar, partes:{...porGuardar.partes}, nombre, fecha:fCorta(G.fecha)};
  const i=G.formulas.findIndex(x=>x.nombre===nombre);
  if(i>=0) G.formulas[i]=f; else G.formulas.unshift(f);
  porGuardar=null;
  guardar(); if(G.app==="s-banco") renderBanco();
  verFormulas();
}
export function resumenFormula(f){
  const rx=Object.entries(f.partes).filter(([k,d])=>d>0&&CAT[k]).map(([k,d])=>`${esc(CAT[k].n)} ${d.toFixed(1)}`);
  return `${rx.join(", ")||"Vaso vacío"}.<br>${esc(nombreSlot(f.guia))} · ${VIAS[f.via].n.toLowerCase()}${f.usaGuia?" con guía":""}
    · ${f.tomas}×${f.dosis.toFixed(2)} DP cada ${f.cada===1?"día":f.cada+" días"} · pH ${f.ph.toFixed(1)}`;
}
export function verFormulas(){
  abrirHoja("Fórmulas guardadas", G.formulas.length ? G.formulas.map((f,i)=>{
    const falta=Object.keys(f.partes).filter(k=>f.partes[k]>0 && !(CAT[k]&&disponible(k)));
    return `<div class="formula"><b>${esc(f.nombre)}</b>
      <p>${resumenFormula(f)}</p>
      ${falta.length?`<div class="warn bad">No conseguís: ${falta.map(k=>CAT[k]?CAT[k].n:k).join(", ")}.</div>`:""}
      <div class="par"><button class="gh" onclick="cargarFormula(${i})" ${falta.length?"disabled":""}>Cargar</button>
        <button class="gh" onclick="borrarFormula(${i})">Borrar</button></div></div>`; }).join("")
    : `<p style="margin:0">Todavía no guardaste ninguna. Se guardan desde la Mesa o desde el informe de una prueba.</p>`);
}
export function ponerFormula(f){
  if(!f) return;
  Object.assign(G,{partes:{...Object.fromEntries(Object.keys(CAT).map(k=>[k,0])), ...f.partes},
    ph:f.ph, via:f.via, guia:f.guia, usaGuia:f.usaGuia, tomas:f.tomas, cada:f.cada, dosis:f.dosis});
  $("#sheet").classList.remove("on");
  guardar(); ir("s-banco");
}
export function cargarFormula(i){ ponerFormula(G.formulas[i]); }
export function borrarFormula(i){
  G.formulas.splice(i,1); guardar(); if(G.app==="s-banco") renderBanco(); verFormulas();
}
/** The two buttons, wherever a formula can be kept or brought back. */
export const botonesFormula = () => `<div class="par">
  <button class="gh" onclick="pedirNombre()" ${enVaso().length?"":"disabled"}>Guardar fórmula</button>
  <button class="gh" onclick="verFormulas()">Mis fórmulas · ${G.formulas.length}</button></div>`;
