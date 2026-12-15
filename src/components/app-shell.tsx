import { Suspense, type ReactNode } from "react";
import { AppMenu } from "@/components/app-menu";
import { UserMenu } from "@/components/user-menu";
import type { NavLink } from "@/config/navigation";
import { loadPermissions } from "@/lib/auth/permissions";
import { getViewer } from "@/lib/auth/session";
import { readTheme } from "@/lib/theme";

async function SignedInUser() {
  const [viewer, theme] = await Promise.all([getViewer(), readTheme()]);
  if (!viewer) return null;
  return <UserMenu name={viewer.name} role={viewer.role} email={viewer.email} theme={theme} />;
}

type ShellProps = { links: NavLink[]; label: string };

/** The menu with only the entries the role may open (all of them when the API did not answer). */
async function PermittedMenu({ links, label }: ShellProps) {
  const permissions = await loadPermissions();
  const visible = permissions
    ? links.filter((link) => !link.permission || permissions.has(link.permission))
    : links;
  return (
    <AppMenu
      links={visible}
      label={label}
      account={
        <Suspense fallback={null}>
          <SignedInUser />
        </Suspense>
      }
    />
  );
}

type AppShellProps = ShellProps & { children: ReactNode };

/** Side menu plus page area of the admin space. */
export function AppShell({ links, label, children }: AppShellProps) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <Suspense fallback={<AppMenu links={[]} label={label} account={null} />}>
        <PermittedMenu links={links} label={label} />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
