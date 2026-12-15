import type { Metadata } from "next";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Importer des phrases",
};

// TODO(WEB-03): wire the form to POST /prompts/import/sentences (multipart).
export default function ImportMissionsPage() {
  return (
    <main className="flex flex-col gap-8 p-6 md:p-8">
      <PageHeader
        title="Importer des phrases"
        description="Ajoutez d’un coup une liste de phrases : chaque phrase devient une mission."
      />
      <Notice tone="info" title="Bientôt disponible">
        L’import de phrases depuis cette page arrive prochainement.
      </Notice>
      <Card className="max-w-2xl">
        <form className="flex flex-col gap-4">
          <TextField
            name="file"
            type="file"
            accept=".csv,text/csv"
            label="Fichier de phrases"
            hint="Un tableau enregistré au format .csv, avec deux colonnes : le thème, puis la phrase en français."
            disabled
          />
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" disabled>
              Importer
            </Button>
            <Link href="/admin/missions" className={buttonClasses({ variant: "secondary" })}>
              Revenir aux missions
            </Link>
          </div>
        </form>
      </Card>
    </main>
  );
}
