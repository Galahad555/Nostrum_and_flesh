/**
 * Staff shifts: a shift takes days, tires whoever does it, pays once when it
 * ends, and cannot be farmed by hiring and firing around payday.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { TAREAS, darTarea, turnoDelDia, puedeTarea, cansancioDe, echar,
         CANSANCIO_MAX } from '../src/game/staff.js';

let libro, correo;
Object.assign(globalThis, {
  ingresar: n => { G.caja += n; libro.push(n); },
  gastar: n => { G.caja -= n; libro.push(-n); },
  subirPrestigio: n => { G.prestigio += n; },
  subirExpediente: n => { G.expediente += n; },
  reponerOfertas: () => { G.ofertas = ['nueva']; },
  avisar: asunto => correo.push(asunto),
  guardar(){}, pintarTodo(){}, renderOfi(){}, renderBanco(){}
});
const nuevo = (rol, caracter='papeles') => {
  libro = []; correo = [];
  globalThis.G = { caja: 0, prestigio: 0, expediente: 10, hechos: 0, ofertas: ['vieja'], sandbox: false,
    plantel: [{ nombre: 'Nell', rol, caracter, desde: 0 }] };
  return G.plantel[0];
};

test('a shift pays once, only when its days are over', () => {
  const e = nuevo('quimico');
  assert.equal(darTarea(0), true);
  assert.equal(darTarea(0), false, 'toma dos turnos a la vez');
  turnoDelDia();
  assert.equal(G.caja, 0, 'cobra antes de terminar');
  turnoDelDia();
  assert.equal(G.caja, 9000);
  assert.equal(e.tarea, undefined);
  turnoDelDia();
  assert.deepEqual(libro, [9000], 'cobra dos veces');
  assert.equal(correo.length, 1);
});

test('every role has a shift and every shift does something', () => {
  for (const rol of Object.keys(TAREAS)) {
    nuevo(rol);
    const antes = JSON.stringify([G.caja, G.prestigio, G.expediente, G.ofertas]);
    assert.equal(darTarea(0), true, rol);
    for (let i = 0; i < 4; i++) turnoDelDia();
    assert.notEqual(JSON.stringify([G.caja, G.prestigio, G.expediente, G.ofertas]), antes, rol);
  }
});

test('work tires, idle days rest, and an exhausted person cannot start', () => {
  const e = nuevo('gestor');               // costs 3 of 5
  darTarea(0);
  assert.equal(cansancioDe(e), 3);
  turnoDelDia(); turnoDelDia();            // working days do not rest
  assert.equal(cansancioDe(e), 3);
  assert.equal(puedeTarea(e), false, `pasaría de ${CANSANCIO_MAX}`);
  assert.equal(darTarea(0), false);
  turnoDelDia();
  assert.equal(cansancioDe(e), 2);
  assert.equal(puedeTarea(e), true);
});

test('the free lab gives no shifts', () => {
  nuevo('quimico'); G.sandbox = true;
  assert.equal(darTarea(0), false);
});

test('firing someone who worked this month pays it; someone who did not is free', () => {
  nuevo('quimico');
  echar(0);
  assert.deepEqual(libro, []);
  nuevo('quimico');
  darTarea(0);
  echar(0);
  assert.equal(G.caja, -38000);
  assert.equal(G.plantel.length, 0);
});
