import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSaveDraft } from "@/hooks/useTicketActions";
import { formatDateTime } from "@/lib/format";
import type { Ticket } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ApproveDialog } from "./ApproveDialog";

const MAX = 5000;

/** The text the owner sees: the saved edit if there is one, otherwise the agent draft with the name filled in. */
export function currentReply(t: Ticket): string {
  return (t.final_reply ?? t.draft_reply ?? "").split("{{customer_name}}").join(t.customer_name);
}

function statusText(t: Ticket): { text: string; tone: string } {
  switch (t.status) {
    case "received":
    case "processing":
      return { text: "The agents are writing a draft. This page updates by itself.", tone: "text-muted-foreground" };
    case "awaiting_approval":
      return { text: "Ready for your review. Edit if needed, then approve.", tone: "text-foreground" };
    case "needs_manual_reply":
      return { text: "The agents could not make a safe draft. Write the reply yourself, then save it.", tone: "text-danger-foreground" };
    case "workflow_failed":
      return { text: "The agents failed on this ticket. You can write a reply yourself and save it.", tone: "text-danger-foreground" };
    case "approved_sending":
      return { text: "Sending the email now...", tone: "text-muted-foreground" };
    case "sent":
      return { text: `Sent on ${formatDateTime(t.sent_at)}.`, tone: "text-success-foreground" };
    case "send_failed":
      return { text: "The email could not be sent. You can approve again to retry.", tone: "text-danger-foreground" };
    default:
      return { text: "", tone: "" };
  }
}

export function DraftEditor({ ticket }: { ticket: Ticket }) {
  const saved = currentReply(ticket);
  const [value, setValue] = useState(saved);
  const save = useSaveDraft(ticket.id);

  // When the saved text changes on the server (after Save or a refresh), show it.
  useEffect(() => setValue(saved), [saved]);

  const locked = ticket.status === "sent" || ticket.status === "approved_sending";
  const waiting = ticket.status === "received" || ticket.status === "processing";
  const dirty = value !== saved;
  const trimmed = value.trim();
  const tooLong = value.length > MAX;
  const canSave = dirty && trimmed.length > 0 && !tooLong && !save.isPending;
  const approvable = ticket.status === "awaiting_approval" || ticket.status === "send_failed";
  const canApprove = approvable && !dirty && trimmed.length > 0;
  const approveReason = dirty
    ? "Save your changes first"
    : !approvable
      ? "Write and save a reply first"
      : trimmed.length === 0
        ? "The reply is empty"
        : undefined;
  const st = statusText(ticket);

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  async function onSave() {
    try {
      await save.mutateAsync(trimmed);
      toast.success("Draft saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save. Please try again.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{ticket.final_reply ? "Reply (edited)" : "Draft reply"}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className={cn("text-sm", st.tone)} aria-live="polite">{st.text}</p>

        {waiting ? (
          <div className="grid h-32 place-items-center rounded-md border bg-muted/40 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" aria-label="Working" />
          </div>
        ) : (
          <>
            <label htmlFor="reply" className="sr-only">Reply text</label>
            <textarea
              id="reply"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              readOnly={locked}
              rows={12}
              aria-invalid={tooLong}
              className="w-full resize-y rounded-md border border-input bg-card p-3 text-sm leading-relaxed read-only:bg-muted/40"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className={cn(tooLong && "text-danger-foreground")}>
                <span className="font-mono">{value.length}</span> / {MAX} characters
              </span>
              {dirty && <span className="text-warning-foreground">Unsaved changes</span>}
            </div>
          </>
        )}

        {ticket.send_error && <p role="alert" className="text-danger-foreground">Send error: {ticket.send_error}</p>}

        {!locked && !waiting && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={onSave} disabled={!canSave}>
              {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save
            </Button>
            <ApproveDialog ticket={ticket} reply={saved} disabled={!canApprove} disabledReason={approveReason} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
