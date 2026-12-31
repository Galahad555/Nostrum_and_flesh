/**
 * The phone's back button. One history entry per level the player is deep
 * (screens behind the current one, plus an open sheet), so back walks up the
 * handset and only leaves the page from the home screen.
 *
 * Entries are pushed while handling the player's own tap, never on the way
 * back: Android skips entries a page adds without a tap.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */
import { cerrarG } from './common.js';
import { ir } from './office.js';
import { irPaso } from './bench.js';

let PILA = ["s-inicio"], regresando = false;

const vista = () => G.app==="s-banco" ? "s-banco:"+G.paso : G.app;
const hondo = () => PILA.length-1 + ($("#sheet").classList.contains("on") ? 1 : 0);
const puesto = () => (history.state && history.state.nivel) || 0;

/** Note where the player is now; a screen already behind them is a return. */
export function registrarVista(){
  const v=vista(), i=PILA.indexOf(v);
  if(v==="s-inicio") PILA=[v];
  else if(i>=0) PILA.length=i+1;
  else PILA.push(v);
  ajustarHistoria();
}

/** Keep the browser's history exactly as deep as the handset is. */
export function ajustarHistoria(){
  if(regresando) return;
  try{
    const n=hondo(); let p=puesto();
    if(p>n){ regresando=true; history.go(n-p); }
    else while(p<n) history.pushState({nivel:++p}, "");
  }catch(e){ /* an embed without history keeps the old behaviour */ }
}

/** One level up: the sheet first, then the screen behind. */
function subir(){
  if($("#sheet").classList.contains("on")){
    const v=$("#sh-b .volver"); if(v) v.click(); else cerrarG();
    return;
  }
  if(PILA.length<2) return;
  PILA.pop();
  const [id,paso]=PILA[PILA.length-1].split(":");
  if(paso){ G.paso=paso; }
  ir(id);
}

window.addEventListener("popstate", () => {
  // our own history.go() landing: nothing for the player to see
  if(regresando){ regresando=false; return ajustarHistoria(); }
  regresando=true;               // no pushing while we walk back
  for(let k=hondo()-puesto(); k>0; k--) subir();
  regresando=false;
  ajustarHistoria();
});
