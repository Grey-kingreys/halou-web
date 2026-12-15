"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { AUDIO_FORMATS_LABEL, IMAGE_FORMATS_LABEL, MAX_FILE_MB } from "@/config/media";
import type { MissionLanguage } from "@/lib/missions/group";
import { themeOptions } from "@/lib/missions/themes";
import { createMission } from "../actions";
import { FormMessage, SubmitButton, useKeepingForm } from "./action-form";
import { MediaFileField } from "./media-file-field";

/** Form that creates a draft mission with its picture and spoken instructions. */
export function NewMissionForm({ languages }: { languages: MissionLanguage[] }) {
  const { state, pending, onSubmit } = useKeepingForm(createMission);
  const fields = state.fields ?? {};

  return (
    <form onSubmit={onSubmit} className="flex max-w-form flex-col gap-8">
      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-semibold text-text">1. La mission</h2>
        <TextField
          name="word"
          label="Mot en français"
          hint="Le mot que l’image représente, par exemple : « chaise »."
          maxLength={80}
          error={fields.word}
          required
        />
        <TextField
          name="text"
          label="Phrase en français"
          hint="Une phrase qui décrit l’image, par exemple : « Une chaise en bois devant la maison. »"
          maxLength={500}
          error={fields.text}
          required
        />
        <SelectField name="theme" label="Thème" options={themeOptions} error={fields.theme} />
        <TextField
          name="quota"
          type="number"
          label="Nombre de voix souhaitées par langue"
          hint="La mission sort du circuit dès que ce nombre est atteint dans une langue."
          defaultValue={50}
          min={1}
          max={100000}
          error={fields.quota}
          required
        />
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-semibold text-text">2. L’image</h2>
        <MediaFileField
          name="image"
          kind="image"
          label="Image à décrire"
          hint={`${IMAGE_FORMATS_LABEL}, ${MAX_FILE_MB} Mo au maximum. La même image sert dans toutes les langues.`}
          error={fields.image}
        />
      </Card>

      <Card className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-heading font-semibold text-text">3. La consigne dite à voix haute</h2>
          <p className="text-muted">
            Une consigne audio par langue. Vous pouvez en laisser pour plus tard : la mission restera
            en brouillon tant qu’elle n’est pas publiée.
          </p>
        </div>
        {languages.map((language) => (
          <MediaFileField
            key={language.code}
            name={`audio-${language.code}`}
            kind="audio"
            recordable
            label={`Consigne audio en ${language.name}`}
            hint={`${AUDIO_FORMATS_LABEL}, ${MAX_FILE_MB} Mo au maximum.`}
            error={fields[`audio-${language.code}`]}
          />
        ))}
      </Card>

      <FormMessage state={state} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton label="Enregistrer en brouillon" pendingLabel="Envoi en cours…" pending={pending} />
        <Link href="/admin/missions" className={buttonClasses({ variant: "secondary" })}>
          Revenir aux missions
        </Link>
      </div>
    </form>
  );
}
