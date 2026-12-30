/**
 * Every word of the campaign's story, and nothing else: rewriting the plot
 * means editing this file only. The characters and the rules for writing them
 * are in `docs/story.md`; `tests/story.test.js` checks the shape.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/**
 * Mails sent when a milestone is installed, keyed by the milestone's `k`.
 * Each one is [sender, subject, body], delivered in the order written.
 * A body may open with "{n}, ", which becomes the player's chosen name.
 */
export const ESCENAS = {
  "primer-cliente":[
    ["Ray Dolan", "Primer cliente",
     "{n}, cobraste. Te dejo el contacto de un tipo que vende cosas para hueso y piel sin pedir receta. No me preguntes de dónde salen."],
    ["Ray Dolan", "Lo que no se dice",
     "El cliente no sabe quién lo trabaja. Yo sí, y eso vale más que cualquier sueldo. No me hagas quedar mal."]
  ],
  "mesa-propia":[
    ["Ray Dolan", "La mesa propia",
     "Conseguí una segunda incubadora de un bar que cerró en Mexicantown. Lavala antes. Lo que tenía adentro no era cerveza."],
    ["Operaciones", "Mantenimiento", "La incubadora pide agua destilada cada tres días. Anotalo, que nadie se lo va a recordar."]
  ],
  "sin-bajas":[
    ["Ray Dolan", "Sin bajas",
     "Cuatro trabajos y todos caminando. La gente del gimnasio de Gratiot ya pregunta por vos. Van a querer músculo."],
    ["Ray Dolan", "Caminando", "Cuando alguien sale por su propio pie, los demás quieren lo mismo. Pensá en eso antes del próximo trabajo."]
  ],
  "clientela":[
    ["Ray Dolan", "Clientela",
     "Depósito sobre Michigan Avenue, sin cartel. Entra un proveedor de cosas para la sangre. Ojo que ahora hay alquiler de verdad."],
    ["Ray Dolan", "Una pregunta",
     "Un cliente nuevo preguntó si lo que hacemos deja marca. Le dije que no. Todavía no lo sé, así que no me hagas mentir dos veces."]
  ],
  "trabajo-serio":[
    ["Ray Dolan", "Trabajo en serio",
     "Me llaman por cosas más finas. Grasa, nervios. Te paso quién las surte."]
  ],
  "caja-fuerte":[
    ["Ray Dolan", "Caja fuerte",
     "Un millón pasó por tus manos. Compré una camilla de un sanatorio en remate. Viene con manchas."],
    ["Ray Dolan", "Un inspector",
     "Me preguntó un tipo de la Agencia por un depósito con mucha ropa de quirófano. Le dije que no sabía nada. Ahora sé que tengo que dejar de saber."]
  ],
  "nombre":[
    ["Dr. Helen Marsh", "Tener nombre",
     "Soy Helen Marsh. Dirigí una clínica hasta que me sacaron la matrícula. Sé quién vende hormonas y quién vende agua. Quiero trabajar con vos, con una condición: la gente no es material."],
    ["Dr. Helen Marsh", "Anotá los nombres", "Antes de empezar, escribí el nombre de cada persona. No es para el expediente. Es para vos, para que después no te sea más fácil."]
  ],
  "vuelve":[
    ["Dr. Helen Marsh", "El que vuelve",
     "Volvió. Leele la ficha antes de tocarlo: el hígado se acuerda de lo que le hiciste la primera vez."],
    ["Dr. Helen Marsh", "Por qué vuelve",
     "Si alguien vuelve a tu camilla, es porque le fue bien o porque no tiene otro lugar. Quiero saber cuál de las dos cosas es."]
  ],
  "limpio":[
    ["Inspector Dana Keller", "Sin dejar marca",
     "No nos conocemos. Revisé a una persona que salió de un depósito de Eastside y no encontré nada irregular. Eso, justamente, me llama la atención."],
    ["Inspector Dana Keller", "Lo que no hace", "Lo que no hace también cuenta. Si su laboratorio sigue limpio, es porque alguien decidió que así fuera. Quiero saber quién."]
  ],
  "fino":[
    ["Helix Biosciences", "Lo que nadie agarra",
     "Seguimos su trabajo con interés. Tenemos acceso a factores que no figuran en ningún catálogo. Considérelo una cortesía."],
    ["Helix Biosciences", "Una lista", "Le mandamos una lista de clientes que tal vez le interese conocer. Nada de eso es casual, y le conviene mirarla con atención."]
  ],
  "perfil-bajo":[
    ["Inspector Dana Keller", "Perfil bajo",
     "Un mes sin una sola denuncia. O se retiró o aprendió. Archivo la carpeta, por ahora."],
    ["Inspector Dana Keller", "Una advertencia",
     "Si vuelve a aparecer su nombre, la carpeta sale del cajón. Se lo digo para que no sea una sorpresa para ninguno de los dos."]
  ],
  "volumen":[
    ["Helix Biosciences", "Volumen",
     "Cinco millones. A partir de cierta cifra un competidor deja de ser una curiosidad. Vamos a hablar pronto."],
    ["Helix Biosciences", "La mesa de siempre",
     "Le ofrecemos la mesa de siempre con mejores condiciones. Piénselo: nosotros no tenemos el problema de la inspección. Usted sí."]
  ],
  "cima":[
    ["Dr. Helen Marsh", "La cima del oficio",
     "Lo que hicimos no lo hace nadie en este país. No estoy segura de que eso sea bueno."],
    ["Dr. Helen Marsh", "La lista",
     "Ray dice que hay que seguir. Yo digo que hay que mirar la lista de los que ya no están. Mirémosla juntos antes del próximo encargo."]
  ],
  "trayectoria":[
    ["Ray Dolan", "Trayectoria",
     "Veinticinco. Tengo clientes en Toledo, en Cleveland y del otro lado del río. Esto ya es una red."],
    ["Ray Dolan", "Alguien preguntó",
     "Helix mandó a alguien a preguntar por mis clientes. Les pagó el doble. Ya tienen nuestra lista, así que la pregunta ya no es si, sino cuándo."]
  ],
  "helix":[
    ["Helix Biosciences", "Lo de Helix",
     "Se terminó la cortesía. Hay un papel con su nombre y una sola decisión por tomar. No hay una tercera opción."],
    ["Ray Dolan", "Lo que cuesta", "Helix te compra o te compra el silencio. Ray ya fijó el precio de los dos, y no me pidas que lo explique por teléfono."]
  ],
  "cierre":[
    ["Operaciones", "Cerrar el negocio",
     "Era el último. No queda ningún encargo por encima de ese. Lo que venga ahora sale de tu expediente y de la gente que dejaste viva."]
  ]
};

