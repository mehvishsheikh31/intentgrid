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

export interface TicketPage {
  items: TicketListItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface Ticket extends TicketListItem {
  customer_email: string;
  customer_phone: string | null;
  selected_category: string;
  message: string;
  intent: string | null;
  summary: string | null;
  is_spam: boolean;
  sentiment: string | null;
  risk_reasons: string[] | null;
  draft_reply: string | null;
  final_reply: string | null;
  compliance_status: string | null;
  compliance_violations: unknown[] | null;
  revision_count: number;
  send_error: string | null;
  sent_at: string | null;
}

export interface AgentRun {
  id: number;
  agent_name: string;
  attempt_no: number;
  status: string;
  llm_calls: number;
  duration_ms: number | null;
  error: string | null;
  output_json: Record<string, any> | null;
  created_at: string;
}
