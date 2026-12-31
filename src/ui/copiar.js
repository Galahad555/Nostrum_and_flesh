/**
 * The whole test as plain text on the clipboard: the job, the mix and its
 * schedule, the report and the state of the lab, so a problem can be sent to
 * whoever has to look at it. It ends with the raw numbers, which is the one
 * place internal units leave the machine.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const sinMarcas = t => String(t||"").replace(/<br\s*\/?>/g,"\n").replace(/<[^>]+>/g,"")
  .replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&").replace(/[ \t]+/g," ");

function textoEncargo(c, res){
  if(!c) return ["Sin encargo."];
  const chk = res && res.length===c.cl.length ? res : null;
  return [`${c.cod} · ${c.cli||""} · categoría ${ROMANO[c.nivel||0]} · ${fmt(c.pago)}`, sinMarcas(c.txt),
    ...c.cl.map((x,i)=>`- ${chk?(chk[i][0]?"[cumple] ":"[no cumple] "):""}${sinMarcas(chk?chk[i][1]:x.txt)}`)];
}
const textoMezcla = f => f ? [sinMarcas(resumenFormula(f))] : ["Sin mezcla."];

export function textoEnsayo(){
  const s=G.sujeto, H=(s&&s.historia)||[], h=H[H.length-1];
  if(!h) return "";
  const cv=corridaVista(), hist=cv?null:G.historial[G.verHist]||{};
  const pieza=piezaVista(), u=uDia(s), f=formulaVista(), l=G.lab||{};
  const contrato = cv ? cv.contrato : hist.contrato;
  const propias = buscadas(s, pieza);
  const medidas=[], frenos=[];
  for(const [k,e] of Object.entries(h.etapa)){
    const [id,prop]=partes(k);
    if(Math.abs(e)<MEDIBLE && !propias.has(id)) continue;
    const v=lee(id,prop,e,s), p=pct(prop,e);
    medidas.push(`- ${nombreSlot(id)}, ${nomProp(prop)}: ${v}${v===p?"":` (${p})`}`);
  }
  for(const [k,d] of Object.entries(h.detalle||{})){
    const b=propias.has(slotDe(k)) && balance(k,d,h.etapa[k]||0);
    if(b) frenos.push(`- ${nombreSlot(b.id)}, ${nomProp(b.prop)}: frena ${b.limites.filter(x=>b.manda.includes(x.k)).map(x=>x.n.toLowerCase()).join(" y ")}; ${
      b.limites.map(x=>`${x.n} ${x.d}`).join(" | ")}`);
  }
  const anotado = bitacora(s, pieza, !cv, !!s.anota)
    .map(e=>`${e.tipo==="final"?"":u+" "+e.d+": "}${e.t.map(sinMarcas).join(" ")}`);
  const nota = !cv && veLimites() ? notaClinica(s, pieza) : [];
  const todo = (cv ? s.log||[] : hist.log||[]).filter(x=>x.t && !x.falta).map(x=>`${u} ${x.d} [${x.tipo}] ${sinMarcas(x.t)}`);
  const faltas = [...new Set((cv ? s.log||[] : hist.log||[]).filter(x=>x.falta).map(x=>nomCorto(x.falta)))];
  if(faltas.length) todo.unshift("Sin material para crecer: "+faltas.join(", ")+".");
  const crudo = {
    laboratorio:{etapa:l.tier, hitos:l.hitos, veterano:l.veterano, simulador:!!G.sandbox},
    formula:f, pauta:s.pauta, clausulas:contrato && contrato.cl.map(x=>[x.k,x.a]),
    sujeto:{sens:s.sens, nutricion:s.nutricion, fragil:s.fragil, reserva:s.reserva, fisico:s.fisico},
    dia:h.dia, etapa:Object.fromEntries(Object.entries(h.etapa).filter(([,v])=>v)), detalle:h.detalle
  };
  const bloque = (titulo, lineas) => [`== ${titulo} ==`, ...(lineas.length?lineas:["(nada)"]), ""];
  return [
    `NOSTRUM & FLESH · ensayo copiado el ${fCorta(G.fecha)}`, "",
    ...bloque("Laboratorio", [`${G.sandbox?"Simulador":l.veterano?"Armado completo":TIERS[l.tier||0].n} · prestigio ${G.prestigio} · expediente ${G.expediente} · caja ${fmt(G.caja)}`]),
    ...bloque("Encargo de esta prueba", textoEncargo(contrato, cv?null:hist.res)),
    ...(G.activo && (!contrato || G.activo.cod!==contrato.cod) ? bloque("Encargo activo ahora", textoEncargo(G.activo)) : []),
    ...bloque("Mezcla y pauta de esta prueba", textoMezcla(f)),
    ...bloque("Mezcla en la mesa ahora", textoMezcla(mezclaActual())),
    ...bloque("Prueba", [`${s.cultivo?"Cultivo":s.cod} · ${nombreSlot(pieza)} · ${cv?"en curso":"terminada"} · ${u} ${h.dia}`,
      s.vivo?"Sujeto vivo o tejido viable.":"El sujeto murió."]),
    ...bloque("Registro", anotado),
    ...(nota.length?bloque("Nota clínica", nota.map(sinMarcas)):[]),
    ...bloque("Medidas", medidas),
    ...bloque("Qué limita", frenos),
    ...bloque("Órganos (carga de reserva)", ORGANOS.map(o=>`- ${NOMBRE_ORG[o]}: ${h.carga[o].toFixed(0)} de ${s.reserva[o].toFixed(0)}`)),
    ...bloque("Cada detalle", todo),
    ...bloque("Datos técnicos del equipo", [JSON.stringify(crudo)])
  ].join("\n");
}

/** Clipboard first; where the page is not allowed to write it, hand over the text. */
export async function copiarEnsayo(boton){
  const texto=textoEnsayo();
  try{
    await navigator.clipboard.writeText(texto);
    boton.textContent="Copiado";
  }catch(e){
    abrirHoja("Copiar el ensayo", `<p style="margin:0 0 8px">Mantené apretado el texto, elegí todo y copialo.</p>
      <textarea class="copia" readonly rows="12">${esc(texto)}</textarea>`);
    const t=document.querySelector("#sh-b textarea"); t.focus(); t.select();
  }
}
