import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandLogo, BrandLogoFull } from "@/components/brand-logo";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { RetryButton } from "@/components/ui/retry-button";
import { publicApi } from "@/lib/api/client";
import { InvalidInvitation, InvitationForm } from "./invitation-form";

export const metadata: Metadata = {
  title: "Invitation",
};

async function Invitation({
  searchParams,
}: {
  searchParams: PageProps<"/invitation">["searchParams"];
}) {
  const { token } = await searchParams;
  const value = Array.isArray(token) ? token[0] : token;
  if (!value) return <InvalidInvitation />;

  let outcome;
  try {
    outcome = await publicApi.GET("/api/v1/auth/invitation", { params: { query: { token: value } } });
  } catch {
    return (
      <Notice tone="danger" title="Impossible de vérifier votre lien pour le moment" action={<RetryButton />}>
        Vérifiez votre connexion internet, puis réessayez.
      </Notice>
    );
  }
  if (outcome.response.status === 404) return <InvalidInvitation />;
  if (!outcome.data) {
    return (
      <Notice tone="danger" title="Impossible de vérifier votre lien pour le moment" action={<RetryButton />}>
        Un problème est survenu de notre côté. Réessayez dans un instant.
      </Notice>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-title font-bold">Bienvenue {outcome.data.fullName}</h1>
        <p className="text-muted">
          Votre compte est prêt pour l’adresse <span className="font-semibold text-text">{outcome.data.email}</span>.
          Il ne reste qu’à choisir votre mot de passe.
        </p>
      </div>
      <Card>
        <InvitationForm token={value} />
      </Card>
    </>
  );
}

export default function InvitationPage({ searchParams }: PageProps<"/invitation">) {
  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <section
        aria-label="Présentation"
        className="hidden flex-col items-center justify-center gap-6 border-r border-border bg-surface p-12 lg:flex"
      >
        <BrandLogoFull className="w-full max-w-form" />
        <p className="max-w-form text-center text-heading font-semibold text-text">
          Les voix de Guinée, validées par vous.
        </p>
      </section>
      <div className="flex items-center justify-center p-page">
        <div className="flex w-full max-w-login flex-col gap-6">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <Suspense fallback={<p role="status" className="text-muted">Vérification de votre lien…</p>}>
            <Invitation searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
