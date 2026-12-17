import Link from "next/link";

/** Tells where the instruction said aloud is set: once per language, not mission by mission. */
export function InstructionNote() {
  return (
    <p className="max-w-prose text-muted">
      La consigne dite à voix haute se règle une fois par langue, dans{" "}
      <Link
        href="/admin/langues"
        className="font-semibold text-brand underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        Langues
      </Link>
      .
    </p>
  );
}
