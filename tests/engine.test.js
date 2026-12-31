/**
 * Engine invariants. These exist to catch the mistakes that are easy to make
 * in a model like this: a property no reagent can reach, a direction that
 * only works one way, a stepped run drifting from a whole one.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { PIEZAS, PROPIEDADES, SLOTS, PROP, tieneProp, etapaDe, COSTO_BAJA,
         UMBRAL, umbral, MEDIBLE, acople, fraccion, PIEZA, SLOT, enReal } from '../src/data/body.js';
import { CAT } from '../src/data/reagents.js';
import { componer } from '../src/engine/compound.js';
import { nuevoSujeto, desvios } from '../src/engine/subject.js';
import { tratar, visibleDesde } from '../src/engine/simulate.js';
import { cualidades } from '../src/game/qualities.js';
import { ANTEC, nuevoFisico, respuesta } from '../src/data/physique.js';

test('every part is made of something and has at least one property', () => {
  for (const part of PIEZAS) {
    const total = Object.values(part.tej).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(total - 1) < 0.001, `${part.n} tissues sum to ${total}`);
    assert.ok(part.esc > 0 && part.vis >= 0 && part.vis <= 1);
  }
  for (const slot of SLOTS)
    assert.ok(PROPIEDADES.some((p) => tieneProp(slot.id, p.k)),
      `${slot.id} has no property at all`);
});

test('every property of every part can be moved in both directions', () => {
  for (const slot of SLOTS) {
    for (const prop of PROPIEDADES) {
      if (!tieneProp(slot.id, prop.k)) continue;
      for (const dir of [1, -1]) {
        const reach = Object.values(CAT).filter((r) => r.mec === 'activo' &&
          fraccion(r.af, slot.id, prop.k) > 0 &&
          r.ejes.some(([p, d]) => p === prop.k && d === dir));
        assert.ok(reach.length,
          `nothing moves ${prop.k} of ${slot.id} in direction ${dir}`);
      }
    }
  }
});

test('growth needs material somewhere in the catalogue', () => {
  for (const slot of SLOTS) {
    if (!tieneProp(slot.id, 'tamano')) continue;
    const scaffold = Object.values(CAT).filter((r) => r.mec === 'andamio' &&
      acople(r.af, slot.id, 'tamano') > 0);
    assert.ok(scaffold.length, `no scaffold reaches ${slot.id}`);
  }
});

test('stages are signed and symmetric about zero', () => {
  for (const slot of SLOTS.slice(0, 6)) {
    for (const prop of PROPIEDADES) {
      if (!tieneProp(slot.id, prop.k)) continue;
      assert.equal(etapaDe(0, slot.id, prop.k), 0);
      const up = UMBRAL[1] * PIEZAS.find((p) => p.k === slot.k).esc;
      assert.ok(etapaDe(up, slot.id, prop.k) >= 2);
      assert.ok(etapaDe(-up, slot.id, prop.k) <= -2);
    }
  }
});

test('taking a property down costs less signal than putting it up', () => {
  const slot = 'nariz';
  for (const prop of PROPIEDADES) {
    if (!tieneProp(slot, prop.k)) continue;
    // find the exposure that just reaches +1, and check -1 arrives sooner
    let up = 0; while (etapaDe(up, slot, prop.k) < 1 && up < 1e5) up += 1;
    let down = 0; while (etapaDe(-down, slot, prop.k) > -1 && down < 1e5) down += 1;
    assert.ok(down < up, `${prop.k}: down ${down} is not cheaper than up ${up}`);
    assert.ok(Math.abs(down / up - COSTO_BAJA[prop.k]) < 0.1);
  }
});

test('a reagent moves its axis the way it declares, and nothing else does', () => {
  // botulinum takes strength away; testosterone adds it
  const weak = nuevoSujeto('A', 30, true);
  tratar(weak, { botulinica: 1, salina: 2 }, 7.1, 'local', [0], 1.0, 'mano:d', 0.9, 30);
  assert.ok(weak.etapa['mano:d|fuerza'] < 0, 'botulinum should weaken');

  const strong = nuevoSujeto('B', 30, true);
  tratar(strong, { testosterona: 1, leucina: 1.5, salina: 2 }, 7.2, 'im',
    [0, 2, 4, 6, 8, 10], 1.8, 'brazo:d', 0.6, 30);
  assert.ok(strong.etapa['brazo:d|fuerza'] > 0, 'testosterone should strengthen');
});

test('a part shrinks as readily as it grows', () => {
  const smaller = nuevoSujeto('C', 30, true);
  tratar(smaller, { colchicina: 1, salina: 2 }, 7.2, 'local', [0, 2, 4, 6, 8], 1.3, 'nariz', 0.9, 30);
  assert.ok(smaller.etapa['nariz|tamano'] <= -2, 'colchicine should shrink a nose');
});

test('aiming at one part still reaches the others made of the same tissue', () => {
  const s = nuevoSujeto('D', 30, true);
  tratar(s, { retinoico: 1, hidroxiapatita: 1.5, salina: 2 }, 7.2, 'iv',
    [0, 2, 4, 6], 1.6, null, 0, 30);
  // systemic cartilage dosing has to land somewhere it was not aimed
  assert.ok(desvios(s).length > 0, 'a systemic dose changed nothing at all');
});

test('a run split day by day matches a run done in one go', () => {
  const mix = { retinoico: 1, hidroxiapatita: 1.4, salina: 2 };
  const days = [0, 1, 2, 3];
  const whole = nuevoSujeto('E', 30, true);
  tratar(whole, mix, 7.2, 'local', days, 1.6, 'indice:i', 0.9, 30);

  const stepped = nuevoSujeto('F', 30, true);
  const opc = { estado: { conc: {}, prot: {}, picoDia: {}, hora: 0 } };
  for (let day = 1; day <= 30; day++) {
    opc.hasta = day;
    tratar(stepped, mix, 7.2, 'local', days, 1.6, 'indice:i', 0.9, 30, opc);
  }
  assert.deepEqual(stepped.etapa, whole.etapa);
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

test('mixing outside a pH window degrades the reagent', () => {
  const inside = componer({ retinoico: 1 }, 7.5);
  const outside = componer({ retinoico: 1 }, 5.0);
  assert.equal(inside.ef.retinoico.f, 1);
  assert.ok(outside.ef.retinoico.f < 1);
});

test('base volume lowers the peak without throwing exposure away', () => {
  const bare = nuevoSujeto('G', 30, true);
  tratar(bare, { retinoico: 1 }, 7.2, 'local', [0], 2, 'indice:i', 0.9, 30);
  const diluted = nuevoSujeto('H', 30, true);
  tratar(diluted, { retinoico: 1, salina: 3 }, 7.2, 'local', [0], 2, 'indice:i', 0.9, 30);
  const key = 'indice:i|tamano';
  assert.ok(Math.abs(diluted.auc[key] / bare.auc[key] - 1) < 0.02, 'exposure should survive dilution');
  assert.ok(diluted.cargaPico.higado < bare.cargaPico.higado, 'the peak should drop');
});

test('whole-body readings move with the parts and sit at zero untouched', () => {
  const fresh = nuevoSujeto('I', 30, true);
  const q0 = cualidades(fresh);
  for (const v of Object.values(q0)) assert.equal(v, 0);

  const weakened = nuevoSujeto('J', 30, true);
  tratar(weakened, { botulinica: 1, salina: 2 }, 7.1, 'local', [0], 1.0, 'mano:d', 0.9, 30);
  const q1 = cualidades(weakened);
  assert.ok(q1.fuerza < 0 && q1.destreza < 0, 'paralysing a hand must read as a loss');
  assert.ok(q1.notoriedad > 0, 'it should be noticeable');
});

test('what shows to the eye depends on the part, not only the stage', () => {
  // the same stage on a nose and on a spine are not equally obvious
  assert.ok(visibleDesde('nariz', 'tamano') < visibleDesde('columna', 'tamano'));
  assert.equal(visibleDesde('cerebro', 'movilidad'), 9);
});

test('what the catalogue quotes is what the engine delivers', () => {
  // the vademecum used to print the axis direction times a normalised share,
  // which came out as a flat +-1.00 for almost everything and quietly threw
  // the per-axis weight away. The figure has to be a real quantity in UR.
  const rinde = (clave, id, prop) => {
    const r = CAT[clave];
    const s = nuevoSujeto('CALCULO', 30, true);
    tratar(s, { [clave]: 1 }, (r.ph[0] + r.ph[1]) / 2, 'local', [0], 1, id, 0.9, 30, {});
    return s.auc[`${id}|${prop}`] || 0;
  };

  const activos = Object.entries(CAT)
    .filter(([, r]) => r.mec === 'activo' && r.ejes.some(([p]) => p === 'tamano'))
    .map(([k]) => [k, rinde(k, 'indice:i', 'tamano')])
    .filter(([, v]) => Math.abs(v) > 0.05);

  assert.ok(activos.length >= 5, 'too few reagents reach a finger to compare');
  const magnitudes = new Set(activos.map(([, v]) => Math.abs(v).toFixed(2)));
  assert.ok(magnitudes.size > 2,
    `every reagent yields the same figure (${[...magnitudes]}) — that is a readout bug, not a model`);
  assert.ok(activos.some(([, v]) => v > 0) && activos.some(([, v]) => v < 0),
    'both directions have to be represented');

  // the figure has to track the declared axis weight, which the old one ignored
  const dos = CAT.clenbuterol.ejes.find(([p]) => p === 'tamano');
  assert.equal(dos[1], -1);
  assert.ok(dos[2] < 1, 'clenbuterol moves size as a secondary axis');
  assert.ok(rinde('clenbuterol', 'muslo:i', 'tamano') < 0);
});

test('a longer half-life delivers more exposure from the same dose', () => {
  // same tissue, same axis, same direction: only vm and potency differ
  const uno = (clave) => {
    const r = CAT[clave];
    const s = nuevoSujeto('X', 30, true);
    tratar(s, { [clave]: 1 }, (r.ph[0] + r.ph[1]) / 2, 'local', [0], 1, 'oseo' in CAT[clave].af ? 'craneo' : 'craneo', 0.9, 30, {});
    return Math.abs(s.auc['craneo|dureza'] || 0);
  };
  // alendronate (vm 96) against calcitriol (vm 30), both hardening bone
  assert.ok(uno('alendronato') > uno('calcitriol'),
    'the long-acting one should accumulate more from a single dose');
});

test('a pH error weakens a reagent and never invents a new one', () => {
  for (const ph of [4, 5.5, 9])
    assert.deepEqual(Object.keys(componer({ retinoico: 1, botulinica: 1 }, ph).ef), ['retinoico', 'botulinica']);
});

test('longer fingers are more dexterous, shorter ones less, and an oversized hand gets in the way', () => {
  const con = (etapa) => cualidades({ etapa });
  assert.ok(con({ 'indice:i|tamano': 1 }).destreza > 0.3, 'one stage has to be readable');
  assert.ok(con({ 'indice:i|tamano': 3 }).destreza > con({ 'indice:i|tamano': 1 }).destreza);
  assert.ok(con({ 'indice:i|tamano': -1 }).destreza < -0.3);
  assert.ok(con({ 'mano:i|tamano': 3 }).destreza < 0);
  assert.ok(con({ 'muslo:i|tamano': 3 }).fuerza > 0 && con({ 'muslo:i|tamano': -3 }).fuerza < 0);
  assert.ok(con({ 'muslo:i|tamano': -3 }).movilidad < 0, 'a shortened leg walks worse');
});

test('every UR on the chart has a reagent behind it', () => {
  const s = nuevoSujeto('K', 30, false);
  tratar(s, { retinoico: 1, oxandrolona: 1.5, hidroxiapatita: 1.4, colageno: 1 }, 7.2, 'local', [0, 2, 4], 1.5, 'indice:i', 0, 30);
  for (const [key, total] of Object.entries(s.auc)) {
    if (key.endsWith('|pot') || !total) continue;
    const sum = Object.values(s.fuente[key] || {}).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - total) < 1e-6, `${key}: ${sum} of ${total} accounted for`);
  }
  assert.deepEqual(Object.keys(s.fuente['lengua|fuerza']), ['oxandrolona']);
});

test('a part feeds on its own irrigation as well as on the capillary bed', () => {
  // the owner's formula: aimed at the tongue it raised the tongue's own blood to
  // +4 and still stopped growing at +2 for lack of it
  const s = nuevoSujeto('L', 30, true);
  for (const o of Object.keys(s.reserva)) s.reserva[o] = 1e9;
  tratar(s, { mecasermina: 0.8, testosterona: 0.4, minoxidil: 1.5, colageno: 2.4, salina: 1.8 },
    6.9, 'local', Array.from({ length: 11 }, (_, i) => i * 2), 2, 'lengua', 0.9, 30);
  // nothing caps it any more: it grows as far as its own blood and material allow
  assert.ok(s.etapa['lengua|irrigacion'] > 4);
  assert.ok(s.etapa['lengua|tamano'] > 4);
  assert.equal(s.detalle['lengua|tamano'].tope, null);

  // cartilage has no vessels of its own: only the capillary bed frees it
  const dedos = (extra) => {
    const x = nuevoSujeto('D', 30, true);
    for (const o of Object.keys(x.reserva)) x.reserva[o] = 1e9;
    tratar(x, { retinoico: 2, hidroxiapatita: 6, calcitriol: 2, ...extra }, 7.2, 'local', [0, 2, 4, 6, 8], 3, 'indice:i', 0.9, 30);
    return x;
  };
  assert.equal(dedos({}).detalle['indice:i|tamano'].tope, 'riego');
  assert.ok(dedos({ vegf: 12 }).etapa['indice:i|tamano'] > dedos({}).etapa['indice:i|tamano']);
});

test('a ceiling stops growth and never shrinks a part', () => {
  const s = nuevoSujeto('N', 30, true);
  for (const o of Object.keys(s.reserva)) s.reserva[o] = 1e9;
  tratar(s, { mecasermina: 2, colageno: 4, nicotina: 12 }, 7, 'iv', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 3, null, 0, 30);
  assert.ok(s.etapa['vasos|irrigacion'] < -2, 'the setup has to starve the body');
  for (const [k, v] of Object.entries(s.etapa))
    if (k.endsWith('|tamano') && s.detalle[k]?.pide > 0) assert.ok(v >= 0, `${k} went to ${v}`);
});

test('every part that can change size has a real measurement, and it agrees with the stage', () => {
  for (const { id } of SLOTS) for (const p of PROPIEDADES) {
    if (!tieneProp(id, p.k)) continue;
    if (p.k === 'tamano') assert.ok(PIEZA[SLOT[id].k].med, `${id} can grow and nobody knows what it measures`);
    for (let e = -4; e <= 4; e++) {
      const r = enReal(id, p.k, e), n = (t) => parseFloat(t);
      assert.ok(Math.abs(n(r.antes) + n(r.cambio) - n(r.ahora)) < 1e-6, `${id} ${p.k} ${e}: ${r.antes} ${r.cambio} ${r.ahora}`);
      assert.equal(Math.sign(n(r.cambio)), Math.sign(e), `${id} ${p.k} ${e} rounds to nothing`);
      assert.equal(n(enReal(id, p.k, -e).cambio), -n(r.cambio) || 0, 'growing and shrinking are the same step');
    }
  }
  for (const p of PIEZAS) assert.ok(!p.med || ['cm', 'mm'].includes(p.med[2]), `${p.k}: nobody can weigh that without opening the subject`);
  assert.equal(enReal('indice:i', 'tamano', 2).cambio, '+0.9\u00a0cm');   // 12% de 7,5 cm
});

test('the magnitude curve reproduces the thresholds it replaces, and does not stop', () => {
  // the old hand-written list was [55, 135, 250, 410] and that array was the
  // only reason a part could not go past 4
  assert.equal(Math.round(umbral(1)), 55);
  assert.ok(Math.abs(umbral(4) - 410) < 1);
  assert.ok(umbral(2) > 130 && umbral(2) < 160);
  assert.ok(umbral(3) > 240 && umbral(3) < 290);
  for (const e of [5, 9, 20, 100]) assert.ok(umbral(e) > umbral(e - 1), `${e} has no threshold`);
  // and it gets dearer per step as it goes, which is what replaces a ceiling
  assert.ok(umbral(9) - umbral(8) > umbral(2) - umbral(1));
  // the magnitude is continuous and signed: a reading, not a step
  assert.ok(Math.abs(etapaDe(umbral(2.5) * PIEZA.nariz.esc, 'nariz', 'tamano') - 2.5) < 0.02);
  assert.equal(etapaDe(0, 'nariz', 'tamano'), 0);
});

test('a part grows past the old ceiling when the body can feed and carry it', () => {
  const s = nuevoSujeto('CEILING', 30, true);
  for (const o of Object.keys(s.reserva)) s.reserva[o] = 1e9;   // organs are the brake, not this test
  tratar(s, { mecasermina: 0.8, testosterona: 0.4, minoxidil: 1.5, colageno: 2.4, salina: 1.8 },
    6.9, 'local', Array.from({ length: 11 }, (_, i) => i), 2, 'lengua', 0.9, 30);
  const et = s.etapa['lengua|tamano'];
  assert.ok(et > 4, `nothing should cap growth, and it stopped at ${et}`);
  assert.ok(!Number.isInteger(et), 'a magnitude is a reading, not a step');
  // and the measurement follows it, in centimetres a clinic would write down
  assert.ok(parseFloat(enReal('lengua', 'tamano', et).ahora) > 4.5);
});

test('holding a part away from normal costs the organs every day', () => {
  // the same formula, aimed where it can go far: the further it goes, the more
  // the body pays to keep it there, which is what replaces the ceiling
  const correr = (dosis, tomas) => {
    const s = nuevoSujeto('HOLD', 30, true);
    tratar(s, { mecasermina: 0.8, testosterona: 0.4, minoxidil: 1.5, colageno: 2.4, salina: 1.8 },
      6.9, 'local', Array.from({ length: tomas }, (_, i) => i), dosis, 'lengua', 0.9, 30);
    return s;
  };
  const suave = correr(0.4, 5), bestial = correr(2.5, 14);
  assert.ok(Math.abs(suave.etapa['lengua|tamano']) < Math.abs(bestial.etapa['lengua|tamano'] || 99)
    || !bestial.vivo, 'the heavy protocol has to push further or kill');
  assert.ok(suave.vivo, 'a moderate protocol is survivable');
  assert.ok(!bestial.vivo || bestial.crisis.length,
    'pushing far past the old ceiling has to cost the subject');
  // the cost is for holding it, so it lands even on a day with no dose
  const s = nuevoSujeto('HOLD2', 30, true);
  for (const o of Object.keys(s.reserva)) s.reserva[o] = 1e9;
  tratar(s, { mecasermina: 1, colageno: 2, salina: 2 }, 7, 'local', [0], 2, 'lengua', 0.9, 30);
  const tarde = s.historia[s.historia.length - 1];
  assert.ok(s.mantener > 0, 'a changed body costs something to maintain');
  assert.ok(Object.values(tarde.sumado).some((v) => v > 0),
    'the last day has no dose and still has to charge for what is held');
});

test('a fractional magnitude mirrors exactly between growing and shrinking', () => {
  for (const e of [0.3, 1.4, 2.7, 6.2]) {
    const a = enReal('indice:i', 'tamano', e), b = enReal('indice:i', 'tamano', -e);
    assert.equal(parseFloat(a.cambio), -parseFloat(b.cambio), `${e} is not symmetric`);
  }
});

/* ---------- the body a subject arrives with ---------- */

