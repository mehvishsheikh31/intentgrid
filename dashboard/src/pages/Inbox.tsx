import { ChevronLeft, ChevronRight, Inbox as InboxIcon, RefreshCw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { TicketTable } from "@/components/tickets/TicketTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { useTickets } from "@/hooks/useTickets";
import { CATEGORIES, type Tab } from "@/lib/constants";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;
const TAB_ITEMS: { value: Tab; label: string }[] = [
  { value: "new", label: "New" },
  { value: "pending", label: "Pending" },
  { value: "resolved", label: "Resolved" },
  { value: "all", label: "All" },
];

export default function Inbox() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) || "pending";
  const category = params.get("category") ?? "";
  const risk = params.get("risk") ?? "";
  const q = params.get("q") ?? "";
  const page = Math.max(0, Number(params.get("page") ?? 0) || 0);

  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]); // the top bar search sets ?q=

  function update(changes: Record<string, string>, resetPage = true) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage) next.delete("page");
    setParams(next, { replace: true });
  }

  // Search as you type, after a short pause.
  useEffect(() => {
    if (search.trim() === q) return;
    const id = setTimeout(() => update({ q: search.trim() }), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const { data, isLoading, isError, error, refetch, isFetching, isPlaceholderData } = useTickets({
    tab, category, risk, q, page, pageSize: PAGE_SIZE,
  });

  const total = data?.total ?? 0;
  const from = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min(total, (page + 1) * PAGE_SIZE);
  const filtered = !!(category || risk || q);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inbox</h1>
        <p className="mt-1 text-sm text-muted-foreground">Review, edit and approve the replies drafted by your agents.</p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs label="Ticket status" value={tab} onChange={(v) => update({ tab: v })} items={TAB_ITEMS} />
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" aria-label="Filter tickets" className="w-44 pl-9" />
          </div>
          <Select aria-label="Filter by category" value={category} onChange={(e) => update({ category: e.target.value })}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.replace(/_/g, " ")}</option>
            ))}
          </Select>
          <Select aria-label="Filter by risk" value={risk} onChange={(e) => update({ risk: e.target.value })}>
            <option value="">All risk levels</option>
            <option value="high">High risk</option>
            <option value="medium">Medium risk</option>
            <option value="low">Low risk</option>
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden">
        {isLoading && (
          <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading tickets">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        )}

        {isError && (
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p role="alert" className="text-sm text-danger-foreground">
              {error instanceof Error ? error.message : "Could not load tickets."}
            </p>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={cn(isFetching && "animate-spin")} /> Retry
            </Button>
          </CardContent>
        )}

        {data && data.items.length === 0 && (
          <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
            <InboxIcon className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">{filtered ? "No tickets match your filters" : "No tickets here yet"}</p>
            <p className="text-sm text-muted-foreground">
              {filtered ? "Try clearing the search or filters." : "New messages from your website will show up here."}
            </p>
            {filtered && (
              <Button variant="outline" size="sm" onClick={() => setParams(new URLSearchParams({ tab }), { replace: true })}>
                Clear filters
              </Button>
            )}
          </CardContent>
        )}

        {data && data.items.length > 0 && (
          <div className={cn(isPlaceholderData && "opacity-60 transition-opacity")}>
            <TicketTable items={data.items} />
          </div>
        )}

        {data && total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">
              Showing <span className="font-mono">{from}-{to}</span> of <span className="font-mono">{total}</span>
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => update({ page: String(page - 1) }, false)}>
                <ChevronLeft /> Previous
              </Button>
              <Button variant="outline" size="sm" disabled={to >= total} onClick={() => update({ page: String(page + 1) }, false)}>
                Next <ChevronRight />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
