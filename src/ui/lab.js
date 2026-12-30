/**
 * The Laboratorio app: where the campaign stands, what is next, and the button
 * that installs what has been earned.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const cifra = (h, n) => h.pide==="ingresos" ? fmt(n) : String(n);

/** What installing it gets you, in words. */
function premio(h){
  const a=h.abre, partes=[];
  if(a.paquete) partes.push(`Reactivos: ${PAQUETES[a.paquete].map(k=>CAT[k].n).join(", ")}`);
  if(a.bancada) partes.push("Una bancada de cultivo más");
  if(a.camilla) partes.push("Una camilla más");
  if(a.contactos) partes.push(`${a.contactos} encargo más en el tablero`);
  if(a.plantel) partes.push(`Un lugar más en el plantel`);
  if(a.caja) partes.push(`Un aporte de ${fmt(a.caja)} a la caja`);
  if(a.helix) partes.push("Cerrar la historia con Helix");
  if(a.final) partes.push("El final");
  return partes.join(" · ") || "Nada más que la historia";
}

function tarjetaHito(h){
  const p=progreso(h), caro=h.costo>G.caja;
  const botones = !p.cumple ? "" : h.abre.helix
    ? `<div class="par"><button class="pick on" ${caro?"disabled":""} onclick="instalar('${h.k}','absorber')">Comprarlos · ${fmt(h.costo)}</button>
       <button class="pick on" ${caro?"disabled":""} onclick="instalar('${h.k}','quebrar')">Hundirlos · ${fmt(h.costo)}</button></div>`
    : `<button class="go" ${caro?"disabled":""} onclick="instalar('${h.k}')">${
        h.costo?`Instalar · ${fmt(h.costo)}`:"Instalar · sin costo"}</button>`;
  return card(h.n, `
    <p style="margin:0 0 6px;font-size:12.5px">${h.porque}</p>
    ${p.hecho?"":`${kv(`${cifra(h,p.va)} de ${cifra(h,p.de)}`, p.unidad)}
      ${barrita(p.va,p.de)}`}
    ${leyenda(premio(h))}
    ${p.cumple&&caro?leyenda("Todavía no te alcanza la plata.",true):""}
    ${botones}`, p.hecho?"instalado":h.costo?fmt(h.costo):"", "hito");
}

export function instalar(k, bando){
  if(!reclamar(k, bando)) return;
  guardar(); renderLab(); renderBanco(); pintarBarra(); renderDock(); window.scrollTo(0,0);
}

/** The whole ladder, every tier and every milestone, with where the player stands. */
function mapaCampana(l){
  const hechos=l.hitos.length, total=HITOS.length;
  return card("Mapa de la campaña", `
    <p style="margin:0 0 8px;font-size:12.5px">Cada etapa se abre cuando instalás todos sus hitos.
      Hasta ahora: ${hechos} de ${total}.</p>
    ${TIERS.map((t,i)=>{
      const estado = i<l.tier ? "lista" : i===l.tier ? "en curso" : "cerrada";
      return `<div class="etapa ${estado}"><b>${t.n}</b><span>${t.acto} · ${estado}</span>
        ${hitosDe(i).map(h=>`<div class="kvl"><i>${l.hitos.includes(h.k)?"✓":"·"}</i>${esc(h.n)}
          <span>${h.costo?fmt(h.costo):"sin costo"}</span></div>`).join("")}
      </div>`}).join("")}`, `${hechos}/${total}`);
}

/** The scripted step, or the next milestone when the written opening is done. */
function queSigue(l){
  const g=guionActivo();
  if(g){
    const j=TRABAJOS.find(x=>x.k===g.trabajo);
    return card("Qué sigue", `<p style="margin:0;font-size:12.5px">Primer encargo, de ${esc(g.de)}:
      <b>${esc(j?j.cli:"")}</b>. Está en la pantalla Encargos.</p>`, "guion");
  }
  return "";
}

