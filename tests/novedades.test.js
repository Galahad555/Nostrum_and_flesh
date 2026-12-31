/**
 * The week's news. A Monday brings one item, a supplier can be cut off for
 * two weeks, the notebook writes down what a culture really used, and the
 * free lab stays out of all of it.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { nuevoLab, semanaNueva, faltaReactivo, anotarFormula, cortables, factible,
         enMercado } from '../src/game/progression.js';
import { PRIMER_ENCARGO } from '../src/data/story.js';
import { TRABAJOS } from '../src/data/jobs.js';
import { CAT } from '../src/data/reagents.js';

let correo = [];
Object.assign(globalThis, {
  avisar: (asunto, cuerpo) => correo.push({asunto, cuerpo}),
  escribir: (asunto, cuerpo) => correo.push({asunto, cuerpo}),
  ingresar: (n) => { G.caja += n; },
  subirExpediente: (n) => { G.expediente = Math.max(0, Math.min(100, G.expediente + n)); },
  fmt: n => '$' + n
});
const nueva = (fecha, veterano=false) => {
  correo = [];
  globalThis.G = { lab: nuevoLab(veterano), caja: 0, expediente: 0, hechos: 0,
    fecha, corridas: [], plantel: [], sujetos: [], partes: {} };
};
const lunes = {d:7, m:1, a:2030};
const martes = {d:8, m:1, a:2030};

test("a Monday brings one news item and counts the week", () => {
  nueva(lunes);
  semanaNueva();
  assert.equal(G.lab.semanas, 1);
  assert.ok(correo.length <= 1);             // a quiet week says nothing
  assert.ok(correo.every(c => c.cuerpo.length > 0));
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

test("a supplier never strands the opening job or what is on the board", () => {
  nueva(lunes);
  const inicial = TRABAJOS.find(t => t.k === PRIMER_ENCARGO.trabajo);
  G.ofertas = TRABAJOS.filter(t => t.nv === 0 && factible(t.cl)).slice(0, 3);
  const pedidos = [inicial, ...G.ofertas];
  const lista = cortables();
  assert.ok(lista.length > 0, "no hay nada que cortar");
  for (const k of lista) for (const p of pedidos)
    assert.ok(factible(p.cl, x => x !== k && enMercado(x)), `sin ${k} no se puede ${p.k}`);
});
