# Design notes

## What the game is

You run the laboratory of a private human-adaptation contractor. A client
needs divers who can work at three hundred metres, or a bone degeneration
reversed, or endurance that will not show up on a panel. You build the
compound, choose the subject, administer it, and read thirty days of
consequences.

The tone is a legitimate contractor with its paperwork in order and a client
list that is not always. Nobody in the game calls themselves a villain: there
are file numbers, incident reports and an acceptable casualty figure. The
discomfort comes from bureaucratic language applied to what you are doing, not
from graphic content.

### Why there are no animal hybrids

Animal DNA is one source of traits, not the premise. A marmot gene grants cold
tolerance, not ears. Transformation runs toward the adapted human — more
myoglobin, thicker skin, longer fingers, a spleen that stores twice the red
cells. That keeps the biology plausible and gives every change a real
physiological cost, which is where the difficulty lives.

## The central bet

Compounds are not authored. The model computes them. This buys three things:

- **Content for free.** A dose that reaches the wrong tissue changes the wrong
  part. Nobody wrote that side effect; it falls out of what the part is made of.
- **Problems nobody designed.** Some protocols turn out to be impossible to
  titrate. That was discovered by brute-forcing the dose space, not decided.
- **Progression without an unlock tree.** The player does not unlock compounds,
  they learn properties. What grows across a campaign is the laboratory's
  knowledge.

## Loop

1. Read the contract and its clauses.
2. Build a compound at the bench: vehicle, guide, active load, modulators.
3. Run it on tissue culture — two days, a fraction of the cost, no subject
   consumed. Iterate here.
4. Source a subject, apply the protocol, lose thirty days.
5. Read the monitor day by day. Deliver or retry.

Step 3 exists because trial and error is how the model is learned, and
learning should not be what bankrupts you. Commitment is what costs.

## Contracts

A contract is a target plus a list of independent clauses. Difficulty is how
many clauses apply, not how exotic the request is: the first contract and the
fourth ask for nearly the same change and are solved completely differently.

Ten clause types compose freely — exact stage, minimum stage, forbid one
trait, forbid everything else, tolerate specific side effects, deadline,
maximum organ load, no crisis, undetectable on a panel, must be reversible.

## Subjects

Subjects are a resource with provenance: paid volunteer, clinic referral,
supplied by the client, no paperwork. Price buys information. A volunteer with
a complete history lets you plan; an undocumented subject is cheap and will
surprise you. Each carries their own sensitivity, organ fragility, nutrition
and reserve, which is why the tissue assay is a guide rather than an answer.

## Economy and time

The calendar is real: the clinic opens on 4 March 2030 and every protocol
costs days. Rent and salaries land on the first of each month whether or not
there was work, which is what stops the player from researching quietly for a
season. Contracts expire on a date.

Four staff roles, one of each at most, each with a salary and a single clear
effect: chemist (cheaper materials), physiologist (better subject files),
physician (more reserve), administrator (lower overheads).

## Interface

The fiction is that you are using the company's internal system, not playing a
game: forms, tables, files, reports. The monitor is the heart of it — a full
read-out of the subject on any day, scrubbable forward and back, with five
tabs covering vitals, tissues, traits, compound and the daily log.

Almost no art is required. The only graphic is a body map whose regions light
up by exposure. Everything else is data presented as documents, which is also
what makes the tone work: a line reporting that the subject asked how much
longer does more than an illustration would.

## Open threads

- **Standing versus expiring orders.** Today a regulator's order stays pending
  and is filled as material arrives, so a trait can advance after the drug has
  cleared. The alternative — orders expire daily — would force the player to
  synchronise signal and material in time by matching half-lives. More
  interesting, not yet implemented.
- **Knowledge as progression.** Reagent properties are currently all visible.
  The intended system has them start unknown, revealed by assays that return
  narrowing ranges, or by inference from treatments already run.
- **Two reputations.** Commercial trust and regulatory scrutiny, moving in the
  same direction when the money is good.
- **Procedural contracts.** The clause system already composes; generating
  contracts from it is a small step.
- **Translation.** Player-facing strings live in `src/data/` and `src/ui/` but
  are not extracted. Pulling them into a locale map is the next step.

