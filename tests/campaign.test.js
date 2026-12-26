/**
 * Campaign tests: every contract must be winnable, and winnable reliably
 * enough that a correct protocol is not a coin flip.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nuevoSujeto } from '../src/engine/subject.js';
import { tratar } from '../src/engine/simulate.js';
import { CONTRATOS, generarContrato } from '../src/game/contracts.js';
import { pedidoDe } from '../src/game/clauses.js';

/** A plausible protocol per contract, as a competent player would build it. */
const SOLUTIONS = {
  'MR-0912': { mix: { retinoico: 1, hidroxiapatita: 1.4, salina: 3 }, guide: 'cartilago/distal', doses: 4, every: 1, dose: 1.6 },
  'MR-1184': { mix: { retinoico: 1, colageno: 1.6, salina: 2 }, guide: 'dermico/general', doses: 4, every: 1, dose: 1.0 },
  // erythrocytosis now needs iron: the order alone builds nothing
  // erythrocytosis now needs iron, and iron accumulates: the dose has to be split
  'MR-2207': { mix: { epo: 1, hierro: 2.2, nacetilcisteina: 2.5, salina: 2.5 }, guide: null, doses: 6, every: 2, dose: 1.4 },
  'MR-4471': { mix: { retinoico: 1, hidroxiapatita: 1.4, deferoxamina: 2, salina: 3 }, guide: 'cartilago/distal', doses: 4, every: 2, dose: 1.7 },
  'MR-7730': { mix: { retinoico: 1, hidroxiapatita: 1.4, deferoxamina: 2, salina: 3 }, guide: 'cartilago/distal', doses: 6, every: 2, dose: 1.1 },
};

function attempt(plan, reference) {
  const subject = nuevoSujeto('T', 30, reference);
  const days = Array.from({ length: plan.doses }, (_, i) => i * plan.every);
  const log = tratar(subject, plan.mix, 7.2, 'local', days, plan.dose,
    plan.guide, plan.guide ? 0.9 : 0, 30);
  return { subject, log };
}

for (const contract of CONTRATOS) {
  const plan = SOLUTIONS[contract.cod];

  test(`${contract.cod} is solvable`, () => {
    const { subject, log } = attempt(plan, true);
    const results = contract.cl.map((clause) => clause.chk(subject, log));
    const failed = results.filter(([ok]) => !ok).map(([, why]) => why);
    assert.deepEqual(failed, [], `unmet clauses: ${failed.join(' | ')}`);
  });

  test(`${contract.cod} survives subject variation`, () => {
    const runs = 40;
    let won = 0;
    for (let i = 0; i < runs; i += 1) {
      const { subject, log } = attempt(plan, false);
      if (contract.cl.every((clause) => clause.chk(subject, log)[0])) won += 1;
    }
    assert.ok(won / runs >= 0.75,
      `a correct protocol should hold for most subjects, won ${won}/${runs}`);
  });
}

test('difficulty rises with the number of clauses, not their strangeness', () => {
  const counts = CONTRATOS.map((c) => c.cl.length);
  assert.deepEqual(counts, [...counts].sort((a, b) => a - b), 'clauses accumulate');
  assert.ok(CONTRATOS.at(-1).pago > CONTRATOS[0].pago * 3, 'and so does the pay');
});

test('generated contracts are well formed at every tier', () => {
  for (let tier = 1; tier <= 4; tier++) {
    for (let i = 0; i < 40; i++) {
      const contract = generarContrato(tier);
      assert.ok(contract.pago > 0, 'a contract has to pay something');
      assert.ok(contract.cl.length >= 1 && contract.cl.length <= 6);
      assert.ok(pedidoDe(contract), `tier ${tier} contract asks for no trait`);
      // the first clause is always the ask, and it has to be checkable
      const subject = nuevoSujeto('T', 30, true);
      for (const clause of contract.cl) {
        const [ok, why] = clause.chk(subject, []);
        assert.equal(typeof why, 'string');
        assert.ok(ok === 0 || ok === 1 || ok === true || ok === false);
      }
    }
  }
});

test('a harder tier never pays less on average than an easier one', () => {
  const media = (tier) => {
    let total = 0;
    for (let i = 0; i < 200; i++) total += generarContrato(tier).pago;
    return total / 200;
  };
  const pagos = [1, 2, 3, 4].map(media);
  for (let i = 1; i < pagos.length; i++)
    assert.ok(pagos[i] > pagos[i - 1], `tier ${i + 1} pays ${pagos[i]} vs ${pagos[i - 1]}`);
});
