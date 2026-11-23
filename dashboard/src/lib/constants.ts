import type { TicketStatus } from "./types";

export type Tab = "new" | "pending" | "resolved" | "all";

// Same grouping as the Overview counts (backend repositories/stats.py).
export const TAB_STATUSES: Record<Tab, TicketStatus[]> = {
  new: ["received", "processing"],
  pending: ["awaiting_approval", "needs_manual_reply", "approved_sending", "send_failed", "workflow_failed"],
  resolved: ["sent"],
  all: [],
};

export const CATEGORIES = [
  "complaint", "refund_request", "order_status", "product_inquiry",
  "pricing_quote", "appointment_booking", "feedback", "spam", "other",
];

export const prettyCategory = (c: string | null | undefined) => (c ? c.replace(/_/g, " ") : "Not sorted yet");
