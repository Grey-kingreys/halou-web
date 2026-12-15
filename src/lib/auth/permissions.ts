import "server-only";
import { cache } from "react";
import { callApi } from "@/lib/api/client";

/**
 * Permissions of the signed-in account, as given by the API. Null when the
 * API did not answer: the pages then stay open and the API refuses what the
 * role does not allow. Read once per request.
 */
export const loadPermissions = cache(async (): Promise<ReadonlySet<string> | null> => {
  const result = await callApi((api) => api.GET("/api/v1/auth/me"));
  return result.ok ? new Set(result.data.permissions) : null;
});

/** True unless the API said the account lacks the permission. */
export async function may(permission: string): Promise<boolean> {
  const permissions = await loadPermissions();
  return permissions === null || permissions.has(permission);
}
