"use client";

import { SelectField } from "@/components/ui/field";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { SubmitButton, FormMessage, useKeepingForm } from "../../missions/_components/action-form";
import { changeAccountActivation, changeAccountRole } from "../actions";

type AccountControlsProps = {
  id: string;
  name: string;
  role: string;
  roles: string[];
  active: boolean;
};

/** Role change and activation of one account. */
export function AccountControls({ id, name, role, roles, active }: AccountControlsProps) {
  const roleForm = useKeepingForm(changeAccountRole);
  const activation = useKeepingForm(changeAccountActivation);
  const options = roles.includes(role) ? roles : [role, ...roles];
  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={roleForm.onSubmit} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={id} />
        <div className="w-56">
          <SelectField
            id={`role-${id}`}
            name="role"
            label={`Rôle de ${name}`}
            defaultValue={role}
            options={options.map((value) => ({ value, label: value }))}
          />
        </div>
        <SubmitButton label="Changer le rôle" pendingLabel="Enregistrement…" pending={roleForm.pending} variant="secondary" />
      </form>
      <FormMessage state={roleForm.state} />
      {active ? (
        <ConfirmAction
          action={changeAccountActivation}
          hidden={{ id, to: "deactivate" }}
          label="Désactiver le compte"
          title={`Désactiver le compte de ${name} ?`}
          confirmLabel="Oui, désactiver"
          pendingLabel="Désactivation…"
          cancelLabel="Non, le laisser actif"
        >
          Cette personne ne pourra plus se connecter. Son compte et son historique sont gardés, et vous pourrez le réactiver.
        </ConfirmAction>
      ) : (
        <form onSubmit={activation.onSubmit} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="to" value="activate" />
          <div>
            <SubmitButton label="Réactiver le compte" pendingLabel="Réactivation…" pending={activation.pending} />
          </div>
          <FormMessage state={activation.state} />
        </form>
      )}
    </div>
  );
}
