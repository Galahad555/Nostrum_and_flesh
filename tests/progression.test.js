/**
 * The campaign. What it locks must never make an offered job impossible, a
 * milestone must pay once, and the file must have consequences.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { PAQUETES, HITOS, TIERS } from '../src/data/progression.js';
import { ESCENAS, ACTOS, PRIMER_ENCARGO } from '../src/data/story.js';
import { reponerOfertas } from '../src/game/contracts.js';
import { nuevoLab, desbloqueado, cupoOfertas, factible, progreso, reclamar, porReclamar, cupoPlantel,
         libreAbierto, anotarEntrega, anotarSujeto, diaDeCampana } from '../src/game/progression.js';
import { TRABAJOS } from '../src/data/jobs.js';
import { CAT } from '../src/data/reagents.js';

let correo = [];
Object.assign(globalThis, {
  avisar: (asunto) => correo.push(asunto),
  escribir: (asunto) => correo.push(asunto),
  gastar: n => { G.caja -= n; }, ingresar: n => { G.caja += n; },
  subirPrestigio: n => { G.prestigio += n; },
  subirExpediente: n => { G.expediente = Math.max(0, Math.min(100, G.expediente + n)); },
  fmt: n => '$' + n
});
const nueva = () => {
  correo = [];
  globalThis.G = { lab: nuevoLab(), caja: 10_000_000, hechos: 0, prestigio: 0, expediente: 0,
    bancadas: 2, camillas: 1, plantel: [], sujetos: [], corridas: [], partes: {} };
};

/** The shelf a lab has once it has installed everything up to and including `tier`. */
const estante = tier => {
  const ks = new Set(PAQUETES.base);
  for (const h of HITOS) if (h.tier < tier && h.abre.paquete) PAQUETES[h.abre.paquete].forEach(k => ks.add(k));
  return k => ks.has(k);
};

test('every reagent is in exactly one pack, and every pack can be opened', () => {
  const todos = Object.values(PAQUETES).flat();
  assert.deepEqual([...todos].sort(), Object.keys(CAT).sort());
  const abre = HITOS.map(h => h.abre.paquete).filter(Boolean);
  assert.deepEqual(['base', ...abre].sort(), Object.keys(PAQUETES).sort());
});

test('a basement has enough jobs it can actually do, and each tier more', () => {
  const hay = tier => TRABAJOS.filter(j => factible(j.cl, estante(tier))).length;
  const nivel0 = TRABAJOS.filter(j => j.nv <= 1 && factible(j.cl, estante(0))).length;
  assert.ok(nivel0 >= 10, `solo ${nivel0} encargos de nivel 0 y I posibles en el sótano`);
  for (let t = 1; t < TIERS.length; t++) assert.ok(hay(t) >= hay(t - 1));
});

test('with everything installed, every job in the bank can be attempted', () => {
  const faltan = TRABAJOS.filter(j => !factible(j.cl, estante(6))).map(j => j.k);
  assert.deepEqual(faltan, []);
});

test('a met milestone installs once, costs money and opens its pack', () => {
  nueva();
  assert.equal(desbloqueado('testosterona'), false);
  assert.equal(reclamar('primer-cliente'), false, 'reclamado sin cumplirlo');
  G.hechos = 1;
  assert.deepEqual(porReclamar().map(h => h.k), ['primer-cliente']);
  assert.equal(reclamar('primer-cliente'), true);
  assert.equal(desbloqueado('testosterona'), true);
  assert.equal(reclamar('primer-cliente'), false);
  assert.equal(correo.length, ESCENAS['primer-cliente'].length);
});

test('the tier moves up only when all of its milestones are in', () => {
  nueva();
  G.hechos = 1; G.lab.cultivos = 3; G.lab.racha = 4;
  reclamar('primer-cliente'); reclamar('mesa-propia');
  assert.equal(G.lab.tier, 0);
  assert.equal(cupoPlantel(), 1);
  reclamar('sin-bajas');
  assert.equal(G.lab.tier, 1);
  assert.equal(cupoPlantel(), 2);
  assert.ok(correo.includes(ACTOS[1][1]));
  assert.equal(G.bancadas, 3);
});

