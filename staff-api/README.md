# Espace staff du wiki Story V

Petit serveur Node 22 sans dépendance. Caddy sert le site construit et envoie `/api/*` vers `127.0.0.1:3100`.
Le staff se connecte avec Discord sur `/staff/`. Chaque publication est un commit sur `main`, que le VPS reconstruit et met en ligne en 1 à 2 minutes.

## Sur le VPS (Debian)

- Service systemd `storyv-wiki-staff`, port 3100, écoute locale seulement.
- Réglages et secrets dans `/opt/storyv-wiki-staff/staff.env` (modèle : `.env.example`). Rien ne va dans le dépôt, qui est public.
- S'il manque un réglage, le service démarre quand même : il écrit ce qui manque dans `journalctl -u storyv-wiki-staff` et `/staff/` affiche que l'espace est fermé.

## Réglages

- **Discord** : application « Story V - Support », OAuth2, redirection exacte `https://storyvrp.fr/api/callback`.
- **GITHUB_TOKEN** : jeton « fine-grained » limité à ce dépôt, permission Contents en lecture et écriture.
- **Connexion** : avec Discord si `DISCORD_CLIENT_SECRET` est rempli, sinon par un code que le bot envoie en message privé.
- **Avec le bot** (`BOT_URL`) : Discord donne seulement l'identité ; niveau et catégories viennent du bot (accès « Pages du wiki » du panel), `ROLES_*` et `REDACTEUR_CATEGORIES` sont ignorés.
- **Grades** (sans le bot) : seul le propriétaire du Discord staff a tous les droits sans réglage ; la permission Administrateur ne donne rien. `ROLES_ADMIN` crée, modifie et retire ; `ROLES_EDITEUR` crée et modifie ; `ROLES_REDACTEUR` modifie les pages des catégories de `REDACTEUR_CATEGORIES`.
- **JOURNAL_STAFF** : journal privé, le dossier doit appartenir à l'utilisateur du service. Le pseudo Discord du staff et le résumé qu'il écrit sont publics : ils figurent dans le message du commit et dans l'historique affiché sur le site.

Historique : `GET /api/historique`, `GET /api/version` (tout le staff), `PUT /api/restaurer` (éditeur ; page retirée : responsable), `GET /api/retirees` (responsable).
Un commit dont le message contient la ligne `Historique : non` n'est pas affiché.

Une session dure 30 jours et repart pour 30 jours à chaque jour d'utilisation. Elle est gardée à côté de `JOURNAL_STAFF` (`sessions.json`, empreintes seulement) et survit à un redémarrage. Sans le bot, rien n'est écrit sur le disque. Le rôle reste revérifié à chaque demande : le perdre coupe la session.

Sans le bot, le grade est revérifié sur Discord toutes les 5 minutes : un grade retiré peut donc encore servir pendant 5 minutes. Si Discord est en panne ou limite les demandes, le dernier grade connu reste valable jusqu'à 30 minutes après sa dernière vérification, puis tout est bloqué jusqu'au retour de Discord. Pour couper un accès tout de suite : `systemctl restart storyv-wiki-staff`.

Limites : 10 publications ou retraits et 10 images par minute et par personne, 60 000 caractères, 18 colonnes et 2 000 cases de tableau par page. Connexion : 3 par minute et par réseau, 300 par minute en tout, sauf pour les réseaux d'où un membre du staff s'est déjà connecté depuis le dernier redémarrage.

## Vérifier

`https://storyvrp.fr/api/etat` répond `{"ouvert":true,"connecte":false,"admin":false}` quand tout est branché.
