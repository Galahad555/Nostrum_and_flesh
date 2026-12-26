/**
 * What the subject reports. Organ damage reads the same wherever it lands;
 * a property moving reads differently depending on which way it went, and the
 * part's name is slotted in, so no symptom has to be written per part.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const SINT_ORG = {
 higado:[[14,"náuseas al despertar"],[38,"vómitos y orina oscura"],[72,"se le pusieron amarillas las escleróticas"]],
 rinon:[[14,"hinchazón en los tobillos"],[38,"orina escasa y calambres"],[72,"edema generalizado, no retiene líquido"]],
 inmune:[[14,"febrícula por las tardes"],[38,"fiebre y ganglios inflamados"],[72,"infección oportunista en la boca"]],
 nervioso:[[14,"mareos al incorporarse"],[38,"cefalea persistente y hormigueo en las manos"],[72,"temblor y habla trabada"]],
 corazon:[[12,"palpitaciones al acostarse"],[30,"taquicardia en reposo y falta de aire"],[58,"dolor en el pecho que no cede"]]
};

/** {p} is replaced with the part. Three steps per direction. */
export const SINT_PROP = {
 tamano:{
  mas:["tirantez en {p}","dolor sordo en {p}, le queda incómoda","dolor franco en {p}, le cuesta usarla"],
  menos:["{p} se le afinó","{p} perdió volumen y se le marca","{p} quedó visiblemente más chica"]},
 dureza:{
  mas:["rigidez en {p}","{p} se le siente dura al tacto","{p} perdió elasticidad por completo"],
  menos:["molestia profunda en {p}","dolor al apoyar peso sobre {p}","{p} cede, teme que se le quiebre"]},
 fuerza:{
  mas:["calambres en {p} después del esfuerzo","contracturas en {p} que lo despiertan","{p} se le contrae sola"],
  menos:["{p} le responde con retraso","flojedad marcada en {p}","{p} casi no le responde"]},
 movilidad:{
  mas:["inquietud en {p}","temblor fino en {p}","movimientos de {p} que no controla"],
  menos:["{p} le cuesta arrancar","rigidez al mover {p}","{p} se le quedó dura"]},
 sensibilidad:{
  mas:["{p} le molesta al roce","dolor al mínimo contacto en {p}","no tolera que le toquen {p}"],
  menos:["hormigueo en {p}","{p} se le duerme","perdió sensibilidad en {p}"]},
 irrigacion:{
  mas:["{p} se le pone caliente y colorada","venas marcadas en {p}","hematomas espontáneos en {p}"],
  menos:["{p} se le enfría","{p} se le pone pálida y le duele","dolor isquémico en {p}"]}
};

export const SINT_RX = {
 dmso:"gusto a ajo en la boca; el aliento le cambió",
 retinoico:"labios partidos y sequedad en los ojos",
 colchicina:"diarrea y dolor abdominal",
 epo:"sensación de cabeza pesada y presión alta",
 magnesio:"sofocos y sensación de calor",
 hialuronidasa:"ardor en el sitio de inyección",
 deferoxamina:"orina de color rojizo, esperable con este protector",
 somatotropina:"las manos y los pies le quedaron hinchados al despertar",
 testosterona:"la voz le bajó de tono y le salió acné",
 estradiol:"retención de líquido y cambios de humor",
 oxandrolona:"la voz le bajó de tono",
 clenbuterol:"temblor en las manos y no puede dormir",
 adrenalina:"el corazón se le disparó y quedó temblando una hora",
 efedrina:"boca seca, taquicardia y nervios",
 cafeina:"no pegó un ojo en toda la noche",
 cortisol:"cara redondeada, hambre constante y mal dormir",
 botulinica:"la zona le quedó muerta, no la puede mover",
 lidocaina:"la zona quedó dormida un par de horas",
 capsaicina:"ardor fuerte en la zona antes de que se le duerma",
 nicotina:"manos frías y ganas de fumar",
 minoxidil:"le bajó la presión y se le hinchan los tobillos",
 valeriana:"somnolencia durante todo el día",
 ginkgo:"dolor de cabeza leve y sangrado de encías",
 ginseng:"le cuesta dormirse",
 curcuma:"le tiñó de amarillo todo lo que tocó",
 edta:"calambres y hormigueo alrededor de la boca",
 insulina:"sudor frío y hambre repentina una hora después de la toma",
 orlistat:"molestias intestinales después de cada comida",
 dexametasona:"cara redondeada y le cuesta conciliar el sueño",
 hierro:"materia fecal oscura, esperable con hierro",
 vegf:"zonas tibias y enrojecidas donde se inyectó",
 ngf:"dolor a lo largo del nervio, como una quemadura"
};
