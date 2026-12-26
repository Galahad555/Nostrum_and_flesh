/**
 * The simulation. Hour by hour for thirty days.
 *
 * Traits respond to accumulated exposure; organ damage responds to the daily
 * peak. A full state snapshot is recorded at the end of every day so the UI
 * can be scrubbed back and forth without re-running anything.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { COMP, K, ORGANOS, cero } from '../data/tissues.js';
import { VIAS } from '../data/routes.js';
import { RASGOS, DEPENDE, FRENO, ANTAGONISTAS, TOPE_PAR } from '../data/traits.js';
import { SINT_ORG, SINT_COMP, SINT_RX, UNIDAD } from '../data/symptoms.js';
import { CARGA_K, CARGA_EXP, RECUP_FIJA, RECUP_PROP, POT_MAX, POT_ESCALA, FUGA_CARGA } from './constants.js';
import { componer } from './compound.js';
import { reparto } from './distribution.js';

/** Antagonist lookup, built once: each trait maps to the one it competes with. */
const PAREJA={};
for(const [x,y] of ANTAGONISTAS){ PAREJA[x]=y; PAREJA[y]=x; }

/**
 * Run a treatment, or a stretch of one.
 *
 * Called with nine arguments it runs the whole thing and returns the log,
 * which is what the tests and any non-interactive caller want. Pass `opc` and
 * it becomes resumable: `opc.estado` carries the hour, the concentrations and
 * the circulating protector across calls, and `opc.hasta` stops it after that
 * day so the player can decide something and the run can continue with a
 * changed plan. Nothing about the arithmetic changes — only where the loop
 * starts and stops.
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
  for(let hora=st.hora; hora<total*24; hora++){
    const dia=Math.floor(hora/24);
    if(hora%24===0 && setDias.has(dia)){
      for(const [clave,mapa] of Object.entries(frac)){
        const r=ef[clave].r;
        for(const [kk,fr] of Object.entries(mapa)){
          const key=clave+"@"+kk;
          conc[key]=(conc[key]||0)+fr*(r.pot/100)*dosis*100/dil;
        }
      }
      // los protectores no tienen diana: circulan y protegen en proporcion a cuanto pusiste
      for(const [clave,o] of Object.entries(ef)){
        if(o.r.mec!=="protector") continue;
        const bd=Math.min(1,VIAS[via].b+VIAS[via].l*o.r.lip);
        prot[clave]=(prot[clave]||0)+(o.r.pot/100)*dosis*100*o.d*o.f*o.r.pur*bd/dil;
      }
      log.push({d:dia,tipo:"dosis",t:`Dosis administrada — ${VIAS[via].n.toLowerCase()}, ${dosis.toFixed(2)}×`});
    }
    for(const key of Object.keys(conc)){
      const [clave,kk]=key.split("@");
      const r=ef[clave].r, c=conc[key];
      if(c<.01){conc[key]=0;continue}
      if(["regulador","inhibidor"].includes(r.mec))
        s.auc[kk+"|"+r.mec]+=c/24;
      else if(r.mec==="potenciador")
        s.auc[kk+"|potenciador"]+=c/24;
      else if(r.mec==="andamio")
        // se convierte acá, para que material y señal se comparen directo
        s.auc[kk+"|andamio"]+=c/24*0.15;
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
          s.carga[org]+=Math.pow(c/100,CARGA_EXP)*(val/100)*CARGA_K;
      }
      const activo = {comp:new Set(), rx:new Set()};
      for(const key of Object.keys(picoDia)){
        if(picoDia[key] < 1) continue;
        const [clave,kk] = key.split("@");
        activo.comp.add(kk); activo.rx.add(clave.replace(/^sub_/,""));
      }
      picoDia={};
      const sumado={}, trasDano={...s.carga};
      for(const org of Object.keys(s.carga)) sumado[org]=s.carga[org]-cargaAntes[org];
      for(const org of Object.keys(s.carga)){
        const v=s.carga[org];
        s.carga[org]=Math.max(0,v-(RECUP_FIJA+v*RECUP_PROP));
      }
      const pTot=Object.values(prot).reduce((a,b)=>a+b,0);
      if(pTot>0.5){
        const red=0.60*(1-Math.exp(-pTot/70));   // techo 60%, cada unidad rinde menos
        for(const org of Object.keys(s.carga)) s.carga[org]*=(1-red);
      }
      const recuperado={};
      for(const org of Object.keys(s.carga)){
        recuperado[org]=trasDano[org]-s.carga[org];
        s.cargaPico[org]=Math.max(s.cargaPico[org],s.carga[org]);
      }

      for(const g of RASGOS){
        // un potenciador no construye nada: multiplica la senal que ya hay
        const mult = 1 + POT_MAX*(1-Math.exp(-(s.auc[g.c+"|potenciador"]||0)/POT_ESCALA));
        let a=s.auc[g.c+"|"+g.m]*s.sens*mult;
        const and=s.auc[g.c+"|andamio"]*s.nutricion;
        // dependencias: sin el rasgo que lo habilita el crecimiento se frena
        // y la senal que sobra se va en carga sobre un organo
        let freno=null;
        for(const dep of (DEPENDE[g.n]||[])){
          if((s.etapas[dep.de]||0) < dep.et){
            s.carga[dep.org] += a*(1-FRENO)*FUGA_CARGA;
            a *= FRENO; freno=dep;
          }
        }
        if(freno && !s.frenoAvisado[g.n]){
          s.frenoAvisado[g.n]=1;
          log.push({d:dia,tipo:"hallazgo",
            t:`${g.n} no avanza: falta ${freno.de} en etapa ${freno.et} o mas. `+
              `La senal que sobra la paga el ${freno.org}.`});
        }
        // el material disponible limita de forma continua: 1 de andamio sostiene 0.15 de senal
        const sostiene = g.and ? and : Infinity;
        const efectiva = Math.min(a, sostiene);
        s.detalle[g.n] = {senal:a, sostiene, efectiva, mult, freno:freno?freno.de:null};
        let et=0; g.u.forEach((u,i)=>{ if(efectiva>=u) et=i+1; });
        // antagonismo: el par no puede sumar mas de TOPE_PAR etapas entre los dos
        const par = PAREJA[g.n];
        if(par){
          const tope = Math.max(0, TOPE_PAR-(s.etapas[par]||0));
          if(et>tope){
            et=tope;
            if(!s.topeAvisado[g.n]){
              s.topeAvisado[g.n]=1;
              log.push({d:dia,tipo:"hallazgo",
                t:`${g.n} toca techo en etapa ${et}: compite con ${par} por el mismo tejido.`});
            }
          }
        }
        if(g.and && sostiene < a*0.92 && !s.deficit[g.n]){
          s.deficit[g.n]=1;
          log.push({d:dia,tipo:"hallazgo",
            t:`${g.n}: la senal supera al material disponible. El cuerpo moviliza calcio de otros huesos.`});
        }
        if(et>s.etapas[g.n]){
          s.etapas[g.n]=et;
          const v = et>=g.vis;
          log.push({d:dia,tipo:v?"vis":"rasgo",
            t:`${g.n} → etapa ${et}${v?"  ·  VISIBLE A SIMPLE VISTA":""}`});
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
        if(niv > ant){
          niv = ant+1;                      // de a un escalon por dia, no de golpe
          s.sint["o:"+org]=niv; refiere.push(escala[niv-1][1]);
        }
      }
      for(const kk of activo.comp){
        const esc = SINT_COMP[kk]; if(!esc) continue;
        const a = (s.auc[kk+"|regulador"]||0)+(s.auc[kk+"|inhibidor"]||0);
        let niv = a>420?3 : a>180?2 : a>60?1 : 0;
        const ant = s.sint["c:"+kk]||0;
        if(niv > ant){ niv = ant+1; s.sint["c:"+kk]=niv; refiere.push(esc[niv-1]); }
      }
      for(const rx of activo.rx){
        if(SINT_RX[rx] && !s.sint["r:"+rx]){ s.sint["r:"+rx]=1; refiere.push(SINT_RX[rx]); }
      }
      if(refiere.length)
        log.push({d:dia,tipo:"sintoma",t:"El sujeto refiere "+refiere.join("; ")+"."});

      /* ---- medicion periodica de la region mas expuesta ---- */
      if(dia>0 && dia%3===0){
        let mejor=null, maxA=0;
        for(const c of COMP){ const kk=K(c);
          const a=(s.auc[kk+"|regulador"]||0)+(s.auc[kk+"|inhibidor"]||0);
          if(a>maxA){ maxA=a; mejor=kk; } }
        if(mejor && maxA>8){
          const g = RASGOS.find(x=>x.c===mejor);
          const [etq,uni] = UNIDAD[mejor] || ["exposición","u"];
          const prev = s.medAnt||0; s.medAnt = maxA;
          const base = {"cartilago/distal":[48,.010],"cartilago/axial":[880,.050],
            "cartilago/craneal":[12,.008],"oseo/general":[1150,.080],
            "dermico/general":[1200,.900],"dermico/pigmento":[22,.030],
            "muscular/general":[4200,1.20],"muscular/rapido":[38,.012],
            "muscular/lento":[52,.012],"muscular/cardiaco":[64,-.004],
            "adiposo/general":[18,-.006],"hematopoyetico/medula":[44,.006],
            "vascular/general":[320,.140],"nervioso/central":[310,.080],
            "nervioso/periferico":[48,.015],"ocular/retina":[0.90,-.0012],
            "visceral/hepatorenal":[100,-.01]}[mejor]||[0,1];
          const val = base[0]+maxA*base[1], delta = (maxA-prev)*base[1];
          let camino = "";
          if(g){
            const et = s.etapas[g.n]||0;
            if(g.and){
              if(s.auc[mejor+"|andamio"]*s.nutricion < maxA*0.92 && et<4)
                camino = ` · frenado: no hay material para seguir`;
            }
            if(!camino){
              if(et<4){ const u=g.u[et];
                camino = ` · ${Math.min(99,Math.round(maxA/u*100))}% del camino a etapa ${et+1}`; }
              else camino = " · etapa máxima";
            }
          }
          const quieto = Math.abs(delta) < 0.05;
          if(!quieto || !s.quietoAvisado){
            if(quieto) s.quietoAvisado = 1; else s.quietoAvisado = 0;
            log.push({d:dia,tipo:"medicion",
              t: quieto ? `Control: ${etq} estable en ${val.toFixed(1)} ${uni}. El compuesto ya se eliminó.`
                : `Control: ${etq} ${val.toFixed(1)} ${uni} (${delta>=0?"+":""}${delta.toFixed(1)})${camino}`});
          }
        }
      }

      for(const [org,val] of Object.entries(s.carga)){
        if(val>s.reserva[org] && !s.crisis.includes(org)){
          s.crisis.push(org);
          log.push({d:dia,tipo:"crisis",
            t:`EPISODIO CRÍTICO — fallo ${org}: carga ${Math.round(val)} sobre reserva ${s.reserva[org]}`});
          if(s.crisis.length>=2){
            s.vivo=false;
            log.push({d:dia,tipo:"crisis",t:"Sujeto no recuperable. Se cierra el expediente."});
          }
        }
      }
      // foto completa del dia: todo lo que el motor sabe en este momento
      s.historia.push({
        dia,
        conc: Object.fromEntries(Object.entries(conc).filter(([,v])=>v>0.01)),
        pico: picoHoy,
        auc: {...s.auc},
        carga: {...s.carga},
        sumado, recuperado,
        dano: {...(s.dano||{})},
        cargaPico: {...s.cargaPico},
        etapas: {...s.etapas},
        detalle: JSON.parse(JSON.stringify(s.detalle)),
        prot: Object.values(prot).reduce((a,b)=>a+b,0),
        crisis: [...s.crisis],
        vivo: s.vivo,
        dil
      });
      if(!s.vivo) break;
      if(dia+1>=hasta){ st.hora=hora+1; st.picoDia=picoDia; break; }
    }
  }
  st.hora = s.vivo ? Math.max(st.hora, Math.min(hasta,total)*24) : total*24;
  s.log = (s.log && opc) ? s.log.concat(log) : log;
  return log;
}

/** True when a resumable run still has days left in it. */
export const quedaTratamiento = (opc,total) => !!opc && opc.estado.hora < (total||30)*24;
