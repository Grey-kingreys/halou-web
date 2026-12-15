import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { adminNavigation } from "@/config/navigation";
import { loadPermissions } from "@/lib/auth/permissions";

type PermissionGateProps = {
  permission: string;
  /** What the page is about, to finish the sentence "Votre rôle ne donne pas accès à ...". */
  what: string;
  children: ReactNode;
};

/** Shows the page only to a role that holds the permission; otherwise explains it and offers a page the role may open. */
export async function PermissionGate({ permission, what, children }: PermissionGateProps) {
  const permissions = await loadPermissions();
  if (permissions === null || permissions.has(permission)) return <>{children}</>;
  const elsewhere = adminNavigation.find((link) => link.permission && permissions.has(link.permission));
  return (
    <Notice
      tone="info"
      title="Cette page n’est pas ouverte à votre rôle"
      action={
        elsewhere ? (
          <Link href={elsewhere.href} className={buttonClasses({ variant: "secondary" })}>
            Ouvrir « {elsewhere.label} »
          </Link>
        ) : undefined
      }
    >
      Votre rôle ne donne pas accès à {what}. Si vous en avez besoin, demandez à un super-administrateur
      de modifier votre rôle.
    </Notice>
  );
}
