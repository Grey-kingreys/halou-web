"use client";

import { useState } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormMessage, SubmitButton, useKeepingForm, type MissionAction } from "@/app/admin/missions/_components/action-form";

type ConfirmActionProps = {
  action: MissionAction;
  /** Values sent with the form (identifiers). */
  hidden: Record<string, string>;
  /** Button that opens the confirmation. */
  label: string;
  /** Question asked before acting. */
  title: string;
  /** What happens, and what is kept. */
  children: string;
  confirmLabel: string;
  pendingLabel: string;
  cancelLabel?: string;
  variant?: ButtonVariant;
  size?: "sm" | "md";
};

/** A risky action (delete, reset) that always asks "are you sure" before it runs. */
export function ConfirmAction({
  action,
  hidden,
  label,
  title,
  children,
  confirmLabel,
  pendingLabel,
  cancelLabel = "Non, annuler",
  variant = "secondary",
  size = "md",
}: ConfirmActionProps) {
  const { state, pending, onSubmit } = useKeepingForm(action);
  const [confirming, setConfirming] = useState(false);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {confirming && state.status !== "success" ? (
        <>
          <Notice tone="danger" title={title}>
            {children}
          </Notice>
          <div className="flex flex-wrap gap-3">
            <SubmitButton label={confirmLabel} pendingLabel={pendingLabel} pending={pending} />
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              {cancelLabel}
            </Button>
          </div>
        </>
      ) : (
        <div>
          <Button variant={variant} size={size} onClick={() => setConfirming(true)}>
            {label}
          </Button>
        </div>
      )}
      <FormMessage state={state} />
    </form>
  );
}
