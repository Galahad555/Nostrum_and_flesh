# Working on Nostrum & Flesh

Read this before touching anything. It is written for whoever picks the project
up next — a new session, a new contributor — so that nobody has to be told the
same things twice.

**What it is.** A management game about a black-market human-adaptation lab in
2030. You read a work order, design a compound out of real pharmacology, pick a
subject, administer it, and live with thirty days of consequences. The whole
project exists for the model underneath: nothing is scripted.

- **Public site:** https://nostrum.qrpirane.com — deployed from `main`
- **Live build:** https://claude.ai/artifact/JXcYNsMSuMBKgp4jD7rRcu
- **Design document (source of truth for intent):** `dev/design/game-design-doc.md`
- **The maths in full:** `docs/model.md` · **Design notes:** `docs/design.md`
- **Writing a job (in Spanish, by the owner's ask):** `docs/missions.md`
- **Why things are the way they are:** `dev/decisions.md`

---

## Non-negotiables

These came from the project owner and hold for every change.

1. **Design first, then implement.** Anything bigger than a bug fix gets
   written down before it gets written in code — in `docs/design.md` or the
   design document. Reaching for a layout before the content exists produces a
   polished shell with nothing in it.
2. **Code, comments, commits and documentation in English. Every word the
   player reads is in Spanish.** Argentine register, informal but not jokey. No
   mixing inside a file.
3. **Real compounds, invented effects.** Reagents are things people have heard
   of — adrenaline, cortisol, botulinum toxin, caffeine, ginkgo, turmeric. What
   they do in the game is invented, and it is invented *as properties*, never
   as an effect. If you find yourself writing "this combination lengthens
   phalanges", stop: that is a scripted serum, and the project does not have
   those.
4. **Symmetry is a rule, not a feature.** If something can be grown it can be
   shrunk. If strength can be added it can be removed. If a part can be
   hardened it can be made brittle. A one-way axis is a bug in the model.
5. **Every part of the body is modelled.** The nose, the tongue, each arm, each
   set of toes, each ear. A property the player can imagine changing exists on
   every part made of the right tissue, or the model is incomplete.
6. **Explain every term, label every magnitude.** Any number on screen carries
   its unit, and any term a newcomer would not know is a glossary chip. A
   player who cannot do the arithmetic by hand cannot play this game.
7. **It looks like lab software, not like a game.** Office colours, paper and
   navy, forms and tables, pixel art as a deliberate style decision. The shell
   is a company-issued handset — see *The PDA* below. No HUD, no neon, no
   netrunner palette.
8. **Test what you ship.** Model change → a test that pins it. UI change → a
   click-through check. "I didn't try it" is not available; a bug the owner
   finds by tapping is a bug the harness should have found.

9. **The fiction is the only reality.** Nothing the player reads — screens,
   mails, jobs, glossary, errors, buttons — may know that this is a game. No
   "juego", "partida", "campaña", "nivel", "desbloquear", acts or "modes", and
   no "acá, a diferencia de la vida real". What differs from today is how the
   world of 2030 is: say it as a fact of that world. Rules of the system are
   said as things that happen to people, suppliers and software (progress is a
   bigger premises, the sandbox is a simulator on the handset, a wipe is wiping
   the device, a bug is a software fault). A test in `tests/story.test.js`
   catches the obvious words; the rest is on whoever writes the line.

---

## The model, briefly

Enough to orient; `docs/model.md` has the arithmetic.

- The body is **35 parts** (`PIEZAS`) made of **10 tissues**, expanded to **54
  slots** (`SLOTS`) because twenty-one parts are paired left/right. Every digit
  is its own part — thumb, index, middle, ring, little, and the five toes — so
  a job can ask for one finger and not the hand. Teeth are one part, not 32.
- **6 properties** (`PROPIEDADES`): `tamano`, `dureza`, `fuerza`, `movilidad`,
  `sensibilidad`, `irrigacion`. A part *has* a property when their tissues
  overlap. Each (slot, property) carries a **signed, continuous magnitude** with
  0 = untreated and **no ceiling**: `umbral(e) = U1 · e^EXP_ET` is a curve, not
  a list, and `etapaDe` inverts it. `MEDIBLE` (0.5) is what a clinic can read —
  use it for any yes-or-no question about a part, never `!== 0`.
- A **reagent declares `af`** (per-tissue affinity) and **`ejes`** (which
  property axes it pushes, in which direction, how hard). It never declares an
  effect. Lengthening a finger and shortening a nose are one axis with opposite
  signs, which is why neither is written down anywhere.
- Growth needs **scaffold**; shrinking does not (`NECESITA_ANDAMIO`). Taking a
  property down costs less signal than putting it up (`COSTO_BAJA`).
- Organ load tracks the **daily peak**, raised to `CARGA_EXP` = 1.40, so
  splitting a dose keeps the effect and cuts the harm. That one exponent is the
  game's central trade-off; do not flatten it.
- Holding a part away from its baseline costs the organs every day
  (`MANTENER`, `MANT_EXP` 1.8). This is what replaces the old ceiling: growing
  a lot is expensive and eventually lethal, never forbidden. Anything that adds
  a limit should be a cause (material, blood, bone, what it costs to hold), not
  a number.

### Time and runs

The engine is **resumable**: `tratar(…, opc)` takes `opc.estado` and
`opc.hasta` and advances exactly one day. Everything else is built on that.

- `G.corridas` holds every protocol in flight (on screen they are *pruebas*;
  the player never reads the word *corrida*). `avanzarDia()` moves the
  calendar one day and steps each of them inside it; `avanzarHasta()` keeps
  going until something needs the player.
- A **culture advances `CICLOS_DIA` (15) cycles per calendar day** — the report
  says *ciclo*, never *día* — so its 30 cycles fit in `DIAS_SECO` (2) days. A
  person advances one day per day.
- Capacity (`G.bancadas`, `G.camillas`) is what limits parallelism, not the
  clock. An event holds its own run and blocks the day until answered.

### The PDA

The shell is a company handset: a home screen of app icons over graph-paper
wallpaper, one app per screen, a dock with a home button and, where time is what you are
watching, the time controls. The report (`s-inf`) is not an app: it is a test
opened from *Pruebas*. The fiction is
load-bearing — the outfit is illegal, so the device is issued *instead of* a
trail: no signal, no messaging, no going to the lab. Its own two services are
**Correo** (the welcome, results, inspections) and **Cuenta** (opening
capital and the ledger). Notifications go through `avisar()`; money moves only
through `gastar()` / `ingresar()` so the ledger stays true.

---

## Layout

```
src/
  data/      body.js (parts, properties, slots, how a magnitude is read)
             reagents.js (53, with af/ejes) · physique.js (the body a subject
             arrives with) · jobs.js (120 jobs) · tissues.js · routes.js
             symptoms.js · glossary.js
  engine/    compound.js (mixing, pH) · distribution.js (dosimetry)
             subject.js · simulate.js (the resumable loop) · constants.js
  game/      runs.js (parallel runs, the calendar) · mail.js (correo + ledger)
             calendar.js · state.js · contracts.js · clauses.js · events.js
             staff.js · subjects.js · qualities.js · formulas.js · storage.js
             difficulty.js (what a job's level and fee are read off)
             report.js (the log as a story, signal/scaffold balance, causes)
  ui/        shell.html · styles.css · common.js (kv/card/leyenda/solapas, the
             shapes every screen is built from) · home.js (PDA, correo, cuenta,
             pruebas) · case.js (encargos) · office.js (sujetos, plantel)
             bench.js (the four steps of the Mesa) · vademecum.js (what a
             reagent does to a part) · monitor.js (the report's shell and tabs)
             figure.js (the body drawn) · balance.js (why a number is that number)
tests/       engine.test.js · campaign.test.js · runs.test.js
tools/       clickthrough.py (real taps) · domsnap.py (every screen's HTML,
             kept and diffed) · screens.py (dev/screens/*.png)
dev/         design doc, decisions, screenshots — see dev/README.md
build.mjs    concatenates src/ into dist/index.html. Zero dependencies.
```

### Where do I change…

| …this | …goes here |
|---|---|
| what a part is, measures or is made of | `data/body.js` (`PIEZAS`) + a row in `SIGUE` (`data/physique.js`) |
| how a magnitude is written for the player | `pct` / `lee` in `data/body.js`, nowhere else |
| what a reagent does | `data/reagents.js` (`af` and `ejes` only — never an effect) |
| a new job, or what a level means | `data/jobs.js` + `docs/missions.md`; the level comes from `game/difficulty.js` |
| what a client can demand | `CL` in `game/clauses.js` (and nothing else: `plano`/`revivir` already handle saving) |
| the body a subject arrives with | `data/physique.js` |
| the arithmetic of a day | `engine/simulate.js`, which opens with a map of the day's phases |
| the campaign: milestones, reagent packs, what unlocks | `data/progression.js`; the rules in `game/progression.js`, the screen in `ui/lab.js` |
| the story: mails, acts, endings | `data/story.js` only, written to `docs/story.md` |
| the opening, or the lab drawn on the home screen | `ui/intro.js`; the pixel scenes in `ui/scene.js` |
| an employee's shift, tiredness and payout | `TAREAS` in `game/staff.js`; the rows in `ui/turno.js` |
| what the Registro says | `relato()` in `game/report.js` |
| why a number is what it is | `game/report.js` (`balance`, `causas`) and `ui/balance.js` to show it |
| a row, a card, a note on any screen | `kv` / `card` / `leyenda` in `ui/common.js` |
| the shell, the dock, the sheets | `ui/common.js` + `ui/shell.html` + `ui/styles.css` |

**There is no bundler and no package to install.** `build.mjs` strips module
syntax and concatenates files in the `ORDER` array; every top-level name shares
one scope. In development the browser loads the same modules natively, so the
two paths cannot diverge.

---

## How to work

```bash
npm test                                      # 59 model tests
node build.mjs                                # → dist/index.html
python3 -m http.server 8731 --directory dist &
python3 tools/clickthrough.py                 # 32 real-tap checks, at 375 px
python3 tools/domsnap.py comparar             # 21 screens, HTML diffed byte for byte
python3 tools/screens.py                      # refresh dev/screens/
```

`domsnap.py` is the net for refactors: it renders every screen from one fixed,
seeded game and compares the HTML against `dev/checks/dom/`. Moving code
around should leave all 21 identical — if a screen changes, it says which and
shows the diff. When a change is *meant* to alter what is on screen, read the
diff, then `python3 tools/domsnap.py guardar` to accept it, and commit the new
snapshots with the change.

Then publish the artifact (`mcp__claude-artifacts__publish_files` with
`dist/index.html`, the slug above, and the current `base_version`) and push
**straight to `main`**. The owner asked for this as a standing rule: the public
site is built from `main`, so nothing waits on a branch. Commit `dist/` too.

**Always run all three** before saying something is done. The model tests catch
arithmetic, the click-through catches the class of bug the model tests cannot
see — a handler that closes the panel it just filled, a tab that renders empty,
a button under the dock.

### Adding a file

Add it to `ORDER` in `build.mjs`, in dependency order, and check for a
top-level name collision afterwards:

```bash
node build.mjs && python3 - <<'EOF'
import re
js = re.search(r'<script>(.*)</script>', open('dist/index.html').read(), re.S).group(1)
n = {}
for m in re.finditer(r'^(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)', js, re.M):
    n.setdefault(m.group(1), []).append(m.start())
print({k: len(v) for k, v in n.items() if len(v) > 1} or "sin duplicados")
EOF
```

---

## Traps that have already cost a day each

- **`String.replace` reads `$$` in the *replacement* as a pattern.** The build
  must use function replacements for `__SCRIPT__` and friends, or the code's own
  `$$` silently becomes `$` and collides with `common.js`'s `$`.
- **One scope.** Two files can each declare `et` or `tej` or `desvios` and both
  work as modules, then break the bundle. Run the collision scan.
- **A (slot, property) key is `partes` / `slotDe` / `propDe` / `clave`** in
  `body.js`. Nothing else should know that it is `"mano:d|fuerza"`, and
  `nomPieza` / `nomCorto` / `nomProp` give the names as they are said out loud.
- **Don't rewrite markup with a regex.** A pass over the 58 hand-written `kv`
  rows looked mechanical and silently produced `${kv(\`…</span>` inside four
  files; the bundle still built and the page died at load. Convert only what is
  unambiguous, run `node --check` on the bundle, and diff with `domsnap.py`.
- **CSS uppercases headings**, so `inner_text` in the click-through returns
  `BIENVENIDO`. Compare lowercase.
- **A sheet that refills itself detaches the node you clicked**, so
  `ev.target.closest(".pan")` returns null and the sheet closes. Close only on
  the backdrop or the ✕.
- **Fixed dock**: every screen needs `padding-bottom` or its last control is
  unreachable. On screens 640 px and wider the dock is drawn as the bottom of
  the handset — flush with the viewport, the app's side rings carried around
  it — so anything that moves `#app`'s margin or the dock's offset has to keep
  the two aligned. A click-through check resizes the window and compares them.
- **A sheet always ends with `Cerrar`** (`abrirHoja` appends it) and says "hay
  más abajo" only while `#sh-b` can still scroll (`marcarHoja`, wired to its
  `onscroll`). Anything that writes into the sheet by hand has to keep both.
