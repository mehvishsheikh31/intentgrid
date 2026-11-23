import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AgentRun, Ticket } from "@/lib/types";
import { AgentCard, Field, latestOk, NotRun } from "./AgentCard";

interface Violation {
  rule: string;
  severity: "blocker" | "warning";
  excerpt?: string;
  explanation?: string;
}

export function ComplianceCard({ ticket, runs }: { ticket: Ticket; runs?: AgentRun[] }) {
  const out = latestOk(runs, "compliance");
  const violations = ((out?.violations ?? ticket.compliance_violations ?? []) as Violation[]);
  const status = ticket.compliance_status;
  const passed: boolean | null = out ? out.passed : status ? status === "passed" : null;

  return (
    <AgentCard
      title="4. Compliance"
      icon={ShieldCheck}
      right={
        passed === null ? undefined : passed ? <Badge variant="success">Passed</Badge> : <Badge variant="danger">Failed</Badge>
      }
    >
      {passed === null && violations.length === 0 ? (
        <NotRun />
      ) : violations.length === 0 ? (
        <p>No rule violations found.</p>
      ) : (
        <ul className="space-y-3">
          {violations.map((v, i) => (
            <li key={i} className="space-y-1 rounded-md border p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={v.severity === "blocker" ? "danger" : "warning"}>{v.severity}</Badge>
                <span className="font-medium">{v.rule}</span>
              </div>
              {v.explanation && <p className="text-muted-foreground">{v.explanation}</p>}
              {v.excerpt && <p className="border-l-2 pl-2 italic">{v.excerpt}</p>}
            </li>
          ))}
        </ul>
      )}
      {out?.layer && <Field label="Checked by"><span className="capitalize">{out.layer === "llm" ? "Rules and AI check" : "Rules only"}</span></Field>}
    </AgentCard>
  );
}
