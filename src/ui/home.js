/**
 * The handset: a home screen of apps, the dock, and the two services the
 * company terminal ships with — mail and transfers.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* Pixel glyphs, drawn as strings so they stay editable. */
const G_ICONOS = {
 correo:   ["..........","##########","#........#","##......##","#.##..##.#","#...##...#","#........#","#........#","##########",".........."],
 casos:    ["..####....",".#....#...",".######...",".#....#...",".#.###.#..",".#....#...",".#.###.#..",".#....#...",".######...",".........."],
 mesa:     ["..#....#..","..#....#..","..#....#..","..##..##..","...####...","...#..#...","...####...","..######..","..######..",".........."],
 sujetos:  ["...####...","..######..","..######..","...####...","..######..","##########","##########","##.####.##","..#....#..","..#....#.."],
 corridas: [".#......#.",".#......#.",".##....##.","..#....#..","..#.##.#..","..#.##.#..",".##.##.##.",".#.####.#.",".########.",".........."],
 informe:  [".#........",".#........",".#....##..",".#....##..",".#.##.##..",".#.##.##..",".#.##.##.#",".#.##.##.#",".#########",".........."],
 oficina:  ["##########","#.#....#.#","##########","#.#....#.#","##########","#.#....#.#","##########","#..####..#","#..####..#","##########"],
 plata:    ["..........","##########","#........#","#..####..#","#.#....#.#","#.#....#.#","#..####..#","#........#","##########",".........."],
 libre:    ["...####...","....##....","....##....","...####...","..######..",".##.##.##.","##########",".########.","..######..","....##...."]
};
const icono = (k,cls) => {
  const g=G_ICONOS[k]||G_ICONOS.casos;
  return `<svg class="${cls||"ico"}" viewBox="0 0 10 10" shape-rendering="crispEdges" fill="currentColor">`+
    g.map((fila,y)=>[...fila].map((c,x)=>c==="#"
      ?`<rect x="${x}" y="${y}" width="1" height="1"/>`:"").join("")).join("")+`</svg>`;
};

/** Every app, in the order they sit on the screen. */
export const APPS = [
 {id:"s-correo",   k:"correo",   n:"Correo",   d:"Lo que manda Operaciones"},
 {id:"s-exp",      k:"casos",    n:"Casos",    d:"Encargos y expediente activo"},
 {id:"s-banco",    k:"mesa",     n:"Mesa",     d:"Formular y poner a correr"},
 {id:"s-suj",      k:"sujetos",  n:"Sujetos",  d:"Quién hay y quién se consigue"},
 {id:"s-corridas", k:"corridas", n:"Corridas", d:"Lo que está en curso ahora"},
 {id:"s-inf",      k:"informe",  n:"Informe",  d:"Día por día de una corrida"},
 {id:"s-ofi",      k:"oficina",  n:"Oficina",  d:"Plantel, reputación, instalaciones"},
 {id:"s-plata",    k:"plata",    n:"Transfer.",d:"Saldo y movimientos"}
];
const APP = Object.fromEntries(APPS.map(a=>[a.id,a]));

/** The number on an app's corner. */
export function insignia(id){
  if(id==="s-correo")   return sinLeer();
  if(id==="s-corridas") return pendientes().length;
  if(id==="s-exp")      return G.activo ? 0 : (G.ofertas||[]).length;
  if(id==="s-inf")      return G.ultimoFin ? 1 : 0;
  return 0;
}

export function renderInicio(){
  const ap = G.corridas.length;
  $("#s-inicio").innerHTML=`
  <div class="escritorio">
    <div class="reloj"><b>${fFecha(G.fecha)}</b>
      <span>${G.sandbox?"laboratorio libre":"NF·LabOS · terminal de servicio"}</span></div>
    <div class="rejilla">
      ${APPS.map(a=>{const n=insignia(a.id);
        return `<button class="app" onclick="ir('${a.id}')">
          ${icono(a.k)}<b>${a.n}</b>${n?`<s>${n}</s>`:""}</button>`}).join("")}
    </div>
    ${G.sandbox?"":`<div class="tiempo">
      <button class="go" onclick="avanzarDia();renderInicio()"
        ${pendientes().length?"disabled":""}>Pasar un día</button>
      <button class="go seco" onclick="avanzarHasta();renderInicio()"
        ${pendientes().length?"disabled":""}>Dejar correr hasta que pase algo</button>
      <div class="leyenda" style="margin:6px 0 0">${
        pendientes().length ? "Hay una decisión esperando en Corridas. El tiempo no avanza hasta que la resuelvas."
        : ap ? `${ap} ${ap===1?"corrida en curso":"corridas en curso"}. Mientras el tiempo pasa, podés poner otra cosa a correr.`
        : "No hay nada corriendo. Los días pasan igual, y el alquiler también."}</div>
    </div>`}
    <div class="sello"><b>NF · unidad ${String(2200+G.hechos*7).slice(0,4)}</b>
      Propiedad de la empresa · no extraviar<br>Sin señal · sin mensajería · sin registro</div>
  </div>`;
  pintarBarra();
}

export function renderDock(){
  $("#dock").innerHTML = G.app==="s-inicio"
    ? `<button class="casa" onclick="ir('s-inicio')">${icono("corridas","ico-s")}<span>NOSTRUM &amp; FLESH</span></button>`
    : `<button class="casa" onclick="ir('s-inicio')">◀ Inicio</button>
       <span class="appnom">${APP[G.app]?APP[G.app].n:""}</span>
       ${G.app!=="s-corridas"&&pendientes().length
         ? `<button class="alerta" onclick="ir('s-corridas')">${pendientes().length} esperando</button>`:""}`;
}

