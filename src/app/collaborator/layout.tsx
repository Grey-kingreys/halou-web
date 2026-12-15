import { AppShell } from "@/components/app-shell";
import { collaboratorNavigation } from "@/config/navigation";

export default function CollaboratorLayout({ children }: LayoutProps<"/collaborator">) {
  return (
    <AppShell links={collaboratorNavigation} label="Navigation principale">
      {children}
    </AppShell>
  );
}
