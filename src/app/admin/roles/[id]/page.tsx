import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { PermissionGate } from "@/components/admin/permission-gate";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { loadPermissionCatalog, loadRole } from "@/lib/accounts/data";
import { RoleForm } from "../_components/role-form";
import { deleteRole, resetRole, saveRole } from "../actions";

export const metadata: Metadata = {
  title: "Fiche d’un rôle",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ created?: string }>;

function BackToRoles() {
  return (
    <Link href="/admin/roles" className={buttonClasses({ variant: "secondary" })}>
      Revenir aux rôles
    </Link>
  );
}

async function RoleSheet({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const number = Number(id);
  if (!/^\d+$/.test(id)) {
    return (
      <Notice tone="info" title="Ce rôle n’existe pas" action={<BackToRoles />}>
        Revenez à la liste pour retrouver les rôles.
      </Notice>
    );
  }
  const [role, catalog] = await Promise.all([loadRole(number), loadPermissionCatalog()]);
  if (!role.ok) {
    return <LoadFailure failure={role.failure} subject="ce rôle" />;
  }
  if (!catalog.ok) return <LoadFailure failure={catalog.failure} subject="les permissions" />;

  const { data } = role;
  return (
    <>
      <PageHeader
        title={data.name}
        description={`${data.isSystem ? "Rôle prévu" : "Rôle personnalisé"} · ${data.usersCount} ${
          data.usersCount > 1 ? "comptes" : "compte"
        }`}
        actions={<BackToRoles />}
      />
      <div className="flex max-w-content flex-col gap-8">
        {created ? (
          <Notice tone="info" title="Le rôle est créé">
            Vous pouvez maintenant le donner à une personne depuis la page Comptes.
          </Notice>
        ) : null}
        <Card className="flex flex-col gap-4">
          <h2 className="text-heading font-bold text-text">Permissions</h2>
          <RoleForm
            action={saveRole}
            catalog={catalog.data}
            role={{ id: data.id, name: data.name, description: data.description ?? "", permissions: data.permissions }}
            editableName={!data.isSystem}
            locked={data.isLocked}
            submitLabel="Enregistrer le rôle"
          />
        </Card>
        {data.isSystem && !data.isLocked ? (
          <Card className="flex flex-col gap-4">
            <h2 className="text-heading font-bold text-text">Revenir aux permissions d’origine</h2>
            <p className="max-w-prose text-muted">
              Efface vos réglages et redonne à ce rôle les permissions prévues au départ.
            </p>
            <ConfirmAction
              action={resetRole}
              hidden={{ id: String(data.id) }}
              label="Rétablir les permissions d’origine"
              title={`Rétablir le rôle ${data.name} ?`}
              confirmLabel="Oui, rétablir"
              pendingLabel="Rétablissement…"
            >
              Les cases que vous avez cochées ou décochées sont remises comme à l’origine, pour toutes les
              personnes qui ont ce rôle.
            </ConfirmAction>
          </Card>
        ) : null}
        {!data.isSystem ? (
          <Card className="flex flex-col gap-4">
            <h2 className="text-heading font-bold text-text">Supprimer le rôle</h2>
            {data.usersCount > 0 ? (
              <p className="max-w-prose text-muted">
                {data.usersCount} {data.usersCount > 1 ? "comptes ont" : "compte a"} ce rôle. Donnez-leur un autre
                rôle depuis la page Comptes avant de pouvoir le supprimer.
              </p>
            ) : (
              <ConfirmAction
                action={deleteRole}
                hidden={{ id: String(data.id) }}
                label="Supprimer le rôle"
                title={`Supprimer le rôle ${data.name} ?`}
                confirmLabel="Oui, supprimer"
                pendingLabel="Suppression…"
                cancelLabel="Non, le garder"
              >
                Le rôle disparaît définitivement. Aucun compte ne l’utilise, personne n’est touché.
              </ConfirmAction>
            )}
          </Card>
        ) : null}
      </div>
    </>
  );
}

export default function RolePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <Suspense fallback={<p role="status" className="text-muted">Chargement du rôle…</p>}>
        <PermissionGate permission="users:manage" what="la gestion des rôles">
          <RoleSheet params={params} searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
