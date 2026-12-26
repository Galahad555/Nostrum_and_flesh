/**
 * Monitor: a full read-out of the subject on any day of the treatment,
 * scrubbable forward and back.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* ---------- mapa corporal ---------- */
export function mapa(h){
  const ex={}; let top=1;
  for(const c of COMP){ const k=K(c);
    ex[k]=(h.auc[k+"|regulador"]||0)+(h.auc[k+"|inhibidor"]||0); top=Math.max(top,ex[k]); }
  const col=k=>{const t=ex[k]/top; return t<0.02?"#d9d4c4":`rgba(31,111,74,${(0.12+t*0.78).toFixed(2)})`};
  const Z=(k,el)=>`<g style="cursor:pointer" onclick="verG('${k}')">
    <title>${NOMBRE_COMP[k]} · exposición ${Math.round(ex[k])}</title>${el}</g>`;
  // mirrored pairs: the same region drawn on both sides of the body
  const PAR=(k,izq,der)=>Z(k,izq+der);
  // the silhouette is built from overlapping rounded primitives rather than one
  // path: easier to keep readable at phone size, and each organ sits on top
  return `<svg viewBox="0 0 220 284" style="width:100%;max-width:196px;display:block;margin:0 auto">
   <g stroke="#2b2f3a" stroke-width="1" stroke-linejoin="round">
    ${Z("dermico/general",`<g fill="${col("dermico/general")}">
      <rect x="102" y="46" width="16" height="16"/>
      <rect x="78" y="56" width="64" height="110" rx="15"/>
      <rect x="54" y="64" width="20" height="104" rx="10"/>
      <rect x="146" y="64" width="20" height="104" rx="10"/>
      <rect x="84" y="156" width="24" height="100" rx="11"/>
      <rect x="112" y="156" width="24" height="100" rx="11"/></g>`)}
    ${Z("cartilago/craneal",`<ellipse cx="110" cy="28" rx="22" ry="25" fill="${col("cartilago/craneal")}"/>`)}
    ${Z("nervioso/central",`<ellipse cx="110" cy="21" rx="12" ry="11" fill="${col("nervioso/central")}"/>`)}
    ${PAR("ocular/retina",`<circle cx="102" cy="35" r="3.8" fill="${col("ocular/retina")}"/>`,
                          `<circle cx="118" cy="35" r="3.8" fill="${col("ocular/retina")}"/>`)}
    ${Z("dermico/pigmento",`<path d="M80 60 h60 v9 h-60 z" fill="${col("dermico/pigmento")}"/>`)}
    ${Z("cartilago/axial",`<path d="M84 72 h52 l3 40 q0 6 -6 6 h-46 q-6 0 -6 -6 z" fill="${col("cartilago/axial")}"/>`)}
    ${Z("hematopoyetico/medula",`<rect x="106" y="74" width="8" height="44" rx="3"
      fill="${col("hematopoyetico/medula")}"/>`)}
    ${Z("muscular/cardiaco",`<path d="M96 84 q6 -8 11 0 q5 -8 11 0 q0 11 -11 18 q-11 -7 -11 -18 z"
      fill="${col("muscular/cardiaco")}"/>`)}
    ${Z("visceral/hepatorenal",`<rect x="83" y="122" width="54" height="20" rx="9"
      fill="${col("visceral/hepatorenal")}"/>`)}
    ${Z("adiposo/general",`<rect x="86" y="146" width="48" height="16" rx="7" fill="${col("adiposo/general")}"/>`)}
    ${PAR("muscular/general",`<rect x="56" y="68" width="16" height="46" rx="8" fill="${col("muscular/general")}"/>`,
                             `<rect x="148" y="68" width="16" height="46" rx="8" fill="${col("muscular/general")}"/>`)}
    ${PAR("nervioso/periferico",`<rect x="58" y="118" width="12" height="44" rx="6" fill="${col("nervioso/periferico")}"/>`,
                                `<rect x="150" y="118" width="12" height="44" rx="6" fill="${col("nervioso/periferico")}"/>`)}
    ${PAR("muscular/rapido",`<rect x="87" y="162" width="18" height="44" rx="8" fill="${col("muscular/rapido")}"/>`,
                            `<rect x="115" y="162" width="18" height="44" rx="8" fill="${col("muscular/rapido")}"/>`)}
    ${PAR("muscular/lento",`<rect x="88" y="208" width="16" height="42" rx="7" fill="${col("muscular/lento")}"/>`,
                           `<rect x="116" y="208" width="16" height="42" rx="7" fill="${col("muscular/lento")}"/>`)}
    ${PAR("oseo/general",`<rect x="94" y="166" width="4" height="80" fill="${col("oseo/general")}"/>`,
                         `<rect x="122" y="166" width="4" height="80" fill="${col("oseo/general")}"/>`)}
    ${Z("cartilago/distal",`<rect x="52" y="166" width="24" height="21" rx="8" fill="${col("cartilago/distal")}"/>
      <rect x="144" y="166" width="24" height="21" rx="8" fill="${col("cartilago/distal")}"/>
      <rect x="80" y="254" width="26" height="16" rx="6" fill="${col("cartilago/distal")}"/>
      <rect x="114" y="254" width="26" height="16" rx="6" fill="${col("cartilago/distal")}"/>`)}
    ${Z("vascular/general",`<path d="M110 70 v52 M110 92 l-16 12 M110 92 l16 12 M110 116 l-12 14 M110 116 l12 14"
      fill="none" stroke-linecap="round"
      stroke="${ex["vascular/general"]/top<0.02?"#aaa391":"#1f6f4a"}"
      stroke-width="${(0.8+2.4*Math.min(1,ex["vascular/general"]/top)).toFixed(1)}"/>`)}
   </g></svg>`;
}

