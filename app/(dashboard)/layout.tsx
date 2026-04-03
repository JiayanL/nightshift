import { Sidebar } from "@/components/layout/sidebar";
import { Shell } from "@/components/layout/shell";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar />
        <Shell>{children}</Shell>
      </SidebarProvider>
    </TooltipProvider>
  );
}
