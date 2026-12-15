import { AppShell } from "@/components/app-shell";
import { adminNavigation } from "@/config/navigation";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AppShell links={adminNavigation} label="Navigation principale">
      {children}
    </AppShell>
  );
}
