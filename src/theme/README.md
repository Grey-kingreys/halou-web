# Thème de la plateforme web

Tout ce qui décide de l'apparence est ici. Les composants n'écrivent jamais une couleur ou une taille eux-mêmes : ils utilisent les classes issues de ces fichiers (`bg-surface`, `text-hint`, `h-control`, `p-page`, `max-w-content`...).

| Fichier | Contenu |
|---|---|
| `colors.css` | couleurs, en clair et en sombre |
| `sizes.css` | tailles qui changent avec l'écran, une valeur par classe d'écran |
| `tailwind.css` | rayons, ombres, échelle d'espacement, et lien entre les variables et les classes |

## La règle des trois couleurs

La plateforme n'utilise que trois couleurs, celles du drapeau guinéen, toutes pleines : jamais de dégradé.

| Couleur | Valeur | Rôle |
|---|---|---|
| vert | `#0a7a46` | action principale, succès, texte de marque ; survol : variante plus sombre `#086238` |
| jaune | `#fcd116` | mise en avant ponctuelle (par exemple l'élément actif de la navigation), toujours avec du texte sombre dessus |
| rouge | `#ce1126` | danger, erreurs |

Les neutres (fond, surface, texte, texte atténué, bordures) ne comptent pas comme couleurs. Le survol d'un bouton est une variante plus sombre ou plus claire de la même teinte, jamais une nouvelle teinte. En mode sombre, le vert et le rouge passent à une variante plus claire de la même teinte (ils servent aussi de texte et seraient illisibles sur fond sombre). Ces valeurs sont les mêmes que celles de l'application des contributeurs.

## Changer une couleur

1. Dans `colors.css`, modifier la valeur dans le bloc clair **et** dans le bloc sombre (`prefers-color-scheme: dark`).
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
| `--kk-touch-min` | hauteur des boutons et champs | `h-control` |
| `--kk-touch-compact` | hauteur des petits boutons | `h-control-sm` |
| `--kk-space-page` | marge intérieure des pages | `p-page` |
| `--kk-size-sidebar` | largeur de la navigation latérale | `w-sidebar` |
| `--kk-size-content` | largeur maximale du contenu | `max-w-content` |
| `--kk-size-form` | largeur maximale des formulaires et messages | `max-w-form` |

Rayons, ombres et échelle d'espacement fixe (`p-4`, `gap-6`...) ne dépendent pas de l'écran : ils sont dans `tailwind.css`.

## Classes d'écran

| Classe | Largeur |
|---|---|
| téléphone (par défaut) | moins de 768 px |
| tablette | à partir de 768 px |
| bureau | à partir de 1024 px |
| grand écran | à partir de 1536 px |

Pour déplacer un seuil, changer le `min-width` du bloc dans `sizes.css`. Pour ajouter une classe d'écran, copier un bloc `@media` entier : chaque bloc redéfinit **toutes** les variables. Les préfixes de mise en page Tailwind (`md:`, `lg:`) restent sur les seuils par défaut (768 px, 1024 px) : les garder alignés avec ces blocs.

Cette plateforme est un outil de bureau dense. L'application des contributeurs a son propre thème, avec les mêmes noms de variables mais des tailles bien plus grandes.