- **The vademécum once printed a flat ±1.00** because the display read the
  direction instead of the weight. A suspiciously round number in a readout is
  usually the readout, not the model — but check the model first anyway.
- **`preparar(s)` clears the chart** at the start of a run; `desgastar(s)`
  applies permanent wear at the end. Do not merge them.
- A run's **contract is stored on the run**, because by the time it finishes
  the active contract may be another one.

---

- **`100vh` ignores the body's `zoom:1.2`**: write `calc(100vh / 1.2 - …)` or
  every screen scrolls over nothing.
- **Never redraw a slider from its own `oninput`.** The drag dies on the first
  step. Patch the labels (`moverRegla`, `pintarVaso`, `pintar`).
- **Tabs and buttons never scroll sideways or clip.** Use `solapas()`; the
  click-through's `sin_corte` checks it on every screen.
- **Contracts hold functions.** Saving goes through `plano()`, loading through
  `revivir()`; a new clause type needs to be in `CL` and nothing else.
- **The Registro is `relato()`, not the log.** New engine messages go to the log;
  they reach the player's first screen only if they pass its rules.
- **Anything that adds to `s.auc` must also call `anotar()`**, or the report
  cannot say which reagent did it. A test checks the sums match.
- **A new cap on a stage needs a row in `limites` (`balance()`)**, or the free
  lab will tell the player the game contradicts itself. A test sweeps 250 random
  mixes for exactly that.
