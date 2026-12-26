/**
 * Runs in flight. The calendar now advances one day at a time with several
 * protocols going at once, so two things have to hold: a run that is stepped
 * must land exactly where a run that was executed whole would, and stepping
 * two of them alternately must not let one leak into the other.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { nuevoSujeto } from '../src/engine/subject.js';
import { tratar } from '../src/engine/simulate.js';
import { relato } from '../src/game/report.js';
import { nombreSlot } from '../src/data/body.js';
import { CICLOS_DIA, DIAS_SECO } from '../src/game/calendar.js';

const TOTAL = 30;
const PLAN_A = { mix: { retinoico: 1, hidroxiapatita: 1.5, salina: 2 },
  ph: 7.2, via: 'local', guia: 'dedosmano:i', sel: 0.9, dias: [0, 2, 4, 6], dosis: 1.6 };
const PLAN_B = { mix: { botulinica: 1, salina: 2 },
  ph: 7.1, via: 'local', guia: 'mano:d', sel: 0.9, dias: [0], dosis: 1.0 };

const entero = (plan) => {
  const s = nuevoSujeto('T', 30, true);
  tratar(s, plan.mix, plan.ph, plan.via, plan.dias, plan.dosis, plan.guia, plan.sel, TOTAL);
  return s;
};
const nuevaCorrida = (plan) => ({ plan,
  s: nuevoSujeto('T', 30, true),
  opc: { estado: { conc: {}, prot: {}, picoDia: {}, hora: 0 } } });
function paso(c) {
  const dia = Math.floor(c.opc.estado.hora / 24);
  c.opc.hasta = dia + 1;
  tratar(c.s, c.plan.mix, c.plan.ph, c.plan.via, c.plan.dias,
    c.plan.dosis, c.plan.guia, c.plan.sel, TOTAL, c.opc);
  return c.opc.estado.hora < TOTAL * 24;
}
const firma = (s) => Object.entries(s.auc).filter(([, v]) => Math.abs(v) > 1e-9)
  .map(([k, v]) => `${k}:${v.toFixed(6)}`).sort().join('|');

test('una corrida paso a paso termina donde la corrida entera', () => {
  for (const plan of [PLAN_A, PLAN_B]) {
    const c = nuevaCorrida(plan);
    let n = 0;
    while (paso(c)) assert.ok(++n < 400, 'la corrida no termina');
    assert.equal(firma(c.s), firma(entero(plan)));
  }
});

test('dos corridas alternadas no se contaminan entre sí', () => {
  const a = nuevaCorrida(PLAN_A), b = nuevaCorrida(PLAN_B);
  let va = true, vb = true, n = 0;
  while ((va || vb) && ++n < 400) { if (va) va = paso(a); if (vb) vb = paso(b); }
  assert.equal(firma(a.s), firma(entero(PLAN_A)));
  assert.equal(firma(b.s), firma(entero(PLAN_B)));
});

test('una corrida parada a mitad de camino puede retomarse días después', () => {
  const c = nuevaCorrida(PLAN_A);
  for (let i = 0; i < 9; i++) paso(c);
  const medio = JSON.parse(JSON.stringify(c.opc.estado));
  assert.equal(c.opc.estado.hora, 9 * 24, 'nueve pasos son nueve días');
  c.opc.estado = medio;                       // como lo devuelve el guardado
  while (paso(c));
  assert.equal(firma(c.s), firma(entero(PLAN_A)));
});

test('el cultivo entra entero en sus días de calendario', () => {
  assert.equal(Math.ceil(TOTAL / CICLOS_DIA), DIAS_SECO,
    'los ciclos por día y los días de ensayo tienen que cerrar');
  const c = nuevaCorrida(PLAN_A);
  let dias = 0;
  for (; dias < 10; dias++) {
    let sigue = true;
    for (let i = 0; i < CICLOS_DIA && sigue; i++) sigue = paso(c);
    if (!sigue) break;
  }
  assert.ok(dias + 1 <= DIAS_SECO, `el cultivo tardó ${dias + 1} días de calendario`);
});

test('the report tells the story in a few lines, about the part being treated', () => {
  const plans = [PLAN_A, PLAN_B,
    { ...PLAN_A, sel: 0, dias: [0, 2, 4, 6, 8, 10], dosis: 2.5 },
    { ...PLAN_A, mix: { somatotropina: 2, testosterona: 1, colageno: 1 }, via: 'iv', sel: 0, dias: [0, 1, 2, 3, 4, 5] },
    { ...PLAN_A, dosis: 0.05, dias: [0] }];
  for (const plan of plans) {
    const s = entero(plan);
    const r = relato(s, plan.guia, true);
    assert.ok(r.length <= 16, `${r.length} lines is a dump, not a story`);
    assert.equal(r[0].tipo, 'inicio');
    assert.ok(r.filter((l) => l.d === 0).length <= 4, 'day 0 is crowded');
    assert.ok(r.filter((l) => l.tipo === 'colateral').length <= 1, 'side effects are one line');
    const crisis = (s.log || []).filter((l) => l.tipo === 'crisis').length;
    assert.equal(r.filter((l) => l.tipo === 'crisis').length, crisis, 'a crisis is never left out');
    assert.equal(r.at(-1).tipo, s.vivo ? 'final' : r.at(-1).tipo);
    const names = r.filter((l) => l.tipo === 'vis').every((l) => l.t.startsWith(nombreSlot(plan.guia)));
    assert.ok(names, 'a change listed on its own has to be on the treated part');
  }
});
