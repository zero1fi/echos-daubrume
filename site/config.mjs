// Tout ce qui peut changer sans toucher à la page. Après une modification : node site/construire.mjs
export default {
  adresse: 'https://zero1fi.github.io/echos-daubrume/', // adresse finale du site, avec le / de la fin (partage, référencement)
  jeu: 'https://echos-daubrume.onrender.com/',
  windows: { // mettre null pour retirer l'application du site
    version: '0.9.6', mo: 16,
    url: 'https://github.com/zero1fi/echos-daubrume/releases/latest/download/Echos-d-Aubrume-setup.exe',
  },
  steam: null, // adresse de la page Steam le jour où elle existe : le bouton apparaît tout seul
  code: 'https://github.com/zero1fi/echos-daubrume',
  contact: 'https://github.com/zero1fi/echos-daubrume/issues',
  versions: 'https://github.com/zero1fi/echos-daubrume/releases',
  hebergeur: { nom: 'GitHub Pages, GitHub Inc.', adresse: '88 Colin P Kelly Jr Street, San Francisco, CA 94107, USA' }, // à changer si le site va sur Render
  // Mesure d'audience, désactivée. Exemple : { script: 'https://gc.zgo.at/count.js', attributs: { 'data-goatcounter': 'https://CODE.goatcounter.com/count' }, vers: 'https://*.goatcounter.com', nom: 'GoatCounter' }
  // Le script ne part pas si le navigateur demande à ne pas être suivi, et la page confidentialité s'adapte.
  mesure: null,
};
