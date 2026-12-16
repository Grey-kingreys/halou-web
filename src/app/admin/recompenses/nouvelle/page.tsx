import type { Metadata } from "next";
import { Suspense } from "react";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageHeader } from "@/components/ui/page-header";
import { OfferForm } from "../_components/offer-form";

export const metadata: Metadata = {
  title: "Ajouter une offre",
};

export default function NewOfferPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Ajouter une offre"
        description="Dites ce que le contributeur reçoit et combien de points cela lui coûte."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement du formulaire…</p>}>
        <PermissionGate permission="rewards:manage" what="les récompenses">
          <OfferForm />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
