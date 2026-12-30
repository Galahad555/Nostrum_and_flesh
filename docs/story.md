# Writing the story

All story text is in `src/data/story.js`, in Argentine Spanish. Editing that file
is enough to change the plot; no code needs to change.

## The world

Detroit, 2030. An illegal human-adaptation lab that starts in a basement and can
end as a shell company. Names of people and places are in English. The player
has a chosen name (`{n}`) and no voice: everything arrives as mail.

## Characters

- **Ray Dolan**, broker. Brought the first client. Practical, dry, loyal while it pays.
- **Dr. Helen Marsh**, lost her licence. The conscience: people are not material.
- **Inspector Dana Keller**, follows the file. Formal ("usted"), patient, not a villain.
- **Helix Biosciences**, a company that wants the business. Cold, polite ("usted").
- **Operaciones**, the handset's own voice. Short facts.
- **Subjects** (`NOMBRES_SUJETO`) can come back, and can die.

## The arc

| Tier | Where | What the act is about |
|---|---|---|
| 0 | Sótano | The first money, and not killing anyone |
| 1 | Local | Volume, rent, the first names that matter |
| 2 | Clínica de fondo | Helen arrives, Keller notices |
| 3 | Laboratorio | Helix makes its offer |
| 4 | Red | Buy Helix or sink it |
| 5 | Corporación fantasma | Close the business |

## Rules

- A mail is `[sender, subject, body]`. Body 3 to 6 short lines, 500 characters at most.
- One to three mails per milestone. A milestone's key in `ESCENAS` never changes.
- Register: Rioplatense voseo, informal, not jokey. Keller and Helix use "usted".
- Never state what a compound does, a number, or the word "pasos": the model
  decides results, the story cannot promise them.
- No real people or companies.
- A mail must make sense whatever order the milestones of its tier were installed in.

## Arcs

- **Ray** goes from broker to the man who talks. He warns early ("no me hagas mentir"),
  notices Helix buying his clients, and in the basement ending is the first to talk.
- **Helen** asks for care with the subjects. Her warnings in the list of who is gone
  are answered by Ray in the same tier; she is the reason a clean ending is possible.
- **Keller** starts with a question about a basement ("ropa de quirófano") and ends
  as a raid. In the clean ending she finds nothing; in the red one she is moved away.
- **Helix** offers a courtesy, then a partnership, then a choice with no third option.
  The mail for that milestone works whichever side the player takes.

Every act pays off something sown earlier, and every ending names a thread above.

## Hooks (added after the first arc)

Every milestone now has up to three mails, so the story keeps moving between
acts instead of waiting for them:

- **Ray** adds the cost of the work: the incubator needs care, the "healthy" clients
  are not all healthy, and the price of quiet is set by someone else.
- **Helen** asks the player to write down each name before a job starts, so the
  player has a reason to read the subjects before the expediente does.
- **Keller** repeats the same kind of phrase: what the player does not do also counts.
- **Helix** gives a client list "to look at" and a reason to be afraid of it.

Beats that need code (a mail when a subject dies, a mail per tier change with a
choice in it) are proposals, not written yet. They go in `docs/design.md` first.

## The opening job

One job, always the same: `n0-menique`, the luthier's student.

1. **Bienvenida** (when it is offered): Ray says how the lab works in three steps
   (Mesa, cultivo, Encargos) and where the result shows (Pruebas), and wishes luck.
2. **Cierre** (when it is delivered): Ray says it was done well and that what
   comes next is more expensive, not harder, and points at the Laboratorio screen.

## Next jobs (proposal, not yet written)

The bank supplies the rest, so these are the only scripted ones:

- Job 2 and 3 stay in the bank, but Ray introduces a client each time, so the
  player meets the people behind the jobs before the first milestone.
- Each milestone closes with a mail that names the next one in plain words.
- The first subject to die gets a mail from Helen, the first time only.

These are for review before they are coded.
