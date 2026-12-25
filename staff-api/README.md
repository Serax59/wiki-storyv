# Wiki Story V sur le VPS (wiki.storyvrp.fr) + Espace staff

Ce dossier contient un petit serveur Node (sans dépendance) qui :

- sert le wiki construit (branche `site-vps`, mise à jour toute seule chaque minute) ;
- gère l'**Espace staff** (`/staff/`) : connexion Discord, modification et publication des pages.

Une publication dans l'Espace staff enregistre la page dans GitHub, GitHub reconstruit le site,
et le VPS récupère la nouvelle version : la page est en ligne en 2 à 3 minutes.

## 1. Le nom de domaine

Chez ton registrar (là où tu as acheté `storyvrp.fr`), ajoute un enregistrement DNS :

| Type | Nom  | Valeur              |
|------|------|---------------------|
| A    | wiki | adresse IP du VPS   |

## 2. Récupérer le wiki et le serveur sur le VPS

Dans PowerShell (Node 22 et Git installés) :

```powershell
mkdir C:\storyv; cd C:\storyv
git clone --branch site-vps --single-branch https://github.com/Serax59/wiki-storyv.git wiki-site
git clone --depth 1 https://github.com/Serax59/wiki-storyv.git wiki-source
cd wiki-source\staff-api
copy .env.example .env
notepad .env
```

## 3. Remplir `.env`

- **DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET** : Discord Developer Portal → application « Story V - Support »
  → OAuth2. Copie le Client ID et le Client Secret. Dans **Redirects**, ajoute exactement
  `https://wiki.storyvrp.fr/api/callback`.
- **GITHUB_TOKEN** : GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
  Repository access : *Only select repositories* → `wiki-storyv`. Permissions : **Contents : Read and write**.
- **SESSION_SECRET** : une longue phrase au hasard (40 caractères ou plus).
- **Grades** (IDs de rôles du Discord staff, clic droit sur le rôle → Copier l'identifiant) :
  - `ROLES_ADMIN` : créer, modifier et retirer des pages (ex. Fondateur, Responsables) ;
  - `ROLES_EDITEUR` : créer et modifier toutes les pages (ex. Gérants) ;
  - `ROLES_REDACTEUR` : modifier les pages existantes des catégories de `REDACTEUR_CATEGORIES` (ex. Staff).
  Un membre sans aucun de ces rôles ne peut pas entrer. Un changement de grade compte à la prochaine connexion.

Ne partage jamais ce fichier, ni sur Discord ni dans un chat.

## 4. Lancer avec PM2 (comme le bot)

```powershell
cd C:\storyv\wiki-source\staff-api
pm2 start server.js --name storyv-wiki
pm2 save
```

## 5. Le HTTPS avec Caddy

Télécharge Caddy pour Windows (caddyserver.com/download), place `caddy.exe` dans ce dossier, puis :

```powershell
caddy run --config Caddyfile
```

Ouvre les ports **80 et 443** dans le pare-feu Windows (et chez l'hébergeur du VPS).
Si le VPS a déjà un serveur web (IIS, nginx…) sur ces ports, fais-le pointer vers `http://localhost:3100`
au lieu d'installer Caddy.

## Vérifier

- `https://wiki.storyvrp.fr` affiche le wiki ;
- `https://wiki.storyvrp.fr/staff/` → « Se connecter avec Discord » → la liste des pages.
