# Mystic Library – The Magical Archives

Jeu 3D de bibliothèque pour mobile et ordinateur : on ramasse des livres éparpillés, on complète des séries, on remet des salles en ordre, seul ou en équipe.

## Lancer le jeu

Aucune installation ni compilation. Servez le dossier avec un serveur local, puis ouvrez la page :

```
python3 -m http.server 8000
```

Le jeu est alors sur http://localhost:8000. Le multijoueur, les guildes et les classements ne fonctionnent que dans la version hébergée sur Claude ; en local, on joue seul.

## Commandes

| Action | Mobile | Clavier |
| --- | --- | --- |
| Se déplacer | joystick | flèches |
| Prendre ou ranger | grand bouton, à maintenir pour enchaîner | E |
| Choisir un livre | toucher le livre | clic |

## Boucle de jeu

- **Salles en chaos** : six salles, de 600 à 1200 livres. Chaque série de dix tomes a sa rangée.
- **Compétences** : débloquées par le nombre total de rangées complètes.
- **Dons** : chaque bibliothèque achevée (quatre rangées) offre un choix parmi trois bonus, valables jusqu'au prochain chaos de la salle.
- **Élan, commandes, livres ailés, prodiges** : ce qui rythme le rangement.
- **Archives classiques** : des salles plus courtes, avec énigmes de rangement et défis.

## Organisation du code

Scripts classiques chargés dans l'ordre par `index.html`, tous rattachés à `window.ML`.

| Fichier | Rôle |
| --- | --- |
| `js/data.js`, `js/series.js` | zones, objets, séries |
| `js/world.js`, `js/hall.js`, `js/rooms.js`, `js/ambiance.js` | décors, lumière et particules |
| `js/tomes.js`, `js/books.js` | livres |
| `js/avatar.js` | personnages et familiers |
| `js/chaos.js`, `js/elan.js`, `js/prodiges.js`, `js/dons.js` | salles en chaos |
| `js/main.js`, `js/magic.js`, `js/restore.js` | moteur, sorts, archives classiques |
| `js/ui.js`, `css/ui.css`, `css/look.css` | interface |
| `js/net.js`, `js/save.js`, `js/audio.js`, `js/post.js` | réseau, sauvegarde, son, effets d'image |

La sauvegarde est dans le navigateur, sous la clé `mystic-library-v1`. Three.js r160 est inclus dans `vendor/`.
