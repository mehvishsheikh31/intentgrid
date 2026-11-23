import { AlertTriangle, CheckCircle2, Clock, Loader2, MailWarning, Pencil, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TicketStatus } from "@/lib/types";

export function RiskBadge({ risk }: { risk: "low" | "medium" | "high" | null }) {
  if (!risk) return <Badge>Not scored</Badge>;
  if (risk === "high") return <Badge variant="danger">High risk</Badge>;
  if (risk === "medium") return <Badge variant="warning" icon={AlertTriangle}>Medium risk</Badge>;
  return <Badge variant="success">Low risk</Badge>;
}

const STATUS: Record<TicketStatus, { label: string; render: (label: string) => JSX.Element }> = {
  received: { label: "New", render: (l) => <Badge variant="info">{l}</Badge> },
  processing: { label: "Processing", render: (l) => <Badge variant="info" icon={Loader2}>{l}</Badge> },
  awaiting_approval: { label: "Awaiting approval", render: (l) => <Badge variant="warning">{l}</Badge> },
  needs_manual_reply: { label: "Needs manual reply", render: (l) => <Badge variant="danger" icon={Pencil}>{l}</Badge> },
  approved_sending: { label: "Sending", render: (l) => <Badge variant="info" icon={Clock}>{l}</Badge> },
  sent: { label: "Sent", render: (l) => <Badge variant="success" icon={CheckCircle2}>{l}</Badge> },
  send_failed: { label: "Send failed", render: (l) => <Badge variant="danger" icon={MailWarning}>{l}</Badge> },
  workflow_failed: { label: "Workflow failed", render: (l) => <Badge variant="danger" icon={XCircle}>{l}</Badge> },
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  const s = STATUS[status];
  return s ? s.render(s.label) : <Badge>{status}</Badge>;
}
