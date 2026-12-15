import { missionStatusLabels, type MissionStatus } from "@/lib/missions/group";

const tones: Record<MissionStatus, string> = {
  published: "border-primary text-primary",
  partial: "border-primary text-text",
  draft: "border-border-control text-muted",
  unpublished: "border-border-control text-text",
  archived: "border-border-control text-muted",
};

/** Publication state in words; the border color is only a second cue. */
export function MissionStatusBadge({ status }: { status: MissionStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-control border px-2 py-1 text-hint font-semibold ${tones[status]}`}
    >
      {missionStatusLabels[status]}
    </span>
  );
}
