import { Brain } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { prettyCategory } from "@/lib/constants";
import type { AgentRun, Ticket } from "@/lib/types";
import { AgentCard, BulletList, Field, latestOk, NotRun } from "./AgentCard";

export function UnderstandingCard({ ticket, runs }: { ticket: Ticket; runs?: AgentRun[] }) {
  const out = latestOk(runs, "understanding");
  const category = out?.category ?? ticket.category;
  const summary = out?.summary ?? ticket.summary;
  const intent = out?.intent ?? ticket.intent;
  const details: string[] = out?.key_details ?? [];

  return (
    <AgentCard
      title="1. Understanding"
      icon={Brain}
      right={out?.confidence != null ? <Badge>Confidence {Math.round(out.confidence * 100)}%</Badge> : undefined}
    >
      {!category && !summary ? (
        <NotRun />
      ) : (
        <>
          <Field label="Category"><span className="capitalize">{prettyCategory(category)}</span></Field>
          {intent && <Field label="Intent">{intent}</Field>}
          {summary && <Field label="Summary">{summary}</Field>}
          {details.length > 0 && <Field label="Key details"><BulletList items={details} /></Field>}
          {(out?.is_spam ?? ticket.is_spam) && <Badge variant="danger">Marked as spam</Badge>}
        </>
      )}
    </AgentCard>
  );
}
