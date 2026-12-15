import { missionStatusLabels, type MissionStatus } from "@/lib/missions/group";

const tones: Record<MissionStatus, string> = {
  published: "bg-success-soft text-success-text",
  partial: "bg-gold-soft text-gold-text",
  draft: "bg-neutral-soft text-muted",
  unpublished: "bg-neutral-soft text-text",
  archived: "bg-neutral-soft text-muted",
};

/** Publication state in words; the tint is only a second cue. */
export function MissionStatusBadge({ status }: { status: MissionStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-control px-3 py-1 text-hint font-semibold ${tones[status]}`}
    >
      {missionStatusLabels[status]}
    </span>
  );
}
