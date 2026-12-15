import type { HTMLAttributes } from "react";

/** Content block delimited by its border only (no fill, no shadow). */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-card border border-border bg-surface p-6 ${className ?? ""}`}
      {...props}
    />
  );
}
