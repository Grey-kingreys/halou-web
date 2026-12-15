import { APP_NAME } from "@/config/app";
import type { Metadata } from "next";
import { LogoutButton } from "@/components/logout-button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";

export const metadata: Metadata = {
  title: "Espace collaborateur",
};

// WEB-07 is a mockup: static content only, no data.
export default function CollaboratorPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-border p-4 md:px-8">
        <p className="text-heading font-semibold text-primary">{APP_NAME}</p>
        <LogoutButton />
      </header>
      <main className="mx-auto flex w-full max-w-content flex-col gap-8 p-page">
        <div className="flex flex-col gap-2">
          <h1 className="text-title font-semibold">Espace collaborateur</h1>
          <p className="text-muted">
            Laboratoires, associations et opérateurs : cet espace vous
            permettra de financer la collecte des voix dont vous avez besoin.
          </p>
        </div>
        <Notice tone="info" title="Cet espace ouvre bientôt">
          Votre compte est prêt. Les fonctions ci-dessous seront disponibles
          dans une prochaine version.
        </Notice>
        <div className="grid gap-6 sm:grid-cols-2">
          <Card className="flex flex-col gap-2">
            <h2 className="text-heading font-semibold">Écouter des échantillons</h2>
            <p className="text-muted">
              Écoutez des enregistrements validés en pular, soussou et malinké
              pour juger de leur qualité.
            </p>
          </Card>
          <Card className="flex flex-col gap-2">
            <h2 className="text-heading font-semibold">Lancer une campagne</h2>
            <p className="text-muted">
              Commandez une collecte ciblée, par exemple « 50 heures de soussou
              sur la santé ». Votre budget finance les récompenses des
              contributeurs.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
