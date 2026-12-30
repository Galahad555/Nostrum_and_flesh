/**
 * The pixel-art scenes: the laboratory at each tier and the city at dawn.
 * Drawn from rectangles on a 128×56 grid, with no randomness.
 *
 * Part of Nostrum & Flesh.
 */

const C = {
  noche:"#121a2e", cielo:"#1a3260", alba:"#a9606a", sol:"#e8b04a",
  ladrillo:"#4a3440", junta:"#38262f", piso:"#2a2330", pared:"#55627a", paredC:"#6d7b94",
  azulejo:"#b9cbc4", azulejoJ:"#94aaa3", metal:"#8c93a3", metalC:"#c5cad6", metalO:"#4d5466",
  madera:"#8a5a36", maderaO:"#5c3a24", papel:"#f2efe3", luz:"#ffe9a8", vidrio:"#8fd0c4",
  verde:"#2f9e6b", rojo:"#c4453a", piel:"#d9a07a", pelo:"#2b1f1c", tinta:"#10151f", ambar:"#e0952c"
};
const r = (x,y,w,h,c,extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C[c]||c}"${extra||""}/>`;
const veces = (n,f) => Array.from({length:n},(_,i)=>f(i)).join("");

/* ---------- las piezas ---------- */
const fondo = (pared,piso) => r(0,0,128,44,pared)+r(0,44,128,12,piso)+r(0,44,128,1,"tinta");
const ladrillos = () => veces(11,f=>r(0,f*4+3,128,1,"junta")+veces(11,i=>r(i*12+(f%2?6:0),f*4,1,3,"junta")));
const baldosas = () => veces(5,f=>r(0,f*9,128,1,"azulejoJ"))+veces(15,i=>r(i*9,0,1,44,"azulejoJ"));
const persona = (x,y,ropa) => r(x+1,y,4,1,"pelo")+r(x+1,y+1,4,4,"piel")+r(x+2,y+2,1,1,"tinta")+r(x+4,y+2,1,1,"tinta")
  +r(x,y+5,6,8,ropa)+r(x-1,y+6,1,5,ropa)+r(x+6,y+6,1,5,ropa)+r(x+1,y+13,1,4,"tinta")+r(x+4,y+13,1,4,"tinta");
const frasco = (x,y,liq) => r(x+1,y,2,2,"metalC")+r(x,y+2,4,5,"vidrio")+r(x,y+4,4,3,liq);
const mesa = (x,y,w) => r(x,y,w,2,"madera")+r(x,y+2,w,1,"maderaO")+r(x+2,y+3,2,44-y+6,"maderaO")+r(x+w-4,y+3,2,44-y+6,"maderaO");
const camilla = x => r(x,38,30,3,"metalC")+r(x+1,35,28,3,"papel")+r(x+1,33,7,3,"papel")+r(x+2,41,2,9,"metalO")
  +r(x+26,41,2,9,"metalO")+r(x+1,50,4,2,"tinta")+r(x+25,50,4,2,"tinta");
const incubadora = (x,y) => r(x,y,16,18,"metalC")+r(x,y,16,1,"papel")+r(x+2,y+3,12,10,"noche")+r(x+3,y+7,10,1,"metal")
  +r(x+4,y+5,2,2,"verde")+r(x+9,y+10,3,2,"ambar")+r(x+2,y+15,2,1,"verde",' class="luz"')+r(x+11,y+15,3,1,"metalO");
const monitor = (x,y) => r(x,y,14,10,"tinta")+r(x+1,y+1,12,8,"noche")+r(x+2,y+6,2,1,"verde")+r(x+4,y+4,1,2,"verde")
  +r(x+5,y+3,2,1,"verde")+r(x+7,y+4,1,3,"verde")+r(x+8,y+6,4,1,"verde",' class="luz"')+r(x+5,y+10,4,2,"metalO");

