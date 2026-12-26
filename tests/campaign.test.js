/**
 * The campaign. Every authored contract has to be winnable by a protocol a
 * competent player could build, and has to stay winnable across the spread of
 * subjects the game can hand you.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { CONTRATOS, generarContrato } from '../src/game/contracts.js';
import { pedidoDe } from '../src/game/clauses.js';
import { nuevoSujeto } from '../src/engine/subject.js';
import { tratar } from '../src/engine/simulate.js';

globalThis.G = { ofertas: [], usados: [], prestigio: 0 };

/** A plausible protocol for each, as a competent player would build it. */
const PROTOCOLOS = {
  // the little finger is one digit, not five: a quarter of the signal moves it
  'MR-0912': { mix: { retinoico: 1, hidroxiapatita: 1.5, salina: 2 },
    ph: 7.2, via: 'local', guia: 'menique:i', sel: 0.9, tomas: 4, cada: 2, dosis: 0.35 },
  'MR-1184': { mix: { estradiol: 1, colageno: 1.8, salina: 2 },
    ph: 7.0, via: 'iv', guia: 'piel', sel: 0.9, tomas: 8, cada: 2, dosis: 2.2 },
  'MR-2207': { mix: { epo: 1, hierro: 2, nacetilcisteina: 2, salina: 2.5 },
    ph: 7.2, via: 'iv', guia: 'medula', sel: 0.9, tomas: 6, cada: 2, dosis: 1.4 },
  // split fine, because this one is capped on organ load, not on signal
  'MR-4471': { mix: { retinoico: 1, hidroxiapatita: 1.6, nacetilcisteina: 1.2, salina: 3 },
    ph: 7.2, via: 'local', guia: 'indice:d', sel: 0.9, tomas: 9, cada: 2, dosis: 0.18 },
  // a whole standard dose of botulinum leaves the hand dead and conspicuous:
  // the clause asks for it to stop serving him, not to fall off
  'MR-7730': { mix: { botulinica: 1, salina: 3 },
    ph: 7.1, via: 'local', guia: 'mano:d', sel: 0.9, tomas: 1, cada: 1, dosis: 0.3 }
};

function correr(plan, patron) {
  const s = nuevoSujeto('T', 30, patron);
  const log = tratar(s, plan.mix, plan.ph, plan.via,
    Array.from({ length: plan.tomas }, (_, i) => i * plan.cada),
    plan.dosis, plan.guia, plan.sel, 30);
  return { s, log };
}

for (const contract of CONTRATOS) {
  const plan = PROTOCOLOS[contract.cod];

  test(`${contract.cod} is solvable`, () => {
    const { s, log } = correr(plan, true);
    const results = contract.cl.map((clause) => clause.chk(s, log));
    const failed = results.filter(([ok]) => !ok).map(([, why]) => why);
    assert.deepEqual(failed, [], `${contract.cod} unmet: ${failed.join(' | ')}`);
  });

  test(`${contract.cod} survives subject variation`, () => {
    // 40 subjects made this fail one run in eight by luck alone
    const N = 400;
    let won = 0;
    for (let i = 0; i < N; i++) {
      const { s, log } = correr(plan, false);
      if (contract.cl.every((clause) => clause.chk(s, log)[0])) won++;
    }
    assert.ok(won >= N * 0.7, `${contract.cod} won ${won}/${N} — too fragile`);
  });
}

test('authored contracts get harder and pay more as they go', () => {
  for (let i = 1; i < CONTRATOS.length; i++)
    assert.ok(CONTRATOS[i].pago > CONTRATOS[i - 1].pago,
      `${CONTRATOS[i].cod} pays less than the one before it`);
});

test('generated contracts are well formed at every tier', () => {
  for (let tier = 1; tier <= 4; tier++) {
    for (let i = 0; i < 40; i++) {
      const contract = generarContrato(tier);
      assert.ok(contract.pago > 0);
      assert.ok(contract.cl.length >= 1 && contract.cl.length <= 6);
      assert.ok(pedidoDe(contract), `tier ${tier} contract asks for nothing`);
      const subject = nuevoSujeto('T', 30, true);
      for (const clause of contract.cl) {
        const [ok, why] = clause.chk(subject, []);
        assert.equal(typeof why, 'string');
        assert.ok(ok === 0 || ok === 1 || ok === true || ok === false);
      }
    }
  }
});

test('a harder tier pays more on average than an easier one', () => {
  const media = (tier) => {
    let total = 0;
    for (let i = 0; i < 300; i++) total += generarContrato(tier).pago;
    return total / 300;
  };
  const pagos = [1, 2, 3, 4].map(media);
  for (let i = 1; i < pagos.length; i++)
    assert.ok(pagos[i] > pagos[i - 1], `tier ${i + 1} pays ${pagos[i]} vs ${pagos[i - 1]}`);
});

test('a contract can ask for a property to go down, not only up', () => {
  let found = false;
  for (let i = 0; i < 200 && !found; i++) {
    const contract = generarContrato(3);
    found = contract.cl.some((c) => c.etapa !== undefined && c.etapa < 0);
  }
  assert.ok(found, 'the generator never asks for anything to be reduced');
});
