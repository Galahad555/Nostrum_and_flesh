/**
 * The campaign. The jobs that teach the game have to be winnable by a protocol
 * a competent player could build, and have to stay winnable across the spread
 * of subjects the game can hand you — and every job in the bank has to be the
 * level it says it is, because the level is what decides who gets offered it.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { generarContrato, armar, bandaOfrecida, nivelPorPrestigio } from '../src/game/contracts.js';
import { TRABAJOS } from '../src/data/jobs.js';
import { puntos, nivelDe, pagoDe, BANDAS } from '../src/game/difficulty.js';
import { pedidoDe } from '../src/game/clauses.js';
import { nuevoSujeto } from '../src/engine/subject.js';
import { tratar } from '../src/engine/simulate.js';
import { SLOT, tieneProp } from '../src/data/body.js';

globalThis.G = { ofertas: [], usados: [], prestigio: 0 };

/** A plausible protocol for each, as a competent player would build it. */
const PROTOCOLOS = {
  // the little finger is one digit, not five: a quarter of the signal moves it
  'n1-luthier': { mix: { retinoico: 1, hidroxiapatita: 1.5, salina: 2 },
    ph: 7.2, via: 'local', guia: 'menique:i', sel: 0.9, tomas: 4, cada: 2, dosis: 0.35 },
  'n1-colada': { mix: { estradiol: 1, colageno: 1.8, salina: 2 },
    ph: 7.0, via: 'iv', guia: 'piel', sel: 0.9, tomas: 8, cada: 2, dosis: 2.2 },
  'n1-medula': { mix: { epo: 1, hierro: 2, nacetilcisteina: 2, salina: 2.5 },
    ph: 7.2, via: 'iv', guia: 'medula', sel: 0.9, tomas: 6, cada: 2, dosis: 1.4 },
  // split fine, because this one is capped on organ load, not on signal
  'n3-publico': { mix: { retinoico: 1, hidroxiapatita: 1.6, nacetilcisteina: 1.2, salina: 3 },
    ph: 7.2, via: 'local', guia: 'indice:d', sel: 0.9, tomas: 9, cada: 2, dosis: 0.18 },
  // a whole standard dose of botulinum leaves the hand dead and conspicuous:
  // the clause asks for it to stop serving him, not to fall off
  'n4-mano-muerta': { mix: { botulinica: 1, salina: 3 },
    ph: 7.1, via: 'local', guia: 'mano:d', sel: 0.9, tomas: 1, cada: 1, dosis: 0.5 }
};

function correr(plan, patron) {
  const s = nuevoSujeto('T', 30, patron);
  const log = tratar(s, plan.mix, plan.ph, plan.via,
    Array.from({ length: plan.tomas }, (_, i) => i * plan.cada),
    plan.dosis, plan.guia, plan.sel, 30);
  return { s, log };
}

for (const [clave, plan] of Object.entries(PROTOCOLOS)) {
  const contract = armar(TRABAJOS.find((j) => j.k === clave));

  test(`${clave} is solvable`, () => {
    const { s, log } = correr(plan, true);
    const results = contract.cl.map((clause) => clause.chk(s, log));
    const failed = results.filter(([ok]) => !ok).map(([, why]) => why);
    assert.deepEqual(failed, [], `${clave} unmet: ${failed.join(' | ')}`);
  });

  test(`${clave} survives subject variation`, () => {
    // 40 subjects made this fail one run in eight by luck alone
    const N = 400;
    let won = 0;
    for (let i = 0; i < N; i++) {
      const { s, log } = correr(plan, false);
      if (contract.cl.every((clause) => clause.chk(s, log)[0])) won++;
    }
    assert.ok(won >= N * 0.7, `${clave} won ${won}/${N} — too fragile`);
  });
}

/* ---------- the job bank ---------- */

test('every job is the level it says it is', () => {
  // the level is read off the clauses; `nv` is the author's intent, and the
  // two have to agree or the bank is offering a beginner something impossible
  for (const j of TRABAJOS) {
    const p = puntos(j.cl);
    assert.equal(nivelDe(p), j.nv,
      `${j.k} says level ${j.nv} and its clauses add up to ${p}, which is level ${nivelDe(p)}`);
  }
});

test('there are at least twenty jobs at every level, and they are all distinct', () => {
  const claves = new Set(TRABAJOS.map((j) => j.k));
  assert.equal(claves.size, TRABAJOS.length, 'two jobs share a key');
  for (const b of BANDAS)
    assert.ok(TRABAJOS.filter((j) => j.nv === b.nv).length >= 20,
      `level ${b.nv} has only ${TRABAJOS.filter((j) => j.nv === b.nv).length} jobs`);
});

test('every job asks for something the body can actually do', () => {
  for (const j of TRABAJOS) {
    assert.ok(j.cl.length >= 1 && j.cl.length <= 10, `${j.k} has ${j.cl.length} clauses`);
    assert.ok(j.cli && j.txt && j.txt.length > 30, `${j.k} has no brief`);
    const s = nuevoSujeto('T', 30, true);
    for (const c of j.cl) {
      if (c.slot) {
        assert.ok(SLOT[c.slot], `${j.k} names a slot that does not exist: ${c.slot}`);
        assert.ok(tieneProp(c.slot, c.prop),
          `${j.k} asks for ${c.prop} on ${c.slot}, which has no such property`);
      }
      const [ok, why] = c.chk(s, []);
      assert.equal(typeof why, 'string', `${j.k}: a clause explains nothing`);
      assert.ok(ok === 0 || ok === 1, `${j.k}: a clause answers ${ok}`);
    }
  }
});

test('a higher level pays more than the one below it', () => {
  const media = (nv) => { const js = TRABAJOS.filter((j) => j.nv === nv);
    return js.reduce((a, j) => a + pagoDe(puntos(j.cl), nv), 0) / js.length; };
  const pagos = BANDAS.map((b) => media(b.nv));
  for (let i = 1; i < pagos.length; i++)
    assert.ok(pagos[i] > pagos[i - 1] * 1.3,
      `level ${i} pays ${pagos[i].toFixed(0)} against ${pagos[i - 1].toFixed(0)}`);
});

test('reputation opens the bank gradually and closes what is beneath it', () => {
  assert.deepEqual(bandaOfrecida(0), [0, 1], 'a new lab has to be offered the errands');
  assert.equal(nivelPorPrestigio(100), 5, 'the best lab has to see the worst jobs');
  for (let p = 0; p <= 100; p += 4) {
    const banda = bandaOfrecida(p);
    assert.ok(TRABAJOS.some((j) => banda.includes(j.nv)),
      `nothing to offer at prestige ${p}`);
  }
  // and what is on offer rises with standing, never falls
  let antes = -1;
  for (let p = 0; p <= 100; p += 4) {
    const alto = Math.max(...bandaOfrecida(p));
    assert.ok(alto >= antes, `offers went backwards at prestige ${p}`);
    antes = alto;
  }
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
