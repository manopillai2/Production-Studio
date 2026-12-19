// Motion QA adapters: one per stage family. An adapter turns a stage into numbers (docs/animation/QA.md "Adding an adapter").
// Order matters: the first adapter whose matches(shots) is true poses the film. A film with no adapter gets a SKIPPED report.
import * as manger58 from './manger58.mjs';
import * as humantest59 from './humantest59.mjs';
import * as humanlab from './humanlab.mjs';

export const ADAPTERS = [manger58, humantest59, humanlab];
export const pick = (shots, forced) => (forced ? ADAPTERS.find((a) => a.id === forced) : ADAPTERS.find((a) => a.matches(shots))) || null;
