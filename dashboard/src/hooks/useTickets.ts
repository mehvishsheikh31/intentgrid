import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { TAB_STATUSES, type Tab } from "@/lib/constants";
import type { AgentRun, Ticket, TicketPage } from "@/lib/types";

export interface TicketFilters {
  tab: Tab;
  category: string;
  risk: string;
  q: string;
  page: number;
  pageSize: number;
}

export function useTickets(f: TicketFilters) {
  const params = new URLSearchParams();
  TAB_STATUSES[f.tab].forEach((s) => params.append("status", s));
  if (f.category) params.set("category", f.category);
  if (f.risk) params.set("risk", f.risk);
  if (f.q) params.set("q", f.q);
  params.set("limit", String(f.pageSize));
  params.set("offset", String(f.page * f.pageSize));
  return useQuery({
    queryKey: ["tickets", f],
    queryFn: () => api<TicketPage>(`/api/tickets?${params}`),
    placeholderData: keepPreviousData,
  });
}

export function useTicket(id: string | undefined) {
  return useQuery({
    queryKey: ["ticket", id],
    queryFn: () => api<Ticket>(`/api/tickets/${id}`),
    enabled: !!id,
    // While the agents work or the email is sending, check again every 3 seconds.
    refetchInterval: (q) => (["received", "processing", "approved_sending"].includes(q.state.data?.status ?? "") ? 3000 : false),
  });
}

export function useTicketRuns(id: string | undefined) {
  return useQuery({ queryKey: ["ticket-runs", id], queryFn: () => api<AgentRun[]>(`/api/tickets/${id}/runs`), enabled: !!id });
}