test('the reference body is exactly the reference, so every quoted figure holds', () => {
  const s = nuevoSujeto('PATRON', 30, true);
  for (const part of PIEZAS) if (part.med)
    assert.equal(s.fisico.med[part.k], part.med[1], `${part.k} is not the reference measurement`);
  assert.equal(s.sens, 1); assert.equal(s.nutricion, 1); assert.equal(s.fragil, 1);
  assert.deepEqual(s.fisico.antecedentes, []);
  // and the catalogue, which quotes against it, reads the same with or without one
  assert.equal(enReal('lengua', 'tamano', 2).ahora, enReal('lengua', 'tamano', 2, s).ahora);
});

test('no two subjects have the same body, and every body is a possible one', () => {
  const muchos = Array.from({ length: 200 }, (_, i) => nuevoSujeto('S' + i, 19 + (i % 34)));
  const lenguas = new Set(muchos.map((s) => s.fisico.med.lengua));
  assert.ok(lenguas.size > 120, `only ${lenguas.size} different tongues in 200 people`);
  for (const s of muchos) {
    const f = s.fisico;
    assert.ok(f.altura > 140 && f.altura < 205, `height ${f.altura}`);
    assert.ok(f.peso > 38 && f.peso < 165, `weight ${f.peso}`);
    assert.ok(f.med.lengua > 2.5 && f.med.lengua < 7.5, `tongue ${f.med.lengua}`);
    assert.ok(f.med.higado > 9 && f.med.higado < 22, `liver ${f.med.higado}`);
    assert.ok(f.med.indice > 5 && f.med.indice < 11.5, `finger ${f.med.indice}`);
    for (const v of [s.sens, s.nutricion, s.fragil]) assert.ok(v > 0.6 && v < 1.4, `multiplier ${v}`);
    for (const o of Object.keys(s.reserva)) assert.ok(s.reserva[o] >= 18, `${o} reserve ${s.reserva[o]}`);
  }
});

