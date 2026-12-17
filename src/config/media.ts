/** Limits of the files sent for a mission. They mirror what the API accepts. */

/** Biggest file accepted, in megabytes (image or audio). */
export const MAX_FILE_MB = 8;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
export const AUDIO_ACCEPT = "audio/*,.wav,.mp3,.m4a,.ogg,.webm,.flac,.amr,.3gp";

export const IMAGE_FORMATS_LABEL = "JPEG, PNG ou WebP";
export const AUDIO_FORMATS_LABEL = "WAV, MP3, M4A, OGG, WebM, FLAC, AMR ou 3GP";

/** Biggest request a form may send: well above one file, so the form itself can say a file is too heavy. */
export const FORM_BODY_LIMIT = "40mb";
