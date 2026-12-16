/** Outcome of a form action, shown under the form. */
export type ActionState = {
  status: "idle" | "success" | "error";
  /** Message for the user. */
  message?: string;
  /** Messages shown next to the fields, by field name. */
  fields?: Record<string, string>;
  /** Account to offer an action on after a partial failure (invitation email not sent). */
  account?: { id: string; email: string; name: string };
};

export const idleState: ActionState = { status: "idle" };

export function failure(
  message: string,
  fields?: Record<string, string>,
  account?: ActionState["account"],
): ActionState {
  return { status: "error", message, fields, account };
}

export function success(message: string): ActionState {
  return { status: "success", message };
}