test('a bigger body has bigger bones and bigger organs, and an eye is an eye', () => {
  const muchos = Array.from({ length: 900 }, (_, i) => nuevoSujeto('S' + i, 30).fisico);
  const corr = (a, b) => {
    const xs = muchos.map(a), ys = muchos.map(b);
    const mx = xs.reduce((p, c) => p + c, 0) / xs.length, my = ys.reduce((p, c) => p + c, 0) / ys.length;
    let n = 0, dx = 0, dy = 0;
    for (let i = 0; i < xs.length; i++) { n += (xs[i] - mx) * (ys[i] - my); dx += (xs[i] - mx) ** 2; dy += (ys[i] - my) ** 2; }
    return n / Math.sqrt(dx * dy);
  };
  // the things that go together have to go together, or the body is a bag of dice
  assert.ok(corr((f) => f.altura, (f) => f.med.columna) > 0.75, 'a spine has to follow height');
  assert.ok(corr((f) => f.altura, (f) => f.med.higado) > 0.25, 'a taller person has a bigger liver');
  assert.ok(corr((f) => f.peso, (f) => f.med.corazon) > 0.3, 'a heavier person has a bigger heart');
  assert.ok(corr((f) => f.adiposo, (f) => f.med.grasa) > 0.7, 'a skinfold is mostly fat');
  assert.ok(Math.abs(corr((f) => f.altura, (f) => f.med.ojo)) < 0.45, 'an eye barely varies at all');
});

