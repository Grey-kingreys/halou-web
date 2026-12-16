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
        ? "Vérifiez votre connexion internet, puis cliquez à nouveau sur le bouton de téléchargement."
        : "Un problème est survenu de notre côté. Cliquez à nouveau sur le bouton de téléchargement dans un instant."}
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
    <Card className="max-w-content">
      <form
        action="/admin/export/download"
        method="get"
        className="flex flex-col gap-6"
      >
        <SelectField
          name="langue"
          label="Langue"
          options={languageOptions}
          defaultValue=""
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" name="format" value="zip" size="lg">
            Télécharger avec les audios (ZIP)
          </Button>
          <Button type="submit" name="format" value="csv" variant="secondary" size="lg">
            CSV seul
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
      <PageHeader title="Export" description="Voix validées uniquement." />
      <Suspense fallback={null}>
        <DownloadProblem searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={null}>
        <PermissionGate permission="dataset:export" what="l’export">
          <Suspense
            fallback={
              <p role="status" className="text-muted">
                Chargement des langues…
              </p>
            }
          >
            <ExportForm />
          </Suspense>
        </PermissionGate>
      </Suspense>
    </main>
  );
}