/* ---------- informe: monitor dia por dia ---------- */
export let reloj=null;
const TABS=[["vit","Vitales"],["tej","Tejidos"],["ras","Rasgos"],["cmp","Compuesto"],["reg","Registro"]];
const num=(v,d)=>v.toFixed(d===undefined?1:d);
const ORGANO={higado:"hígado",rinon:"riñón",inmune:"sistema inmune",nervioso:"sistema nervioso",corazon:"corazón"};
const org$=o=>ORGANO[o]||o;
export function delta(v,p,d){
  if(p===undefined||Math.abs(v-p)<0.05) return "";
  const x=v-p;
  return ` <span style="color:${x>0?'var(--amber)':'var(--phos)'};font-size:9.5px">${x>0?"+":""}${num(x,d)}</span>`;
}
export function barrita(v,max,color){
  const p=Math.max(0,Math.min(100,v/max*100));
  return `<div class="bar"><i style="width:${p}%;background:${color||'var(--phos)'}"></i></div>`;
}

export function renderInf(){
  if(!G.log||!G.sujeto){ $("#s-inf").innerHTML=`<div class="empty">Sin informe.<br>Ejecutá un protocolo en el banco.</div>`; return; }
  const s=G.sujeto, H=s.historia, ult=H.length-1;
  if(G.dia===undefined||G.dia>ult) G.dia=0;
  $("#s-inf").innerHTML=`
    ${tarjetaEvento()}
    <div class="card"><h3>Monitor <span>${s.origen==="cultivo"?"cultivo de tejido":s.cod+" · "+s.edad+" años"}</span></h3><div>
      <div class="scrub">
        <button onclick="irDia(G.dia-1)" ${G.dia<=0?"disabled":""}>◀</button>
        <div class="sd"><b id="sd-n">día ${H[G.dia].dia}</b><s>de ${H[ult].dia}</s></div>
        <button onclick="irDia(G.dia+1)" ${G.dia>=ult?"disabled":""}>▶</button>
        <button onclick="auto()" id="btn-play">${reloj?"❚❚":"▶▶"}</button>
      </div>
      <input type="range" min="0" max="${ult}" value="${G.dia}" oninput="irDia(+this.value)">
      <div class="rowtab">${TABS.map(([k,n])=>
        `<button class="tb ${G.tab===k?'on':''}" onclick="G.tab='${k}';pintar()">${n}</button>`).join("")}</div>
    </div></div>
    <div id="monitor"></div>
    <div id="post"></div>`;
  pintar();
}
export function irDia(n){
  const ult=G.sujeto.historia.length-1;
  G.dia=Math.max(0,Math.min(ult,n));
  if(G.dia>=ult){ clearInterval(reloj); reloj=null; }
  renderInf();
}
export function auto(){
  if(reloj){ clearInterval(reloj); reloj=null; renderInf(); return; }
  reloj=setInterval(()=>{
    const ult=G.sujeto.historia.length-1;
    if(G.dia>=ult){ clearInterval(reloj); reloj=null; renderInf(); return; }
    G.dia++; renderInf();
  },1500);
  renderInf();
}

