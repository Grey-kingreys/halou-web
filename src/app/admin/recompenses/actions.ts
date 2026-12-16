"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { runAdminWrite } from "@/lib/admin/write";
import type { components } from "@/lib/api/schema";
import { failure, success, type ActionState } from "@/lib/missions/state";

type Schemas = components["schemas"];
type OfferFields = Pick<
  Schemas["RewardOfferCreate"],
  "title" | "kind" | "operator" | "costPoints" | "displayValue" | "stock"
>;

const MAX_TITLE = 120;
const MAX_VALUE = 60;
const MAX_POINTS = 1_000_000;
const KINDS = ["credit", "data", "autre"] as const;
const OPERATORS = ["orange", "mtn", "cellcom"] as const;

const MESSAGES = {
  403: "Votre rôle ne permet pas de gérer les récompenses. Demandez à un super-administrateur de vous donner l’accès.",
  404: "Cet élément n’existe plus. Revenez à la page des récompenses.",
};

function refresh() {
  revalidatePath("/admin/recompenses", "layout");
}

/** Whole number typed in a field, or null when it is not one. */
function wholeNumber(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number.parseInt(raw, 10);
  return value <= MAX_POINTS ? value : null;
}

/** Reads and checks the offer fields; field messages say what to fix. */
function readOffer(formData: FormData): { offer: OfferFields } | { fields: Record<string, string> } {
  const title = String(formData.get("title") ?? "").trim();
  const kind = String(formData.get("kind") ?? "");
  const operator = String(formData.get("operator") ?? "");
  const cost = String(formData.get("costPoints") ?? "").replace(/\s/g, "");
  const displayValue = String(formData.get("displayValue") ?? "").trim();
  const stock = String(formData.get("stock") ?? "").replace(/\s/g, "");

  const fields: Record<string, string> = {};
  if (title.length < 3) fields.title = "Donnez un nom à l’offre, par exemple « Crédit Orange 5 000 GNF ».";
  if (title.length > MAX_TITLE) fields.title = `Ce nom est trop long (${MAX_TITLE} caractères au maximum).`;
  if (!(KINDS as readonly string[]).includes(kind)) fields.kind = "Choisissez ce que donne l’offre.";
  if (operator && !(OPERATORS as readonly string[]).includes(operator)) fields.operator = "Choisissez un opérateur.";
  const costPoints = wholeNumber(cost);
  if (costPoints === null || costPoints < 1) fields.costPoints = "Indiquez un nombre de points, par exemple 50.";
  if (!displayValue) fields.displayValue = "Indiquez ce que reçoit le contributeur, par exemple « 5 000 GNF ».";
  if (displayValue.length > MAX_VALUE) fields.displayValue = `Ce texte est trop long (${MAX_VALUE} caractères au maximum).`;
  const stockValue = stock ? wholeNumber(stock) : null;
  if (stock && stockValue === null) fields.stock = "Indiquez un nombre entier, ou laissez vide pour ne pas limiter.";

  if (Object.keys(fields).length > 0 || costPoints === null) return { fields };
  return {
    offer: {
      title,
      kind: kind as OfferFields["kind"],
      operator: operator ? (operator as OfferFields["operator"]) : null,
      costPoints,
      displayValue,
      stock: stockValue,
    },
  };
}

const FIX_FIELDS = "Certaines informations sont à corriger. Regardez les messages en rouge.";

/** Adds an offer, hidden from contributors until it is turned on. */
export async function createOffer(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const read = readOffer(formData);
  if ("fields" in read) return failure(FIX_FIELDS, read.fields);
  const created = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/admin/rewards/offers", {
        body: { ...read.offer, isActive: false } as Schemas["RewardOfferCreate"],
      }),
    MESSAGES,
  );
  if (!created.ok) return failure(created.message);
  refresh();
  redirect(`/admin/recompenses/offres/${created.data.id}?created=1`);
}

/**
 * Saves the changes of an offer. Past exchange requests keep their own title and value.
 * The stock is sent only when the administrator changed it, so requests made while the form was open still count.
 */
export async function updateOffer(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("offerId") ?? "");
  const read = readOffer(formData);
  if ("fields" in read) return failure(FIX_FIELDS, read.fields);
  const initialRaw = String(formData.get("initialStock") ?? "");
  const initialStock = initialRaw ? Number.parseInt(initialRaw, 10) : null;
  const { stock, ...unchangedStock } = read.offer;
  const body = stock === initialStock ? unchangedStock : read.offer;
  const saved = await runAdminWrite(
    (api) =>
      api.PATCH("/api/v1/admin/rewards/offers/{offer_id}", {
        params: { path: { offer_id: id } },
        body,
      }),
    MESSAGES,
  );
  if (!saved.ok) return failure(saved.message);
  refresh();
  return success("Les changements sont enregistrés.");
}

/** Shows an offer to the contributors, or hides it. */
export async function changeOfferActivation(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("offerId") ?? "");
  const activate = formData.get("to") === "activate";
  const changed = await runAdminWrite(
    (api) =>
      api.PATCH("/api/v1/admin/rewards/offers/{offer_id}", {
        params: { path: { offer_id: id } },
        body: { isActive: activate },
      }),
    MESSAGES,
  );
  if (!changed.ok) return failure(changed.message);
  refresh();
  return success(
    activate
      ? "L’offre est visible. Les contributeurs peuvent l’échanger contre leurs points."
      : "L’offre est cachée. Les demandes déjà faites restent à traiter.",
  );
}

/** Marks an exchange request as served, or refuses it (the points are given back). */
export async function decideRedemption(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("redemptionId") ?? "");
  const status = formData.get("status");
  if (status !== "servie" && status !== "refusee") return failure("Choisissez de servir ou de refuser la demande.");
  const decided = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/admin/rewards/redemptions/{redemption_id}/decision", {
        params: { path: { redemption_id: id } },
        body: { status },
      }),
    { ...MESSAGES, 409: "Cette demande a déjà été traitée. Rechargez la page." },
  );
  if (!decided.ok) return failure(decided.message);
  refresh();
  return success(
    status === "servie" ? "La demande est marquée servie." : "La demande est refusée. Les points sont rendus.",
  );
}
