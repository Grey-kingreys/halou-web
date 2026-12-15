/** Mirrors the API rule (PASSWORD_MIN_LENGTH). The API stays the authority and explains any refusal. */
export const PASSWORD_MIN_LENGTH = 12;

export const PASSWORD_RULE = `${PASSWORD_MIN_LENGTH} caractères au moins, avec une lettre et un chiffre.`;

export function passwordIsStrong(value: string): boolean {
  return value.length >= PASSWORD_MIN_LENGTH && /[A-Za-z]/.test(value) && /\d/.test(value);
}