export function pintar(){
  const s=G.sujeto, H=s.historia, h=H[G.dia], p=G.dia>0?H[G.dia-1]:null;
  const ult=H.length-1;
  let c="";
  if(G.tab==="vit") c=tabVitales(s,h,p);
  if(G.tab==="tej") c=tabTejidos(s,h,p);
  if(G.tab==="ras") c=tabRasgos(s,h,p);
  if(G.tab==="cmp") c=tabCompuesto(s,h,p);
  if(G.tab==="reg") c=tabRegistro(s,h);
  $("#monitor").innerHTML=c;
  $("#post").innerHTML = G.enCurso
    ? `<div class="leyenda">El tratamiento está en curso y detenido en el día ${G.enCurso.dia}.
        Resolvé la tarjeta de arriba para que siga.</div>`
    : G.dia>=ult ? dictamen()
    : `<button class="gh" onclick="irDia(${ult})">Saltar al final y ver el dictamen</button>`;
}

export function tabVitales(s,h,p){
  const org=ORGANOS;
  return `<div class="card"><h3>Carga orgánica <span>en UTX · reserva propia</span></h3><div>
    ${org.map(o=>{const v=h.carga[o], r=s.reserva[o], cr=h.crisis.includes(o);
      const ent=h.sumado?h.sumado[o]||0:0, sal=h.recuperado?h.recuperado[o]||0:0;
      return `<p class="lbl" style="margin:9px 0 3px">${org$(o)}
        <span class="val">${num(v)} de ${Math.round(r)}<span class="u">UTX</span>${cr?" ⚠":""}</span></p>
        ${barrita(v,r,v>r?"var(--blood)":v>r*0.6?"var(--amber)":"var(--phos)")}
        <div class="flujo">
          <span>hoy entró <b style="color:${ent>0.05?'var(--blood)':'var(--faint)'}">${ent>0.05?"+"+num(ent):"nada"}</b></span>
          <span>el cuerpo eliminó <b style="color:${sal>0.05?'var(--phos)':'var(--faint)'}">${sal>0.05?"−"+num(sal):"nada"}</b></span>
          <span>neto <b>${(v-(p?p.carga[o]:0))>=0?"+":""}${num(v-(p?p.carga[o]:0))}</b></span>
        </div>`}).join("")}
    <div class="det" style="margin-top:10px">
      <div class="kv"><span>Daño manifestado <span style="color:var(--faint)">(va detrás de la carga)</span></span><b class="u">UTX</b></div>
      ${org.map(o=>`<div class="kv"><span style="padding-left:8px">${org$(o)}</span>
        <b>${num(h.dano[o]||0)}${delta(h.dano[o]||0,p?(p.dano[o]||0):undefined)}</b></div>`).join("")}
      <div class="kv"><span>Protector en circulación</span><b>${num(h.prot)}<span class="u">µg/mL</span>${delta(h.prot,p?p.prot:undefined)}</b></div>
      <div class="kv"><span>Reducción de daño que aplica</span><b>${h.prot>0.5?Math.round(60*(1-Math.exp(-h.prot/70)))+"%":"—"}</b></div>
      <div class="kv"><span>Episodios críticos</span><b style="color:${h.crisis.length?'var(--blood)':'var(--dim)'}">${h.crisis.length?h.crisis.map(org$).join(", "):"ninguno"}</b></div>
      <div class="kv"><span>Estado</span><b>${h.vivo?"en observación":"FALLECIDO"}</b></div>
    </div>
    <div class="det">
      <div class="kv"><span>Sensibilidad del sujeto</span><b>×${s.sens.toFixed(2)}</b></div>
      <div class="kv"><span>Fragilidad orgánica</span><b>×${s.fragil.toFixed(2)}</b></div>
      <div class="kv"><span>Nutrición (material disponible)</span><b>×${s.nutricion.toFixed(2)}</b></div>
      <div class="kv"><span>Dilución de la mezcla</span><b>×${h.dil.toFixed(2)}</b></div>
    </div>
    <div class="leyenda">${g("UTX","UTX")}: unidad de toxicidad acumulada. ${g("ugml","µg/mL")}:
      concentración circulante. Los multiplicadores son propios de este sujeto y no se pueden medir
      de antemano.</div></div></div>`;
}