## Setting and look

The game is set in **2030**. The interface is deliberately not a game HUD: it is
the lab-management software a small clinic would be stuck with, rendered in
pixel art on purpose — paper and office grey, window title bars, bevelled
buttons, a pixel typeface, and a phone-shaped column on desktop. Everything
visual lives in `src/ui/styles.css` as CSS variables (`:root`) plus one theme
block at the end, so re-skinning does not touch game code.

Saves from the first prototype (which started in 1987) are shifted to 2030 on load.

## What shipped beyond the first stage

Everything in this document is now in the game, with three deliberate
departures from the plan above.

**Seventeen compartments, not fourteen.** Two traits cannot share a
compartment and a mechanism: that pair is the address the engine reads, so a
duplicate would make them indistinguishable. Skeletal muscle therefore splits
into section, fast motor unit, slow motor unit and myocardium, and the dermis
into skin and pigment layer. A test enforces the rule.

**Eighteen traits, not nineteen.** Accelerated healing had nowhere to live
that was not a forced compartment, so it was dropped rather than faked.

**The altitude contract was retuned.** Erythrocytosis needs iron now, and iron
accumulates with a 55-hour half-life, so the old integrity cap of 55 was
unreachable by any protocol. It is 65, and the deadline moved from 20 days to
22.

The engine is resumable: `tratar(..., opc)` carries hour, concentrations and
circulating protector between calls and stops after `opc.hasta`. A test runs
the same protocol whole and day by day and asserts the two are identical to
within 1e-9, because that equivalence is the only thing making mid-treatment
decisions safe.

## The tissue assay

It costs two days of calendar and reports thirty days of tissue, which reads
as a bug until the game says why: the bioreactor runs accelerated. That is
the whole reason the assay is worth having, so it is stated at the top of
every assay report rather than left for the player to rationalise.

What stops it being a free oracle is what a dish honestly cannot know. The
culture holds one part — whichever the protocol was aimed at — so it reports
nothing about what the dose does to the rest of the body. And it has no
organs, so it reports no load, no crises and no symptoms. Both of those are
exactly the risks that make committing a real subject a decision.

A cultures technician sets up a perfused chip with miniature organ modules,
which restores the load estimate. That is the clearest thing any of the six
staff roles buys, and the reason to hire one early.

## The handset, and time that runs for everyone

Until now a protocol swallowed thirty days whole: you pressed a button and the
calendar jumped a month with nothing else possible inside it. That is not what a
laboratory looks like, and it made the bench a queue of one.

**Time advances one day at a time.** `avanzarDia()` moves the calendar a single
day and steps every run in flight inside it. `avanzarHasta()` keeps going until
something wants the player: a decision, a finished run, a month's rent.

**A run is a record, not a call stack.** `G.corridas` holds every protocol in
flight — `{id, tipo, s, partes, ph, via, dias, dosis, guia, sel, total, opc,
contrato}`. The resumable engine already supported this: `tratar` takes
`opc.estado` and `opc.hasta` and advances exactly one day, so a run can be
stepped, saved, reloaded and stepped again. `tests/runs.test.js` pins that a
stepped run lands where a whole run lands, and that two runs stepped alternately
do not leak into each other.

**A dish runs accelerated; a person does not.** A culture advances
`CICLOS_DIA` (15) cycles per calendar day, so its thirty **cycles** fit inside
the two calendar days the assay always claimed. The report says *cycle*, never
*day*, because a cycle is about an hour and a half in the reactor. A person
advances one day per day.

**Capacity is the real limit.** `G.bancadas` (2 at the start) and `G.camillas`
(1) decide how much can run at once, and both are bought in the office. A
subject already on a table cannot start a second protocol.

**Decisions stop one run, not the clock's owner.** When an event fires, that run
holds and the day cannot advance until the player answers it — everything else
stays where it is. The badge on Corridas is the only thing that nags.

### The PDA

The interface is a company handset. The home screen is a desktop of app icons
over default graph-paper wallpaper; each screen of the game is an app, and the
dock holds a home button and nothing else.

