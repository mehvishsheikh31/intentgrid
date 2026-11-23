import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { Stats } from "@/lib/types";
import { tooltipStyle } from "./TicketsPerDayChart";

// Red = high, amber = medium, green = low, grey = not scored yet.
const COLORS: Record<string, string> = {
  high: "hsl(var(--danger))",
  medium: "hsl(var(--warning))",
  low: "hsl(var(--success))",
  unscored: "hsl(var(--muted-foreground))",
};
const LABELS: Record<string, string> = { high: "High", medium: "Medium", low: "Low", unscored: "Not scored" };

export function RiskChart({ data }: { data: Stats["by_risk"] }) {
  const rows = data.filter((d) => d.count > 0).map((d) => ({ ...d, name: LABELS[d.risk] }));
  return (
    <div>
      <div className="h-52 w-full" role="img" aria-label="Donut chart of tickets by risk">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={rows} dataKey="count" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2} stroke="none">
              {rows.map((r) => (
                <Cell key={r.risk} fill={COLORS[r.risk]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* Legend with text and numbers, so colour is never the only signal */}
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {rows.map((r) => (
          <li key={r.risk} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: COLORS[r.risk] }} aria-hidden="true" />
            {r.name}: <span className="font-mono">{r.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
