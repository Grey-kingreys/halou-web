import "server-only";
import { callApi, type ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { fetchAll } from "@/lib/admin/write";

export type Account = components["schemas"]["UserOut"];
export type RoleDetail = components["schemas"]["RoleDetailOut"];
export type PermissionInfo = components["schemas"]["PermissionOut"];

export type Loaded<T> = { ok: true; data: T } | { ok: false; failure: ApiFailure };

/** Every back-office account, in the order of the API (by name). */
export async function loadAccounts(): Promise<Loaded<Account[]>> {
  let failure: ApiFailure = "failed";
  const items = await fetchAll<Account>(async (offset, limit) => {
    const result = await callApi((api) =>
      api.GET("/api/v1/admin/users", { params: { query: { offset, limit } } }),
    );
    if (!result.ok) {
      failure = result.failure;
      return null;
    }
    return result.data;
  });
  return items ? { ok: true, data: items } : { ok: false, failure };
}

/** The roles with their permissions: first the three planned ones, then the custom ones. */
export async function loadRoles(): Promise<Loaded<RoleDetail[]>> {
  const result = await callApi((api) => api.GET("/api/v1/admin/roles"));
  return result.ok ? { ok: true, data: result.data } : result;
}

/** The permission catalogue (rows of the permission list), in the order of the API. */
export async function loadPermissionCatalog(): Promise<Loaded<PermissionInfo[]>> {
  const result = await callApi((api) => api.GET("/api/v1/admin/permissions"));
  return result.ok ? { ok: true, data: result.data } : result;
}

/** One role by its number. */
export async function loadRole(id: number): Promise<Loaded<RoleDetail>> {
  const result = await callApi((api) =>
    api.GET("/api/v1/admin/roles/{role_id}", { params: { path: { role_id: id } } }),
  );
  return result.ok ? { ok: true, data: result.data } : result;
}
