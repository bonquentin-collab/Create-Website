// Registre des cadres nationaux. Pour un nouveau pays : un fichier sur le modèle de fr.js, puis une ligne ici.
import fr from './fr.js';
import de from './de.js';
import nl from './nl.js';
import es from './es.js';
import it from './it.js';

export const CADRES = { fr, de, nl, es, it };
export const CADRE_PAR_DEFAUT = 'fr';
export const cadre = (id) => CADRES[id] ?? CADRES[CADRE_PAR_DEFAUT];
