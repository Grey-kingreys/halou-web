import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { PermissionGate } from "@/components/admin/permission-gate";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { Pill } from "@/components/ui/pill";
import { loadOffers } from "@/lib/rewards/data";
import { OfferActivation } from "../../_components/offer-activation";
import { OfferForm } from "../../_components/offer-form";

export const metadata: Metadata = {
  title: "Fiche d’une offre",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ created?: string }>;

function BackToRewards() {
  return (
    <Link href="/admin/recompenses" className={buttonClasses({ variant: "secondary" })}>
      Revenir aux récompenses
    </Link>
  );
}

async function Offer({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const result = await loadOffers();
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Offre" actions={<BackToRewards />} />
        <LoadFailure failure={result.failure} subject="cette offre" />
      </>
    );
  }
  const offer = result.data.find((candidate) => candidate.id === id);
  if (!offer) {
    return (
      <>
        <PageHeader title="Offre" />
        <Notice tone="info" title="Cette offre n’existe plus" action={<BackToRewards />}>
          Elle a peut-être été supprimée. Retrouvez les offres disponibles dans la page des récompenses.
        </Notice>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Keep amounts such as « 5 000 GNF » on one line */}
      <PageHeader title={offer.title.replace(/(\d) (?=\d{3}\b)/g, "$1 ")} actions={<BackToRewards />} />
      {created ? (
        <p role="status" className="font-semibold text-success-text">
          L’offre est ajoutée. Rendez-la visible quand elle est prête.
        </p>
      ) : null}
      <Card className="flex max-w-form flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-heading font-bold text-text">Visibilité</h2>
          <Pill tone={offer.isActive ? "success" : "neutral"}>{offer.isActive ? "Visible" : "Cachée"}</Pill>
        </div>
        <p className="max-w-prose text-muted">
          {offer.isActive
            ? "Les contributeurs voient cette offre et peuvent l’échanger contre leurs points."
            : "Les contributeurs ne voient pas cette offre."}
        </p>
        <OfferActivation offerId={offer.id} active={offer.isActive} />
      </Card>
      <section className="flex flex-col gap-4">
        <h2 className="text-heading font-bold text-text">Modifier l’offre</h2>
        <p className="max-w-prose text-muted">
          Les demandes déjà faites gardent le nom, la valeur et le prix du moment où elles ont été faites.
        </p>
        <OfferForm offer={offer} />
      </section>
    </div>
  );
}

export default function OfferPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <Suspense fallback={<p role="status" className="text-muted">Chargement de l’offre…</p>}>
        <PermissionGate permission="rewards:manage" what="les récompenses">
          <Offer params={params} searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
