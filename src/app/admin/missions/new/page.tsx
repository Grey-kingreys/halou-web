import type { Metadata } from "next";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { themeLabels } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Créer une mission",
};

const themeOptions = Object.entries(themeLabels).map(([value, label]) => ({
  value,
  label,
}));

// TODO(WEB-03): wire the form to POST /prompts with a server action.
export default function NewMissionPage() {
  return (
    <main className="flex flex-col gap-8 p-6 md:p-8">
      <PageHeader
        title="Créer une mission"
        description="Une mission est une phrase en français que les contributeurs disent dans leur langue."
      />
      <Notice tone="info" title="Bientôt disponible">
        La création de missions depuis cette page arrive prochainement.
      </Notice>
      <Card className="max-w-2xl">
        <form className="flex flex-col gap-4">
          <TextField
            name="text"
            label="Phrase en français"
            hint="Une phrase courte et courante, par exemple : « Où se trouve le marché ? »"
            maxLength={500}
            disabled
          />
          <SelectField name="theme" label="Thème" options={themeOptions} disabled />
          <TextField
            name="quotaPerLanguage"
            type="number"
            label="Nombre de voix par langue"
            hint="La mission sort du circuit une fois ce nombre atteint dans chaque langue."
            defaultValue={5}
            min={1}
            max={1000}
            disabled
          />
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" disabled>
              Créer la mission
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
