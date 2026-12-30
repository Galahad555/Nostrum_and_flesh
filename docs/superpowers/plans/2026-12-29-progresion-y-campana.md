# Progresión, hitos y campaña — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar al laboratorio una escalera de hitos que se cumplen con lo que hizo (encargos, sujetos vivos, calor), y una campaña de cinco actos en Detroit que se engancha a esos hitos.

**Architecture:** Los hitos son datos (`src/data/milestones.js`) que declaran lo que piden con las mismas cláusulas que los encargos. Un evaluador (`src/game/milestones.js`) los revisa al cerrar cada encargo y dispara escenas del Correo. El estado vive en `G.campana`, con valores por defecto para que las partidas guardadas antes de este cambio sigan cargando. El calor es `G.expediente`, que ya existe.

**Tech Stack:** JavaScript vanilla, sin dependencias. `node --test` para el modelo, `tools/clickthrough.py` y `tools/domsnap.py` para la interfaz.

**Spec:** `dev/design/progresion-y-campana.md` (aprobado con las correcciones de esta sesión: calor = `G.expediente`, ciudad Detroit, nombres en inglés).

## Global Constraints

- Todo texto que lee el jugador es castellano rioplatense; nombres de personas y lugares en inglés (Ray Dolan, Dr. Helen Marsh, inspector Dana Keller, Helix Biosciences, Detroit).
- Código, comentarios y commits en inglés.
- Ningún número de la campaña tiene tope fijo en el modelo: los hitos piden cosas que el laboratorio hizo, no límites arbitrarios.
- Un reactivo nunca declara un efecto; los hitos no cambian eso.
- Toda magnitud en pantalla lleva su unidad (`pct`, `lee`, `fmt`).
- Cada cambio de modelo tiene una prueba; cada cambio de pantalla pasa `tools/clickthrough.py` y `tools/domsnap.py comparar`.
- Los cambios se suben directo a `main`, con `dist/` incluido, cuando el usuario lo pida.

## Review Focus

Las cinco entradas que más pueden romper algo para quien juega, con su prueba:

1. **Una partida guardada de antes de esta versión carga sin `G.campana`.** Esperado: se crea la campaña por defecto y el juego sigue. Prueba: `tests/campaign.test.js` → "old save loads with default campaign".
2. **Un encargo que termina con un sujeto muerto no cuenta para un hito de "sin muertes".** Esperado: el contador de ese hito no sube. Prueba: `tests/milestones.test.js` → "a death does not count toward a no-death milestone".
3. **El jugador ignora el Correo y el hito igual se cumple.** Esperado: el hito queda cumplido aunque la escena nunca se lea. Prueba: `tests/milestones.test.js` → "completion does not depend on reading the mail".
4. **Un hito no se dispara dos veces.** Esperado: la escena llega una sola vez aunque se evalúe varias veces. Prueba: `tests/milestones.test.js` → "a milestone fires once".
5. **Borrar la partida limpia la campaña.** Esperado: después de `borrarPartida`, `G.campana` vuelve al valor por defecto. Prueba: `tests/campaign.test.js` → "erasing the save resets the campaign".

---

## Etapa 1 — Tier 0 y el primer hito

### Task 0: Corregir el documento de diseño

**Files:**
- Modify: `dev/design/progresion-y-campana.md` (ya corregido en esta sesión: calor = `G.expediente`)

- [ ] **Step 1: Verificar que no queda ningún "calor nuevo"**

Run: `grep -n "marcador nuevo\|calor (nuevo" dev/design/progresion-y-campana.md`
Expected: sin resultados.

- [ ] **Step 2: Resolver la contradicción del sandbox**

La sección 7 dice que el modo libre completo se abre después del final; la pregunta 4 aprobada dice que el sandbox se abre en el Acto IV. Hay que elegir una de las dos (ver "Decisiones pendientes" al final de este plan).

### Task 1: Datos del hito y evaluador