export function tabTejidos(s,h,p){
  const filas=COMP.map(c=>{const k=K(c);
    const r=h.auc[k+"|regulador"]||0, i=h.auc[k+"|inhibidor"]||0, a=h.auc[k+"|andamio"]||0;
    const conc=Object.entries(h.conc).filter(([key])=>key.split("@")[1]===k)
      .reduce((x,[,v])=>x+v,0);
    return {k,r,i,a,conc,tot:r+i+a+conc};
  }).filter(f=>f.tot>0.5);
  const maxA=Math.max(1,...filas.map(f=>Math.max(f.r,f.i)));
  return `<div class="card"><h3>Mapa de exposición</h3><div>${mapa(h)}</div></div>
  <div class="card"><h3>Por tejido <span>acumulado en UR · actual en µg/mL</span></h3><div>
    ${filas.length?filas.map(f=>`
      <div style="margin-bottom:12px">
        <div style="font-size:11.5px;color:var(--ink);margin-bottom:3px">${g(f.k,NOMBRE_COMP[f.k])}</div>
        ${f.r>0.5?`<div class="kv" style="font-size:10.5px"><span>${g("regulador","regulador")} acumulado</span>
          <b>${num(f.r)}<span class="u">UR</span>${delta(f.r,p?(p.auc[f.k+"|regulador"]||0):undefined)}</b></div>${barrita(f.r,maxA)}`:""}
        ${f.i>0.5?`<div class="kv" style="font-size:10.5px"><span>${g("inhibidor","inhibidor")} acumulado</span>
          <b>${num(f.i)}<span class="u">UR</span>${delta(f.i,p?(p.auc[f.k+"|inhibidor"]||0):undefined)}</b></div>${barrita(f.i,maxA,"var(--viol)")}`:""}
        ${f.a>0.5?`<div class="kv" style="font-size:10.5px"><span>${g("andamio","material")} acumulado</span>
          <b>${num(f.a)}<span class="u">UR</span>${delta(f.a,p?(p.auc[f.k+"|andamio"]||0):undefined)}</b></div>`:""}
        ${p?`<div class="flujo flujo2"><span>hoy entró
          <b>${((f.r-(p.auc[f.k+"|regulador"]||0))+(f.i-(p.auc[f.k+"|inhibidor"]||0)))>0.05
            ?"+"+num((f.r-(p.auc[f.k+"|regulador"]||0))+(f.i-(p.auc[f.k+"|inhibidor"]||0)))+" UR de señal":"nada de señal"}</b>
          · <b>${(f.a-(p.auc[f.k+"|andamio"]||0))>0.05?"+"+num(f.a-(p.auc[f.k+"|andamio"]||0))+" UR de material":"nada de material"}</b></span></div>`:""}
        <div class="kv" style="font-size:10.5px"><span>${g("ugml","concentración")} ahora mismo</span>
          <b style="color:${f.conc>1?'var(--amber)':'var(--faint)'}">${num(f.conc,2)}<span class="u">µg/mL</span></b></div>
      </div>`).join("")
    :`<div style="color:var(--faint);font-size:11.5px">Todavía no llegó nada a ningún tejido.</div>`}
  </div></div>`;
}

