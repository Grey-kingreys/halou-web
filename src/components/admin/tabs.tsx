import Link from "next/link";
import { Pill } from "@/components/ui/pill";

export type TabItem = {
  href: string;
  label: string;
  /** Shown on a phone, where the full labels do not fit on one line. */
  short: string;
  active: boolean;
  /** Number shown next to the label; null hides it (count not loaded). */
  count: number | null;
  /** Count tinted as "needs attention" when above zero; otherwise always neutral. */
  alertWhenPositive?: boolean;
};

const counts = new Intl.NumberFormat("fr-FR");

// Static classes so that Tailwind generates them: one column per tab on a phone.
const phoneColumns: Record<number, string> = { 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4" };

/** Underlined tabs of a page, each one a link (the current view stays in the address). */
export function Tabs({ label, items }: { label: string; items: TabItem[] }) {
  return (
    <nav aria-label={label} className="border-b border-border">
      {/* Equal columns up to 1024px (short labels below 768px only), one line of tabs above. */}
      <ul className={`grid ${phoneColumns[items.length] ?? "grid-cols-3"} lg:flex lg:gap-6`}>
        {items.map((item) => (
          <li key={item.href} className="min-w-0 lg:shrink-0">
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 border-b-2 px-1 py-3 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:flex-row lg:gap-2 lg:px-0 lg:whitespace-nowrap ${
                item.active ? "border-primary font-semibold text-text" : "border-transparent text-muted hover:text-text"
              }`}
            >
              <span aria-hidden="true" className="md:hidden">
                {item.short}
              </span>
              <span className="sr-only md:not-sr-only">{item.label}</span>
              {item.count !== null ? (
                <Pill tone={item.alertWhenPositive !== false && item.count > 0 ? "warning" : "neutral"}>
                  {counts.format(item.count)}
                </Pill>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
