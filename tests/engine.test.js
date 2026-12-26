/**
 * Engine tests. These pin down the behaviours the design depends on, so a
 * tuning change that quietly breaks one of them fails loudly instead.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { componer } from '../src/engine/compound.js';
import { reparto } from '../src/engine/distribution.js';
import { nuevoSujeto } from '../src/engine/subject.js';
import { tratar } from '../src/engine/simulate.js';
import { RASGOS } from '../src/data/traits.js';
import { CAT } from '../src/data/reagents.js';

const FINGERS = 'Falanges alargadas';
const DISTAL = 'cartilago/distal';
const bone = (extra = {}) => ({ retinoico: 1, hidroxiapatita: 1.4, ...extra });

/** Runs a protocol on the deterministic reference subject. */
function run(mix, { ph = 7.2, route = 'local', days = [0, 2, 4], dose = 2,
                    guide = DISTAL, selectivity = 0, span = 30 } = {}) {
  const subject = nuevoSujeto('TEST', 30, true);
  const log = tratar(subject, mix, ph, route, days, dose, guide, selectivity, span);
  return { subject, log };
}
const peakLoad = (s) => Math.max(...Object.values(s.cargaPico));

test('a reagent inside its pH window keeps full potency', () => {
  const { ef, notas } = componer({ retinoico: 1 }, 7.2);
  assert.equal(ef.retinoico.f, 1);
  assert.equal(notas.length, 0);
});

test('mixing outside the pH window degrades and spawns an inverted by-product', () => {
  const { ef } = componer({ colchicina: 1 }, 9.2);
  assert.ok(ef.colchicina.f < 1, 'should lose potency');
  const byproduct = Object.keys(ef).find((k) => k.startsWith('sub_'));
  assert.ok(byproduct, 'a degraded inhibitor should produce a by-product');
  assert.equal(ef[byproduct].r.mec, 'regulador', 'mechanism inverts');
});

test('base volume lowers the peak without changing total exposure', () => {
  const plain = run(bone());
  const diluted = run(bone({ salina: 3 }));
  const exposure = (s) => s.auc[`${DISTAL}|regulador`];
  // Not exactly equal: a longer release pushes a sliver of the curve past the
  // 30-day observation window. Everything inside the window is preserved.
  const lost = 1 - exposure(diluted.subject) / exposure(plain.subject);
  assert.ok(lost >= 0 && lost < 0.02, `exposure preserved within 2% (lost ${lost})`);
  assert.ok(peakLoad(diluted.subject) < peakLoad(plain.subject) * 0.8,
    'peak damage drops materially');
});

test('splitting a dose keeps the effect and cuts the damage', () => {
  const whole = run(bone(), { days: [0], dose: 6 });
  const split = run(bone(), { days: [0, 1, 2, 3, 4, 5], dose: 1 });
  const exposure = (s) => s.auc[`${DISTAL}|regulador`];
  assert.ok(exposure(split.subject) > exposure(whole.subject) * 0.9,
    'exposure is broadly preserved');
  assert.ok(peakLoad(split.subject) < peakLoad(whole.subject) * 0.75,
    'damage falls because it tracks the daily peak, not the total');
});

test('growth is capped by available scaffold material', () => {
  const starved = run({ retinoico: 1, hidroxiapatita: 0.3 });
  const fed = run({ retinoico: 1, hidroxiapatita: 4.2 });
  assert.ok(starved.subject.etapas[FINGERS] < fed.subject.etapas[FINGERS],
    'more material reaches a higher stage with the same regulator');
  const d = starved.subject.detalle[FINGERS];
  assert.equal(d.efectiva, Math.min(d.senal, d.sostiene),
    'achieved growth is the lesser of order and material');
});

test('a protector scales with its dose instead of switching on', () => {
  const loads = [0.1, 0.5, 1, 2].map((d) => peakLoad(run(bone({ deferoxamina: d })).subject));
  for (let i = 1; i < loads.length; i += 1) {
    assert.ok(loads[i] < loads[i - 1], `dose ${i} should protect more than ${i - 1}`);
  }
});

