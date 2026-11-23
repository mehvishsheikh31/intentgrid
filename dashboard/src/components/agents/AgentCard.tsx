import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AgentRun } from "@/lib/types";

/** The newest successful run of one agent (null if it never ran or was skipped). */
export function latestOk(runs: AgentRun[] | undefined, name: string): Record<string, any> | null {
  const ok = (runs ?? []).filter((r) => r.agent_name === name && r.status === "ok" && r.output_json);
  return ok.length ? ok[ok.length - 1].output_json : null;
}

export function AgentCard({ title, icon: Icon, right, children }: { title: string; icon: LucideIcon; right?: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <Icon className="size-4 text-primary" aria-hidden="true" /> {title}
        </CardTitle>
        {right}
      </CardHeader>
      <CardContent className="space-y-3 text-sm">{children}</CardContent>
    </Card>
  );
}

export const NotRun = () => <p className="text-muted-foreground">Not available. This agent did not run for this ticket.</p>;

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}
