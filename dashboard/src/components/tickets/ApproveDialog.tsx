import { AlertTriangle, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useApprove } from "@/hooks/useTicketActions";
import { ApiError } from "@/lib/api";
import type { Ticket } from "@/lib/types";

export function ApproveDialog({ ticket, reply, disabled, disabledReason }: {
  ticket: Ticket;
  reply: string;
  disabled: boolean;
  disabledReason?: string;
}) {
  const [open, setOpen] = useState(false);
  const approve = useApprove(ticket.id);
  const complianceFailed = ticket.compliance_status === "failed";

  async function onConfirm() {
    try {
      await approve.mutateAsync();
      toast.success("Approved. The reply is being sent.");
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 501) {
        // Backend stub until Phase 7 (Gmail). Nothing is sent.
        toast.info("Sending is not connected yet. It will work after the Gmail setup. Nothing was sent.");
        setOpen(false);
      } else {
        toast.error(err instanceof Error ? err.message : "Could not approve. Please try again.");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !approve.isPending && setOpen(o)}>
      <DialogTrigger asChild>
        <Button disabled={disabled} title={disabled ? disabledReason : undefined}>
          <Send /> Approve and send
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send this reply?</DialogTitle>
          <DialogDescription>Check the text below. After you confirm, the email goes to the customer.</DialogDescription>
        </DialogHeader>

        <dl className="space-y-1 text-sm">
          <div className="flex gap-2"><dt className="w-16 shrink-0 text-muted-foreground">To</dt><dd className="break-all">{ticket.customer_name} &lt;{ticket.customer_email}&gt;</dd></div>
          <div className="flex gap-2"><dt className="w-16 shrink-0 text-muted-foreground">Subject</dt><dd className="break-words">Re: {ticket.subject}</dd></div>
        </dl>

        <p className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-md border bg-muted/40 p-3 text-sm">{reply}</p>

        {complianceFailed && (
          <p role="alert" className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning-soft p-3 text-sm text-warning-foreground">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            The compliance check found problems with the original draft. Read the reply again before you send it.
          </p>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={approve.isPending}>Cancel</Button>
          </DialogClose>
          <Button onClick={onConfirm} disabled={approve.isPending}>
            {approve.isPending ? <Loader2 className="animate-spin" /> : <Send />}
            {approve.isPending ? "Sending..." : "Approve and send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
