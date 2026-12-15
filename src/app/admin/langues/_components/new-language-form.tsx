"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { AUDIO_FORMATS_LABEL, MAX_FILE_MB } from "@/config/media";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { MediaFileField } from "../../missions/_components/media-file-field";
import { createLanguage } from "../actions";

/** Form that adds a language in draft, always with the audio of its name. */
export function NewLanguageForm() {
  const { state, pending, onSubmit } = useKeepingForm(createLanguage);
  const fields = state.fields ?? {};

  return (
    <form onSubmit={onSubmit} className="flex max-w-form flex-col gap-8">
      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-semibold text-text">1. La langue</h2>
        <TextField
          name="name"
          label="Nom de la langue"
          hint="Le nom en français, par exemple : « Kpellé »."
          maxLength={80}
          error={fields.name}
          required
        />
        <TextField
          name="nativeName"
          label="Nom dans la langue"
          hint="Le nom tel qu’on l’écrit dans cette langue, par exemple : « Kpɛlɛwoo »."
          maxLength={80}
          error={fields.nativeName}
          required
        />
        <TextField
          name="code"
          label="Code de la langue"
          hint="De 2 à 8 lettres minuscules, par exemple : « kpe ». Il ne pourra plus être changé."
          maxLength={8}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={fields.code}
          required
        />
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-semibold text-text">2. L’audio du nom</h2>
        <p className="max-w-prose text-muted">
          Une langue ne va pas sans l’audio de son nom : une personne qui parle cette langue le dit à voix
          haute. Les contributeurs l’entendent pour reconnaître leur langue.
        </p>
        <MediaFileField
          name="audio"
          kind="audio"
          recordable
          label="Audio du nom de la langue"
          hint={`${AUDIO_FORMATS_LABEL}, ${MAX_FILE_MB} Mo au maximum. Vous pouvez aussi vous enregistrer.`}
          previewLabel="Écouter l’audio choisi"
          error={fields.audio}
        />
      </Card>

      <div className="flex flex-col gap-4">
        <p className="max-w-prose text-muted">
          La langue est d’abord créée en brouillon : les contributeurs ne la voient pas. Vous pourrez
          l’activer ensuite, depuis sa fiche.
        </p>
        <div className="flex flex-wrap gap-3">
          <SubmitButton label="Ajouter la langue" pendingLabel="Ajout en cours…" pending={pending} />
          <Link href="/admin/langues" className={buttonClasses({ variant: "secondary" })}>
            Annuler
          </Link>
        </div>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
