import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

type PagerProps = {
  label: string;
  page: number;
  total: number;
  pageSize: number;
  hrefFor: (page: number) => string;
};

/** Previous and next page links, with "Page 2 sur 5". Renders nothing when everything fits in one page. */
export function Pager({ label, page, total, pageSize, hrefFor }: PagerProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1 && page === 1) return null;
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-3">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={buttonClasses({ variant: "secondary" })}>
          Page précédente
        </Link>
      ) : null}
      <p className="text-hint text-muted">
        Page {page} sur {pages}
      </p>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} className={buttonClasses({ variant: "secondary" })}>
          Page suivante
        </Link>
      ) : null}
    </nav>
  );
}
