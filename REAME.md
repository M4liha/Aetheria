# Aetheria

Aetheria est un site pour les écrivains et leurs lecteurs. Les écrivain·e·s publient leurs œuvres (romans, poésie, nouvelles…) partie par partie, avec un éditeur de texte riche. Les lecteurs et lectrices lisent, réagissent, commentent et rangent leurs œuvres préférées dans des collections.

Projet intégrateur — Programmation Web II (420-248-AH), Collège Ahuntsic.

Réalisé par Maliha Mamun.

## Technologies

- **Supabase** : base de données PostgreSQL, authentification, sécurité par rangée (RLS) et Storage (photos de profil et couvertures).
- **Express 5** (Node.js) : API REST qui valide les données et parle à Supabase avec le jeton de l'utilisateur.
- **Vue 3 + Vue Router** : application d'une seule page, chargée par CDN (aucune étape de build).
- **CKEditor 5** : éditeur de texte riche pour écrire les parties.
- **DOMPurify** : nettoie le HTML des parties avant de l'afficher.

## Installation

### 1. Base de données (Supabase)

1. Créer un projet sur [supabase.com](https://supabase.com).
2. **SQL Editor** → exécuter `db/init.sql` (tables, déclencheurs, politiques RLS, buckets Storage).
3. **Authentication → Users** → créer les deux comptes de démo (voir plus bas). Si l'inscription demande une confirmation par courriel, désactiver **Confirm email** dans *Authentication → Sign In / Providers → Email*.
4. **SQL Editor** → exécuter `db/data.sql` (profils, œuvres, parties, commentaire, réactions et collections de démo).

`db/data.sql` peut être exécuté plusieurs fois : il nettoie d'abord le contenu des deux comptes de démo.

### 2. Serveur

```bash
cd server
npm install
```

Copier `server/.env-exemple` en `server/.env` et le remplir :

```
SUPABASE_URL=https://<votre-projet>.supabase.co
SUPABASE_ANON_KEY=<clé publishable du projet>
PORT=3000
```

Utiliser la clé **publishable** (anon), jamais la clé secrète (service_role).

```bash
npm run dev
```

Le site est accessible à http://localhost:3000.

### 3. Client

Dans `client/scripts/config.js`, mettre la **même URL et la même clé publishable** que dans le `.env`, ainsi qu'une clé de licence CKEditor (clé gratuite sur [ckeditor.com](https://ckeditor.com)).

Le client est servi par Express : il n'y a rien d'autre à lancer.

## Comptes de démo

| Rôle | Nom | Courriel | Mot de passe |
| --- | --- | --- | --- |
| Écrivaine | Luna Vale (@lunavale) | writer@aetheria.test | projetfinal2026 |
| Lecteur | Noah Brooks (@noahreads) | reader@aetheria.test | projetfinal2026 |

Ces comptes sont fictifs. Les textes publiés par Luna Vale sont mes propres écrits.

## Cas d'utilisation

1. **S'inscrire, se connecter et se déconnecter.**
2. **Découvrir des œuvres** : recherche par texte et filtre par tag sur l'accueil.
3. **Lire une œuvre** partie par partie (Précédente / Suivante).
4. **Réagir et commenter** : réactions sur les œuvres et les commentaires ; modifier ou supprimer ses propres commentaires.
5. **Gérer ses collections** : créer, choisir la visibilité (publique, non listée, privée), ajouter, réordonner et retirer des œuvres, supprimer une collection.
6. **Devenir écrivain·e** à partir d'un compte lecteur.
7. **Écrire une œuvre** : titre, description, couverture, statut (brouillon, publiée, archivée), visibilité, tags, et parties écrites avec CKEditor.
8. **Modifier son profil** : prénom, nom, nom d'utilisateur unique et photo de profil.
9. **Voir la page publique d'un·e écrivain·e** : ses œuvres et ses collections publiques.

## Écrans

| Écran | Route | Accès |
| --- | --- | --- |
| Accueil (recherche, tags) | `/` | Tout le monde |
| Connexion | `/login` | Tout le monde |
| Inscription | `/register` | Tout le monde |
| Œuvre (lecture, réactions, commentaires) | `/articles/:id` | Tout le monde |
| Mes œuvres | `/write` | Connecté·e |
| Éditeur (nouvelle œuvre / modifier) | `/write/new`, `/write/:id` | Écrivain·e |
| Profil | `/profile` | Connecté·e |
| Collection | `/collections/:id` | Selon la visibilité |
| Page d'un·e écrivain·e | `/writers/:id` | Tout le monde |
| Page introuvable | toute autre adresse | Tout le monde |

Le routeur redirige vers la connexion quand une page demande d'être connecté·e, puis ramène à la page demandée.

## API REST

Toutes les routes commencent par `/api`. 🔒 = connexion requise (sinon **401**).

| Méthode | Route | Description |
| --- | --- | --- |
| GET | /articles | Œuvres publiées (filtres `?q=` et `?tag=`) |
| GET | /articles/mine 🔒 | Mes œuvres |
| GET | /articles/:id | Une œuvre |
| POST | /articles 🔒 | Créer une œuvre (écrivain·e) |
| PUT | /articles/:id 🔒 | Modifier son œuvre |
| DELETE | /articles/:id 🔒 | Supprimer son œuvre |
| GET | /articles/:id/chapters | Parties d'une œuvre |
| POST | /articles/:id/chapters 🔒 | Ajouter une partie |
| PUT | /chapters/:id 🔒 | Modifier une partie |
| DELETE | /chapters/:id 🔒 | Supprimer une partie |
| GET | /articles/:id/comments | Commentaires d'une œuvre |
| POST | /articles/:id/comments 🔒 | Commenter |
| PUT | /comments/:id 🔒 | Modifier son commentaire |
| DELETE | /comments/:id 🔒 | Supprimer son commentaire |
| GET | /articles/:id/reactions | Réactions d'une œuvre |
| PUT / DELETE | /articles/:id/reaction 🔒 | Mettre / retirer sa réaction |
| GET | /comments/:id/reactions | Réactions d'un commentaire |
| PUT / DELETE | /comments/:id/reaction 🔒 | Mettre / retirer sa réaction |
| GET | /users/me 🔒 | Mon profil |
| PUT | /users/me 🔒 | Modifier mon profil |
| POST | /users/me/become-author 🔒 | Devenir écrivain·e |
| GET | /users/:id | Profil public d'un·e écrivain·e |
| GET | /collections/mine 🔒 | Mes collections |
| GET | /collections/:id | Une collection |
| POST | /collections 🔒 | Créer une collection |
| PUT | /collections/:id 🔒 | Modifier une collection |
| DELETE | /collections/:id 🔒 | Supprimer une collection |
| POST | /collections/:id/articles 🔒 | Ajouter une œuvre à une collection |
| PUT | /collections/:id/articles/:articleId 🔒 | Changer la position d'une œuvre |
| DELETE | /collections/:id/articles/:articleId 🔒 | Retirer une œuvre |

### Codes de réponse

| Code | Quand |
| --- | --- |
| 401 | Pas connecté·e sur une route 🔒 |
| 403 | Modifier ou supprimer le contenu de quelqu'un d'autre (œuvre, partie, commentaire, collection), ou créer une œuvre sans être écrivain·e |
| 404 | Ressource inexistante ou non visible |
| 409 | Doublon : nom d'utilisateur déjà pris, numéro de partie déjà utilisé, œuvre déjà dans la collection |
| 422 | Données invalides, avec un message par champ |

## Fonctionnalité distinctive

L'écriture **en parties avec un éditeur riche** : l'écrivain·e met en forme son texte avec CKEditor (titres, gras, citations, listes, alignement, surlignage…), le HTML est enregistré dans la base, puis nettoyé avec DOMPurify avant d'être affiché au lecteur. Le site offre aussi des **collections ordonnées** avec trois niveaux de visibilité, des **couvertures et photos de profil** stockées dans Supabase Storage, des **messages en pop-up** et un **mode sombre** mémorisé dans le navigateur.

## Sécurité

- **RLS sur toutes les tables** : chaque requête de l'API utilise le jeton de l'utilisateur connecté, donc la base applique elle-même les droits. Aucune clé secrète n'est utilisée.
- **401 / 403** : le serveur vérifie la connexion (401) et la propriété du contenu (403) avant toute modification.
- **Validation côté serveur** : chaque champ est vérifié (422 avec les erreurs par champ) ; les liens d'images doivent venir du Storage du projet.
- **HTML nettoyé** avec DOMPurify avant l'affichage (`v-html`).
- **Secrets** : le `.env` est absent du dépôt (`.gitignore`) ; seul `server/.env-exemple`, sans valeurs, est partagé. Côté client, uniquement la clé publishable.

## Structure

```
db/
  init.sql          tables, déclencheurs, fonctions, politiques RLS, buckets Storage
  data.sql          données de départ (comptes de démo, œuvres, collections)
server/
  index.js          application Express
  routes/           une route par ressource (articles, chapters, comments, users, collections)
  services/         logique et requêtes Supabase
  middleware/       authentification et gestion des erreurs
  utils/            HttpError et validation
client/
  index.html        page unique (import map : Vue, Vue Router, Supabase, DOMPurify, CKEditor)
  css/style.css     thème clair et sombre
  images/           icônes et décorations (SVG)
  scripts/
    api.js          tous les appels à l'API
    router.js       routes et page introuvable
    session.js      session Supabase et profil
    views/          un fichier par écran
    components/     en-tête, pied de page, cartes, réactions, avatar, pop-ups…
```

## Limites et suite

- Les couvertures et photos des données de démo pointent vers le Storage du projet Supabase d'origine. Dans un nouveau projet, il suffit d'en téléverser de nouvelles depuis le site.
- Les tables `assets` (ressources liées à une œuvre) et `article_refs` (références entre œuvres) existent déjà dans la base, mais ne sont pas encore utilisées par l'interface : c'est la prochaine étape, qui n'a pas était realisé pour ce projet.

## Utilisation de l'IA

Voir [DECLARATION.md](DECLARATION.md).