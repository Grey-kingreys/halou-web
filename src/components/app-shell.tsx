import { Suspense, type ReactNode } from "react";
import { AppMenu } from "@/components/app-menu";
import { UserMenu } from "@/components/user-menu";
import type { NavLink } from "@/config/navigation";
import { getViewer } from "@/lib/auth/session";
import { readTheme } from "@/lib/theme";

async function SignedInUser() {
  const [viewer, theme] = await Promise.all([getViewer(), readTheme()]);
  if (!viewer) return null;
  return <UserMenu name={viewer.name} role={viewer.role} email={viewer.email} theme={theme} />;
}

type AppShellProps = {
  links: NavLink[];
  label: string;
  children: ReactNode;
};

/** Side menu plus page area, shared by the admin and collaborator spaces. */
export function AppShell({ links, label, children }: AppShellProps) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <AppMenu
        links={links}
        label={label}
        account={
          <Suspense fallback={null}>
            <SignedInUser />
          </Suspense>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
