"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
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
 * Slim side menu on a wide screen. Below 768px it becomes a top bar with a
 * "Menu" button that opens the same menu as a drawer over the page; the drawer
 * closes with the backdrop, the Escape key or a page change.
 */
export function AppMenu({ links, label, account }: AppMenuProps) {
  const pathname = usePathname();
  const panelId = useId();
  // The menu is open only for the page it was opened on, so it closes by itself after a navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenOn(null);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-3 border-b border-border bg-surface px-4 md:hidden">
        <BrandLogo />
        <Button
          variant="secondary"
          size="sm"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpenOn(pathname)}
        >
          Menu
        </Button>
      </header>
      {open ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fermer le menu"
          onClick={() => setOpenOn(null)}
          className="fixed inset-0 z-40 bg-text/40 md:hidden"
        />
      ) : null}
      <aside
        id={panelId}
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] md:w-sidebar flex-col overflow-y-auto border-r border-border bg-surface-muted md:sticky md:top-0 md:z-auto md:flex md:h-screen md:max-w-none md:shrink-0 ${
          open ? "flex" : "hidden"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 md:px-6">
          <BrandLogo />
          <Button
            variant="ghost"
            size="sm"
            aria-label="Fermer le menu"
            onClick={() => setOpenOn(null)}
            className="md:hidden"
          >
            Fermer
          </Button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-4 md:px-6 md:pb-6">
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
          <div className="mt-auto border-t border-border pt-3">{account}</div>
        </div>
      </aside>
    </>
  );
}
