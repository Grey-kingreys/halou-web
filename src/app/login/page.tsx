import { APP_NAME } from "@/config/app";
import type { Metadata } from "next";
import { Suspense } from "react";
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
    <main className="mx-auto flex w-full max-w-form flex-1 flex-col justify-center gap-6 p-page">
      <div className="flex flex-col gap-2">
        <p className="text-hint font-semibold tracking-wide text-primary uppercase">
          {APP_NAME}
        </p>
        <h1 className="text-title font-semibold">Connexion à la plateforme</h1>
        <p className="text-muted">
          Utilisez l’email et le mot de passe de votre compte administrateur ou
          collaborateur.
        </p>
      </div>
      <Suspense fallback={null}>
        <ExpiredNotice searchParams={searchParams} />
      </Suspense>
      <Card>
        <LoginForm />
      </Card>
    </main>
  );
}
