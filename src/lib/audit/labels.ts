/** What the audit log says, in plain words. The API sends French values; an unknown one is shown as received. */

const verbs: Record<string, string> = {
  Connexion: "s’est connecté(e)",
  Création: "a créé",
  Modification: "a modifié",
  Suppression: "a supprimé",
  Publication: "a publié",
  Dépublication: "a retiré de la publication",
  Archivage: "a archivé",
  Export: "a exporté",
  "Changement de statut": "a changé l’état de",
};

export const auditModules = [
  "Comptes",
  "Rôles",
  "Consignes",
  "Langues",
  "Enregistrements",
  "Modération",
  "Jeu de données",
  "Sécurité",
] as const;

export const auditLevels = [
  { value: "Info", label: "Information" },
  { value: "Avertissement", label: "À surveiller" },
  { value: "Critique", label: "Important" },
] as const;

export const auditPeriods = [
  { value: "24h", label: "Dernières 24 heures", hours: 24 },
  { value: "7j", label: "7 derniers jours", hours: 24 * 7 },
  { value: "30j", label: "30 derniers jours", hours: 24 * 30 },
] as const;

export function levelLabel(level: string): string {
  return auditLevels.find((item) => item.value === level)?.label ?? level;
}

/** « Marie Camara a créé : Comptes, abdou@x.org ». */
export function describeAction(
  actor: string,
  action: string,
  module: string,
  resource?: string | null,
  result?: string,
): string {
  const failed = result !== undefined && result !== "Succès";
  if (action === "Connexion") return failed ? `${actor} a tenté de se connecter, sans y arriver` : `${actor} s’est connecté(e)`;
  const verb = verbs[action];
  if (!verb) return `${actor} : ${action.toLowerCase()}, ${module.toLowerCase()}${resource ? `, ${resource}` : ""}`;
  return `${actor} ${verb} : ${module.toLowerCase()}${resource ? `, ${resource}` : ""}`;
}

/** ISO date of the start of a period ending now. */
export function sinceHours(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}
