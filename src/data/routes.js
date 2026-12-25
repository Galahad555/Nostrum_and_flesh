/**
 * Administration routes. Each decides how much of a dose arrives and where.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const VIAS = {
 local:{b:1.00*0.95,l:0,loc:.75,n:"Local"}, iv:{b:1,l:0,loc:0,n:"Intravenosa"},
 im:{b:.85,l:.05,loc:0,n:"Intramuscular"}, oral:{b:.10,l:.22,loc:0,n:"Oral"},
 topica:{b:.04,l:.50,loc:.30,n:"Tópica"}};
