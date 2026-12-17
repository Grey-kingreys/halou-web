"use client";

import { useId, useState, useTransition, type KeyboardEvent } from "react";
import { logout } from "@/lib/auth/actions";
import { setTheme } from "@/lib/theme-actions";
import type { Theme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { PasswordChangeForm } from "@/components/password-change-form";

type UserMenuProps = {
  name: string;
  role: string;
  email: string;
  theme: Theme;
};

/** Two letters at most, from the first and last words of the name. */
function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters =
    words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[words.length - 1][0];
  return letters.toUpperCase();
}

/** Account block at the bottom of the side menu: shows who is signed in, and opens sign out and dark mode. */
export function UserMenu({ name, role, email, theme }: UserMenuProps) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [pending, startTransition] = useTransition();
  const dark = theme === "dark";

  function closeOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") setOpen(false);
  }

  return (
    <div className="flex flex-col gap-2" onKeyDown={closeOnEscape}>
      {open ? (
        <div
          id={panelId}
          className="flex flex-col gap-3 rounded-control border border-border bg-surface p-3"
        >
          <div className="flex items-center justify-between gap-3">
            <span id={`${panelId}-label`} className="text-hint font-medium text-text">
              Mode sombre
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={dark}
              aria-labelledby={`${panelId}-label`}
              disabled={pending}
              onClick={() => startTransition(() => setTheme(dark ? "light" : "dark"))}
              // 48px target around the small switch track.
              className="inline-flex h-control min-w-control shrink-0 items-center justify-center rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60"
            >
              <span
                aria-hidden="true"
                className={`inline-flex h-6 w-10 items-center rounded-pill border border-border-control px-1 transition-colors ${
                  dark ? "justify-end bg-primary" : "justify-start bg-neutral-soft"
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-pill ${
                    dark ? "bg-on-primary" : "bg-border-control"
                  }`}
                />
              </span>
            </button>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-3">
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={changingPassword}
              onClick={() => setChangingPassword((value) => !value)}
            >
              Mot de passe
            </Button>
            {changingPassword ? <PasswordChangeForm /> : null}
          </div>
        </div>
      ) : null}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-start gap-3 rounded-control p-2 text-left transition-colors hover:bg-neutral-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-tint text-hint font-semibold text-brand"
        >
          {initialsOf(name)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-semibold break-words text-text">{name}</span>
          <span className="text-hint break-words text-muted">{role}</span>
          {email ? (
            <span title={email} className="truncate text-hint text-muted">
              {email}
            </span>
          ) : null}
        </span>
      </button>
      <form action={logout}>
        <Button type="submit" variant="secondary" className="w-full">
          Se déconnecter
        </Button>
      </form>
    </div>
  );
}
