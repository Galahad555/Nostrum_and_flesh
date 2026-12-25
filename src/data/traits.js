/**
 * Traits a subject can develop.
 *
 * Six fields each: tissue, triggering mechanism, per-stage thresholds in UR,
 * whether it needs scaffold material, the stage at which it becomes visible,
 * and whether it reverts when treatment stops.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const RASGOS = [
 {n:"Falanges alargadas",c:"cartilago/distal",m:"regulador",u:[100,230,420,680],and:1,vis:3,rev:0},
 {n:"Caja torácica engrosada",c:"cartilago/axial",m:"regulador",u:[125,280,480,760],and:1,vis:2,rev:0},
 {n:"Prominencia mandibular",c:"cartilago/craneal",m:"regulador",u:[115,255,445,710],and:1,vis:1,rev:0},
 {n:"Piel engrosada",c:"dermico/general",m:"regulador",u:[75,180,330,530],and:0,vis:2,rev:0},
 {n:"Eritrocitosis",c:"hematopoyetico/medula",m:"regulador",u:[260,600,1100,1800],and:0,vis:4,rev:1},
 {n:"Umbral de dolor elevado",c:"nervioso/central",m:"inhibidor",u:[175,380,635,965],and:0,vis:4,rev:0}];
