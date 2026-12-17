import Link from "next/link";
import type { ReactNode } from "react";
import { Button, buttonClasses } from "@/components/ui/button";

type FilterBarProps = {
  /** Page address without filters, for "Effacer les filtres". */
  resetHref: string;
  /** Whether a filter is set (shows "Effacer les filtres"). */
  active: boolean;
  /** The fields, each in a wrapper that sets its width (full width on a phone). */
  children: ReactNode;
};

/**
 * Filters of a list page, sent as the page address (GET). Fields are aligned on their top, so a
 * hint under one field never pushes the others down; the buttons sit under a blank line as high
 * as a field label, so they line up with the fields.
 */
export function FilterBar({ resetHref, active, children }: FilterBarProps) {
  return (
    <form method="get" className="flex flex-wrap items-start gap-x-3 gap-y-4">
      {children}
      <div className="flex w-full shrink-0 flex-col gap-2 md:w-auto">
        <span aria-hidden="true" className="hidden text-hint font-semibold md:block">
          &nbsp;
        </span>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" variant="secondary">
            Filtrer
          </Button>
          {active ? (
            <Link href={resetHref} className={buttonClasses({ variant: "secondary" })}>
              Effacer les filtres
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
