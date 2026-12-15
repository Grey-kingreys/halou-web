"use client";

import { useState, type InputHTMLAttributes } from "react";
import { buttonClasses } from "./button";
import { FieldFrame, controlClasses, describedBy } from "./field";

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

/** Password input with a quiet "Afficher" / "Masquer" button inside the field. */
export function PasswordField({ name, label, hint, error, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const id = props.id ?? `field-${name}`;
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={`${controlClasses} h-control pr-20`}
          {...props}
        />
        <button
          type="button"
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
          className={`${buttonClasses({ variant: "ghost", size: "sm" })} absolute top-1 right-1`}
        >
          {visible ? "Masquer" : "Afficher"}
        </button>
      </div>
    </FieldFrame>
  );
}
