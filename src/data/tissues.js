/**
 * Body compartments: a tissue paired with an anatomical region.
 * Targeting a region instead of a whole tissue is what makes precision possible.
 *
 * Two compartments of the same tissue are genuinely different targets: a
 * reagent that reaches fast motor units need not reach slow ones. That is what
 * lets one tissue carry several traits that compete with each other.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const COMP = [
 ["cartilago","distal"],["cartilago","axial"],["cartilago","craneal"],
 ["oseo","general"],
 ["muscular","general"],["muscular","rapido"],["muscular","lento"],["muscular","cardiaco"],
 ["dermico","general"],["dermico","pigmento"],
 ["adiposo","general"],
 ["hematopoyetico","medula"],["vascular","general"],
 ["nervioso","central"],["nervioso","periferico"],
 ["ocular","retina"],
 ["visceral","hepatorenal"]];

export const K = c => c[0]+"/"+c[1];

export const NOMBRE_COMP = {
 "cartilago/distal":"Cartílago distal (manos y pies)",
 "cartilago/axial":"Cartílago axial (costillas, columna)",
 "cartilago/craneal":"Cartílago craneal (mandíbula, cara)",
 "oseo/general":"Hueso cortical",
 "muscular/general":"Músculo esquelético (sección)",
 "muscular/rapido":"Unidad motora rápida",
 "muscular/lento":"Unidad motora lenta",
 "muscular/cardiaco":"Miocardio",
 "dermico/general":"Dermis",
 "dermico/pigmento":"Capa pigmentaria",
 "adiposo/general":"Tejido adiposo",
 "hematopoyetico/medula":"Médula ósea",
 "vascular/general":"Lecho capilar",
 "nervioso/central":"Sistema nervioso central",
 "nervioso/periferico":"Nervio periférico",
 "ocular/retina":"Retina",
 "visceral/hepatorenal":"Víscera hepatorrenal"};

/** Grouping for the bench's tissue filter: one chip per system. */
export const SISTEMA = {
 "Esqueleto":["cartilago/distal","cartilago/axial","cartilago/craneal","oseo/general"],
 "Músculo":["muscular/general","muscular/rapido","muscular/lento","muscular/cardiaco"],
 "Piel":["dermico/general","dermico/pigmento"],
 "Metabolismo":["adiposo/general","visceral/hepatorenal"],
 "Sangre":["hematopoyetico/medula","vascular/general"],
 "Nervio":["nervioso/central","nervioso/periferico","ocular/retina"]};

/** Organs that accumulate toxic load. The heart is the one that does not warn. */
export const ORGANOS = ["higado","rinon","inmune","nervioso","corazon"];
export const cero = () => Object.fromEntries(ORGANOS.map(o=>[o,0]));
