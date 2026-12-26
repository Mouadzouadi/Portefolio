---
name: video-zm
description: Créer des vidéos courtes verticales pour TikTok, Instagram Reels et YouTube Shorts de ZM Solutions, de l'idée à la publication programmée (idées, clips IA, motion design, sous-titres, légende, hashtags, Buffer, bilan). À utiliser pour vidéo, Reel, TikTok, Instagram, idée de contenu, publication, script.
---

# Vidéos courtes ZM Solutions

Répondre en français simple. Une vidéo = **un métier, un problème, une solution**. Objectif : un message ou un appel, pas des vues.

## Ce qu'on a le droit de montrer
| Métier | Ce qui existe |
|---|---|
| Restaurant | Commande WhatsApp et agent vocal : démos réelles |
| Garage, coiffeur | Agent vocal : démo réelle sur le site |
| Autre (agence immobilière…) | Pas de démo : la créer d'abord, ou parler de « sur-mesure » |

Pas de chiffre inventé (« +30 % de ventes »), pas de faux client ni de faux témoignage. Prix : ceux du site, vérifiés le jour même.

## Méthode : le moins de gestes possible pour Mouad
Lire d'abord `videos/journal.md` (à créer s'il manque) : mode, budget, vidéos faites, résultats.

| Étape | Qui |
|---|---|
| 1. Proposer 3 idées : accroche (10 mots max), métier, histoire en 2 lignes, coût estimé, l'idée conseillée en premier | agent |
| 2. Répondre « 1 », « 2 », « 3 », ou donner sa propre idée | **Mouad** |
| 3. Scénario, images, animation, voix, sous-titres, écran de fin, contrôles | agent, sans question |
| 4. Regarder la vidéo et répondre « ok » | **Mouad** (mode contrôle) |
| 5. Programmer sur TikTok, Instagram et YouTube, noter dans le journal | agent |

- **Mode contrôle** (départ) : rien n'est programmé sans le « ok » de Mouad sur la vidéo finie et sa légende.
- **Mode autopilote** : seulement si Mouad l'écrit, conseillé après 3 vidéos validées. Le choix de l'idée vaut accord. Programmer au moins 12 h à l'avance et donner le lien, pour pouvoir annuler. Repasser en contrôle pour tout nouveau métier, prix ou promesse.
- **Budget** : 3 $ par vidéo et 20 $ par mois au maximum, sauf autre chiffre dans le journal. Demander le prix à fal avant de générer. Animation en code : 0 $. Au-delà, s'arrêter et demander.

### Trouver les idées
Partir des vraies questions des clients et des démos, puis chercher sur le web ce qui marche dans la niche : reprendre un **format**, jamais la vidéo ou les images d'un autre. Alterner : problème vécu (la moitié), démo réelle, coulisses ou conseil utile. Une seule niche pendant les 10 premières vidéos : **la restauration**. Ensuite garage, coiffeur.

## Structure (15 à 25 secondes)
| Temps | Rôle |
|---|---|
| 0–2 s | Le problème en pleine action, compris sans le son |
| 2–8 s | Ça empire : téléphone qui sonne, client qui attend |
| 8–18 s | Bascule : la solution, avec un **vrai écran** |
| 3 dernières s | Écran de fin (`outils/fin.html`) : logo, « Ça vous intéresse ? Contactez-moi. », zmsolutions.fr, « lien en bio ». À dire aussi à la voix |

Exemple restaurant : coup de feu, bras tendus, téléphone qui sonne → silence → les clients commandent sur WhatsApp → la commande arrive en cuisine → « Vos clients commandent. Vous cuisinez. »

## Style : personnages animés, pas de réalisme
**Choix de Mouad (26/12/2026) : style 4, avec des voix dans chaque vidéo.** Ne plus poser la question. Tout est dessiné en code : pas de clip IA à payer.

