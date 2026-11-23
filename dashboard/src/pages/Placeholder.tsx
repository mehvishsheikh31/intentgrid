import { Card, CardContent } from "@/components/ui/card";

export default function Placeholder({ title, note }: { title: string; note: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">{note}</CardContent>
      </Card>
    </div>
  );
}
