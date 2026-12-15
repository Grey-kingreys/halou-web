import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60";

// Each variant is delimited by a single means: fill, border or nothing (ghost).
const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-border-control text-text hover:border-text",
  ghost: "text-text hover:bg-neutral-soft",
};

// Heights come from the touch tokens: sm 32px, md 40px, lg 48px.
const sizes: Record<ButtonSize, string> = {
  sm: "h-control-sm px-3 text-hint",
  md: "h-control px-4 text-body",
  lg: "h-control-lg px-6 text-body",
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