| N° | Style | Modèle |
|---|---|---|
| 1 | Bonhomme au trait, noir et or | `outils/bonshommes-2d.html`, `STYLE='trait'` |
| 2 | Bonhomme en couleur | `outils/bonshommes-2d.html`, `STYLE='couleur'` |
| 3 | 3D, tête blanche et membres fins | `outils/personnages-3d.html`, `STYLE='bonhomme'` |
| 4 | 3D rond, façon jouet | `outils/personnages-3d.html`, `STYLE='jouet'` |

Garder le style 4 pour toute la série : même cuisinier, même décor, on doit reconnaître ZM Solutions.
- Les modèles sont un point de départ : une scène de restaurant et 3 s d'animation. Pour une vraie vidéo, il faut plusieurs plans, des gestes et des expressions qui changent, un changement d'image toutes les 2 à 4 s.
- Personnages et histoires **à nous**. Ne pas copier ceux d'une chaîne existante.
- La solution se montre avec le **vrai écran** (conversation WhatsApp, démo), posé dans la scène. Numéros et noms fictifs.

## Fabriquer l'animation
La page définit `window.DUREE` (secondes) et `window.dessiner(t)`, qui place tout selon le temps `t` : pas d'animation CSS, pour un rendu identique à chaque fois. `outils/modele.html` sert aux écrans de texte et de conversation.

```bash
npm install --prefix videos three      # une seule fois, pour la 3D
cp .claude/skills/video-zm/outils/personnages-3d.html videos/restaurant.html
node .claude/skills/video-zm/outils/rendu.js videos/restaurant.html videos/images --images 1,5,9   # images clés, à regarder d'abord
node .claude/skills/video-zm/outils/rendu.js videos/restaurant.html videos/restaurant.mp4
```
Il faut Node, Playwright (`npm i -g playwright && npx playwright install chromium`) et ffmpeg. Le dossier `videos/` n'est pas envoyé sur GitHub.

## Voix (obligatoires)
Les personnages parlent, une voix off fait la bascule et la fin (« Ça vous intéresse ? Contactez-moi. »). Une voix différente par personnage, **toujours la même** d'une vidéo à l'autre : noter les identifiants choisis dans `videos/journal.md`.
- **Voix conseillées** : ElevenLabs v3 par le connecteur fal (`fal-ai/elevenlabs/tts/eleven-v3`), 0,10 $ pour 1 000 caractères relevé en décembre 2026, soit quelques centimes par vidéo. Accepte des indications de jeu entre crochets (`[excited]`, `[sad]`). La première fois : faire écouter 2 ou 3 voix par rôle à Mouad, puis ne plus demander.
- **Voix off de Mouad** : possible aussi, enregistrée au téléphone, si Mouad le propose.
- Répliques courtes : 3 à 9 mots, langage parlé, 50 mots au total pour 20 s. Lire à voix haute dans sa tête. Écrire les nombres en lettres si la voix les prononce mal.
- Ne jamais imiter la voix d'une personne réelle.

```bash
# videos/01.json : [{ "qui": "cuisinier", "de": 0.3, "fichier": "01-a.mp3", "texte": "Allô ? Oui, deux tacos…" }, ...]
node .claude/skills/video-zm/outils/voix.js videos/01.json     # crée 01-voix.wav, 01.srt et 01-bouches.js
```
Faire les voix **avant** l'animation : leurs durées fixent les plans. Charger `<script src="01-bouches.js"></script>` dans la page avant le script 3D : `parle(cuisinier, 'cuisinier', t)` ouvre la bouche en rythme. Cadrer de près celui qui parle.
Le `.srt` couvre aussi l'écran de fin : retirer la dernière réplique, déjà écrite à l'écran.

## Clips IA (facultatif, connecteur fal)
Seulement si Mouad en demande. Par défaut : animation en code.
1. Prix et options du modèle (`get_pricing`, `get_model_schema`), car ils changent souvent.
2. Une **image clé** par scène d'abord, peu chère. La regarder : mains, visages, texte parasite, même cuisine d'un plan à l'autre.
3. Animer seulement les bonnes images. Départ conseillé : Veo 3.1 Lite, 9:16, 1080p, sans son, 4 s. Relevé en décembre 2026 : 0,05 $ par seconde sans son, 0,08 $ avec. Modèle plus cher seulement pour le plan d'accroche, si le résultat déçoit.
4. Regarder chaque clip (images extraites) avant de l'utiliser. 2 essais par plan au maximum, puis changer d'idée de plan.

