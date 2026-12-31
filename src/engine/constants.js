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

/**
 * What it costs to hold a part away from its normal size.
 *
 * There is no ceiling on how far a part can be pushed. This is what takes its
 * place: every day a part sits off its baseline, keeping it there burns the
 * organs, and the cost grows faster than the deviation (MANT_EXP above 1). So
 * +2 is cheap to hold, +6 is a protocol built around protectors and a subject
 * who can carry it, and far enough out nobody survives the month. The brake is
 * the body, not a number in an array.
 */
export const MANTENER=0.55, MANT_EXP=1.8;

/** Who pays for it: the heart perfuses the extra tissue, the liver and the
 *  kidney handle its turnover. */
export const REPARTO_MANT = {corazon:.26, higado:.34, rinon:.26, inmune:.14};

/** What one part is, when a reagent goes into the glass from the shelf. */
export const PARTE_INICIAL=1.0;

/** Signal wasted by an ungated trait turns into load on the named organ. */
export const FUGA_CARGA=0.003;

/** Share of the way to its destination that a property covers in one cycle:
 *  the body does not redraw itself overnight. */
export const RITMO = 0.15;
