import { redirect } from "next/navigation";

/**
 * Collaborators (Linguiste, Analyste, custom roles) work in the admin pages: the
 * side menu there shows only what their role allows. This address, kept for old
 * links, simply sends them there.
 */
export default function CollaboratorPage() {
  redirect("/admin");
}
