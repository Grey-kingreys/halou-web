"use client";

import { useState, type ReactNode } from "react";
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

/**
 * Widths of the table's own area (container queries, not the screen) from which a secondary
 * column shows. Below, the column is hidden and its value moves into the details of the row
 * ("Voir plus"), so nothing is lost. Each step is chosen so that the shown columns, with the
 * listening column kept wide enough for an open player, never overflow the area:
 * - 56rem (896px): date, language, word or sentence, transcription, listening, details;
 * - 64rem (1024px): plus votes and duration;
 * - 72rem (1152px): plus type of mission;
 * - 96rem (1536px): plus age, gender and region.
 * Literal classes, so that Tailwind generates them.
 */
const tiers = {
  always: { cell: "", detail: "" },
  counts: { cell: "hidden @5xl:table-cell", detail: "@5xl:hidden" },
  kind: { cell: "hidden @6xl:table-cell", detail: "@6xl:hidden" },
  profile: { cell: "hidden @min-[96rem]:table-cell", detail: "@min-[96rem]:hidden" },
} as const;

type Column = {
  name: string;
  value: (row: DatasetRowView) => Cell;
  tier: keyof typeof tiers;
  /** Long free text: may wrap, takes the remaining width. */
  text?: boolean;
};

const columns: Column[] = [
  { name: "Date", value: (row) => row.date, tier: "always" },
  { name: "Langue", value: (row) => row.language, tier: "always" },
  { name: "Type de mission", value: (row) => row.kind, tier: "kind" },
  { name: "Mot ou phrase en français", value: (row) => row.text, tier: "always", text: true },
  { name: "Transcription", value: (row) => row.transcription, tier: "always", text: true },
  { name: "Âge", value: (row) => row.age, tier: "profile" },
  { name: "Genre", value: (row) => row.gender, tier: "profile" },
  { name: "Région", value: (row) => row.region, tier: "profile" },
  { name: "Votes", value: (row) => row.votes, tier: "counts" },
  { name: "Durée", value: (row) => row.duration, tier: "counts" },
];

function Value({ value }: { value: Cell }) {
  return value ? <>{value}</> : <span className="text-muted">Non renseigné</span>;
}

function PlayButton({ row }: { row: DatasetRowView }) {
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
      // Wide enough to show the progress bar and the time (the listening column keeps this width).
      className="min-h-control w-64 max-w-full"
    />
  );
}

function MoreButton({
  expanded,
  detailsId,
  onToggle,
}: {
  expanded: boolean;
  detailsId: string;
  onToggle: () => void;
}) {
  return (
    <Button variant="ghost" size="sm" aria-expanded={expanded} aria-controls={detailsId} onClick={onToggle}>
      {expanded ? "Masquer" : "Voir plus"}
    </Button>
  );
}

/** The fields of a row that are not shown in the table (or in the card) at the current width. */
function Details({ row, id, extra }: { row: DatasetRowView; id: string; extra?: ReactNode }) {
  return (
    <dl id={id} className="grid gap-4 md:grid-cols-2">
      {extra}
      {row.details.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-hint text-muted">{item.label}</dt>
          <dd className="break-words text-text">
            <Value value={item.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function TableRow({ row }: { row: DatasetRowView }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = `details-table-${row.id}`;
  return (
    <>
      <tr className="border-b border-border align-middle last:border-b-0">
        {columns.map((column) => (
          <td
            key={column.name}
            className={`p-3 ${column.text ? "min-w-32 break-words" : "whitespace-nowrap"} ${tiers[column.tier].cell}`}
          >
            <Value value={column.value(row)} />
          </td>
        ))}
        <td className="p-3 whitespace-nowrap">
          <PlayButton row={row} />
        </td>
        <td className="p-3 whitespace-nowrap">
          <MoreButton expanded={expanded} detailsId={detailsId} onToggle={() => setExpanded((value) => !value)} />
        </td>
      </tr>
      {expanded ? (
        <tr className="border-b border-border bg-surface-muted last:border-b-0">
          <td colSpan={columns.length + 2} className="p-4">
            <Details
              row={row}
              id={detailsId}
              extra={columns
                .filter((column) => column.tier !== "always")
                .map((column) => (
                  <div key={column.name} className={`min-w-0 ${tiers[column.tier].detail}`}>
                    <dt className="text-hint text-muted">{column.name}</dt>
                    <dd className="text-text">
                      <Value value={column.value(row)} />
                    </dd>
                  </div>
                ))}
            />
          </td>
        </tr>
      ) : null}
    </>
  );
}

/** One voice as a card, where the area is too narrow for a readable table. */
function CardRow({ row }: { row: DatasetRowView }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = `details-card-${row.id}`;
  const facts: [string, Cell][] = [
    ["Type de mission", row.kind],
    ["Âge", row.age],
    ["Genre", row.gender],
    ["Région", row.region],
    ["Votes", row.votes],
  ];
  return (
    <li className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0">
      <p className="text-hint text-muted">
        {row.date} · {row.language} · {row.duration}
      </p>
      <div className="flex flex-col gap-1">
        <p className="text-hint text-muted">Mot ou phrase en français</p>
        <p className="font-semibold break-words text-text">
          <Value value={row.text} />
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-hint text-muted">Transcription</p>
        <p className="break-words text-text">
          <Value value={row.transcription} />
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-hint text-muted">{label}</dt>
            <dd className="break-words text-text">
              <Value value={value} />
            </dd>
          </div>
        ))}
      </dl>
      {/* Side by side; they go to the next line only when the screen is too narrow (audio player open). */}
      <div className="flex flex-wrap items-center gap-2">
        <PlayButton row={row} />
        <MoreButton expanded={expanded} detailsId={detailsId} onToggle={() => setExpanded((value) => !value)} />
      </div>
      {expanded ? (
        <div className="rounded-card bg-surface-muted p-4">
          <Details row={row} id={detailsId} />
        </div>
      ) : null}
    </li>
  );
}

/**
 * The dataset, readable at every width. The steps follow the width of this area (a container),
 * not the screen, since the side menu takes part of the screen:
 * - below 56rem, one card per voice (all the useful values, no horizontal scrolling);
 * - from 56rem, a table whose secondary columns join as the area grows (see `tiers`).
 */
export function DatasetTable({ rows }: { rows: DatasetRowView[] }) {
  return (
    <div className="@container">
      <ul aria-label="Voix du jeu de données" className="flex flex-col @4xl:hidden">
        {rows.map((row) => (
          <CardRow key={row.id} row={row} />
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-card border border-border @4xl:block">
        <table className="w-full text-left text-hint text-text">
          <caption className="sr-only">Voix du jeu de données</caption>
          <thead>
            <tr className="border-b border-border">
              {columns.map((column) => (
                <th
                  key={column.name}
                  scope="col"
                  className={`p-3 font-semibold text-muted ${column.text ? "min-w-32" : "whitespace-nowrap"} ${tiers[column.tier].cell}`}
                >
                  {column.name}
                </th>
              ))}
              {/* The listening column keeps the width of an open player (progress bar and time). */}
              <th scope="col" className="w-72 p-3 font-semibold whitespace-nowrap text-muted">
                Écoute
              </th>
              <th scope="col" className="p-3 font-semibold whitespace-nowrap text-muted">
                Détails
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <TableRow key={row.id} row={row} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
