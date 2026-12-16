"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { createOffer, updateOffer } from "../actions";

export type OfferValues = {
  id: string;
  title: string;
  kind: string;
  operator: string | null;
  costPoints: number;
  displayValue: string;
  stock: number | null;
};

const kindOptions = [
  { value: "credit", label: "Crédit téléphonique" },
  { value: "data", label: "Internet mobile" },
  { value: "autre", label: "Autre" },
];

const operatorOptions = [
  { value: "", label: "Aucun en particulier" },
  { value: "orange", label: "Orange" },
  { value: "mtn", label: "MTN" },
  { value: "cellcom", label: "Cellcom" },
];

/** Form of an offer: adds a new one when `offer` is absent, edits it otherwise. */
export function OfferForm({ offer }: { offer?: OfferValues }) {
  const { state, pending, onSubmit } = useKeepingForm(offer ? updateOffer : createOffer);
  const fields = state.fields ?? {};

  return (
    <form onSubmit={onSubmit} className="flex max-w-form flex-col gap-6">
      {offer ? <input type="hidden" name="offerId" value={offer.id} /> : null}
      {offer ? <input type="hidden" name="initialStock" value={offer.stock === null ? "" : String(offer.stock)} /> : null}
      <TextField
        name="title"
        label="Nom de l’offre"
        hint="Ce que voit le contributeur, par exemple « Crédit Orange 5 000 GNF »."
        maxLength={120}
        defaultValue={offer?.title}
        error={fields.title}
        required
      />
      <SelectField
        name="kind"
        label="Ce que donne l’offre"
        options={kindOptions}
        defaultValue={offer?.kind ?? "credit"}
        error={fields.kind}
      />
      <SelectField
        name="operator"
        label="Opérateur"
        options={operatorOptions}
        defaultValue={offer?.operator ?? ""}
        error={fields.operator}
      />
      <TextField
        name="displayValue"
        label="Ce que reçoit le contributeur"
        hint="Par exemple « 5 000 GNF » ou « 1 Go pendant 7 jours »."
        maxLength={60}
        defaultValue={offer?.displayValue}
        error={fields.displayValue}
        required
      />
      <TextField
        name="costPoints"
        label="Prix en points"
        hint="Les points retirés au contributeur quand il demande cette offre."
        inputMode="numeric"
        pattern="[0-9]*"
        defaultValue={offer ? String(offer.costPoints) : ""}
        error={fields.costPoints}
        required
      />
      <TextField
        name="stock"
        label="Nombre d’échanges possibles (facultatif)"
        hint="Laissez vide pour ne pas limiter. Chaque demande en retire un, un refus le rend."
        inputMode="numeric"
        pattern="[0-9]*"
        defaultValue={offer?.stock === null || offer?.stock === undefined ? "" : String(offer.stock)}
        error={fields.stock}
      />
      {offer ? null : (
        <p className="max-w-prose text-muted">
          L’offre est d’abord cachée aux contributeurs. Vous la rendrez visible depuis sa fiche.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <SubmitButton
          label={offer ? "Enregistrer les changements" : "Ajouter l’offre"}
          pendingLabel="Enregistrement…"
          pending={pending}
        />
        {/* The edit page already has its way back in its header */}
        {offer ? null : (
          <Link href="/admin/recompenses" className={buttonClasses({ variant: "secondary" })}>
            Annuler
          </Link>
        )}
      </div>
      <FormMessage state={state} />
    </form>
  );
}
