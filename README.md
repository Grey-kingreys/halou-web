# Kumakaan, plateforme web

Plateforme Next.js des administrateurs et des collaborateurs de Kumakaan, l'application de collecte vocale en pular, soussou et malinké. Fonctionnalités et identifiants (WEB-xx) : `../docs/fonctionnalites.md`, section 2.

Stack : Next.js 16 (App Router, Cache Components, `proxy.ts`), React 19, Tailwind CSS 4, TypeScript. Client de l'API typé par `openapi-typescript` et `openapi-fetch` à partir du contrat `../api/openapi.json`. Gestionnaire de paquets : **npm** (`package-lock.json` versionné).

## Démarrage

Prérequis : Node.js 22 ou plus, l'API démarrée (voir `../api/README.md`).

```bash
npm ci                       # installe les dépendances verrouillées
cp .env.example .env.local   # valeurs de dev factices, à adapter
npm run dev                  # plateforme sur http://localhost:4101
```

L'API écoute sur le port 4100 en développement : la plateforme utilise donc le port 4101 (`npm run dev` et `npm run start`).

Compte de démonstration : celui créé par le seed de l'API (voir `../api/README.md`, variables `DEMO_ADMIN_*` dans `../api/.env`).

## Variables d'environnement

Décrites dans `.env.example`. `.env.local` n'est jamais versionné.

| Variable | Rôle |
|---|---|
| `API_BASE_URL` | origine de l'API, sans le préfixe `/api/v1` (les chemins du contrat le contiennent déjà). Lue uniquement côté serveur. |

## Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | serveur de développement (port 4101) |
| `npm run build` puis `npm run start` | build et lancement de production |
| `npm run typecheck` | vérification des types (`tsc --noEmit`) |
| `npx eslint .` | lint sans correction |
| `npm run api:types` | régénère `src/lib/api/schema.d.ts` depuis `../api/openapi.json` |

`tsc` s'appuie sur les types de routes générés par Next (`PageProps`, `LayoutProps`) : lancer `npm run build` ou `npm run dev` une fois avant `npm run typecheck` sur un clone neuf.

## Régénérer les types de l'API

Après tout changement du contrat côté API (`pnpm openapi:export` dans `../api`) :

```bash
npm run api:types
```

puis versionner `src/lib/api/schema.d.ts`. Ce fichier est généré : ne jamais le modifier à la main, et ne jamais redéclarer un type de domaine. On importe les types depuis `components["schemas"]` (par exemple `components["schemas"]["PromptDto"]`).

## Arborescence

```
src/
  proxy.ts                      contrôle d'accès optimiste : /admin pour ADMIN, /collaborator pour COLLABORATOR
  app/
    layout.tsx                  racine : police, langue fr, métadonnées
    globals.css                 importe les fichiers de src/theme/
    page.tsx                    / : redirige vers l'espace du rôle ou vers /login
    error.tsx, not-found.tsx    erreur et page introuvable, message humain et action
    login/                      connexion (WEB-01) : page, formulaire, server action
    admin/                      espace administrateur, navigation latérale
      page.tsx                  statistiques (WEB-02)
      missions/                 liste des missions (WEB-03), création et import (formulaires à brancher)
      export/                   export Hugging Face (WEB-04) ; download/route.ts relaie l'archive de l'API
      loading.tsx, error.tsx    chargement et erreur de l'espace, la navigation reste visible
    collaborator/               espace collaborateur, maquette statique (WEB-07)
  components/
    ui/                         primitives du design system (Button, TextField, SelectField, Card, EmptyState, Notice, PageHeader, RetryButton)
    logout-button.tsx           bouton de déconnexion, partagé par les deux espaces
  config/
    env.ts                      variables d'environnement serveur validées au chargement
    navigation.ts               entrées de la navigation admin
    app.ts                      nom de l'application
  theme/                        couleurs, tailles par classe d'écran, lien avec Tailwind (README.md dedans)
  lib/
    api/schema.d.ts             types générés depuis le contrat (ne pas modifier)
    api/client.ts               client typé, côté serveur uniquement (jeton lu dans le cookie)
    auth/token.ts               noms des cookies, lecture du rôle dans le JWT (partagé avec proxy.ts)
    auth/session.ts             compte connecté (rôle, email) pour les server components
    auth/actions.ts             server action de déconnexion
    labels.ts                   libellés français des valeurs de l'API (langues, thèmes, statuts...)
```

## Authentification

