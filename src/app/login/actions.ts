"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiWithToken, publicApi } from "@/lib/api/client";
import {
  EMAIL_COOKIE,
  NAME_COOKIE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  ROLE_COOKIE,
  TOKEN_COOKIE,
  cookieOptions,
  homePath,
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

  let tokens;
  let me;
  try {
    const login = await publicApi.POST("/api/v1/auth/login", {
      body: { email, password },
    });
    if (login.response.status === 401) {
      return { email, error: WRONG_CREDENTIALS };
    }
    if (login.response.status === 422) {
      return { email, error: "Saisissez une adresse email valide." };
    }
    if (login.response.status === 423) {
      return {
        email,
        error:
          "Ce compte est verrouillé après plusieurs essais. Patientez quelques minutes, puis réessayez.",
      };
    }
    if (login.response.status === 429) {
      return {
        email,
        error: "Trop de tentatives. Patientez quelques minutes, puis réessayez.",
      };
    }
    tokens = login.data;
    if (tokens) {
      me = (await apiWithToken(tokens.accessToken).GET("/api/v1/auth/me")).data;
    }
  } catch {
    return {
      email,
      error:
        "Connexion impossible pour le moment. Vérifiez votre connexion internet, puis réessayez.",
    };
  }

  if (!tokens || !me) {
    return {
      email,
      error: "La connexion n’a pas abouti. Réessayez dans un instant.",
    };
  }

  const store = await cookies();
  store.set(TOKEN_COOKIE, tokens.accessToken, cookieOptions(tokens.expiresIn));
  store.set(REFRESH_COOKIE, tokens.refreshToken, cookieOptions(REFRESH_MAX_AGE));
  store.set(EMAIL_COOKIE, me.email, cookieOptions(REFRESH_MAX_AGE));
  store.set(ROLE_COOKIE, me.role, cookieOptions(REFRESH_MAX_AGE));
  if (me.fullName) {
    store.set(NAME_COOKIE, me.fullName, cookieOptions(REFRESH_MAX_AGE));
  } else {
    store.delete(NAME_COOKIE);
  }

  redirect(homePath(me.role));
}
