import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { PermissionGate } from "@/components/admin/permission-gate";
import { buttonClasses } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pill } from "@/components/ui/pill";
import { loadRoles } from "@/lib/accounts/data";

export const metadata: Metadata = {
  title: "Rôles et permissions",
};

type SearchParams = Promise<{ deleted?: string }>;

async function RoleList({ searchParams }: { searchParams: SearchParams }) {
  const [{ deleted }, result] = await Promise.all([searchParams, loadRoles()]);
  if (!result.ok) return <LoadFailure failure={result.failure} subject="les rôles" />;
  return (
    <div className="flex flex-col gap-6">
      {deleted ? (
        <p role="status" className="font-semibold text-success-text">
          Le rôle est supprimé.
        </p>
      ) : null}
      <ul aria-label="Liste des rôles" className="flex flex-col">
        {result.data.map((role) => (
          <li
            key={role.id}
            className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0 xl:flex-row xl:items-center"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Link
                href={`/admin/roles/${role.id}`}
                className="inline-flex min-h-control items-center font-semibold text-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {role.name}
              </Link>
              {role.description ? <p className="text-hint text-muted">{role.description}</p> : null}
            </div>
            <p className="text-hint text-text xl:w-44 xl:shrink-0">
              {role.permissions.length} {role.permissions.length > 1 ? "permissions" : "permission"}
            </p>
            <p className="text-hint text-text xl:w-32 xl:shrink-0">
              {role.usersCount} {role.usersCount > 1 ? "comptes" : "compte"}
            </p>
            <div className="xl:w-40 xl:shrink-0">
              <Pill tone={role.isSystem ? "neutral" : "warning"}>{role.isSystem ? "Rôle prévu" : "Personnalisé"}</Pill>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function RolesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Rôles et permissions"
        description="Un rôle décide de ce qu’une personne voit et peut faire sur la plateforme. Ouvrez un rôle pour cocher ses permissions, ou créez un rôle sur mesure."
        actions={
          <Link href="/admin/roles/new" className={buttonClasses({ size: "lg" })}>
            Créer un rôle
          </Link>
        }
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des rôles…</p>}>
        <PermissionGate permission="users:manage" what="la gestion des rôles">
          <RoleList searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
