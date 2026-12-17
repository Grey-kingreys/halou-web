import type { ReactNode } from "react";
import { DailyChart } from "@/components/charts/daily-chart";
import { formatHours } from "@/components/charts/format";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { ProgressBar } from "@/components/ui/progress-bar";

export type CampaignSummaryData = {
  title: string;
  organization: string;
  languageName: string;
  themeName: string;
  statusLabel: string;
  statusTone: "neutral" | "warning" | "success";
  /** "Du 1 déc. 2026 au 31 janv. 2027". */
  period: string;
  targetHours: number;
  hoursValidated: number;
  hoursRecorded: number;
  progressPercent: number;
  /** Already formatted amounts. */
  budget: string;
  budgetCommitted: string;
  daily: { date: string; recorded: number; validated: number }[];
};

/**
 * One campaign: what it collects, how far it is from its goal in validated hours,
 * a short curve of the hours per day, and the actions given by the page.
 */
export function CampaignSummary({ campaign, actions }: { campaign: CampaignSummaryData; actions?: ReactNode }) {
  // A few validated minutes on a large goal round to 0 %: say so instead of showing "0 %".
  const percent =
    campaign.progressPercent === 0 && campaign.hoursValidated > 0 ? "moins d’1 %" : `${campaign.progressPercent} %`;
  const hasVoices = campaign.daily.some((day) => day.recorded > 0);
  return (
    <Card className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="min-w-0 text-heading font-bold text-text">{campaign.title}</h2>
          <Pill tone={campaign.statusTone}>{campaign.statusLabel}</Pill>
        </div>
        <p className="text-hint text-muted">
          {campaign.organization} · {campaign.languageName} · {campaign.themeName} · {campaign.period}
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-text">
              <span className="text-stat font-bold tabular-nums">{formatHours(campaign.hoursValidated)}</span>{" "}
              <span className="text-muted">validées sur {formatHours(campaign.targetHours)}</span>
            </p>
            <ProgressBar
              value={campaign.hoursValidated}
              max={campaign.targetHours}
              label={`Progression vers l’objectif : ${percent}`}
            />
            <p className="text-hint text-muted">
              {percent} de l’objectif · {formatHours(campaign.hoursRecorded)} collectées en tout
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <dt className="text-hint text-muted">Budget</dt>
              <dd className="font-semibold tabular-nums text-text">{campaign.budget}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-hint text-muted">Engagé (estimation)</dt>
              <dd className="font-semibold tabular-nums text-text">{campaign.budgetCommitted}</dd>
            </div>
          </dl>
        </div>
        {hasVoices ? (
          <DailyChart rows={campaign.daily} small />
        ) : (
          <p className="text-hint text-muted lg:self-center">
            La courbe des heures par jour apparaîtra dès les premières voix reçues.
          </p>
        )}
      </div>
      {actions ? <div className="flex flex-wrap items-start gap-3">{actions}</div> : null}
    </Card>
  );
}
