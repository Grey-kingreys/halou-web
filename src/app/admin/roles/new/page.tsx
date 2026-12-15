import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { PermissionGate } from "@/components/admin/permission-gate";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { loadPermissionCatalog } from "@/lib/accounts/data";
import { RoleForm } from "../_components/role-form";
import { createRole } from "../actions";

export const metadata: Metadata = {
  title: "Créer un rôle",
};

async function NewRole() {
  const catalog = await loadPermissionCatalog();
  if (!catalog.ok) return <LoadFailure failure={catalog.failure} subject="les permissions" />;
  return (
    <Card className="max-w-content">
      <RoleForm action={createRole} catalog={catalog.data} editableName locked={false} submitLabel="Créer le rôle" />
    </Card>
  );
}

export default function NewRolePage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Créer un rôle"
        description="Donnez un nom au rôle, puis cochez ce que les personnes qui l’auront pourront faire."
        actions={
          <Link href="/admin/roles" className={buttonClasses({ variant: "secondary" })}>
            Revenir aux rôles
          </Link>
        }
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des permissions…</p>}>
        <PermissionGate permission="users:manage" what="la gestion des rôles">
          <NewRole />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
