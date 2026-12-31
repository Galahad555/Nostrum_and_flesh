/**
 * Why a part is where it is: the balance card, the table of limits, the
 * causes behind a number, and the advice that turns all of that into a
 * formula you can run. This is the half of the report that explains; the
 * other half (monitor.js) is the shell it lives in.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const ur = v => `${v.toFixed(0)}<span class="u">UR</span>`;
/** Every reading on this screen goes through here: measurement first. */
const et = (v, prop, id) => prop ? lee(id||piezaVista(), prop, v, G.sujeto) : pct("tamano", v);

/** Before, after and difference, in what a clinic would write down. */
export const medicion = (id,prop,v,s) => { const r=enReal(id,prop,v,s||G.sujeto);
  return `<div class="medicion"><span>${r.n[0].toUpperCase()+r.n.slice(1)}</span>
    <b>${v?`${r.antes} → ${r.ahora}`:r.antes}${r.u&&(r.u.length<3||!v)?`&nbsp;${r.u}`:""}</b>
    <i class="${v>0?"sube":v<0?"baja":""}">${v?r.cambio:"sin cambios"}</i></div>`; };

/** Two bars on one scale, and what they add up to. */
export function tarjetaBalance(b){
  const max=Math.max(b.pide, b.meta||0, 1), w=v=>Math.min(100,v/max*100).toFixed(1);
  const barra=(v,cls)=>`<div class="bar medidor"><i class="${cls}" style="width:${w(v)}%"></i>${
    b.escala.filter(([,u])=>u<=max*1.001).map(([,u])=>`<s style="left:${w(u)}%"></s>`).join("")}</div>`;
  const nom=nomProp(b.prop);
  const falta=[b.faltaSenal>0?`${b.faltaSenal.toFixed(0)} UR de señal`:"",
               b.faltaAndamio>0?`${b.faltaAndamio.toFixed(0)} UR de andamio`:""].filter(Boolean).join(" y ");
  const dice = b.tope==="riego" ? "Frenada por sangre: no le llega suficiente para crecer más."
    : b.tope==="hueso" ? "Frenada por hueso: no sostiene más tamaño."
    : b.usa && Math.abs(b.conTodo)>Math.abs(b.et) ? `Hay señal para llegar a ${et(b.conTodo,b.prop,b.id)}, pero el andamio solo alcanza para ${b.et?et(b.et,b.prop,b.id):"quedarse en 0"}.`
    : "";
  return `<div class="card balance"><h3>${esc(cortoSlot(b.id))} · ${nom} <span>${et(b.et,b.prop,b.id)}</span></h3><div>
    ${medicion(b.id,b.prop,b.et)}
    <div class="kv"><span>${g("senal","Señal recibida")}</span><b class="n-senal">${ur(b.pide)}</b></div>
    ${barra(b.pide,b.dir<0?"baja":"")}
    ${b.usa?`<div class="kv"><span>${g("andamio","Andamio recibido")}</span><b class="n-andamio">${ur(b.material)}</b></div>
      ${barra(b.material,b.cubre<0.93?"hi":"")}
      <div class="kv"><span>Cubre de la señal</span><b class="${b.cubre<0.93?"baja":"sube"}">${Math.floor(b.cubre*100)}%${
        b.falta>=1?` · faltan ${b.falta.toFixed(0)} UR`:""}</b></div>`
     :`<div class="leyenda" style="margin:0 0 5px">Este cambio no necesita andamio.</div>`}
    <div class="escalera">${b.escala.map(([n,u])=>`<div class="${Math.abs(b.et)>=Math.abs(n)?"on":""}">
      <b>${pct(b.prop,n)}</b>${u.toFixed(0)} UR<i>${enReal(b.id,b.prop,n,G.sujeto).cambio.replace("\u00a0cap/mm²","")}</i></div>`).join("")}</div>
    ${dice?`<div class="warn ${b.sig?"bad":""}">${dice}</div>`:""}
    ${tablaLimites(b)}
    ${causas(G.sujeto,b.id+"|"+b.prop,{pide:b.pide*b.dir}).length?`<div class="leyenda" style="margin:0 0 6px"><span class="g"
      onclick="verCausa('${b.id}|${b.prop}')">De dónde salió cada UR</span></div>`:""}
    ${b.sig&&!b.tope&&falta?`<div class="kv"><span>Para ${et(b.sig,b.prop,b.id)} faltan</span><b class="falta">${falta}</b></div>`:""}
    ${consejo(b)}
  </div></div>`;
}

/** Who gets to see the inner workings: the free lab always, a clinic if it hires. */
export const veLimites = () => G.sandbox || tiene("fisiologo");

/**
 * Every ceiling, the stage it allows, and which one rules. Also the place
 * where the game notices if its own numbers stop agreeing.
 */