- `/login` appelle `POST /api/v1/auth/login` dans une server action, puis enregistre le JWT dans un cookie `kumakaan_token` (httpOnly, `secure` en production, `sameSite=lax`, durée de vie alignée sur l'expiration du JWT) et l'email dans `kumakaan_email`.
- `proxy.ts` décode le rôle du JWT (sans vérifier la signature) pour rediriger vers `/login` ou vers le bon espace. **L'API reste l'autorité** : elle vérifie le jeton à chaque appel.
- Toute réponse 401 de l'API renvoie vers `/login?expired=1`, qui invite à se reconnecter.
- Le JWT ne quitte jamais le serveur : les appels passent par `src/lib/api/client.ts` (importe `server-only`), y compris le téléchargement de l'export, relayé par `app/admin/export/download/route.ts`.

## Thème et configuration

- **Thème** (`src/theme/`) : couleurs (`colors.css`), tailles qui changent selon l'écran (`sizes.css`, une valeur par classe d'écran : téléphone, tablette, bureau, grand écran) et lien avec les classes Tailwind (`tailwind.css`). Pour changer une couleur, une taille ou une classe d'écran, voir `src/theme/README.md`. Cette plateforme a son propre thème, indépendant de celui de l'application des contributeurs.
- **Configuration** (`src/config/`) : `env.ts` lit et valide `API_BASE_URL` au chargement (message clair si elle manque, plus de valeur par défaut : copier `.env.example` en `.env.local` avant `npm run dev` ou `npm run build`), `navigation.ts` liste les entrées de la navigation admin, `app.ts` porte le nom de l'application. Le port et les noms de cookies restent où ils sont.

## Conventions


**Où ranger quoi.**
- Composant propre à une page : à côté de la page, dans son dossier de route (ex. `app/admin/admin-nav.tsx`).
- Composant utilisé par plusieurs routes : `src/components/`. Primitive visuelle générique pilotée par props : `src/components/ui/`.
- Accès aux données et logique serveur : `src/lib/`. Un nouvel appel à l'API passe par `callApi` (`src/lib/api/client.ts`), qui distingue « injoignable », « pas encore disponible » (501) et « échec », et renvoie vers la connexion sur un 401.
- N'ajouter une abstraction qu'à la troisième répétition.

**Tokens.** Couleurs, rayons, ombres et espacements viennent uniquement de `src/theme/` (voir `src/theme/README.md`). Les palettes et échelles par défaut de Tailwind sont désactivées : seuls les utilitaires issus des tokens existent.
- Couleurs sémantiques, en clair et en sombre (`prefers-color-scheme`) : `background`, `surface`, `text`, `muted`, `border`, `border-control`, `primary`, `primary-hover`, `on-primary`, `danger`, `on-danger`, `success`, `accent`, `on-accent`, `focus`. Trois couleurs seulement (vert, jaune, rouge du drapeau guinéen), pleines, sans dégradé : voir `src/theme/README.md`. Chaque couple texte et fond respecte WCAG AA (4,5:1 pour le texte, 3:1 pour les bordures de champs et l'anneau de focus).
- Rayons par rôle : `rounded-control` (boutons, champs), `rounded-card` (cartes, encadrés).
- Ombres : `shadow-none`, `shadow-sm`, `shadow-md`.
- Espacements : 0, 1, 2, 3, 4, 6, 8, 10, 12, 16 (multiples de 0,25 rem).
- Tailles qui suivent l'écran (téléphone, tablette, bureau, grand écran) : `text-hint`, `text-body`, `text-heading`, `text-title`, `text-stat`, `h-control`, `h-control-sm`, `p-page`, `w-sidebar`, `max-w-content`, `max-w-form`.
- Pas de couleur, de rayon ou d'espacement en valeur arbitraire (`[...]`) : ajouter un token si besoin.

**Primitives.** Un bloc se délimite par sa bordure, son fond ou son ombre, jamais par les trois. Tout élément interactif garde un focus visible au clavier (`outline-focus`). Un lien qui ressemble à un bouton utilise `buttonClasses({ variant, size })`.

**Textes visibles.** En français, avec le vocabulaire des administrateurs et des collaborateurs. Aucun terme technique à l'écran (liste dans `../docs/ORCHESTRATOR.md`, sections 1 et 14). Chaque appel réseau affiche un message humain avec une action (réessayer, revenir, se reconnecter) ; chaque liste vide explique quoi faire. Jamais de tiret cadratin ni demi-cadratin.

**Code.** Identifiants et commentaires en anglais. Une fonctionnalité pas encore branchée porte un commentaire `// TODO(<ID>): ...` avec l'identifiant de `../docs/fonctionnalites.md`.
