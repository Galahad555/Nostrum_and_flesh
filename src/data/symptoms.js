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
 nervioso:[[14,"mareos al incorporarse"],[38,"cefalea persistente y hormigueo en las manos"],[72,"temblor y habla trabada"]],
 corazon:[[12,"palpitaciones al acostarse"],[30,"taquicardia en reposo y falta de aire"],[58,"dolor en el pecho que no cede"]]
};
export const SINT_COMP = {
 "cartilago/distal":["molestia sorda en las manos","dolor óseo en manos y pies, le cuesta cerrar el puño","dolor óseo intenso, no puede sostener objetos"],
 "cartilago/axial":["puntadas en las costillas al respirar hondo","dolor costal constante","dolor torácico, respiración superficial"],
 "cartilago/craneal":["presión en la mandíbula","dolor mandibular al masticar","dolor facial, no tolera comida sólida"],
 "oseo/general":["dolor profundo en las tibias","dolor óseo al apoyar el peso","dolor constante, camina con dificultad"],
 "muscular/general":["agujetas que no se van","músculos duros y doloridos al tacto","rigidez marcada, no completa el rango de movimiento"],
 "muscular/rapido":["temblor fino después del esfuerzo","calambres bruscos al forzar","contracturas que lo despiertan de noche"],
 "muscular/lento":["piernas pesadas al caminar","fatiga en cualquier esfuerzo sostenido","no puede mantenerse de pie mucho rato"],
 "muscular/cardiaco":["el corazón le late fuerte al subir escaleras","palpitaciones en reposo","opresión en el pecho con el mínimo esfuerzo"],
 "dermico/general":["picazón y tirantez en la piel","piel seca y descamada","piel agrietada con lesiones abiertas"],
 "dermico/pigmento":["se le oscurecieron los lunares","manchas desparejas en cara y manos","pigmentación irregular en todo el cuerpo"],
 "adiposo/general":["sudoración nocturna","calor constante y pérdida de apetito","no tolera el abrigo, suda en reposo"],
 "hematopoyetico/medula":["dolor profundo en el esternón","dolor óseo y cabeza pesada","cefalea intensa y visión borrosa"],
 "vascular/general":["se le marcan venas nuevas en los brazos","enrojecimiento y calor en la piel","hematomas espontáneos"],
 "nervioso/central":["somnolencia durante el día","torpeza y confusión leve","desorientación, no ubica la fecha"],
 "nervioso/periferico":["hormigueo en los dedos","pinchazos en manos y pies","pierde sensibilidad en las puntas de los dedos"],
 "ocular/retina":["le molesta la luz del día","visión con halos alrededor de las luces","no tolera la luz directa"],
 "visceral/hepatorenal":["pesadez después de comer","molestia en el flanco derecho","dolor abdominal persistente"]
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
 oxandrolona:"la voz le bajó de tono",
 clenbuterol:"temblor en las manos y no puede dormir",
 levotiroxina:"adelgazó sin proponérselo y está irritable",
 melanotan:"náuseas la media hora posterior a cada toma",
 insulina:"sudor frío y hambre repentina una hora después de la toma",
 orlistat:"molestias intestinales después de cada comida",
 dexametasona:"cara redondeada y le cuesta conciliar el sueño",
 finasterida:"refiere menos libido",
 hierro:"materia fecal oscura, esperable con hierro",
 vegf:"zonas tibias y enrojecidas donde se inyectó",
 ngf:"dolor a lo largo del nervio, como una quemadura"
};
export const UNIDAD = {
 "cartilago/distal":["longitud de falange media","mm"],
 "cartilago/axial":["perímetro torácico","mm"],
 "cartilago/craneal":["proyección mandibular","mm"],
 "oseo/general":["densidad mineral ósea","mg/cm³"],
 "muscular/general":["sección muscular","mm²"],
 "muscular/rapido":["proporción de fibra rápida","%"],
 "muscular/lento":["densidad mitocondrial","índice"],
 "muscular/cardiaco":["fracción de eyección","%"],
 "dermico/general":["espesor dérmico","µm"],
 "dermico/pigmento":["índice de melanina","u"],
 "adiposo/general":["grasa corporal","%"],
 "hematopoyetico/medula":["hematocrito","%"],
 "vascular/general":["densidad capilar","cap/mm²"],
 "nervioso/central":["latencia nociceptiva","ms"],
 "nervioso/periferico":["velocidad de conducción","m/s"],
 "ocular/retina":["umbral escotópico","log cd/m²"],
 "visceral/hepatorenal":["función de filtrado","%"]
};