- **The player never reads a magnitude.** `pct(prop, e)` (share of normal) and
  `lee(id, prop, e, s)` (the measurement, or the share where there is no ruler)
  are the only two ways to print one, and there is no `sigEt` any more. "Pasos"
  is an internal unit: it belongs in the code and in `docs/missions.md`, never
  on screen. Part names carry gender (`art`, `elArt`) because the clauses say
  "del cráneo" and "de la piel".
- **Real units come from `enReal()`** and nowhere else. A part that can change
  size needs a `med` in `body.js`; a test fails without it. Pass the subject:
  every subject measures differently, and `enReal` without one quotes the
  reference body on purpose (contracts, vademecum, dosimetry).
- **A subject is a body** (`physique.js`), not three multipliers: measurements,
  response and organ reserve are all derived from sex, age, height, build and
  fat, and `patron` must stay exactly the reference body or every quoted figure
  drifts. A new per-part measurement needs a row in `SIGUE` saying what it
  follows.
- **`prompt()`, `confirm()` and `alert()` do nothing inside an embedded page.**
  Use `abrirHoja()`.
- **`G.historial` entries are snapshots.** Do not point one at a living subject.
- **A job never declares its level or its fee.** Both are read off its clauses
  by `difficulty.js`; `nv` in `jobs.js` is the author's intent and a test fails
  when the arithmetic disagrees. Fixing a mismatch means changing the job, not
  the band. `docs/missions.md` is the document to read first, and every weight
  in it matches a line of code.
