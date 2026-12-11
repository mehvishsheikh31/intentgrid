import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const TITLES: Record<string, string> = { "": "Overview", inbox: "Inbox", policies: "Policies", settings: "Settings" };

// Page titles plus keyboard shortcuts: Ctrl+K = search, G then I = Inbox.
export function useAppPolish() {
  const { pathname } = useLocation();

  useEffect(() => {
    const [, section, id] = pathname.split("/");
    const name = id ? `Ticket #${id}` : (TITLES[section] ?? "Page not found");
    document.title = `${name} | IntentGrid`;
  }, [pathname]);

  useEffect(() => {
    let gAt = 0;
    function onKey(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "k") {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('input[aria-label="Search tickets"]')?.focus();
        return;
      }
      const target = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || target.closest("input, textarea, select, [role=dialog]")) return;
      // Clicking the sidebar link keeps the unsaved-changes warning working.
      if (key === "i" && Date.now() - gAt < 1000) document.querySelector<HTMLAnchorElement>('a[href="/inbox"]')?.click();
      gAt = key === "g" ? Date.now() : 0;
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
