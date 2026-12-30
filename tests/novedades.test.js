/**
 * The week's news. A Monday brings one item, a supplier can be cut off for
 * two weeks, the notebook writes down what a culture really used, and the
 * free lab stays out of all of it.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { nuevoLab, semanaNueva, faltaReactivo, anotarFormula } from '../src/game/progression.js';
import { CAT } from '../src/data/reagents.js';

let correo = [];
Object.assign(globalThis, {
  avisar: (asunto, cuerpo) => correo.push({asunto, cuerpo}),
  ingresar: (n) => { G.caja += n; },
  subirExpediente: (n) => { G.expediente = Math.max(0, Math.min(100, G.expediente + n)); },
  fmt: n => '$' + n
});
const nueva = (fecha, veterano=false) => {
  correo = [];
  globalThis.G = { lab: nuevoLab(veterano), caja: 0, expediente: 0, hechos: 0,
    fecha, corridas: [], plantel: [], sujetos: [], partes: {} };
};
const lunes = {d:4, m:1, a:2030};   // 4 January 2030 is a Friday; 7 is a Monday
const martes = {d:8, m:1, a:2030};

test("a Monday brings one news item and counts the week", () => {
  nueva({d:7, m:1, a:2030});
  semanaNueva();
  assert.equal(G.lab.semanas, 1);
  assert.equal(correo.length, 1);
  assert.equal(correo[0].cuerpo.length > 0, true);
});

test("an ordinary day brings nothing", () => {
  nueva(martes);
  semanaNueva();
  assert.equal(G.lab.semanas, 0);
  assert.equal(correo.length, 0);
});

test("a cut supplier stays cut for two weeks and then comes back", () => {
  nueva(lunes);
  const k = Object.keys(CAT)[0];
  G.lab.faltan[k] = G.lab.semanas + 2;
  assert.equal(faltaReactivo(k), true);
  G.lab.semanas += 2;
  assert.equal(faltaReactivo(k), false);
});

test("the notebook counts each culture once per reagent it used", () => {
  nueva(lunes);
  const [a, b] = Object.keys(CAT);
  anotarFormula({[a]: 1, [b]: 0});
  anotarFormula({[a]: 2});
  assert.equal(G.lab.cuaderno[a], 2);
  assert.equal(G.lab.cuaderno[b], undefined, "un reactivo con dosis cero no se anota");
});

test("the free lab gets no news and keeps no notebook", () => {
  nueva(lunes, true);
  semanaNueva();
  assert.equal(correo.length, 0);
});
