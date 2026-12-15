"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-start gap-4 p-6 md:p-8">
      <h1 className="text-2xl font-semibold">Un problème est survenu</h1>
      <p className="max-w-prose text-muted">
        Cette page n’a pas pu s’afficher. Réessayez dans un instant, ou
        choisissez une autre rubrique dans le menu.
      </p>
      <Button onClick={() => retry()}>Réessayer</Button>
    </main>
  );
}
