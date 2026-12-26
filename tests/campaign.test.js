/**
 * Campaign tests: every contract must be winnable, and winnable reliably
 * enough that a correct protocol is not a coin flip.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nuevoSujeto } from '../src/engine/subject.js';
import { tratar } from '../src/engine/simulate.js';
import { CONTRATOS } from '../src/game/contracts.js';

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
