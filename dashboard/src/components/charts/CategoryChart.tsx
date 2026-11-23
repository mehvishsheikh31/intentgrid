import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Stats } from "@/lib/types";
import { tooltipStyle } from "./TicketsPerDayChart";

const tick = { fill: "hsl(var(--muted-foreground))", fontSize: 12 };
const pretty = (c: string) => c.replace(/_/g, " ");

export function CategoryChart({ data }: { data: Stats["by_category"] }) {
  const rows = data.map((d) => ({ ...d, label: pretty(d.category) }));
  return (
    <div className="h-64 w-full" role="img" aria-label="Bar chart of tickets by category">
      <ResponsiveContainer>
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="hsl(var(--border))" horizontal={false} />
          <XAxis type="number" tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="label" tick={tick} tickLine={false} axisLine={false} width={110} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(var(--accent))" }} />
          <Bar dataKey="count" name="Tickets" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
