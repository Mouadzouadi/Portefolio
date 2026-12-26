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
| 3. Scénario, images, clips, voix, sous-titres, écran de fin, contrôles | agent, sans question |
| 4. Regarder la vidéo et répondre « ok » | **Mouad** (mode contrôle) |
| 5. Programmer sur TikTok, Instagram et YouTube, noter dans le journal | agent |

- **Mode contrôle** (départ) : rien n'est programmé sans le « ok » de Mouad sur la vidéo finie et sa légende.
- **Mode autopilote** : seulement si Mouad l'écrit, conseillé après 3 vidéos validées. Le choix de l'idée vaut accord. Programmer au moins 12 h à l'avance et donner le lien, pour pouvoir annuler. Repasser en contrôle pour tout nouveau métier, prix ou promesse.
- **Budget** : 3 $ par vidéo et 20 $ par mois au maximum, sauf autre chiffre dans le journal. Demander le prix à fal avant de générer. Au-delà, s'arrêter et demander.

### Trouver les idées
Partir des vraies questions des clients et des démos, puis chercher sur le web ce qui marche dans la niche : reprendre un **format**, jamais la vidéo ou les images d'un autre. Alterner : problème vécu (la moitié), démo réelle, coulisses ou conseil utile. Une seule niche pendant les 10 premières vidéos : **la restauration**. Ensuite garage, coiffeur.

## Structure (15 à 25 secondes)
| Temps | Rôle |
|---|---|
| 0–2 s | Le problème en pleine action, compris sans le son |
| 2–8 s | Ça empire : téléphone qui sonne, client qui attend |
| 8–18 s | Bascule : la solution, avec un **vrai écran** |
| 3 dernières s | Écran de fin (`outils/fin.html`) : logo, une phrase, zmsolutions.fr, « lien en bio » |

Exemple restaurant : coup de feu, bras tendus, téléphone qui sonne → silence → les clients commandent sur WhatsApp → la commande arrive en cuisine → « Vos clients commandent. Vous cuisinez. »

## Trois sources d'images, à mélanger
1. **Écran réel** (enregistrement du téléphone) : la preuve. Numéros et noms fictifs.
2. **Motion design** : page HTML animée transformée en MP4, gratuit (voir plus bas).
3. **Clips IA** pour l'ambiance : plans de 3 à 5 s, sans texte dans l'image. Écrire le prompt en anglais : plan, sujet, action, lumière, mouvement de caméra, vertical 9:16. Générer avec le connecteur fal, dans le budget (voir plus bas). Pas de personne réelle ni de marque reconnaissable. Activer l'étiquette « contenu généré par IA » à la publication si les images sont réalistes.

## Fabriquer le motion design
Partir de `outils/modele.html`. La page définit `window.DUREE` (secondes) et `window.dessiner(t)`, qui place tout selon le temps `t` : pas d'animation CSS, pour un rendu identique à chaque fois.

```bash
cp .claude/skills/video-zm/outils/modele.html videos/restaurant.html
node .claude/skills/video-zm/outils/rendu.js videos/restaurant.html videos/restaurant.mp4
node .claude/skills/video-zm/outils/rendu.js videos/restaurant.html videos/images --images 1,5,9   # images clés
```
Il faut Node, Playwright (`npm i -g playwright && npx playwright install chromium`) et ffmpeg. Le dossier `videos/` n'est pas envoyé sur GitHub.

## Générer les clips IA (connecteur fal)
1. Prix et options du modèle (`get_pricing`, `get_model_schema`), car ils changent souvent.
2. Une **image clé** par scène d'abord, peu chère. La regarder : mains, visages, texte parasite, même cuisine d'un plan à l'autre.
3. Animer seulement les bonnes images. Départ conseillé : Veo 3.1 Lite, 9:16, 1080p, sans son, 4 s. Relevé en décembre 2026 : 0,05 $ par seconde sans son, 0,08 $ avec. Modèle plus cher seulement pour le plan d'accroche, si le résultat déçoit.
4. Voix française par fal si la vidéo en a besoin. Ne jamais imiter la voix d'une personne réelle.
5. Regarder chaque clip (images extraites) avant de l'utiliser. 2 essais par plan au maximum, puis changer d'idée de plan.

## Assembler
```bash
cp .claude/skills/video-zm/outils/fin.html videos/fin.html      # adapter la phrase au métier
node .claude/skills/video-zm/outils/rendu.js videos/fin.html videos/fin.mp4
node .claude/skills/video-zm/outils/assembler.js videos/restaurant-01.mp4 videos/clip1.mp4@0-3 videos/ecran.mp4 videos/fin.mp4 --voix videos/voix.mp3 --musique videos/fond.mp3 --sous-titres videos/restaurant-01.srt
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
3. **Étiquette IA** (`isAiGenerated`) à vrai dès qu'une image réaliste est générée : TikTok l'exige et peut retirer une vidéo non signalée.
4. Relire la publication programmée : bon compte, bonne heure (Europe/Paris), bonne vidéo. En donner le lien.
5. Si l'outil manque ou échoue, le dire. Ne pas publier par un autre chemin.

**Légende** : la 1re phrase contient les mots que le client chercherait (« prendre les commandes WhatsApp dans un restaurant »), aussi dits et écrits dans la vidéo. Puis une phrase utile, puis « Démo : lien en bio ». Adapter à chaque réseau.
**Hashtags** : 3 à 5, précis. Restaurant : #restaurateur #restauration #snack #commandeenligne #whatsappbusiness. Pas de #fyp ni #pourtoi.
**Heures** : hypothèses à tester, pas des certitudes. Restaurateurs : 15 h–17 h (entre les services) ou après 22 h 30. Garages et coiffeurs : 12 h–13 h 30 ou 19 h–21 h. Changer un seul paramètre à la fois.
**Rythme** : 2 vidéos par semaine, tenables, plutôt que 7 puis plus rien.

## Comptes (une seule fois, par Mouad)
Mouad crée les comptes et se connecte lui-même : téléphone, mot de passe, code et CAPTCHA. Aider à remplir le profil ensuite.
- Nom : **ZM Solutions**. Identifiant : `zmsolutions.fr`, sinon `zm.solutions` ou `zmsolutions_fr`, le même partout.
- Photo : `img/icon-512.png`. TikTok : compte entreprise. Instagram : compte professionnel.
- Bio : « Vos clients commandent sur WhatsApp 📲 / Votre téléphone répond tout seul 📞 / Testez la démo 👇 »
- Lien : `https://zmsolutions.fr`. TikTok peut le refuser à un petit compte : tenter la vérification d'entreprise (justificatif au nom de ZM Solutions, 1 à 5 jours). En attendant, l'adresse reste écrite dans la bio et à la fin de chaque vidéo.
- 3 vidéos épinglées dès que possible : le problème, la démo, l'offre.

## Bilan (toutes les 5 vidéos)
Noter dans `videos/journal.md` : date, réseau, accroche, heure, coût, vues, durée regardée si disponible, messages et appels reçus. Demander à Mouad combien de contacts disent venir des vidéos. Garder ce qui amène des **contacts**, pas ce qui fait seulement des vues. Ne jamais inventer un résultat manquant.

## Skills complémentaires (facultatifs)
- `ffmpeg-skill` (kajisho5) : retoucher, recadrer, sous-titrer une vidéo filmée.
- `ai-shortfilm-prompts` (jnMetaCode) : écrire de meilleurs prompts de clips.
- `video-shotcraft` (Vincentwei1021) : films de présentation de logiciel, plutôt en 16:9.
En cas de contradiction, ce skill-ci gagne : vérité, budget, accord, format vertical.
