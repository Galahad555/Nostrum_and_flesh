/**
 * The handset's boot: a console-style AdaptOS screen, once per tab, that stays
 * until the player taps it.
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
    "AdaptOS BIOS 4.10",
    "Equipo de empresa. Uso no transferible.",
    "",
    "Memoria base: 640K OK",
    `Bancadas en frío: ${G.bancadas} OK`,
    `Camillas: ${G.camillas} OK`,
    "Señal: SIN SERVICIO",
    `Expediente: ${G.expediente} de 100`,
    "",
    `Iniciando AdaptOS ${G.lab.tier+1}.0 ...`
  ];
  const paso = 0.35, fin = lineas.length*paso;
  el.innerHTML = lineas.map((t,i)=>
    `<div style="animation-delay:${(i*paso).toFixed(2)}s">${t?esc(t):"&nbsp;"}</div>`).join("")+
    `<div class="barrap" style="animation-delay:${fin.toFixed(2)}s"><i style="animation-delay:${fin.toFixed(2)}s"></i></div>
     <div class="seguir" style="animation-delay:${(fin+1.2).toFixed(2)}s"><span>Tocá para continuar _</span></div>`;
  el.className = "on";
  // it waits for the player: one tap prints everything, the next one goes in
  const listo = setTimeout(()=>el.classList.add("listo"), (fin+1.2)*1000);
  el.onclick = () => {
    if(el.classList.contains("listo")){ el.className = ""; return; }
    clearTimeout(listo); el.classList.add("listo");
  };
}
