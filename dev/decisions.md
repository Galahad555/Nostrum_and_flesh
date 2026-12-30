# Decisions

In the order they were made, with what was rejected. The point of this file is
that nothing here gets quietly undone by someone who did not know it was a
decision.

---

### The game is a management game, not a body-horror toy

It started from *Mutaries Corporation* (mutasheep, itch.io), where you test
compounds on subjects and watch them mutate. What is kept: the lab, the
subjects, the escalating orders. What is dropped: the cartoon transformations.
This one is realistic in register — 2030, a contractor, paperwork — and the
mutations are medical, not comic.

### The engine was built headless first, and played before it had a screen

Results were read as numbers and argued about before any interface existed.
Every interface decision since has been downstream of a model that already
worked. Reversing that order is how you get a pretty game with nothing in it.

### No compound has a scripted effect

A reagent declares affinity and axes; the engine works out what happens. The
alternative — a table of serum → outcome — was never on the table, because the
whole project is the deduction. Consequence: features that would require a
scripted outcome get redesigned, not added.

### Parts and properties replaced a trait catalogue

**This was a correction, not an improvement.** The first model had a list of
traits (lengthen the phalanges, thicken the cartilage) with each one authored.
That is wrong twice over: a trait that can go up and not down is not a model,
and a model that knows about fingers but not about the nose, the tongue or the
left arm is a list wearing a model's coat.

Now: 26 parts of 10 tissues, 37 slots, 6 properties, each running −4 to +4. A
part has a property if it is made of the right stuff. A reagent pushes axes.
Lengthening a finger and shortening a nose are one axis with opposite signs.

Invariants pinned by tests: every property of every part movable in both
directions by something in the catalogue; every growth has a scaffold to be
built from; taking a property down costs less signal than putting it up.

### Toxicity tracks the daily peak, not the average

`CARGA_EXP` = 1.40 on the peak, effect linear in the total. So four doses of
1.00 DP achieve what one dose of 4.00 DP achieves, for 58% of the damage. This
is the central trade-off of the game and the first thing every player finds.
Flattening the exponent would remove the reason to think.

### Reagents are compounds people have heard of

Adrenaline, cortisol, botulinum, testosterone, caffeine, nicotine, lidocaine,
capsaicin, EDTA, ginkgo, ginseng, valerian, milk thistle, turmeric. Invented
names made the catalogue unreadable and the pharmacology unguessable: a player
who knows roughly what adrenaline does has a foothold, which is the point.

### Everything on screen is labelled and in a unit

Four units: **UR** (structural change), **UTX** (organ load), **µg/mL**
(circulating now), **DP** (dose administered). An unlabelled number was the
single biggest source of confusion in testing — "señal 55, material 83" meant
nothing until both carried units and the hidden ×0.15 between them was removed.

Related: every term a newcomer would not know is a glossary chip, and the
projection panel deliberately shows *less* than it could. Showing the predicted
outcome removes the game.

### The interface is lab software, not a game

Office palette, paper and navy, forms and tables, pixel type embedded (Pixelify Sans at first; see the last entry). Pixel
art as an obvious style decision rather than a retro gesture. The first version
was a dark netrunner HUD and it made the fiction worse: this is paperwork with
consequences, and it should look like paperwork.

### The tissue assay had to stop lying

It charged two calendar days and returned a full thirty-day report with organ
load, crises and whole-body collateral — strictly better than using a person,
which made subjects pointless. Now the dish holds **one part and nothing
else**, has no organs unless a cultures technician's perfused chip is on staff,
and every assay report opens by saying the bioreactor runs accelerated.

### Time advances one day at a time, and runs happen in parallel

A protocol used to swallow thirty days whole, which meant the bench was a queue
of one and a month of game time passed with no decisions in it. Now
`avanzarDia()` steps every run in flight inside one calendar day. Two cultures
and a subject can be going at once; the limit is bancadas and camillas, which
are bought with money, not the clock.

A culture counts **cycles**, not days, at 15 per calendar day — calling them
days was the thing that made the accelerated reactor read as a cheat.

### The shell is a company handset

Not a metaphor laid on top: the outfit is illegal, so the device is issued
*instead of* a trail. No signal, no messaging, no going to the lab, no reason
for the player to ever leave the apartment. That buys the home screen, the mail
app that carries every notification, the transfers app that carries the money,
and the first message, which hands over $250.000 and explains the rules.

### The opening economy is small on purpose

$250.000 against a $60.000 rent, down from $2.000.000 against $120.000. A level
I contract pays $180.000–$250.000, so the first delivery is the first real
money. This also solved the employee problem without touching salaries: four
hires come to $182.000 a month, which is simply not affordable yet.

