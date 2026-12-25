# Wiki Story V

Le site et wiki du serveur RP Story V : https://wiki.storyvrp.fr/

Fait avec React (Next.js) et Motion pour les animations. Le site se republie tout seul à chaque modification sur `main` (1 à 2 minutes).

## Modifier un texte
Tous les textes sont dans `content/`, en Markdown (texte simple) :
- `content/wiki/` : règlement, légal, illégal, services publics
- `content/guides/` : guides
- `content/actualites/` : articles

En haut de chaque fichier, entre les `---` : le titre, la description, la catégorie et « L'essentiel en 30 secondes ».
Chaque `## Titre` devient une section numérotée (01, 02…) dans le sommaire.

## Ajouter une image
Dépose l'image dans `public/images/` avec le nom indiqué dans le fichier (par ex. `guide-installer-fivem.jpg`).
Tant qu'une image manque, le site affiche un visuel Story V à la place.

Images attendues :
| Fichier | Où |
|---|---|
| `hero.jpg` | Grande image de l'accueil (16:7, 1920×840 conseillé) |
| `ville-legal.jpg`, `ville-illegal.jpg`, `ville-services.jpg` | Les 3 cartes « La ville » |
| `news-*.jpg` | Images des actualités (16:9) |
| `guide-*.jpg` | Images des guides (16:9) |

## Réglages
`lib/site.ts` : lien Discord, date d'ouverture (compte à rebours), FAQ.

## Pour le bot Discord
- Liste des pages : `https://wiki.storyvrp.fr/sitemap.xml`
- Index de recherche complet : `https://wiki.storyvrp.fr/search/search_index.json`
- Règlement : `https://wiki.storyvrp.fr/wiki/reglement/`

## En local
`npm install` puis `npm run dev` et ouvrir http://localhost:3000/
