import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { collaboratorNavigation } from "@/config/navigation";

export default function CollaboratorLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell links={collaboratorNavigation} label="Navigation de l’espace collaborateur">
      {children}
    </AppShell>
  );
}
