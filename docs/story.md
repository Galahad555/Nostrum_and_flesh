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