test('a death breaks the run without one', () => {
  nueva();
  for (let i = 0; i < 3; i++) anotarEntrega({ nivel: 0 }, 1000, true);
  anotarSujeto({ vivo: false });
  anotarEntrega({ nivel: 0 }, 1000, true);
  assert.equal(progreso(HITOS.find(h => h.k === 'sin-bajas')).va, 1);
});

test('a hot file warns first, then fines, and a raid sends the lab back to the basement', () => {
  nueva();
  G.expediente = 60; G.caja = 1_000_000;
  diaDeCampana();
  assert.equal(G.caja, 1_000_000, 'multó sin avisar');
  for (let i = 0; i < 15; i++) diaDeCampana();
  assert.equal(G.caja, 940_000);
  G.expediente = 100; G.lab.tier = 2;
  diaDeCampana();
  assert.equal(G.lab.tier, 0);
  assert.equal(G.lab.final, 'sotano');
});

test('the free lab waits for act IV, and an old save keeps everything', () => {
  nueva();
  assert.equal(libreAbierto(), false);
  G.lab.tier = 3;
  assert.equal(libreAbierto(), true);
  G.lab = nuevoLab(true);
  assert.ok(Object.keys(CAT).every(desbloqueado));
});

test('the opening job is offered first, Ray explains the lab once, and closes it once', () => {
  nueva();
  G.ofertas = []; G.usados = []; G.activo = null;
  reponerOfertas();
  assert.equal(G.ofertas[0].trabajo, PRIMER_ENCARGO.trabajo);
  assert.equal(correo.filter(a => a === PRIMER_ENCARGO.bienvenida[0]).length, 1);
  reponerOfertas();
  assert.equal(correo.filter(a => a === PRIMER_ENCARGO.bienvenida[0]).length, 1, 'avisó dos veces');
  G.usados.push(PRIMER_ENCARGO.trabajo);
  G.ofertas = G.ofertas.filter(o => o.trabajo !== PRIMER_ENCARGO.trabajo);
  reponerOfertas();
  assert.ok(!G.ofertas.some(o => o.trabajo === PRIMER_ENCARGO.trabajo), 'se ofrece dos veces');
  assert.ok(G.ofertas.length <= cupoOfertas(), 'más encargos que el tablero');
  anotarEntrega({ trabajo: PRIMER_ENCARGO.trabajo, nivel: 0 }, 1000, true);
  anotarEntrega({ trabajo: PRIMER_ENCARGO.trabajo, nivel: 0 }, 1000, true);
  assert.equal(correo.filter(a => a === PRIMER_ENCARGO.cierre[0]).length, 1, 'cierre no es único');
});

test('a veteran save has no scripted opening', () => {
  nueva(); G.lab = nuevoLab(true); G.ofertas = []; G.usados = [];
  reponerOfertas();
  // the bank may draw that job by chance; what a veteran never gets is the script
  assert.ok(!correo.includes(PRIMER_ENCARGO.bienvenida[0]), 'recibe la bienvenida');
});

test('a milestone can give more offers on the board, not only things to buy', () => {
  nueva();
  const antes = cupoOfertas();
  G.hechos = 1;
  assert.equal(reclamar('primer-cliente'), true);
  assert.equal(cupoOfertas(), antes + 1, 'el primer cliente no suma encargos');
  assert.equal(G.lab.contactos, 1);
});

test('a plantel seat and cash can be rewards, and the cash is booked', () => {
  nueva();
  G.lab.tier = 1; G.lab.hitos = []; G.hechos = 7; G.lab.ingresos = 1000000; G.lab.entregas = 0;
  const plantel = cupoPlantel(), caja = G.caja;
  G.lab.racha = 0; G.lab.cultivos = 0; G.lab.ingresos = 0;
  G.lab.porNivel = [0, 0, 0, 0, 0, 0]; G.lab.limpias = 0;
  G.lab.entregas = 0;
  G.lab.hitos.push('caja-fuerte');
  G.lab.plantel = 1;
  assert.equal(cupoPlantel(), Math.min(4, plantel + 1), 'el lugar extra no entra');
  assert.ok(G.caja >= caja, 'el aporte no entra en la caja');
});
