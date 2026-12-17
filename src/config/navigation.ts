import type { NavIconName } from "@/components/nav-icon";

/** One entry of a side navigation. `exact` matches only the page itself, not its sub-pages. */
export type NavLink = { href: string; label: string; icon: NavIconName; exact?: boolean;
  /** Permission the API must have given to the role; without it the entry is hidden. */
  permission?: string;
};

/** Entries of the admin side navigation, in display order. */
export const adminNavigation: NavLink[] = [
  { href: "/admin", label: "Statistiques", icon: "stats", exact: true, permission: "dashboard:read" },
  { href: "/admin/missions", label: "Missions", icon: "missions", permission: "prompts:read" },
  { href: "/admin/voix", label: "Voix", icon: "voices", permission: "recordings:read" },
  { href: "/admin/moderation", label: "Modération", icon: "moderation", permission: "moderation:read" },
  { href: "/admin/contributeurs", label: "Contributeurs", icon: "contributors", permission: "contributors:read" },
  { href: "/admin/recompenses", label: "Récompenses", icon: "rewards", permission: "rewards:manage" },
  { href: "/admin/campagnes", label: "Campagnes", icon: "campaigns", permission: "campaigns:manage" },
  { href: "/admin/langues", label: "Langues", icon: "languages", permission: "dashboard:read" },
  { href: "/admin/donnees", label: "Données", icon: "export", permission: "dataset:export" },
  { href: "/admin/comptes", label: "Comptes", icon: "accounts", permission: "users:manage" },
  { href: "/admin/roles", label: "Rôles", icon: "roles", permission: "users:manage" },
  { href: "/admin/journal", label: "Journal", icon: "journal", permission: "audit:read" },
];

/** Entries of the collaborator space (labs, NGOs, operators). */
export const collaboratorNavigation: NavLink[] = [
  { href: "/collaborator", label: "Mes campagnes", icon: "campaigns", exact: true, permission: "campaigns:own" },
  { href: "/collaborator/nouvelle", label: "Nouvelle campagne", icon: "missions", permission: "campaigns:own" },
  { href: "/collaborator/echantillons", label: "Échantillons", icon: "voices", permission: "samples:listen" },
];
