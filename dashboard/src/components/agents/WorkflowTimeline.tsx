import { CheckCircle2, CircleSlash, History, RefreshCw, XCircle, type LucideIcon } from "lucide-react";
import { formatDateTime, formatDuration } from "@/lib/format";
import type { AgentRun } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AgentCard } from "./AgentCard";

const LABELS: Record<string, string> = {
  understanding: "Understanding",
  risk: "Risk",
  responder: "Response",
  compliance: "Compliance rules",
  compliance_llm: "Compliance AI check",
  workflow: "Workflow",
};

const STATUS: Record<string, { icon: LucideIcon; text: string; tone: string }> = {
  ok: { icon: CheckCircle2, text: "Done", tone: "text-success" },
  failed: { icon: XCircle, text: "Failed", tone: "text-danger" },
  skipped: { icon: CircleSlash, text: "Skipped", tone: "text-muted-foreground" },
  requeued: { icon: RefreshCw, text: "Re-queued", tone: "text-primary" },
};

export function WorkflowTimeline({ runs }: { runs?: AgentRun[] }) {
  return (
    <AgentCard title="Workflow timeline" icon={History}>
      {!runs || runs.length === 0 ? (
        <p className="text-muted-foreground">No agent runs yet.</p>
      ) : (
        <ol className="space-y-4">
          {runs.map((r) => {
            const s = STATUS[r.status] ?? { icon: CircleSlash, text: r.status, tone: "text-muted-foreground" };
            const Icon = s.icon;
            return (
              <li key={r.id} className="flex gap-3">
                <Icon className={cn("mt-0.5 size-4 shrink-0", s.tone)} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-medium">
                    {LABELS[r.agent_name] ?? r.agent_name}
                    {r.attempt_no > 1 && <span className="text-muted-foreground"> (attempt {r.attempt_no})</span>}
                    <span className={cn("ml-2 text-xs font-normal", s.tone)}>{s.text}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(r.created_at)} · {formatDuration(r.duration_ms)} · <span className="font-mono">{r.llm_calls}</span> AI call{r.llm_calls === 1 ? "" : "s"}
                  </p>
                  {r.error && <p className="mt-1 break-words text-xs text-muted-foreground">{r.error}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </AgentCard>
  );
}
