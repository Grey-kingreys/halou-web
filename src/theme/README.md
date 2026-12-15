# Thème de la plateforme web

Tout ce qui décide de l'apparence est ici. Les composants n'écrivent jamais une couleur ou une taille eux-mêmes : ils utilisent les classes issues de ces fichiers (`bg-surface`, `text-hint`, `h-control`, `p-page`, `max-w-content`...).

| Fichier | Contenu |
|---|---|
| `colors.css` | couleurs, en clair et en sombre |
| `sizes.css` | tailles qui changent avec l'écran, une valeur par classe d'écran, et les hauteurs tactiles fixes |
| `tailwind.css` | rayons, ombres, échelle d'espacement, et lien entre les variables et les classes |

## Clair et sombre

- **Clair par défaut**, quel que soit le réglage du système : il n'y a aucun `prefers-color-scheme` dans le thème.
- **Sombre seulement sur choix explicite** : l'interrupteur « Mode sombre » du menu utilisateur appelle l'action serveur `setTheme` (`src/lib/theme-actions.ts`), qui écrit le cookie `kk_theme` (`light` ou `dark`, 1 an, `sameSite: lax`) puis `revalidatePath("/", "layout")`.
- `app/layout.tsx` lit ce cookie côté serveur (`readTheme`, `src/lib/theme.ts`) et pose `data-theme` sur `<html>` : pas de flash au chargement. Comme `cacheComponents` est actif, le document est rendu dans un `Suspense` (lecture de cookie).
- `colors.css` redéfinit les jetons dans le bloc `:root[data-theme="dark"]`. Aucun composant n'utilise `dark:`.

## La charte Koumakaan

Le fond est blanc. La charte est un **accent** : vert principal pour les boutons principaux et l'élément actif du menu, vert clair pour les barres, doré pour les badges et la progression, couleurs de la Guinée pour les états. Aucun grand aplat vert foncé. Tout est en couleurs pleines, jamais de dégradé. Le fond de remplissage et la couleur de texte de marque sont deux jetons séparés : le vert principal sert de fond de bouton, mais il ne se lit pas comme texte sur fond sombre, d’où `brand` (texte de marque).

| Famille | Jetons | Clair | Sombre |
|---|---|---|---|
| fonds | `background`, `surface`, `surface-muted`, `tint` | `#FFFFFF`, `#FFFFFF`, `#F7F9F8` (menu latéral), `#EEF5F1` (panneau de connexion, pastilles) | `#0B1210`, `#111B17`, `#0E1613`, `#12201A` |
| texte et traits | `text`, `muted`, `border`, `border-control`, `nav` | `#052A1C`, `#4A5D54`, `#E4EDE7`, `#6B8377`, texte | `#E9F1ED`, `#A2B6AC`, `#22332B`, `#6D8A7B`, `#D4E3DB` |
| vert principal | `primary`, `primary-hover`, `on-primary` | `#0C5A3B`, `#08472E`, blanc | `#178055`, `#126B47`, blanc |
| vert en texte | `brand` | `#0C5A3B` | `#4CC590` |
| vert clair (graphiques, éléments actifs) | `green-light` | `#1A9A64` (jamais de blanc dessus) | `#36B57D` |
| danger | `danger`, `on-danger`, `danger-soft` | `#CE1126`, blanc, `#FCE9EB` | `#FF9AA6`, `#0B1210`, `#3A1A22` |
| avertissement | `warning`, `on-warning` | `#E5A500`, `#052A1C` (jamais blanc) | identique |
| succès | `success`, `on-success`, `success-text`, `success-soft` | `#009460`, `#02140D`, `#127A50`, `#E3F3EA` | `#009460`, `#02140D`, `#7FD9AE`, `#113626` |
| doré | `gold`, `on-gold`, `gold-light`, `gold-bar`, `gold-text`, `gold-soft` | `#D9A441`, `#052A1C`, `#F6D27A`, `#9E6E1C`, `#7A5414`, `#FDF3DA` | idem, barres `#C38F28`, texte `#F6D27A`, fond doux `#33290F` |
| pastille neutre, survol | `neutral-soft` | `#E4EDE7` | `#1F2F27` |

Règles d’emploi : jamais de texte blanc sur le doré ni sur le vert clair ; le rouge vif d’enregistrement (REC) est réservé à l’application des contributeurs et n’existe pas ici ; les états (badges) sont toujours écrits en toutes lettres, la teinte n’est qu’un second indice. Police : Poppins (400, 500, 600, 700), titres en 700, boutons en 600, textes en 400. Rayons : contrôles, champs, badges et entrées du menu 8 px (`rounded-control`), cartes 12 px (`rounded-card`), pastille pleine réservée aux barres, avatar et interrupteur. Aucune ombre sur les boutons ni les cartes. Icônes du menu : `components/nav-icon.tsx`, trait 1,75, taille `size-icon` (1,25 rem, `--kk-size-icon`).

