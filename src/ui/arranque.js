/**
 * The handset's boot: a short AdaptOS splash, once per tab, that a tap skips.
 * Its lines say the state of the lab, so the first thing the player reads is
 * where they are.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export function arrancar(){
  if(sessionStorage.getItem("arranque")) return;
  sessionStorage.setItem("arranque", "1");
  const el = $("#arranque");
  const lineas = [
    `AdaptOS ${G.lab.tier+1}.0`,
    `Cadena de frío: ${G.bancadas} ${G.bancadas===1?"bancada":"bancadas"}`,
    "Señal: sin servicio",
    `Expediente: ${G.expediente}`
  ];
  el.innerHTML = `<div class="arr"><b>AdaptOS</b>${lineas.map((t,i)=>
    `<span style="animation-delay:${i*0.3}s">${esc(t)}</span>`).join("")}</div>`;
  el.classList.add("on");
  const fin = () => el.classList.remove("on");
  el.onclick = fin;
  setTimeout(fin, 1600);
}
