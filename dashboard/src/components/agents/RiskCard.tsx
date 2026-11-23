import { ShieldAlert } from "lucide-react";
import { RiskBadge } from "@/components/tickets/badges";
import { Badge } from "@/components/ui/badge";
import type { AgentRun, Ticket } from "@/lib/types";
import { AgentCard, BulletList, Field, latestOk, NotRun } from "./AgentCard";

export function RiskCard({ ticket, runs }: { ticket: Ticket; runs?: AgentRun[] }) {
  const out = latestOk(runs, "risk");
  const urgency: number | null = out?.urgency_score ?? ticket.urgency_score;
  const sentiment: string | null = out?.sentiment ?? ticket.sentiment;
  const risk = out?.loss_risk ?? ticket.loss_risk;
  const reasons: string[] = out?.risk_reasons ?? ticket.risk_reasons ?? [];
  const priority = out?.priority_score ?? ticket.priority_score;

  return (
    <AgentCard title="2. Risk" icon={ShieldAlert} right={out?.escalate ? <Badge variant="danger">Escalate</Badge> : undefined}>
      {urgency == null && !risk ? (
        <NotRun />
      ) : (
        <>
          <div className="flex flex-wrap gap-6">
            <Field label="Urgency">
              <span className="font-mono">{urgency ?? "-"}/5</span>
            </Field>
            <Field label="Sentiment"><span className="capitalize">{sentiment ?? "-"}</span></Field>
            <Field label="Loss risk"><RiskBadge risk={risk} /></Field>
            <Field label="Priority score"><span className="font-mono">{priority ?? "-"}</span></Field>
          </div>
          {reasons.length > 0 && <Field label="Reasons"><BulletList items={reasons} /></Field>}
        </>
      )}
    </AgentCard>
  );
}
