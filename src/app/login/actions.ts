"use server";

import { redirect } from "next/navigation";
import { publicApi } from "@/lib/api/client";
import { startSession } from "@/lib/auth/sign-in";
import { homePath } from "@/lib/auth/token";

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

  let role: string | null = null;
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
    if (login.data) role = await startSession(login.data);
  } catch {
    return {
      email,
      error:
        "Connexion impossible pour le moment. Vérifiez votre connexion internet, puis réessayez.",
    };
  }

  if (!role) {
    return {
      email,
      error: "La connexion n’a pas abouti. Réessayez dans un instant.",
    };
  }

  redirect(homePath(role));
}