## Assembler
```bash
cp .claude/skills/video-zm/outils/fin.html videos/fin.html
node .claude/skills/video-zm/outils/rendu.js videos/fin.html videos/fin.mp4
node .claude/skills/video-zm/outils/assembler.js videos/01-final.mp4 videos/01.mp4 videos/fin.mp4 --voix videos/01-voix.wav --musique videos/fond.mp3 --sous-titres videos/01.srt
```
Contrôler avant de montrer : extraire une image toutes les 2 s et les regarder, lire chaque texte, vérifier la durée, le son et les zones cachées par les boutons.

## Format
- 1080 × 1920, 30 images/s, H.264, son AAC.
- Texte important hors des 250 px du haut, 400 px du bas et 150 px de droite (boutons des applis).
- Sous-titres toujours incrustés, 6 mots par écran, 60 px minimum.
- Couleurs du site : #0c1320, #f6f1e7, #d6b483. Playfair pour les titres, Inter pour le texte.
- Musique : bibliothèque **commerciale** de TikTok ou musique libre de droits. Les sons tendance ne sont pas toujours autorisés pour une entreprise.

## Publication (connecteur Buffer)
Buffer publie seul sur TikTok, Instagram (compte professionnel) et YouTube. Formule gratuite : 3 comptes, 10 publications en attente par compte.
1. Envoyer le MP4 (`upload_asset`, 100 Mo maximum), puis `create_post` pour chaque réseau. Lire le schéma de l'outil avant.
2. Instagram : type `reel`. YouTube : type `short`, avec un titre et une catégorie.
3. **Étiquette IA** (`isAiGenerated`) à vrai dès qu'une image réaliste est générée : TikTok l'exige et peut retirer une vidéo non signalée. Pour des bonshommes, elle n'est pas demandée par cette règle.
4. Relire la publication programmée : bon compte, bonne heure (Europe/Paris), bonne vidéo. En donner le lien.
5. Si l'outil manque ou échoue, le dire. Ne pas publier par un autre chemin.

**Légende** : la 1re phrase contient les mots que le client chercherait (« prendre les commandes WhatsApp dans un restaurant »), aussi dits et écrits dans la vidéo. Puis une phrase utile, puis « Démo : lien en bio ». Adapter à chaque réseau.
**Hashtags** : 3 à 5, précis. Restaurant : #restaurateur #restauration #snack #commandeenligne #whatsappbusiness. Pas de #fyp ni #pourtoi.
**Heures** : hypothèses à tester, pas des certitudes. Restaurateurs : 15 h–17 h (entre les services) ou après 22 h 30. Garages et coiffeurs : 12 h–13 h 30 ou 19 h–21 h. Changer un seul paramètre à la fois.
**Rythme** : 2 vidéos par semaine, tenables, plutôt que 7 puis plus rien.

## Comptes (une seule fois)
Suivre `comptes.md` : pages à ouvrir, textes de profil, ce que Mouad fait lui-même.

## Bilan (toutes les 5 vidéos)
Noter dans `videos/journal.md` : date, réseau, accroche, heure, coût, vues, durée regardée si disponible, messages et appels reçus. Demander à Mouad combien de contacts disent venir des vidéos. Garder ce qui amène des **contacts**, pas ce qui fait seulement des vues. Ne jamais inventer un résultat manquant.

## Skills complémentaires (facultatifs)
- `ffmpeg-skill` (kajisho5) : retoucher, recadrer, sous-titrer une vidéo filmée.
- `claude-3d-animated-shorts` (thuann-vn) : moteur de personnages 3D plus complet (décors, humeurs, poses), licence MIT pour le code. À essayer si le style 3 est choisi ; ses exemples imitent une chaîne existante, garder nos personnages.
- `explainer-video` (doorlessai) : plus de 100 styles animés en code, lourd (plus de 200 Mo).
En cas de contradiction, ce skill-ci gagne : vérité, budget, accord, format vertical.
