# The model

Everything the game does comes out of this arithmetic. Nothing here is real
pharmacology: compound names are real so that reading a label feels like
reading a label, and what each one does in this world is invented.

## Compartments

The body is a list of `(tissue, region)` pairs. The region is what makes
precision possible: cartilage exists in the fingers, the ribs and the jaw, and
a protocol that cannot tell them apart will change all three.

## Reagents

A reagent declares properties, never an effect.

| Field | Meaning |
| --- | --- |
| `af` | Affinity 0–1 per compartment: where it goes |
| `mec` | Mechanism: regulator, inhibitor, scaffold, vehicle, enhancer, protector |
| `pot` | Potency index 0–100 |
| `vm` | Half-life in hours |
| `lip` | Lipophilicity 0–1: which barriers it crosses |
| `carga` | Load index per organ |
| `ph` | Stability window |
| `pur` | Lot purity |

Six mechanisms are enough. Regulators switch on programmes the body already
knows; scaffolds supply material; inhibitors brake; vehicles carry; enhancers
amplify without direction; protectors lower the load of the organs they cover
(`cubre`), and of no other.

## 1 — Mixing

For each reagent, if the mix pH sits outside its window:

```
distance = min(|pH − low|, |pH − high|)
factor   = max(0.05, 1 − distance × 0.55)
```

Nothing else happens: a degraded reagent is weaker, never a different one.

Base volume (saline, citrate) dilutes:

```
dilution = 1 + volume × 0.35
c₀      ÷= dilution
halflife ×= dilution
```

Peak falls, area under the curve is unchanged.

## 2 — Dosimetry

For reagent *r* and compartment *c*:

```
weight(c) = affinity(r, c)
            × (1 + 9 × selectivity)  if c is the targeted region
            × (1 − selectivity)      otherwise
fraction(c) = weight(c) / Σ weights × bioavailability(route, r)
```

Local and topical routes concentrate a further 75% / 30% on the injection
site. The vehicle bonus applies when a lipophilic carrier is present.

## 3 — Exposure

On a dosing day, in each compartment:

```
c₀ = fraction × potency/100 × dose × 100 / dilution
```

Each hour: `exposure += c / 24`, then `c ×= exp(−ln2 / (halflife × dilution))`.

A closed form good enough to plan with:

```
UR ≈ fraction × potency × dose × halflife ÷ 16.6 × doses
```

(16.6 = ln2 × 24.) Scaffold exposure is multiplied by 0.15 as it accumulates,
so material and signal end up in the same unit and compare directly.

## 4 — Magnitude

```
achieved  = min(signal × sensitivity, material × nutrition)
threshold = U1 · magnitude^EXP_ET · part.esc · (down ? COSTO_BAJA : 1)
magnitude = that curve, inverted, signed, continuous
```

`U1` is 55 UR and `EXP_ET` 1.45, which reproduces the four thresholds this
replaced (55, 150, 270, 410 against 55, 135, 250, 410) and keeps going. There
is **no ceiling and no floor**: the old −4..+4 was the range a four-entry array
happened to cover, not a statement about bodies. A part sits at +2.4 or −0.7,
and at +9 if the body can carry it. `MEDIBLE` (0.5) is what a clinic can read,
and that is the threshold for every yes-or-no question. A change becomes
visible at a magnitude of its own, which is what makes discretion clauses bite.

What stops growth, now that nothing forbids it: material, the blood that feeds
it, the bone that carries it, and `MANTENER` — every day a part sits away from
its baseline the organs pay `MANTENER · Σ |magnitude|^MANT_EXP · part.esc`,
split between heart, liver, kidney and immune system. `MANT_EXP` is 1.8, so
holding +6 costs about nine times what holding +2 costs, and far enough out no
amount of protector keeps the subject alive for thirty days.

## 5 — Load and crisis

Once a day, against that day's peak concentration:

```
load[organ] += (peak/100)^1.40 × (organ index/100) × 100 × fragility
load[organ] -= 0.2 + load[organ] × 0.16          # recovery
load[organ] ×= 1 − 0.60 × (1 − e^(−p/70))        # p: protectors that cover it
```

The exponent above 1 is what makes splitting doses worthwhile. If load passes
that subject's reserve the organ fails; two failures end the subject.

Manifested damage lags the load (`damage += (load − damage) × 0.28`), which is
what symptoms are read from, so jaundice takes days to appear rather than
arriving with the syringe.

## Subject variation

Each subject draws sensitivity, organ fragility and nutrition from ±14%, and a
reserve per organ from 78–122 UTX. The reference subject used by the
tissue-culture assay takes the midpoint of every range, which is exactly why
the assay is a guide and not an answer.

## Potentiation

A potentiator accumulates in its own channel, `auc[compartment|potenciador]`,
and multiplies the signal a trait reads from that compartment:

```
multiplier(c) = 1 + POT_MAX × (1 − e^(−auc(c, potenciador) / POT_ESCALA))
```

`POT_MAX` is 0.75 and `POT_ESCALA` is 260, so a potentiator saturates: the
first units buy most of the gain. It contributes no direction and no material,
so a potentiator on its own still builds nothing.

## Dependencies between traits

Some traits cannot grow without another already in place. Before the scaffold
limit is applied, a trait whose gate is unmet keeps only `FRENO` (0.4) of its
signal, and the discarded remainder is added as load to a named organ:

```
carga(organ) += signal × (1 − FRENO) × FUGA_CARGA
signal       *= FRENO
```

