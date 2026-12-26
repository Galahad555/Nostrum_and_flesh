/**
 * Case screen: the active contract, its clauses and what is being asked for.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* ---------- barra fija ---------- */
export function renderFija(){
  const c=costo(), caro=c>G.caja;
  const act=Object.entries(G.partes).filter(([k,d])=>d>0).length;
  $("#fija").className = caro?"on caro":"on";
  $("#fija").innerHTML=`
    <div class="f1"><b>${fmt(c)}</b>
      <s>${caro?"no te alcanza":"materiales del protocolo"}</s></div>
    <div class="f2">
      <span>reactivos <i>${act}</i></span>
      <span>dosis total <i>${(G.dosis*G.tomas).toFixed(1)} DP</i></span>
      <span>tomas <i>${G.tomas}</i></span>
      <span>último día <i>${(G.tomas-1)*G.cada}</i></span>
      <span>pH <i>${G.ph.toFixed(1)}</i></span>
      <span>en tejido <i>${fmt(costoSeco())}</i></span>
    </div>`;
}
export function hud(){
  $("#h-fecha").textContent=G.sandbox?"LABORATORIO LIBRE":fCorta(G.fecha);
  $("#h-caja").textContent=G.sandbox?"":fmt(G.caja);
  $("#h-prest").textContent=G.prestigio;
  $("#h-exp").textContent=G.expediente;
  $("#h-rep").style.display=G.sandbox?"none":"";
  $("#h-exp").style.color=G.expediente>=40?"#ffb4ae":"";
}

/* ---------- expediente y tablero ---------- */
export function renderExp(){
  if(G.sandbox) return renderLibre();
  reponerOfertas();
  const c=contrato();
  if(!c) return renderTablero();
  if(!G.vence) G.vence=sumarDias(G.fecha,52);
  const quedan=diasEntre(G.fecha,G.vence);
  const pedido=pedidoDe(c);
  $("#s-exp").innerHTML=`
  ${G.hechos===0 && !G.historial.length?`<div class="card"><h3>Cómo funciona</h3><div style="font-size:12.5px">
    <p style="margin:0 0 8px">Un cliente pide un cambio en el cuerpo de un sujeto. Armás el compuesto
    en el ${g("banco","banco")}, lo probás en ${g("seco","tejido de cultivo")} las veces que quieras
    porque sale casi nada, y recién cuando la fórmula cierra la aplicás en una persona.</p>
    <p style="margin:0">Las palabras <span class="g">subrayadas así</span> se pueden tocar.</p>
  </div></div>`:""}
  <div class="card"><h3>Expediente activo <span>nivel ${["","I","II","III","IV"][c.nivel||1]}</span></h3><div>
    <div class="exp-code">${c.cod}</div><div class="exp-cli">${esc(c.cli)}</div>
    <p class="exp-txt">${esc(c.txt)}</p>
    <div class="kv" style="margin-top:10px"><span>Pago al cumplir</span>
      <b class="pago">${fmt(c.pago)}</b></div>
    ${c.pagaFallo?`<div class="kv"><span>Si sale mal</span>
      <b>${fmt(Math.round(c.pago*0.35/5000)*5000)} por el informe</b></div>`:""}
    <div class="kv"><span>Vence el</span>
      <b style="color:${quedan<12?'var(--blood)':quedan<25?'var(--amber)':'var(--ink)'}">
        ${fFecha(G.vence)} · quedan ${quedan} días</b></div>
  </div></div>
  <div class="card"><h3>Cláusulas <span>${c.cl.length}</span></h3><div>
    <ul class="cl">${c.cl.map(x=>`<li><span class="tag ${x.tipo}">${x.tipo}</span>
      <span>${glosar(x.txt)}</span></li>`).join("")}</ul>
    <div class="leyenda">Todas tienen que cumplirse. Una sola que falle y el cliente rechaza el trabajo.</div>
  </div></div>
  ${quedan<=0?`<div class="card"><h3>Contrato vencido</h3><div>
    <div class="stamp">Vencido</div>
    <p style="font-size:12px;color:var(--dim);margin:8px 0 0">Se pasó la fecha sin entregar.
    El cliente lo da de baja y el prestigio lo paga.</p>
    <button class="gh" onclick="perderContrato()">Dar de baja</button>
  </div></div>`:""}
  ${pedido?fichaRasgo(pedido):""}
  ${escalaEtapas()}`;
  hud();
}

