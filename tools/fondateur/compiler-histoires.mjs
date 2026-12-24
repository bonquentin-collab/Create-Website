// Compile les histoires ink de Dilution (fondateur/histoires/*.ink) en un module JavaScript que le jeu charge
// sans étape de construction. Usage : node tools/fondateur/compiler-histoires.mjs [--verifier]
// --verifier échoue si le module n'est pas à jour (utilisé par les tests).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { Compiler } from 'inkjs/full';

const DOSSIER = new URL('../../fondateur/histoires/', import.meta.url);
const SORTIE = new URL('../../fondateur/js/contenus/fr/histoires.js', import.meta.url);

export function compiler() {
  const histoires = {};
  for (const f of readdirSync(DOSSIER).filter((x) => x.endsWith('.ink')).sort()) {
    const source = readFileSync(new URL(f, DOSSIER), 'utf8');
    const c = new Compiler(source);
    const story = c.Compile();
    if (c.errors.length) throw new Error(`${f} : ${c.errors.join('\n')}`);
    histoires[f.replace('.ink', '')] = JSON.parse(story.ToJson());
  }
  return `// Fichier produit par tools/fondateur/compiler-histoires.mjs à partir de fondateur/histoires/*.ink.\n// Ne pas modifier à la main : modifier les .ink puis relancer le script.\nexport const HISTOIRES = ${JSON.stringify(histoires)};\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const js = compiler();
  if (process.argv.includes('--verifier')) {
    if (readFileSync(SORTIE, 'utf8') !== js) { console.error('histoires.js n’est pas à jour : relancez node tools/fondateur/compiler-histoires.mjs'); process.exit(1); }
  } else writeFileSync(SORTIE, js);
  console.log('Histoires compilées.');
}
