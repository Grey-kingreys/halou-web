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

## La charte Koumakaan (D54)

Le fond est blanc. La charte officielle est un **accent** : vert foncé `#0B6B12` (survol `#02500F`) pour les boutons principaux et l'élément actif du menu, vert clair `#229C17` (reflets `#29AD20`) pour les barres, jaune or `#FECF06`, jaune d'ondes `#FEC305` et orange `#FDA604` pour les badges, la progression et les accents. Le texte posé sur le jaune, l'orange et le vert clair est toujours foncé, jamais blanc. Le rouge ne sert que pour les erreurs et les actions destructives. Aucun grand aplat vert foncé. Tout est en couleurs pleines, jamais de dégradé. Le fond de remplissage et la couleur de texte de marque sont deux jetons séparés : le vert principal sert de fond de bouton, mais il ne se lit pas comme texte sur fond sombre, d'où `brand` (texte de marque).

| Famille | Jetons | Clair | Sombre |
|---|---|---|---|
| fonds | `background`, `surface`, `surface-muted`, `tint` | `#FFFFFF`, `#FFFFFF`, `#F6F8F6` (menu latéral), `#EDF6ED` | `#0B120C`, `#121B13`, `#0E160F`, `#15231A` |
| texte et traits | `text`, `muted`, `border`, `border-control`, `nav` | `#0C1F0E`, `#4B5D4D`, `#E0E8E0`, `#6F8671`, texte | `#E8F1E9`, `#A3B8A5`, `#223324`, `#6F8F72`, `#D6E5D7` |
| vert foncé (action principale) | `primary`, `primary-hover`, `on-primary` | `#0B6B12`, `#02500F`, blanc | `#1A8722`, `#157019`, blanc |
| vert en texte | `brand` | `#0B6B12` | `#5ED36A` |
| vert clair (graphiques, reflets) | `green-light`, `green-highlight` | `#229C17`, `#29AD20` (jamais de blanc dessus) | `#3DB535`, `#4CC444` |
| danger (erreurs, destructif) | `danger`, `on-danger`, `danger-soft` | `#C4101F`, blanc, `#FCE9EB` | `#FF9AA6`, `#0B120C`, `#3A1A22` |
| orange (avertissement) | `warning`, `on-warning` | `#FDA604`, `#0C1F0E` | identique |
| succès | `success`, `on-success`, `success-text`, `success-soft` | `#229C17`, `#0C1F0E`, `#0B6B12`, `#E4F4E2` | `#229C17`, `#0C1F0E`, `#7FDC86`, `#133A17` |
| jaune | `gold`, `gold-wave`, `on-gold`, `gold-bar`, `gold-text`, `gold-soft` | `#FECF06`, `#FEC305`, `#0C1F0E`, `#FECF06`, `#6B4E00`, `#FFF6CC` | idem, texte `#FED95A`, fond doux `#33290A` |
| pastille neutre, survol | `neutral-soft` | `#E3EAE3` | `#1F2F21` |

