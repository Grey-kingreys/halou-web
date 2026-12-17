import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

// A label longer than the screen wraps inside the button (which then grows) instead of being cut;
// in a wrapping group the whole button moves to the next line first.
const base =
  "inline-flex max-w-full items-center justify-center gap-2 text-center rounded-control font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60";

// Each variant is delimited by a single means: fill, border or nothing (ghost).
const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-border-control text-text hover:border-text",
  ghost: "text-text hover:bg-neutral-soft",
};

// Minimum heights come from the touch tokens (48px for every size): sizes differ by padding and text.
const sizes: Record<ButtonSize, string> = {
  sm: "min-h-control-sm px-3 py-2 text-hint",
  md: "min-h-control px-4 py-2 text-body",
  lg: "min-h-control-lg px-6 py-2 text-body",
};

/** Classes of a button, also applied to links that look like buttons. */
export function buttonClasses({
  variant = "primary",
  size = "md",
}: { variant?: ButtonVariant; size?: ButtonSize } = {}): string {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonClasses({ variant, size })}${className ? ` ${className}` : ""}`}
      {...props}
    />
  );
}
