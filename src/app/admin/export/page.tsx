import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { failureMessages } from "@/lib/api/failures";
import { languageLabels } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Export",
};

const languageOptions = [
  { value: "", label: "Toutes les langues" },
  ...Object.entries(languageLabels).map(([value, label]) => ({ value, label })),
];

async function DownloadProblem({
  searchParams,
}: {
  searchParams: PageProps<"/admin/export">["searchParams"];
}) {
  const { erreur } = await searchParams;
  if (!erreur) return null;
  if (erreur === "not-ready") {
    return (
      <Notice
        tone="info"
        title="L’export arrive bientôt"
        action={
          <Link href="/admin" className={buttonClasses({ variant: "secondary" })}>
            Revenir aux statistiques
          </Link>
        }
      >
        {failureMessages["not-ready"]}
      </Notice>
    );
  }
  if (erreur === "forbidden") {
    return (
      <Notice
        tone="danger"
        title="Le téléchargement n’a pas pu démarrer"
        action={<LogoutButton />}
      >
        {failureMessages.forbidden}
      </Notice>
    );
  }
  // The action is the download button just below.
  return (
    <Notice tone="danger" title="Le téléchargement n’a pas pu démarrer">
      {erreur === "unreachable"
        ? "Vérifiez votre connexion internet, puis cliquez à nouveau sur « Télécharger l’export »."
        : "Un problème est survenu de notre côté. Cliquez à nouveau sur « Télécharger l’export » dans un instant."}
    </Notice>
  );
}

export default function ExportPage({ searchParams }: PageProps<"/admin/export">) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Export Hugging Face"
        description="Téléchargez les enregistrements validés, prêts à être publiés sur Hugging Face."
      />
      <Suspense fallback={null}>
        <DownloadProblem searchParams={searchParams} />
      </Suspense>
      <div className="grid max-w-content gap-6 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h2 className="text-heading font-semibold">Ce que contient l’archive</h2>
          <ul className="flex list-disc flex-col gap-2 pl-6 text-text">
            <li>Un fichier .zip à enregistrer sur votre ordinateur.</li>
            <li>
              Les enregistrements validés uniquement, c’est-à-dire approuvés
              par d’autres locuteurs de la même langue.
            </li>
            <li>
              Un fichier metadata.csv qui décrit chaque enregistrement : la
              langue, la phrase prononcée et le profil de la personne qui
              parle, sans son nom.
            </li>
          </ul>
        </Card>
        <Card>
          <form
            action="/admin/export/download"
            method="get"
            className="flex flex-col gap-4"
          >
            <SelectField
              name="langue"
              label="Langue"
              hint="Choisissez une langue ou gardez toutes les langues."
              options={languageOptions}
              defaultValue=""
            />
            <div>
              <Button type="submit">Télécharger l’export</Button>
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}