export function tablaLimites(b){
  // nothing to explain at the top of the scale, or when signal is all there is
  if(b.cierra && (!b.sig || b.limites.length<2)) return "";
  if(!veLimites()) return b.tope ? `<div class="leyenda" style="margin:0 0 6px">Un fisiólogo en el plantel te muestra cuánto le falta y con qué subirla.</div>` : "";
  const DICE={riego:"Sangre", hueso:"Hueso"};
  const sube=k=>{ // what raises a brake, and how far it has to go for the next stage
    const l=b.limites.find(x=>x.k===k), falta=Math.abs(b.sig)-l.v;
    if(falta<=0) return "";
    const mia=k==="hueso"||tieneProp(b.id,"irrigacion"), prop=k==="hueso"?"dureza":"irrigacion";
    const con=alcanzan(mia?b.id:"vasos",prop).act.filter(([k,,v])=>v>0&&disponible(k)).slice(0,3).map(([,r])=>r.n).join(", ");
    return `Para ${et(b.sig,b.prop,b.id)} hay que subir ${falta.toFixed(1)} de ${nomProp(prop)}${
      mia?` en ${esc(nomPieza(b.id))}`:" en capilares, porque esta pieza no tiene vasos propios"}. Lo suben: ${esc(con)}.`; };
  return `<p class="lbl" style="margin:8px 0 2px">Qué la limita</p>
    <table class="izq limites">${b.limites.map(l=>`<tr class="${b.manda.includes(l.k)?"manda":""}">
      <td>${l.n}</td><td>${l.d}</td><td>hasta ${et(l.v*b.dir,b.prop,b.id)}</td></tr>`).join("")}</table>
    <div class="leyenda" style="margin:3px 0 6px">Manda el más bajo.
      ${b.sig?["riego","hueso"].filter(k=>b.manda.includes(k)).map(sube).join(" ")
        +(b.limites.some(l=>l.k==="riego")&&b.manda.includes("riego")?" La sangre es la suma de los capilares del cuerpo y la irrigación propia.":""):""}</div>
    ${b.cierra?"":`<div class="warn bad"><b>Esto no cierra.</b> Los límites dan ${et(b.piso*b.dir,b.prop,b.id)} y la pieza está en ${et(b.et,b.prop,b.id)}.
      Es una falla del software, no de tu fórmula.</div>`}`;
}

/** What the physiologist adds: the same gap, turned into a formula. */
function consejo(b){
  const f=formulaVista();
  if(corridaVista() || !f) return "";
  if(b.usa && !andamiosEn(f.partes,b.id).length){
    const sirven=alcanzan(b.id,b.prop).mat.filter(([k])=>disponible(k)).slice(0,3).map(([,r])=>r.n).join(", ");
    return `<div class="leyenda">La mezcla no tenía ningún andamio que llegue acá. Sirven: ${esc(sirven)}.</div>`;
  }
  const e=quien("fisiologo");
  if(!e && !G.sandbox) return `<div class="leyenda">Un fisiólogo en el plantel te calcula cuánto cambiar.</div>`;
  const quienEs = e?esc(e.nombre):"Cálculo";
  if(b.tope){
    const d=destrabar(f,b,rxDestrabe(f,b)), eje=b.tope==="hueso"?"la dureza":"la irrigación";
    if(!d) return `<div class="leyenda"><b>${quienEs}:</b> está frenada por ${
      b.tope==="hueso"?"el hueso":"la sangre"}, y no hay con qué subir ${eje} desde esta mezcla.</div>`;
    return `<div class="consejo"><b>${quienEs}:</b> la dosis no es el problema: está frenada por ${
        b.tope==="hueso"?"el hueso":"la sangre"}. Para pasar de ${et(b.et,b.prop,b.id)} hay que subir ${eje}, y
      ${esc(CAT[d.suma].n.toLowerCase())} de ${(f.partes[d.suma]||0).toFixed(1)} a ${d.partes[d.suma].toFixed(1)} lo hace.
      <button class="gh" onclick="llevarDestrabe('${b.id}|${b.prop}')">Llevar a la Mesa con eso</button></div>`;
  }
  const a=ajustar(f,b), quienDice=quienEs;
  if(!a) return `<div class="leyenda"><b>${quienDice}:</b> con esta mezcla no se llega a ${et(b.sig,b.prop,b.id)}. Hace falta otra.</div>`;
  const cambia=[a.dosis!==f.dosis?`dosis de ${f.dosis.toFixed(2)} a ${a.dosis.toFixed(2)} DP`:"",
    a.tomas!==f.tomas?`tomas de ${f.tomas} a ${a.tomas}`:"",
    ...Object.keys(a.partes).filter(k=>a.partes[k]!==f.partes[k])
      .map(k=>`${CAT[k].n.toLowerCase()} de ${f.partes[k].toFixed(1)} a ${a.partes[k].toFixed(1)}`)].filter(Boolean);
  return `<div class="consejo"><b>${quienDice}:</b> para llegar a ${et(b.sig,b.prop,b.id)}, ${esc(cambia.join(" y "))}.
      ${G.sujeto.cultivo?"":"Vale para este sujeto; otro puede responder distinto."}
    <button class="gh" onclick="llevarAjuste('${b.id}|${b.prop}')">Llevar a la Mesa con el ajuste</button></div>`;
}
/** The reagent that lifts a brake: the best one for that axis, preferring one
 *  already in the glass so the mix does not grow a stranger. */
