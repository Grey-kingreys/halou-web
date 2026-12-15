"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { NavIcon } from "@/components/nav-icon";
import { Button } from "@/components/ui/button";
import type { NavLink } from "@/config/navigation";

function isActive(pathname: string, link: NavLink) {
  if (link.exact) return pathname === link.href;
  return pathname === link.href || pathname.startsWith(`${link.href}/`);
}

type AppMenuProps = {
  links: NavLink[];
  /** Label of the navigation for screen readers. */
  label: string;
  /** Account block shown at the bottom (also inside the folded menu on a phone). */
  account: ReactNode;
};

/**
 * Side menu on a wide screen. Below 768px it folds into a top bar with the
 * logo and a "Menu" button that opens the list; it closes when the page changes.
 */
export function AppMenu({ links, label, account }: AppMenuProps) {
  const pathname = usePathname();
  const panelId = useId();
  // The menu is open only for the page it was opened on, so it closes by itself after a navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    <aside className="flex flex-col border-b border-border bg-surface-muted md:sticky md:top-0 md:h-screen md:w-sidebar md:shrink-0 md:border-r md:border-b-0">
      <div className="flex items-center justify-between gap-4 p-4 md:p-6">
        <BrandLogo />
        <Button
          variant="secondary"
          size="sm"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpenOn(open ? null : pathname)}
          className="md:hidden"
        >
          {open ? "Fermer" : "Menu"}
        </Button>
      </div>
      <div
        id={panelId}
        className={`min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-4 md:flex md:px-6 md:pb-6 ${
          open ? "flex" : "hidden"
        }`}
      >
        <nav aria-label={label}>
          <ul className="flex flex-col gap-1">
            {links.map((link) => {
              const active = isActive(pathname, link);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-control items-center gap-3 rounded-control px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                      active
                        ? "bg-primary font-semibold text-on-primary"
                        : "font-medium text-nav hover:bg-neutral-soft"
                    }`}
                  >
                    <NavIcon name={link.icon} />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto border-t border-border pt-4">{account}</div>
      </div>
    </aside>
  );
}
