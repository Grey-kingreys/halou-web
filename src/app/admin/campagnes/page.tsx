import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Tabs } from "@/components/admin/tabs";
import { CampaignSummary } from "@/components/campaigns/campaign-summary";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import {
  CAMPAIGNS_PAGE_SIZE,
  campaignSummary,
  languageNames,
  loadAllCampaigns,
  loadLanguages,
  type CampaignStatus,
} from "@/lib/campaigns/data";
import { formatDate } from "@/lib/voices/format";
import { StatusControls } from "./_components/status-controls";

export const metadata: Metadata = {
  title: "Campagnes",
};

type ListedStatus = Exclude<CampaignStatus, "brouillon">;
type SearchParams = Promise<{ etat?: string; page?: string }>;

const statuses: ListedStatus[] = ["soumise", "active", "terminee"];

const tabLabels: Record<ListedStatus, { label: string; short: string }> = {
  soumise: { label: "À valider", short: "À valider" },
  active: { label: "En cours", short: "En cours" },
  terminee: { label: "Terminées", short: "Terminées" },
};

const emptyTexts: Record<ListedStatus, { title: string; description: string }> = {
  soumise: {
    title: "Aucune campagne à valider",
    description:
      "Quand un labo, une ONG ou un opérateur envoie une campagne depuis son espace, elle arrive ici pour être lancée ou refusée.",
  },
  active: {
    title: "Aucune campagne en cours",
    description: "Les campagnes que vous lancez depuis l’onglet « À valider » apparaissent ici avec leur progression.",
  },
  terminee: {
    title: "Aucune campagne terminée",
    description: "Les campagnes terminées ou refusées apparaîtront ici.",
  },
};

function hrefFor(status: ListedStatus, page = 1): string {
  const query = new URLSearchParams();
  if (status !== "soumise") query.set("etat", status);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/admin/campagnes?${text}` : "/admin/campagnes";
}

async function Campaigns({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const status = statuses.includes(params.etat as ListedStatus) ? (params.etat as ListedStatus) : "soumise";
  const parsed = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
  const [lists, languages] = await Promise.all([
    Promise.all(statuses.map((value) => loadAllCampaigns(value, value === status ? page : 1))),
    loadLanguages(),
  ]);
  const byStatus = Object.fromEntries(statuses.map((value, index) => [value, lists[index]])) as Record<
    ListedStatus,
    (typeof lists)[number]
  >;
  const current = byStatus[status];
  const names = languageNames(languages.ok ? languages.data : null);
  const empty = emptyTexts[status];

  return (
    <div className="flex flex-col gap-6">
      <Tabs
        label="États des campagnes"
        items={statuses.map((value) => {
          const list = byStatus[value];
          return {
            href: hrefFor(value),
            label: tabLabels[value].label,
            short: tabLabels[value].short,
            active: value === status,
            count: list.ok ? list.data.total : null,
            alertWhenPositive: value === "soumise",
          };
        })}
      />
      {!current.ok ? (
        <LoadFailure failure={current.failure} subject="les campagnes" />
      ) : current.data.items.length === 0 ? (
        <EmptyState
          title={empty.title}
          description={empty.description}
          actions={
            <Link
              href={hrefFor(status === "active" ? "soumise" : "active")}
              className={buttonClasses({ variant: "secondary" })}
            >
              {status === "active" ? "Voir les campagnes à valider" : "Voir les campagnes en cours"}
            </Link>
          }
        />
      ) : (
        <>
          <ul aria-label={`Campagnes ${tabLabels[status].label.toLowerCase()}`} className="flex flex-col gap-6">
            {current.data.items.map((campaign) => (
              <li key={campaign.id}>
                <CampaignSummary
                  campaign={campaignSummary(campaign, names)}
                  actions={
                    <>
                      {campaign.status === "soumise" || campaign.status === "active" ? (
                        <StatusControls campaignId={campaign.id} status={campaign.status} />
                      ) : null}
                      <p className="basis-full text-hint text-muted">
                        Créée le {formatDate(campaign.createdAt)}
                        {campaign.createdByName ? ` par ${campaign.createdByName}` : ""}
                        {campaign.missionsCount > 0
                          ? ` · ${campaign.missionsCount} mission${campaign.missionsCount > 1 ? "s" : ""} liée${campaign.missionsCount > 1 ? "s" : ""}`
                          : " · compte toutes les missions de sa langue et de son thème"}
                      </p>
                    </>
                  }
                />
              </li>
            ))}
          </ul>
          <Pager
            label="Pages de campagnes"
            page={page}
            total={current.data.total}
            pageSize={CAMPAIGNS_PAGE_SIZE}
            hrefFor={(target) => hrefFor(status, target)}
          />
        </>
      )}
    </div>
  );
}

export default function AdminCampaignsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Campagnes"
        description="Les campagnes payées par les labos, ONG et opérateurs. Lancez celles qui sont prêtes, terminez celles qui sont finies."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement…</p>}>
        <PermissionGate permission="campaigns:manage" what="les campagnes">
          <Campaigns searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
