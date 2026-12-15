import {
  AUDIO_FORMATS_LABEL,
  IMAGE_FORMATS_LABEL,
  MAX_FILE_BYTES,
  MAX_FILE_MB,
} from "@/config/media";

export type MediaKind = "image" | "audio";

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const audioExtensions = /\.(wav|mp3|m4a|ogg|oga|opus|webm|flac|amr|3gp|aac|mp4)$/i;

/** True when the user actually picked a file (an empty file input gives an empty file). */
export function hasFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

/**
 * Checks a chosen file before sending it. Returns a message for the user,
 * or null when the file looks fine. The API checks the real content again.
 */
export function fileProblem(file: File, kind: MediaKind): string | null {
  if (file.size > MAX_FILE_BYTES) {
    const megabytes = (file.size / (1024 * 1024)).toFixed(1).replace(".", ",");
    return `Ce fichier est trop lourd (${megabytes} Mo). Choisissez un fichier de ${MAX_FILE_MB} Mo au maximum.`;
  }
  if (kind === "image" && !imageTypes.has(file.type)) {
    return `Ce fichier n’est pas une image acceptée. Choisissez une image ${IMAGE_FORMATS_LABEL}.`;
  }
  if (kind === "audio" && !file.type.startsWith("audio/") && !audioExtensions.test(file.name)) {
    return `Ce fichier n’est pas un son accepté. Choisissez un fichier ${AUDIO_FORMATS_LABEL}.`;
  }
  return null;
}
