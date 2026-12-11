import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { useEffect, useState } from "react";

// Shown when a request takes more than 4 seconds (free server waking up).
export function ColdStartBanner() {
  const busy = useIsFetching() + useIsMutating() > 0;
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!busy) {
      setSlow(false);
      return;
    }
    const id = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(id);
  }, [busy]);

  if (!slow) return null;
  return (
    <p role="status" className="border-b bg-warning-soft px-4 py-2 text-sm text-warning-foreground">
      Server waking up, please wait. This can take about a minute.
    </p>
  );
}
