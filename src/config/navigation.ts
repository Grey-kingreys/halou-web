import type { NavIconName } from "@/components/nav-icon";

/** One entry of a side navigation. `exact` matches only the page itself, not its sub-pages. */
export type NavLink = { href: string; label: string; icon: NavIconName; exact?: boolean };

/** Entries of the admin side navigation, in display order. */
export const adminNavigation: NavLink[] = [
  { href: "/admin", label: "Statistiques", icon: "stats", exact: true },
  { href: "/admin/missions", label: "Missions", icon: "missions" },
  { href: "/admin/voix", label: "Voix", icon: "voices" },
  { href: "/admin/langues", label: "Langues", icon: "languages" },
  { href: "/admin/export", label: "Export", icon: "export" },
];

/** The collaborator space is a single page for now. */
export const collaboratorNavigation: NavLink[] = [
  { href: "/collaborator", label: "Accueil", icon: "home", exact: true },
];
