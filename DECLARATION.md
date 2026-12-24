# Déclaration d'utilisation de l'IA

## Outil utilisé
- **Claude** & **CHATGPT**: Je lui envoyais mon code, mes messages d'erreur et il m'expliquait, me guidait étape par étape ou corrigeait mon code. 

## Point de départ

- l'**idée du site** : une plateforme où des écrivain·e·s publient leurs œuvres en parties, et où des lecteurs les lisent, réagissent, commentent et font des collections ;
- le **schéma de la base de données**, que j'ai conçu moi-même dans drawDB ;
- la **base créée dans Supabase** à partir de ce schéma ;
- le **choix des technologies** : Supabase, Express, Node.js et Vue.
- les **cas d'utilisation** de Visio.
- mes oeuvres déjà existants, utilisé dans le projet. 

## Pour quoi j'ai utilisé l'IA

- **Comprendre des notions** : la sécurité par rangée (RLS), les middlewares Express, la gestion des erreurs, `ref` et `reactive` dans Vue, le routeur, le Storage de Supabase…
- **Être guidée étape par étape** : souvent, l'IA me donnait les étapes et des indices, et j'écrivais le code moi-même.
- **Corriger mes erreurs** : erreurs dans la console, imports au mauvais endroit, page blanche, erreurs 404, différences entre ma base en ligne et mon script SQL.
- **Relire mon code** et me signaler ce qui n'allait pas.
- **Rédiger la documentation** (README).

## Parties où l'IA a contribué de façon importante

### Base de données

- `db/init.sql` : l'IA m'a aidée à écrire la version finale complète du script (tables, déclencheurs, fonctions, politiques RLS, buckets Storage), à partir de mon schéma.
- `db/data.sql` : **généré par l'IA à partir de mon propre contenu**. J'ai publié mes textes sur le site, je les ai exportés, et l'IA en a fait un script de données de départ.
- Les requêtes SQL pour corriger ma base en ligne (valeurs par défaut, clés étrangères avec suppression en cascade).

### Serveur (Express)

- L'organisation en routes et services, la classe `HttpError`, les fonctions de validation, la gestion des erreurs (codes 401, 403, 404, 409, 422) et les middlewares d'authentification.
- Une partie du code des services et des routes vient de l'IA. J'en ai écrit des parties moi-même, puis elle a relu et corrigé mon code.

### Client (Vue)

- Créer des composants : il m'a conseiller de faire ça pour ensuite faire des imports dans les pages 
- L'intégration de **CKEditor** et le nettoyage du HTML avec **DOMPurify**.
- Les fonctionnalités ajoutées en cours de route : **nom d'utilisateur**, **couvertures**, **photos de profil**, **mode sombre** et **messages en pop-up**.


### Le design

- Il m'a aidé atteindre l'effet de néon et le footer. Aussi le theme de mode clair et sombre pour que les couleurs soient cohérentes. 