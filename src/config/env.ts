import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env.local and set it.`,
    );
  }
  return value;
}

/** Server variables, validated when this module loads. */
export const env = {
  /** Origin of the API, without the /api/v1 prefix (paths already carry it). */
  API_BASE_URL: required("API_BASE_URL"),
};
