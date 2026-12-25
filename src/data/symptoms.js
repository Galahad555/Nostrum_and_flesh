/**
 * Subjective symptoms and clinical measurements reported in the daily log.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const SINT_ORG = {
 higado:[[14,"náuseas al despertar"],[38,"vómitos y orina oscura"],[72,"se le pusieron amarillas las escleróticas"]],
 rinon:[[14,"hinchazón en los tobillos"],[38,"orina escasa y calambres"],[72,"edema generalizado, no retiene líquido"]],
 inmune:[[14,"febrícula por las tardes"],[38,"fiebre y ganglios inflamados"],[72,"infección oportunista en la boca"]],
 nervioso:[[14,"mareos al incorporarse"],[38,"cefalea persistente y hormigueo en las manos"],[72,"temblor y habla trabada"]]
};
export const SINT_COMP = {
 "cartilago/distal":["molestia sorda en las manos","dolor óseo en manos y pies, le cuesta cerrar el puño","dolor óseo intenso, no puede sostener objetos"],
 "cartilago/axial":["puntadas en las costillas al respirar hondo","dolor costal constante","dolor torácico, respiración superficial"],
 "cartilago/craneal":["presión en la mandíbula","dolor mandibular al masticar","dolor facial, no tolera comida sólida"],
 "dermico/general":["picazón y tirantez en la piel","piel seca y descamada","piel agrietada con lesiones abiertas"],
 "muscular/general":["calambres nocturnos","calambres y debilidad al subir escaleras","debilidad marcada en las piernas"],
 "hematopoyetico/medula":["dolor profundo en el esternón","dolor óseo y cabeza pesada","cefalea intensa y visión borrosa"],
 "nervioso/central":["somnolencia durante el día","torpeza y confusión leve","desorientación, no ubica la fecha"]
};
export const SINT_RX = {
 dmso:"gusto a ajo en la boca; el aliento le cambió",
 retinoico:"labios partidos y sequedad en los ojos",
 colchicina:"diarrea y dolor abdominal",
 epo:"sensación de cabeza pesada y presión alta",
 magnesio:"sofocos y sensación de calor",
 hialuronidasa:"ardor en el sitio de inyección",
 deferoxamina:"orina de color rojizo, esperable con este protector"
};
export const UNIDAD = {
 "cartilago/distal":["longitud de falange media","mm"],
 "cartilago/axial":["perímetro torácico","mm"],
 "cartilago/craneal":["proyección mandibular","mm"],
 "dermico/general":["espesor dérmico","µm"],
 "muscular/general":["sección muscular","mm²"],
 "hematopoyetico/medula":["hematocrito","%"],
 "nervioso/central":["latencia nociceptiva","ms"],
 "visceral/hepatorenal":["función de filtrado","%"]
};
