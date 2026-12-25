/**
 * Body compartments: a tissue paired with an anatomical region.
 * Targeting a region instead of a whole tissue is what makes precision possible.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const COMP = [
 ["cartilago","distal"],["cartilago","axial"],["cartilago","craneal"],
 ["dermico","general"],["muscular","general"],["hematopoyetico","medula"],
 ["nervioso","central"],["visceral","hepatorenal"]];
export const K = c => c[0]+"/"+c[1];
export const NOMBRE_COMP = {
 "cartilago/distal":"Cartílago distal (manos y pies)",
 "cartilago/axial":"Cartílago axial (costillas, columna)",
 "cartilago/craneal":"Cartílago craneal (mandíbula, cara)",
 "dermico/general":"Dermis", "muscular/general":"Músculo",
 "hematopoyetico/medula":"Médula ósea", "nervioso/central":"Sistema nervioso",
 "visceral/hepatorenal":"Víscera hepatorrenal"};
