import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Rocket, 
  Users, 
  Settings,
  Cloud,
  Activity,
} from "lucide-react";

const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Deploy",
    url: "/deploy",
    icon: Rocket,
  },
  {
    title: "Tenants",
    url: "/tenants",
    icon: Users,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="border-r border-white/5">
      <SidebarHeader className="p-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
              <Cloud className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-background status-healthy" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-foreground text-sm">NexusCloud</span>
            <span className="text-xs text-muted-foreground font-mono">v2.4.1</span>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      data-testid={`nav-${item.title.toLowerCase()}`}
                      className={`
                        relative group transition-all duration-200
                        ${isActive 
                          ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400" 
                          : "text-muted-foreground hover:text-foreground"
                        }
                      `}
                    >
                      <Link href={item.url}>
                        <item.icon className={`w-4 h-4 ${isActive ? "text-cyan-400" : ""}`} />
                        <span className="font-medium">{item.title}</span>
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-gradient-to-b from-cyan-400 to-purple-500 rounded-full" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <div className="px-3 py-4">
            <div className="glass rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-semibold text-foreground">Cluster Status</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Nodes</span>
                  <span className="mono-data text-xs text-cyan-400">12/12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Pods</span>
                  <span className="mono-data text-xs text-emerald-400">847</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Uptime</span>
                  <span className="mono-data text-xs text-purple-400">99.97%</span>
                </div>
              </div>
            </div>
          </div>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="p-4 border-t border-white/5">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              data-testid="nav-settings"
              className="text-muted-foreground hover:text-foreground"
            >
              <Link href="/settings">
                <Settings className="w-4 h-4" />
                <span className="font-medium">Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
