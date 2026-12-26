/**
 * The job bank: every work order the lab can be offered, written by hand.
 *
 * A job declares a client, a brief and its clauses — and nothing else. The
 * level and the fee are read off the clauses by `src/game/difficulty.js`, so
 * nothing here can promise a beginner a job nobody can do. `nv` is the
 * author's intent, and a test fails if the arithmetic disagrees with it: that
 * is the whole point of writing it down twice.
 *
 * How to add one, and what each level means, is in `docs/missions.md`.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { CL } from '../game/clauses.js';

/** key · intended level · client · heat · brief · clauses · extras */
const J = (k, nv, cli, calor, txt, cl, extra) => ({k, nv, cli, calor, txt, cl, ...(extra||{})});

export const TRABAJOS = [

/* ---------- Nivel 0 · mandados ---------------------------------------
   Una pieza, una propiedad, poca cantidad y nadie mirando. Entran con
   cualquier prestigio y se pagan como lo que son. --------------------- */

 J("n0-menique", 0, "Luthería Bergara", 0,
   "Un alumno no llega al traste con el meñique. El luthier ya le bajó la acción a la guitarra y no alcanza.",
   [CL.minimoReal("menique:i","tamano",0.3)]),

 J("n0-botin", 0, "Zapatería a medida Brum", 0,
   "Un cliente de toda la vida tiene el dedo gordo más largo que la horma. Prefiere arreglar el pie antes que el botín.",
   [CL.minimoReal("gordo:d","tamano",-0.3)]),

 J("n0-nariz", 0, "Consultorio Dalmasso", 0,
   "Rinoplastia sin quirófano. Pide poco: que no se le note que se hizo algo, pero no le molesta que se vea mejor.",
   [CL.minimoReal("nariz","tamano",-0.4)]),

 J("n0-incisivos", 0, "Estudio de imagen Prat", 0,
   "Una campaña de blanqueamiento. Quieren los incisivos un poco más largos para la foto del antes y el después.",
   [CL.minimoReal("dientes","tamano",0.8)]),

 J("n0-indice", 0, "Taller de relojería Kuhn", 0,
   "El relojero perdió tacto en el índice derecho después de una quemadura. Quiere volver a sentir el rubí.",
   [CL.minimo("indice:d","sensibilidad",1)]),

 J("n0-oreja", 0, "Consultorio Dalmasso", 0,
   "Tiene una oreja más grande que la otra desde siempre. Quiere emparejarlas, y le da igual cuál de las dos se mueva.",
   [CL.minimoReal("oreja:i","tamano",-0.4)]),

 J("n0-guante", 0, "Cooperativa de estibadores", 0,
   "Un estibador usa guantes dos talles más chicos que la mano. Prefieren agrandar el guante, pero el guante es reglamentario.",
   [CL.minimoReal("mano:d","tamano",-0.8)]),

 J("n0-pulgar", 0, "Maderera Pons", 0,
   "Al encargado se le astilla el pulgar contra la sierra. Quiere el hueso más duro y nada más.",
   [CL.minimo("pulgar:d","dureza",1), CL.plazo(26)]),

 J("n0-remo", 0, "Federación de remo", 2,
   "Un juvenil necesita un poco más de antebrazo para la prueba de clasificación. No pasa control hasta marzo.",
   [CL.minimo("antebrazo:d","fuerza",1)]),

 J("n0-pliegue", 0, "Clínica Ferrer", 0,
   "Paciente privado. Quiere bajar un pliegue antes de una cirugía programada: el cirujano se lo pidió.",
   [CL.minimoReal("grasa","tamano",-1.5)]),

 J("n0-sabor", 0, "Sanatorio del Este", 0,
   "Un paciente vomita cada toma de su medicación por el sabor. Si siente menos, la toma.",
   [CL.minimo("lengua","sensibilidad",-1)]),

 J("n0-agarre", 0, "Encargo particular", 0,
   "Una escaladora tiene el segundo dedo del pie corto y pierde el canto. Pide medio centímetro, no más.",
   [CL.minimoReal("dedo2:d","tamano",0.3)]),

 J("n0-pantorrilla", 0, "Club Atlético Sarandí", 2,
   "Un lateral vuelve de una lesión larga y le falta pantorrilla de ese lado. Nadie va a mirar con lupa.",
   [CL.minimo("pantorrilla:i","fuerza",1), CL.plazo(27)]),

 J("n0-anular", 0, "Orquesta municipal", 0,
   "Una violista no llega a la décima. Con un poco de anular izquierdo, llega.",
   [CL.minimoReal("anular:i","tamano",0.3)]),

 J("n0-callo", 0, "Astillero Mazzola", 0,
   "A los que trabajan en cubierta se les parte la planta del pie. Quieren el pie más duro, uno para probar.",
   [CL.minimo("pie:d","dureza",1), CL.plazo(25)]),

 J("n0-chico", 0, "Ortopedia Vence", 0,
   "El dedo chico del pie le roza en todos los zapatos. Pide que lo achiquen y se va.",
   [CL.minimoReal("dedo5:d","tamano",-0.2)]),

 J("n0-mayor", 0, "Cátedra de fisiología aplicada", 0,
   "Estudio de dosis-respuesta en falange. Les sirve tanto un éxito como un fracaso bien documentado.",
   [CL.minimo("mayor:i","tamano",1)], {pagaFallo:1}),

 J("n0-cuello", 0, "Seguridad Patagonia SRL", 2,
   "Un custodio quiere el cuello más ancho. Es estética de oficio: cuanto más, mejor.",
   [CL.minimo("cuello","tamano",1)]),

 J("n0-ojo", 0, "Instituto Lacroze", 0,
   "Un paciente con fotofobia severa. Pide que el ojo sienta menos, aunque sea un poco.",
   [CL.minimo("ojo:i","sensibilidad",-1)]),

 J("n0-tercero", 0, "Encargo particular", 0,
   "Un bailarín tiene el tercer dedo más largo que el gordo y se le monta en punta. Quiere emparejarlo.",
   [CL.minimoReal("dedo3:i","tamano",-0.3)]),

/* ---------- Nivel 1 · trabajo simple ---------------------------------
   Una pieza, una cantidad en serio, y una o dos condiciones fáciles.
   Es el primer trabajo donde hace falta pensar la pauta. ------------- */

 J("n1-luthier", 1, "Taller ortopédico Vence", 0,
   "Un luthier perdió alcance después de un accidente. Con medio centímetro de meñique vuelve a tocar, y firma lo que haya que firmar.",
   [CL.minimo("menique:i","tamano",2), CL.plazo(25)]),

 J("n1-colada", 1, "Fundición Arlt y Cía.", 0,
   "Operarios de colada. Necesitan piel que aguante la radiación térmica, y no les molesta que se note.",
   [CL.minimo("piel","dureza",2), CL.plazo(27)]),

 J("n1-estiba", 1, "Cooperativa de estibadores", 0,
   "Turnos de diez horas cargando a mano. Quieren antebrazos y no quieren que nadie termine en el hospital.",
   [CL.minimo("antebrazo:d","fuerza",2), CL.sinCrisis()]),

 J("n1-lengua", 1, "Encargo particular · intermediario", 2,
   "Un imitador quiere más lengua para los registros graves. No pregunta por los riesgos y no le interesa el aspecto.",
   [CL.minimo("lengua","tamano",2)]),

 J("n1-mandibula", 1, "Estudio de imagen Prat", 0,
   "Una actriz quiere la mandíbula más marcada para un papel. Empieza a filmar en tres semanas.",
   [CL.minimo("mandibula","tamano",1), CL.plazo(20)]),

 J("n1-tobillo", 1, "Club Atlético Sarandí", 2,
   "Un delantero se rompió el quinto metatarsiano dos veces. Quieren el pie más duro antes de que vuelva a pasar.",
   [CL.minimo("pie:d","dureza",2), CL.plazo(24), CL.sinCrisis()]),

 J("n1-vista", 1, "Instituto Lacroze", 0,
   "Un tirador deportivo quiere el ojo derecho más sensible al contraste. Pasa control médico, pero del ojo nadie sospecha.",
   [CL.minimo("ojo:d","sensibilidad",2), CL.plazo(26)]),

 J("n1-dosdedos", 1, "Luthería Bergara", 0,
   "Un guitarrista con la mano chica: quiere índice y meñique, los dos, aunque sea poco.",
   [CL.minimo("indice:i","tamano",1), CL.minimo("menique:i","tamano",1)]),

 J("n1-grasa", 1, "Clínica Ferrer", 0,
   "Paciente privado que quiere bajar tres pliegues en un mes. El médico de cabecera firmó la interconsulta.",
   [CL.minimoReal("grasa","tamano",-3), CL.sinCrisis()]),

 J("n1-nadador", 1, "Federación de remo", 2,
   "Un remero quiere más pulmón, que acá se traduce en más tórax. Compite en un mes y pasa control.",
   [CL.minimo("torax","tamano",1), CL.plazo(24)]),

 J("n1-dureza", 1, "Maderera Pons", 0,
   "Al aserradero se le parten las manos. Quieren probar en uno: la mano entera, no un dedo.",
   [CL.minimo("mano:d","dureza",2), CL.plazo(25)]),

 J("n1-anestesia", 1, "Sanatorio del Este", 0,
   "Un paciente con neuralgia del trigémino. Si la mandíbula siente menos, puede comer.",
   [CL.minimo("mandibula","sensibilidad",-2), CL.sinCrisis()]),

 J("n1-oido", 1, "Consultorio Dalmasso", 0,
   "Orejas en asa. Quiere las dos más chicas y no quiere pedir un mes en el trabajo.",
   [CL.minimo("oreja:i","tamano",-1), CL.minimo("oreja:d","tamano",-1), CL.plazo(24)]),

 J("n1-columna", 1, "Astillero Mazzola", 0,
   "Soldadores que trabajan en cuclillas. Quieren la columna más dura: no les importa si queda rígida.",
   [CL.minimo("columna","dureza",2), CL.plazo(26)]),

 J("n1-muslo", 1, "Club Atlético Sarandí", 2,
   "Un velocista en pretemporada. Quieren muslo y lo quieren reversible, porque en abril hay control.",
   [CL.minimo("muslo:d","fuerza",2), CL.reversible("muslo:d","fuerza")]),

 J("n1-dientes", 1, "Encargo particular", 0,
   "Un cliente quiere los incisivos visiblemente más largos. Dice que es para una fiesta y no da más detalles.",
   [CL.minimo("dientes","tamano",2), CL.plazo(23)]),

 J("n1-pulgares", 1, "Taller de relojería Kuhn", 0,
   "Dos pulgares más finos para entrar en un calibre chico. Es trabajo de precisión, pero nadie le mira las manos.",
   [CL.minimo("pulgar:i","tamano",-1), CL.minimo("pulgar:d","tamano",-1)]),

 J("n1-medula", 1, "Programa de altura Kessler", 1,
   "Preparación para 4.000 m. Quieren más transporte de oxígeno y que todo vuelva a la normalidad al bajar.",
   [CL.minimo("medula","irrigacion",2), CL.reversible("medula","irrigacion"), CL.plazo(25)]),

 J("n1-abdomen", 1, "Seguridad Patagonia SRL", 2,
   "Un custodio quiere pared abdominal. Es para aguantar un golpe, no para la foto.",
   [CL.minimo("abdomen","fuerza",2), CL.sinCrisis()]),

 J("n1-ciencia", 1, "Grupo de investigación Anselmi", 0,
   "Quieren la curva de dureza en cartílago auricular, dos niveles. Pagan el informe salga como salga.",
   [CL.minimo("oreja:d","dureza",2), CL.plazo(26)], {pagaFallo:1})
];

