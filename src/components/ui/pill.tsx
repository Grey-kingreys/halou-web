import type { ReactNode } from "react";

const tones = {
  success: "bg-success-soft text-success-text",
  neutral: "bg-neutral-soft text-muted",
  warning: "bg-gold-soft text-gold-text",
  danger: "bg-danger-soft text-danger",
} as const;

/** Small state label. Always written in words: the tint is only a second cue. */
export function Pill({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-control px-3 py-1 text-hint font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
