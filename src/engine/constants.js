/**
 * Tuning constants for organ load.
 *
 * CARGA_EXP above 1 is the single most important number in the game: it makes
 * damage grow faster than dose, so splitting a dose across more administrations
 * keeps the same effect at a fraction of the harm.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const CARGA_K=100, CARGA_EXP=1.40, RECUP_FIJA=.2, RECUP_PROP=.16;
