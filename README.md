# Nostrum & Flesh

A management game about a black-market human-adaptation lab in 2030. Clients
send work orders; you design a compound, pick a subject, administer it, and
live with thirty days of consequences — from a company-issued handset, because
the outfit is illegal and you are not allowed anywhere near the laboratory.

The point of the project is the model underneath. **No compound has a scripted
effect.** Reagents declare properties — what tissues they reach, which axes
they push, how long they last, what organs they punish — and the engine works
out what happens when one meets a body. Every result in the game, including the
ones nobody designed, falls out of that arithmetic.

```
npm test          # 34 tests, no dependencies
npm run build     # → dist/index.html, a single self-contained file
```

Open `dist/index.html` in any browser. No server, no bundler, no runtime
dependency, nothing fetched from the network.

<p align="center">
  <img src="dev/screens/01-inicio.png" width="30%" alt="Home screen">
  <img src="dev/screens/05-mesa.png" width="30%" alt="Bench">
  <img src="dev/screens/09-informe.png" width="30%" alt="Report">
</p>

---

## The body

There is no list of traits. The body is **26 parts** — the nose, the ears, the
tongue, each hand, each set of toes, the systemic organs — made of **10
tissues** and expanded to **37 slots**, because eleven of those parts come in
pairs. A part has a property if it is made of the right stuff, and there are
six: **size, hardness, strength, mobility, sensation, perfusion**. Each runs
from −4 to +4, with 0 as an untreated person.

A reagent declares which tissues it reaches and which property axes it pushes,
and in which direction. Lengthening a finger and shortening a nose are the same
axis with opposite signs, so the engine does both without either being written
down anywhere. 53 reagents, mostly compounds people have heard of: adrenaline,
cortisol, botulinum toxin, testosterone, caffeine, nicotine, lidocaine,
capsaicin, ginkgo, ginseng, valerian, milk thistle, turmeric.

Tests enforce the part of this that is easy to get wrong: every property of
every part must be movable in **both** directions by something in the
catalogue, every growth must have material to be built from, and taking a
property down must cost less signal than putting it up.

---

## The model in one page

A treatment resolves in five steps, recomputed hour by hour.

**1 · Mixing.** Every reagent has a pH window. Outside it the reagent loses
potency, and a badly degraded regulator or inhibitor spawns an uncatalogued
by-product with its mechanism inverted — a new compound the designer never
wrote. Base volume dilutes the mix: the peak drops, the total does not.

**2 · Dosimetry.** Each reagent's dose is split across every slot it has
affinity for, weighted by the route and by any targeting guide. Collateral is
born here. A cartilage regulator reaches *all* cartilage, so a protocol aimed
at the fingers also thickens the jaw unless it is aimed properly.

**3 · Exposure.** Concentration decays exponentially by half-life. Exposure
accumulates; organ damage tracks the daily **peak** rather than the total.

**4 · Growth.** The regulator issues the order and the scaffold supplies the
material. What gets built is the lesser of the two:

```
achieved = min(signal accumulated, material accumulated)
```

Growing needs scaffold; shrinking does not, and costs less signal.

**5 · Load.** Damage grows super-linearly with the peak, so doubling a dose
more than doubles the harm.

### Units

| Unit | Measures |
| --- | --- |
| **UR** — remodelling unit | Structural change: order given, material available, growth achieved, stage thresholds |
| **UTX** — toxicity unit | Organ load and each subject's reserve |
| **µg/mL** | Compound circulating right now |
| **DP** — standard dose | Quantity administered |

### Why `CARGA_EXP > 1` is the most important number

Damage rises with the peak raised to 1.40 while effect rises linearly with the
total. Splitting a dose therefore keeps the result and cuts the harm:

| Schedule | Exposure | Damage |
| --- | --- | --- |
| 1 × 4.00 DP | 185 UR | 102 UTX |
| 2 × 2.00 DP | 185 UR | 78 UTX |
| 4 × 1.00 DP | 185 UR | 59 UTX |
| 8 × 0.50 DP | 185 UR | 45 UTX |

Patience is worth something because of one exponent.