- **54 slots means anything that lists parts has to group.** A systemic dose
  moves thirty of them; the Registro collapses a family that moved together,
  and the report's preview shows one row per family. A new list of parts needs
  the same treatment or it becomes a wall of toes.
- **`aligerar` prunes readings before detail**, not after: with continuous
  magnitudes every slot has a reading, so pruning detail first keeps all of it
  and a single run weighs a megabyte.

- **`G.lab` is the campaign, `G.campana` is not** (that one parks the save while
  the free lab is open). No `G.lab`, or `G.lab.veterano`, means nothing is
  locked. Anything that offers a reagent must ask `disponible` or `desbloqueado`.

## Open threads

- **A missing part is not modelled.** A subject can be short a finger or a leg
  in fiction but not in the model: every slot exists on every subject. The
  owner raised it as something that could happen, not as something needed yet.
  It would mean a per-subject set of slots, and every screen that walks `SLOTS`
  would have to ask the subject first.
- **Teeth are one part.** Per-tooth would be 32 slots; the owner asked whether
  it is worth it and the answer is parked, not decided.
- **There are no lungs.** `ORGANOS` has liver, kidney, immune, nervous and
  heart, so a smoker pays in heart and immune system. Adding a lung means a
  `carga` entry on every reagent that deserves one.
- `lanzar()` multiplies a subject's reserve by `bonoReserva` on every
  treatment, so the bonus compounds. Not touched here: it is balance.

- Generated tier III/IV contracts are only tested for being well formed and
  paying more, not for being solvable. Balance across 26 parts × 6 properties
  is untested.
- Employee pricing was left alone on purpose: the smaller opening economy
  already makes a four-person payroll impossible early. Revisit only if that
  stops being true.
- UI strings are not extracted for translation. The game is Spanish by design.