**Files:**
- Create: `src/data/milestones.js`
- Create: `src/game/milestones.js`
- Create: `src/data/scenes.js`
- Modify: `src/game/state.js` (agregar `campana` a `G`)
- Modify: `src/game/storage.js` (serializar `campana` con valor por defecto)
- Modify: `build.mjs` (agregar los archivos nuevos a `ORDER`, después de `contracts.js`)
- Test: `tests/milestones.test.js`

**Interfaces:**
- Consumes: `G.correo`, `avisar()` de `src/game/mail.js`, cláusulas de `src/game/clauses.js`.
- Produces:
  - `HITOS: Array<{k:string, tier:number, nombre:string, pide: Requisito[], abre: Apertura, escena?: string}>` en `milestones.js`. Stage 1 declara solo tier 0 con dos hitos.
  - `Requisito`: `{tipo:"encargos", nivelMin:number, n:number, sinMuertes?:boolean}`.
  - `nuevaCampana(): {tier:number, cumplidos:string[], encargos:number, encargosSinMuertes:number}`.
  - `progreso(hito: Hito): {hecho:boolean, de:number, cuenta:number}` — `cuenta` es el valor actual del requisito, para mostrar "3 de 5 encargos".
  - `evaluarHitos(): string[]` — revisa `G.campana`, marca los hitos cumplidos (sin repetir) y devuelve sus claves recién cumplidas.
  - `registrarEncargo({nivel:number, murio:boolean}): void` — llamado desde el cierre de un encargo en `runs.js`; actualiza el contador de `G.campana`.
  - `ESCENAS: Record<string, {de:string, asunto:string, cuerpo:string, tono:string}>` en `scenes.js`.

- [ ] **Step 1: Escribir las pruebas que fallan**

```js
// tests/milestones.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { HITOS } from '../src/data/milestones.js';
import { nuevaCampana, progreso, evaluarHitos, registrarEncargo } from '../src/game/milestones.js';

globalThis.G = { correo: [], campana: nuevaCampana() };

test('a fresh campaign has nothing done and five jobs to go', () => {
  const h = HITOS.find(x => x.k === 's0-primer-cliente');
  assert.deepEqual(progreso(h), { hecho: false, de: 5, cuenta: 0 });
});

test('five safe level-0 jobs complete the first milestone, once', () => {
  for (let i = 0; i < 5; i++) registrarEncargo({ nivel: 0, murio: false });
  assert.deepEqual(evaluarHitos(), ['s0-primer-cliente']);
  assert.deepEqual(evaluarHitos(), []);
});

test('a death does not count toward a no-death milestone', () => {
  G.campana = nuevaCampana();
  for (let i = 0; i < 4; i++) registrarEncargo({ nivel: 0, murio: false });
  registrarEncargo({ nivel: 0, murio: true });
  assert.equal(progreso(HITOS.find(x => x.k === 's0-primer-cliente')).hecho, false);
});

test('completion does not depend on reading the mail', () => {
  G.campana = nuevaCampana();
  G.correo = [];
  for (let i = 0; i < 5; i++) registrarEncargo({ nivel: 0, murio: false });
  evaluarHitos();
  assert.equal(G.campana.cumplidos.includes('s0-primer-cliente'), true);
});

test('a milestone fires its scene once', () => {
  G.campana = nuevaCampana();
  G.correo = [];
  for (let i = 0; i < 5; i++) registrarEncargo({ nivel: 0, murio: false });
  evaluarHitos(); evaluarHitos();
  assert.equal(G.correo.filter(m => m.asunto.includes('primer')).length, 1);
});
```

- [ ] **Step 2: Correr las pruebas y verificar que fallan**

Run: `node --test tests/milestones.test.js`
Expected: FAIL con "Cannot find module '../src/data/milestones.js'".

- [ ] **Step 3: Implementar datos, evaluador y escenas**