---

## Time

The engine is **resumable**: one call advances a run by exactly one day and
hands back its state. Everything else is built on that.

The calendar moves one day at a time, and every protocol in flight moves inside
it, so two tissue cultures and a subject can be running at once. What limits
you is bench space and tables — bought with money — not the clock. A culture
advances **15 cycles per calendar day**, because the bioreactor runs
accelerated; its report counts cycles, never days. A person advances one day
per day, and when something goes wrong mid-treatment that run stops and waits
for you while the rest keep going.

---

## Emergent behaviour

Things the engine produced that were never written down:

- **Some protocols cannot be titrated.** Two large intravenous shots jump a
  property from stage 1 to stage 3 with no dose in between landing on stage 2.
  Fine control requires a targeting guide, which the player has to discover.
- **The hardest contract is won by the worst route.** An order that must leave
  no trace in a blood panel is best served orally, where the liver destroys
  most of the dose — wasting the compound is exactly what keeps the peak under
  the detection threshold.
- **Scaffold-starved growth keeps advancing after the drug is gone.** The order
  stays pending and is filled as material trickles in, so a property can cross
  a stage threshold two weeks after the last dose.

---

## Project layout

```
src/
  data/        Body, reagents, tissues, routes, symptoms, glossary
  engine/      Mixing, dosimetry, the subject model, the resumable loop
  game/        Runs and the calendar, mail and the ledger, contracts,
               clauses, economy, staff, subjects, saves
  ui/          The handset shell and its apps, the day-by-day monitor
tests/         Engine invariants, campaign solvability, parallel runs
tools/         clickthrough.py (real taps) · screens.py (screenshots)
docs/          Design notes and the maths in full
dev/           Design document, decision log, screenshots — see dev/README.md
build.mjs      Bundles src/ into one HTML file. Zero dependencies.
CLAUDE.md      The brief: principles, architecture, how to verify, known traps
```

The build script strips module syntax and concatenates in a declared dependency
order. During development the browser loads the same modules natively, so the
two paths never diverge.

### Verifying a change

```bash
npm test                                      # 34 model tests
node build.mjs
python3 -m http.server 8731 --directory dist &
python3 tools/clickthrough.py                 # 21 real-tap checks
```

Both suites exist because each caught a class of bug the other structurally
cannot: the first catches arithmetic, the second catches a panel that closes
when you tap inside it.

---

## Language

Code, comments, commits and documentation are **English**. Everything the
player reads — reagent notes, clinical logs, contracts, mail, the glossary — is
**Spanish**, which is the language the game is written in, in an Argentine
register. UI strings are not extracted for translation; the game is Spanish by
design.

---

## Design principles

1. **Model, not content.** A rule that generates a hundred situations beats a
   hundred authored situations. By-products and collateral are free.
2. **Symmetry is a rule.** If something can be grown it can be shrunk; if
   strength can be added it can be removed. A one-way axis is a bug.
3. **The player can do the arithmetic.** Dosimetry is shown; outcomes are not.
   Every number needed to predict a result by hand is on screen, in a unit that
   matches the thresholds it will be compared against.
4. **Difficulty comes from constraints, not from hiding things.** Contracts get
   harder by accumulating clauses, never by obscuring the model.
5. **Iteration should be cheap, commitment expensive.** A tissue assay costs
   two days and a fraction of the materials, and can only see the dish. A human
   subject costs thirty days and cannot be taken back.
6. **It should look like the software it pretends to be.** Office colours,
   forms, tables, pixel art on purpose.

## Contributing

Start with [CLAUDE.md](CLAUDE.md), then `docs/contributing.md`. Changes to the
engine need a test that pins the behaviour, and any tuning change must keep
`tests/campaign.test.js` green — every contract has to stay winnable.

## Credits

The pixel typefaces are VT323 (peter.hull@oikoi.com) and
[Jersey 10](https://github.com/scfried/soft-type-jersey), licensed under the SIL
Open Font License 1.1 (see `src/ui/fonts/OFL.txt`). They are
embedded in the build, so the game never loads anything from the network.
