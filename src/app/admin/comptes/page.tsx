import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Pager } from "@/components/admin/pager";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextField } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Pill } from "@/components/ui/pill";
import { loadAccounts, loadRoles, type Account } from "@/lib/accounts/data";
import { getViewer } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/voices/format";
import { AccountControls } from "./_components/account-controls";
import { CreateAccountForm } from "./_components/create-account-form";
import { ResendInvitation } from "./_components/resend-invitation";

export const metadata: Metadata = {
  title: "Comptes",
};

type SearchParams = Promise<{ q?: string; role?: string; etat?: string; page?: string }>;
type Filters = { q: string; role: string; state: string; page: number };

const PAGE_SIZE = 15;
const counts = new Intl.NumberFormat("fr-FR");

function filtersOf(params: Awaited<SearchParams>): Filters {
  const page = Number.parseInt(params.page ?? "1", 10);
  return {
    q: (params.q ?? "").trim(),
    role: params.role ?? "",
    state: params.etat === "actif" || params.etat === "inactif" ? params.etat : "",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function hrefFor(filters: Filters, page: number): string {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.role) query.set("role", filters.role);
  if (filters.state) query.set("etat", filters.state);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/admin/comptes?${text}` : "/admin/comptes";
}

function matches(account: Account, filters: Filters): boolean {
  const needle = filters.q.toLowerCase();
  if (needle && !`${account.fullName} ${account.email}`.toLowerCase().includes(needle)) return false;
  if (filters.role && account.role !== filters.role) return false;
  if (filters.state === "actif" && !account.isActive) return false;
  if (filters.state === "inactif" && account.isActive) return false;
  return true;
}

function FilterForm({ filters, roles }: { filters: Filters; roles: string[] }) {
  const active = filters.q || filters.role || filters.state;
  return (
    <form method="get" className="flex flex-wrap items-end gap-4">
      <div className="w-full md:w-64">
        <TextField id="filter-q" name="q" label="Nom ou email" defaultValue={filters.q} autoComplete="off" />
      </div>
      <div className="w-full md:w-56">
        <SelectField
          id="filter-role"
          name="role"
          label="Rôle"
          defaultValue={filters.role}
          options={[{ value: "", label: "Tous les rôles" }, ...roles.map((role) => ({ value: role, label: role }))]}
        />
      </div>
      <div className="w-full md:w-48">
        <SelectField
          name="etat"
          label="État"
          defaultValue={filters.state}
          options={[
            { value: "", label: "Tous les états" },
            { value: "actif", label: "Actifs" },
            { value: "inactif", label: "Désactivés" },
          ]}
        />
      </div>
      <div className="flex gap-3">
        <Button type="submit" variant="secondary">
          Filtrer
        </Button>
        {active ? (
          <Link href="/admin/comptes" className={buttonClasses({ variant: "secondary" })}>
            Effacer les filtres
          </Link>
        ) : null}
      </div>
    </form>
  );
}

function AccountRow({ account, roles, own }: { account: Account; roles: string[]; own: boolean }) {
  return (
    <li className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="font-semibold text-text">
            {account.fullName}
            {own ? <span className="font-normal text-muted"> (vous)</span> : null}
          </p>
          <p className="text-hint break-words text-muted">{account.email}</p>
        </div>
        <p className="text-hint text-text xl:w-44 xl:shrink-0">{account.role}</p>
        <p className="text-hint text-muted xl:w-56 xl:shrink-0">
          {account.lastLoginAt ? `Dernière connexion le ${formatDateTime(account.lastLoginAt)}` : "Jamais connecté"}
        </p>
        <div className="xl:w-32 xl:shrink-0">
          {account.invitationPending ? (
            <Pill tone="warning">Invitation en attente</Pill>
          ) : (
            <Pill tone={account.isActive ? "success" : "neutral"}>{account.isActive ? "Actif" : "Désactivé"}</Pill>
          )}
        </div>
      </div>
      {account.invitationPending ? (
        <div className="flex flex-col gap-2">
          <p className="text-hint text-muted">
            Cette personne n’a pas encore choisi son mot de passe. Si elle n’a rien reçu, renvoyez-lui l’invitation.
          </p>
          <ResendInvitation id={account.id} email={account.email} name={account.fullName} />
        </div>
      ) : null}
      {own ? (
        <p className="text-hint text-muted">
          C’est votre compte : vous ne pouvez pas changer votre propre rôle ni le désactiver.
        </p>
      ) : (
        <details>
          <summary className="cursor-pointer text-hint font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            Modifier ce compte
          </summary>
          <div className="mt-4">
            <AccountControls
              id={account.id}
              name={account.fullName}
              role={account.role}
              roles={roles}
              active={account.isActive}
            />
          </div>
        </details>
      )}
    </li>
  );
}

async function AccountList({ searchParams }: { searchParams: SearchParams }) {
  const filters = filtersOf(await searchParams);
  const [accounts, roles, viewer] = await Promise.all([loadAccounts(), loadRoles(), getViewer()]);
  if (!accounts.ok) return <LoadFailure failure={accounts.failure} subject="les comptes" />;

  const roleNames = roles.ok ? roles.data.map((role) => role.name) : [...new Set(accounts.data.map((a) => a.role))];
  const shown = accounts.data.filter((account) => matches(account, filters));
  const filtered = Boolean(filters.q || filters.role || filters.state);
  const start = (filters.page - 1) * PAGE_SIZE;
  const pageItems = shown.slice(start, start + PAGE_SIZE);
  const ownEmail = viewer?.email.toLowerCase();

  return (
    <div className="flex flex-col gap-8">
      <Card className="flex flex-col gap-4">
        <details>
          <summary className="cursor-pointer text-heading font-bold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            Ajouter un compte
          </summary>
          <div className="mt-6">
            <CreateAccountForm roles={roleNames} />
          </div>
        </details>
      </Card>
      <div className="flex flex-col gap-6">
        <FilterForm filters={filters} roles={roleNames} />
        {shown.length === 0 ? (
          <EmptyState
            title={filtered ? "Aucun compte ne correspond" : "Aucun compte"}
            description={
              filtered
                ? "Essayez un autre nom, un autre rôle, ou effacez les filtres pour revoir tous les comptes."
                : "Ajoutez le premier compte ci-dessus : nom, email et rôle : la personne reçoit un lien par email pour choisir son mot de passe."
            }
            actions={
              filtered ? (
                <Link href="/admin/comptes" className={buttonClasses({ variant: "secondary" })}>
                  Effacer les filtres
                </Link>
              ) : null
            }
          />
        ) : pageItems.length === 0 ? (
          <EmptyState
            title="Cette page est vide"
            description="Revenez à la première page de la liste."
            actions={
              <Link href={hrefFor(filters, 1)} className={buttonClasses({ variant: "secondary" })}>
                Revenir à la première page
              </Link>
            }
          />
        ) : (
          <>
            <p className="text-hint text-muted">
              {counts.format(shown.length)} {shown.length > 1 ? "comptes" : "compte"}
            </p>
            <ul aria-label="Liste des comptes" className="flex flex-col">
              {pageItems.map((account) => (
                <AccountRow
                  key={account.id}
                  account={account}
                  roles={roleNames}
                  own={account.email.toLowerCase() === ownEmail}
                />
              ))}
            </ul>
            <Pager
              label="Pages de comptes"
              page={filters.page}
              total={shown.length}
              pageSize={PAGE_SIZE}
              hrefFor={(page) => hrefFor(filters, page)}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function AccountsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Comptes"
        description="Les personnes qui se connectent à cette plateforme : leur rôle décide de ce qu’elles voient et peuvent faire. Les contributeurs de l’application n’apparaissent pas ici."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des comptes…</p>}>
        <PermissionGate permission="users:manage" what="la gestion des comptes">
          <AccountList searchParams={searchParams} />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
