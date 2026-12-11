import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useAppPolish } from "@/hooks/useAppPolish";
import { ColdStartBanner } from "./ColdStartBanner";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  useAppPolish();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar collapsed={collapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onToggleSidebar={() => setCollapsed((c) => !c)} />
        <ColdStartBanner />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1280px] p-4 md:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
