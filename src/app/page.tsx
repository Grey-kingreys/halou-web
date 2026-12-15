import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth/session";
import { homePath } from "@/lib/auth/token";

// Pure gate: nothing to prerender, the redirect depends on the cookie.
export const instant = false;

export default async function Home() {
  const viewer = await getViewer();
  redirect(viewer ? homePath(viewer.role) : "/login");
}
