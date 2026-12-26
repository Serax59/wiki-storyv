# Wiki Story V

Le site et wiki du serveur RP Story V : https://wiki.storyvrp.fr/

Fait avec Next.js et React, exporté en pages statiques. Le serveur republie le site à chaque modification sur `main` (quelques minutes).

## Modifier un texte
Les textes sont dans `content/`, en Markdown :
- `content/wiki/` : règlement, légal, illégal, services publics
- `content/guides/` : guides
- `content/actualites/` : articles

En haut de chaque fichier, entre les `---` : le titre, la description, la catégorie et « L'essentiel ».
Chaque `## Titre` devient une section du sommaire, avec sa propre adresse.

## Ajouter une image
Dépose-la dans `public/images/` et indique son nom dans l'en-tête du fichier (`image: mon-image.jpg`).
Sans image, la page prend la photo de sa catégorie.

## Réglages
- `lib/site.ts` : adresse du site, lien Discord, date d'ouverture, menu, FAQ
- `lib/seo.ts` : titres et descriptions pour Google, données structurées

## Pour le bot Discord
- Liste des pages : `https://wiki.storyvrp.fr/sitemap.xml`
- Index de recherche : `https://wiki.storyvrp.fr/search/search_index.json`

Le bot lit `sitemap.xml`, puis le HTML de chaque page. Garde sur les pages le `h1`, `<article>` et `div.essentiel`.

## En local
Avec Node 22 ou plus récent : `npm ci`, puis `npm run dev` et ouvrir http://localhost:3000/

`npm run build` crée le site dans `out/`, puis `scripts/postconstruction.mjs` ajoute la règle de sécurité (CSP) de chaque page et les versions compressées.

L'espace staff est décrit dans `staff-api/README.md`.