test('what a subject already carries costs them where it should', () => {
  let visto = 0;
  for (let i = 0; i < 400; i++) {
    const s = nuevoSujeto('A' + i, 45);
    for (const k of s.fisico.antecedentes) {
      const a = ANTEC[k];
      for (const [org, f] of Object.entries(a.org || {})) {
        // the penalty is on the organ it names, and it is not cosmetic
        if (f < 0.8) { assert.ok(s.reserva[org] < 100, `${a.n} left ${org} at ${s.reserva[org]}`); visto++; }
      }
    }
  }
  assert.ok(visto > 20, `only ${visto} histories seen in 400 subjects`);
  // and the reference subject carries nothing, so a test protocol is reproducible
  assert.deepEqual(nuevoSujeto('P', 45, true).fisico.antecedentes, []);
});

test('the same magnitude reads as different centimetres on different people', () => {
  const corto = nuevoSujeto('C', 30); corto.fisico.med.lengua = 3.8;
  const largo = nuevoSujeto('L', 30); largo.fisico.med.lengua = 5.6;
  const a = enReal('lengua', 'tamano', 2, corto), b = enReal('lengua', 'tamano', 2, largo);
  assert.ok(parseFloat(b.cambio) > parseFloat(a.cambio), 'two stages is 12% of their own tongue');
  assert.equal(a.antes, '3.8'); assert.equal(b.antes, '5.6');
});