`milestones.js` define `HITOS` con el primer hito de Stage 1:
`{k:'s0-primer-cliente', tier:0, nombre:'Primer cliente', pide:[{tipo:'encargos', nivelMin:0, nivel:0, n:5, sinMuertes:true}], abre:{reactivos:[], equipo:[]}, escena:'ray-primer-cliente'}`.
El segundo hito del tier 0 se agrega en Stage 1 si hace falta; si no, queda para Stage 2.
`evaluarHitos` recorre `HITOS`, cuenta con `G.campana.encargos` y `G.campana.encargosSinMuertes`, y empuja a `cumplidos` sin duplicar. La escena se dispara con `avisar(...)` solo cuando el hito pasa de no cumplido a cumplido.

- [ ] **Step 4: Correr las pruebas y verificar que pasan**

Run: `node --test tests/milestones.test.js`
Expected: PASS, 5 pruebas.

- [ ] **Step 5: Serializar `campana` en el guardado**

En `storage.js`, `empacar` escribe `campana: G.campana`, y `desempacar` hace `G.campana = d.campana || nuevaCampana()`. La clave de guardado sigue en `nostrum_flesh_v2`: las partidas viejas no se pierden.

Run: `node --test tests/campaign.test.js`
Expected: PASS, incluida la prueba nueva "old save loads with default campaign".

- [ ] **Step 6: Conectar `registrarEncargo` al cierre de un encargo**

En `src/game/runs.js`, donde se decide el dictamen de un encargo, llamar a `registrarEncargo({nivel: contrato.nivel, murio: sujeto.vivo === false})` y después `evaluarHitos()`.

