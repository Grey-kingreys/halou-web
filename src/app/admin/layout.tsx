import { APP_NAME } from "@/config/app";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { getViewer } from "@/lib/auth/session";
import { AdminNav } from "./admin-nav";

async function ViewerEmail() {
  const viewer = await getViewer();
  if (!viewer?.email) return null;
  return <p className="truncate text-hint text-muted">{viewer.email}</p>;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="flex flex-col gap-6 border-b border-border p-4 md:w-sidebar md:shrink-0 md:border-r md:border-b-0 md:p-6">
        <div className="flex flex-col gap-1">
          <p className="text-heading font-semibold text-primary">{APP_NAME}</p>
          <p className="text-hint text-muted">Administration</p>
        </div>
        <Suspense fallback={null}>
          <AdminNav />
        </Suspense>
        <div className="flex flex-col gap-3 md:mt-auto">
          <Suspense fallback={null}>
            <ViewerEmail />
          </Suspense>
          <div>
            <LogoutButton />
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