export function tabRasgos(s,h,p){
  const cuerpo = RASGOS.map(r=>{
    const d=h.detalle[r.n]||{senal:0,sostiene:Infinity,efectiva:0};
    const dp=p?(p.detalle[r.n]||{senal:0,sostiene:Infinity,efectiva:0}):null;
    const et=h.etapas[r.n]||0;
    if(d.efectiva<0.5 && et===0) return "";
    const inc=dp?d.senal-dp.senal:d.senal;
    const incM=dp&&dp.sostiene!==Infinity?d.sostiene-dp.sostiene:d.sostiene;
    const quieta=inc<0.15 && incM<0.15;
    const prox=et<4?r.u[et]:null;
    const frena=r.and && d.sostiene<d.senal*0.92;
    const rot = r.m==="regulador" ? "Crecimiento pedido" : "Frenado pedido";
    const rot2= r.m==="regulador" ? "Crecimiento logrado" : "Frenado logrado";
    return `<div style="margin-bottom:18px;border-top:1px dashed var(--line);padding-top:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span style="font-size:12.5px">${g(r.n)}</span>
        <b style="color:${et>=r.vis&&et>0?'var(--amber)':'var(--phos)'};font-size:12px">etapa ${et}${et>=r.vis&&et>0?" · visible":""}</b></div>

      <div class="cuenta">
        <div class="cl1"><span>${rot}</span>
          <i>lo que el ${r.m} ordenó hasta hoy</i></div>
        <b>${num(d.senal)}<span class="u">UR</span></b></div>
      <div class="flujo flujo2"><span>hoy el regulador ordenó
        <b style="color:${inc>0.05?'var(--bone)':'var(--faint)'}">${inc>0.05?"+"+num(inc)+" UR":"nada"}</b></span></div>
      ${r.and?`
      <div class="cuenta"><div class="cl1"><span>Material disponible</span>
        <i>lo que el andamio aportó para construirlo</i></div>
        <b style="color:${frena?'var(--blood)':'var(--ink)'}">${num(d.sostiene)}<span class="u">UR</span></b></div>
      <div class="flujo flujo2"><span>hoy el andamio aportó
        <b style="color:${incM>0.05?'var(--bone)':'var(--faint)'}">${incM>0.05?"+"+num(incM)+" UR":"nada"}</b></span></div>`
      :`<div class="cuenta"><div class="cl1"><span>Material disponible</span>
        <i>este rasgo no necesita material</i></div><b style="color:var(--faint)">sin límite</b></div>`}
      <div class="cuenta res"><div class="cl1"><span>${rot2}</span>
        <i>siempre el menor de los dos de arriba</i></div>
        <b>${num(d.efectiva)}<span class="u">UR</span></b></div>
      <div class="flujo flujo2"><span>creció hoy
        <b style="color:${(d.efectiva-(dp?dp.efectiva:0))>0.05?'var(--phos)':'var(--faint)'}">${
        (d.efectiva-(dp?dp.efectiva:0))>0.05?"+"+num(d.efectiva-(dp?dp.efectiva:0))+" UR":"nada"}</b></span></div>

      <div class="det" style="padding-top:8px">

        ${prox!==null?`
          <div class="kv"><span>hace falta para llegar a etapa ${et+1}</span><b>${prox}<span class="u">UR</span></b></div>
          ${barrita(d.efectiva,prox)}
          <div style="font-size:9.5px;color:var(--faint);text-align:right">
            ${Math.min(99,Math.round(d.efectiva/prox*100))}% · faltan ${Math.max(0,Math.round(prox-d.efectiva))} UR</div>`
          :`<div class="kv"><span>etapa máxima alcanzada</span><b>—</b></div>`}
      </div>
      ${frena?`<div class="warn bad" style="margin-top:7px">Te falta material. Pediste ${num(d.senal)} UR
        y solo hay ${num(d.sostiene)} UR de material. <b>Subí el andamio, no el regulador.</b></div>`
       :quieta&&prox!==null&&et<4?`<div class="warn" style="margin-top:7px">Dejó de avanzar: ya no queda
        compuesto en el cuerpo. Para seguir hay que volver a dosificar.</div>`:""}
      </div>`}).join("");
  return `<div class="card"><h3>Rasgos</h3><div>
    <div style="font-size:12px;color:var(--ink);background:var(--panel2);
      border-left:2px solid var(--phos);padding:8px 10px;margin-bottom:4px">
      El regulador <b style="color:var(--phos)">da la orden</b> y el andamio
      <b style="color:var(--phos)">pone el material</b>. Se construye el menor de los dos.
      Los tres números están en ${g("UR")} y son totales acumulados desde el día 0, no cantidades por día.
    </div>
    ${cuerpo || `<div style="color:var(--faint);font-size:11.5px;padding-top:10px">Ningún rasgo recibió señal todavía.</div>`}
    <div class="leyenda">Todo en esta pestaña se mide en ${g("UR","UR, unidades de remodelación")}.<br><br>
      Cuánto hace falta en cada rasgo para cada etapa, de la 1 a la 4, en UR:<br>
      ${RASGOS.map(r=>`${r.n}: ${r.u.join(" · ")}`).join("<br>")}</div>
  </div></div>`;
}