TRABAJOS.push(

/* ---------- Nivel 2 · con condiciones --------------------------------
   Pasa algún freno del cuerpo (la sangre, el hueso) o viene con un
   límite: que no se note, que ningún órgano pase de tanto. ----------- */

 J("n2-dedolargo", 2, "Consorcio Brandt (sin membrete)", 2,
   "Quieren el índice derecho un centímetro más largo. Un centímetro de dedo es más de lo que la sangre de un dedo alimenta sola.",
   [CL.minimoReal("indice:d","tamano",1), CL.plazo(24)]),

 J("n2-escalador", 2, "Encargo particular", 0,
   "Un escalador quiere los cuatro dedos de la mano izquierda más duros. Compite en invierno, así que hay tiempo.",
   [CL.minimo("indice:i","dureza",2), CL.minimo("mayor:i","dureza",2), CL.plazo(26)]),

 J("n2-nariz", 2, "Consultorio Dalmasso", 0,
   "Una nariz visiblemente más chica, y que el lunes esté trabajando de cara al público.",
   [CL.minimo("nariz","tamano",-2), CL.notoriedad(1.8), CL.integridad(60), CL.plazo(22)]),

 J("n2-altura", 2, "Programa de altura Kessler", 1,
   "Expedición a 6.800 m. Quieren más transporte de oxígeno, que vuelva todo al bajar, y ningún órgano castigado.",
   [CL.minimo("medula","irrigacion",3), CL.reversible("medula","irrigacion"), CL.integridad(62), CL.plazo(24)]),

 J("n2-boxeador", 2, "Encargo particular · intermediario", 2,
   "Un peleador quiere la mandíbula más dura. Pelea en tres semanas y no puede faltar al pesaje.",
   [CL.minimo("mandibula","dureza",2), CL.plazo(19), CL.sinCrisis()]),

 J("n2-manos", 2, "Fundición Arlt y Cía.", 0,
   "Las dos manos más duras, para el turno de colada. Que puedan seguir trabajando mientras dura el tratamiento.",
   [CL.minimo("mano:i","dureza",2), CL.minimo("mano:d","dureza",2), CL.integridad(65)]),

 J("n2-pianista", 2, "Orquesta municipal", 0,
   "Un pianista con la mano chica quiere el meñique y el anular izquierdos, bien, y sin que se le note en el escenario.",
   [CL.minimo("menique:i","tamano",2), CL.minimo("anular:i","tamano",2), CL.notoriedad(2.2)]),

 J("n2-torax", 2, "Federación de remo", 2,
   "Un ocho quiere caja torácica. El control antidoping no mide tórax, pero sí mide el hígado.",
   [CL.minimo("torax","tamano",2), CL.integridad(58), CL.plazo(25)]),

 J("n2-muslos", 2, "Club Atlético Sarandí", 2,
   "Los dos muslos, para un ciclista de pista. Reversible, porque en septiembre hay control.",
   [CL.minimo("muslo:i","fuerza",2), CL.minimo("muslo:d","fuerza",2), CL.reversible("muslo:i","fuerza")]),

 J("n2-oido-fino", 2, "Instituto Lacroze", 0,
   "Un afinador de pianos perdió sensibilidad en los dedos. Quiere las dos manos como antes y sigue trabajando.",
   [CL.minimo("mano:i","sensibilidad",2), CL.minimo("mano:d","sensibilidad",2), CL.plazo(23)]),

 J("n2-corredor", 2, "Encargo particular", 0,
   "Una maratonista quiere las pantorrillas, y que no se le vea distinto en la foto de llegada.",
   [CL.minimo("pantorrilla:i","fuerza",2), CL.minimo("pantorrilla:d","fuerza",2), CL.notoriedad(2.0)]),

 J("n2-lengua", 2, "Encargo particular · intermediario", 2,
   "Un imitador quiere mucha más lengua. Mucha más: que no se le note con la boca cerrada es problema de ustedes.",
   [CL.minimoReal("lengua","tamano",0.8), CL.sinCrisis(), CL.plazo(24)]),

 J("n2-dedos-pie", 2, "Ortopedia Vence", 0,
   "Un bailarín clásico quiere los tres dedos chicos del pie derecho más cortos para la punta. Tiene función en un mes.",
   [CL.minimo("dedo3:d","tamano",-2), CL.minimo("dedo4:d","tamano",-2), CL.minimo("dedo5:d","tamano",-2), CL.plazo(25)]),

 J("n2-piel", 2, "Seguridad Patagonia SRL", 4,
   "Piel dura para custodia de zona caliente. No preguntan y pagan por adelantado.",
   [CL.minimo("piel","dureza",3), CL.plazo(23)]),

 J("n2-hombre-grande", 2, "Consorcio Brandt (sin membrete)", 2,
   "Quieren que el sujeto se vea más grande sin tocarle la cara. Cuello y tórax, y que llegue entero.",
   [CL.minimo("cuello","tamano",2), CL.minimo("torax","tamano",1), CL.sinCrisis()]),

 J("n2-vision", 2, "Instituto Lacroze", 0,
   "Un piloto perdió campo visual. Quieren los dos ojos más sensibles, sin que ningún órgano lo pague.",
   [CL.minimo("ojo:i","sensibilidad",2), CL.minimo("ojo:d","sensibilidad",2), CL.integridad(60)]),

 J("n2-brazos", 2, "Astillero Mazzola", 0,
   "Dos brazos para un operario de grúa manual. Que aguante los treinta días trabajando.",
   [CL.minimo("brazo:i","fuerza",2), CL.minimo("brazo:d","fuerza",2), CL.integridad(66)]),

 J("n2-anestesia", 2, "Sanatorio del Este", 0,
   "Un paciente con neuralgia en todo el brazo. Quieren dormirle el antebrazo y la mano sin tocarle la movilidad.",
   [CL.minimo("antebrazo:i","sensibilidad",-3), CL.minimo("mano:i","sensibilidad",-2), CL.sinCrisis()]),

 J("n2-cabello", 2, "Estudio de imagen Prat", 0,
   "Quieren una mandíbula de catálogo, exacta, ni más ni menos, y en tres semanas.",
   [CL.objetivo("mandibula","tamano",1), CL.sinVisibles([["mandibula","tamano"]]), CL.plazo(21)]),

 J("n2-ciencia", 2, "Grupo de investigación Anselmi", 0,
   "Curva de tamaño en cartílago nasal hasta donde dé, con la carga de cada órgano registrada. Pagan el informe igual.",
   [CL.minimo("nariz","tamano",3), CL.integridad(60)], {pagaFallo:1}),

/* ---------- Nivel 3 · fino -------------------------------------------
   Pide una medida exacta, o varias piezas a la vez, o que no se le vea
   nada. Normalmente dos de las tres. --------------------------------- */

 J("n3-publico", 3, "Consorcio Brandt (sin membrete)", 2,
   "Lo mismo que el luthier, pero este sujeto trabaja de cara al público. No puede notársele nada.",
   [CL.objetivo("indice:d","tamano",2), CL.sinVisibles([["indice:d","tamano"]]),
    CL.notoriedad(2.0), CL.plazo(22), CL.integridad(55)]),

 J("n3-doble", 3, "Encargo particular · intermediario", 2,
   "Las dos manos, exactamente iguales, y que nadie las vea distintas de las de antes.",
   [CL.objetivo("mano:i","tamano",2), CL.objetivo("mano:d","tamano",2), CL.notoriedad(1.6), CL.plazo(24)]),

 J("n3-escalador", 3, "Encargo particular", 0,
   "Una escaladora de élite quiere los cuatro dedos largos de la mano derecha, bastante, y pasa revisión médica federativa.",
   [CL.minimo("indice:d","tamano",3), CL.minimo("mayor:d","tamano",3),
    CL.integridad(55), CL.plazo(25)]),

 J("n3-cantante", 3, "Orquesta municipal", 0,
   "Un barítono quiere la laringe más grande, que acá es cuello, y la lengua exacta. Canta en veinte días.",
   [CL.minimo("cuello","tamano",2), CL.objetivo("lengua","tamano",2), CL.plazo(20), CL.sinCrisis()]),

 J("n3-invisible", 3, "Clínica Ferrer", 0,
   "Paciente privado: quiere perder cuatro pliegues y que ningún colega pueda darse cuenta de cómo.",
   [CL.minimoReal("grasa","tamano",-4), CL.sinVisibles([]), CL.integridad(50)]),

 J("n3-atleta", 3, "Club Atlético Sarandí", 2,
   "Un velocista quiere las dos piernas enteras, y pasa control en un mes: tiene que revertir solo.",
   [CL.minimo("muslo:i","fuerza",3), CL.minimo("muslo:d","fuerza",3),
    CL.reversible("muslo:i","fuerza"), CL.integridad(52), CL.plazo(24)]),

 J("n3-nariz-exacta", 3, "Estudio de imagen Prat", 0,
   "Una nariz exactamente como la de la referencia, ni un milímetro más, y vuelve al set en tres semanas.",
   [CL.objetivo("nariz","tamano",-2), CL.sinVisibles([["nariz","tamano"]]), CL.integridad(55), CL.plazo(21)]),

 J("n3-oso", 3, "Seguridad Patagonia SRL", 4,
   "Quieren un custodio más grande en serio: tórax, brazos y cuello. Que aguante y que no termine en terapia.",
   [CL.minimo("torax","tamano",2), CL.minimo("brazo:d","fuerza",3),
    CL.minimo("cuello","tamano",2), CL.integridad(55)]),

 J("n3-cirujano", 3, "Sanatorio del Este", 0,
   "Un cirujano con temblor quiere las dos manos más sensibles y más firmes, y opera la semana que viene.",
   [CL.minimo("mano:i","sensibilidad",3), CL.minimo("mano:d","sensibilidad",3),
    CL.cualidad("destreza",1), CL.plazo(18)]),

 J("n3-huesos", 3, "Fundición Arlt y Cía.", 0,
   "Un operario que se rompió los dos pies quiere hueso de verdad, y seguir yendo a trabajar mientras dura.",
   [CL.minimo("pie:i","dureza",3), CL.minimo("pie:d","dureza",3), CL.integridad(58), CL.plazo(23)]),

 J("n3-boca", 3, "Encargo particular", 0,
   "Quiere los dientes bastante más largos y la mandíbula exacta. Dice que es para una producción y paga el doble si nadie le pregunta.",
   [CL.minimo("dientes","tamano",3), CL.objetivo("mandibula","tamano",1), CL.notoriedad(2.2)]),

 J("n3-mano-izquierda", 3, "Luthería Bergara", 0,
   "Un concertista quiere los cinco dedos de la izquierda, cada uno, y toca en Europa en tres semanas.",
   [CL.minimo("indice:i","tamano",2), CL.minimo("mayor:i","tamano",2),
    CL.minimo("anular:i","tamano",2), CL.minimo("menique:i","tamano",2), CL.plazo(22)]),

 J("n3-altura", 3, "Programa de altura Kessler", 1,
   "Ocho mil metros sin oxígeno. Quieren médula, capilares y que todo vuelva al bajar.",
   [CL.minimo("medula","irrigacion",3), CL.minimo("vasos","irrigacion",2),
    CL.reversible("medula","irrigacion"), CL.integridad(50)]),

 J("n3-ojos", 3, "Instituto Lacroze", 0,
   "Los dos ojos exactamente igual de sensibles: una diferencia entre uno y otro le arruina la estereopsis.",
   [CL.objetivo("ojo:i","sensibilidad",2), CL.objetivo("ojo:d","sensibilidad",2), CL.sinCrisis(), CL.plazo(24)]),

 J("n3-pies", 3, "Ortopedia Vence", 0,
   "Una bailarina quiere los dos pies más chicos, exactos, y vuelve a ensayar en tres semanas.",
   [CL.objetivo("pie:i","tamano",-2), CL.objetivo("pie:d","tamano",-2), CL.plazo(21), CL.integridad(60)]),

 J("n3-oculto", 3, "Encargo particular · intermediario", 4,
   "Quieren que el sujeto pase un control biométrico de manos sin que el control note nada raro.",
   [CL.minimo("mano:d","tamano",-2), CL.minimo("indice:d","tamano",-2),
    CL.sinVisibles([]), CL.notoriedad(1.4)]),

 J("n3-espalda", 3, "Astillero Mazzola", 0,
   "Un capataz con tres hernias quiere la columna dura y la espalda fuerte, y no puede parar de trabajar.",
   [CL.minimo("columna","dureza",3), CL.minimo("abdomen","fuerza",2), CL.integridad(56), CL.plazo(24)]),

 J("n3-lengua", 3, "Encargo particular", 2,
   "Un imitador quiere el doble de lengua y que con la boca cerrada no se le note nada.",
   [CL.minimoReal("lengua","tamano",1.5), CL.sinVisibles([]), CL.sinCrisis()]),

 J("n3-gemelo", 3, "Consultorio Dalmasso", 0,
   "Dos hermanos quieren la misma nariz, exacta, los dos. Este es el segundo y el primero ya salió bien.",
   [CL.objetivo("nariz","tamano",-1), CL.objetivo("oreja:i","tamano",-1),
    CL.objetivo("oreja:d","tamano",-1), CL.notoriedad(1.8), CL.plazo(22)]),

 J("n3-ciencia", 3, "Grupo de investigación Anselmi", 0,
   "Quieren el tope de crecimiento en falange documentado: hasta donde llegue, con la carga de cada órgano. Pagan igual.",
   [CL.minimo("mayor:d","tamano",4), CL.integridad(52)], {pagaFallo:1})
);

