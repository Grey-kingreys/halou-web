import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { Button, buttonClasses } from "@/components/ui/button";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { failureMessages } from "@/lib/api/failures";
import { callApi } from "@/lib/api/client";

export const metadata: Metadata = {
  title: "Export",
};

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
          <Link
            href="/admin"
            className={buttonClasses({ variant: "secondary" })}
          >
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

async function ExportForm() {
  const languages = await callApi((api) => api.GET("/api/v1/admin/languages"));
  const languageOptions = [
    { value: "", label: "Toutes les langues" },
    ...(languages.ok
      ? languages.data.map((language) => ({
          value: language.code,
          label: language.name,
        }))
      : []),
  ];
  return (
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
          <Button type="submit" size="lg">
            Télécharger l’export
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function ExportPage({
  searchParams,
}: PageProps<"/admin/export">) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Export"
        description="Téléchargez la liste des enregistrements validés, prête à être utilisée ou publiée."
      />
      <Suspense fallback={null}>
        <DownloadProblem searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={null}>
        <PermissionGate permission="dataset:export" what="l’export">
          <div className="grid max-w-content gap-6 lg:grid-cols-2">
            <Card className="flex flex-col gap-3">
              <h2 className="text-heading font-bold">
                Ce que contient le fichier
              </h2>
              <ul className="flex list-disc flex-col gap-2 pl-6 text-text">
                <li>Un fichier CSV à enregistrer sur votre ordinateur.</li>
                <li>
                  Les enregistrements validés uniquement, c’est-à-dire approuvés
                  par d’autres locuteurs de la même langue.
                </li>
                <li>
                  Une ligne par enregistrement : la langue, la phrase prononcée
                  et le profil de la personne qui parle, sans son nom.
                </li>
              </ul>
            </Card>
            <Suspense
              fallback={
                <p role="status" className="text-muted">
                  Chargement des langues…
                </p>
              }
            >
              <ExportForm />
            </Suspense>
          </div>
        </PermissionGate>
      </Suspense>
    </main>
  );
}
