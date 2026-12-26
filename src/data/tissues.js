/**
 * Organs that accumulate toxic load. Distinct from body parts: a part is what
 * you change, an organ is what pays for it.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const ORGANOS = ["higado","rinon","inmune","nervioso","corazon"];
export const NOMBRE_ORG = {higado:"hígado", rinon:"riñón", inmune:"sistema inmune",
                           nervioso:"sistema nervioso", corazon:"corazón"};
export const cero = () => Object.fromEntries(ORGANOS.map(o=>[o,0]));