const ESCENAS_PX = [
  /* sótano: un foco, una mesa prestada */
  () => fondo("ladrillo","piso")+ladrillos()
    +r(92,4,26,11,"tinta")+r(94,6,22,7,"cielo")+r(101,6,1,7,"tinta")+r(108,6,1,7,"tinta")
    +r(0,9,70,2,"metalO")+r(68,9,2,35,"metalO")
    +r(46,11,1,7,"tinta")+r(36,24,21,20,"luz",' opacity=".10" class="luz"')+r(41,28,11,16,"luz",' opacity=".10" class="luz"')
    +r(44,18,5,2,"metalO")+r(44,20,5,4,"luz",' class="luz"')
    +mesa(30,36,36)+frasco(36,29,"verde")+frasco(43,29,"ambar")+r(52,33,9,3,"papel")
    +persona(72,31,"metal")+r(100,36,18,14,"maderaO")+r(102,38,14,2,"madera")+r(103,30,12,6,"madera")
    +r(10,40,12,10,"metalO")+r(12,38,8,2,"metal"),
  /* local: persiana, estantes, una camilla usada */
  () => fondo("pared","piso")
    +r(4,4,40,40,"metalO")+veces(9,i=>r(6,7+i*4,36,3,"metal"))+r(22,40,4,2,"tinta")
    +veces(3,f=>r(98,10+f*11,26,2,"maderaO")+frasco(101,3+f*11,"ambar")+frasco(108,3+f*11,"verde")+r(115,5+f*11,7,5,"papel"))
    +r(66,0,1,9,"tinta")+r(61,9,11,3,"metalO")+r(63,12,7,1,"luz",' class="luz"')
    +camilla(52)+persona(86,31,"cielo"),
  /* clínica de fondo: sala limpia */
  () => fondo("azulejo","metalO")+baldosas()
    +r(54,0,2,7,"metalO")+r(44,7,22,4,"metalC")+r(47,11,16,2,"luz",' class="luz"')
    +camilla(40)+r(76,16,1,34,"metalO")+r(73,16,5,9,"vidrio")+r(73,20,5,5,"rojo")+r(73,50,7,1,"metalO")
    +persona(24,31,"papel")+persona(86,31,"verde")
    +r(104,8,18,36,"metalC")+r(106,11,14,9,"vidrio")+r(106,23,14,9,"vidrio")+frasco(108,13,"ambar")+frasco(114,25,"verde")
    +r(6,8,14,14,"papel")+r(11,10,4,10,"verde")+r(8,13,10,4,"verde"),
  /* laboratorio: incubadoras y pantallas */
  () => fondo("paredC","metalO")
    +veces(5,i=>r(6+i*26,2,16,2,"papel")+r(7+i*26,4,14,1,"luz"))
    +incubadora(4,26)+incubadora(22,26)+incubadora(4,8)+incubadora(22,8)
    +r(46,36,58,3,"metalC")+r(48,39,3,11,"metalO")+r(99,39,3,11,"metalO")
    +monitor(50,24)+monitor(68,24)+frasco(88,29,"verde")+frasco(95,29,"rojo")
    +persona(60,39,"papel")+persona(108,31,"cielo")+r(106,8,18,14,"noche")+r(108,11,8,1,"verde")+r(108,14,13,1,"vidrio")+r(108,17,10,1,"verde"),
  /* red: el mapa y los que atienden */
  () => fondo("cielo","noche")
    +r(14,3,100,30,"tinta")+r(16,5,96,26,"noche")
    +r(16,23,96,3,"cielo")+r(30,15,28,1,"metal")+r(58,12,1,4,"metal")+r(58,12,30,1,"metal")+r(88,12,1,9,"metal")+r(44,15,1,14,"metal")
    +[[28,14],[43,28],[57,11],[87,20],[102,8]].map(([x,y])=>r(x,y,3,3,"ambar",' class="luz"')).join("")
    +r(8,38,112,3,"maderaO")+monitor(20,26)+monitor(94,26)+persona(38,34,"metal")+persona(61,34,"papel")+persona(84,34,"verde"),
  /* corporación fantasma: una recepción que no dice nada */
  () => fondo("azulejo","paredC")
    +veces(5,i=>r(4+i*25,3,22,34,"cielo")+r(4+i*25,3,22,1,"metalO")+r(8+i*25,20,6,17,"noche")+r(16+i*25,14,7,23,"noche")
      +r(10+i*25,23,2,2,"luz")+r(18+i*25,18,2,2,"luz"))
    +r(36,32,56,18,"maderaO")+r(34,30,60,3,"metalC")+r(56,38,16,5,"papel")+persona(61,13,"tinta")
    +r(8,38,8,12,"metalO")+r(6,26,12,12,"verde")+r(112,38,8,12,"metalO")+r(110,26,12,12,"verde")
];

/** Detroit at dawn, for the opening. */
const ciudad = () => r(0,0,128,20,"noche")+r(0,20,128,12,"cielo")+r(0,32,128,8,"alba")+r(0,40,128,16,"noche")
  +r(92,29,12,3,"sol")+r(94,27,8,2,"sol")
  +veces(40,i=>r((i*37)%128,(i*i*13+i*5)%19,1,1,"papel",' opacity=".6"'))
  +[[0,28,12],[13,22,9],[23,32,14],[38,14,8],[47,18,10],[58,10,9],[68,20,8],[77,30,14],[108,25,9],[118,33,10]]
    .map(([x,y,w],n)=>r(x,y,w,44-y,"tinta")+veces(Math.floor((40-y)/3),f=>veces(Math.floor((w-1)/3),c=>
      (f*7+c*5+n*3)%6 ? "" : r(x+1+c*3,y+2+f*3,1,1,"luz")))).join("")
  +r(62,4,1,6,"tinta")+r(62,3,1,1,"rojo",' class="luz"')
  +r(0,44,128,1,"metalO")+veces(16,i=>r(i*8+2,50,4,1,"metalO"));

/** `k` is a tier (0 to 5) or "ciudad". */
export const escena = (k, nombre) =>
  `<svg class="escena" viewBox="0 0 128 56" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges"
    role="img" aria-label="${nombre||""}">${k==="ciudad"?ciudad():ESCENAS_PX[k]()}</svg>`;
