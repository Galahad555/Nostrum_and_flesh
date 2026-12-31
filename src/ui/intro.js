/**
 * The opening, once per save: the city, the basement, the first mail and the
 * player's name. A save from before the campaign is asked whether to start it.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

let habiaPartida = false;

export function apertura(habia){
  habiaPartida = habia;
  if(!G.intro) paso_intro(0);
}

const APERTURA = [
  () => ({k:"ciudad", h:"Nostrum & Flesh", p:`Detroit, ${fFecha(G.fecha)}. Las fábricas se fueron, las clínicas
    quebraron, y todavía hay gente que necesita un cuerpo distinto.`, botones:
    habiaPartida && G.lab.veterano
      ? `<p class="aviso">Este aparato ya tiene un laboratorio armado. Para arrancar desde un sótano
          hay que borrarlo.</p>
         <button class="go" onclick="pedirCampana()">Arrancar desde el sótano</button>
         <button class="gh" onclick="terminarIntro()">Seguir como estaba</button>`
      : `<button class="go" onclick="paso_intro(1)">Empezar</button>`}),
  () => ({k:0, h:"El sótano", p:`No tenés título ni permiso. Tenés una mesa prestada, un teléfono sin señal
    que te dieron en mano, y una deuda que no se paga con un sueldo.`,
    botones:`<button class="go" onclick="paso_intro(2)">Seguir</button>`}),
  () => ({k:0, h:"Un mensaje", p:`<b>Ray Dolan</b><br>Tengo gente que paga por cambiar algo del cuerpo y no
    pregunta dos veces. Vos sabés mezclar. Yo sé quién necesita. ¿Cómo te digo?`,
    botones:`<input id="intro-nombre" class="campo" maxlength="18" placeholder="Tu apodo" value="${esc(G.lab.nombre)}">
      <button class="go" onclick="terminarIntro($('#intro-nombre').value)">Bajar al sótano</button>`})
];

export function paso_intro(n){
  const x = APERTURA[n](), el = $("#intro");
  el.innerHTML = `<div class="hoja">${escena(x.k, x.h)}
    <div class="texto"><h1>${x.h}</h1><p>${x.p}</p>${x.botones}</div></div>`;
  el.classList.add("on");
}
export function terminarIntro(nombre){
  if(nombre!==undefined) G.lab.nombre = nombre.trim();
  G.intro = 1; $("#intro").classList.remove("on"); guardar(); renderInicio(); renderLab();
}
/** Starting over is the player's call, said in full before anything is erased. */
export function pedirCampana(){
  abrirHoja("Arrancar desde el sótano", `<p style="margin:0 0 10px">Se borra todo lo del aparato: plata, sujetos,
    pruebas, fórmulas y encargos. No se puede deshacer.</p>
    <button class="go" onclick="borrarPartida(true)">Borrar y bajar al sótano</button>`);
}
