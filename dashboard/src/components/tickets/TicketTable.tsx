import { useNavigate } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prettyCategory } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import type { TicketListItem } from "@/lib/types";
import { RiskBadge, StatusBadge } from "./badges";

// Customer text (subject, name) is always rendered as plain text: React escapes it.
export function TicketTable({ items }: { items: TicketListItem[] }) {
  const navigate = useNavigate();
  return (
    <>
      {/* Desktop: table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-16">ID</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Risk</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Received</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((t) => (
              <TableRow key={t.id} className="cursor-pointer" onClick={() => navigate(`/inbox/${t.id}`)}>
                <TableCell className="font-mono text-muted-foreground">#{t.id}</TableCell>
                <TableCell className="max-w-xs">
                  <a
                    href={`/inbox/${t.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/inbox/${t.id}`);
                    }}
                    className="block truncate font-medium hover:underline"
                  >
                    {t.subject}
                  </a>
                  <span className="text-xs text-muted-foreground">{t.customer_name}</span>
                </TableCell>
                <TableCell className="capitalize">{prettyCategory(t.category)}</TableCell>
                <TableCell>
                  <RiskBadge risk={t.loss_risk} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={t.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(t.created_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile: stacked cards */}
      <ul className="divide-y md:hidden">
        {items.map((t) => (
          <li key={t.id}>
            <a href={`/inbox/${t.id}`} onClick={(e) => { e.preventDefault(); navigate(`/inbox/${t.id}`); }} className="block space-y-2 p-4 hover:bg-accent/60">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium">{t.subject}</p>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">#{t.id}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t.customer_name} · <span className="capitalize">{prettyCategory(t.category)}</span> · {formatDateTime(t.created_at)}
              </p>
              <div className="flex flex-wrap gap-2">
                <RiskBadge risk={t.loss_risk} />
                <StatusBadge status={t.status} />
              </div>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
