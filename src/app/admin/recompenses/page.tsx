import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Tabs } from "@/components/admin/tabs";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pill } from "@/components/ui/pill";
import { may } from "@/lib/auth/permissions";
import { contributorName } from "@/lib/moderation/data";
import {
  kindLabels,
  loadOffers,
  loadRedemptions,
  operatorLabels,
  REDEMPTIONS_PAGE_SIZE,
  redemptionStatusLabels,
  type Redemption,
  type RedemptionStatus,
  type RewardOffer,
} from "@/lib/rewards/data";
import { formatDate } from "@/lib/voices/format";
import { RedemptionDecision } from "./_components/redemption-decision";

export const metadata: Metadata = {
  title: "Récompenses",
};

type View = "offres" | "demandes";
type SearchParams = Promise<{ vue?: string; etat?: string; page?: string }>;
type State = { view: View; status: RedemptionStatus; page: number };

const counts = new Intl.NumberFormat("fr-FR");
const statuses: RedemptionStatus[] = ["en_attente", "servie", "refusee"];

function stateOf(params: Awaited<SearchParams>): State {
  const page = Number.parseInt(params.page ?? "1", 10);
  return {
    view: params.vue === "demandes" ? "demandes" : "offres",
    status: statuses.includes(params.etat as RedemptionStatus) ? (params.etat as RedemptionStatus) : "en_attente",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function hrefFor(view: View, status: RedemptionStatus = "en_attente", page = 1): string {
  const query = new URLSearchParams();
  if (view !== "offres") query.set("vue", view);
  if (status !== "en_attente") query.set("etat", status);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/admin/recompenses?${text}` : "/admin/recompenses";
}

const linkClasses =
  "inline-flex min-h-control items-center font-semibold text-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

function points(value: number): string {
  return `${counts.format(value)} ${value > 1 ? "points" : "point"}`;
}

function OfferRow({ offer }: { offer: RewardOffer }) {
  const soldOut = offer.stock === 0;
  return (
    <li className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0 xl:flex-row xl:items-center xl:gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link href={`/admin/recompenses/offres/${offer.id}`} className={linkClasses}>
          {offer.title}
        </Link>
        <p className="text-hint text-muted">
          {kindLabels[offer.kind]}
          {offer.operator ? ` · ${operatorLabels[offer.operator]}` : ""} · {offer.displayValue}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 xl:flex-nowrap xl:shrink-0">
        <p className="whitespace-nowrap tabular-nums xl:w-32 xl:text-right">{points(offer.costPoints)}</p>
        <p className="whitespace-nowrap text-hint text-muted xl:w-32 xl:text-right">
          {offer.stock === null ? "Sans limite" : `${counts.format(offer.stock)} restant${offer.stock > 1 ? "s" : ""}`}
        </p>
        <div className="xl:w-32 xl:text-right">
          {soldOut && offer.isActive ? (
            <Pill tone="danger">Épuisée</Pill>
          ) : (
            <Pill tone={offer.isActive ? "success" : "neutral"}>{offer.isActive ? "Visible" : "Cachée"}</Pill>
          )}
        </div>
      </div>
    </li>
  );
}

function OffersSection({ offers }: { offers: RewardOffer[] }) {
  if (offers.length === 0) {
    return (
      <EmptyState
        title="Aucune offre pour l’instant"
        description="Une offre dit ce qu’un contributeur reçoit contre ses points : du crédit, de l’internet mobile ou autre chose. Ajoutez la première."
        actions={
          <Link href="/admin/recompenses/nouvelle" className={buttonClasses({ size: "lg" })}>
            Ajouter une offre
          </Link>
        }
      />
    );
  }
  return (
    <ul aria-label="Offres d’échange" className="flex flex-col">
      {offers.map((offer) => (
        <OfferRow key={offer.id} offer={offer} />
      ))}
    </ul>
  );
}

function StatusSwitch({ status }: { status: RedemptionStatus }) {
  return (
    <div className="flex flex-wrap gap-3">
      {statuses.map((value) => (
        <Link
          key={value}
          href={hrefFor("demandes", value)}
          aria-current={value === status ? "page" : undefined}
          className={buttonClasses({ variant: value === status ? "primary" : "secondary", size: "sm" })}
        >
          {redemptionStatusLabels[value]}
        </Link>
      ))}
    </div>
  );
}

function RedemptionRow({ item }: { item: Redemption }) {
  return (
    <li className="flex flex-col gap-4 border-b border-border py-6 last:border-b-0 xl:flex-row xl:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-semibold text-text">
          {item.offerTitle}
          <span className="font-normal text-muted"> · {item.displayValue}</span>
        </p>
        <p className="text-hint text-muted">
          {contributorName(item.contributorId)}
          {item.phoneMasked ? ` · ${item.phoneMasked}` : ""} · {points(item.points)} · demandée le{" "}
          {formatDate(item.createdAt)}
        </p>
        {item.decisionNote ? <p className="text-hint text-text">« {item.decisionNote} »</p> : null}
      </div>
      <div className="xl:flex xl:w-72 xl:shrink-0 xl:justify-end">
        {item.status === "en_attente" ? (
          <RedemptionDecision redemptionId={item.id} points={item.points} />
        ) : (
          <div className="flex flex-col gap-1">
            <div>
              <Pill tone={item.status === "refusee" ? "danger" : "success"}>
                {item.status === "refusee" ? "Refusée, points rendus" : "Servie"}
              </Pill>
            </div>
            {item.decidedAt ? (
              <p className="text-hint text-muted">
                Le {formatDate(item.decidedAt)}
                {item.decidedByName ? `, par ${item.decidedByName}` : ""}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </li>
  );
}

const emptyRedemptions: Record<RedemptionStatus, { title: string; description: string }> = {
  en_attente: {
    title: "Aucune demande à servir",
    description:
      "Quand un contributeur échange ses points contre une offre visible, sa demande arrive ici. Vérifiez que vos offres sont visibles.",
  },
  servie: {
    title: "Aucune demande servie",
    description: "Les demandes que vous marquez servies apparaîtront ici.",
  },
  refusee: {
    title: "Aucune demande refusée",
    description: "Les demandes refusées apparaîtront ici. Leurs points ont été rendus aux contributeurs.",
  },
};

function RedemptionsSection({ state, items, total }: { state: State; items: Redemption[]; total: number }) {
  const empty = emptyRedemptions[state.status];
  return (
    <div className="flex flex-col gap-6">
      <StatusSwitch status={state.status} />
      {state.status === "en_attente" && items.length > 0 ? (
        <p className="max-w-prose text-muted">
          Les points sont retirés dès la demande. En démonstration, rien n’est envoyé au contributeur : marquer une
          demande servie l’enregistre seulement.
        </p>
      ) : null}
      {items.length === 0 ? (
        <EmptyState
          title={empty.title}
          description={empty.description}
          actions={
            <Link href={hrefFor("offres")} className={buttonClasses({ variant: "secondary" })}>
              Voir les offres
            </Link>
          }
        />
      ) : (
        <>
          <ul aria-label="Demandes d’échange" className="flex flex-col">
            {items.map((item) => (
              <RedemptionRow key={item.id} item={item} />
            ))}
          </ul>
          <Pager
            label="Pages de demandes d’échange"
            page={state.page}
            total={total}
            pageSize={REDEMPTIONS_PAGE_SIZE}
            hrefFor={(page) => hrefFor("demandes", state.status, page)}
          />
        </>
      )}
    </div>
  );
}

async function Rewards({ searchParams }: { searchParams: SearchParams }) {
  const state = stateOf(await searchParams);
  const showRequests = state.view === "demandes";
  const [offers, redemptions, toServe] = await Promise.all([
    loadOffers(),
    showRequests ? loadRedemptions(state.status, state.page) : null,
    // The tab always counts the requests still to serve
    !showRequests || state.status !== "en_attente" ? loadRedemptions("en_attente", 1) : null,
  ]);
  const pending = toServe ?? redemptions;

  let section: ReactNode;
  if (!showRequests) {
    section = offers.ok ? (
      <OffersSection offers={offers.data} />
    ) : (
      <LoadFailure failure={offers.failure} subject="les offres" />
    );
  } else if (redemptions && redemptions.ok) {
    section = <RedemptionsSection state={state} items={redemptions.data.items} total={redemptions.data.total} />;
  } else {
    section = <LoadFailure failure={redemptions ? redemptions.failure : "failed"} subject="les demandes d’échange" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Tabs
        label="Rubriques des récompenses"
        items={[
          {
            href: hrefFor("offres"),
            label: "Offres",
            short: "Offres",
            active: !showRequests,
            count: offers.ok ? offers.data.length : null,
            alertWhenPositive: false,
          },
          {
            href: hrefFor("demandes"),
            label: "Demandes d’échange",
            short: "Demandes",
            active: showRequests,
            count: pending && pending.ok ? pending.data.total : null,
          },
        ]}
      />
      {section}
    </div>
  );
}

async function AddOfferAction() {
  if (!(await may("rewards:manage"))) return null;
  return (
    <Link href="/admin/recompenses/nouvelle" className={buttonClasses({ size: "lg" })}>
      Ajouter une offre
    </Link>
  );
}

export default function RewardsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Récompenses"
        description="Ce que les contributeurs peuvent recevoir contre leurs points, et leurs demandes d’échange."
        actions={
          <Suspense fallback={null}>
            <AddOfferAction />
          </Suspense>
        }
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement…</p>}>
        <PermissionGate permission="rewards:manage" what="les récompenses">
          <Rewards searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
