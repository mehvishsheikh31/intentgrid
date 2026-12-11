import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";

interface Policy {
  business_name: string;
  policy_text: string;
  tone_guidelines: string;
}

const EMPTY: Policy = { business_name: "", policy_text: "", tone_guidelines: "" };
const AREA = "w-full rounded-md border border-input bg-card px-3 py-2 text-sm";
const WARNING = "You have unsaved changes. Leave this page?";

async function loadPolicy(): Promise<Policy> {
  try {
    const p = await api<Policy>("/api/policies");
    return { business_name: p.business_name, policy_text: p.policy_text, tone_guidelines: p.tone_guidelines };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return EMPTY;
    throw e;
  }
}

export default function Policies() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["policy"], queryFn: loadPolicy });

  if (isLoading) return <Skeleton className="h-96" />;
  if (!data)
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-danger-foreground">{error?.message ?? "Could not load the policy."}</p>
        <Button variant="outline" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  return <PolicyForm saved={data} />;
}

function PolicyForm({ saved }: { saved: Policy }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(saved);
  const dirty = (Object.keys(EMPTY) as (keyof Policy)[]).some((k) => form[k] !== saved[k]);
  const complete = Object.values(form).every((v) => v.trim());

  const save = useMutation({
    mutationFn: (body: Policy) => api<Policy>("/api/policies", { method: "PUT", body: JSON.stringify(body) }),
    onSuccess: (p) => {
      const next = { business_name: p.business_name, policy_text: p.policy_text, tone_guidelines: p.tone_guidelines };
      qc.setQueryData(["policy"], next);
      setForm(next);
      toast.success("Policy saved");
    },
    onError: (e) => toast.error(e.message),
  });

  // Warn before closing the tab, refreshing, or clicking another page link.
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("a[href]") && !window.confirm(WARNING)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const set = (key: keyof Policy, value: string) => setForm((f) => ({ ...f, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    save.mutate(form);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-semibold">Policies</h1>
      <Card>
        <CardContent className="space-y-4 pt-4">
          <label className="block space-y-1 text-sm font-medium">
            <span>Business name</span>
            <Input value={form.business_name} maxLength={200} onChange={(e) => set("business_name", e.target.value)} />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Policy text</span>
            <textarea className={AREA} rows={14} maxLength={20000} value={form.policy_text} onChange={(e) => set("policy_text", e.target.value)} />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Tone guidelines</span>
            <textarea className={AREA} rows={6} maxLength={5000} value={form.tone_guidelines} onChange={(e) => set("tone_guidelines", e.target.value)} />
          </label>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={!dirty || !complete || save.isPending}>
              {save.isPending ? "Saving..." : "Save"}
            </Button>
            {dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