export function rxDestrabe(f, b){
  const e=destrabarEje(b); if(!e || !f) return null;
  const cand=alcanzan(e.id,e.prop).act.filter(([k,,v])=>v>0&&disponible(k));
  if(!cand.length) return null;
  return (cand.find(([k])=>f.partes[k]>0) || cand[0])[0];
}
export function llevarDestrabe(key){
  const h=G.sujeto.historia[G.dia], b=balance(key,h.detalle[key],h.etapa[key]||0);
  ponerFormula(destrabar(formulaVista(), b, rxDestrabe(formulaVista(), b)));
}
export function llevarAjuste(key){
  const h=G.sujeto.historia[G.dia];
  ponerFormula(ajustar(formulaVista(), balance(key,h.detalle[key],h.etapa[key]||0)));
}

/** Which reagent put in how much, as bars. */
const aportes = cs => { const m=Math.max(...cs.map(([,v])=>Math.abs(v)));
  return cs.map(([rx,v])=>`<div class="kv"><span>${esc(CAT[rx]?CAT[rx].n:rx)}</span>
    <b class="${v<0?"baja":"sube"}">${v>0?"+":"−"}${Math.abs(v).toFixed(0)}<span class="u">UR</span></b></div>
    <div class="bar"><i class="${v<0?"max":""}" style="width:${Math.abs(v)/m*100}%"></i></div>`).join(""); };

/** Why a part moved. Every sentence is read off the model. */
export function verCausa(key){
  const s=G.sujeto, h=s.historia[G.dia], [id,prop]=partes(key), v=(h.etapa||{})[key]||0;
  const d=(h.detalle||{})[key], nom=nomProp(prop), p=PIEZA[SLOT[id].k];
  // sources are kept as they stand now; the day on screen may be an earlier one
  const cs=causas(s,key,d), and=origenAndamio(s,id), mia=buscadas(s,piezaVista()).has(id);
  const titulo=`${nombreSlot(id)}: ${nom} ${et(v,prop,id)}`;
  if(!cs.length) return abrirHoja(titulo, `<p style="margin:0 0 8px">Esta prueba es anterior a que el informe anotara de dónde venía cada cambio.</p>
    <button class="gh" onclick="verPieza('${id}')">Ver la pieza</button>`);
  const [rx]=cs[0], r=CAT[rx];
  const comun=Object.keys(p.tej).filter(t=>(r.af[t]||0)>0).sort((a,b)=>p.tej[b]*r.af[b]-p.tej[a]*r.af[a]);
  const dir=d&&(d.pide===undefined?d.senal:d.pide)<0?-1:1, uno=umbralDe(id,prop,dir);
  const todos=SLOTS.filter(x=>tieneProp(x.id,prop)).map(x=>[x.id,umbralDe(x.id,prop,dir)]).sort((a,b)=>a[1]-b[1]);
  const medio=todos[Math.floor(todos.length/2)][1], grande=todos[todos.length-1];
  const f=formulaVista();
  abrirHoja(titulo, `
    ${medicion(id,prop,v)}
    <p class="lbl" style="margin:0 0 3px">Qué lo movió</p>
    ${aportes(cs)}
    <p class="lbl" style="margin:11px 0 3px">Por qué llegó acá</p>
    <p style="margin:0">${esc(r.n)} actúa sobre ${comun.map(t=>NOMBRE_TEJ[t]).join(" y ")}, y esta pieza es
      ${comun.map(t=>`${Math.round(p.tej[t]*100)}% ${NOMBRE_TEJ[t]}`).join(" y ")}. Lo que ${mia?"le das":"se escapa de donde apuntaste"}
      se reparte entre todo lo que esté hecho de lo mismo.</p>
    <p class="lbl" style="margin:11px 0 3px">${v?"Por qué se movió":"Por qué no se movió"}</p>
    <p style="margin:0">Acá el primer ${pct(prop,1)} pide ${uno.toFixed(0)} UR${d?` y recibió ${Math.abs(d.pide===undefined?d.senal:d.pide).toFixed(0)}`:""}.
      ${uno<medio*0.9?`Es una pieza que cambia con poco: lo mismo en ${esc(nomPieza(grande[0]))} pide ${grande[1].toFixed(0)}.`
       :uno>medio*1.1?"Es una pieza que pide más que la mayoría.":"Es lo que pide la mayoría de las piezas."}</p>
    ${and.length&&NECESITA_ANDAMIO(prop,dir)?`<p class="lbl" style="margin:11px 0 3px">Andamio que recibió</p>${aportes(and)}`:""}
    ${mia||!v?"":`<p class="lbl" style="margin:11px 0 3px">Cómo evitarlo</p>
      <p style="margin:0">${[f&&!f.usaGuia?"Con guía de expresión, nueve de cada diez partes quedan en la pieza elegida.":"",
        f&&f.via!=="local"?"Por vía local se escapa menos que por vía "+VIAS[f.via].n.toLowerCase()+".":"",
        `También podés bajar ${esc(r.n.toLowerCase())} o cambiarlo por otro que no toque ${comun.map(t=>NOMBRE_TEJ[t]).join(" ni ")}.`].filter(Boolean).join(" ")}</p>`}
    <button class="gh" style="margin-top:10px" onclick="verPieza('${id}')">Todo lo que mueve ${esc(nomPieza(id))}</button>`);
}
/** On the report's map a part explains what happened to it, if anything did. */
export function verEnInforme(id){
  const h=G.sujeto.historia[G.dia];
  const ks=Object.keys(h.detalle||{}).filter(k=>slotDe(k)===id)
    .sort((a,b)=>Math.abs(h.etapa[b]||0)-Math.abs(h.etapa[a]||0)||Math.abs(h.detalle[b].senal)-Math.abs(h.detalle[a].senal));
  if(!ks.length) return verPieza(id);
  if(ks.length===1) return verCausa(ks[0]);
  abrirHoja(nombreSlot(id), ks.map(k=>`<div class="vd" onclick="verCausa('${k}')">
    <b>${PROP[propDe(k)].n} ${et(h.etapa[k]||0,propDe(k),id)}</b><i>Tocá para ver qué pasó</i></div>`).join(""));
}

