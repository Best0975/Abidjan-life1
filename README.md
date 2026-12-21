# ABIDJAN LIFE — prototype 0.4.0

Cette version poursuit le prototype 3D jouable et améliore l'accès au maquis Chez Awa ainsi que les indications d'interaction sur mobile.

## Lancer le projet

Prérequis : Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev
```

## Construire pour la production

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient le site statique à déployer sur Vercel.

## Commandes

- Mobile : joystick en bas à gauche, glisser sur la scène pour tourner la caméra, bouton AGIR pour interagir, bouton COURIR pour accélérer.
- Ordinateur : ZQSD/WASD ou flèches, Shift pour courir, E/F pour interagir.

## Améliorations 0.4.0

- Personnage principal enrichi : tête, visage, yeux, cheveux, col, poche, bras, mains, jambes et chaussures en meshes 3D séparés.
- PNJ plus différenciés avec vêtements, accessoires et silhouettes.
- Façade du maquis Chez Awa enrichie avec enseigne texturée, auvent, comptoir et tabourets.
- Ajout de chaises de rue et d’une documentation de pipeline pour les futurs modèles GLB.

## Améliorations 0.3.0

- Entrée du maquis Chez Awa dégagée dans les collisions : le bâtiment n'est plus un bloc entièrement infranchissable.
- Zone d'interaction de la première mission légèrement élargie.
- Indication contextuelle visible sur l'écran : suivre le repère, approcher, ou appuyer sur AGIR.
- Commandes tactiles avec prévention de la sélection/du comportement tactile natif du navigateur.
- Ajustements de taille des commandes sur les petits écrans.

## Contenu du prototype

- Quartier procédural 3D inspiré de Yopougon/Sicogi.
- Personnage joueur et PNJ procéduraux.
- Maisons, stands, arbres et véhicules procéduraux.
- Caméra troisième personne.
- Trois missions et récompenses en FCFA.
- Sauvegarde locale via `localStorage`.

## Limites connues

Ce projet est un prototype web 3D, pas un jeu AAA ni une application native. Les personnages et décors sont procéduraux et low-poly ; ils ne sont pas photoréalistes. Les modèles GLB/FBX professionnels, animations capturées, physique avancée, multijoueur, synchronisation Supabase et tests sur plusieurs appareils restent à développer. Le build doit être vérifié après installation des dépendances avec `npm run build`.
