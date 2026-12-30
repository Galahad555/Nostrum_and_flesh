/**
 * Turno: the day's one screen. What needs a decision comes first, then the
 * people and the rooms, then what tomorrow holds, then closing the day.
 * Assigning tasks to staff comes later; for now the payroll is only shown.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */


/** Days until the next rent is charged, the first of the month. */
const diasHastaAlquiler = () => {
  for(let n=1; n<=40; n++) if(sumarDias(G.fecha, n).d===1) return n;
  return 0;
};

export function renderTurno(){
  if(G.sandbox){ $("#s-turno").innerHTML=card("Turno", leyenda("En el laboratorio libre los días no corren.")); return; }
  const pend = pendientes(), bloqueado = pend.length>0, dias = diasHastaAlquiler();
  $("#s-turno").innerHTML = `
    ${bloqueado ? card("Para decidir", pend.map(c=>`<div class="run espera" onclick="abrirPrueba(${c.id})">
        <div class="sh"><b>${esc(nombrePrueba(c))}</b><span>decidir</span></div></div>`).join(""),
        String(pend.length)) : ""}
    ${card("Gente", G.plantel.length
        ? G.plantel.map(e=>kv(esc(e.nombre), `${nombreRol(e.rol)} · nivel ${nivel(e)}`)).join("")
        : leyenda("Nadie en el plantel todavía."))}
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
