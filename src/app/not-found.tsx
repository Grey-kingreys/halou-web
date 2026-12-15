import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-form flex-1 flex-col justify-center gap-4 p-page">
      <h1 className="text-title font-semibold">Cette page n’existe pas</h1>
      <p className="text-muted">
        Le lien est peut-être incomplet ou la page a été déplacée.
      </p>
      <div>
        <Link href="/" className={buttonClasses()}>
          Revenir à l’accueil
        </Link>
      </div>
    </main>
  );
}
