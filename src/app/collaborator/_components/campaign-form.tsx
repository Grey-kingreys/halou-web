"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { themeOptions } from "@/lib/missions/themes";
import { FormMessage, useKeepingForm } from "../../admin/missions/_components/action-form";
import { createCampaign } from "../actions";

type CampaignFormProps = {
  languages: { value: string; label: string }[];
  /** Organization of the last campaign, to save typing it again. */
  organization: string;
  /** Today and in three months, as YYYY-MM-DD. */
  defaultStart: string;
  defaultEnd: string;
};

/** New campaign: sent at once to the Koumakaan team, or kept as a draft. */
export function CampaignForm({ languages, organization, defaultStart, defaultEnd }: CampaignFormProps) {
  const { state, pending, onSubmit } = useKeepingForm(createCampaign);
  const fields = state.fields ?? {};
  // The clicked button says whether the campaign is sent or kept as a draft (read when the form is sent).
  const choose = (value: "send" | "draft") => (event: MouseEvent<HTMLButtonElement>) => {
    const field = event.currentTarget.form?.elements.namedItem("intent");
    if (field instanceof HTMLInputElement) field.value = value;
  };

  return (
    <form onSubmit={onSubmit} className="flex max-w-form flex-col gap-6">
      <input type="hidden" name="intent" defaultValue="send" />
      <TextField
        name="title"
        label="Nom de la campagne"
        hint="Par exemple « 50 heures de soussou sur la santé »."
        maxLength={150}
        error={fields.title}
        required
      />
      <TextField
        name="organization"
        label="Votre organisation"
        hint="Le nom affiché sur la campagne : labo, ONG ou entreprise."
        maxLength={150}
        defaultValue={organization}
        error={fields.organization}
        required
      />
      <SelectField
        name="languageCode"
        label="Langue à collecter"
        options={[{ value: "", label: "Choisir une langue" }, ...languages]}
        defaultValue=""
        error={fields.languageCode}
        required
      />
      <SelectField
        name="theme"
        label="Thème"
        hint="Le sujet des phrases que les contributeurs diront."
        options={[{ value: "", label: "Choisir un thème" }, ...themeOptions]}
        defaultValue=""
        error={fields.theme}
        required
      />
      <TextField
        name="targetHours"
        label="Objectif en heures de voix validées"
        hint="Seules les voix écoutées et jugées bonnes comptent."
        inputMode="numeric"
        pattern="[0-9 ]*"
        error={fields.targetHours}
        required
      />
      <TextField
        name="budgetGnf"
        label="Budget en francs guinéens"
        hint="Il sert à récompenser les contributeurs. Aucun paiement ne passe par cette page."
        inputMode="numeric"
        pattern="[0-9 ]*"
        error={fields.budgetGnf}
        required
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          name="startsOn"
          type="date"
          label="Début"
          defaultValue={defaultStart}
          error={fields.startsOn}
          required
        />
        <TextField name="endsOn" type="date" label="Fin" defaultValue={defaultEnd} error={fields.endsOn} required />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending} onClick={choose("send")}>
          {pending ? "Envoi…" : "Envoyer à Koumakaan"}
        </Button>
        <Button type="submit" variant="secondary" disabled={pending} onClick={choose("draft")}>
          Garder en brouillon
        </Button>
        <Link href="/collaborator" className={buttonClasses({ variant: "ghost" })}>
          Annuler
        </Link>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
