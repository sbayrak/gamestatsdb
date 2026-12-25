"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { CHART_COLORS } from "./colors";

export interface ReviewPoint {
  /** Unix seconds, start of the month. */
  date: number;
  up: number;
  down: number;
  /** % positive that month; null when there were no reviews. */
  percent: number | null;
}

const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const year = new Intl.DateTimeFormat("en-GB", { year: "numeric", timeZone: "UTC" });
const compact = new Intl.NumberFormat("en-US", { notation: "compact" });
const full = new Intl.NumberFormat("en-US");

function ReviewTooltip({ active, payload }: TooltipContentProps) {
  const point = payload?.[0]?.payload as ReviewPoint | undefined;
  if (!active || !point) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-xl">
      <p className="mb-1 font-medium text-foreground">
        {monthYear.format(point.date * 1000)}
      </p>
      <p className="num text-foreground">
        <span style={{ color: CHART_COLORS.line }}>●</span>{" "}
        {point.percent ?? "–"}% positive
      </p>
      <p className="num text-muted-foreground">
        <span style={{ color: CHART_COLORS.positive }}>▲</span> {full.format(point.up)}
        {"  "}
        <span style={{ color: CHART_COLORS.negative }}>▼</span> {full.format(point.down)}
      </p>
    </div>
  );
}

/**
 * Monthly review volume (stacked up/down bars, right axis) with the share of
 * positive reviews as a line (left axis, 0–100%).
 */
export function ReviewHistoryChart({ data }: { data: ReviewPoint[] }) {
  // One tick per year (each January), so labels never repeat.
  const yearTicks = data
    .filter((p) => new Date(p.date * 1000).getUTCMonth() === 0)
    .map((p) => p.date);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -8 }}>
        <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
        <XAxis
          dataKey="date"
          ticks={yearTicks.length >= 2 ? yearTicks : undefined}
          tickFormatter={(value: number) =>
            (yearTicks.length >= 2 ? year : monthYear).format(value * 1000)
          }
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: CHART_COLORS.grid }}
          minTickGap={24}
        />
        <YAxis
          yAxisId="percent"
          domain={[0, 100]}
          ticks={[0, 50, 100]}
          tickFormatter={(value: number) => `${value}%`}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={44}
        />
        <YAxis
          yAxisId="volume"
          orientation="right"
          tickFormatter={(value: number) => compact.format(value)}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip
          content={ReviewTooltip}
          cursor={{ fill: "rgb(255 255 255 / 0.04)" }}
        />
        <Bar
          yAxisId="volume"
          dataKey="up"
          stackId="volume"
          name="Positive"
          fill={CHART_COLORS.positive}
          fillOpacity={0.35}
          isAnimationActive={false}
        />
        <Bar
          yAxisId="volume"
          dataKey="down"
          stackId="volume"
          name="Negative"
          fill={CHART_COLORS.negative}
          fillOpacity={0.55}
          radius={[2, 2, 0, 0]}
          isAnimationActive={false}
        />
        <Line
          yAxisId="percent"
          dataKey="percent"
          name="% positive"
          type="monotone"
          stroke={CHART_COLORS.line}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0 }}
          connectNulls
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