Muscle mass gated on vascularisation, fast fibres on erythrocytosis, working
memory and night vision on vascularisation. This is why a muscle contract is a
plan across several treatments rather than one formula: build the capillary
bed, then the bone, then the muscle.

## Antagonist pairs

Three pairs compete for the same tissue and cannot exceed `TOPE_PAR` (5)
stages between them. The clamp is applied when a stage is assigned, not as a
correction afterwards, so it is stable and cannot oscillate:

```
stage = min(stage, TOPE_PAR − stage(partner))
```

Fast fibres against endurance, fat loss against thermogenesis, pain threshold
against conduction speed.


## Parts, properties and axes

The old model had named traits bolted onto tissues. It could only move them
one way, and only where a trait had been written out, which is why the game
could lengthen fingers but not shorten them, and knew about fingers but not
about noses.

A body is now a set of parts. A part declares the tissues it is made of
(summing to 1), a scale, and how visible a change on it is. A property
declares the tissues it lives in. A part has a property when the two overlap.

A reagent declares `af`, affinity per tissue, and `ejes`, a list of
`[property, direction, weight]`. The signal it delivers to one property of one
part is

```
signal = concentration x weight x direction x coupling
coupling = (sum over tissues the property lives in of af[t] x part.tej[t])
         / (sum over all tissues of af[t] x part.tej[t])
```

so a skin reagent that reaches the nose still cannot change its size, because
size does not live in dermis.

Exposure accumulates signed. The stage is read off the magnitude against
thresholds scaled by the part, and carries the sign.

Two asymmetries the model insists on. Growth and hardening need scaffold
material; shrinking and softening do not. And destroying is cheaper than
building: the thresholds for the negative direction are multiplied by
`COSTO_BAJA`, between 0.40 and 0.65 depending on the property.

Two universal caps replace what used to be a hand-written dependency table.
Nothing grows more than `HOLGURA` (2) past its blood supply, because new
tissue has to be fed. Supply is the capillary bed's irrigation plus the part's
own, if it has vessels; and nothing grows more than `HOLGURA` past the
hardness of its own bone, because something has to carry it. Both are ratios
between two readings, not a number the body is not allowed to pass. Both emerge from
one rule each and apply to every part. A cap stops growth at the stage it
allows and never below 0: it does not shrink anything.

## Digits

Each finger and each toe is a part of its own (`pulgar`, `indice`, `mayor`,
`anular`, `menique`, `gordo`, `dedo2`…`dedo5`), paired, with its own `med` and
its own `esc`. The five fingers' scales sum to roughly the one group slot they
replaced (0.38 against 0.35), so a job that asks for all five costs what it
always did, while a job that asks for one costs a quarter. Cartilage digits
have no vessels of their own, so a size job on one is pinned at `HOLGURA` above
the capillary bed until the protocol brings irrigation with it — which is the
line between a small job and a real one.

## The subject

A subject is a body before it is a set of multipliers. `nuevoFisico` draws sex,
age, height (≈174/161 cm, σ 7.2), build (σ 8.5%) and adiposity (σ 26%), and
every measurement follows from them:

```
med(part) = base · (altura/170)^alt · contextura^con · adiposo^gra · sexo · e^N(0,sd) · edad
```

with `alt`, `con`, `gra`, `sex` and `sd` per part in `SIGUE` — spine 0.90 on
height, abdomen 0.85 on build and 0.55 on fat, eye 0.05 on anything, tongue the
widest individual spread (13%). Weight comes out of height, build and fat.

The three multipliers the engine uses are derived from that body rather than
drawn: sensitivity falls with age and size, nutrition rises with what they have
to build with, fragility rises with age. Each organ's reserve is its own
measured size against the reference, aged, and cut by whatever the subject
already carries (`ANTECEDENTES`, ten of them, each naming the organs it costs).

`enReal(id, prop, magnitude, subject)` reads against that subject's own
measurement; without a subject it quotes the reference body, which is the
average of everything with no history — what the vademecum, the dosimetry and a
contract's wording are written in.

## Whole-body readings

Five figures are derived from the parts and stored nowhere: strength,
dexterity, mobility, endurance and conspicuousness. They cannot be set
directly. They are what a client reads, and what tells the player whether a
treatment added capability or took it away.

- **Dexterity**: finger length ×0.7 per stage (longer adds, shorter takes),
  mobility ×0.6 and sensitivity ×0.4 of hands and fingers, minus 0.4 per stage
  of hand size in either direction. The sum is halved.
- **Strength**: `fuerza` plus 0.35 of `tamano`, weighted by how much of each
  part is muscle.
- **Mobility**: limb mobility, minus bulk past +1 (×0.5), shortening (×0.35)
  and soft bone (×0.4).

## What the report keeps

For every part and property: the signal after the subject's own response and
any potentiator (`pide`), the scaffold after nutrition (`material`), and which
reagent delivered each UR (`s.fuente`). A stage is `min(pide, material)` against
the thresholds when the change needs scaffold, and `pide` alone when it does
not. Both totals are linear in dose, and scaffold is linear in its share of the
mix, which is what lets the physiologist compute an adjustment (`ajustar()`).


## What the catalogue quotes

The vademecum reports, for each reagent on each part and property, how much
one standard dose delivers, in UR. That figure is produced by running the
engine — one dose of the reagent alone, guided into that part, at the middle
of its own pH window — and not by a formula written alongside it. The two
cannot drift apart, and a test asserts that the figures differ across
reagents, which is what caught the readout bug this replaced: it printed the
axis direction multiplied by a normalised share, so almost everything came out
as a flat 1.00 and the per-axis weight was silently discarded.
