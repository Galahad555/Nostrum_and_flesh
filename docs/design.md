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

- **Content for free.** A pH error produces an uncatalogued by-product with an
  inverted mechanism. Nobody wrote that compound; it has a lot number and the
  player has to find out what it does.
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
