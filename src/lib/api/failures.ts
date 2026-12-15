import type { ApiFailure } from "./client";

/**
 * Human explanation of a failed call, shared by the statistics, missions
 * and export pages. Each page picks its own title and action.
 */
export const failureMessages: Record<ApiFailure, string> = {
  unreachable: "Vérifiez votre connexion internet, puis réessayez.",
  forbidden:
    "Votre compte n’a pas accès à cette page. Déconnectez-vous, puis connectez-vous avec un compte administrateur.",
  "not-ready":
    "Cette fonction n’est pas encore disponible. Elle arrivera dans une prochaine version de la plateforme.",
  failed: "Un problème est survenu de notre côté. Réessayez dans un instant.",
};
