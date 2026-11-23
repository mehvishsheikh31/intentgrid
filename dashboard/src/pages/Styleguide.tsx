import { Moon, Send, Sun } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/components/theme-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const rows = [
  { id: 1042, subject: "Refund threat, order 1042", risk: "high", status: "pending" },
  { id: 1041, subject: "Delivery late, angry customer", risk: "medium", status: "pending" },
  { id: 1040, subject: "Product question", risk: "low", status: "sent" },
] as const;

export default function Styleguide() {
  const { theme, toggle } = useTheme();

  return (
    <main className="container space-y-8 py-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Styleguide</h1>
          <p className="text-muted-foreground">Design system for the IntentGrid dashboard.</p>
        </div>
        <Button variant="outline" onClick={toggle} aria-label="Toggle theme">
          {theme === "dark" ? <Sun /> : <Moon />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </Button>
      </header>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm">Small</Button>
          <Button>
            <Send /> With icon
          </Button>
        </div>
      </Section>

      <Section title="Badges (colour + icon + text)">
        <div className="flex flex-wrap gap-2">
          <Badge variant="danger">High risk</Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="success">Sent</Badge>
          <Badge variant="info">Action</Badge>
          <Badge>Neutral</Badge>
        </div>
      </Section>

      <Section title="Type and colours">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Card title</CardTitle>
              <CardDescription>Inter for text, 14 px body.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>
                Ticket <span className="font-mono">#1042</span> · loss risk <span className="font-mono">0.82</span>
              </p>
              <Input className="mt-3" placeholder="Input field" aria-label="Sample input" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Loading skeleton</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section title="Table">
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono">#{r.id}</TableCell>
                  <TableCell>{r.subject}</TableCell>
                  <TableCell>
                    <Badge variant={r.risk === "high" ? "danger" : r.risk === "medium" ? "warning" : "success"}>
                      {r.risk}
                    </Badge>
                  </TableCell>
                  <TableCell>{r.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </Section>

      <Section title="Dialog and toasts">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Approve this reply?</DialogTitle>
                <DialogDescription>The reply will be sent to the customer after you confirm.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={() => toast.success("Approved (sample)")}>Approve</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="secondary" onClick={() => toast.success("Saved successfully")}>
            Success toast
          </Button>
          <Button variant="secondary" onClick={() => toast.error("Something went wrong")}>
            Error toast
          </Button>
        </div>
      </Section>
    </main>
  );
}
