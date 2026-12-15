/** Outcome of a form action, shown under the form. */
export type ActionState = {
  status: "idle" | "success" | "error";
  /** Message for the user. */
  message?: string;
  /** Messages shown next to the fields, by field name. */
  fields?: Record<string, string>;
};

export const idleState: ActionState = { status: "idle" };

export function failure(message: string, fields?: Record<string, string>): ActionState {
  return { status: "error", message, fields };
}

export function success(message: string): ActionState {
  return { status: "success", message };
}
