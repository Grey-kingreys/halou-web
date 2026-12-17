import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { PageHeader } from "@/components/ui/page-header";
import { loadLanguages, loadOwnCampaigns } from "@/lib/campaigns/data";
import { CampaignForm } from "../_components/campaign-form";

export const metadata: Metadata = {
  title: "Nouvelle campagne",
};

const DAY = 24 * 60 * 60 * 1000;

/** Today and in three months, as YYYY-MM-DD, to prefill the dates. */
function defaultDates(): { start: string; end: string } {
  const today = new Date();
  const later = new Date(today.getTime() + 90 * DAY);
  return { start: today.toISOString().slice(0, 10), end: later.toISOString().slice(0, 10) };
}

async function NewCampaign() {
  const [languages, campaigns] = await Promise.all([loadLanguages(), loadOwnCampaigns(1)]);
  if (!languages.ok) return <LoadFailure failure={languages.failure} subject="le formulaire" />;
  const dates = defaultDates();
  return (
    <CampaignForm
      languages={languages.data.map((language) => ({ value: language.code, label: language.name }))}
      organization={campaigns.ok ? (campaigns.data.items[0]?.organization ?? "") : ""}
      defaultStart={dates.start}
      defaultEnd={dates.end}
    />
  );
}

export default function NewCampaignPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Nouvelle campagne"
        description="Dites quelle langue et quel thème vous intéressent, combien d’heures de voix vous voulez et votre budget. L’équipe Koumakaan relit chaque campagne avant de la lancer."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement du formulaire…</p>}>
        <NewCampaign />
      </Suspense>
    </main>
  );
}
