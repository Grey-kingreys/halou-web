"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisTick, ChartEmpty, ChartLegend, ChartTooltip, series } from "@/components/charts/chart-parts";
import { formatHours } from "@/components/charts/format";

export type HoursRow = { key: string; label: string; recorded: number; validated: number };

const BAR_ROW_HEIGHT = 48;

/**
 * Horizontal bars, two per row on one common hour scale: hours collected and hours validated.
 * Rows with a natural order (age ranges) keep it; the others go longest first.
 */
export function HoursChart({ rows, title, ordered = false }: { rows: HoursRow[]; title: string; ordered?: boolean }) {
  if (rows.every((row) => row.recorded === 0)) return <ChartEmpty />;
  const data = ordered ? rows : [...rows].sort((a, b) => b.recorded - a.recorded);
  return (
    <div className="flex flex-col gap-4">
      <ChartLegend />
      <div
        className="w-full"
        style={{ height: data.length * BAR_ROW_HEIGHT + 32 }}
        role="img"
        aria-label={`${title} : ${data
          .map((row) => `${row.label}, ${formatHours(row.recorded)} collectées, ${formatHours(row.validated)} validées`)
          .join(" ; ")}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barGap={2}>
            <CartesianGrid horizontal={false} stroke="var(--kk-border)" />
            <XAxis
              type="number"
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => formatHours(value)}
            />
            <YAxis
              type="category"
              dataKey="label"
              tick={{ ...axisTick, fill: "var(--kk-text)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--kk-border)" }}
              width={120}
            />
            <Tooltip content={ChartTooltip} cursor={{ fill: "var(--kk-surface-muted)" }} />
            {series.map((item) => (
              <Bar
                key={item.key}
                dataKey={item.key}
                name={item.label}
                fill={item.fill}
                stroke={item.stroke}
                strokeWidth={1}
                barSize={12}
                radius={[0, 4, 4, 0]}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
