---
name: site-zm
description: Modifier, vérifier ou mettre en ligne le site zmsolutions.fr (textes, prix, pages, design, démos, favicon). À utiliser dès qu'on parle du site, d'une page, d'un tarif affiché ou d'une mise en ligne.
---

# Modifier zmsolutions.fr

Répondre en français simple. Site statique (HTML, CSS, JS) hébergé chez Infomaniak (Apache + PHP). Structure détaillée : `README.md`.
**Ce dépôt est public** : jamais de clé, de nom de prospect, de prix plancher ni de note interne ici.

## Où modifier
| Quoi | Fichier |
|---|---|
| Accueil, tarifs, FAQ, données Google | `index.html` (un prix ou une réponse de FAQ apparaît aussi dans le JSON-LD en haut du fichier) |
| Pages services et mentions légales | `pages/<adresse>.html` ; jamais `<adresse>/index.html`, qui est généré |
| En-tête, pied, menu des pages services | `tools/pages.py` (l'accueil a les siens dans `index.html`) |
| Couleurs, polices | `styles/base/tokens.css` ; apparence dans `styles/refonte.css` (chargé en dernier, il l'emporte sur `styles/sections/`) |
| Démo vocale | `api/use-cases.php` (rôles) et `scripts/demo-config.js` (boutons), mêmes clés |

## Étapes
1. `git status` et `git pull` : partir de la dernière version de la branche en ligne (`feature/demos-whatsapp`, valeur par défaut de `tools/deploy-infomaniak.sh`).
2. Modifier. Pour un prix, `grep` l'ancien montant partout : accueil, JSON-LD, pages services, FAQ.
3. `python3 tools/build.py` (Windows : `python`). Obligatoire après chaque modification.
4. Vérifier dans un navigateur, sur ordinateur et en 390 px de large : pas d'erreur console, pas de débordement. Local : `python3 -m http.server 5500`.
5. Montrer le résultat à Mouad, puis commit et push après son accord.
6. Mise en ligne, seulement après l'accord de Mouad sur le résultat montré (le push publie) :
   `curl -s -X POST https://zmsolutions.fr/api/mise-a-jour.php` installe la dernière version de la branche et répond `{"ok":true,"version":…}`.
   Si la page répond une erreur, secours dans la console SSH du site (pas celle de n8n), lancée par Mouad : `bash ~/deploy-site.sh ~/sites/zmsolutions.fr`
7. Comparer le site en ligne au dépôt et tester la page modifiée.

Retour arrière : `rsync -a "$(ls -d ~/zm-site-backups/* | tail -1)/" ~/sites/zmsolutions.fr/`

## Règles
- Images : 30 jours de cache. Image remplacée = nouveau nom ou `?v=` augmenté dans `index.html` **et** `tools/pages.py`.
- `api/config.php` (clé Retell) reste sur le serveur : ne pas le lire, l'afficher ni le commiter.
- N'annoncer que ce qui existe. La connexion aux caisses se fait au cas par cas (« quand elle le permet »).
- Contact : contact@zmsolutions.fr, 07 71 03 23 75. Intervention partout en France, basé à Blois.
- Style : fond ivoire, bleu nuit, or ; bas de page et agent vocal en bleu nuit, blocs beiges (pas de blanc sur le beige) ; s'adresser à tous les métiers, pas seulement aux restaurants ; clarté façon Apple (police système, grands titres centrés, blocs arrondis, une idée par écran) ; phrases courtes, sans jargon. Pas de titres numérotés, de majuscules espacées ni de titres en deux couleurs.
- Avant de toucher à l'apparence : skill `unslop` (retirer ce qui fait IA) et `apple-design` (clarté, tailles, contrastes). Pour les textes : skill `boileau`. Garder les mots recherchés sur Google dans les titres, ne rien inventer sur Mouad ni sur les clients.
