/**
 * Traits a subject can develop.
 *
 * Seven fields each: tissue, triggering mechanism, per-stage thresholds in UR,
 * whether it needs scaffold material, the stage at which it becomes visible
 * (9 = never visible to the naked eye, only in an analysis), whether it
 * reverts when treatment stops, and a one-line description.
 *
 * No two traits share a compartment and a mechanism: that pair is the address
 * the engine reads, so a duplicate would make them indistinguishable.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const RASGOS = [
 {n:"Falanges alargadas",c:"cartilago/distal",m:"regulador",u:[100,230,420,680],and:1,vis:3,rev:0,
  d:"Los dedos ganan longitud. Alcance y envergadura de la mano."},
 {n:"Caja torácica engrosada",c:"cartilago/axial",m:"regulador",u:[125,280,480,760],and:1,vis:2,rev:0,
  d:"Costillas más gruesas. Protege los órganos y aguanta golpes."},
 {n:"Prominencia mandibular",c:"cartilago/craneal",m:"regulador",u:[115,255,445,710],and:1,vis:1,rev:0,
  d:"La mandíbula se proyecta. Casi nadie lo pide: aparece solo."},
 {n:"Densidad ósea",c:"oseo/general",m:"regulador",u:[140,320,560,890],and:1,vis:9,rev:0,
  d:"Hueso más denso. Sostiene la masa muscular que se le cuelgue encima."},

 {n:"Masa muscular",c:"muscular/general",m:"regulador",u:[150,340,590,940],and:1,vis:2,rev:1,
  d:"Sección transversal del músculo. Se ve, pesa y pide oxígeno."},
 {n:"Fibras rápidas",c:"muscular/rapido",m:"regulador",u:[110,250,440,700],and:0,vis:9,rev:1,
  d:"Fuerza explosiva por unidad de sección. No se nota mirándolo."},
 {n:"Resistencia a la fatiga",c:"muscular/lento",m:"regulador",u:[120,270,470,750],and:0,vis:9,rev:1,
  d:"Densidad mitocondrial. Rinde en esfuerzo largo, no en el corto."},

 {n:"Piel engrosada",c:"dermico/general",m:"regulador",u:[75,180,330,530],and:0,vis:2,rev:0,
  d:"Dermis más gruesa. Aguanta abrasión, calor y radiación térmica."},
 {n:"Pigmentación",c:"dermico/pigmento",m:"regulador",u:[60,140,260,420],and:0,vis:2,rev:1,
  d:"Melanina. El cambio más barato y más evidente del catálogo."},

 {n:"Termogénesis",c:"adiposo/general",m:"regulador",u:[130,300,520,830],and:0,vis:9,rev:1,
  d:"Grasa parda activa. Tolerancia al frío a costa de consumo."},
 {n:"Masa grasa reducida",c:"adiposo/general",m:"inhibidor",u:[95,215,375,600],and:0,vis:2,rev:1,
  d:"Frena el depósito de grasa. Se nota en el contorno."},

 {n:"Eritrocitosis",c:"hematopoyetico/medula",m:"regulador",u:[200,460,840,1380],and:1,vis:9,rev:1,
  d:"Más glóbulos rojos. Sin hierro de andamio no se fabrica ninguno."},
 {n:"Vascularización",c:"vascular/general",m:"regulador",u:[145,330,575,915],and:0,vis:9,rev:1,
  d:"Más capilares. Mejora la entrega de todo lo que venga después."},

 {n:"Memoria de trabajo",c:"nervioso/central",m:"regulador",u:[300,690,1200,1950],and:1,vis:9,rev:1,
  d:"Plasticidad cortical. El rasgo más caro y más lento que existe."},
 {n:"Umbral de dolor elevado",c:"nervioso/central",m:"inhibidor",u:[175,380,635,965],and:0,vis:9,rev:0,
  d:"Sube la tolerancia nociceptiva. Permanente, y eso es un problema."},
 {n:"Velocidad de conducción",c:"nervioso/periferico",m:"regulador",u:[210,470,820,1300],and:1,vis:9,rev:0,
  d:"Mielina más gruesa. Tiempo de reacción más corto."},
 {n:"Agudeza en poca luz",c:"ocular/retina",m:"regulador",u:[165,370,640,1020],and:1,vis:9,rev:1,
  d:"Densidad de bastones. Ver con poca luz, peor con mucha."},

 {n:"Capacidad de depuración",c:"visceral/hepatorenal",m:"regulador",u:[190,430,750,1200],and:1,vis:9,rev:1,
  d:"Hígado y riñón filtran más. Sube la reserva para lo que venga."}];

/**
 * Dependencies: a trait that cannot grow past its gate without another.
 * Below the gate the requested growth is cut to FRENO and the surplus signal
 * turns into organ load instead.
 */
export const FRENO = 0.4;
export const DEPENDE = {
 "Masa muscular":        [{de:"Vascularización", et:1, org:"corazon"}],
 "Fibras rápidas":       [{de:"Eritrocitosis",   et:1, org:"corazon"}],
 "Memoria de trabajo":   [{de:"Vascularización", et:2, org:"nervioso"}],
 "Agudeza en poca luz":  [{de:"Vascularización", et:1, org:"nervioso"}]};

/** Pushing one of a pair past a combined 5 stages drags the other back down. */
export const ANTAGONISTAS = [
 ["Fibras rápidas","Resistencia a la fatiga"],
 ["Masa grasa reducida","Termogénesis"],
 ["Umbral de dolor elevado","Velocidad de conducción"]];
export const TOPE_PAR = 5;

/** Traits that improve the subject for every later treatment. */
export const SINERGIA = {
 "Capacidad de depuración":{reserva:0.12},
 "Vascularización":{entrega:0.08}};
