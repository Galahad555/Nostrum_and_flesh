# Nostrum & Flesh

A management game about a private human-adaptation contractor. Clients send
work orders; you design a compound, pick a subject, administer it, and watch
thirty days of consequences.

The point of the project is the model underneath. **No compound has a scripted
effect.** Reagents declare properties — what tissues they reach, what they do
when they get there, how long they last, what organs they punish — and the
engine works out what happens when one meets a body. Every result in the game,
including the ones nobody designed, falls out of that arithmetic.

```
npm test          # 21 tests, no dependencies
npm run build     # → dist/index.html, a single self-contained file
```

Open `dist/index.html` in any browser. There is no server, no bundler and no
runtime dependency.

---

## The model in one page

A treatment resolves in five steps, recomputed hour by hour for thirty days.

**1 · Mixing.** Every reagent has a pH window. Outside it the reagent loses
potency, and a badly degraded regulator or inhibitor spawns an uncatalogued
by-product with its mechanism inverted — a new compound the designer never
wrote. Base volume dilutes the mix: the peak drops, the total does not.

**2 · Dosimetry.** Each reagent's dose is split across every compartment it has
affinity for, weighted by the administration route and by any targeting guide.
Collateral effects are born in this step. A cartilage regulator reaches *all*
cartilage, so a protocol aimed at the fingers also thickens the jaw unless it
is aimed properly.

**3 · Exposure.** Concentration decays exponentially by half-life. Exposure
accumulates; organ damage tracks the daily *peak* rather than the total.

**4 · Growth.** The regulator issues the order and the scaffold supplies the
material. What gets built is the lesser of the two:

```
achieved = min(signal accumulated, material accumulated)
```

**5 · Load.** Damage grows super-linearly with the peak concentration, so
doubling a dose more than doubles the harm.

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

## Emergent behaviour

Things the engine produced that were never written down:

- **Some protocols cannot be titrated.** Two large intravenous shots jump a
  trait from stage 1 to stage 3 with no dose in between landing on stage 2.
  Fine control requires a targeting guide, which the player has to discover.
- **The hardest contract is won by the worst route.** An order that must leave
  no trace in a blood panel is best served orally, where the liver destroys
  most of the dose — wasting the compound is exactly what keeps the peak under
  the detection threshold.
- **Scaffold-starved growth keeps advancing after the drug is gone.** The order
  stays pending and is filled as material trickles in, so a trait can cross a
  stage threshold two weeks after the last dose.

---

## Project layout

```
src/
  data/        Reagents, tissues, traits, routes, symptoms, glossary
  engine/      Mixing, dosimetry, the subject model, the simulation
  game/        Clauses, contracts, economy, calendar, staff, saves
  ui/          Screens and the day-by-day monitor
tests/         Engine invariants and campaign solvability
docs/          Design notes and the maths in full
build.mjs      Bundles src/ into one HTML file. Zero dependencies.
```

The build script strips module syntax and concatenates in a declared
dependency order. During development the browser loads the same modules
natively, so the two paths never diverge.

---

## Language

Code, comments, commits and documentation are **English**. Everything the
player reads — reagent notes, clinical logs, contracts, the glossary — is
**Spanish**, which is the language the game is written in. UI strings are not
yet extracted for translation; see `docs/design.md` for where that would go.

---

## Design principles

1. **Model, not content.** A rule that generates a hundred situations beats a
   hundred authored situations. By-products and emergent traits are free.

There is no list of traits. The body is 26 parts — nose, ears, tongue, each
hand, each set of toes, the systemic organs — made of ten tissues, and six
properties that a part has if it is made of the right stuff: size, hardness,
strength, mobility, sensation, perfusion. Each runs from -4 to +4 with 0 as an
untreated person.

A reagent declares which tissues it reaches and which property axes it pushes,
and in which direction. Lengthening a finger and shortening a nose are the
same axis with opposite signs, so the engine does both without either being
written down. 53 reagents, mostly compounds people have heard of: adrenaline,
cortisol, botulinum toxin, caffeine, nicotine, lidocaine, capsaicin, ginkgo,
ginseng, valerian, milk thistle, turmeric.

Tests enforce the part of this that is easy to get wrong: every property of
every part must be movable in both directions by something in the catalogue,
growth must have material to be built from, and taking a property down must
cost less signal than putting it up.
2. **The player can do the arithmetic.** Dosimetry is shown; outcomes are not.
   Every number needed to predict a result by hand is on screen, in a unit that
   matches the thresholds it will be compared against.
3. **Difficulty comes from constraints, not from hiding things.** Contracts get
   harder by accumulating clauses, not by obscuring the model.
4. **Iteration should be cheap, commitment expensive.** A tissue-culture assay
   costs two days and a fraction of the materials; a human subject costs thirty
   days and cannot be taken back.

## Contributing

See `docs/contributing.md`. Changes to the engine need a test that pins the
behaviour, and any tuning change must keep `tests/campaign.test.js` green —
every contract has to stay winnable.

## Credits

The pixel typeface is [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans),
licensed under the SIL Open Font License 1.1 (see `src/ui/fonts/OFL.txt`).
It is embedded in the build, so the game never loads anything from the network.