export function renderTablero(){
  const nv=nivelPorPrestigio(G.prestigio);
  $("#s-exp").innerHTML=`
  <div class="card"><h3>Ofertas sobre la mesa <span>nivel ${["","I","II","III","IV"][nv]}</span></h3><div>
    <div class="leyenda" style="margin-top:0">Tomás una y las otras siguen ahí.
      Rechazar cuesta ${tiene("admin")?"nada, con la administrativa en el plantel":"3 de prestigio"}.
      Con más ${g("prestigio","prestigio")} llegan encargos de nivel más alto.</div>
    ${G.ofertas.map((o,i)=>`<div class="of">
      <div class="sh"><b>${o.cod}</b><span class="pago">${fmt(o.pago)}</span></div>
      <div class="exp-cli">${esc(o.cli)}</div>
      <p class="exp-txt" style="margin:6px 0">${esc(o.txt)}</p>
      <ul class="cl">${o.cl.map(x=>`<li><span class="tag ${x.tipo}">${x.tipo}</span>
        <span>${glosar(x.txt)}</span></li>`).join("")}</ul>
      ${o.calor?`<div class="kv"><span>Atención que atrae</span>
        <b style="color:var(--amber)">+${o.calor} de expediente</b></div>`:""}
      <div class="row" style="margin-top:7px">
        <button class="pick on" onclick="tomar(${i})">Tomar</button>
        ${tiene("admin")&&!o.negociado&&o.cl.some(x=>x.tipo==="plazo")
          ? `<button class="pick" onclick="negociar(${i})">+10 días por −15%</button>`:""}
        <button class="pick" onclick="rechazar(${i})">Rechazar</button></div>
    </div>`).join("")}
  </div></div>
  ${escalaEtapas()}`;
  hud();
}

export function renderLibre(){
  const s=G.sujetoSel&&G.sujetos.find(x=>x.cod===G.sujetoSel);
  $("#s-exp").innerHTML=`
  <div class="card"><h3>Laboratorio libre</h3><div>
    <p style="margin:0 0 8px;font-size:12.5px">Sin contratos, sin plazos y sin plata. Todos los
    reactivos están en el estante, los días no corren y el resultado sale al instante.</p>
    <div class="leyenda" style="margin:0">Es también la forma más rápida de aprender el modelo:
      probá una idea, mirá el ${g("UR","crecimiento")} y la ${g("carga","carga")}, cambiá una cosa
      sola y volvé a correr.</div>
  </div></div>
  <div class="card"><h3>Sujeto de prueba</h3><div>
    <div class="kv"><span>Corriendo sobre</span><b>${s?s.cod:"sujeto patrón (todo al medio)"}</b></div>
    <div class="leyenda" style="margin:4px 0 8px">El patrón no tiene variación: sirve para comparar
      dos protocolos sin que la suerte del sujeto ensucie la diferencia.</div>
    <button class="gh" onclick="G.sujetoSel=null;renderExp();renderBanco()">Usar el patrón</button>
    ${G.sujetos.filter(x=>x.vivo).map(x=>`<button class="gh"
      onclick="G.sujetoSel='${x.cod}';renderExp();renderBanco()">Usar ${x.cod}</button>`).join("")}
  </div></div>
  ${comparador()}
  ${escalaEtapas()}`;
  hud();
}

