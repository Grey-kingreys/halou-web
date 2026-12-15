"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonClasses } from "@/components/ui/button";

export default function RootError({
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
    <main className="mx-auto flex w-full max-w-form flex-1 flex-col justify-center gap-4 p-page">
      <h1 className="text-title font-semibold">Un problème est survenu</h1>
      <p className="text-muted">
        La page n’a pas pu s’afficher. Réessayez dans un instant. Si le
        problème continue, vérifiez votre connexion internet.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Réessayer</Button>
        <Link href="/" className={buttonClasses({ variant: "secondary" })}>
          Revenir à l’accueil
        </Link>
      </div>
    </main>
  );
}
