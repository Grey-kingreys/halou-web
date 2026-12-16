"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** A value to show, or null when the voice has none (shown as "Non renseigné"). */
export type Cell = string | null;

/** One row of the table, already written in the user's words by the server. */
export type DatasetRowView = {
  id: string;
  /** Whether a recording can be played (the file exists and the role may listen). */
  playable: boolean;
  date: string;
  language: string;
  kind: Cell;
  text: Cell;
  transcription: Cell;
  age: Cell;
  gender: Cell;
  region: Cell;
  votes: string;
  duration: string;
  /** Remaining fields, shown when the row is opened. */
  details: { label: string; value: Cell }[];
};

const columns = [
  "Date",
  "Langue",
  "Type de mission",
  "Mot ou phrase en français",
  "Transcription",
  "Âge",
  "Genre",
  "Région",
  "Votes",
  "Durée",
  "Écoute",
  "Détails",
];

function Value({ value }: { value: Cell }) {
  return value ? <>{value}</> : <span className="text-muted">Non renseigné</span>;
}

function PlayCell({ row }: { row: DatasetRowView }) {
  const [open, setOpen] = useState(false);
  if (!row.playable) return <span className="text-muted">Pas d’audio</span>;
  if (!open) {
    return (
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Écouter
      </Button>
    );
  }
  return (
    // The audio goes through the platform route used by the voice page: the token stays on the server.
    <audio
      controls
      autoPlay
      preload="metadata"
      src={`/admin/voix/${row.id}/audio`}
      aria-label={`Écouter la voix du ${row.date} en ${row.language}`}
      className="w-56"
    />
  );
}

function DatasetRow({ row }: { row: DatasetRowView }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = `details-${row.id}`;
  return (
    <>
      <tr className="border-b border-border align-top last:border-b-0">
        <td className="p-3 whitespace-nowrap">{row.date}</td>
        <td className="p-3">{row.language}</td>
        <td className="p-3"><Value value={row.kind} /></td>
        <td className="max-w-form p-3"><Value value={row.text} /></td>
        <td className="max-w-form p-3"><Value value={row.transcription} /></td>
        <td className="p-3 whitespace-nowrap"><Value value={row.age} /></td>
        <td className="p-3 whitespace-nowrap"><Value value={row.gender} /></td>
        <td className="p-3 whitespace-nowrap"><Value value={row.region} /></td>
        <td className="p-3 whitespace-nowrap">{row.votes}</td>
        <td className="p-3 whitespace-nowrap">{row.duration}</td>
        <td className="p-3"><PlayCell row={row} /></td>
        <td className="p-3">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Masquer" : "Voir plus"}
          </Button>
        </td>
      </tr>
      {expanded ? (
        <tr id={detailsId} className="border-b border-border bg-surface-muted last:border-b-0">
          <td colSpan={columns.length} className="p-4">
            <dl className="grid gap-4 md:grid-cols-2">
              {row.details.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-hint text-muted">{item.label}</dt>
                  <dd className="break-words text-text">
                    <Value value={item.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </td>
        </tr>
      ) : null}
    </>
  );
}

/** Table of the dataset: the useful columns, with a button to listen and one to see the other fields. */
export function DatasetTable({ rows }: { rows: DatasetRowView[] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-border">
      <table className="w-full text-left text-hint text-text">
        <caption className="sr-only">Voix du jeu de données</caption>
        <thead>
          <tr className="border-b border-border">
            {columns.map((name) => (
              <th key={name} scope="col" className="p-3 font-semibold text-muted whitespace-nowrap">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <DatasetRow key={row.id} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
