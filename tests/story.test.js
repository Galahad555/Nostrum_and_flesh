/** The story is data that anyone may rewrite; this keeps a rewrite from breaking the game. */

import test from 'node:test';
import assert from 'node:assert/strict';

import { HITOS, TIERS } from '../src/data/progression.js';
import { ESCENAS, ACTOS, FINALES, AVISO_INSPECCION } from '../src/data/story.js';

const carta = ([de, asunto, texto, ...resto], donde) => {
  assert.equal(resto.length, 0, `${donde}: sobran campos`);
  for (const t of [de, asunto, texto]) assert.ok(typeof t === 'string' && t.trim(), `${donde}: campo vacío`);
  assert.ok(asunto.length <= 40, `${donde}: asunto largo`);
  assert.ok(texto.length <= 500, `${donde}: ${texto.length} caracteres, máximo 500`);
  assert.ok(!texto.replace(/^\{n\}, /, '').includes('{'), `${donde}: {n} solo al principio`);
};

test('every milestone has its mails, and no mail is orphaned', () => {
  assert.deepEqual(Object.keys(ESCENAS).sort(), HITOS.map(h => h.k).sort());
  for (const [k, cartas] of Object.entries(ESCENAS)) {
    assert.ok(cartas.length >= 1 && cartas.length <= 3, `${k}: de 1 a 3 cartas`);
    cartas.forEach(c => carta(c, k));
  }
});

test('every act, the warning and the three endings are written', () => {
  for (let t = 1; t < TIERS.length; t++) carta(ACTOS[t], `acto ${t}`);
  carta(AVISO_INSPECCION, 'inspección');
  assert.deepEqual(Object.keys(FINALES).sort(), ['limpio', 'red', 'sotano']);
});
