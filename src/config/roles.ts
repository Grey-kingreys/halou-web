/**
 * Which space each back-office role of the API opens after login. This is
 * the only place where the API roles are mapped to the web spaces.
 *
 * Every role opens the admin space, whose menu shows only what the role may
 * use; /collaborator just redirects there. A role missing from this table (a custom role created in the
 * back-office) also opens the admin space.
 */

export type Space = "/admin" | "/collaborator";

const roleSpaces: Record<string, Space> = {
  "Super-administrateur": "/admin",
  Linguiste: "/admin",
  Analyste: "/admin",
};

const DEFAULT_SPACE: Space = "/admin";

export function spaceForRole(role: string): Space {
  return roleSpaces[role] ?? DEFAULT_SPACE;
}
