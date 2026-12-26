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

/** Potentiators: how much they can multiply a compartment's signal, and how
 *  fast they saturate. A potentiator alone still builds nothing. */
export const POT_MAX=0.75, POT_ESCALA=260;

/** Signal wasted by an ungated trait turns into load on the named organ. */
export const FUGA_CARGA=0.003;
