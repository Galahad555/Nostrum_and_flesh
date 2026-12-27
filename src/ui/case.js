/**
 * Case screen: the active contract, its clauses and what is being asked for.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */


/* ---------- expediente y tablero ---------- */
export function renderExp(){
  if(G.sandbox) return renderLibre();
  reponerOfertas();
  const c=contrato();
  if(!c) return renderTablero();
  if(!G.vence) G.vence=sumarDias(G.fecha,52);
  const quedan=diasEntre(G.fecha,G.vence);
  const pedido=pedidoDe(c);
  const [id,prop]=pedido||[];
  $("#s-exp").innerHTML=`
  ${quedan<=0?`<div class="card"><h3>Encargo vencido</h3><div>
    <div class="stamp" style="margin-top:0">Vencido</div>
    <p style="font-size:12px;color:var(--dim);margin:8px 0 0">Se pasó la fecha sin entregar.
    El cliente lo da de baja y el prestigio lo paga.</p>
    <button class="gh" onclick="perderContrato()">Dar de baja</button>
  </div></div>`:""}
  <div class="card"><h3>Encargo activo <span>nivel ${ROMANO[c.nivel||0]}</span></h3><div>
    <div class="sh"><b class="exp-code">${c.cod}</b><b class="pago">${fmt(c.pago)}</b></div>
    <div class="exp-cli">${esc(c.cli)}</div>
    <p class="exp-txt">${esc(c.txt)}</p>
    <p class="lbl" style="margin:11px 0 2px">Qué tiene que cumplir</p>
    ${clausulas(c)}
    <div class="kv" style="margin-top:6px"><span>Vence</span>
      <b style="color:${quedan<12?'var(--blood)':quedan<25?'var(--amber)':'var(--ink)'}">${fCorta(G.vence)} · ${quedan} días</b></div>
    ${c.pagaFallo?`<div class="kv"><span>Si no cumple, pagan el informe</span>
      <b>${fmt(Math.round(c.pago*0.35/5000)*5000)}</b></div>`:""}
    <button class="go" style="margin-top:9px" onclick="${pedido?`G.guia='${id}';`:""}G.paso='donde';ir('s-banco')">Formular para este encargo ▶</button>
    ${pedido?`<button class="gh" onclick="verEje('${id}','${prop}')">Qué mueve ${PROP[prop].n.toLowerCase()} de ${esc(cortoSlot(id).toLowerCase())}</button>`:""}
  </div></div>
  ${ayudas()}`;
  pintarBarra();
}
const clausulas = c => `<ul class="cl">${c.cl.map(x=>`<li><span class="tag ${x.tipo}">${TIPO_CL[x.tipo]||x.tipo}</span>
  <span>${glosar(x.txt)}</span></li>`).join("")}</ul>`;
/** Reference material: a tap away, not in the way. */
const ayudas = () => `<div class="par"><button class="gh" onclick="verComo()">Cómo se trabaja</button>
  <button class="gh" onclick="verEscala()">Cuánto se puede cambiar</button></div>`;
export function verComo(){
  abrirHoja("Cómo se trabaja", `<p style="margin:0 0 8px">Un cliente pide un cambio en el cuerpo de un sujeto.
    Armás el compuesto en la <b>Mesa</b>, lo probás en cultivo las veces que quieras porque sale casi nada,
    y cuando la fórmula cierra la aplicás en una persona.</p>
    <p style="margin:0 0 8px">Todo lo que ponés en marcha aparece en <b>Pruebas</b>. Pueden correr varias a la
    vez, y el tiempo avanza con los botones de abajo.</p>
    <p style="margin:0">Se tienen que cumplir todas las condiciones del encargo. Las palabras
    <span class="g">subrayadas así</span> se pueden tocar.</p>`);
}