The fiction is load-bearing. The outfit is a black-market one, so the handset is
issued *instead* of a trail: no signal, no messaging, no going to the lab. It has
exactly two services of its own — **Correo**, which carries the welcome, the
results and the inspections, and **Transferencias**, which carries the opening
capital and every movement since. The first message you ever read hands you
$250.000 and tells you it is capital, not salary.

### The opening economy

| | antes | ahora |
|---|---|---|
| capital inicial | 2.000.000 | 250.000 |
| alquiler | 120.000/mes | 60.000/mes |

A level I contract pays 180.000–250.000 against a 14.000 formula and a
28.000–95.000 subject, so the first delivery is the first real money. Four
salaries come to 182.000 a month against a 250.000 runway, which is why nothing
else had to be done to stop the player hiring everyone on day one.

## Playing it on a phone: the second pass on the handset

Written before the code, after playing the previous build end to end at 390 px.

**One word per thing.** A *corrida* meant nothing to a player: it is a
**prueba**. A contract is an **encargo**; **expediente** is only the heat score
(it used to be both). *Transferencias* is **Cuenta**. Report tabs are
Registro, Cuerpo, Medidas, Capacidades, Órganos, Sustancias.

**Every test in one place.** *Pruebas* lists everything in flight, the free
places, and everything finished; each row opens its report. The report is not
an app any more, it is what a test looks like from inside, and it carries a
switcher with every test in flight. The home screen shows the same rows.

**Nothing opens by itself.** Launching a test takes you to the list with the
new one marked, not into a report. A test finishing raises a badge and a mail,
never a screen. A decision card answers for its own test, never for whichever
one happens to be first.

**Registro is the first tab**, because "what happened" is the first question.
The verdict sits on top of it, then the log grouped by day, one tagged line per
event. Twelve parts short of material on the same day are one line, not twelve.
The day scrubber belongs to the other tabs: the log is already every day.

**No sideways scrolling, and little of the other kind.** Tabs are a grid that
always fits. The bench is four steps (Dónde, Mezcla, Pauta, Probar) instead of
one page seven screens long; the office is four tabs. Time controls live in
the dock, so passing a day never needs a scroll. `100vh` is divided by the body
zoom, otherwise every screen scrolls over nothing.

**Sliders do not redraw the screen they are on.** Replacing the input under a
finger ends the drag after one step. `oninput` patches labels; `onchange`
redraws.

**Type has to survive numbers.** Pixelify Sans draws 5 like S, 2 like Z and B
like G. The interface is VT323 (text) and Jersey 10 (bold): still pixel type,
but $250.000 reads as $250.000.

**A report is a snapshot.** A finished test keeps its own copy of the subject,
so treating the same person again does not rewrite the previous report. Saves
drop the per-hour detail nobody reads, contracts are stored as clause names
plus arguments and rebuilt on load, and the free laboratory parks the campaign
instead of erasing it.

## The report is a story, not a dump

Written before the code. The owner on the previous version: day 0 alone was
full of messages, and none of it said what had happened.

*Registro* answers four questions, oldest first: how it was given (one line,
not one per dose), what moved in the part being treated, what went wrong
(a brake on that part, an organ complaining, a crisis, a decision), and how it
ended. Rules:

- Only the treated part, and those the contract names, get their own lines.
  Everything else that moved is one *Colateral* line.
- An organ speaks twice at most: when it starts and at its worst.
- A crisis, a death or a decision is never left out.
- If nothing moved, the last line says why.
- Everything the engine wrote stays one tap away, under *Ver cada detalle*.
- A dish never mentions a part that was not in it.

`relato()` in `src/game/report.js` is the whole of it, and a test caps its length.

## Formulas

A formula is the whole protocol: reagents, pH, route, target, guide, doses.
It is saved from the bench or from the report of any test, loaded back into
the bench, and replaced by saving under the same name. One that needs a reagent
the lab cannot get says which, and cannot be loaded. Formulas worked out in the
free laboratory come back with you.

## The report has the numbers

Written before the code. The owner: "it says scaffold is missing, but how do I
know how much? I have no idea how much I am even giving."

The engine already compared signal and material in the same unit (UR) and then
threw the comparison away. Now it is on screen, for a dish and for a person
alike — a lab with someone wired up would have it, and hiding it would only
make the player guess.

