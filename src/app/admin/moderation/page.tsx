import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { PermissionGate } from "@/components/admin/permission-gate";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pill } from "@/components/ui/pill";
import { may } from "@/lib/auth/permissions";
import { loadMissions } from "@/lib/missions/data";
import type { Mission } from "@/lib/missions/group";
import {
  contributorName,
  FLAGGED_PAGE_SIZE,
  flagReasonLabels,
  loadFlaggedVoices,
  loadSuspiciousContributors,
  loadValidatorPairs,
  suspicionLabels,
  type FlaggedVoice,
  type FlagStatus,
  type SuspiciousContributor,
  type ValidatorPair,
} from "@/lib/moderation/data";
import { indexByPrompt } from "@/lib/voices/data";
import { formatDate, formatDuration } from "@/lib/voices/format";
import { DecisionControls } from "./_components/decision-controls";

export const metadata: Metadata = {
  title: "Modération",
};

type View = "voix" | "comptes" | "croises";
type SearchParams = Promise<{ vue?: string; etat?: string; page?: string }>;
type State = { view: View; status: FlagStatus; page: number };

const counts = new Intl.NumberFormat("fr-FR");
const percent = new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 0 });

/** `short` is shown on a phone, where the three full labels do not fit on one line. */
const views: { value: View; label: string; short: string }[] = [
  { value: "voix", label: "Voix signalées", short: "Voix" },
  { value: "comptes", label: "Comptes suspects", short: "Comptes" },
  { value: "croises", label: "Validateurs croisés", short: "Croisés" },
];