export function tabCompuesto(s,h,p){
  const ent=Object.entries(h.conc).sort((a,b)=>b[1]-a[1]);
  const pic=Object.entries(h.pico||{}).sort((a,b)=>b[1]-a[1]);
  const maxv=Math.max(1,...ent.map(([,v])=>v));
  return `<div class="card"><h3>Compuesto en el cuerpo <span>µg/mL al cierre del día</span></h3><div>
    ${ent.length?ent.map(([key,v])=>{const [cl,kk]=key.split("@");
      const nom=(CAT[cl.replace(/^sub_/,"")]||{n:cl}).n;
      return `<div class="kv" style="font-size:11px"><span>${esc(cl.startsWith("sub_")?"subproducto de "+nom:nom)}
        <span style="color:var(--faint)"> en ${NOMBRE_COMP[kk]}</span></span>
        <b>${num(v,2)}<span class="u">µg/mL</span>${delta(v,p?p.conc[key]:undefined,2)}</b></div>${barrita(v,maxv)}`}).join("")
      :`<div style="color:var(--faint);font-size:11.5px">No queda compuesto activo en el cuerpo.</div>`}
    ${pic.length?`<div class="det" style="margin-top:10px">
      <div class="kv"><span>Pico de hoy <span style="color:var(--faint)">(es lo que hace el daño)</span></span><b class="u">µg/mL</b></div>
      ${pic.map(([key,v])=>{const [cl,kk]=key.split("@");
        const nom=(CAT[cl.replace(/^sub_/,"")]||{n:cl}).n;
        return `<div class="kv"><span style="padding-left:8px">${esc(nom)} · ${NOMBRE_COMP[kk]}</span>
          <b>${num(v,2)}</b></div>`}).join("")}</div>`:""}
    <div class="det">
      <div class="kv"><span>Dilución aplicada</span><b>×${h.dil.toFixed(2)}</b></div>
      <div class="kv"><span>Vidas medias efectivas</span><b></b></div>
      ${[...new Set(ent.map(([k2])=>k2.split("@")[0].replace(/^sub_/,"")))].map(cl=>
        CAT[cl]?`<div class="kv"><span style="padding-left:8px">${CAT[cl].n}</span>
          <b>${CAT[cl].vm} h → ${(CAT[cl].vm*h.dil).toFixed(1)} h</b></div>`:"").join("")}
    </div></div></div>`;
}

export function tabRegistro(s,h){
  const hoy=G.log.filter(l=>l.dia===undefined?l.d===h.dia:l.d===h.dia);
  const antes=G.log.filter(l=>l.d<h.dia);
  return `<div class="card"><h3>Lo que pasó el día ${h.dia}</h3><div id="log">
    ${hoy.length?hoy.map(l=>`<div class="l-${l.tipo}"><span class="d">d${l.d}</span>
      <span class="t">${esc(l.t)}</span></div>`).join("")
      :`<div style="color:var(--faint);font-size:11.5px">Sin novedades registradas.</div>`}
  </div></div>
  ${antes.length?`<div class="card"><h3>Días anteriores</h3><div id="log">
    ${antes.map(l=>`<div class="l-${l.tipo}" style="opacity:.6"><span class="d">d${l.d}</span>
      <span class="t">${esc(l.t)}</span></div>`).join("")}</div></div>`:""}`;
}

/** The card that stops the run and asks. */
export function tarjetaEvento(){
  const e=G.evento; if(!e) return "";
  return `<div class="card ev ${e.grave?'grave':''}"><h3>${esc(e.t)} <span>día ${G.enCurso.dia}</span></h3><div>
    <p style="margin:0 0 10px;font-size:12.5px">${esc(e.d)}</p>
    ${e.op.map(o=>`<button class="go ${o.k==="seguir"?"seco":""}" style="margin-bottom:6px"
      onclick="decidir('${o.k}')" ${o.costo&&o.costo>G.caja?"disabled":""}>
      ${esc(o.t)}${o.costo?" · "+fmt(o.costo):""}${o.dias?" · "+o.dias+"d":""}</button>
      <div class="leyenda" style="margin:-3px 0 9px">${esc(o.sub||"")}</div>`).join("")}
  </div></div>`;
}

export function dictamen(){
  if(!G.res || !G.res.length) return "";
  const ok=G.res.every(r=>r[0]);
  return `<div class="card"><h3>Dictamen</h3><div>
    <ul class="cl">${G.res.map(([o,det])=>`<li><span class="chk ${o?'ok':'no'}">${o?'✓':'✕'}</span>
      <span>${glosar(det)}</span></li>`).join("")}</ul>
    ${ok?`<div class="stamp ok">Aceptado · ${fmt(contrato().pago)}</div>
         <button class="gh" onclick="entregar()">Cobrar y volver al tablero</button>`
       :`<div class="stamp">Rechazado</div>
         ${contrato().pagaFallo?`<button class="gh" onclick="cobrarDatos()">Cobrar el informe ·
           ${fmt(Math.round(contrato().pago*0.35/5000)*5000)}</button>`:""}
         <button class="gh" onclick="reintentar()">Volver a intentar</button>
         <button class="gh" onclick="perderContrato()">Dar de baja el expediente</button>`}
  </div></div>`;
}
