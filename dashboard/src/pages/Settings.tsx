import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { logout } from "@/lib/auth";

export default function Settings() {
  const navigate = useNavigate();
  const discord = useQuery({
    queryKey: ["discord-status"],
    queryFn: () => api<{ configured: boolean }>("/api/discord/status"),
  });
  const test = useMutation({
    mutationFn: () => api<{ sent: boolean }>("/api/discord/test", { method: "POST" }),
    onSuccess: () => toast.success("Test alert sent. Check Discord."),
    onError: (e) => toast.error(e.message),
  });

  const status = discord.isLoading
    ? "Checking..."
    : discord.isError
      ? "Could not check status"
      : discord.data?.configured
        ? "Configured"
        : "Not configured";

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Discord alerts</CardTitle>
          <CardDescription>Status: {status}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => test.mutate()} disabled={!discord.data?.configured || test.isPending}>
            {test.isPending ? "Sending..." : "Send test alert"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gmail</CardTitle>
          <CardDescription>Status: Not connected</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" disabled>Connect Gmail (Phase 7)</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Signed in as Owner</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            Log out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