/* ---------- one slot per digit ---------- */

test('each finger and each toe is its own part, with its own length and scale', () => {
  const mano = ['pulgar', 'indice', 'mayor', 'anular', 'menique'];
  const pie = ['gordo', 'dedo2', 'dedo3', 'dedo4', 'dedo5'];
  for (const k of [...mano, ...pie]) {
    const p = PIEZA[k];
    assert.ok(p, `${k} is not a part`);
    assert.ok(p.par, `${k} has to exist on both sides`);
    assert.ok(p.med && p.med[2] === 'cm', `${k} has no length in centimetres`);
    assert.ok(SLOT[k + ':i'] && SLOT[k + ':d'], `${k} is missing a side`);
  }
  // they are not five copies of one finger: a little finger is shorter and cheaper to move
  assert.ok(PIEZA.menique.med[1] < PIEZA.mayor.med[1]);
  assert.ok(PIEZA.menique.esc < PIEZA.mayor.esc);
  assert.ok(PIEZA.gordo.med[1] > PIEZA.dedo5.med[1]);
  // and one digit takes far less signal than the five of them used to
  assert.ok(PIEZA.indice.esc < 0.12, 'one finger should move with a fraction of the old signal');
  const suma = mano.reduce((a, k) => a + PIEZA[k].esc, 0);
  assert.ok(suma > 0.3 && suma < 0.45, `the five together should still cost about what they did (${suma})`);
});