- **Medidas** opens with a balance per property pushed on the treated part:
  signal received, scaffold received, how much of the signal it covers, the
  four thresholds, and what is missing for the next stage. Everything else the
  dose reached is a table below, including what moved nothing.
- **Registro** says it in one line, and only when the shortage cost a stage.
- **Mesa › Probar** shows the same two totals before paying, for an average
  subject. It gives amounts, never the stage: dosimetry is shown, outcomes are
  not.
- **The physiologist** turns the gap into a formula: which dose and how much
  scaffold reach the next stage on that same subject. The numbers are free;
  the arithmetic done for you is what you hire.

## Readings that make sense

Dexterity used to fall when a finger got longer *or* shorter. Longer fingers
now add and shorter ones take away: that is what every client with short
fingers is paying for. An oversized hand still gets in the way. In the same
spirit, a bigger muscle adds some strength and a smaller one takes it, and a
shortened limb costs mobility.

### Every change has a cause you can open

The owner, about a finger treatment that also strengthened the tongue: "I don't
understand why, and specifically why the tongue." The engine now keeps which
reagent delivered each UR. Any changed part, on the map, in the list or in the
table, opens a sheet that answers three things: which reagents did it and how
much each, what this part is made of that they look for, and why *this* part
moved when others did not (a small part needs fewer UR per stage). It closes
with what would have avoided it. All of it is read off the model; there is no
text about tongues anywhere.

## What is holding it back

Written before the code. The owner aimed a growth formula at the tongue with a
vasodilator in it: irrigation of the tongue reached +4 and the report still said
it lacked blood. The model only looked at the body's capillary bed, so the
better the aim, the worse the result.

- **Blood** that feeds a part is the capillary bed *plus* the part's own
  irrigation, in both directions. Parts with no vessels of their own (cartilage,
  the eye, skin) live off the capillary bed alone, and the report says so.
- A ceiling stops growth. It never shrinks a part.
- **The limits table.** Every balance can list each ceiling (signal, scaffold,
  blood, bone), the stage each one allows, and what it is made of. The lowest
  one is the result. It then says what would raise it.
- The table is always there in the free laboratory, both in the report and on
  the bench before running. In the campaign it takes a physiologist; without
  one the report still names the brake.
- **It checks itself.** If the ceilings do not add up to the stage on record,
  the report says so instead of sounding sure.
- A brake is news only while it is still braking.
- A decision that adds a reagent is not offered when there are no doses left
  to carry it.

## Real measurements

The owner: "it says stages, but you don't know how much that really is." Every
part that can change size carries one clinical measurement, taken the way it is
taken in a consulting room: a length where there is one to measure, a tape
around the limb where there is muscle, an ultrasound for the organs, a skinfold
caliper for fat. Never a weight: nobody knows what an organ weighs without
taking it out. The base is the same for every subject. One stage of size is 6% of it, the same step the
size index always had, so stage and centimetres can never disagree.

Everything that is not size reads as a percentage of normal, except irrigation,
which already had a unit (capillaries per mm²).

The balance opens with before, after and difference; the ladder says what each
stage is worth; the log, the list of tests, the body tab, the vademecum and the
contract that asks for a size all carry it.

## No ceiling, and no stages that are not there

Written before the code. The owner: "who decides how much a tongue can measure
at most? If there is a hard-coded maximum, the model is wrong again. There
should be no maximum and no minimum hard-coded — maybe stages are not well
thought out either and should have decimals, or maybe instead of stages it
should just be the measurements."

He is right, and the ceiling was never a physical statement. `UMBRAL` was four
numbers in an array and `-4..+4` was the range those four numbers happened to
describe; nothing in the body said why a tongue stops at +24%.

- **The threshold is a curve, not a list.** `UMBRAL(e) = U1 · e^EXP_ET`, with
  `U1` 55 UR and `EXP_ET` 1.45, which reproduces the four old thresholds
  (55 · 1^1.45 = 55, 2 → 150, 3 → 270, 4 → 410) and keeps going. Growth gets
  dearer the further it goes, which is the honest shape, instead of stopping.
- **Magnitude is continuous.** `etapaDe` inverts that curve, so a part sits at
  +2.4 or −0.7, not at an integer. Nothing clamps it. The old integers are
  still what the curve returns at whole numbers, so every quoted figure
  survives.
