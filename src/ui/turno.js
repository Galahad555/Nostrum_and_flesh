/**
 * Turno: the day's one screen. What needs a decision comes first, then the
 * people and their shifts, the rooms, what tomorrow holds, then closing the day.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */


/** Days until the next rent is charged, the first of the month. */
const diasHastaAlquiler = () => {
  for(let n=1; n<=40; n++) if(sumarDias(G.fecha, n).d===1) return n;
  return 0;
};

/** One person: how tired they are, and the shift they are on or can take. */
function filaTurno(e,i){
  const t=TAREAS[e.rol], c=cansancioDe(e);
  const barra="■".repeat(c)+"□".repeat(CANSANCIO_MAX-c);
  const abajo = e.tarea
    ? `<i>${t.n}: ${e.tarea.quedan===1?"falta 1 día":`faltan ${e.tarea.quedan} días`}. Deja ${t.deja}.</i>`
    : puedeTarea(e)
      ? `<button class="gh" onclick="darTarea(${i})">${t.n}</button>
         <i>${diasAccion(e,t.dias)} ${diasAccion(e,t.dias)===1?"día":"días"}, cansa ${t.cansa}, deja ${t.deja}.</i>`
      : `<i>Necesita descansar antes de otro turno. Cada día libre le saca 1.</i>`;
  return `<div class="persona"><b>${esc(e.nombre)}</b><span>${nombreRol(e.rol)} · nivel ${nivel(e)}</span>
    <span class="cans">Cansancio ${barra} ${palabraCansancio(e)}</span>${abajo}</div>`;
}

export function renderTurno(){
  if(G.sandbox){ $("#s-turno").innerHTML=card("Turno", leyenda("En el laboratorio libre los días no corren.")); return; }
  const pend = pendientes(), bloqueado = pend.length>0, dias = diasHastaAlquiler();
  $("#s-turno").innerHTML = `
    ${bloqueado ? card("Para decidir", pend.map(c=>`<div class="run espera" onclick="abrirPrueba(${c.id})">
        <div class="sh"><b>${esc(nombrePrueba(c))}</b><span>decidir</span></div></div>`).join(""),
        String(pend.length)) : ""}
    ${card("Gente", G.plantel.length
        ? G.plantel.map(filaTurno).join("")
        : leyenda("Nadie en el plantel todavía. Se contrata en Oficina."))}
    ${card("Equipo",
        kv("Bancadas libres", `${libreBancada()} de ${G.bancadas}`)+
        kv("Camillas libres", `${libreCamilla()} de ${G.camillas}`))}
    ${card("Mañana", leyenda(`Se pagan alquiler y sueldos (${fmt(gastoMensual())}) en ${dias} ${dias===1?"día":"días"}.`))}
    <div class="cerrar">
      ${bloqueado ? leyenda("Hay decisiones pendientes: resolvelas antes de cerrar el día.", true) : ""}
      <button class="go" ${bloqueado?"disabled":""} onclick="avanzarDia()">Cerrar el día</button>
      <button class="gh" ${bloqueado?"disabled":""} onclick="avanzarHasta()">Cerrar varios días</button>
    </div>`;
}
