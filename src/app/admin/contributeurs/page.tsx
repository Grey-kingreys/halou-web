import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Pill } from "@/components/ui/pill";
import { callApi } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { loadAdminLanguages } from "@/lib/languages/data";
import { ageRangeLabels, genderLabels, labelOf, modeLabels, regionLabels } from "@/lib/labels";
import { formatDate } from "@/lib/voices/format";

export const metadata: Metadata = {
  title: "Contributeurs",
};

type Schemas = components["schemas"];
type SearchParams = Promise<{ language?: string; region?: string; gender?: string; age?: string; page?: string }>;
type Filters = { language: string; region: string; gender: string; age: string; page: number };

const PAGE_SIZE = 15;
const counts = new Intl.NumberFormat("fr-FR");

function pick<T extends string>(value: string | undefined, allowed: Record<string, string>): T | "" {
  return value && value in allowed ? (value as T) : "";
}

function filtersOf(params: Awaited<SearchParams>): Filters {
  const page = Number.parseInt(params.page ?? "1", 10);
  return {
    language: (params.language ?? "").trim(),
    region: pick(params.region, regionLabels),
    gender: pick(params.gender, genderLabels),
    age: pick(params.age, ageRangeLabels),
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function hrefFor(filters: Filters, page: number): string {
  const query = new URLSearchParams();
  if (filters.language) query.set("language", filters.language);
  if (filters.region) query.set("region", filters.region);
  if (filters.gender) query.set("gender", filters.gender);
  if (filters.age) query.set("age", filters.age);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/admin/contributeurs?${text}` : "/admin/contributeurs";
}

function optionsOf(labels: Record<string, string>, skip: string[] = ["inconnu"]) {
  return Object.entries(labels)
    .filter(([key]) => !skip.includes(key))
    .map(([value, label]) => ({ value, label }));
}

function FilterForm({ filters, languages }: { filters: Filters; languages: { code: string; name: string }[] }) {
  const active = filters.language || filters.region || filters.gender || filters.age;
  return (
    <form method="get" className="flex flex-wrap items-end gap-4">
      <div className="w-full md:w-48">
        <SelectField
          name="language"
          label="Langue"
          defaultValue={filters.language}
          options={[{ value: "", label: "Toutes les langues" }, ...languages.map((l) => ({ value: l.code, label: l.name }))]}
        />
      </div>
      <div className="w-full md:w-56">
        <SelectField
          name="region"
          label="Région"
          defaultValue={filters.region}
          options={[{ value: "", label: "Toutes les régions" }, ...optionsOf(regionLabels)]}
        />
      </div>
      <div className="w-full md:w-44">
        <SelectField
          name="gender"
          label="Genre"
          defaultValue={filters.gender}
          options={[{ value: "", label: "Tous" }, ...optionsOf(genderLabels, ["inconnu"])]}
        />
      </div>
      <div className="w-full md:w-48">
        <SelectField
          name="age"
          label="Âge"
          defaultValue={filters.age}
          options={[{ value: "", label: "Tous les âges" }, ...optionsOf(ageRangeLabels)]}
        />
      </div>
      <div className="flex gap-3">
        <Button type="submit" variant="secondary">
          Filtrer
        </Button>
        {active ? (
          <Link href="/admin/contributeurs" className={buttonClasses({ variant: "secondary" })}>
            Effacer les filtres
          </Link>
        ) : null}
      </div>
    </form>
  );
}

type Person = components["schemas"]["ContributorAdminOut"];

/** Region, gender and age, leaving out what the person did not say. */
function profileOf(person: Person): string {
  const parts = [
    person.region ? labelOf(regionLabels, person.region) : "",
    person.gender && person.gender !== "non_precise" ? labelOf(genderLabels, person.gender) : "",
    person.ageRange ? labelOf(ageRangeLabels, person.ageRange) : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "Profil non renseigné";
}

async function ContributorList({ searchParams }: { searchParams: SearchParams }) {
  const filters = filtersOf(await searchParams);
  const [result, languageResult] = await Promise.all([
    callApi((api) =>
      api.GET("/api/v1/admin/contributors", {
        params: {
          query: {
            offset: (filters.page - 1) * PAGE_SIZE,
            limit: PAGE_SIZE,
            languageCode: filters.language || undefined,
            region: filters.region ? (filters.region as Schemas["Region"]) : undefined,
            gender: filters.gender ? (filters.gender as Schemas["Gender"]) : undefined,
            ageRange: filters.age ? (filters.age as Schemas["AgeRange"]) : undefined,
          },
        },
      }),
    ),
    loadAdminLanguages(),
  ]);
  if (!result.ok) return <LoadFailure failure={result.failure} subject="les contributeurs" />;

  const languages = languageResult.ok ? languageResult.languages : [];
  const languageNames = new Map(languages.map((language) => [language.code, language.name]));
  const { items, total } = result.data;
  const filtered = Boolean(filters.language || filters.region || filters.gender || filters.age);

  return (
    <div className="flex flex-col gap-6">
      <FilterForm filters={filters} languages={languages} />
      {items.length === 0 ? (
        <EmptyState
          title={filtered ? "Aucun contributeur ne correspond" : "Aucun contributeur pour l’instant"}
          description={
            filtered
              ? "Essayez d’autres choix ou effacez les filtres pour revoir tout le monde."
              : "Les contributeurs apparaissent ici dès qu’une personne s’inscrit dans l’application. Publiez une mission pour les inviter à enregistrer leur voix."
          }
          actions={
            filtered ? (
              <Link href="/admin/contributeurs" className={buttonClasses({ variant: "secondary" })}>
                Effacer les filtres
              </Link>
            ) : (
              <Link href="/admin/missions" className={buttonClasses()}>
                Voir les missions
              </Link>
            )
          }
        />
      ) : (
        <>
          <p className="text-hint text-muted">
            {counts.format(total)} {total > 1 ? "contributeurs" : "contributeur"}. Les personnes restent anonymes :
            seuls des repères généraux sont montrés.
          </p>
          <ul aria-label="Liste des contributeurs" className="flex flex-col">
            {items.map((person) => (
              <li
                key={person.id}
                className="flex flex-col gap-2 border-b border-border py-4 last:border-b-0 xl:flex-row xl:items-center"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="font-semibold text-text">
                    {languageNames.get(person.languageCode) ?? person.languageCode}
                    <span className="font-normal text-muted"> · {labelOf(modeLabels, person.mode)}</span>
                  </p>
                  <p className="text-hint text-muted">
                    {profileOf(person)} · inscrit le {formatDate(person.createdAt)}
                  </p>
                </div>
                <p className="text-hint text-text xl:w-32 xl:shrink-0">
                  {counts.format(person.recordingsCount)} voix
                </p>
                <div className="xl:w-32 xl:shrink-0">
                  {person.withdrawnAt ? (
                    <Pill tone="danger">Retiré</Pill>
                  ) : (
                    <Pill tone={person.isActive ? "success" : "neutral"}>{person.isActive ? "Actif" : "Inactif"}</Pill>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pager
            label="Pages de contributeurs"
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

export default function ContributorsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Contributeurs"
        description="Les personnes qui donnent leur voix : langue, région, parcours (sans compte ou Challenger) et nombre de voix envoyées."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des contributeurs…</p>}>
        <PermissionGate permission="contributors:read" what="la liste des contributeurs">
          <ContributorList searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
