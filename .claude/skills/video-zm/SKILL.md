---
name: video-zm
description: Créer des vidéos courtes verticales pour TikTok, Instagram Reels et YouTube Shorts de ZM Solutions, du scénario au fichier MP4 (motion design, clips IA, sous-titres, légende). À utiliser pour vidéo, Reel, TikTok, script, storyboard, contenu.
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

## Méthode : valider avant de produire
1. **3 accroches** de 10 mots maximum, au choix.
2. **Storyboard** en tableau : seconde, image, texte à l'écran, son. Attendre le oui.
3. **Planche d'images clés** (une par scène), en brouillon. Attendre le oui.
4. Production, puis livraison : MP4, image de couverture, légende, 3 à 5 hashtags.
Ne jamais produire une vidéo complète avant l'accord sur le storyboard.

## Structure (15 à 25 secondes)
| Temps | Rôle |
|---|---|
| 0–2 s | Le problème en pleine action, compris sans le son |
| 2–8 s | Ça empire : téléphone qui sonne, client qui attend |
| 8–18 s | Bascule : la solution, avec un **vrai écran** |
| Fin | Une phrase et une action : « Testez sur zmsolutions.fr » |

Exemple restaurant : coup de feu, bras tendus, téléphone qui sonne → silence → les clients commandent sur WhatsApp → la commande arrive en cuisine → « Vos clients commandent. Vous cuisinez. »

## Trois sources d'images, à mélanger
1. **Écran réel** (enregistrement du téléphone) : la preuve. Numéros et noms fictifs.
2. **Motion design** : page HTML animée transformée en MP4, gratuit (voir plus bas).
3. **Clips IA** pour l'ambiance : plans de 3 à 5 s, sans texte dans l'image. Écrire le prompt en anglais : plan, sujet, action, lumière, mouvement de caméra, vertical 9:16. Annoncer le coût et attendre l'accord avant de générer. Pas de personne réelle ni de marque reconnaissable. Activer l'étiquette « contenu généré par IA » à la publication si les images sont réalistes.

## Fabriquer le motion design
Partir de `outils/modele.html`. La page définit `window.DUREE` (secondes) et `window.dessiner(t)`, qui place tout selon le temps `t` : pas d'animation CSS, pour un rendu identique à chaque fois.

```bash
cp .claude/skills/video-zm/outils/modele.html videos/restaurant.html
node .claude/skills/video-zm/outils/rendu.js videos/restaurant.html videos/restaurant.mp4
node .claude/skills/video-zm/outils/rendu.js videos/restaurant.html videos/images --images 1,5,9   # images clés
```
Il faut Node, Playwright (`npm i -g playwright && npx playwright install chromium`) et ffmpeg. Le dossier `videos/` n'est pas envoyé sur GitHub.

## Format
- 1080 × 1920, 30 images/s, H.264, son AAC.
- Texte important hors des 250 px du haut, 400 px du bas et 150 px de droite (boutons des applis).
- Sous-titres toujours incrustés, 6 mots par écran, 60 px minimum.
- Couleurs du site : #0c1320, #f6f1e7, #d6b483. Playfair pour les titres, Inter pour le texte.
- Musique : bibliothèque **commerciale** de TikTok ou musique libre de droits. Les sons tendance ne sont pas toujours autorisés pour une entreprise.

## Publication
Mouad publie lui-même. Rythme conseillé : 2 vidéos par semaine, la même sur les trois réseaux. Après 5 vidéos, comparer la durée regardée et les messages reçus, et refaire ce qui marche.
