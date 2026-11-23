import { PenLine } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AgentRun, Ticket } from "@/lib/types";
import { AgentCard, BulletList, Field, latestOk, NotRun } from "./AgentCard";

export function ResponseCard({ ticket, runs }: { ticket: Ticket; runs?: AgentRun[] }) {
  const out = latestOk(runs, "responder");
  const openItems: string[] = out?.open_items ?? [];
  const policies: string[] = out?.policies_used ?? [];
  const hasDraft = !!(out || ticket.draft_reply);

  return (
    <AgentCard
      title="3. Response"
      icon={PenLine}
      right={ticket.revision_count > 0 ? <Badge variant="warning">Revised {ticket.revision_count}x</Badge> : undefined}
    >
      {!hasDraft ? (
        <NotRun />
      ) : (
        <>
          <p className="text-muted-foreground">The draft reply is shown on the left.</p>
          <Field label="Open items (the owner should check these)">
            {openItems.length ? <BulletList items={openItems} /> : <span className="text-muted-foreground">None</span>}
          </Field>
          {policies.length > 0 && (
            <Field label="Policies used">
              <div className="flex flex-wrap gap-1.5">
                {policies.map((p, i) => (
                  <Badge key={i}>{p}</Badge>
                ))}
              </div>
            </Field>
          )}
        </>
      )}
    </AgentCard>
  );
}
