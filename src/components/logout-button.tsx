import { logout } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

/** Sign-out form, shared by the admin and collaborator spaces. */
export function LogoutButton() {
  return (
    <form action={logout}>
      <Button type="submit" variant="secondary" size="sm">
        Se déconnecter
      </Button>
    </form>
  );
}
