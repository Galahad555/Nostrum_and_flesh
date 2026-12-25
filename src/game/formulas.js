/**
 * Saved formulas: a named snapshot of a whole protocol, ready to reload.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

function mezclaActual(){
  return {partes:{...G.partes}, ph:G.ph, via:G.via, guia:G.guia,
          usaGuia:G.usaGuia, tomas:G.tomas, cada:G.cada, dosis:G.dosis};
}
export function guardarFormula(){
  const n=prompt("Nombre de la fórmula:", "Protocolo "+(G.formulas.length+1));
  if(!n) return;
  G.formulas.push({nombre:n, ...mezclaActual(), fecha:fCorta(G.fecha)});
  guardar(); renderBanco();
}
export function cargarFormula(i){
  const f=G.formulas[i];
  Object.assign(G,{partes:{...f.partes}, ph:f.ph, via:f.via, guia:f.guia,
    usaGuia:f.usaGuia, tomas:f.tomas, cada:f.cada, dosis:f.dosis});
  guardar(); renderBanco();
}
export function borrarFormula(i){ G.formulas.splice(i,1); guardar(); renderBanco(); }
