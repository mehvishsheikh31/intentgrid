import { AlertTriangle, CheckCircle2, Clock, Inbox, RefreshCw, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { CategoryChart } from "@/components/charts/CategoryChart";
import { RiskChart } from "@/components/charts/RiskChart";
import { TicketsPerDayChart } from "@/components/charts/TicketsPerDayChart";
import { RiskBadge, StatusBadge } from "@/components/tickets/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useStats } from "@/hooks/useStats";
import { cn } from "@/lib/utils";

function StatCard({ label, value, icon: Icon, tone }: { label: string; value: number; icon: LucideIcon; tone: string }) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight">{value}</p>
        </div>
        <div className={cn("grid size-11 place-items-center rounded-xl", tone)}>
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="grid h-40 place-items-center text-center text-sm text-muted-foreground">{children}</p>;
}

function OverviewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading overview">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <Skeleton className="h-80" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

export default function Overview() {
  const { data, isLoading, isError, error, refetch, isFetching } = useStats();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Live summary of customer messages handled by your agents.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn(isFetching && "animate-spin")} /> Refresh
        </Button>
      </div>

      {isLoading && <OverviewSkeleton />}

      {isError && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-danger-foreground" role="alert">
              {error instanceof Error ? error.message : "Could not load the overview."}
            </p>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={cn(isFetching && "animate-spin")} /> Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="New" value={data.new} icon={Inbox} tone="bg-primary/10 text-primary" />
            <StatCard label="Pending" value={data.pending} icon={Clock} tone="bg-warning-soft text-warning-foreground" />
            <StatCard label="High risk" value={data.high_risk} icon={AlertTriangle} tone="bg-danger-soft text-danger-foreground" />
            <StatCard label="Resolved" value={data.resolved} icon={CheckCircle2} tone="bg-success-soft text-success-foreground" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Tickets per day</CardTitle>
            </CardHeader>
            <CardContent>
              {data.total === 0 ? <EmptyNote>No tickets yet. New messages from your website will show up here.</EmptyNote> : <TicketsPerDayChart data={data.per_day} />}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>By category</CardTitle>
              </CardHeader>
              <CardContent>
                {data.total === 0 ? <EmptyNote>No data yet.</EmptyNote> : <CategoryChart data={data.by_category} />}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>By risk</CardTitle>
              </CardHeader>
              <CardContent>
                {data.total === 0 ? <EmptyNote>No data yet.</EmptyNote> : <RiskChart data={data.by_risk} />}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Needs attention</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link to="/inbox">Open inbox</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {data.needs_attention.length === 0 ? (
                <EmptyNote>Nothing needs your attention right now.</EmptyNote>
              ) : (
                <ul className="divide-y">
                  {data.needs_attention.map((t) => (
                    <li key={t.id}>
                      <Link
                        to={`/inbox/${t.id}`}
                        className="flex flex-col gap-2 rounded-md py-3 hover:bg-accent/60 sm:flex-row sm:items-center sm:justify-between sm:px-2"
                      >
                        <div className="min-w-0">
                          {/* Customer text is rendered as plain text (React escapes it). */}
                          <p className="truncate font-medium">{t.subject}</p>
                          <p className="text-xs text-muted-foreground">
                            <span className="font-mono">#{t.id}</span> · {t.customer_name}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <RiskBadge risk={t.loss_risk} />
                          <StatusBadge status={t.status} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
