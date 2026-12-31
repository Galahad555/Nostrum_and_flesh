/**
 * The handset: a home screen of apps, the dock, and the two services the
 * company terminal ships with — mail and transfers.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* Pixel glyphs, drawn as strings so they stay editable. */
const G_ICONOS = {
 turno:    [".########.","##########","#........#","#.##.##.##","#........#","#.##.##.##","#........#","#.##.##.##","#........#",".########."],
 correo:   ["..........","##########","#........#","##......##","#.##..##.#","#...##...#","#........#","#........#","##########",".........."],
 casos:    ["..####....",".#....#...",".######...",".#....#...",".#.###.#..",".#....#...",".#.###.#..",".#....#...",".######...",".........."],
 mesa:     ["..#....#..","..#....#..","..#....#..","..##..##..","...####...","...#..#...","...####...","..######..","..######..",".........."],
 sujetos:  ["...####...","..######..","..######..","...####...","..######..","##########","##########","##.####.##","..#....#..","..#....#.."],
  corridas: [".#......#.",".#......#.",".##....##.","..#....#..","..#.##.#..","..#.##.#..",".##.##.##.",".#.####.#.",".########.",".........."],
 informe:  [".#........",".#........",".#....##..",".#....##..",".#.##.##..",".#.##.##..",".#.##.##.#",".#.##.##.#",".#########",".........."],
 oficina:  ["##########","#.#....#.#","##########","#.#....#.#","##########","#.#....#.#","##########","#..####..#","#..####..#","##########"],
 plata:    ["..........","##########","#........#","#..####..#","#.#....#.#","#.#....#.#","#..####..#","#........#","##########",".........."],
 lab:      ["..........",".....##...","....####..","...##..##.","...##..##.","....####..",".....##...",".....##...","##########",".........."],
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
 {id:"s-turno",   k:"turno",    n:"Turno"},
 {id:"s-correo",   k:"correo",   n:"Correo"},
 {id:"s-exp",      k:"casos",    n:"Encargos"},
 {id:"s-banco",    k:"mesa",     n:"Mesa"},
 {id:"s-suj",      k:"sujetos",  n:"Sujetos"},
 {id:"s-pruebas",  k:"informe",  n:"Pruebas"},
 {id:"s-ofi",      k:"oficina",  n:"Oficina"},
 {id:"s-plata",    k:"plata",    n:"Cuenta"},
 {id:"s-lab",      k:"lab",      n:"Laboratorio"}
];
/** The report is not an app: it is a test seen from inside. */
const APP = {...Object.fromEntries(APPS.map(a=>[a.id,a])), "s-inf":{id:"s-inf", n:"Informe"}};

/** Finished tests nobody has opened yet. */
export const sinVer = () => G.historial.filter(h=>h.nuevo && h.sujeto).length;

/** The number on an app's corner. */
export function insignia(id){
  if(id==="s-correo")   return sinLeer();
  if(id==="s-pruebas")  return pendientes().length + sinVer();
  if(id==="s-lab")      return porReclamar().length;
  if(id==="s-exp")      return G.activo ? 0 : (G.ofertas||[]).length;
  return 0;
}

export function renderInicio(){
  const h=!G.sandbox && proximo(), p=h && progreso(h), l=G.lab;
  const vieja=l.veterano, tier=G.sandbox||vieja ? 3 : l.tier;
  const nombre=G.sandbox ? "Simulador" : TIERS[tier].n;
  const carta=!G.sandbox && G.correo[0];
  const cifraH=n=>h.pide==="ingresos"?fmt(n):n;
  $("#s-inicio").innerHTML=`
  <div class="escritorio">
    <div class="vista">${escena(tier, nombre)}
      <div class="placa"><b>${nombre}</b><span>${G.sandbox?"nada es real":fFecha(G.fecha)}</span></div></div>
    ${G.sandbox?"":`<div class="estado"><span>${g("prestigio","Prestigio")} ${G.prestigio}</span>
      <span>${g("expediente","Expediente")} ${G.expediente}</span></div>`}
    ${h?`<button class="meta" onclick="ir('s-lab')"><b>${p.cumple?"Listo para instalar":"Próximo"}: ${h.n}</b>
      <span>${cifraH(p.va)} de ${cifraH(p.de)}</span>${barrita(p.va,p.de)}</button>`:""}
    ${vieja&&!G.sandbox?`<button class="meta" onclick="pedirCampana()"><b>Arrancar de nuevo desde un sótano</b></button>`:""}
    <div class="rejilla">
      ${APPS.map(a=>{const n=insignia(a.id);
        return `<button class="app" onclick="ir('${a.id}')">
          ${icono(a.k)}<b>${a.n}</b>${n?`<s>${n}</s>`:""}</button>`}).join("")}
    </div>
    ${G.sandbox?"":G.corridas.length?`<div class="card ahora"><h3>En curso <span>${G.corridas.length}</span></h3><div>
      ${G.corridas.map(filaCorrida).join("")}</div></div>`
    :carta?`<button class="carta" onclick="ir('s-correo')"><b>${esc(carta.de)}</b>
      <span>${esc(carta.cuerpo)}</span></button>`:""}
    ${!G.sandbox&&(G.avisos||[]).length?`<div class="card avisos"><h3>Avisos</h3><div>
      ${G.avisos.slice(0,4).map(n=>kv(`${n.fecha.slice(0,5)} · ${esc(n.asunto)}`, "")+leyenda(esc(n.cuerpo))).join("")}</div></div>`:""}
  </div>`;
  pintarBarra();
}

