/**
 * The company handset's two services: a mail drop and a transfer ledger.
 *
 * The device has no signal and no messaging. Everything that reaches the
 * player — the welcome, the money, a result, an inspection — is either a
 * notification or, when a person wrote it, mail, which is also where the fiction lives: an outfit that does not exist on
 * paper hands you a terminal and tells you to work from home.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

let proximoMsg = 1;
export const seguirMsgs = () => { proximoMsg = Math.max(0,...G.correo.map(m=>m.id))+1; };

// what arrived since the tray was last looked at: opening it is enough
export const sinLeer = () => G.correo.filter(m=>!m.leido && m.id>(G.correoVisto||0)).length;

/** A notification from the handset itself: it shows, then gets out of the way. */
export function avisar(asunto, cuerpo, tono){
  const n={asunto, cuerpo, tono:tono||"aviso", fecha:fCorta(G.fecha)};
  G.avisos=[n, ...(G.avisos||[])].slice(0,8);
  if(typeof document!=="undefined") mostrarAviso(n);
}

/** Mail: somebody wrote this, and it matters enough to keep. */
export function escribir(asunto, cuerpo, tono, de){
  G.correo.unshift({id:proximoMsg++, de:de||"Operaciones", asunto, cuerpo,
                    fecha:fCorta(G.fecha), leido:false, tono:tono||"aviso"});
  if(G.correo.length>60) G.correo.length=60;
}

/* ---------- el libro de movimientos ---------- */
export function gastar(n, concepto){
  G.caja -= n;
  G.movs.unshift({fecha:fCorta(G.fecha), concepto, monto:-Math.round(n), saldo:Math.round(G.caja)});
  if(G.movs.length>120) G.movs.length=120;
}
export function ingresar(n, concepto){
  G.caja += n;
  G.movs.unshift({fecha:fCorta(G.fecha), concepto, monto:Math.round(n), saldo:Math.round(G.caja)});
  if(G.movs.length>120) G.movs.length=120;
}
export function cobrarMes(){
  const g = gastoMensual();
  gastar(g, `Alquiler y sueldos de ${MES[(G.fecha.m+10)%12]}`);
  G.plantel.forEach(e=>{ e.adelanto=0; e.trabajo=0; });
  if(G.caja < 0)
    escribir("Caja en rojo",
      `El mes cerró en ${fmt(G.caja)}. Operaciones cubre el descubierto por ahora, pero no indefinidamente.`,
      "malo");
}

/** The first thing the player ever sees. */
export function primerCorreo(){
  ingresar(SEMILLA, "Transferencia de alta · Operaciones");
  escribir("Bienvenido. Leé esto una sola vez.",
`Este aparato es de la empresa. No tiene señal, no tiene mensajería y no tiene tu nombre en ningún lado: es una terminal de datos y nada más. Si lo perdés, avisá y lo quemamos.

Trabajás desde tu casa. No vengas al laboratorio, no preguntes dónde queda y no se lo nombres a nadie. Todo lo que necesitás está acá adentro: los encargos te llegan por Casos, la mesa de trabajo es la que usás para formular, y los sujetos los conseguís vos.

Te transferimos ${fmt(SEMILLA)} para arrancar. No es un sueldo, es capital: de ahí salen los materiales, los sujetos, el alquiler del espacio y la gente que contrates. El primer mes se cobra solo, así que no te duermas.

Una cosa más. Lo que hacemos no figura en ningún registro. Si un sujeto se muere, se te abre un expediente, y los expedientes son lo único que nos puede cerrar. Cuidalos más que a la plata.`,
    "bueno", "Operaciones");
}
