"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/field";
import { Pill } from "@/components/ui/pill";
import { FormMessage, SubmitButton, useKeepingForm, type MissionAction } from "../../missions/_components/action-form";

export type CatalogItem = {
  code: string;
  group: string;
  label: string;
  description: string;
  sensitive: boolean;
  reserved: boolean;
};

type RoleFormProps = {
  action: MissionAction;
  catalog: CatalogItem[];
  /** Existing role: its number, name, description and permissions. Absent for a new role. */
  role?: { id: number; name: string; description: string; permissions: string[] };
  /** The name and the description can be edited (a custom role). */
  editableName: boolean;
  /** The permissions cannot be changed (Super-administrateur). */
  locked: boolean;
  submitLabel: string;
};

function groupsOf(catalog: CatalogItem[]): [string, CatalogItem[]][] {
  const groups = new Map<string, CatalogItem[]>();
  for (const item of catalog) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  return [...groups.entries()];
}

/** Role name, description and permission checkboxes grouped by theme. */
export function RoleForm({ action, catalog, role, editableName, locked, submitLabel }: RoleFormProps) {
  const { state, pending, onSubmit } = useKeepingForm(action);
  const [checked, setChecked] = useState(() => new Set(role?.permissions ?? []));
  const fields = state.fields ?? {};

  function toggle(code: string, on: boolean) {
    setChecked((current) => {
      const next = new Set(current);
      if (on) next.add(code);
      else next.delete(code);
      return next;
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      {role ? <input type="hidden" name="id" value={role.id} /> : null}
      {editableName ? <input type="hidden" name="custom" value="1" /> : null}
      {editableName ? (
        <div className="flex max-w-form flex-col gap-4">
          <TextField
            name="name"
            label="Nom du rôle"
            defaultValue={role?.name ?? ""}
            hint="Par exemple « Transcripteur » ou « Relecteur pular »."
            required
            error={fields.name}
          />
          <TextField
            name="description"
            label="Description (facultatif)"
            defaultValue={role?.description ?? ""}
            hint="Une phrase pour se souvenir à quoi sert ce rôle."
          />
        </div>
      ) : null}
      <div className="flex flex-col gap-6">
        {groupsOf(catalog).map(([group, items]) => (
          <fieldset key={group} className="flex flex-col gap-3">
            <legend className="text-body font-bold text-text">{group}</legend>
            <ul className="flex flex-col gap-2">
              {items.map((item) => {
                const id = `permission-${item.code.replace(/[^a-z]/g, "-")}`;
                const forced = locked;
                const unavailable = item.reserved && !locked;
                const on = forced || (!unavailable && checked.has(item.code));
                return (
                  <li key={item.code}>
                    {/* The whole line (box and words) is the target, at least 48px high. */}
                    <label
                      htmlFor={id}
                      className={`flex min-h-control items-start gap-3 py-1 ${
                        forced || unavailable ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                    >
                      <input
                        id={id}
                        type="checkbox"
                        name={forced || unavailable ? undefined : "permissions"}
                        value={item.code}
                        checked={on}
                        disabled={forced || unavailable}
                        onChange={(event) => toggle(item.code, event.target.checked)}
                        className="mt-1 size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed"
                      />
                      <span className="flex flex-col">
                        <span className="flex flex-wrap items-center gap-2 font-medium text-text">
                          {item.label}
                          {item.sensitive ? <Pill tone="warning">Données sensibles</Pill> : null}
                        </span>
                        <span className="text-hint text-muted">
                          {item.description}
                          {unavailable && !item.description.includes("Réservée") ? " Réservée au Super-administrateur." : ""}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))}
      </div>
      {locked ? (
        <p className="max-w-prose text-muted">
          Le Super-administrateur a toujours toutes les permissions : elles ne se modifient pas.
        </p>
      ) : (
        <div>
          <SubmitButton label={submitLabel} pendingLabel="Enregistrement…" pending={pending} />
        </div>
      )}
      <FormMessage state={state} />
    </form>
  );
}