### Verification is three commands, not one

Model tests catch arithmetic. The click-through catches what they structurally
cannot — a sheet that closes when you tap inside it, a tab row that reflows
under your finger, a control hidden behind the dock. Both exist because each
class of bug shipped once.

### Pixelify Sans was replaced

It draws 5 like S, 2 like Z, 7 like a hook and B like G, in a game made of
numbers: $250.000 read as $2S0.000. VT323 for text and Jersey 10 for bold keep
the deliberate pixel look and can be read. Both are OFL and embedded.

### The report is not an app, and the log comes first

*Corridas* and *Informe* were two apps showing the same thing, and launching a
test threw you into the second one. Now *Pruebas* lists all of them, running
and finished, each opens its report, and the report opens on its log. The
owner's words: the log was last, unreadable, and the tabs had to be scrolled
sideways to be found.

### Finishing a test never moves you

Badges and mail say that something happened. The screen you are on stays.

### By-products were removed

They depended on two mechanisms that the parts-and-properties rewrite retired,
so they had silently stopped happening while the glossary still promised them.
The owner chose to drop them. A pH error costs potency and money, nothing else.

### Everything ships to `main`

`main` is what nostrum.qrpirane.com serves, so work that sits on a branch does
not exist for the owner. Verified work is pushed straight to `main`.

### The report hides nothing

Signal, scaffold, thresholds and which reagent delivered each UR are shown for
dishes and people, free. The owner could not tell whether a shortage was large
or small, nor why a finger treatment moved the tongue. What stays for sale is
the arithmetic: the physiologist turns the gap into an adjusted formula.

### Blood is local as well as general

Growth was capped by the capillary bed alone, so a vasodilator aimed at the
tongue raised the tongue's irrigation to +4 and freed nothing. Supply is now the
sum of both. Parts without vessels still depend on the capillary bed.

### Nothing is capped, because nothing in a body is

`-4..+4` was never a decision: `UMBRAL` had four entries and that was the
range four entries describe. The owner caught it — "if there is a hard-coded
maximum, the model is wrong again" — and he is right, so the threshold is a
curve that keeps going and the magnitude is continuous. Growing far is now a
protocol with a price: material, capillary bed, bone, and a daily maintenance
cost to the organs that grows faster than the change itself. The measurement
leads on screen and the magnitude rides along with one decimal, because +24%
was always the point and "etapa 4" never was.

### A subject is a body, not three multipliers

The owner again: not everyone has the same tongue, and the differences are not
independent — a bigger, heavier person has bigger organs, and that is *why*
their liver filters more. So the subject starts from a physique and everything
else is derived: measurements per part, each following height, build and fat as
much as that part really does; the response multipliers; the organ reserves;
and a history the file may or may not tell you about. The reference body stays
exactly the reference, because every figure the game quotes is written in it.

### Digits, and the order of these two changes

The owner asked for a mission bank and, a minute later, for the fingers to be
separate parts. Doing the bank first would have meant writing every job against
`dedos de la mano` and rewriting all of them, so the digits went in first: ten
on the hands, ten on the feet, teeth as a single part. The side effect is that
54 slots break any list that assumes a handful, which is why the Registro and
the report's preview now group a family that moved together.

### A net before a refactor

The owner: a change that simple should not take an hour. He was right, and the
reason was not the model — it was that one idea (how a magnitude is written)
lived inline in eleven files.

Before moving anything, `tools/domsnap.py` was written: it renders twenty-one
screens from one seeded game and keeps the HTML. A refactor that changes a
single character of what the player sees fails it. With that in place the
tidying was safe to do in one sitting, and every step was checked against it.

What changed: the `"slot|prop"` key is decoded in one place instead of
thirty-two; part and property names come from three helpers instead of eighty
inline `toLowerCase()` calls; `kv`/`card`/`leyenda` exist for new screens; the
two 500-line UI files are five files of under 400; and CLAUDE.md has a table
that answers "where do I change X". The engine's `tratar` was left where it
is, with a map of the day's phases at the top: it is the model's heart and the
tests cannot prove a rewrite of it is free.

## Campaign: claimable milestones

A milestone that is met still has to be installed from the Laboratorio app, for
a price, so money keeps mattering and unlocking is an act of the player. Only
jobs the current shelf can attempt are offered. Saves from before the campaign
keep everything unlocked. Section 16 of `dev/design/progresion-y-campana.md`
overrides the older plan in `docs/superpowers/plans/`.
