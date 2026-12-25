/**
 * In-game glossary. Every underlined term in the UI resolves here.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const GLOS = {
 UR:["UR · unidad de remodelación","La unidad en que se mide el cambio estructural de un tejido. 1 UR es el cambio que produce un punto de señal sostenido durante un día. Se mide en UR el crecimiento que el regulador pide, el material que el andamio aporta, el crecimiento que realmente se logra y los umbrales de cada etapa. Al estar todo en la misma unidad, los números se comparan directo."],
 UTX:["UTX · unidad de toxicidad","La unidad en que se mide el castigo a cada órgano. La reserva de cada sujeto también está en UTX: si la carga supera a la reserva, ese órgano falla. Un sujeto estándar arranca con unas 100 UTX de reserva por órgano, pero cada persona trae la suya."],
 ugml:["µg/mL · concentración","Cuánto compuesto hay circulando en ese tejido en ese momento. Sube de golpe con cada toma y después baja sola según la vida media. El pico de µg/mL de cada día es lo que determina el daño; el acumulado a lo largo del tiempo es lo que determina el efecto."],
 DP:["DP · dosis patrón","La unidad de cantidad administrada. 1 DP es la dosis de referencia del laboratorio para un reactivo. Cuando ponés un reactivo en 1,2 estás poniendo 1,2 dosis patrón de ese reactivo, y el multiplicador de la pauta escala todo el conjunto."],
 seco:["Ensayo en tejido","Una corrida completa sobre cultivo de tejido estándar en vez de una persona. Cuesta una fracción y solo dos días, no consume ningún sujeto y te devuelve la misma simulación de 30 días. Lo que no te da son los síntomas ni la variación del sujeto real: el tejido no es nadie en particular, así que una persona con sensibilidad alta o reserva baja se va a desviar de lo que viste acá."],
 banco:["Banco de síntesis","La pantalla donde armás el compuesto: elegís reactivos y sus cantidades, el pH al que los mezclás, por dónde se administra y cómo se reparte en el tiempo."],
 etapa:["Etapa","Cuánto avanzó un cambio en el cuerpo, de 0 a 4. <b>0</b> nada · <b>1</b> solo se ve en una radiografía · <b>2</b> un médico lo mide pero nadie lo nota mirando · <b>3</b> se nota si prestás atención · <b>4</b> se ve de lejos. Los contratos piden etapas concretas, y pasarse suele ser tan malo como no llegar."],
 exposicion:["Exposición acumulada","La cantidad total de señal que recibió una región del cuerpo a lo largo del tratamiento. Es lo que hace avanzar las etapas. Se acumula: diez dosis chicas suman casi lo mismo que una grande."],
 carga:["Carga orgánica","Cuánto castigaste cada órgano, de 0 a 100. Sube con el <b>pico</b> de concentración, no con el total: una dosis grande de golpe hace mucho más daño que la misma cantidad repartida. Baja sola con los días. Si pasa de 100, el órgano falla."],
 reserva:["Reserva","Lo que cada órgano aguanta antes de fallar. Arranca en 100. Si la carga la supera hay una crisis; con dos órganos en crisis el sujeto no se recupera."],
 crisis:["Episodio crítico","Un órgano superó su reserva. El sujeto sobrevive al primero, pero queda registrado y varios contratos lo prohíben explícitamente. Dos crisis y se cierra el expediente."],
 pico:["Pico","La concentración más alta que alcanzó el compuesto en un día. Es lo que determina el daño a los órganos. Repartir la misma cantidad en más tomas baja el pico sin bajar la exposición total."],
 afinidad:["Afinidad tisular","A qué tejidos llega un reactivo, de 0 a 1 en cada uno. Un reactivo con afinidad al cartílago llega a <i>todo</i> el cartílago del cuerpo, no solo al que te interesa. De ahí salen los efectos colaterales."],
 lipofilia:["Lipofilia","Qué tan bien atraviesa membranas y barreras, de 0 a 1. Alta significa que cruza la piel y llega al sistema nervioso. Baja significa que necesita inyección directa."],
 vidamedia:["Vida media","Cuántas horas tarda en reducirse a la mitad. Larga significa exposición lenta y sostenida con poco pico; corta significa un golpe fuerte y breve."],
 potencia:["Potencia","Cuánta señal entrega por unidad de dosis, de 0 a 100. Multiplica tanto el efecto buscado como el daño."],
 pureza:["Pureza","Qué tan confiable es el lote. Por debajo de 1, parte de lo que pagaste no hace nada."],
 ph:["pH de la mezcla","La acidez a la que sintetizás. <b>Cada reactivo tiene una ventana de pH donde sobrevive.</b> Si lo mezclás fuera de su ventana, pierde potencia. Si la degradación es fuerte y era un regulador o un inhibidor, aparece un <b>subproducto</b>: un compuesto nuevo con el mecanismo invertido que nadie diseñó. Tenés que buscar un pH donde entren todos los reactivos que usás a la vez."],
 subproducto:["Subproducto","Un compuesto que no estaba en el catálogo, nacido de un reactivo que degradó. Conserva la afinidad del original pero con el mecanismo dado vuelta: un regulador se vuelve inhibidor. A veces arruina el tratamiento y a veces es justo lo que necesitabas."],
 guia:["Guía de expresión","Un ligando caro que se activa solo donde cierta región del cuerpo tiene su firma genética encendida. Sin guía, un regulador de cartílago toca manos, costillas y mandíbula por igual. Con guía, el 90% de la dosis cae donde la apuntaste. Es la diferencia entre un trabajo de laboratorio y una chapucería."],
 via:["Vía de administración","Por dónde entra el compuesto. Cambia cuánto llega, a dónde y qué tan rápido. La vía equivocada puede volver inútil un compuesto bien diseñado."],
 dosis:["Dosis por toma","El multiplicador de cantidad en cada aplicación. Sube el efecto y sube el pico de daño, pero el daño crece más rápido que el efecto."],
 pauta:["Pauta","Cómo repartís el tratamiento en el tiempo: cuántas tomas y cada cuántos días. La misma cantidad total repartida en más tomas da casi la misma exposición con mucho menos daño."],
 regulador:["Regulador","Enciende programas que el cuerpo ya sabe ejecutar. Es el único mecanismo que produce cambios morfológicos de verdad. Sin un regulador no pasa nada."],
 inhibidor:["Inhibidor","Frena una vía. Sirve para apagar lo que no querés que crezca y para contener un proceso que se fue de control."],
 andamio:["Andamio","Aporta material físico. Un regulador sin andamio enciende la orden y el cuerpo no tiene con qué construir: el cambio se frena en etapa 1 y empieza a desarmar al sujeto para sacar material."],
 vehiculo:["Vehículo","No hace nada por sí mismo. Lleva a los demás y define qué barreras cruzan."],
 protector:["Protector","Absorbe daño orgánico. Es lo que te deja subir la potencia sin matar al sujeto."],
 potenciador:["Potenciador","Amplifica a sus compañeros de mezcla sin aportar dirección propia. Barato y peligroso."],
 proyeccion:["Proyección","Lo que el laboratorio calcula <i>antes</i> de aplicar nada, a partir de la mezcla y la pauta. Tiene margen de error: la pureza de los lotes y el sujeto concreto mueven el resultado real."],
 Eritrocitosis:["Eritrocitosis","Aumento de glóbulos rojos. El sujeto transporta más oxígeno, que es lo que querés para altura o buceo. El costo es que la sangre se vuelve más espesa y cuesta más bombearla. Es uno de los pocos cambios que se revierten solos al suspender el tratamiento."],
 "Falanges alargadas":["Falanges alargadas","Los huesos de los dedos se alargan. En etapa 2 es un par de milímetros que solo se ven midiendo; en etapa 4 la mano cambia de forma visiblemente. Es permanente."],
 "Caja torácica engrosada":["Caja torácica engrosada","Las costillas y el cartílago costal se refuerzan y el tórax gana volumen. Sirve para presión y frío. Se nota desde etapa 2."],
 "Prominencia mandibular":["Prominencia mandibular","La mandíbula crece hacia adelante. Casi nunca lo pide nadie: aparece como efecto colateral cuando usás un regulador de cartílago sin apuntarlo. <b>Se nota desde la etapa 1</b>, así que arruina cualquier contrato que exija discreción."],
 "Piel engrosada":["Piel engrosada","La dermis gana espesor y resistencia. Aguanta calor, abrasión y químicos. No necesita andamio óseo pero sí colágeno para que quede bien."],
 "Umbral de dolor elevado":["Umbral de dolor elevado","El sujeto siente menos dolor. Vive en el sistema nervioso, así que es lento, caro, irreversible, y lo que más rompe a la persona."],
 "cartilago/distal":["Cartílago distal","El cartílago de manos y pies. Es donde viven las falanges."],
 "cartilago/axial":["Cartílago axial","Costillas y columna."],
 "cartilago/craneal":["Cartílago craneal","Mandíbula y huesos de la cara."],
 "dermico/general":["Dermis","La piel, en todo el cuerpo."],
 "muscular/general":["Músculo","La masa muscular."],
 "hematopoyetico/medula":["Médula ósea","Donde se fabrica la sangre."],
 "nervioso/central":["Sistema nervioso","Cerebro y médula espinal. Protegido por una barrera que solo cruzan los compuestos muy lipofílicos."],
 "visceral/hepatorenal":["Víscera hepatorrenal","Hígado y riñones. Es tu margen de seguridad: si lo gastás, no hay suero que aguante."]
};
