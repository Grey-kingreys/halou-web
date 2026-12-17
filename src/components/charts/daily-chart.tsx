"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisTick, ChartEmpty, ChartLegend, ChartTooltip, series } from "./chart-parts";
import { formatHours } from "./format";

export type DayRow = { date: string; recorded: number; validated: number };

const dayLabel = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * Hours collected and validated per day, as two overlapping areas on one hour axis.
 * `small` draws a short curve, for a card that already shows the totals.
 */
export function DailyChart({ rows, small = false }: { rows: DayRow[]; small?: boolean }) {
  if (rows.every((row) => row.recorded === 0)) return <ChartEmpty />;
  const data = rows.map((row) => ({ ...row, label: dayLabel.format(new Date(`${row.date}T00:00:00Z`)) }));
  const recorded = rows.reduce((sum, row) => sum + row.recorded, 0);
  const validated = rows.reduce((sum, row) => sum + row.validated, 0);
  return (
    <div className="flex flex-col gap-4">
      <ChartLegend />
      <div
        className={`${small ? "h-40" : "h-64"} w-full`}
        role="img"
        aria-label={`Courbe des heures par jour sur ${rows.length} jours : ${formatHours(recorded)} collectées, ${formatHours(validated)} validées au total`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--kk-border)" />
            <XAxis
              dataKey="label"
              tick={axisTick}
              tickLine={false}
              axisLine={{ stroke: "var(--kk-border)" }}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(value: number) => formatHours(value)}
            />
            <Tooltip content={ChartTooltip} cursor={{ stroke: "var(--kk-border-control)" }} />
            {series.map((item) => (
              <Area
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={item.stroke}
                strokeWidth={2}
                fill={item.fill}
                fillOpacity={0.35}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
