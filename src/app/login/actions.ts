"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicApi } from "@/lib/api/client";
import {
  EMAIL_COOKIE,
  TOKEN_COOKIE,
  homePath,
  readClaims,
} from "@/lib/auth/token";

export type LoginState = {
  error?: string;
  email?: string;
};

const WRONG_CREDENTIALS = "Email ou mot de passe incorrect.";

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { email, error: "Saisissez votre email et votre mot de passe." };
  }

  let outcome;
  try {
    outcome = await publicApi.POST("/api/v1/auth/login", {
      body: { email, password },
    });
  } catch {
    return {
      email,
      error:
        "Connexion impossible pour le moment. Vérifiez votre connexion internet, puis réessayez.",
    };
  }

  const { data, response } = outcome;
  // 400 covers malformed input (for example a too short password).
  if (response.status === 400 || response.status === 401) {
    return { email, error: WRONG_CREDENTIALS };
  }
  const claims = data ? readClaims(data.accessToken) : null;
  if (!data || !claims) {
    return {
      email,
      error: "La connexion n’a pas abouti. Réessayez dans un instant.",
    };
  }

  const store = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    // Cookie lives as long as the JWT; a session cookie if exp is missing.
    maxAge: claims.exp
      ? Math.max(0, claims.exp - Math.floor(Date.now() / 1000))
      : undefined,
  };
  store.set(TOKEN_COOKIE, data.accessToken, options);
  store.set(EMAIL_COOKIE, data.user.email, options);

  redirect(homePath(data.user.role));
}
