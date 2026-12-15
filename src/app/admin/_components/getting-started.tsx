import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const steps = [
  "Créez ou publiez une mission.",
  "Les contributeurs enregistrent leurs voix depuis leur téléphone.",
  "Vous validez les voix ici, et les chiffres apparaissent.",
] as const;

/** Shown instead of empty charts when no hour has been collected yet. */
export function GettingStarted() {
  return (
    <Card className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-heading font-bold text-text">Pour recevoir vos premières voix</h2>
        <p className="max-w-prose text-muted">
          Aucune heure n’a encore été collectée. Voici comment démarrer.
        </p>
      </div>
      <ol className="flex flex-col gap-4">
        {steps.map((step, index) => (
          <li key={step} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-tint text-hint font-semibold text-brand"
            >
              {index + 1}
            </span>
            <span className="text-text">
              <span className="sr-only">Étape {index + 1} : </span>
              {step}
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/missions" className={buttonClasses()}>
          Voir les missions
        </Link>
        <Link href="/admin/voix" className={buttonClasses({ variant: "secondary" })}>
          Voir les voix
        </Link>
      </div>
    </Card>
  );
}
