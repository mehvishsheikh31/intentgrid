export type TicketStatus =
  | "received" | "processing" | "awaiting_approval" | "approved_sending"
  | "sent" | "send_failed" | "workflow_failed" | "needs_manual_reply";

export interface TicketListItem {
  id: number;
  created_at: string;
  customer_name: string;
  subject: string;
  category: string | null;
  urgency_score: number | null;
  loss_risk: "low" | "medium" | "high" | null;
  priority_score: number | null;
  status: TicketStatus;
}

export interface Stats {
  total: number;
  new: number;
  pending: number;
  resolved: number;
  high_risk: number;
  per_day: { date: string; count: number }[];
  by_category: { category: string; count: number }[];
  by_risk: { risk: "high" | "medium" | "low" | "unscored"; count: number }[];
  needs_attention: TicketListItem[];
}
