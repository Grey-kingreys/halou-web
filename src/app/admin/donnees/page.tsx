import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { PermissionGate } from "@/components/admin/permission-gate";
import { LogoutButton } from "@/components/logout-button";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { failureMessages } from "@/lib/api/failures";
import {
  DATASET_PAGE_SIZE,
  loadDataset,
  type DatasetRow,
} from "@/lib/dataset/data";
import { datasetFiltersOf, datasetQuery, datesInverted, type DatasetFilters } from "@/lib/dataset/filters";
import { ageRangeLabels, genderLabels, kindLabels, labelOf, regionLabels, themeLabels } from "@/lib/labels";
import { loadVoiceRights } from "@/lib/voices/data";
import { formatDate, formatDateTime } from "@/lib/voices/format";
import { voiceStatusFilters } from "@/lib/voices/status";
import { DatasetTable, type Cell, type DatasetRowView } from "./_components/dataset-table";

export const metadata: Metadata = {
  title: "Données",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const counts = new Intl.NumberFormat("fr-FR");
const seconds = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

function hrefFor(filters: DatasetFilters, page: number): string {
  const text = datasetQuery(filters, page).toString();
  return text ? `/admin/donnees?${text}` : "/admin/donnees";
}

/** Empty text from the API is the same as no value. */
function cell(value: string | null | undefined, labels?: Record<string, string>): Cell {
  if (!value) return null;
  return labels ? labelOf(labels, value) : value;
}

function viewOf(row: DatasetRow, languageNames: Map<string, string>, canListen: boolean): DatasetRowView {
  const kind = row.typeConsigne ? labelOf(kindLabels as Record<string, string>, row.typeConsigne) : null;
  return {
    id: row.id,
    playable: canListen && Boolean(row.audioUrl),
    date: formatDate(row.enregistreLe),
    language: languageNames.get(row.langue) ?? row.langue,
    kind,
    text: cell(row.motFr) ?? cell(row.phraseFr),
    transcription: cell(row.transcription),
    age: cell(row.age, ageRangeLabels),
    gender: cell(row.genre, genderLabels),
    region: cell(row.region, regionLabels),
    votes: `${counts.format(row.votesOui)} oui, ${counts.format(row.votesNon)} non`,
    duration: `${seconds.format(row.dureeMs / 1000)} s`,
    details: [
      { label: "Enregistrée le", value: formatDateTime(row.enregistreLe) },
      { label: "Mot en français", value: cell(row.motFr) },
      { label: "Phrase en français", value: cell(row.phraseFr) },
      { label: "Thème", value: cell(row.theme, themeLabels) },
      { label: "Texte de la mission dans la langue", value: cell(row.texteLangue) },
      { label: "Texte de la mission en français", value: cell(row.texteFr) },
      { label: "Variante de la langue", value: cell(row.variante) },
      { label: "Identifiant de la voix", value: row.id },
      { label: "Identifiant de la mission", value: cell(row.idConsigne) },
      { label: "Fichier audio", value: cell(row.fichier) },
      { label: "Format audio", value: cell(row.format) },
      { label: "Empreinte du fichier (sha256)", value: cell(row.sha256) },
    ],
  };
}

async function DownloadProblem({ searchParams }: { searchParams: SearchParams }) {
  const { erreur } = await searchParams;
  const reason = Array.isArray(erreur) ? erreur[0] : erreur;
  if (!reason) return null;
  if (reason === "not-ready") {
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
  if (reason === "forbidden") {
    return (
      <Notice tone="danger" title="Le téléchargement n’a pas pu démarrer" action={<LogoutButton />}>
        {failureMessages.forbidden}
      </Notice>
    );
  }
  // The action is the export button just below.
  return (
    <Notice tone="danger" title="Le téléchargement n’a pas pu démarrer">
      {reason === "unreachable"
        ? "Vérifiez votre connexion internet, puis cliquez à nouveau sur un bouton d’export."
        : "Un problème est survenu de notre côté. Cliquez à nouveau sur un bouton d’export dans un instant."}
    </Notice>
  );
}

/** Export of exactly what the filters show. Sits above them, at the top left. */
function ExportBar({ filters }: { filters: DatasetFilters }) {
  const hidden = [...datasetQuery(filters).entries()].filter(([name]) => name !== "page");
  return (
    <form action="/admin/donnees/download" method="get" className="flex flex-col gap-3">
      {hidden.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" name="format" value="zip" size="lg">
          Exporter avec les audios (ZIP)
        </Button>
        <Button type="submit" name="format" value="csv" variant="secondary" size="lg">
          Exporter le tableau (CSV)
        </Button>
      </div>
      <p className="max-w-prose text-hint text-muted">
        L’export contient les voix correspondant aux filtres ci-dessous, pas seulement cette page.
      </p>
    </form>
  );
}

function Filters({ filters, languages }: { filters: DatasetFilters; languages: { code: string; name: string }[] }) {
  const active = filters.language || filters.status !== "valide" || filters.from || filters.to || filters.q;
  return (
    <form method="get" className="flex flex-wrap items-end gap-4">
      <div className="w-full md:w-48">
        <SelectField
          name="langue"
          label="Langue"
          defaultValue={filters.language}
          options={[
            { value: "", label: "Toutes les langues" },
            ...languages.map((item) => ({ value: item.code, label: item.name })),
          ]}
        />
      </div>
      <div className="w-full md:w-48">
        <SelectField name="statut" label="État des voix" defaultValue={filters.status} options={voiceStatusFilters} />
      </div>
      <div className="w-full md:w-48">
        <TextField name="du" type="date" label="Enregistrées du" defaultValue={filters.from} />
      </div>
      <div className="w-full md:w-48">
        <TextField name="au" type="date" label="Jusqu’au" defaultValue={filters.to} />
      </div>
      <div className="w-full md:w-64">
        <TextField
          name="q"
          label="Recherche"
          hint="Dans la transcription et la mission."
          defaultValue={filters.q}
          autoComplete="off"
        />
      </div>
      <div className="flex gap-3">
        <Button type="submit" variant="secondary">
          Filtrer
        </Button>
        {active ? (
          <Link href="/admin/donnees" className={buttonClasses({ variant: "secondary" })}>
            Effacer les filtres
          </Link>
        ) : null}
      </div>
    </form>
  );
}

async function Dataset({ searchParams }: { searchParams: SearchParams }) {
  const filters = datasetFiltersOf(await searchParams);
  const inverted = datesInverted(filters);
  // Inverted dates: the list of languages is still needed for the filters, the rows are not shown.
  const [result, rights] = await Promise.all([
    loadDataset(inverted ? { ...filters, from: "", to: "" } : filters),
    loadVoiceRights(),
  ]);

  if (!result.ok) return <LoadFailure failure={result.failure} subject="les données" />;

  if (inverted) {
    return (
      <div className="flex flex-col gap-6">
        <Filters filters={filters} languages={result.languages} />
        <Notice tone="danger" title="La date de fin est avant la date de début">
          Corrigez les dates « Enregistrées du » et « Jusqu’au », puis appliquez les filtres.
        </Notice>
      </div>
    );
  }

  const { rows, total, languages } = result;
  const languageNames = new Map(languages.map((item) => [item.code, item.name]));
  const filtered = Boolean(filters.language || filters.status !== "valide" || filters.from || filters.to || filters.q);

  return (
    <div className="flex flex-col gap-6">
      <ExportBar filters={filters} />
      <Filters filters={filters} languages={languages} />
      {rows.length === 0 ? (
        <EmptyState
          title="Aucune voix ne correspond"
          description={
            filters.page > 1
              ? "Cette page est vide. Revenez à la première page."
              : filtered
                ? "Changez les filtres (autre langue, autres dates, autre mot) ou effacez-les pour revoir toutes les voix validées."
                : "Aucune voix n’est encore validée. Dès qu’une voix est validée, elle apparaît ici et peut être exportée."
          }
          actions={
            filters.page > 1 ? (
              <Link href={hrefFor(filters, 1)} className={buttonClasses({ variant: "secondary" })}>
                Revenir à la première page
              </Link>
            ) : filtered ? (
              <Link href="/admin/donnees" className={buttonClasses({ variant: "secondary" })}>
                Effacer les filtres
              </Link>
            ) : (
              <Link href="/admin/voix" className={buttonClasses()}>
                Voir les voix à valider
              </Link>
            )
          }
        />
      ) : (
        <>
          <p className="text-hint text-muted">
            {counts.format(total)} voix
          </p>
          <DatasetTable rows={rows.map((row) => viewOf(row, languageNames, rights.canListen))} />
          <Pager
            label="Pages de données"
            page={filters.page}
            total={total}
            pageSize={DATASET_PAGE_SIZE}
            hrefFor={(page) => hrefFor(filters, page)}
          />
        </>
      )}
    </div>
  );
}

export default function DataPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Données"
        description="Les voix du jeu de données, avec leur mission et leurs votes. Par défaut, seules les voix validées sont affichées."
      />
      <Suspense fallback={null}>
        <DownloadProblem searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p role="status" className="text-muted">Chargement des données…</p>}>
        <PermissionGate permission="dataset:export" what="les données">
          <Dataset searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