export function renderLab(){
  const l=G.lab, el=$("#s-lab");
  if(!l || l.veterano){
    el.innerHTML=card("Campaña", leyenda(`Esta partida es anterior a la campaña, así que tiene todo
      desbloqueado. Para jugarla desde el sótano, borrá la partida en Oficina, Partida.`));
    return pintarBarra();
  }
  const t=TIERS[l.tier];
  el.innerHTML=`
  ${card(t.n, `${kv(`Laboratorio en Detroit`, l.nombre?esc(l.nombre):"sin nombre")}
    <button class="gh" onclick="pedirApodo()">${l.nombre?"Cambiar cómo te dicen":"Decir cómo te dicen"}</button>
    ${l.final?`<div class="stamp ${l.final==="sotano"?"":"ok"}">${FINALES[l.final][0]}</div>`:""}`, t.acto)}
  ${queSigue(l)}
  ${hitosDe(l.tier).map(tarjetaHito).join("")}
  ${l.tier<5?leyenda(`Cuando estén instalados los ${hitosDe(l.tier).length}, el laboratorio pasa a
    ser «${TIERS[l.tier+1].n}».`):""}
  ${objetosDe(l)}
  ${cuaderno(l)}
  ${mapaCampana(l)}
  ${l.hitos.length?card("Ya instalado", l.hitos.map(k=>{const h=HITOS.find(x=>x.k===k);
    return kv(h.n, TIERS[h.tier].n);}).join(""), String(l.hitos.length)):""}`;
  pintarBarra();
}
export function pedirApodo(){
  abrirHoja("Cómo te dicen", `<input id="lab-nombre" class="campo" maxlength="18" value="${esc(G.lab.nombre)}">
    <button class="go" style="margin-top:8px" onclick="ponerApodo()">Listo</button>`);
}
export function ponerApodo(){
  G.lab.nombre=$("#lab-nombre").value.trim(); cerrarG(); guardar(); renderLab();
}

/** What each milestone leaves in the lab, in the order a player walks it. */
const OBJETOS = {
  "primer-cliente":"Pizarra con la primera entrega",
  "mesa-propia":"Mesa de cultivo propia",
  "sin-bajas":"Cámara de cultivo con registro",
  "clientela":"Recepción con agenda",
  "trabajo-serio":"Segunda bancada de bioseguridad",
  "caja-fuerte":"Caja fuerte",
  "nombre":"Placa en la puerta",
  "vuelve":"Heladera de reactivos",
  "limpio":"Cabina de flujo laminar",
  "fino":"Microscopio de precisión",
  "perfil-bajo":"Acceso por el depósito",
  "volumen":"Depósito de cadena de frío",
  "cima":"Sala de quirófano",
  "trayectoria":"Archivo de sujetos",
  "helix":"Contrato firmado con Helix",
  "cierre":"Puerta blindada"
};
/** The lab as a room: every object the campaign has given it, lit or dark. */
export function objetosDe(l){
  const sala = HITOS.filter(h=>h.tier<=l.tier).map(h=>{
    const hecho=l.hitos.includes(h.k);
    return `<div class="obj${hecho?" on":""}"><b>${hecho?OBJETOS[h.k]:"Sin instalar"}</b>
      <span>${hecho?TIERS[h.tier].n:esc(h.n)}</span></div>`;
  }).join("");
  return card("En el laboratorio", `<div class="sala">${sala}</div>
    <div class="leyenda">Cada hito instalado pone su objeto en la sala.</div>`);
}
/** The delivery's close: what it paid, and what the lab is waiting for next. */
export function cierreEntrega(c){
  const l=G.lab, p=l&&!l.veterano&&!todoAbierto()?proximo():null;
  const cifra=(h,n)=>h.pide==="ingresos"?fmt(n):n;
  let bloque="<div class=\"leyenda\">Esta etapa ya está completa.</div>";
  if(p){
    const q=progreso(p), lista=porReclamar();
    bloque=kv("Próximo", esc(p.n))+`<div class="kv"><span>Avance</span>
      <b>${cifra(p,q.va)} de ${cifra(p,q.de)}</b></div>${barrita(q.va,q.de)}`+
      (lista.length?leyenda(`Listo para instalar: ${lista.map(h=>h.n).join(", ")}. Está en Laboratorio.`):"");
  }
  abrirHoja("Cierre de entrega", kv("Pagó", fmt(c.pago))+kv("Caja", fmt(G.caja))+
    kv("Entregas", G.hechos)+bloque);
}

/** The notebook: what the cultures have really shown, one line per reagent. */
export function cuaderno(l){
  if(l.veterano) return "";
  const usos=l.cuaderno||{}, keys=Object.keys(CAT), hechos=keys.filter(k=>usos[k]);
  const lista = hechos.length
    ? hechos.sort((a,b)=>usos[b]-usos[a]).map(k=>kv(CAT[k].n,`${usos[k]} ${usos[k]===1?"cultivo":"cultivos"}`)).join("")
    : leyenda("Todavía no anotaste nada. Cada cultivo que termina escribe acá los reactivos que usó.");
  return card("Cuaderno", lista+leyenda(`Anotados ${hechos.length} de ${keys.length}. Lo que nunca probaste
    no se sabe: no lo podés usar en encargos fijos ni en series.`), `${hechos.length}/${keys.length}`);
}
