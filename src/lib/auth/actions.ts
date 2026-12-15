"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { EMAIL_COOKIE, TOKEN_COOKIE } from "./token";

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(TOKEN_COOKIE);
  store.delete(EMAIL_COOKIE);
  redirect("/login");
}