/** Two runs side by side, with the difference on every number. */
export function comparador(){
  const A=G.comparar;
  if(!A) return `<div class="card"><h3>Comparador</h3><div>
    <div class="leyenda" style="margin-top:0">Guardá una corrida como referencia y la próxima se
      muestra al lado, con la diferencia marcada en cada número.</div>
    ${G.sujeto?`<button class="gh" onclick="fijarA()">Guardar la última corrida como referencia</button>`
      :`<div style="color:var(--faint);font-size:11.5px">Corré un protocolo primero.</div>`}
  </div></div>`;
  const B=G.sujeto&&G.sujeto!==A.s?G.sujeto:null;
  const fil=(t,a,b,d)=>`<tr><td>${t}</td><td>${a.toFixed(d||0)}</td>
    <td>${b===null?"—":b.toFixed(d||0)}</td>
    <td class="${b===null?"":b>a?"up":b<a?"dn":""}">${b===null?"":
      (b-a>0?"+":"")+(b-a).toFixed(d||0)}</td></tr>`;
  const pico=x=>Math.max(...Object.values(x.cargaPico));
  const etapas=x=>Object.values(x.etapas).reduce((m,v)=>m+v,0);
  return `<div class="card"><h3>Comparador <span>${esc(A.nombre)} vs actual</span></h3><div>
    <table class="cmp"><tr><th></th><th>ref</th><th>actual</th><th>dif</th></tr>
      ${fil("Etapas logradas",etapas(A.s),B?etapas(B):null)}
      ${fil("Carga máxima (UTX)",pico(A.s),B?pico(B):null)}
      ${fil("Crisis",A.s.crisis.length,B?B.crisis.length:null)}
      ${fil("Costo del protocolo",A.costo,B?G.ultimoCosto||0:null)}
    </table>
    <button class="gh" onclick="fijarA()">Tomar la actual como nueva referencia</button>
    <button class="gh" onclick="G.comparar=null;renderExp()">Borrar la referencia</button>
  </div></div>`;
}
export function fijarA(){
  if(!G.sujeto) return;
  G.comparar={nombre:"corrida "+fCorta(G.fecha), s:G.sujeto, costo:G.ultimoCosto||0};
  renderExp();
}

export function escalaEtapas(){
  return `<div class="card"><h3>Escala de etapas</h3><div style="color:var(--dim);font-size:11.5px">
    <table class="izq">
      <tr><td>0</td><td>sin cambios</td></tr>
      <tr><td>1</td><td>solo aparece en una radiografía</td></tr>
      <tr><td>2</td><td>un médico lo mide, nadie lo nota mirando</td></tr>
      <tr><td>3</td><td>se nota si se presta atención</td></tr>
      <tr><td>4</td><td>se ve de lejos</td></tr>
    </table></div></div>`;
}

export function glosar(txt){
  let out=esc(txt);
  for(const k of Object.keys(GLOS).sort((a,b)=>b.length-a.length)){
    const pal=GLOS[k][0]; if(pal.length<4) continue;
    const re=new RegExp("(?<![\\w>])("+pal.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\w<])","i");
    if(re.test(out) && !out.includes("verG('"+k+"')"))
      out=out.replace(re,`<span class="g" onclick="verG('${k}')">$1</span>`);
  }
  return out;
}
export function fichaRasgo(n){
  const r=RASGOS.find(x=>x.n===n); if(!r) return "";
  return `<div class="card"><h3>Qué te piden exactamente</h3><div>
    <div style="font-size:13px;color:var(--phos);margin-bottom:4px">${g(r.n)}</div>
    <p style="margin:0 0 9px;font-size:12px;color:var(--dim)">${GLOS[r.n]?GLOS[r.n][1].replace(/<\/?b>/g,""):""}</p>
    <div class="det"><div class="kv"><span>Vive en</span><b>${g(r.c,NOMBRE_COMP[r.c])}</b></div>
    <div class="kv"><span>Ficha completa</span><b><span class="g" onclick="verRasgo('${esc(r.n).replace(/'/g,"\\'")}')">abrir en el vadem\u00e9cum</span></b></div>
      <div class="kv"><span>Se dispara con</span><b>${g(r.m)}</b></div>
      <div class="kv"><span>Necesita andamio</span><b>${r.and?"sí":"no"}</b></div>
      <div class="kv"><span>Se nota a simple vista</span><b>${r.vis>4?"nunca, solo en análisis":"desde etapa "+r.vis}</b></div>
      <div class="kv"><span>Reversible</span><b>${r.rev?"sí":"no, es permanente"}</b></div>
      <div class="kv"><span>Crecimiento necesario por etapa</span>
        <b>${r.u.join(" · ")}<span class="u">UR</span></b></div></div></div></div>`;
}
