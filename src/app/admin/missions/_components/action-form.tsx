"use client";

import {
  startTransition,
  useActionState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { idleState, type ActionState } from "@/lib/missions/state";

export type MissionAction = (previous: ActionState, formData: FormData) => Promise<ActionState>;

/** Submit button that shows a waiting label while the form is being sent. */
export function SubmitButton({
  label,
  pendingLabel,
  pending,
  variant,
}: {
  label: string;
  pendingLabel: string;
  pending: boolean;
  variant?: ButtonVariant;
}) {
  return (
    <Button type="submit" variant={variant} disabled={pending}>
      {pending ? pendingLabel : label}
    </Button>
  );
}

/** Result of an action: what went wrong and what to do, or a confirmation. */
export function FormMessage({ state }: { state: ActionState }) {
  if (state.status === "error" && state.message) {
    return (
      <Notice tone="danger" title="Ça n’a pas marché">
        {state.message}
      </Notice>
    );
  }
  if (state.status === "success" && state.message) {
    return (
      <p role="status" className="font-semibold text-success-text">
        {state.message}
      </p>
    );
  }
  return null;
}

/**
 * Runs a form action without React's automatic form reset, so that the
 * texts and files typed or chosen are kept when the action reports a problem.
 */
export function useKeepingForm(action: MissionAction) {
  const [state, formAction, pending] = useActionState(action, idleState);
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }
  return { state, pending, onSubmit };
}

type ActionFormProps = {
  action: MissionAction;
  /** Id of the mission, sent with the form. */
  missionId: string;
  submitLabel: string;
  pendingLabel: string;
  /** Fields of the form; none when the button alone says it all. */
  children?: ReactNode;
  /** Extra values sent with the form. */
  hidden?: Record<string, string>;
};

/** A small form of the mission page: fields, one button, and the result. */
export function ActionForm({
  action,
  missionId,
  submitLabel,
  pendingLabel,
  children,
  hidden,
}: ActionFormProps) {
  const { state, pending, onSubmit } = useKeepingForm(action);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="missionId" value={missionId} />
      {Object.entries(hidden ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
      <div>
        <SubmitButton label={submitLabel} pendingLabel={pendingLabel} pending={pending} />
      </div>
      <FormMessage state={state} />
    </form>
  );
}
