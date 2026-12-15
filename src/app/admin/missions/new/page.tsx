import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { buttonClasses } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { RetryButton } from "@/components/ui/retry-button";
import { failureMessages } from "@/lib/api/failures";
import { loadLanguages, loadMissionRights } from "@/lib/missions/data";
import { NewMissionForm } from "../_components/new-mission-form";

export const metadata: Metadata = {
  title: "Créer une mission",
};

function BackToMissions() {
  return (
    <Link href="/admin/missions" className={buttonClasses({ variant: "secondary" })}>
      Revenir aux missions
    </Link>
  );
}

async function NewMission() {
  const [rights, languages] = await Promise.all([loadMissionRights(), loadLanguages()]);

  if (!rights.canWrite) {
    return (
      <Notice tone="info" title="Votre rôle ne permet pas de créer une mission" action={<BackToMissions />}>
        Vous pouvez consulter les missions, mais pas en ajouter. Demandez à un super-administrateur de
        vous donner ce droit.
      </Notice>
    );
  }
  if (!languages.ok) {
    return (
      <Notice
        tone="danger"
        title="Impossible d’afficher le formulaire pour le moment"
        action={languages.failure === "forbidden" ? <LogoutButton /> : <RetryButton />}
      >
        {failureMessages[languages.failure]}
      </Notice>
    );
  }
  if (languages.data.length === 0) {
    return (
      <Notice tone="info" title="Aucune langue n’est ouverte" action={<BackToMissions />}>
        Une mission a besoin d’au moins une langue de collecte. Ouvrez une langue, puis revenez ici.
      </Notice>
    );
  }
  return <NewMissionForm languages={languages.data} />;
}

export default function NewMissionPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Créer une mission"
        description="Une mission est une image que les contributeurs décrivent à voix haute. Ajoutez l’image, puis la consigne dite dans chaque langue."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement du formulaire…</p>}>
        <NewMission />
      </Suspense>
    </main>
  );
}
