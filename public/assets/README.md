# ABIDJAN LIFE — bibliothèque de ressources 3D

Cette version contient une amélioration procédurale des personnages et de la façade du maquis, construite avec de vrais meshes Three.js.

## Emplacements des futurs modèles
- `characters/*.glb` : personnages humanoïdes riggés, armature compatible Mixamo ou humanoïde documentée.
- `vehicles/*.glb` : gbaka, taxi, moto, vélo et voitures.
- `buildings/*.glb` : maisons, maquis, boutiques, école, pharmacie et marché.
- `props/*.glb` : tables, chaises, marmites, étals, parasols et marchandises.
- `animations/*` : clips glTF séparés si les animations ne sont pas incluses dans les personnages.
- `textures/*` : textures PBR optimisées.

## Convention recommandée
- Format prioritaire : `.glb` (glTF binaire).
- Personnages : 15k–35k triangles pour le héros, 8k–20k par PNJ proche, moins de 8k pour les PNJ lointains.
- Textures : 1K pour le héros, 512 px pour PNJ/objets courants, atlas lorsque possible.
- Appliquer les transformations, orienter l'avant du personnage vers `+Z`, origine au sol au centre des pieds, échelle en mètres.
- Inclure des animations `Idle`, `Walk`, `Run`, `Talk` et `Wave` pour les personnages.
- Véhicules : roues/portes séparées si elles doivent être animées.

Aucun fichier GLB/FBX professionnel n'était présent dans l'archive d'origine. Les modèles actuellement affichés restent générés par Three.js et ne sont pas présentés comme des fichiers artistiques externes.
