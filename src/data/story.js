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
     "{n}, cobraste. Te dejo el contacto de un tipo que vende cosas para hueso y piel sin pedir receta. No me preguntes de dónde salen."]
  ],
  "mesa-propia":[
    ["Ray Dolan", "La mesa propia",
     "Conseguí una segunda incubadora de un bar que cerró en Mexicantown. Lavala antes."]
  ],
  "sin-bajas":[
    ["Ray Dolan", "Sin bajas",
     "Cuatro trabajos y todos caminando. La gente del gimnasio de Gratiot ya pregunta por vos. Van a querer músculo."]
  ],
  "clientela":[
    ["Ray Dolan", "Clientela",
     "Depósito sobre Michigan Avenue, sin cartel. Entra un proveedor de cosas para la sangre. Ojo que ahora hay alquiler de verdad."]
  ],
  "trabajo-serio":[
    ["Ray Dolan", "Trabajo en serio",
     "Me llaman por cosas más finas. Grasa, nervios. Te paso quién las surte."]
  ],
  "caja-fuerte":[
    ["Ray Dolan", "Caja fuerte",
     "Un millón pasó por tus manos. Compré una camilla de un sanatorio en remate. Viene con manchas."]
  ],
  "nombre":[
    ["Dr. Helen Marsh", "Tener nombre",
     "Soy Helen Marsh. Dirigí una clínica hasta que me sacaron la matrícula. Sé quién vende hormonas y quién vende agua. Quiero trabajar con vos, con una condición: la gente no es material."]
  ],
  "vuelve":[
    ["Dr. Helen Marsh", "El que vuelve",
     "Volvió. Leele la ficha antes de tocarlo: el hígado se acuerda de lo que le hiciste la primera vez."]
  ],
  "limpio":[
    ["Inspector Dana Keller", "Sin dejar marca",
     "No nos conocemos. Vi a una persona salir de su depósito y no pude encontrarle nada raro. Eso, justamente, es lo raro."]
  ],
  "fino":[
    ["Helix Biosciences", "Lo que nadie agarra",
     "Seguimos su trabajo con interés. Tenemos acceso a factores que no figuran en ningún catálogo. Considérelo una cortesía."]
  ],
  "perfil-bajo":[
    ["Inspector Dana Keller", "Perfil bajo",
     "Un mes sin una sola denuncia. O se retiró o aprendió. Archivo la carpeta, por ahora."]
  ],
  "volumen":[
    ["Helix Biosciences", "Volumen",
     "Cinco millones. A partir de cierta cifra un competidor deja de ser una curiosidad. Vamos a hablar pronto."]
  ],
  "cima":[
    ["Dr. Helen Marsh", "La cima del oficio",
     "Lo que hicimos no lo hace nadie en este país. No estoy segura de que eso sea bueno."]
  ],
  "trayectoria":[
    ["Ray Dolan", "Trayectoria",
     "Veinticinco. Tengo clientes en Toledo, en Cleveland y del otro lado del río. Esto ya es una red."]
  ],
  "helix":[
    ["Helix Biosciences", "Lo de Helix",
     "Se terminó la cortesía. Siéntese o lo sentamos."]
  ],
  "cierre":[
    ["Operaciones", "Cerrar el negocio",
     "Está hecho."]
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
     "La empresa de Delaware compra un edificio entero en el centro. Keller pide el pase a otra división. Lo que empezó en un sótano ahora tiene recepción, y nadie pregunta qué hay abajo."],
  sotano:["Final de sótano",
     "Keller entra con una orden a las seis de la mañana. Se llevan las incubadoras, los reactivos y los nombres. Volvés a un sótano, con una mesa prestada y todo por hacer."]
};

/** The inspector's first knock, before there is any fine. */
export const AVISO_INSPECCION = ["Inspector Dana Keller", "Tenemos que hablar",
  "Su nombre apareció en tres informes de guardia. Si en quince días la cosa sigue así, vuelvo con una multa."];