/** Sent when the laboratory moves up, keyed by the tier reached. */
export const ACTOS = {
  1:["Ray Dolan", "Nos mudamos",
     "Se acabó el sótano. Tenés un depósito, lugar para uno más en la nómina y un alquiler que no perdona. El nombre en la puerta sigue siendo ninguno."],
  2:["Dr. Helen Marsh", "La clínica de fondo",
     "Atrás del depósito ahora hay una sala limpia. Desde acá llegan los trabajos que nadie más acepta, y con ellos la gente que mira."],
  3:["Operaciones", "Laboratorio",
     "Ya es un laboratorio. Se habilita el laboratorio libre en Oficina, Partida: probá lo que quieras sin que cueste nada."],
  4:["Ray Dolan", "La red",
     "Ya no trabajás para Detroit. Detroit trabaja para vos."],
  5:["Operaciones", "Corporación fantasma",
     "Hay una empresa registrada en Delaware que no hace nada y factura mucho. Queda una sola cosa por cerrar."]
};

/** The three endings: [title, text]. */
export const FINALES = {
  limpio:["Final limpio",
     "Cerrás la persiana con el expediente en blanco. Helen consigue trabajo en una clínica de Ann Arbor. Nadie en Detroit se acuerda de que ahí hubo un laboratorio, y la gente que pasó por tu camilla sigue caminando."],
  red:["Final de red",
     "La empresa de Delaware compra un edificio entero en el centro. Helix figura como una subsidiaria y Keller pide el pase a otra división. Lo que empezó en un sótano ahora tiene recepción, y nadie pregunta qué hay abajo."],
  sotano:["Final de sótano",
     "Keller entra con una orden a las seis de la mañana. Ray fue el primero en hablar. Se llevan las incubadoras, los reactivos y los nombres. Volvés a un sótano, con una mesa prestada y todo por hacer."]
};

/** The inspector's first knock, before there is any fine. */
export const AVISO_INSPECCION = ["Inspector Dana Keller", "Tenemos que hablar",
  "Su nombre apareció en tres informes de guardia. Si en quince días la cosa sigue así, vuelvo con una multa."];

/**
 * The scripted opening: one job, always the same. Ray explains how the lab works
 * when it is offered, and says what it was worth once it is delivered. `trabajo`
 * is a key in `data/jobs.js`; the wording is the only thing here to change freely.
 */
export const PRIMER_ENCARGO = {
  trabajo:"n0-menique", de:"Ray Dolan",
  bienvenida:["Cómo se trabaja acá",
    "{n}, el primero es tuyo. Así se hace: elegí el reactivo en la Mesa, probá la mezcla en cultivo antes de tocar a nadie y, cuando la prueba salga bien, entregá desde Encargos. Lo que le pasa al cuerpo lo ves en Pruebas. Suerte, no la vas a necesitar mucho, pero llevala igual."],
  cierre:["Primer encargo entregado",
    "Bien hecho, {n}. El cliente pagó y no preguntó nada. Lo que sigue no es más difícil, es más caro: cuando juntes suficiente, la pantalla Laboratorio te muestra qué instalar para que la campaña avance. Empezá por el primer hito."]
};
