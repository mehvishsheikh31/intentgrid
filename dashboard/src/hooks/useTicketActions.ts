import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Ticket } from "@/lib/types";

export function useSaveDraft(ticketId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (final_reply: string) =>
      api<Ticket>(`/api/tickets/${ticketId}/draft`, { method: "PATCH", body: JSON.stringify({ final_reply }) }),
    onSuccess: (ticket) => {
      qc.setQueryData(["ticket", String(ticketId)], ticket);
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useApprove(ticketId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<unknown>(`/api/tickets/${ticketId}/approve`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ticket", String(ticketId)] });
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useReprocess(ticketId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<unknown>(`/api/tickets/${ticketId}/reprocess`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ticket", String(ticketId)] });
      qc.invalidateQueries({ queryKey: ["tickets"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
