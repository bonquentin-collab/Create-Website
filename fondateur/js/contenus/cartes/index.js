// Les cartes thématiques, communes à tous les secteurs.
import { FISCALITE } from './fiscalite.js';
import { RH } from './rh.js';
import { JURIDIQUE } from './juridique.js';
import { VIE } from './vie.js';
import { CHOCS } from './chocs.js';
import { AFFAIRES } from './affaires.js';

export const THEMES = [...FISCALITE, ...RH, ...JURIDIQUE, ...VIE, ...CHOCS, ...AFFAIRES];