function stateOf(params: Awaited<SearchParams>): State {
  const page = Number.parseInt(params.page ?? "1", 10);
  return {
    view: views.some((v) => v.value === params.vue) ? (params.vue as View) : "voix",
    status: params.etat === "traite" ? "traite" : "ouvert",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function hrefFor(view: View, status: FlagStatus = "ouvert", page = 1): string {
  const query = new URLSearchParams();
  if (view !== "voix") query.set("vue", view);
  if (status !== "ouvert") query.set("etat", status);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/admin/moderation?${text}` : "/admin/moderation";
}

const linkClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

function Tabs({ current, totals }: { current: View; totals: Record<View, number | null> }) {
  return (
    <nav aria-label="Rubriques de la modération" className="border-b border-border">
      <ul className="grid grid-cols-3 sm:flex sm:gap-6">
        {views.map((view) => {
          const active = view.value === current;
          const total = totals[view.value];
          return (
            <li key={view.value} className="min-w-0 sm:shrink-0">
              <Link
                href={hrefFor(view.value)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 border-b-2 py-3 whitespace-nowrap sm:flex-row sm:gap-2 ${linkClasses} ${
                  active ? "border-primary font-semibold text-text" : "border-transparent text-muted hover:text-text"
                }`}
              >
                <span aria-hidden="true" className="sm:hidden">
                  {view.short}
                </span>
                <span className="sr-only sm:not-sr-only">{view.label}</span>
                {total !== null ? (
                  <Pill tone={total > 0 ? "warning" : "neutral"}>{counts.format(total)}</Pill>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Plain table with a caption for screen readers; numbers are right aligned. */
function Table({ caption, columns, rows }: { caption: string; columns: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-hint text-muted">
            {columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={`py-2 font-semibold whitespace-nowrap ${index === 0 ? "pr-4" : "px-2"} ${index > 1 ? "text-right" : ""}`}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, rowIndex) => (
            <tr key={rowIndex} className="border-b border-border last:border-b-0">
              {cells.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="py-3 pr-4 font-normal">
                    {cell}
                  </th>
                ) : (
                  <td
                    key={index}
                    className={`px-2 py-3 ${index > 1 ? "text-right tabular-nums whitespace-nowrap" : ""}`}
                  >
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FlaggedRow({
  item,
  mission,
  languageName,
  canListen,
  canWrite,
}: {
  item: FlaggedVoice;
  mission: Mission | undefined;
  languageName: string;
  canListen: boolean;
  canWrite: boolean;
}) {
  const voice = item.recording;
  const manual = item.flags.filter((flag) => flag.source === "signalement");
  const decided = [...item.flags].reverse().find((flag) => flag.decision);
  return (
    <li className="flex flex-col gap-4 border-b border-border pt-5 pb-6 last:border-b-0 xl:flex-row xl:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/admin/voix/${voice.id}`}
            className={`font-semibold text-text underline-offset-4 hover:underline ${linkClasses}`}
          >
            {mission?.title ?? "Mission supprimée"}
          </Link>
          {item.reasons.map((reason) => (
            <Pill key={reason} tone="warning">
              {flagReasonLabels[reason]}
            </Pill>
          ))}
        </div>
        <p className="text-hint text-muted">
          {languageName} · {formatDuration(voice.durationMs)} · {counts.format(voice.votesYes)} oui,{" "}
          {counts.format(voice.votesNo)} non · reçue le {formatDate(voice.receivedAt)}
        </p>
        {manual.map((flag) => (
          <p key={flag.id} className="text-hint text-text">
            « {flag.reason} »{flag.createdByName ? <span className="text-muted"> ({flag.createdByName})</span> : null}
          </p>
        ))}
        {voice.status !== "retire" && canListen ? (
          <audio
            controls
            preload="none"
            src={`/admin/voix/${voice.id}/audio`}
            aria-label={`Écouter la voix en ${languageName}`}
            className="w-full max-w-form"
          />
        ) : null}
      </div>
      <div className="xl:w-72 xl:shrink-0">
        {item.status === "ouvert" ? (
          canWrite ? (
            <DecisionControls voiceId={voice.id} />
          ) : (
            <p className="text-hint text-muted">Votre rôle permet de voir, pas de décider.</p>
          )
        ) : decided ? (
          <div className="flex flex-col gap-1">
            <div>
              <Pill tone={decided.decision === "retirer" ? "danger" : "success"}>
                {decided.decision === "retirer" ? "Retirée" : "Gardée"}
              </Pill>
            </div>
            {decided.resolvedAt ? (
              <p className="text-hint text-muted">
                Le {formatDate(decided.resolvedAt)}
                {decided.resolvedByName ? `, par ${decided.resolvedByName}` : ""}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

function StatusSwitch({ status }: { status: FlagStatus }) {
  const options: { value: FlagStatus; label: string }[] = [
    { value: "ouvert", label: "À décider" },
    { value: "traite", label: "Déjà décidées" },
  ];
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((option) => (
        <Link
          key={option.value}
          href={hrefFor("voix", option.value)}
          aria-current={option.value === status ? "page" : undefined}
          className={buttonClasses({ variant: option.value === status ? "primary" : "secondary", size: "sm" })}
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}

async function FlaggedSection({
  state,
  items,
  total,
  missionByPrompt,
  languageNames,
}: {
  state: State;
  items: FlaggedVoice[];
  total: number;
  missionByPrompt: Map<string, Mission>;
  languageNames: Map<string, string>;
}) {
  const [canListen, canWrite] = await Promise.all([may("recordings:read"), may("moderation:write")]);
  const open = state.status === "ouvert";

  return (
    <div className="flex flex-col gap-6">
      <StatusSwitch status={state.status} />
      {items.length === 0 ? (
        <EmptyState
          title={open ? "Aucune voix à vérifier" : "Aucune décision pour l’instant"}
          description={
            open
              ? "Une voix arrive ici quand les avis sont partagés, ou quand quelqu’un la signale depuis sa fiche."
              : "Les voix gardées ou retirées apparaîtront ici."
          }
          actions={
            <Link href={open ? "/admin/voix" : hrefFor("voix")} className={buttonClasses({ variant: "secondary" })}>
              {open ? "Voir toutes les voix" : "Voir les voix à décider"}
            </Link>
          }
        />
      ) : (
        <>
          <ul aria-label="Voix signalées" className="flex flex-col">
            {items.map((item) => (
              <FlaggedRow
                key={item.recording.id}
                item={item}
                mission={item.recording.promptId ? missionByPrompt.get(item.recording.promptId) : undefined}
                languageName={languageNames.get(item.recording.languageCode) ?? item.recording.languageCode}
                canListen={canListen}
                canWrite={canWrite}
              />
            ))}
          </ul>
          <Pager
            label="Pages de voix signalées"
            page={state.page}
            total={total}
            pageSize={FLAGGED_PAGE_SIZE}
            hrefFor={(page) => hrefFor("voix", state.status, page)}
          />
        </>
      )}
    </div>
  );
}

function SuspectsSection({ rows, languageNames }: { rows: SuspiciousContributor[]; languageNames: Map<string, string> }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="Aucun compte suspect"
        description="Un compte apparaît ici s’il envoie trop de voix en un jour, si beaucoup de ses voix sont rejetées, ou si ses voix ont toutes la même durée."
        actions={
          <Link href="/admin/contributeurs" className={buttonClasses({ variant: "secondary" })}>
            Voir les contributeurs
          </Link>
        }
      />
    );
  }
  const reasonsOf = (row: SuspiciousContributor) => (
    <span className="flex flex-wrap gap-2">
      {row.reasons.map((reason) => (
        <Pill key={reason} tone={reason === row.reason ? "warning" : "neutral"}>
          {suspicionLabels[reason]}
        </Pill>
      ))}
    </span>
  );
  const rejectedOf = (row: SuspiciousContributor) =>
    `${counts.format(row.rejected)} (${percent.format(row.rejectionRate)})`;
  return (
    <>
      <ul aria-label="Comptes suspects" className="flex flex-col md:hidden">
        {rows.map((row) => (
          <li key={row.contributorId} className="flex flex-col gap-2 border-b border-border py-4 last:border-b-0">
            <p className="font-semibold text-text">
              {contributorName(row.contributorId)}
              <span className="font-normal text-muted">
                {" "}
                · {languageNames.get(row.languageCode) ?? row.languageCode}
              </span>
            </p>
            {reasonsOf(row)}
            <p className="text-hint text-muted">
              {counts.format(row.recordings)} voix · {rejectedOf(row)} rejetées ·{" "}
              {counts.format(row.maxRecordingsPerDay)} le même jour · {counts.format(row.sameDurationStreak)} de même
              durée à la suite
            </p>
          </li>
        ))}
      </ul>
      <div className="hidden md:block">
        <Table
          caption="Comptes suspects"
          columns={["Contributeur", "Raison", "Voix", "Rejetées", "Le même jour", "Même durée"]}
          rows={rows.map((row) => [
            <span key="who" className="flex flex-col">
              <span className="font-semibold text-text">{contributorName(row.contributorId)}</span>
              <span className="text-hint text-muted">{languageNames.get(row.languageCode) ?? row.languageCode}</span>
            </span>,
            <span key="why">{reasonsOf(row)}</span>,
            counts.format(row.recordings),
            rejectedOf(row),
            counts.format(row.maxRecordingsPerDay),
            counts.format(row.sameDurationStreak),
          ])}
        />
      </div>
    </>
  );
}

function PairsSection({ rows, languageNames }: { rows: ValidatorPair[]; languageNames: Map<string, string> }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="Aucun validateur croisé"
        description="Deux personnes apparaissent ici quand elles disent surtout « oui » aux voix l’une de l’autre."
        actions={
          <Link href={hrefFor("voix")} className={buttonClasses({ variant: "secondary" })}>
            Voir les voix signalées
          </Link>
        }
      />
    );
  }
  const aToB = (row: ValidatorPair) => `${counts.format(row.votesAToB)} (${percent.format(row.shareAToB)})`;
  const bToA = (row: ValidatorPair) => `${counts.format(row.votesBToA)} (${percent.format(row.shareBToA)})`;
  return (
    <>
      <ul aria-label="Validateurs croisés" className="flex flex-col md:hidden">
        {rows.map((row) => (
          <li
            key={`${row.contributorA}-${row.contributorB}`}
            className="flex flex-col gap-2 border-b border-border py-4 last:border-b-0"
          >
            <p className="flex flex-col font-semibold text-text">
              <span>A : {contributorName(row.contributorA)}</span>
              <span>B : {contributorName(row.contributorB)}</span>
            </p>
            <p className="text-hint text-muted">
              {languageNames.get(row.languageCode) ?? row.languageCode} · « oui » de A à B : {aToB(row)} · de B à A :{" "}
              {bToA(row)}
            </p>
            <div>
              <Pill tone="warning">{percent.format(row.rate)} de « oui » croisés</Pill>
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden md:block">
        <Table
          caption="Validateurs croisés"
          columns={["Contributeurs", "Langue", "« Oui » de A à B", "« Oui » de B à A", "Part croisée"]}
          rows={rows.map((row) => [
            <span key="who" className="flex flex-col font-semibold text-text">
              <span>A : {contributorName(row.contributorA)}</span>
              <span>B : {contributorName(row.contributorB)}</span>
            </span>,
            languageNames.get(row.languageCode) ?? row.languageCode,
            aToB(row),
            bToA(row),
            percent.format(row.rate),
          ])}
        />
      </div>
    </>
  );
}

async function Moderation({ searchParams }: { searchParams: SearchParams }) {
  const state = stateOf(await searchParams);
  const decided = state.view === "voix" && state.status === "traite";
  const [flagged, toDecide, suspects, pairs, missions] = await Promise.all([
    loadFlaggedVoices(state.view === "voix" ? state.status : "ouvert", state.view === "voix" ? state.page : 1),
    // The tab always counts the voices still to decide, even while the decided ones are shown
    decided ? loadFlaggedVoices("ouvert", 1) : null,
    loadSuspiciousContributors(),
    loadValidatorPairs(),
    loadMissions(),
  ]);
  const openCount = toDecide ?? flagged;
  const languageNames = new Map((missions.ok ? missions.data.languages : []).map((l) => [l.code, l.name]));
  const totals: Record<View, number | null> = {
    voix: openCount.ok ? openCount.data.total : null,
    comptes: suspects.ok ? suspects.data.length : null,
    croises: pairs.ok ? pairs.data.length : null,
  };

  let section: ReactNode;
  if (state.view === "comptes") {
    section = suspects.ok ? (
      <SuspectsSection rows={suspects.data} languageNames={languageNames} />
    ) : (
      <LoadFailure failure={suspects.failure} subject="les comptes suspects" />
    );
  } else if (state.view === "croises") {
    section = pairs.ok ? (
      <PairsSection rows={pairs.data} languageNames={languageNames} />
    ) : (
      <LoadFailure failure={pairs.failure} subject="les validateurs croisés" />
    );
  } else {
    section = flagged.ok ? (
      <FlaggedSection
        state={state}
        items={flagged.data.items}
        total={flagged.data.total}
        missionByPrompt={missions.ok ? indexByPrompt(missions.data.missions) : new Map<string, Mission>()}
        languageNames={languageNames}
      />
    ) : (
      <LoadFailure failure={flagged.failure} subject="les voix signalées" />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Tabs current={state.view} totals={totals} />
      {section}
    </div>
  );
}

export default function ModerationPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader title="Modération" description="Ce qui mérite un second regard dans la collecte." />
      <Suspense fallback={<p role="status" className="text-muted">Chargement…</p>}>
        <PermissionGate permission="moderation:read" what="la modération">
          <Moderation searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
