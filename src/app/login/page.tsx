import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandLogo, BrandLogoFull } from "@/components/brand-logo";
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