- **The measurement leads.** Everything the player reads is the real
  measurement; the magnitude is the technical number beside it, with one
  decimal. "Etapa 4" was never the point, +24% was.
- **What stops growth is the body.** Material, blood, the bone that carries it,
  and now what it costs to hold: a part kept away from its normal size burns
  the organs every day it stays there (`MANTENER`, proportional to magnitude ^
  `MANT_EXP`). Pushing a tongue to +60% is not forbidden, it is a protocol that
  needs scaffold, capillary bed, bone and a great deal of protector, and it
  will kill a subject who cannot carry it. That is the trade-off he asked for.
- **Measurable, not visible.** With a continuous magnitude every part gets some
  small number, so a question that used to be "is it non-zero" is now "is it
  measurable": `MEDIBLE` (0.5, around 3% of a part) is what a clinic can read,
  and that is what clauses, side-effect lists and conspicuousness count.

## Every subject is a different body

Written before the code. The owner: "not everyone has the same tongue, that
measures the same sticking out of their mouth, nor anything else. Same with the
bones or the organs. Obviously a bigger, heavier person is going to have other
things that go together — bigger organs maybe — than a younger one, or a woman.
Height, all of that. Make the subject models better and more realistic:
different weights, nutrition that has to do with other things, the strength
they already come with, the sensitivity they already have for different
reasons, they can already have heart problems, liver, lung, whatever."

A subject used to be the reference body with three loose multipliers bolted on.
The same 4.5 cm tongue and the same 15 cm liver for everybody, and a
sensitivity drawn out of a hat for no reason.

- **A subject is a physique first** (`src/data/physique.js`): sex, age, height,
  build and how much fat they carry. Everything else is derived from those.
- **Every measurement follows the physique as much as that part really does.**
  `SIGUE` says it per part: the spine almost entirely with height, a thigh's
  girth mostly with build and fat, the organs with both, an eye with nothing at
  all. What is left is that person's own variation — widest on the tongue,
  which is exactly the case he raised. Nothing is independent of anything it
  should not be independent of.
- **The three multipliers are now consequences.** Sensitivity falls with age
  and with body size, nutrition comes from what they have to build with,
  fragility rises with age and with what they are carrying. A frail subject is
  frail for a reason that is written on their file.
- **Organ reserve is the organ's own size.** A big liver filters more, an aged
  one filters less, and a history cuts into the organ it names.
- **They can already be broken.** `ANTECEDENTES`: fatty liver, hypertension,
  arrhythmia, a single kidney, years of smoking, anaemia, neuropathy, diabetes,
  an old hepatitis, malnutrition. Each one says which organ holds less and how
  the subject answers a dose. Older candidates carry more of them.
- **The file is what you paid for.** A complete record names the history; a
  cheap one says there is something and not what; no papers say nothing, and
  you find out by treating them.
- **A reading is always against their own body.** `enReal` takes the subject:
  two stages of size is 12% of *their* tongue, so the same protocol reads as
  different centimetres on different people. The reference body (`patron`) is
  the average of all of it, with no history, which is what the vademecum, the
  dosimetry and a contract's wording are quoted against — so the figures the
  game promises stay true while no two subjects are alike.

## A finger is a finger

The owner: "the fingers and the toes are several, and you have to be able to
have the index and the thumb and each one apart. Maybe the same with the teeth,
but I don't know if that specifically would be much."

`dedosmano` was one slot meaning five fingers, which made "lengthen his index
finger" unaskable and "lengthen his little finger" the same job as lengthening
all five.

- **Ten digits on the hands, ten on the feet**, each its own part with its own
  length (thumb 6.0, index 7.5, middle 8.0, ring 7.4, little 5.8; hallux 5.0
  down to 2.3 cm) and its own scale. A little finger moves with less signal
  than a thumb, and the five together cost about what the old group cost, so
  the economy did not shift — but treating *one* of them is now a quarter of
  the work, which is exactly what a small job should be.
- **Teeth as one part**, measured at the incisors in millimetres. Thirty-two
  separate slots would be thirty-two slots for a distinction nobody has asked
  for yet; one part makes filing or lengthening them askable today.
