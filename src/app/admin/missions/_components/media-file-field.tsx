"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { AUDIO_ACCEPT, IMAGE_ACCEPT } from "@/config/media";
import { fileProblem, type MediaKind } from "@/lib/missions/files";
import { MissionImage } from "./mission-image";

type MediaFileFieldProps = {
  name: string;
  label: string;
  hint?: string;
  kind: MediaKind;
  /** Offers to record with the microphone of the computer (audio only). */
  recordable?: boolean;
  /** Message coming back from the server for this field. */
  error?: string;
  /** Name given to the sound preview for screen readers. */
  previewLabel?: string;
};

function extensionOf(mimeType: string): string {
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("mp4")) return "m4a";
  return "webm";
}

/**
 * File field of a mission form, with a preview of the chosen picture or
 * sound, an immediate check of size and format, and for sounds an optional
 * recording with the microphone.
 */
export function MediaFileField({
  name,
  label,
  hint,
  kind,
  recordable = false,
  error,
  previewLabel = "Écouter la consigne choisie",
}: MediaFileFieldProps) {
  const id = useId();
  const recorder = useRef<MediaRecorder | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  function input() {
    return document.getElementById(id) as HTMLInputElement;
  }

  function accept(file: File | undefined) {
    if (!file) {
      setPreviewUrl(null);
      setLocalError(null);
      return;
    }
    const problem = fileProblem(file, kind);
    if (problem) {
      input().value = "";
      setPreviewUrl(null);
      setLocalError(problem);
      return;
    }
    setLocalError(null);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    accept(event.target.files?.[0]);
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setLocalError("Ce navigateur ne permet pas d’enregistrer ici. Choisissez plutôt un fichier son.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setLocalError(
        "Le micro n’est pas accessible. Autorisez-le dans votre navigateur, ou choisissez un fichier son.",
      );
      return;
    }
    const chunks: Blob[] = [];
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (event) => chunks.push(event.data);
    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const type = mediaRecorder.mimeType || "audio/webm";
      const file = new File([new Blob(chunks, { type })], `enregistrement.${extensionOf(type)}`, {
        type,
      });
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input().files = transfer.files;
      accept(file);
    };
    recorder.current = mediaRecorder;
    setLocalError(null);
    setRecording(true);
    mediaRecorder.start();
  }

  function stopRecording() {
    recorder.current?.stop();
    setRecording(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <TextField
        id={id}
        name={name}
        type="file"
        label={label}
        hint={hint}
        error={localError ?? error}
        accept={kind === "image" ? IMAGE_ACCEPT : AUDIO_ACCEPT}
        onChange={onChange}
      />
      {recordable ? (
        <div className="flex flex-wrap items-center gap-3">
          {recording ? (
            <>
              <Button variant="secondary" size="sm" onClick={stopRecording}>
                Arrêter l’enregistrement
              </Button>
              <p role="status" className="text-hint font-semibold text-danger">
                Enregistrement en cours…
              </p>
            </>
          ) : (
            <Button variant="secondary" size="sm" onClick={startRecording}>
              Enregistrer avec le micro
            </Button>
          )}
        </div>
      ) : null}
      {previewUrl && kind === "image" ? (
        <MissionImage src={previewUrl} alt="Aperçu de l’image choisie" size="full" />
      ) : null}
      {previewUrl && kind === "audio" ? (
        <audio controls src={previewUrl} aria-label={previewLabel} className="min-h-control w-full max-w-form" />
      ) : null}
    </div>
  );
}