## Contrastes (WCAG AA)

Minimum 4,5:1 pour le texte, 3:1 pour les bordures de champs, les barres et l'anneau de focus. Valeurs calculées (formule de luminance relative WCAG 2).

| Paire | Clair | Sombre |
|---|---|---|
| `text` sur `background` / `surface-muted` / `tint` | 15,5 / 14,7 / 14,0 | 16,5 / 16,0 / 14,7 |
| `muted` sur `background` / `surface-muted` / `tint` | 7,0 / 6,7 / 6,4 | 8,9 / 8,6 / 7,9 |
| `nav` sur `surface-muted` | 14,7 | 13,8 |
| `on-primary` sur `primary` / `primary-hover` | 8,3 / 10,8 | 4,9 / 6,5 |
| `brand` sur `background` / `surface-muted` / `tint` | 8,3 / 7,8 / 7,5 | 8,8 / 8,5 / 7,8 |
| `border-control` sur `background` (3:1) | 4,1 | 5,0 |
| `green-light` sur `background` (3:1) | 3,6 | 7,3 |
| `gold-bar` sur `background` (3:1) | 4,5 | 6,6 |
| `danger` sur `background` / `danger-soft` | 5,6 / 4,8 | 9,4 / 7,7 |
| `on-danger` sur `danger` | 5,6 | 9,4 |
| `success-text` sur `background` / `success-soft` | 5,4 / 4,7 | 11,2 / 7,9 |
| `gold-text` sur `background` / `gold-soft` | 6,8 / 6,1 | 13,0 / 9,8 |
| `muted` sur `neutral-soft` | 5,9 | 6,6 |
| `on-gold` sur `gold`, `on-warning` sur `warning` | 6,9, 7,2 | identique |
| `on-success` sur `success` | 4,9 | 4,9 |

## Changer une couleur

1. Dans `colors.css`, modifier la valeur dans le bloc clair (`:root`) **et** dans le bloc sombre (`:root[data-theme="dark"]`).
2. Vérifier le contraste WCAG AA : 4,5:1 pour le texte, 3:1 pour les bordures de champs et l'anneau de focus. Chaque couleur `on-*` est le texte posé sur le fond du même nom.

Ajouter une couleur : la déclarer dans `colors.css` (clair et sombre), puis dans `tailwind.css` sous `--color-*`.

## Changer une taille

Dans `sizes.css`, trouver la variable et modifier sa valeur dans le bloc de la classe d'écran voulue.

| Variable | Rôle | Classe |
|---|---|---|
| `--kk-text-hint` | petits libellés, aides, colonnes de tableau | `text-hint` |
| `--kk-text-body` | corps de texte, saisie | `text-body` |
| `--kk-text-heading` | titres de section | `text-heading` |
| `--kk-text-title` | titre de page | `text-title` |
| `--kk-text-stat` | grands chiffres des statistiques | `text-stat` |
| `--kk-touch-compact` | hauteur 32 px des petits boutons (actions de ligne) | `h-control-sm` |
| `--kk-touch-min` | hauteur 40 px des boutons et champs | `h-control` |
| `--kk-touch-large` | hauteur 48 px des actions principales d'un écran et de la connexion | `h-control-lg` |
| `--kk-space-page` | marge intérieure des pages | `p-page` |
| `--kk-size-sidebar` | largeur de la navigation latérale | `w-sidebar` |
| `--kk-size-content` | largeur maximale du contenu | `max-w-content` |
| `--kk-size-form` | largeur maximale des formulaires et messages | `max-w-form` |
| `--kk-size-login` | largeur de la carte de connexion (400 px) | `max-w-login` |

Les trois hauteurs tactiles et la largeur de la carte de connexion sont identiques sur tous les écrans (bloc commun en tête de `sizes.css`). Rayons, ombres et échelle d'espacement fixe (`p-4`, `gap-6`, jusqu'à `p-20`...) ne dépendent pas de l'écran : ils sont dans `tailwind.css`.

## Classes d'écran

| Classe | Largeur |
|---|---|
| téléphone (par défaut) | moins de 768 px |
| tablette | à partir de 768 px |
| bureau | à partir de 1024 px |
| grand écran | à partir de 1536 px |

Pour déplacer un seuil, changer le `min-width` du bloc dans `sizes.css`. Pour ajouter une classe d'écran, copier un bloc `@media` entier : chaque bloc redéfinit **toutes** les variables de taille d'écran. Les préfixes de mise en page Tailwind (`md:`, `lg:`) restent sur les seuils par défaut (768 px, 1024 px) : les garder alignés avec ces blocs. Sous 768 px le menu latéral se replie en barre du haut avec un bouton « Menu ».

Cette plateforme est un outil de bureau dense. L'application des contributeurs a son propre thème, avec les mêmes noms de variables mais des tailles bien plus grandes.
