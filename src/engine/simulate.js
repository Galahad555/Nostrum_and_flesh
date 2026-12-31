/**
 * The simulation. Hour by hour for thirty days.
 *
 * Properties respond to accumulated signed exposure; organ damage responds to
 * the daily peak. A full snapshot is recorded at the end of every day so the
 * monitor can be scrubbed back and forth without re-running anything.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { ORGANOS, NOMBRE_ORG, cero } from '../data/tissues.js';
import { SLOTS, SLOT, PIEZA, PROPIEDADES, PROP, fraccion, tieneProp,
         etapaDe, medida, nombreSlot, NECESITA_ANDAMIO, pct, MEDIBLE, partes, slotDe , nomPieza, nomProp} from '../data/body.js';
import { VIAS } from '../data/routes.js';
import { SINT_ORG, SINT_PROP, SINT_RX } from '../data/symptoms.js';
import { CARGA_K, CARGA_EXP, RECUP_FIJA, RECUP_PROP, POT_MAX, POT_ESCALA,
         MANTENER, MANT_EXP, REPARTO_MANT, RITMO } from './constants.js';
import { componer } from './compound.js';
import { reparto } from './distribution.js';

/** Growth is capped by what can feed it and by what has to carry it. */
export const HOLGURA = 2;

/**
 * Run a treatment, or a stretch of one.
 *
 * Called with nine arguments it runs the whole thing and returns the log.
 * Pass `opc` and it becomes resumable: `opc.estado` carries the hour, the
 * concentrations and the circulating protector across calls, and `opc.hasta`
 * stops it after that day so the player can decide something and the run can
 * continue with a changed plan. The arithmetic is identical either way.
 */
/**
 * One day of a protocol, or thirty. Resumable: with `opc.estado` and
 * `opc.hasta` it advances exactly one day and hands the state back.
 *
 * The day, in order, so that a change lands in the right place:
 *
 *   1 · the glass            what was mixed, and what fraction reaches each slot
 *   2 · the hour loop        doses enter, concentrations decay, the daily peak
 *                            of each organ is tracked (that peak is the harm)
 *   3 · once a day
 *       a · organ load       the peak, raised to CARGA_EXP
 *       b · maintenance      what it costs to hold what is already changed
 *       c · recovery         what the organs get back overnight
 *       d · the properties   signal → magnitude, capped by material, by the
 *                            blood that feeds it and by the bone under it
 *       e · symptoms         which appear behind the load, not with it
 *       f · crisis & death   when an organ runs out of reserve
 *       g · the day's entry  pushed onto s.historia for the report to read
 *
 * Everything the report says later is read off what this writes: s.etapa,
 * s.auc (with anotar), s.detalle, s.carga and s.historia.
 */
