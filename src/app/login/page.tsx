import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { BrandWaves } from "@/components/brand-waves";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Connexion",
};

async function ExpiredNotice({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { expired } = await searchParams;
  if (expired !== "1") return null;
  return (
    <Notice tone="info" title="Vous avez été déconnecté">
      Pour continuer, connectez-vous à nouveau.
    </Notice>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <section
        aria-label="Présentation"
        className="hidden flex-col justify-between gap-12 overflow-hidden bg-tint p-12 lg:flex"
      >
        <BrandLogo />
        <div className="flex flex-col gap-6">
          <p className="max-w-form text-stat font-bold text-text">
            Les voix de Guinée, validées par vous.
          </p>
          <BrandWaves className="h-auto w-full" />
        </div>
      </section>
      <div className="flex items-center justify-center p-page">
        <div className="flex w-full max-w-login flex-col gap-6">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-title font-bold">Connexion</h1>
            <p className="text-muted">
              Utilisez l’email et le mot de passe de votre compte.
            </p>
          </div>
          <Suspense fallback={null}>
            <ExpiredNotice searchParams={searchParams} />
          </Suspense>
          <Card>
            <LoginForm />
          </Card>
        </div>
      </div>
    </main>
  );
}