- 54 slots, so **a systemic dose now touches thirty-odd parts**. Two places had
  to learn to group: the Registro tells a family that moved together as one
  line ("los dedos del pie, tamaño +1.3"), and the report's "otras piezas"
  preview shows one row per family with the count, while *Ver las N* still
  lists every slot one by one.
- The save had to learn it too: the treated part keeps its arithmetic for every
  day, every other part keeps it for the last day only, and a past day keeps
  only the readings a clinic could have taken that day.

## Four things that were in the way

From the owner, playing it: the dock looked wrong on a desktop screen, a sheet
gave no sign of where it ended, the magnitude ladder still said "±1" without
saying ±1 of what, and the glass was a fight.

- **The dock is the bottom of the handset.** On a wide screen the device is
  drawn as an object, and the dock used to float below the frame as a separate
  box with daylight between the two. It now sits flush at the bottom with the
  frame's own side rings carried around it, and it carries the current app's
  name on the right so the bar is not an empty shelf with one button.
- **A sheet ends with a way out.** Every sheet now closes with a dashed rule
  and a *Cerrar* button, so the bottom of the box is never in doubt, and the
  panel shows "▼ hay más abajo" only while there actually is — it appears when
  the content overflows and goes away at the end of the scroll. On a wide
  screen the sheet stops above the dock with a visible bottom edge instead of
  bleeding off the window.
- **"±1" was a number without a noun.** The ladder reads *1 paso*, *2 pasos*,
  *4 pasos o más*, with the sign explained on its own line: + bigger, − smaller.
- **The glass.** On the shelf a reagent has one button, `Agregar`, which puts
  it in at one part: tapping `+` used to drop it in at 0.1 and make the row
  jump to the top of the screen, which is a strange way to say "I want this".
  In the glass each row keeps its stepper and gains a cross, because taking
  something out by pressing `−` nine times is a chore, and the glass has
  *Vaciar el vaso* with *Deshacer*, so starting over costs one tap and
  regretting it costs one more.

## The player never reads a magnitude

The owner, one message after the ladder was relabelled in *pasos*: "pasos de
qué? si ya no usamos pasos". He is right, and the ceiling change had been left
half done: the model went continuous and the measurement was declared to lead,
but the internal unit was still printed everywhere next to it.

A step is 6% of a part for size, 5% for hardness, 9% for strength — an
internal quantum with no meaning outside the engine. So it is gone from the
screen entirely. What is left is what a person already has:

- **A size is its measurement**: `5.6 cm`, `11.8 mm`, with the share of normal
  in brackets when both help.
- **Everything else is the share of normal**: `+15%` of hardness, `-36%` of
  strength, `121 cap/mm²` of irrigation where the property has a unit.
- **`pct` and `lee` in `body.js` are the only two ways to print one**, and
  `sigEt` — which printed `+2.4` — is deleted, so it cannot come back by
  habit.
- **Contracts ask in measurements too**: "Llevar el largo del dedo meñique
  izquierdo a 6.5 cm (+12%) o más", "Subir la dureza de la piel un 15% o más".
  Which meant the parts needed grammatical gender (`art`, `elArt`), and the
  measurement labels needed a short form, because "el largo fuera de la boca
  de la lengua" is not a sentence anybody writes.
- The ladder of what shows reads **6% · 12% · 18% · 24% o más** instead of
  ±1 to ±4.

The word survives in `docs/missions.md` and in the code, where it is the unit
the arithmetic is done in. It does not survive anywhere the player can see.

## Tidying, with a net

The owner, after a one-line change took an hour: make the code simpler so that
future changes are not like this.

The diagnosis was not the model. It was that single ideas were spelled out by
hand in many places at once — the `"slot|prop"` key in thirty-two, the lowercase
name of a part in eighty, a labelled row in fifty-eight. Any change to one of
those ideas was a change to every copy of it.