export function tratar(s, partes, ph, via, dias, dosis, guia, sel, total, opc){
  total = total||30;
  const st = (opc && opc.estado) || {conc:{}, prot:{}, picoDia:{}, hora:0};
  if(opc) opc.estado = st;
  const hasta = (opc && opc.hasta!==undefined) ? opc.hasta : total;
  const {ef,notas,dil}=componer(partes,ph,opc&&opc.pureza);
  const frac=reparto(ef,via,guia,sel);
  const conc=st.conc, log=[], prot=st.prot;
  if(st.hora===0) notas.forEach(t=>log.push({d:0,tipo:"sintesis",t}));
  const setDias=new Set(dias);
  let picoDia=st.picoDia;

  // who delivered each UR: the only way a report can say why something moved
  s.fuente = s.fuente || {};
  const anotar = (key,rx,v) => { const f=s.fuente[key]=s.fuente[key]||{}; f[rx]=(f[rx]||0)+v; };

  // how much of what lands on a slot can move each property: constant, so once
  const eje={};
  for(const [clave,o] of Object.entries(ef)){
    if(o.r.mec!=="activo") continue;
    eje[clave]={};
    for(const id of Object.keys(frac[clave]||{})){
      const m=[];
      for(const [prop,dir,peso] of o.r.ejes){
        const fr=fraccion(o.r.af,id,prop);
        if(fr>0) m.push([prop, dir*peso*fr]);
      }
      if(m.length) eje[clave][id]=m;
    }
  }

  for(let hora=st.hora; hora<total*24; hora++){
    const dia=Math.floor(hora/24);
    if(hora%24===0 && setDias.has(dia)){
      for(const [clave,mapa] of Object.entries(frac)){
        const r=ef[clave].r;
        for(const [id,fr] of Object.entries(mapa)){
          const key=clave+"@"+id;
          conc[key]=(conc[key]||0)+fr*(r.pot/100)*dosis*100/dil;
        }
      }
      // protectors have no target part: they circulate, and each shields its own organs
      for(const [clave,o] of Object.entries(ef)){
        if(o.r.mec!=="protector") continue;
        const bd=Math.min(1,VIAS[via].b+VIAS[via].l*o.r.lip);
        prot[clave]=(prot[clave]||0)+(o.r.pot/100)*dosis*100*o.d*o.f*o.r.pur*bd/dil;
      }
      log.push({d:dia,tipo:"dosis",t:`${dosis.toFixed(2)} DP, vía ${VIAS[via].n.toLowerCase()}.`});
    }
    for(const key of Object.keys(conc)){
      const [clave,id]=key.split("@");
      const r=ef[clave].r, c=conc[key];
      if(c<.01){conc[key]=0;continue}
      if(r.mec==="activo"){
        for(const [prop,coef] of (eje[clave][id]||[])){
          s.auc[id+"|"+prop]=(s.auc[id+"|"+prop]||0)+c/24*coef;
          anotar(id+"|"+prop, clave, c/24*coef);
        }
      } else if(r.mec==="potenciador")
        s.auc[id+"|pot"]=(s.auc[id+"|pot"]||0)+c/24;
      else if(r.mec==="andamio")
        // se convierte aca, para que material y senal se comparen directo
        s.auc[id+"|and"]=(s.auc[id+"|and"]||0)+c/24*0.15, anotar(id+"|and", clave, c/24*0.15);
      picoDia[key]=Math.max(picoDia[key]||0,c);
      conc[key]=c*Math.exp(-Math.LN2/(r.vm*dil));
    }
    for(const k2 of Object.keys(prot))
      prot[k2]*=Math.exp(-Math.LN2/(ef[k2].r.vm*dil));

    if(hora%24===23){
      const picoHoy={...picoDia};
      const cargaAntes={...s.carga};
      for(const [key,c] of Object.entries(picoDia)){
        const r=ef[key.split("@")[0]].r;
        for(const [org,val] of Object.entries(r.carga||{}))
          s.carga[org]+=Math.pow(c/100,CARGA_EXP)*(val/100)*CARGA_K*s.fragil;
      }
      // lo que cuesta sostener lo que ya se cambio, cada dia que sigue ahi.
      // esto reemplaza al tope: crecer mucho no esta prohibido, se paga
      let sostener=0;
      for(const [key,v] of Object.entries(s.etapa)){
        if(!v) continue;
        sostener += Math.pow(Math.abs(v),MANT_EXP) * PIEZA[SLOT[slotDe(key)].k].esc;
      }
      if(sostener>0){
        const costo = sostener*MANTENER*s.fragil;
        for(const [org,parte] of Object.entries(REPARTO_MANT)) s.carga[org]+=costo*parte;
        s.mantener = costo;
      } else s.mantener = 0;

      const activo={slots:new Set(), rx:new Set()};
      for(const key of Object.keys(picoDia)){
        if(picoDia[key]<1) continue;
        const [clave,id]=key.split("@");
        activo.slots.add(id); activo.rx.add(clave);
      }
      picoDia={};
      const sumado={}, trasDano={...s.carga};
      for(const org of ORGANOS) sumado[org]=s.carga[org]-cargaAntes[org];
      for(const org of ORGANOS){
        const v=s.carga[org];
        s.carga[org]=Math.max(0,v-(RECUP_FIJA+v*RECUP_PROP));
      }
      // each organ is shielded only by the protectors that cover it
      const red={};
      for(const org of ORGANOS){
        let p=0;
        for(const [k,v] of Object.entries(prot)) if(ef[k].r.cubre.includes(org)) p+=v;
        if(p<=0.5) continue;
        red[org]=0.60*(1-Math.exp(-p/70));   // 60% ceiling, each unit yields less
        s.carga[org]*=(1-red[org]);
      }
      const recuperado={};
      for(const org of ORGANOS){
        recuperado[org]=trasDano[org]-s.carga[org];
        s.cargaPico[org]=Math.max(s.cargaPico[org],s.carga[org]);
      }

      /* ---- propiedades: una sola regla para subir y para bajar ---- */
      const general = s.etapa["vasos|irrigacion"]||0;
      for(const sl of SLOTS){
        const mult = 1 + POT_MAX*(1-Math.exp(-(s.auc[sl.id+"|pot"]||0)/POT_ESCALA));
        const material = (s.auc[sl.id+"|and"]||0)*s.nutricion;
        for(const pr of PROPIEDADES){
          const key = sl.id+"|"+pr.k;
          if(!(key in s.auc)) continue;
          const bruto = s.auc[key];
          if(bruto===0 && !s.etapa[key]) continue;
          let a = bruto*s.sens*mult;
          const dir = a<0 ? -1 : 1;
          // crecer y endurecer necesitan material; achicar y ablandar no
          let falto=false;
          const pide=a;                 // what the signal asks for, before material caps it
          if(NECESITA_ANDAMIO(pr.k,dir) && Math.abs(a)>material){
            falto = Math.abs(a) > material*1.08; a = dir*material;
          }
          let et = etapaDe(a, sl.id, pr.k);
          // nada crece mas rapido de lo que el cuerpo puede alimentar ni sostener.
          // no hay ningun tope escrito a mano: estos dos son el riego y el hueso
          let tope=null, propia, dur;
          if(pr.k==="tamano" && et>0){
            // the body's capillaries plus whatever this part has of its own
            propia = s.etapa[sl.id+"|irrigacion"]||0;
            const sangre = Math.max(0, general+propia+HOLGURA);
            if(et > sangre){ et = sangre; tope="riego"; }
            const hueso = PIEZA[sl.k].tej.oseo||0;
            if(hueso>0.15){
              dur = s.etapa[sl.id+"|dureza"]||0;
              const aguanta = Math.max(0, dur+HOLGURA);
              if(et > aguanta){ et = aguanta; tope="hueso"; }
            }
          }
          s.detalle[key]={senal:a, pide, material, et, mult, tope,
            // the stage each thing would allow on its own, for the limits table
            porSenal:etapaDe(pide,sl.id,pr.k), porAndamio:etapaDe(dir*material,sl.id,pr.k),
            general:propia===undefined?undefined:general, propia, dur};
          // `et` is where this cycle points; the body only gets part of the way
          const ant = s.etapa[key]||0;
          let va = ant+(et-ant)*RITMO;
          if(Math.abs(et-va) < 0.1) va = et;
          if(falto && !s.deficit[sl.id]){
            s.deficit[sl.id]=1;
            log.push({d:dia,tipo:"hallazgo", falta:sl.id,
              t:`${nombreSlot(sl.id)}: la señal supera al material disponible. `+
                `${s.cultivo?"En el plato no hay de dónde sacarlo.":"El cuerpo lo saca de otro lado."}`});
          }
          if(tope && va===et && !s.topeAvisado[key]){
            s.topeAvisado[key]=1;
            log.push({d:dia,tipo:"hallazgo", freno:sl.id,
              t:tope==="riego"
                ? `${nombreSlot(sl.id)} no crece más: no le llega sangre suficiente. Subí la irrigación.`
                : `${nombreSlot(sl.id)} no crece más: el hueso no acompaña. Subí la dureza.`});
          }
          s.etapa[key]=va;
          // the state always moves; the log only speaks when the reading does,
          // and the story only when it crosses a whole magnitude
          const cambia = Math.floor(Math.abs(va)) !== Math.floor(Math.abs(ant)) || Math.sign(va) !== Math.sign(ant);
          // the tail of a settling body is not news: the save stays light
          // and a reading that still prints as zero is no news at all
          if((Math.abs(va-ant) >= 0.2 || (cambia && va!==ant)) && pct(pr.k,va)!==pct(pr.k,0)){
            const vis = Math.abs(va) >= visibleDesde(sl.id, pr.k);
            const cruza = Math.floor(Math.abs(va)) !== Math.floor(Math.abs(ant))
              || Math.sign(va) !== Math.sign(ant);
            log.push({d:dia, tipo:vis?"vis":"rasgo", id:sl.id, prop:pr.k, et:Math.round(va*100)/100, cruza, paso:Math.round(Math.abs(va-ant)*100)/100,
              t:`${nombreSlot(sl.id)}: ${nomProp(pr.k)} ${pct(pr.k,va)}.`+
                `${vis?" Se nota a simple vista.":""}`});
          }
        }
      }

      /* ---- sintomas: se informan al aparecer y al empeorar ---- */
      s.sint = s.sint || {};
      const refiere = [];
      s.dano = s.dano || cero();
      for(const [org,escala] of Object.entries(SINT_ORG)){
        // el cuerpo tarda en manifestar el dano: el sintoma va detras de la carga
        s.dano[org] += (s.carga[org]-s.dano[org])*0.28;
        let niv=0; escala.forEach(([u],i)=>{ if(s.dano[org]>=u) niv=i+1; });
        const ant = s.sint["o:"+org]||0;
        if(niv>ant){ s.sint["o:"+org]=ant+1; refiere.push({org, t:escala[ant][1]}); }
      }
      for(const {id,prop,etapa} of desviosDe(s)){
        // a symptom appears at whole magnitudes: half a stage is not felt
        const clave="p:"+id+"|"+prop, niv=Math.min(3,Math.floor(Math.abs(etapa)));
        const ant=s.sint[clave]||0;
        if(niv>ant){
          s.sint[clave]=ant+1;
          const plantilla=(SINT_PROP[prop]||{})[etapa>0?"mas":"menos"];
          if(plantilla) refiere.push({id, t:plantilla[ant].replace("{p}", nomPieza(id))});
        }
      }
      for(const rx of activo.rx)
        if(SINT_RX[rx] && !s.sint["r:"+rx]){ s.sint["r:"+rx]=1; refiere.push({rx, t:SINT_RX[rx]}); }
      // one entry each, tagged with where it comes from, so a report can choose
      for(const r of refiere)
        log.push({d:dia,tipo:"sintoma", ...r, t:r.t[0].toUpperCase()+r.t.slice(1)+"."});

      /* ---- crisis ---- */
      for(const org of ORGANOS){
        if(s.carga[org]>s.reserva[org] && !s.crisis.includes(org)){
          s.crisis.push(org);
          log.push({d:dia,tipo:"crisis",
            t:`Crisis de ${NOMBRE_ORG[org]}: la carga pasó la reserva del sujeto.`});
          if(s.crisis.length>=2){
            s.vivo=false;
            log.push({d:dia,tipo:"muerte",t:"El sujeto no resistió el segundo episodio."});
          }
        }
      }

      s.historia.push({dia, carga:{...s.carga}, dano:{...s.dano},
        etapa:{...s.etapa}, detalle:JSON.parse(JSON.stringify(s.detalle)),
        pico:picoHoy, sumado, recuperado, red,
        slots:[...activo.slots], rx:[...activo.rx],
        crisis:[...s.crisis], vivo:s.vivo,
        medidas:Object.fromEntries(desviosDe(s).map(d=>
          [d.id+"|"+d.prop, medida(d.prop,d.etapa)]))});

      if(!s.vivo) break;
      if(dia+1>=hasta){ st.hora=hora+1; st.picoDia=picoDia; break; }
    }
  }
  st.hora = s.vivo ? Math.max(st.hora, Math.min(hasta,total)*24) : total*24;
  s.log = (s.log && opc) ? s.log.concat(log) : log;
  return log;
}

/** How far a property has to move on this part before anyone can see it. */
export function visibleDesde(id, prop){
  const v = PIEZA[SLOT[id].k].vis * PROP[prop].vis;
  if(v <= 0.05) return 9;            // nunca: solo en un analisis
  return Math.max(1, Math.ceil(3.2 - v*2.6));
}
const desviosDe = s => Object.entries(s.etapa).filter(([,v])=>Math.abs(v)>=MEDIBLE)
  .map(([k,v])=>{ const [id,prop]=partes(k); return {id,prop,etapa:v}; });

/** True when a resumable run still has days left in it. */
export const quedaTratamiento = (opc,total) => !!opc && opc.estado.hora < (total||30)*24;
