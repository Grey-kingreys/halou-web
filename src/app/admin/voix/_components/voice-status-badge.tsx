import type { components } from "@/lib/api/schema";
import { voiceStatusLabels } from "@/lib/voices/status";

const tones: Record<components["schemas"]["RecordingStatus"], string> = {
  en_attente: "border-border-control text-text",
  valide: "border-primary text-primary",
  rejete: "border-danger text-danger",
  retire: "border-border-control text-muted",
};

/** State of a voice in words; the border color is only a second cue. */
export function VoiceStatusBadge({ status }: { status: components["schemas"]["RecordingStatus"] }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-control border px-2 py-1 text-hint font-semibold ${tones[status]}`}
    >
      {voiceStatusLabels[status]}
    </span>
  );
}