export function pintarBarra(){
  $("#b-fecha").textContent = G.sandbox ? "LIBRE" : fCorta(G.fecha);
  $("#h-caja").textContent = G.sandbox ? "—" : fmt(G.caja);
  $("#h-prest").textContent = G.prestigio;
  $("#h-exp").textContent = G.expediente;
  $("#h-rep").style.display = G.sandbox?"none":"";
  $("#h-exp").style.color = G.expediente>=40?"#ffb4ae":"";
  $("#h-corr").textContent = G.corridas.length ? G.corridas.length+" EN CURSO" : "";
  const a = APP[G.app];
  $("#h-titulo").textContent = a ? a.n.toUpperCase() : "NOSTRUM & FLESH";
  $("#h-sub").textContent = a ? a.d : "LabOS 2030";
}

/* ---------- correo ---------- */
export function renderCorreo(){
  $("#s-correo").innerHTML = G.correo.length ? G.correo.map(m=>`
    <div class="card msg ${m.leido?"":"nuevo"} t-${m.tono}" onclick="abrirMsg(${m.id})">
      <h3>${esc(m.asunto)} <span>${m.fecha}</span></h3><div>
      <div class="de">${esc(m.de)}</div>
      <p style="margin:0;font-size:12px;color:var(--dim)">${
        m.abierto ? esc(m.cuerpo).replace(/\n/g,"<br>")
                  : esc(m.cuerpo.split("\n")[0].slice(0,110))+(m.cuerpo.length>110?"…":"")}</p>
    </div></div>`).join("")
    : `<div class="empty">La bandeja está vacía.</div>`;
  pintarBarra();
}
export function abrirMsg(id){
  const m=G.correo.find(x=>x.id===id); if(!m) return;
  m.leido=true; m.abierto=!m.abierto;
  guardar(); renderCorreo(); renderDock();
}

/* ---------- transferencias ---------- */
export function renderPlata(){
  const mes = gastoMensual();
  $("#s-plata").innerHTML=`
  <div class="card"><h3>Saldo <span>${fCorta(G.fecha)}</span></h3><div>
    <div class="saldo ${G.caja<0?"rojo":""}">${fmt(G.caja)}</div>
    <div class="kv"><span>Compromiso mensual</span><b>${fmt(mes)}</b></div>
    <div class="kv"><span>Meses que aguanta</span><b>${G.caja<=0?"ninguno"
      :Math.floor(G.caja/mes)+" y monedas"}</b></div>
    <div class="leyenda">Alquiler y sueldos se debitan el día 1. No hay aviso previo y no hay prórroga.</div>
  </div></div>
  <div class="card"><h3>Movimientos <span>${G.movs.length}</span></h3><div>
    ${G.movs.length?`<table class="cmp"><tr><th>Fecha</th><th>Concepto</th><th>Monto</th></tr>
      ${G.movs.slice(0,40).map(m=>`<tr><td>${m.fecha}</td><td style="text-align:left">${esc(m.concepto)}</td>
        <td class="${m.monto<0?"up":"dn"}">${m.monto<0?"−":"+"}${fmt(Math.abs(m.monto)).slice(1)}</td></tr>`).join("")}
      </table>`:`<div class="empty" style="padding:12px">Sin movimientos.</div>`}
  </div></div>`;
  pintarBarra();
}

/* ---------- corridas ---------- */
export function renderCorridas(){
  const hay=G.corridas.length;
  $("#s-corridas").innerHTML=`
  ${pendientes().map(c=>tarjetaEventoDe(c)).join("")}
  <div class="card"><h3>En curso <span>${hay}</span></h3><div>
    ${hay?G.corridas.map(c=>{const pct=Math.round(avance(c)*100);
      return `<div class="run ${c.evento?"espera":""}" onclick="verRun(${c.id});ir('s-inf')">
        <div class="sh"><b>${esc(c.s.cod)}</b>
          <span>${c.tipo==="cultivo"?"cultivo":"sujeto"}</span></div>
        <div class="kv"><span>${unidad(c)} ${Math.floor(c.opc.estado.hora/24)} de ${c.total}</span>
          <b>${c.evento?'<span class="baja">espera decisión</span>':pct+"%"}</b></div>
        <div class="bar"><i class="${c.evento?"max":""}" style="width:${pct}%"></i></div>
        <div class="leyenda" style="margin:3px 0 0">${esc(cortoSlot(c.pieza))} ·
          ${c.dias.length} tomas de ${c.dosis.toFixed(2)} DP${
          c.contrato?" · "+c.contrato.cod:""}</div>
      </div>`}).join("")
    :`<div class="empty" style="padding:14px">No hay nada corriendo.</div>`}
  </div></div>
  <div class="card"><h3>Capacidad</h3><div>
    <div class="kv"><span>Bancadas de cultivo</span>
      <b>${corridasDe("cultivo").length} de ${G.bancadas} ocupadas</b></div>
    <div class="kv"><span>Camillas</span>
      <b>${corridasDe("real").length} de ${G.camillas} ocupadas</b></div>
    <div class="leyenda">Cada cultivo ocupa una bancada y cada sujeto una camilla, desde que arranca
      hasta que termina. Se compran más en Oficina.</div>
  </div></div>
  ${G.sandbox?"":`<div class="card"><h3>Tiempo</h3><div>
    <button class="go" onclick="avanzarDia();renderCorridas()"
      ${pendientes().length?"disabled":""}>Pasar un día</button>
    <button class="go seco" onclick="avanzarHasta();renderCorridas()"
      ${pendientes().length?"disabled":""}>Dejar correr hasta que pase algo</button>
  </div></div>`}`;
  pintarBarra();
}