/** Everything else the dose reached, even where nothing moved. */
const filasOtras = (h, ks, fam) => `<table class="izq alcance"><tr><th>Pieza</th><th>Señal</th><th>Andamio</th><th>Cambio</th></tr>
  ${ks.map((kk,i)=>{ const k=fam?kk.k:kk, [id,prop]=partes(k), d=h.detalle[k], v=h.etapa[k]||0, b=balance(k,d,v);
    const cab = fam&&kk.n ? `<span class="g">${esc(kk.n)}</span><i>${nomProp(prop)} · ${kk.c} piezas</i>`
      : `<span class="g">${esc(cortoSlot(id))}</span><i>${nomProp(prop)}</i>`;
    return `<tr onclick="verCausa('${k}')"><td>${cab}</td>
      <td>${(b?d.pide:d.senal).toFixed(0)}</td>
      <td class="${b&&b.usa&&b.cubre<0.93?"baja":""}">${b?(b.usa?b.material.toFixed(0):"no usa"):"—"}</td>
      <td class="${v>0?"sube":v<0?"baja":""}">${pct(prop,v)}</td></tr>`; }).join("")}</table>`;
/**
 * The preview of everything else the dose reached. Ten toes moving the same
 * way is one row, not ten: with 54 slots a systemic dose fills the first page
 * with one family and the reader never gets to the part that matters. The full
 * table (Ver las N) still lists every slot, one by one.
 */
const agrupadas = (h, ks) => {
  const fam=new Map();
  for(const k of ks){ const [id,prop]=partes(k);
    const g=PIEZA[SLOT[id].k].gr+"|"+prop; fam.set(g,[...(fam.get(g)||[]),k]); }
  const out=[];
  for(const [g,ms] of fam) out.push(ms.length>=3 ? {k:ms[0], n:slotDe(g), c:ms.length} : {k:ms[0]});
  for(const [g,ms] of fam) if(ms.length<3) for(const k of ms.slice(1)) out.push({k});
  return out.sort((a,b)=>Math.abs(h.etapa[b.k]||0)-Math.abs(h.etapa[a.k]||0));
};
const clavesOtras = (s,h) => { const mias=buscadas(s,piezaVista());
  return Object.keys(h.detalle||{}).filter(k=>!mias.has(slotDe(k)))
    .sort((a,b)=>Math.abs(h.etapa[b]||0)-Math.abs(h.etapa[a]||0)
      || Math.abs(h.detalle[b].senal)-Math.abs(h.detalle[a].senal)); };
export function verAlcance(){
  const s=G.sujeto, h=s.historia[G.dia];
  abrirHoja("Todo lo que alcanzó", filasOtras(h,clavesOtras(s,h)));
}
