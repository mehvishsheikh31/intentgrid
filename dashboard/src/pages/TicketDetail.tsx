import { ArrowLeft, Mail, Phone, RefreshCw, User } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ComplianceCard } from "@/components/agents/ComplianceCard";
import { ResponseCard } from "@/components/agents/ResponseCard";
import { RiskCard } from "@/components/agents/RiskCard";
import { UnderstandingCard } from "@/components/agents/UnderstandingCard";
import { WorkflowTimeline } from "@/components/agents/WorkflowTimeline";
import { StatusBadge } from "@/components/tickets/badges";
import { DraftEditor } from "@/components/tickets/DraftEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useReprocess } from "@/hooks/useTicketActions";
import { useTicket, useTicketRuns } from "@/hooks/useTickets";
import { ApiError } from "@/lib/api";
import { prettyCategory } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";

export default function TicketDetail() {
  const { id } = useParams();
  const ticketQ = useTicket(id);
  const runsQ = useTicketRuns(id);
  const t = ticketQ.data;
  const reprocess = useReprocess(Number(id));
  const { refetch: refetchRuns } = runsQ;

  // Reload the agent cards and timeline when the status changes.
  useEffect(() => {
    if (t?.status) void refetchRuns();
  }, [t?.status, refetchRuns]);

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2">
      <Link to="/inbox"><ArrowLeft /> Back to inbox</Link>
    </Button>
  );

  if (ticketQ.isLoading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading ticket">
        {back}
        <Skeleton className="h-8 w-1/2" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (ticketQ.isError || !t) {
    const notFound = ticketQ.error instanceof ApiError && ticketQ.error.status === 404;
    return (
      <div className="space-y-4">
        {back}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p role="alert" className={notFound ? "" : "text-sm text-danger-foreground"}>
              {notFound ? "This ticket does not exist." : ticketQ.error instanceof Error ? ticketQ.error.message : "Could not load the ticket."}
            </p>
            {!notFound && (
              <Button variant="outline" onClick={() => ticketQ.refetch()}>
                <RefreshCw /> Retry
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {/* Customer text is plain text: React escapes it, no HTML is ever injected. */}
          <h1 className="break-words text-2xl font-semibold">{t.subject}</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="font-mono">#{t.id}</span> · received {formatDateTime(t.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={t.status} />
          {(t.status === "workflow_failed" || t.status === "needs_manual_reply") && (
            <Button
              variant="outline"
              size="sm"
              disabled={reprocess.isPending}
              onClick={() =>
                reprocess.mutate(undefined, {
                  onSuccess: () => toast.success("Reprocessing started"),
                  onError: (err) => toast.error(err.message),
                })
              }
            >
              <RefreshCw /> {reprocess.isPending ? "Starting..." : "Reprocess"}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: the customer */}
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid gap-2 sm:grid-cols-2">
                <p className="flex items-center gap-2"><User className="size-4 text-muted-foreground" aria-hidden="true" />{t.customer_name}</p>
                <p className="flex items-center gap-2 break-all"><Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />{t.customer_email}</p>
                {t.customer_phone && <p className="flex items-center gap-2"><Phone className="size-4 text-muted-foreground" aria-hidden="true" />{t.customer_phone}</p>}
              </div>
              <p className="text-muted-foreground">
                Chose category: <span className="capitalize text-foreground">{prettyCategory(t.selected_category)}</span>
              </p>
              <div>
                <p className="mb-1 text-xs text-muted-foreground">Message</p>
                <p className="whitespace-pre-wrap break-words rounded-md border bg-muted/40 p-3">{t.message}</p>
              </div>
            </CardContent>
          </Card>

          <DraftEditor ticket={t} />
        </div>

        {/* Right: the four agents and the timeline */}
        <div className="min-w-0 space-y-4">
          <UnderstandingCard ticket={t} runs={runsQ.data} />
          <RiskCard ticket={t} runs={runsQ.data} />
          <ResponseCard ticket={t} runs={runsQ.data} />
          <ComplianceCard ticket={t} runs={runsQ.data} />
          <WorkflowTimeline runs={runsQ.data} />
          {runsQ.isError && <p role="alert" className="text-sm text-danger-foreground">Could not load the agent details.</p>}
        </div>
      </div>
    </div>
  );
}
