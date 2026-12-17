import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { CampaignSummary } from "@/components/campaigns/campaign-summary";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import {
  CAMPAIGNS_PAGE_SIZE,
  campaignSummary,
  languageNames,
  loadLanguages,
  loadOwnCampaigns,
  type Campaign,
} from "@/lib/campaigns/data";
import { SubmitCampaign } from "./_components/submit-campaign";

export const metadata: Metadata = {
  title: "Mes campagnes",
};

type SearchParams = Promise<{ page?: string; envoyee?: string; brouillon?: string }>;

const nextStep: Record<Campaign["status"], string> = {
  brouillon: "Pas encore envoyée : l’équipe Koumakaan ne la voit pas.",
  soumise: "L’équipe Koumakaan relit votre campagne avant de la lancer.",
  active: "Les contributeurs enregistrent leurs voix. La progression se met à jour chaque jour.",
  terminee: "La collecte est terminée.",
};

function samplesHref(campaign: Campaign): string {
  return `/collaborator/echantillons?langue=${campaign.languageCode}&theme=${campaign.theme}`;
}

async function Campaigns({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const parsed = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
  const [campaigns, languages] = await Promise.all([loadOwnCampaigns(page), loadLanguages()]);
  if (!campaigns.ok) return <LoadFailure failure={campaigns.failure} subject="vos campagnes" />;
  const names = languageNames(languages.ok ? languages.data : null);

  if (campaigns.data.total === 0) {
    return (
      <EmptyState
        title="Vous n’avez pas encore de campagne"
        description="Une campagne demande des heures de voix dans une langue, sur un thème, par exemple « 50 heures de soussou sur la santé ». Écoutez d’abord quelques voix, puis lancez la vôtre."
        actions={
          <>
            <Link href="/collaborator/nouvelle" className={buttonClasses({ size: "lg" })}>
              Nouvelle campagne
            </Link>
            <Link href="/collaborator/echantillons" className={buttonClasses({ variant: "secondary", size: "lg" })}>
              Écouter des échantillons
            </Link>
          </>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {params.envoyee ? (
        <Notice tone="info" title="Campagne envoyée">
          L’équipe Koumakaan va la relire. Elle démarrera dès qu’elle sera validée.
        </Notice>
      ) : null}
      {params.brouillon ? (
        <Notice tone="info" title="Brouillon enregistré">
          Envoyez-le à Koumakaan quand vous êtes prêt.
        </Notice>
      ) : null}
      <ul aria-label="Mes campagnes" className="flex flex-col gap-6">
        {campaigns.data.items.map((campaign) => (
          <li key={campaign.id}>
            <CampaignSummary
              campaign={campaignSummary(campaign, names)}
              actions={
                <>
                  {campaign.status === "brouillon" ? <SubmitCampaign campaignId={campaign.id} /> : null}
                  <Link href={samplesHref(campaign)} className={buttonClasses({ variant: "secondary" })}>
                    Écouter des échantillons
                  </Link>
                  <p className="basis-full text-hint text-muted">{nextStep[campaign.status]}</p>
                </>
              }
            />
          </li>
        ))}
      </ul>
      <Pager
        label="Pages de campagnes"
        page={page}
        total={campaigns.data.total}
        pageSize={CAMPAIGNS_PAGE_SIZE}
        hrefFor={(target) => (target > 1 ? `/collaborator?page=${target}` : "/collaborator")}
      />
    </div>
  );
}

export default function CollaboratorPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Mes campagnes"
        description="Suivez les heures de voix validées pour chacune de vos campagnes."
        actions={
          <Link href="/collaborator/nouvelle" className={buttonClasses({ size: "lg" })}>
            Nouvelle campagne
          </Link>
        }
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement…</p>}>
        <Campaigns searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