/**
 * The dock. Home is always there; the time controls live here on the screens
 * where time is what you are watching, so passing a day never needs a scroll.
 */
const CON_TIEMPO = ["s-inicio","s-pruebas","s-inf"];
export function renderDock(){
  const espera = pendientes().length;
  const reloj = CON_TIEMPO.includes(G.app) && !G.sandbox;
  $("#dock").innerHTML =
    (G.app==="s-inicio" ? "" : `<button class="casa" onclick="ir('s-inicio')">Inicio</button>`)+
    (G.app==="s-inf" ? `<button class="atras" onclick="ir('s-pruebas')">◀ Pruebas</button>` : "")+
    (espera ? `<button class="alerta" onclick="irDecision()">${espera===1?"Hay que decidir":espera+" por decidir"}</button>`
      : reloj ? `<button class="dia" onclick="avanzarDia()">+1 día</button>
        <button class="dia" onclick="avanzarHasta()">${G.app==="s-inf"?"Novedad ▶▶":"Hasta que pase algo ▶▶"}</button>`
      : `<span class="appnom">${G.corridas.length ? G.corridas.length+" en curso"
          : G.app!=="s-inicio" && APP[G.app] ? APP[G.app].n : ""}</span>`);
}
/** Straight to the test that is holding the calendar. */
export function irDecision(){ const c=pendientes()[0]; if(c) abrirPrueba(c.id); }

export function pintarBarra(){
  $("#b-fecha").textContent = G.sandbox ? "SIM" : fCorta(G.fecha);
  $("#h-caja").textContent = G.sandbox ? "" : fmt(G.caja);
  $("#h-caja").className = G.caja<0 ? "rojo" : "";
  $("#h-titulo").textContent = G.app==="s-inicio"||!APP[G.app] ? "Nostrum & Flesh" : APP[G.app].n;
}

/* ---------- correo ---------- */
export function renderCorreo(){
  G.correoVisto=Math.max(G.correoVisto||0, ...G.correo.map(m=>m.id));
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
    ${kv(`Compromiso mensual`,`${fmt(mes)}`)}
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

/* ---------- pruebas ---------- */
export function abrirPrueba(id){ verRun(id); ir("s-inf"); }

/** One test in flight, in three lines. The same row on the home screen and here. */
export function filaCorrida(c){
  const u=ultimoDia(c), quedan=c.total-1-u;
  const pico=Math.max(...ORGANOS.map(o=>c.s.carga[o]/c.s.reserva[o]));
  return `<div class="run ${c.evento?"espera":""} ${G.recien===c.id?"recien":""}" onclick="abrirPrueba(${c.id})">
    <div class="sh"><b>${esc(nombrePrueba(c))}</b>
      <span>${c.evento?"decidir":G.recien===c.id?"nueva":`${unidad(c)} ${u}`}</span></div>
    <div class="bar"><i class="${c.evento?"max":""}" style="width:${Math.round(avance(c)*100)}%"></i></div>
    <div class="run-p"><span>${c.evento?esc(c.evento.t):esc(resumenCambios(c.s,1))}</span>
      <span>${c.tipo==="real"&&pico>0.05?`carga ${Math.round(pico*100)}% · `:""}${quedan?`faltan ${quedan}`:"termina"}</span></div>
  </div>`;
}

export function filaTerminada(h){
  const i=G.historial.indexOf(h), muerto=!h.sujeto.vivo;
  const nom=(h.tipo==="seco"?"Cultivo":h.cod)+(h.pieza?" · "+cortoSlot(h.pieza):"");
  const [txt,cls]= h.tipo==="seco" ? ["listo",""] : muerto ? ["murió","no"]
    : !h.res||!h.res.length ? ["sin encargo",""] : h.ok ? ["cumple","ok"] : ["no cumple","no"];
  return `<div class="hist ${h.nuevo?"nueva":""}" onclick="abrirHist(${i})">
    <div><b>${esc(nom)}</b><i>${esc(resumenCambios(h.sujeto,2))}</i>
      <i>${h.fecha}${h.contrato?" · "+h.contrato.cod:""}</i></div>
    <span class="${cls}">${txt}</span></div>`;
}

export function renderPruebas(){
  const fin=G.historial.filter(h=>h.sujeto).reverse();
  const libre=(n,t,d,a)=>Array.from({length:n},()=>
    `<button class="lugar" onclick="${a}"><b>${t}</b><span>${d}</span></button>`).join("");
  $("#s-pruebas").innerHTML=`
  ${G.sandbox?"":`<div class="card"><h3>En curso <span>${G.corridas.length} de ${G.bancadas+G.camillas} lugares</span></h3><div>
    ${G.corridas.map(filaCorrida).join("")}
    <div class="lugares">
      ${libre(Math.max(0,libreBancada()),"Bancada libre","+ cultivo","G.paso='donde';ir('s-banco')")}
      ${libre(Math.max(0,libreCamilla()),"Camilla libre","+ sujeto",G.sujetoSel?"G.paso='donde';ir('s-banco')":"ir('s-suj')")}
    </div>
  </div></div>`}
  <div class="card"><h3>Terminadas <span>${fin.length}</span></h3><div>
    ${fin.length?fin.slice(0,G.verTerm).map(filaTerminada).join("")
      :`<div class="nada">Todavía no terminó ninguna.</div>`}
    ${fin.length>G.verTerm?`<button class="gh" onclick="G.verTerm+=20;renderPruebas()">Ver anteriores</button>`:""}
  </div></div>`;
  pintarBarra();
}
