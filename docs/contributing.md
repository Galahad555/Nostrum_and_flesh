# Contributing

## Running it

```
npm test          # 21 tests, no dependencies, under a second
npm run build     # → dist/index.html
```

Node 20 or newer. There is nothing to install.

## Rules of the house

**Engine changes need a test.** `tests/engine.test.js` pins the behaviours the
design rests on — dose splitting beating a single shot, scaffold capping
growth, by-products appearing on a pH error. If you change the maths, state
the new behaviour as a test first.

**Tuning must keep the campaign winnable.** `tests/campaign.test.js` plays
every contract with a plausible protocol and asserts it succeeds for at least
75% of randomly generated subjects. A balance change that breaks it has made
the game unfair, not harder. This has already happened once: raising the
toxicity curve left `MR-7730` with a load floor above what its own clause
allowed.

**No dependencies.** Not a build tool, not a framework, not a test runner. The
whole point is that the game is one file anyone can open in twenty years.

**Data is data.** A new reagent is an entry in `src/data/reagents.js` with
properties and no special-casing anywhere else. If a change needs an
`if (reagent === 'x')` in the engine, the model is missing a property.

## Layout

| Path | Holds |
| --- | --- |
| `src/data/` | Reagents, tissues, traits, routes, symptoms, glossary |
| `src/engine/` | Pure simulation. No DOM, no game state |
| `src/game/` | Contracts, clauses, economy, calendar, staff, saves |
| `src/ui/` | Screens. Reads game state, writes DOM |
| `build.mjs` | `ORDER` declares the concatenation order. A new file goes in it |

`src/engine/` must stay importable on its own — the tests do exactly that.

## Language

English for code, comments, commit messages and docs. Spanish for everything
the player reads. Keep player-facing strings in `src/data/` and `src/ui/`
rather than scattering them through the engine, so extracting them for
translation stays possible.
