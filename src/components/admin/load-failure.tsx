import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { buttonClasses } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { RetryButton } from "@/components/ui/retry-button";
import type { ApiFailure } from "@/lib/api/client";
import { failureMessages } from "@/lib/api/failures";

/** Human explanation of a list or page that could not be loaded, with the right next step. */
export function LoadFailure({ failure, subject }: { failure: ApiFailure; subject: string }) {
  const action =
    failure === "forbidden" ? (
      <LogoutButton />
    ) : failure === "not-ready" ? (
      <Link href="/admin" className={buttonClasses({ variant: "secondary" })}>
        Revenir aux statistiques
      </Link>
    ) : (
      <RetryButton />
    );
  return (
    <Notice
      tone={failure === "not-ready" ? "info" : "danger"}
      title={`Impossible d’afficher ${subject} pour le moment`}
      action={action}
    >
      {failureMessages[failure]}
    </Notice>
  );
}