test('a dose aimed at one finger does not treat the hand', () => {
  const s = nuevoSujeto('DEDO', 30, true);
  tratar(s, { retinoico: 1, hidroxiapatita: 1.5, salina: 2 }, 7.2, 'local', [0, 2, 4], 0.4, 'indice:d', 0.9, 30);
  const indice = s.etapa['indice:d|tamano'] || 0;
  assert.ok(indice >= 1, `the finger it was aimed at barely moved (${indice})`);
  for (const otro of ['pulgar:d', 'mayor:d', 'anular:d', 'menique:d', 'indice:i'])
    assert.ok(Math.abs(s.etapa[otro + '|tamano'] || 0) < indice,
      `${otro} moved as much as the finger that was targeted`);
});

test('teeth are a part like any other, and they go both ways', () => {
  assert.ok(PIEZA.dientes.med[2] === 'mm', 'teeth are measured in millimetres');
  assert.ok(tieneProp('dientes', 'tamano') && tieneProp('dientes', 'dureza'));
  const a = enReal('dientes', 'tamano', 2), b = enReal('dientes', 'tamano', -2);
  assert.equal(parseFloat(a.cambio), -parseFloat(b.cambio));
});

test('every reagent says what it is, in a sentence or two', async () => {
  const { CAT } = await import('../src/data/reagents.js');
  const { QUE_ES } = await import('../src/data/enciclopedia.js');
  assert.deepEqual(Object.keys(QUE_ES).sort(), Object.keys(CAT).sort());
  for (const [k, t] of Object.entries(QUE_ES)) assert.ok(t.length > 30 && t.length < 260, `${k}: ${t.length}`);
});

test('a reagent stands in every shelf section it moves', async () => {
  const { CAT, FAMILIAS, enSeccion } = await import('../src/data/reagents.js');
  const donde = (k) => FAMILIAS.map(([s]) => s).filter((s) => enSeccion(k, s));
  assert.deepEqual(donde('testosterona'), ['tamano', 'fuerza']);
  assert.deepEqual(donde('adrenalina'), ['fuerza', 'nervio']);
  assert.deepEqual(donde('salina'), ['vehiculo']);
  for (const k of Object.keys(CAT)) assert.ok(donde(k).length, `${k} is nowhere on the shelf`);
});