export function renderTablero(){
  const nv=bandaOfrecida(G.prestigio);
  $("#s-exp").innerHTML=`
  <div class="card"><h3>Encargos ofrecidos <span>nivel ${nv.map(x=>ROMANO[x]).join(" y ")}</span></h3><div>
    ${G.ofertas.map((o,i)=>`<details class="of" name="oferta" ${i===0?"open":""}>
      <summary><span class="sh"><b>${o.cod} <i class="nv">nivel ${ROMANO[o.nivel||0]}</i></b>
        <b class="pago">${fmt(o.pago)}</b></span>
        <span class="exp-cli">${esc(o.cli)}</span></summary>
      <p class="exp-txt" style="margin:6px 0">${esc(o.txt)}</p>
      ${clausulas(o)}
      ${o.calor?`<div class="kv"><span>Atención que atrae</span>
        <b style="color:var(--amber)">+${o.calor} de ${g("expediente","expediente")}</b></div>`:""}
      ${tiene("admin")&&!o.negociado&&o.cl.some(x=>x.tipo==="plazo")
        ? `<button class="gh" onclick="negociar(${i})">Pedir 10 días más por 15% menos</button>`:""}
      <div class="row" style="margin-top:7px">
        <button class="pick on" onclick="tomar(${i})">Tomar</button>
        <button class="pick" onclick="rechazar(${i})">Rechazar${tiene("admin")?"":" · −3 prestigio"}</button></div>
    </details>`).join("")}
    <div class="leyenda">El nivel sale de lo que pide el encargo: cuánto hay que mover, cuántas piezas,
      qué frenos hay que pasar y qué condiciones trae. Con más ${g("prestigio","prestigio")} llegan
      encargos de nivel más alto, y los de abajo dejan de ofrecerse.</div>
  </div></div>
  ${ayudas()}`;
  pintarBarra();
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
  ${ayudas()}`;
  pintarBarra();
}

/** Two runs side by side, with the difference on every number. */
export function comparador(){
  const A=G.comparar;
  if(!A) return `<div class="card"><h3>Comparador</h3><div>
    <div class="leyenda" style="margin-top:0">Guardá una prueba como referencia y la próxima se
      muestra al lado, con la diferencia marcada en cada número.</div>
    ${G.sujeto?`<button class="gh" onclick="fijarA()">Guardar la última prueba como referencia</button>`
      :`<div style="color:var(--faint);font-size:11.5px">Hacé una prueba primero.</div>`}
  </div></div>`;
  const B=G.sujeto&&G.sujeto!==A.s?G.sujeto:null;
  const fil=(t,a,b,d)=>`<tr><td>${t}</td><td>${a.toFixed(d||0)}</td>
    <td>${b===null?"—":b.toFixed(d||0)}</td>
    <td class="${b===null?"":b>a?"up":b<a?"dn":""}">${b===null?"":
      (b-a>0?"+":"")+(b-a).toFixed(d||0)}</td></tr>`;
  const pico=x=>Math.max(...Object.values(x.cargaPico));
  const etapas=x=>Object.values(x.etapa).reduce((m,v)=>m+Math.abs(v),0);
  return `<div class="card"><h3>Comparador <span>${esc(A.nombre)} vs actual</span></h3><div>
    <table class="cmp"><tr><th></th><th>ref</th><th>actual</th><th>dif</th></tr>
      ${fil("Cambio total logrado",etapas(A.s),B?etapas(B):null)}
      ${fil("Carga máxima (UTX)",pico(A.s),B?pico(B):null)}
      ${fil("Crisis",A.s.crisis.length,B?B.crisis.length:null)}
    </table>
    <button class="gh" onclick="fijarA()">Tomar la actual como nueva referencia</button>
    <button class="gh" onclick="G.comparar=null;renderExp()">Borrar la referencia</button>
  </div></div>`;
}
export function fijarA(){
  if(!G.sujeto) return;
  G.comparar={nombre:"referencia", s:G.sujeto};
  renderExp();
}

export function verEscala(){
  abrirHoja("Cuánto se puede cambiar", `<p style="margin:0 0 7px">Todo se dice en lo que la pieza se mide:
    la lengua del cuerpo de referencia mide ${enReal("lengua","tamano",0).antes} cm, y la dejás en
    ${enReal("lengua","tamano",2).ahora} o en ${enReal("lengua","tamano",-2).ahora}. Al lado va el cambio en
    porcentaje, que es lo que sirve para comparar una lengua con un dedo o con la fuerza de un brazo.
    Lo que no tiene centímetros —fuerza, dureza, sensibilidad— se lee directamente en porcentaje.</p>
    <p style="margin:0 0 7px"><b>No hay un máximo.</b> Nada en el cuerpo dice que una lengua no pueda
    medir el doble. Lo que frena es el cuerpo: hace falta material para construir, sangre para
    alimentarlo, hueso que lo sostenga, y cada día que una pieza está lejos de su medida normal los
    órganos pagan por mantenerla ahí. Cuanto más lejos, más caro, y más rápido de lo que crece el
    cambio. Pasado cierto punto no alcanzan los protectores y el sujeto no llega a fin de mes.</p>
    <p style="margin:0 0 7px">El signo dice para qué lado: <b>+</b> más, <b>-</b> menos. Y cuánto se corrió
    de lo normal es lo que decide si se le nota:</p>
    <div class="kv"><span>6%</span><b>solo aparece en un análisis</b></div>
    <div class="kv"><span>12%</span><b>un médico lo mide</b></div>
    <div class="kv"><span>18%</span><b>se nota si se presta atención</b></div>
    <div class="kv"><span>24% o más</span><b>se ve de lejos</b></div>
    <p style="margin:7px 0 0">Depende de la pieza: un cambio en la nariz se nota mucho antes que el mismo
    cambio en la columna.</p>`);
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
