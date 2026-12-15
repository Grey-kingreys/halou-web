import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageHeader } from "@/components/ui/page-header";
import { loadLanguageRights } from "@/lib/languages/data";
import { NewLanguageForm } from "../_components/new-language-form";

export const metadata: Metadata = {
  title: "Ajouter une langue",
};

async function NewLanguage() {
  const rights = await loadLanguageRights();
  if (!rights.canManage) {
    return (
      <Notice
        tone="info"
        title="Votre rôle ne permet pas d’ajouter une langue"
        action={
          <Link href="/admin/langues" className={buttonClasses({ variant: "secondary" })}>
            Revenir aux langues
          </Link>
        }
      >
        Vous pouvez consulter les langues, mais pas en ajouter. Demandez à un super-administrateur de vous
        donner ce droit.
      </Notice>
    );
  }
  return <NewLanguageForm />;
}

export default function NewLanguagePage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Ajouter une langue"
        description="Indiquez le nom de la langue et l’audio de son nom. La langue est créée en brouillon, puis vous l’activez quand tout est prêt."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement du formulaire…</p>}>
        <PermissionGate permission="languages:manage" what="l’ajout d’une langue"><NewLanguage /></PermissionGate>
      </Suspense>
    </main>
  );
}
