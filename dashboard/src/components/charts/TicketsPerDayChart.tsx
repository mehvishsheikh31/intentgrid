import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Stats } from "@/lib/types";

const tick = { fill: "hsl(var(--muted-foreground))", fontSize: 12 };
export const tooltipStyle = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  color: "hsl(var(--popover-foreground))",
  fontSize: 12,
};

export function TicketsPerDayChart({ data }: { data: Stats["per_day"] }) {
  const rows = data.map((d) => ({ ...d, label: d.date.slice(5) })); // MM-DD
  return (
    <div className="h-64 w-full" role="img" aria-label="Line chart of tickets per day, last 14 days">
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="hsl(var(--border))" vertical={false} />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} labelFormatter={(_, p) => p?.[0]?.payload?.date ?? ""} />
          <Line type="monotone" dataKey="count" name="Tickets" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