TRABAJOS.push(

/* ---------- Nivel 4 · difícil ----------------------------------------
   Varias piezas lejos, con discreción y con techo de carga al mismo
   tiempo. Acá ya no alcanza con una fórmula prolija: hay que repartir
   las tomas, traer riego y gastar en protectores. -------------------- */

 J("n4-mano-muerta", 4, "Encargo particular · intermediario", 4,
   "No quieren que el sujeto gane nada. Quieren que la mano derecha deje de servirle del todo, que no se le vea por qué, y que no se muera.",
   [CL.minimo("mano:d","fuerza",-5), CL.minimo("mano:d","movilidad",-3),
    CL.notoriedad(1.2), CL.integridad(40), CL.sinCrisis(), CL.plazo(22)]),

 J("n4-manos-largas", 4, "Consorcio Brandt (sin membrete)", 2,
   "Los cinco dedos de la derecha, un centímetro cada uno, y el sujeto sigue atendiendo un mostrador todos los días.",
   [CL.minimoReal("pulgar:d","tamano",1), CL.minimoReal("indice:d","tamano",1),
    CL.minimoReal("mayor:d","tamano",1), CL.minimoReal("anular:d","tamano",1),
    CL.notoriedad(1.8), CL.integridad(52)]),

 J("n4-gigante", 4, "Seguridad Patagonia SRL", 4,
   "Quieren un custodio que ocupe el doble de espacio: tórax, cuello, brazos y piernas. Treinta días y que camine.",
   [CL.minimo("torax","tamano",3), CL.minimo("cuello","tamano",2),
    CL.minimo("brazo:i","fuerza",3), CL.minimo("brazo:d","fuerza",3),
    CL.integridad(55)]),

 J("n4-cara", 4, "Encargo particular · intermediario", 4,
   "Tiene que dejar de parecerse a la foto del documento: nariz, mandíbula y orejas, exactas las tres, en veinte días.",
   [CL.objetivo("nariz","tamano",-2), CL.objetivo("mandibula","tamano",2),
    CL.objetivo("oreja:i","tamano",-2), CL.objetivo("oreja:d","tamano",-2), CL.plazo(20)]),

 J("n4-nadador", 4, "Federación de remo", 2,
   "Un ocho entero en seis semanas: tórax, médula y las dos piernas, reversible, y pasan control federativo.",
   [CL.minimo("torax","tamano",2), CL.minimo("medula","irrigacion",3),
    CL.minimo("muslo:i","fuerza",3), CL.minimo("muslo:d","fuerza",3),
    CL.reversible("medula","irrigacion"), CL.integridad(48), CL.plazo(22)]),

 J("n4-invisible", 4, "Clínica Ferrer", 0,
   "Paciente privado, figura pública: quiere perder seis pliegues, ganar mandíbula y que ningún colega pueda darse cuenta.",
   [CL.minimoReal("grasa","tamano",-6), CL.minimo("mandibula","tamano",2),
    CL.sinVisibles([]), CL.notoriedad(1.2), CL.integridad(50)]),

 J("n4-pianista", 4, "Orquesta municipal", 0,
   "Las dos manos completas, los diez dedos, para un concertista que da un recital en tres semanas.",
   [CL.minimo("indice:i","tamano",3), CL.minimo("mayor:i","tamano",2),
    CL.minimo("indice:d","tamano",3), CL.minimo("mayor:d","tamano",2),
    CL.integridad(55), CL.plazo(22)]),

 J("n4-pie-entero", 4, "Ortopedia Vence", 0,
   "Un pie dos números más chico, con los cinco dedos, y que la persona camine todos los días del tratamiento.",
   [CL.minimo("pie:d","tamano",-3), CL.minimo("gordo:d","tamano",-3),
    CL.minimo("dedo2:d","tamano",-3), CL.minimo("dedo3:d","tamano",-3),
    CL.integridad(55), CL.plazo(23)]),

 J("n4-ojos", 4, "Instituto Lacroze", 0,
   "Visión nocturna de verdad: los dos ojos bien arriba, exactos y simétricos, sin tocar nada más de la cara.",
   [CL.objetivo("ojo:i","sensibilidad",3), CL.objetivo("ojo:d","sensibilidad",3),
    CL.exclusivo("ojo:i","sensibilidad"), CL.integridad(55)]),

 J("n4-peleador", 4, "Encargo particular · intermediario", 4,
   "Un peleador clandestino: mandíbula y manos duras, brazos fuertes, y que el médico de la velada no vea nada raro.",
   [CL.minimo("mandibula","dureza",3), CL.minimo("mano:i","dureza",3),
    CL.minimo("mano:d","dureza",3), CL.minimo("brazo:d","fuerza",3),
    CL.notoriedad(1.6), CL.plazo(21)]),

 J("n4-altura", 4, "Programa de altura Kessler", 1,
   "Récord sin oxígeno: médula, capilares y corazón, todo arriba, reversible, y el sujeto baja caminando.",
   [CL.minimo("medula","irrigacion",4), CL.minimo("vasos","irrigacion",3),
    CL.minimo("corazon","fuerza",2), CL.reversible("medula","irrigacion"),
    CL.integridad(45), CL.sinCrisis()]),

 J("n4-dedos-pie", 4, "Encargo particular", 0,
   "Una bailarina quiere el pie de punta perfecto: los cinco dedos exactos, cada uno en su medida, en tres semanas.",
   [CL.objetivo("gordo:d","tamano",2), CL.objetivo("dedo2:d","tamano",-2),
    CL.objetivo("dedo3:d","tamano",-2), CL.objetivo("dedo4:d","tamano",-2),
    CL.plazo(22), CL.integridad(58)]),

 J("n4-boca", 4, "Estudio de imagen Prat", 0,
   "Una campaña de terror: dientes largos, mandíbula grande y lengua larga, las tres exactas, y el actor filma en dos semanas.",
   [CL.objetivo("dientes","tamano",3), CL.objetivo("mandibula","tamano",2),
    CL.objetivo("lengua","tamano",3), CL.plazo(17)]),

 J("n4-sin-huellas", 4, "Consorcio Brandt (sin membrete)", 4,
   "Que no lo reconozca un control biométrico: manos y dedos más chicos, la cara igual, y nada visible.",
   [CL.minimo("mano:i","tamano",-3), CL.minimo("mano:d","tamano",-3),
    CL.minimo("indice:i","tamano",-3), CL.minimo("indice:d","tamano",-3),
    CL.sinVisibles([]), CL.notoriedad(1.2)]),

 J("n4-obrero", 4, "Fundición Arlt y Cía.", 0,
   "Un turno entero de colada: piel, manos y pies duros, y los cuatro siguen trabajando mientras dura el tratamiento.",
   [CL.minimo("piel","dureza",3), CL.minimo("mano:i","dureza",3),
    CL.minimo("mano:d","dureza",3), CL.minimo("pie:i","dureza",2),
    CL.integridad(58)]),

 J("n4-atleta", 4, "Club Atlético Sarandí", 2,
   "Un decatleta completo, reversible, y pasa control en treinta días. Piden todo y no quieren rastro.",
   [CL.minimo("muslo:i","fuerza",3), CL.minimo("muslo:d","fuerza",3),
    CL.minimo("pantorrilla:i","fuerza",3), CL.minimo("pantorrilla:d","fuerza",3),
    CL.reversible("muslo:i","fuerza"), CL.notoriedad(1.6), CL.integridad(50)]),

 J("n4-columna", 4, "Astillero Mazzola", 0,
   "Un operario con la columna destruida: hueso, abdomen y piernas, todo arriba, y que ningún órgano entre en crisis.",
   [CL.minimo("columna","dureza",4), CL.minimo("abdomen","fuerza",3),
    CL.minimo("muslo:i","fuerza",2), CL.minimo("muslo:d","fuerza",2),
    CL.sinCrisis(), CL.integridad(48)]),

 J("n4-lengua", 4, "Encargo particular · intermediario", 4,
   "Dos centímetros de lengua, sin crisis, y que con la boca cerrada no se le note absolutamente nada.",
   [CL.minimoReal("lengua","tamano",2), CL.sinVisibles([]),
    CL.notoriedad(1.4), CL.integridad(50), CL.sinCrisis()]),

 J("n4-manos-sensibles", 4, "Sanatorio del Este", 0,
   "Un cirujano después de un accidente: las dos manos, los dos índices, sensibilidad y destreza, y opera en tres semanas.",
   [CL.minimo("mano:i","sensibilidad",3), CL.minimo("mano:d","sensibilidad",3),
    CL.minimo("indice:i","movilidad",2), CL.minimo("indice:d","movilidad",2),
    CL.cualidad("destreza",2), CL.plazo(21)]),

 J("n4-ciencia", 4, "Grupo de investigación Anselmi", 0,
   "Quieren el límite del cuerpo documentado: cuatro piezas al máximo que aguante, con la carga de cada órgano día por día.",
   [CL.minimo("nariz","tamano",3), CL.minimo("oreja:i","tamano",3),
    CL.minimo("lengua","tamano",3), CL.integridad(55)], {pagaFallo:1}),

/* ---------- Nivel 5 · casi imposible ---------------------------------
   Lejos de todo freno, varias piezas, sin tocar nada más y con el
   cuerpo entero bajo techo. Son los que se cuentan después. ---------- */

 J("n5-monstruo", 5, "Encargo particular · intermediario", 4,
   "Quieren algo que no parezca una persona: lengua, mandíbula, dientes y cráneo, todo lejos, y que llegue vivo a fin de mes.",
   [CL.minimo("lengua","tamano",6), CL.minimo("mandibula","dureza",4),
    CL.minimo("dientes","tamano",5), CL.minimo("craneo","tamano",2),
    CL.integridad(45), CL.sinCrisis(), CL.plazo(26)]),

 J("n5-doble", 5, "Consorcio Brandt (sin membrete)", 4,
   "Tiene que pasar por otra persona: cara entera exacta, manos exactas, y que no se le vea un solo cambio.",
   [CL.objetivo("nariz","tamano",-3), CL.objetivo("mandibula","tamano",3),
    CL.objetivo("oreja:i","tamano",-3), CL.objetivo("oreja:d","tamano",-3),
    CL.objetivo("mano:i","tamano",-2), CL.objetivo("mano:d","tamano",-2),
    CL.sinVisibles([]), CL.notoriedad(1.0), CL.integridad(45)]),

 J("n5-titan", 5, "Seguridad Patagonia SRL", 4,
   "Quieren el custodio más grande que se pueda sostener: todo el tronco y los cuatro miembros, sin crisis, en treinta días.",
   [CL.minimo("torax","tamano",4), CL.minimo("cuello","tamano",4),
    CL.minimo("brazo:i","fuerza",4), CL.minimo("brazo:d","fuerza",4),
    CL.minimo("muslo:i","fuerza",4), CL.minimo("muslo:d","fuerza",4),
    CL.integridad(42), CL.sinCrisis()]),

 J("n5-manos", 5, "Encargo particular", 4,
   "Los diez dedos, dos centímetros cada uno, y el sujeto tiene que poder cerrar la mano cuando termine.",
   [CL.minimoReal("pulgar:i","tamano",2), CL.minimoReal("indice:i","tamano",2),
    CL.minimoReal("mayor:i","tamano",2), CL.minimoReal("anular:i","tamano",2),
    CL.minimoReal("menique:i","tamano",2), CL.cualidad("destreza",1),
    CL.integridad(45), CL.sinCrisis()]),

 J("n5-exclusivo", 5, "Consorcio Brandt (sin membrete)", 4,
   "Una sola pieza lejísimos y nada más que esa: si se les mueve cualquier otra cosa del cuerpo, no pagan.",
   [CL.minimo("nariz","tamano",9), CL.exclusivo("nariz","tamano"),
    CL.notoriedad(2.2), CL.integridad(40), CL.sinCrisis(), CL.plazo(22)]),

 J("n5-altura", 5, "Programa de altura Kessler", 1,
   "Sin oxígeno y sin aclimatación: médula, capilares, corazón y pulmón al máximo, reversible, y vuelve caminando.",
   [CL.minimo("medula","irrigacion",5), CL.minimo("vasos","irrigacion",4),
    CL.minimo("corazon","fuerza",3), CL.minimo("torax","tamano",3),
    CL.reversible("medula","irrigacion"), CL.integridad(40), CL.sinCrisis()]),

 J("n5-pies", 5, "Ortopedia Vence", 0,
   "Los dos pies y los diez dedos, cada uno en su medida exacta. Es una reconstrucción completa y la persona camina todos los días.",
   [CL.objetivo("pie:i","tamano",-3), CL.objetivo("pie:d","tamano",-3),
    CL.objetivo("gordo:i","tamano",-3), CL.objetivo("gordo:d","tamano",-3),
    CL.objetivo("dedo2:i","tamano",-2), CL.objetivo("dedo2:d","tamano",-2),
    CL.integridad(48), CL.plazo(25)]),

 J("n5-invisible", 5, "Clínica Ferrer", 0,
   "Figura pública, cambio completo, cero rastro: grasa, mandíbula, nariz y cuello, y ningún colega puede darse cuenta.",
   [CL.minimoReal("grasa","tamano",-8), CL.minimo("mandibula","tamano",3),
    CL.minimo("nariz","tamano",-3), CL.minimo("cuello","tamano",-2),
    CL.sinVisibles([]), CL.notoriedad(0.9), CL.integridad(45)]),

 J("n5-animal", 5, "Encargo particular · intermediario", 4,
   "Quieren garras: los cinco dedos de una mano largos y duros, con la piel dura, y que la mano siga sirviendo.",
   [CL.minimo("indice:d","tamano",4), CL.minimo("mayor:d","tamano",4),
    CL.minimo("indice:d","dureza",4), CL.minimo("mayor:d","dureza",4),
    CL.minimo("piel","dureza",3), CL.cualidad("destreza",0), CL.integridad(45)]),

 J("n5-boxeador", 5, "Encargo particular · intermediario", 4,
   "Un peleador que tiene que ganar sí o sí: manos, mandíbula, brazos y reflejos, sin que el médico de la velada vea nada.",
   [CL.minimo("mano:i","dureza",4), CL.minimo("mano:d","dureza",4),
    CL.minimo("mandibula","dureza",4), CL.minimo("brazo:d","fuerza",4),
    CL.cualidad("destreza",2), CL.notoriedad(1.2), CL.plazo(20)]),

 J("n5-cerebro", 5, "Grupo de investigación Anselmi", 1,
   "Quieren el sistema nervioso al límite: cerebro, médula y las dos manos, con todo documentado y el sujeto lúcido.",
   [CL.minimo("cerebro","sensibilidad",4), CL.minimo("medula","irrigacion",4),
    CL.minimo("mano:i","sensibilidad",4), CL.minimo("mano:d","sensibilidad",4),
    CL.sinCrisis(), CL.integridad(42)], {pagaFallo:1}),

 J("n5-reloj", 5, "Taller de relojería Kuhn", 0,
   "El relojero se quedó ciego de un ojo y quiere compensarlo con las manos: los diez dedos sensibles y la destreza por las nubes.",
   [CL.minimo("indice:i","sensibilidad",4), CL.minimo("indice:d","sensibilidad",4),
    CL.minimo("mayor:i","sensibilidad",4), CL.minimo("mayor:d","sensibilidad",4),
    CL.cualidad("destreza",3), CL.integridad(48), CL.plazo(24)]),

 J("n5-cantante", 5, "Orquesta municipal", 0,
   "Un bajo profundo quiere cuello, lengua y tórax, los tres exactos, y canta en veinte días sin que se le note nada.",
   [CL.objetivo("cuello","tamano",3), CL.objetivo("lengua","tamano",3),
    CL.objetivo("torax","tamano",2), CL.sinVisibles([]), CL.plazo(20), CL.integridad(50)]),

 J("n5-nadie", 5, "Encargo particular · intermediario", 4,
   "Que no quede nada reconocible: cara, manos, pies y altura, todo cambiado, nada visible, sin crisis y en veinticinco días.",
   [CL.minimo("nariz","tamano",-4), CL.minimo("mandibula","tamano",4),
    CL.minimo("mano:i","tamano",-3), CL.minimo("pie:i","tamano",-3),
    CL.minimo("columna","tamano",2), CL.sinVisibles([]), CL.sinCrisis(), CL.integridad(45)]),

 J("n5-piel", 5, "Fundición Arlt y Cía.", 0,
   "Un operario que trabaja adentro del horno: piel y manos a prueba de todo, sin crisis, y sigue entrando todos los días.",
   [CL.minimo("piel","dureza",5), CL.minimo("mano:i","dureza",4),
    CL.minimo("mano:d","dureza",4), CL.minimo("pie:i","dureza",3),
    CL.sinCrisis(), CL.integridad(44)]),

 J("n5-vista", 5, "Instituto Lacroze", 0,
   "Los dos ojos al máximo, exactos y simétricos, sin tocar ninguna otra cosa del cuerpo y sin una sola crisis.",
   [CL.objetivo("ojo:i","sensibilidad",6), CL.objetivo("ojo:d","sensibilidad",6),
    CL.exclusivo("ojo:i","sensibilidad"), CL.sinVisibles([]), CL.sinCrisis(), CL.integridad(40)]),

 J("n5-doblefuerza", 5, "Club Atlético Sarandí", 2,
   "Un levantador quiere el cuerpo entero al doble y que revierta solo antes del control. Sabe lo que está pidiendo.",
   [CL.minimo("muslo:i","fuerza",5), CL.minimo("muslo:d","fuerza",5),
    CL.minimo("abdomen","fuerza",4), CL.minimo("columna","dureza",4),
    CL.reversible("muslo:i","fuerza"), CL.integridad(42), CL.plazo(23)]),

 J("n5-lengua", 5, "Encargo particular", 4,
   "Tres centímetros de lengua, sin crisis, sin que se le note, y sin tocarle nada más de la cabeza.",
   [CL.minimoReal("lengua","tamano",3), CL.exclusivo("lengua","tamano"),
    CL.sinVisibles([]), CL.sinCrisis(), CL.integridad(45)]),

 J("n5-ninos", 5, "Consultorio Dalmasso", 0,
   "Una reconstrucción facial completa después de un accidente: cinco piezas exactas, en tres semanas, y nada que se note.",
   [CL.objetivo("nariz","tamano",2), CL.objetivo("mandibula","tamano",2),
    CL.objetivo("oreja:i","tamano",2), CL.objetivo("oreja:d","tamano",2),
    CL.objetivo("craneo","tamano",1), CL.sinVisibles([]), CL.plazo(21)]),

 J("n5-todo", 5, "Encargo particular · intermediario", 4,
   "El encargo más caro que vieron: seis piezas lejos, nada visible, nada más tocado y ningún órgano en rojo.",
   [CL.minimo("lengua","tamano",5), CL.minimo("nariz","tamano",4),
    CL.minimo("oreja:i","tamano",4), CL.minimo("dientes","tamano",4),
    CL.minimo("mandibula","dureza",4), CL.minimo("craneo","dureza",3),
    CL.sinVisibles([]), CL.notoriedad(1.0), CL.integridad(40), CL.sinCrisis()])
);
