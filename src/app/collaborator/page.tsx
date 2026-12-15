import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Espace collaborateur",
};

// WEB-07 is a mockup: static content only, no data.
export default function CollaboratorPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Espace collaborateur"
        description="Laboratoires, associations et opérateurs : cet espace vous permettra de financer la collecte des voix dont vous avez besoin."
      />
      <div className="flex max-w-content flex-col gap-8">
        <Notice tone="info" title="Cet espace ouvre bientôt">
          Votre compte est prêt. Les fonctions ci-dessous seront disponibles
          dans une prochaine version.
        </Notice>
        <div className="grid gap-6 sm:grid-cols-2">
          <Card className="flex flex-col gap-2">
            <h2 className="text-heading font-bold">Écouter des échantillons</h2>
            <p className="text-muted">
              Écoutez des enregistrements validés dans les langues collectées
              pour juger de leur qualité.
            </p>
          </Card>
          <Card className="flex flex-col gap-2">
            <h2 className="text-heading font-bold">Lancer une campagne</h2>
            <p className="text-muted">
              Commandez une collecte ciblée, par exemple « 50 heures dans une langue
              sur la santé ». Votre budget finance les récompenses des
              contributeurs.
            </p>
          </Card>
        </div>
      </div>
    </main>
  );
}