test('targeting a region keeps the dose off every other tissue', () => {
  const { ef } = componer(bone(), 7.2);
  const blind = reparto(ef, 'iv', null, 0);
  const aimed = reparto(ef, 'iv', DISTAL, 0.9);
  assert.ok(aimed.retinoico[DISTAL] > blind.retinoico[DISTAL] * 2);
  assert.ok(aimed.retinoico['cartilago/craneal'] < blind.retinoico['cartilago/craneal'] * 0.3,
    'the jaw stops receiving the compound');
});

test('every day of the treatment is recorded for later inspection', () => {
  const { subject } = run(bone(), { span: 30 });
  assert.equal(subject.historia.length, 30);
  const day = subject.historia[10];
  for (const field of ['carga', 'auc', 'etapas', 'detalle', 'sumado', 'recuperado']) {
    assert.ok(field in day, `snapshot should carry ${field}`);
  }
});

test('the reference subject is deterministic and a real one is not', () => {
  const a = nuevoSujeto('A', 30, true);
  const b = nuevoSujeto('B', 30, true);
  assert.equal(a.sens, b.sens);
  const population = Array.from({ length: 30 }, () => nuevoSujeto('X', 30).sens);
  assert.ok(new Set(population).size > 20, 'real subjects vary');
});

test('traits declare the fields the engine needs and nothing else', () => {
  for (const trait of RASGOS) {
    assert.equal(trait.u.length, 4, `${trait.n} needs four stage thresholds`);
    assert.ok(['regulador', 'inhibidor'].includes(trait.m));
    // 1-4 is the stage it becomes visible; 9 means it never shows to the eye
    assert.ok((trait.vis >= 1 && trait.vis <= 4) || trait.vis === 9);
    assert.ok(trait.d && trait.d.length > 10, `${trait.n} needs a description`);
  }
});

test('no two traits share a compartment and a mechanism', () => {
  // that pair is the address the engine reads, so a duplicate would make
  // the two traits indistinguishable
  const seen = new Map();
  for (const trait of RASGOS) {
    const address = `${trait.c}|${trait.m}`;
    assert.ok(!seen.has(address), `${trait.n} collides with ${seen.get(address)}`);
    seen.set(address, trait.n);
  }
});

test('every trait is reachable by some reagent', () => {
  for (const trait of RASGOS) {
    const reach = Object.values(CAT).filter((r) => r.mec === trait.m && (r.af[trait.c] || 0) > 0);
    assert.ok(reach.length, `nothing with mechanism ${trait.m} reaches ${trait.c}`);
    if (trait.and) {
      const material = Object.values(CAT).filter((r) => r.mec === 'andamio' && (r.af[trait.c] || 0) > 0);
      assert.ok(material.length, `${trait.n} needs scaffold and no scaffold reaches ${trait.c}`);
    }
  }
});

test('a run split day by day matches a run done in one go', () => {
  const mix = { retinoico: 1, hidroxiapatita: 1.4, salina: 2 };
  const days = [0, 1, 2, 3];
  const whole = nuevoSujeto('A', 30, true);
  tratar(whole, mix, 7.2, 'local', days, 1.6, 'cartilago/distal', 0.9, 30);

  const stepped = nuevoSujeto('B', 30, true);
  const opc = { estado: { conc: {}, prot: {}, picoDia: {}, hora: 0 } };
  for (let day = 1; day <= 30; day++) {
    opc.hasta = day;
    tratar(stepped, mix, 7.2, 'local', days, 1.6, 'cartilago/distal', 0.9, 30, opc);
  }
  assert.deepEqual(stepped.etapas, whole.etapas);
  assert.equal(stepped.historia.length, whole.historia.length);
  for (const organ of Object.keys(whole.carga))
    assert.ok(Math.abs(stepped.carga[organ] - whole.carga[organ]) < 1e-9, organ);
});

test('a bought purity reaches the mixer', () => {
  const plain = componer({ colageno: 1 }, 6.2);
  const pure = componer({ colageno: 1 }, 6.2, { colageno: 0.995 });
  assert.equal(plain.ef.colageno.r.pur, 0.94);
  assert.equal(pure.ef.colageno.r.pur, 0.995);
});
