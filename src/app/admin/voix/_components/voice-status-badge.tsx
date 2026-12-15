import type { components } from "@/lib/api/schema";
import { voiceStatusLabels } from "@/lib/voices/status";

const tones: Record<components["schemas"]["RecordingStatus"], string> = {
  en_attente: "bg-gold-soft text-gold-text",
  valide: "bg-success-soft text-success-text",
  rejete: "bg-danger-soft text-danger",
  retire: "bg-neutral-soft text-muted",
};

/** State of a voice in words; the tint is only a second cue. */
export function VoiceStatusBadge({ status }: { status: components["schemas"]["RecordingStatus"] }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-control px-3 py-1 text-hint font-semibold ${tones[status]}`}
    >
      {voiceStatusLabels[status]}
    </span>
  );
}