So: `tools/domsnap.py` first (twenty-one screens, HTML kept and diffed, so a
refactor has to prove it changed nothing), then one idea at a time, checking
after each. `partes`/`slotDe`/`propDe`/`clave` for the key, `nomPieza`/
`nomCorto`/`nomProp` for names, `kv`/`card`/`leyenda` for the shapes a screen
is built from, `figure.js` and `balance.js` split out of the report and
`vademecum.js` out of the bench, and a table in CLAUDE.md that says where each
kind of change goes. Twenty-one screens identical, 59 tests, 32 taps.

## The opening and the home scene

The campaign has to be visible before the first tap. One bold element, pixel-art
scenes; everything else keeps the office-software look.

- **Opening** (once per save): Detroit skyline, the basement, Ray's first mail
  and the player's name. Three screens, skippable.
- **Home**: a scene of the laboratory that changes with the tier, the tier name
  and date over it, the next milestone with a bar, and the latest mail.
- **Old saves** keep everything, so they would see no change: the opening offers
  them to start the campaign (which erases the save, after saying so) or to
  carry on. The home scene keeps that offer available.
- Scenes are generated from rectangles in `ui/scene.js`: no image files, no
  randomness, and motion only on one light, off under reduced motion.

## Rewards beyond things to buy

A milestone can now give more than reagents, bancadas and camillas:

- **Contactos**: one more job on the board (`contactos`, added to the offer count).
- **Plantel**: one more seat for staff (`plantel`, added to the tier's seats).
- **Aporte**: a one-time sum into the caja, booked in the ledger (`caja`).

They are spread over existing milestones (primer cliente, clientela, caja fuerte,
tener nombre, volumen, trayectoria, cima). Each one is listed on the Laboratorio
screen in words, so a player can see why an install is worth it.

Not yet done, proposed: a bigger lab that shows more of the report at once, and
information rewards (a clinical file on each subject, the market price of each reagent).

## The handset: boot splash and Turno

Two first steps of `dev/design/progresion-v2.md`.

- **Arranque.** A console-style AdaptOS screen (BIOS lines, a Windows 98 style
  progress bar, a monospace system font) runs once per tab (`sessionStorage`). It
  never closes by itself: the first tap prints everything, the second goes in.
- **Turno.** The day's one screen, the app with the new icon. Its blocks, top to
  bottom: *Para decidir* (open runs that wait for the player), *Gente* (the plantel,
  with each person's role and level), *Equipo* (bancadas and camillas free of the
  total), *Mañana* (days until the rent), and *Cerrar el día* / *Cerrar varios
  días*, which call `avanzarDia()` and `avanzarHasta()`. The day controls stay in the
  dock for now; moving them here is a later step.
- The home grid moves to five columns so nine apps fit without scrolling on a phone.

## Steps 3, 5 and 7 of the second pass

- **Cierre de entrega** (step 3): after a delivery, a sheet shows what it paid,
  the cash, the deliveries made, and the next milestone with its bar. The
  laboratory screen draws the room: one tile per milestone, lit when installed.
- **Cuaderno** (step 5, campaign only, first part): each finished culture counts
  the reagents it used, shown in Laboratorio. It gates nothing yet: the
  vademecum still shows everything, so the notebook as planned is not done.
- **Novedades** (step 7): every Monday one news item lands in Correo. It does one
  thing: a control in the neighbourhood (+4 expediente), a supplier cut off for two
  weeks (that reagent is missing from the shelf), a data sale to Helix (+$40.000),
  or a quiet week. A cut never takes a reagent that the opening job, the
  active contract or an offer on the board cannot do without. The week count lives in the campaign state.
- Not done yet: steps 4 (employees with turns, tiredness and loyalty), 6 (clientes
  fijos) and 8 (Series and Sucursales). They change the run engine and the economy,
  so they need their own design pass and a balance check.

## Staff shifts (step 4, the small version)

The core of the plan's employees and nothing else: a person can be given a
shift, a shift takes days and tires them, and it pays out something visible.

- **One shift per role**, one tap from Turno. It takes days, costs tiredness and
  does one thing when it ends:

  | Role | Shift | Days | Tires | Gives |
  |---|---|---|---|---|
  | Technician | tissue for outside | 2 | 2 | $6,000 |
  | Chemist | batch for outside | 2 | 2 | $9,000 |
  | Doctor | night duty elsewhere | 2 | 3 | $11,000 |
  | Physiologist | private consultation | 2 | 2 | +1 prestige |
  | Admin | look for other clients | 1 | 1 | a fresh board of offers |
  | Fixer | make calls | 2 | 3 | −3 expediente |

- **Tiredness** goes 0 to 5. Starting a shift adds its cost; a shift that would
  pass 5 cannot be given. An idle day takes 1 off. Words: *entero*, *cansado*,
  *al límite*.
- The quirks that already change how long actions take apply to shifts too.
- **Closing several days stops** when a shift ends, so nobody idles unnoticed.
- **Firing someone who worked a shift this month pays their month.** Otherwise
  hiring after the 1st and firing before the next one would be free labour.
- Left out on purpose: candidates to choose from, loyalty, requests, quitting,
  specialities, repeating shifts.

## The Registro is a measurement notebook

It is written, in the fiction, by whoever measured: the player, or the culture
technician. It records what was seen each cycle. It does not explain or advise.

- **One entry per cycle that changed**: the dose taken, the measurement with its
  difference, and what can be seen or felt. Quiet cycles are left out.
- **It reads like plain text**: "Ciclo 3:" once, its lines hung beside it. No
  boxes and no rules between cycles.
- **Signs, not causes.** A pale growth front hints at too little blood; working
  that out is the game. The technician also writes the share next to the size.
- **The physiologist adds a note at the end** with the cause, in the sentences
  the limits table already uses. Without her there is no note.
- **Surprises are entered in the cycle they become readable**, not in a heap.
- **What was written stays.** A later day only adds rows.

**Growth takes time.** Each cycle a property covers `RITMO` (15%) of the distance
to what that day's signal, material and ceilings allow, and closes the gap when
it is under 0.1. Final results after 30 cycles stay practically the same; what
changes is that there is something to measure for about twenty of them. A
delivery date only counts steps of 0.2 or more: the tail of a settling body does
not make a job late.

## The phone's back button

Back closes the open sheet, then returns to the screen (or bench step) that was
behind this one, and leaves the game only from the home screen. Going to a
screen that is already behind you counts as going back to it. Tabs inside a
screen are not levels.

## A protector covers its own organs

Each protector lists what it shields; a mix that punishes the heart is not
helped by a liver herb. Coverage arrives with the campaign, and gaps are part of
the difficulty: the basement has liver and kidney only, so early heart, nerve
and immune load is handled by splitting doses. Turmeric (heart, immune) comes
with the circulation pack, allopurinol (kidney) with the nerve pack,
dexamethasone (nervous) and deferoxamine (heart, liver) later. The mid-run "add
a protector" choice offers one that covers the organ in trouble, and is not
offered when there is none.

## The shelf is sorted by what you want to do

A chemist looks for "something that adds strength", not for where a bottle was
filed. The effect sections are read off `ejes`, so a reagent stands in every
section it moves (testosterone under size and under strength). Inside a section
the ones that raise come first and the ones that lower after, each group ordered
by how much it gives the chosen part. Scaffolds, enhancers, protectors and
vehicles keep their own sections.

## Copying a whole test

A button under every report, "Copiar todo el ensayo", puts the job, the mix
and schedule, the notebook, measurements, limits, organ loads, every log line
and the lab's standing on the clipboard as plain text. It is for reporting
problems. It ends with the raw state as JSON, the one place internal units
leave the game. Where the page may not write the clipboard, the text is shown
selected in a sheet.

## Silencing repeat decisions

A systemic dose touches many parts, and each one that starts to show, or stops
growing, halted the run for a day. Those two decisions offer "carry on and do
not tell me again" for that run. Crises, organ load and pain always stop it.

## Mail is from people; everything else is a notification

Correo only carries what someone writes to you and that matters: the welcome,
story messages, the inspector, a death, the books in the red, an ending.
Everything the software itself has to say (accepted, paid, finished, a shift
over, a decision waiting, the week's news) is a notification: a banner that
goes away on its own, and the last few listed on the home screen. The mail
badge counts what arrived since Correo was last opened, so nothing has to be
tapped one by one.

## Stopping by hand

A running test has "Suspender acá" under its report, confirmed in a sheet. It
keeps what was achieved and judges the job on it, the same as suspending from a
decision.
