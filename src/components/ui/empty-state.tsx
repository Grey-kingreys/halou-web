import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  /** Next step for the user: one or two buttons or links. */
  actions: ReactNode;
};

/** Shown instead of an empty list: says what is missing and what to do. */
export function EmptyState({ title, description, actions }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-card border border-dashed border-border-control p-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-heading font-semibold text-text">{title}</h2>
        <p className="max-w-prose text-muted">{description}</p>
      </div>
      <div className="flex flex-wrap gap-3">{actions}</div>
    </div>
  );
}