Règles d'emploi : jamais de texte blanc sur le jaune, l'orange ni le vert clair ; la barre de progression est jaune dans une piste à contour `border-control` (le jaune seul n'atteint pas 3:1 sur blanc, le contour oui) ; les états (badges) sont toujours écrits en toutes lettres, la teinte n'est qu'un second indice. Police : Poppins (400, 500, 600, 700). Échelle de texte resserrée mais aérée : corps 14 px, petits textes 13 px, titres de section 16 px, titre de page 22 px, icônes de 16 px (`size-icon`). Rayons : contrôles, champs, badges et entrées du menu 8 px (`rounded-control`), cartes 12 px (`rounded-card`). Aucune ombre. Menu latéral : tiroir sous 768 px (bouton « Menu », fond, touche Échap), fixe au-dessus. Logo officiel : `public/koumakaan-logo.png` (source), `koumakaan-logo-wide.png` (recadré, page de connexion), `koumakaan-mark.png` (micro, menu), `app/icon.png`, `apple-icon.png`, `favicon.ico`.

## Contrastes (WCAG AA)

Minimum 4,5:1 pour le texte, 3:1 pour les bordures de champs, les barres et l'anneau de focus. Valeurs calculées (formule de luminance relative WCAG 2).

| Paire | Clair | Sombre |
|---|---|---|
| `text` sur `background` / `surface-muted` / `tint` | 17,2 / 16,2 / 15,6 | 16,5 (fond), 14,1 (`tint`) |
| `muted` sur `background` / `surface-muted` / `tint` | 7,1 / 6,6 / 6,4 | 9,0 / 8,7 / 7,7 |
| `muted` sur `neutral-soft` | 5,8 | 6,7 |
| `on-primary` sur `primary` / `primary-hover` | 6,7 / 9,7 | 4,6 / 6,2 |
| `brand` sur `background` / `surface-muted` / `tint` | 6,7 / 6,3 / 6,1 | 9,9 / 9,2 (`surface`) / 8,6 |
| `border-control` sur `background` (3:1) | 3,9 | 5,3 |
| `green-light` sur `background` (3:1) | 3,6 | 7,1 |
| `primary` sur `background` (3:1) | 6,7 | 4,3 |
| `danger` sur `background` / `danger-soft` | 6,1 / 5,2 | 9,4 / 7,7 |
| `on-danger` sur `danger` | 6,1 | 9,4 |
| `success-text` sur `success-soft` | 5,9 | 7,6 |
| `gold-text` sur `background` / `gold-soft` | 7,7 / 7,1 | 13,8 / 10,5 |
| `on-gold` sur `gold` / `gold-wave` | 11,6 | 11,6 |
| `on-warning` sur `warning` | 8,7 | 8,7 |
| `on-success` sur `success` | 4,8 | 4,8 |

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
| `--kk-touch-compact` | hauteur 48 px des petits boutons (actions de ligne, texte plus petit) | `h-control-sm` |
| `--kk-touch-min` | hauteur 48 px des boutons, champs et liens cliquables | `h-control`, `min-h-control` |
| `--kk-touch-large` | hauteur 48 px des actions principales d'un écran et de la connexion (marges plus larges) | `h-control-lg` |
| `--kk-space-page` | marge intérieure des pages | `p-page` |
| `--kk-size-sidebar` | largeur de la navigation latérale | `w-sidebar` |
| `--kk-size-content` | largeur maximale du contenu | `max-w-content` |
| `--kk-size-form` | largeur maximale des formulaires et messages | `max-w-form` |
| `--kk-size-login` | largeur de la carte de connexion (400 px) | `max-w-login` |

Toute cible (bouton, champ, lien, case à cocher avec son libellé) fait au moins 48 px de haut et de large, sur tous les écrans : les trois hauteurs tactiles ne se distinguent plus que par leurs marges et la taille du texte. Les trois hauteurs tactiles et la largeur de la carte de connexion sont identiques sur tous les écrans (bloc commun en tête de `sizes.css`). Rayons, ombres et échelle d'espacement fixe (`p-4`, `gap-6`, jusqu'à `p-20`...) ne dépendent pas de l'écran : ils sont dans `tailwind.css`.

## Classes d'écran

| Classe | Largeur |
|---|---|
| téléphone (par défaut) | moins de 768 px |
| tablette | à partir de 768 px |
| bureau | à partir de 1024 px |
| grand écran | à partir de 1536 px |

Pour déplacer un seuil, changer le `min-width` du bloc dans `sizes.css`. Pour ajouter une classe d'écran, copier un bloc `@media` entier : chaque bloc redéfinit **toutes** les variables de taille d'écran. Les préfixes de mise en page Tailwind (`md:`, `lg:`) restent sur les seuils par défaut (768 px, 1024 px) : les garder alignés avec ces blocs. Sous 768 px le menu latéral se replie en barre du haut avec un bouton « Menu ».

Cette plateforme est un outil de bureau dense. L'application des contributeurs a son propre thème, avec les mêmes noms de variables mais des tailles bien plus grandes.
