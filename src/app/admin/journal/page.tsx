import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextField } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Pill } from "@/components/ui/pill";
import { callApi } from "@/lib/api/client";
import { auditLevels, auditModules, auditPeriods, describeAction, levelLabel, sinceHours } from "@/lib/audit/labels";
import { formatDateTime } from "@/lib/voices/format";

export const metadata: Metadata = {
  title: "Journal",
};

type SearchParams = Promise<{ actor?: string; module?: string; level?: string; period?: string; page?: string }>;
type Filters = { actor: string; module: string; level: string; period: string; page: number };

const PAGE_SIZE = 20;
const counts = new Intl.NumberFormat("fr-FR");

function filtersOf(params: Awaited<SearchParams>): Filters {
  const page = Number.parseInt(params.page ?? "1", 10);
  return {
    actor: (params.actor ?? "").trim(),
    module: params.module ?? "",
    level: params.level ?? "",
    period: auditPeriods.some((p) => p.value === params.period) ? (params.period ?? "") : "",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function hrefFor(filters: Filters, page: number): string {
  const query = new URLSearchParams();
  if (filters.actor) query.set("actor", filters.actor);
  if (filters.module) query.set("module", filters.module);
  if (filters.level) query.set("level", filters.level);
  if (filters.period) query.set("period", filters.period);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/admin/journal?${text}` : "/admin/journal";
}

function FilterForm({ filters }: { filters: Filters }) {
  const active = filters.actor || filters.module || filters.level || filters.period;
  return (
    <form method="get" className="flex flex-wrap items-end gap-4">
      <div className="w-full md:w-56">
        <TextField name="actor" label="Personne" defaultValue={filters.actor} autoComplete="off" />
      </div>
      <div className="w-full md:w-56">
        <SelectField
          name="module"
          label="Sujet"
          defaultValue={filters.module}
          options={[{ value: "", label: "Tous les sujets" }, ...auditModules.map((m) => ({ value: m, label: m }))]}
        />
      </div>
      <div className="w-full md:w-48">
        <SelectField
          name="level"
          label="Importance"
          defaultValue={filters.level}
          options={[{ value: "", label: "Toutes" }, ...auditLevels]}
        />
      </div>
      <div className="w-full md:w-56">
        <SelectField
          name="period"
          label="Période"
          defaultValue={filters.period}
          options={[{ value: "", label: "Depuis le début" }, ...auditPeriods.map((p) => ({ value: p.value, label: p.label }))]}
        />
      </div>
      <div className="flex gap-3">
        <Button type="submit" variant="secondary">
          Filtrer
        </Button>
        {active ? (
          <Link href="/admin/journal" className={buttonClasses({ variant: "secondary" })}>
            Effacer les filtres
          </Link>
        ) : null}
      </div>
    </form>
  );
}

function levelTone(level: string) {
  if (level === "Critique") return "danger" as const;
  if (level === "Avertissement") return "warning" as const;
  return "neutral" as const;
}

async function JournalList({ searchParams }: { searchParams: SearchParams }) {
  const filters = filtersOf(await searchParams);
  const period = auditPeriods.find((p) => p.value === filters.period);
  const since = period ? sinceHours(period.hours) : undefined;
  const result = await callApi((api) =>
    api.GET("/api/v1/admin/audit-logs", {
      params: {
        query: {
          offset: (filters.page - 1) * PAGE_SIZE,
          limit: PAGE_SIZE,
          actor: filters.actor || undefined,
          module: filters.module || undefined,
          level: filters.level || undefined,
          since,
        },
      },
    }),
  );
  if (!result.ok) return <LoadFailure failure={result.failure} subject="le journal" />;

  const { items, total } = result.data;
  const filtered = Boolean(filters.actor || filters.module || filters.level || filters.period);

  return (
    <div className="flex flex-col gap-6">
      <FilterForm filters={filters} />
      {items.length === 0 ? (
        <EmptyState
          title={filtered ? "Rien ne correspond" : "Le journal est vide"}
          description={
            filtered
              ? "Aucune action ne correspond à ces choix. Essayez une période plus longue ou effacez les filtres."
              : "Chaque action importante faite sur la plateforme (création d’un compte, export, changement de rôle) s’écrira ici."
          }
          actions={
            filtered ? (
              <Link href="/admin/journal" className={buttonClasses({ variant: "secondary" })}>
                Effacer les filtres
              </Link>
            ) : null
          }
        />
      ) : (
        <>
          <p className="text-hint text-muted">
            {counts.format(total)} {total > 1 ? "actions" : "action"}, de la plus récente à la plus ancienne
          </p>
          <ul aria-label="Journal des actions" className="flex flex-col">
            {items.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-2 border-b border-border py-4 last:border-b-0 xl:flex-row xl:items-center"
              >
                <p className="text-hint text-muted xl:w-56 xl:shrink-0">{formatDateTime(entry.at)}</p>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="font-medium break-words text-text">
                    {describeAction(entry.actor, entry.action, entry.module, entry.resource, entry.result)}
                  </p>
                  {entry.result && entry.result !== "Succès" ? (
                    <p className="text-hint font-semibold text-danger">Résultat : {entry.result}</p>
                  ) : null}
                </div>
                <div className="xl:w-40 xl:shrink-0">
                  <Pill tone={levelTone(entry.level)}>{levelLabel(entry.level)}</Pill>
                </div>
              </li>
            ))}
          </ul>
          <Pager
            label="Pages du journal"
            page={filters.page}
            total={total}
            pageSize={PAGE_SIZE}
            hrefFor={(page) => hrefFor(filters, page)}
          />
        </>
      )}
    </div>
  );
}

export default function JournalPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Journal"
        description="Qui a fait quoi sur la plateforme, et quand. Utile pour retrouver l’origine d’un changement."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement du journal…</p>}>
        <PermissionGate permission="audit:read" what="le journal">
          <JournalList searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