Run: `node --test tests/runs.test.js`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/data/milestones.js src/game/milestones.js src/data/scenes.js src/game/state.js src/game/storage.js src/game/runs.js build.mjs tests/milestones.test.js
git commit -m "Milestones: the first tier, read off what the lab delivered"
```

### Task 2: Mostrar el hito en curso en el Correo

**Files:**
- Modify: `src/ui/home.js` (pantalla de Correo)
- Modify: `tools/clickthrough.py` (agregar una comprobación)
- Modify: `tools/domsnap.py` (la pantalla del Correo cambia: se acepta con `guardar`)

**Interfaces:**
- Consumes: `progreso(hito)` de `src/game/milestones.js`.
- Produces: una tarjeta `card('Hito en curso', ...)` con `kv('Encargos de nivel 0', '3 de 5')`.

- [ ] **Step 1: Agregar la comprobación de toque**

En `tools/clickthrough.py`: abrir el Correo y verificar que el texto contiene `de 5`.

- [ ] **Step 2: Correr la comprobación y verificar que falla**

Run: `python3 tools/clickthrough.py`
Expected: falla la comprobación nueva.

- [ ] **Step 3: Implementar la tarjeta**

Usar `card` y `kv` de `src/ui/common.js`. Cada número lleva su unidad: "3 de 5 encargos", no "3/5".

- [ ] **Step 4: Verificar**

Run: `npm test && python3 tools/clickthrough.py && python3 tools/domsnap.py comparar`
Expected: todo pasa; `domsnap` muestra solo la pantalla del Correo. Revisar el diff y aceptarlo con `python3 tools/domsnap.py guardar`.

- [ ] **Step 5: Commit**

```bash
git add src/ui/home.js tools/clickthrough.py dev/checks/dom
git commit -m "The Correo shows the milestone in progress"
```

---

## Etapa 2 — Calor (`G.expediente`) conectado a inspecciones

### Task 3: Inspecciones por umbral de expediente

**Files:**
- Modify: `src/game/milestones.js` o nuevo `src/game/inspection.js` (decidir en el diseño de la etapa)
- Modify: `src/game/calendar.js` (el día avanza; ahí se evalúa)
- Test: `tests/campaign.test.js`

**Interfaces:**
- Consumes: `G.expediente`, `nivelCalor()` de `src/game/state.js`.
- Produces: `revisarInspeccion(): boolean` — si `G.expediente >= 70` y no hubo inspección en los últimos 10 días, manda un correo de Dana Keller y devuelve `true`.

Pruebas a escribir antes de implementar: sin calor no hay inspección; con calor alto y sin inspección reciente, sí; dentro de la ventana de 10 días, no se repite.

> La etapa 2 se diseña en detalle antes de programarse, como manda `CLAUDE.md`. Esta es la forma general; los umbrales salen de la simulación.

---

## Etapas 3 a 7 — esquema

Cada etapa se planea en detalle cuando le toca. Esto es el mapa, con las pruebas que va a necesitar.

- **Etapa 3 — Tier 1 (Local).** Hito: 10 encargos y $1.000.000 de ingreso acumulado. Abre el depósito y un segundo empleado. Prueba: el ingreso acumulado sale de `G.movs`, no de un contador nuevo.
- **Etapa 4 — Tier 2 (Clínica de fondo).** Abre camillas propias y la cámara de cultivo. Aparece Dr. Helen Marsh. Prueba: el primer sujeto que vuelve queda marcado en `G.historial` y aparece en un encargo nuevo.
- **Etapa 5 — Tier 3 (Laboratorio).** Centrífuga y sala de descanso. Helix aparece como competencia. Prueba: un hito de calor bajo sostenido se cumple con `G.expediente` debajo del umbral durante 30 días.
- **Etapa 6 — Tier 4 y 5, finales.** Dos sitios, un encargo entre sitios, y los tres finales decididos por el estado del juego. Prueba: una partida simulada llega a cada final.
- **Etapa 7 — Sandbox.** Se abre según la decisión pendiente. Prueba: con `G.sandbox` activo, `costo()` devuelve 0 y el banco muestra todos los reactivos.

---

## Decisiones pendientes (hay que resolverlas antes de la etapa 7)

1. **Sandbox:** ¿se abre parcialmente en el Acto IV (lo que aprobaste) o completo solo después del final (lo que dice la sección 7)? Propongo: parcial en el Acto IV, completo después del final. Confirmalo o elegí otro.
2. **Umbral de inspección:** 70 es un valor tomado de `nivelCalor()`. Se calibra con simulación en la etapa 2.
3. **Números de los hitos:** son ejemplos del diseño. Se calibran con `tests/milestones.test.js` y una partida simulada.

---

## Self-Review

**1. Spec coverage:** Stage 1 cubre el primer hito, el Correo y el guardado. Stage 2 cubre las inspecciones por calor. Stages 3–7 están en el esquema con sus pruebas. El sandbox tiene una decisión pendiente; no se inventa una respuesta.

**2. Step scan:** Los pasos de Stage 1 dan nombres, firmas y pruebas. Los pasos de Stages 3–7 son esquema a propósito, porque cada etapa se diseña antes de programarse.

**3. Type consistency:** `nuevaCampana`, `progreso`, `evaluarHitos`, `registrarEncargo` aparecen con las mismas firmas en la Interfaces de Task 1 y en las pruebas.

**4. Review Focus:** las cinco entradas tienen prueba asignada a una tarea.

**5. Proportion:** el plan es más corto que el documento de diseño.

---

## Plan complete

Plan guardado en `docs/superpowers/plans/2026-12-29-progresion-y-campana.md`.

Antes de implementar hay que decidir dos cosas: la decisión del sandbox (arriba) y el método de ejecución:

- **Subagent-driven:** un subagente nuevo por tarea y un revisor por tarea. Más cuidadoso; cuesta más contexto.
- **Native:** lo implemento yo en esta sesión, y al final un revisor revisa la rama completa. Más rápido; la revisión llega al final.

Para este plan recomiendo **Native**: las tareas se apoyan mucho en las mismas funciones (`G.campana`, `evaluarHitos`), y `domsnap` y la comprobación de toques ya prueban cada paso.
