import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, Search, Filter, MoreHorizontal, TrendingUp, TrendingDown, ExternalLink, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Tenant } from "@shared/schema";

function StatusBadge({ status }: { status: string }) {
  const config = {
    healthy: { 
      dotClass: "status-healthy",
      label: "Healthy",
      textClass: "text-emerald-400",
    },
    warning: { 
      dotClass: "status-warning",
      label: "Warning",
      textClass: "text-amber-400",
    },
    critical: { 
      dotClass: "status-critical",
      label: "Critical",
      textClass: "text-red-400",
    },
  }[status] || { dotClass: "status-healthy", label: "Unknown", textClass: "text-gray-400" };

  return (
    <div className="flex items-center gap-2">
      <div className={`status-dot ${config.dotClass}`} />
      <span className={`text-xs font-medium ${config.textClass}`}>{config.label}</span>
    </div>
  );
}

function QuotaBar({ used, limit }: { used: number; limit: number }) {
  const percentage = (used / limit) * 100;
  const colorClass = percentage >= 90 
    ? "from-red-500 to-red-600" 
    : percentage >= 70 
      ? "from-amber-500 to-amber-600"
      : "from-cyan-500 to-purple-500";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="mono-data text-xs text-muted-foreground">{used}%</span>
        <span className="mono-data text-xs text-muted-foreground/60">of {limit}%</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div 
          className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function TenantAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map(n => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const colors = [
    "from-cyan-500 to-blue-600",
    "from-purple-500 to-pink-600",
    "from-emerald-500 to-teal-600",
    "from-amber-500 to-orange-600",
    "from-red-500 to-rose-600",
    "from-indigo-500 to-purple-600",
  ];
  
  const colorIndex = name.charCodeAt(0) % colors.length;

  return (
    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center`}>
      <span className="text-sm font-bold text-white">{initials}</span>
    </div>
  );
}

function StatsCard({ label, value, change, trend }: { 
  label: string; 
  value: string | number; 
  change?: string;
  trend?: "up" | "down";
}) {
  return (
    <div className="glass rounded-xl p-4 space-y-2">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <div className="flex items-end justify-between gap-2">
        <span className="mono-data text-2xl font-bold text-foreground">{value}</span>
        {change && (
          <div className={`flex items-center gap-1 text-xs ${trend === "up" ? "text-emerald-400" : "text-red-400"}`}>
            {trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span className="mono-data">{change}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="p-4 space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export default function Tenants() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: tenants = [], isLoading, error } = useQuery<Tenant[]>({
    queryKey: ["/api/tenants"],
  });

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || tenant.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalSpend = tenants.reduce((acc, t) => acc + t.monthlySpend, 0);
  const totalPods = tenants.reduce((acc, t) => acc + t.activePods, 0);
  const healthyCount = tenants.filter(t => t.status === "healthy").length;

  if (error) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]" data-testid="tenants-error">
        <Card className="glass border-white/10 p-8 text-center">
          <div className="text-red-400 mb-4">
            <Users className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">Failed to load tenants</h2>
          <p className="text-sm text-muted-foreground">Please check your connection and try again.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="tenants-page">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tenant Management</h1>
          <p className="text-sm text-muted-foreground">Monitor and manage platform tenants</p>
        </div>
        <Button 
          data-testid="button-add-tenant"
          className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold"
        >
          <Users className="w-4 h-4 mr-2" />
          Add Tenant
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="glass rounded-xl p-4">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-20" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatsCard label="Total Tenants" value={tenants.length} change="+2" trend="up" />
          <StatsCard label="Active Pods" value={totalPods} change="+18" trend="up" />
          <StatsCard label="Monthly Revenue" value={`$${totalSpend.toFixed(2)}`} change="+12%" trend="up" />
          <StatsCard label="Healthy Tenants" value={`${healthyCount}/${tenants.length}`} change="-1" trend="down" />
        </div>
      )}

      <Card className="glass border-white/10 overflow-visible">
        <CardHeader className="border-b border-white/5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600">
                <Users className="w-5 h-5 text-white" />
              </div>
              <CardTitle className="text-lg">Tenant Isolation View</CardTitle>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search tenants..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-tenants"
                  className="pl-9 w-64 bg-white/5 border-white/10"
                />
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="icon"
                    data-testid="button-filter"
                    className="border-white/10"
                  >
                    <Filter className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card border-white/10">
                  <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                    All Status
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("healthy")}>
                    <div className="status-dot status-healthy mr-2" />
                    Healthy
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("warning")}>
                    <div className="status-dot status-warning mr-2" />
                    Warning
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("critical")}>
                    <div className="status-dot status-critical mr-2" />
                    Critical
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="tenants-table">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left py-4 px-6 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    Tenant
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    Quota Used
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    Active Pods
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    Monthly Spend
                  </th>
                  <th className="text-right py-4 px-6 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTenants.map((tenant) => (
                  <tr 
                    key={tenant.id} 
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    data-testid={`row-tenant-${tenant.id}`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <TenantAvatar name={tenant.name} />
                        <div>
                          <p className="font-medium text-foreground">{tenant.name}</p>
                          <p className="text-xs text-muted-foreground">{tenant.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={tenant.status} />
                    </td>
                    <td className="py-4 px-6 w-40">
                      <QuotaBar used={tenant.quotaUsed} limit={tenant.quotaLimit} />
                    </td>
                    <td className="py-4 px-6">
                      <span className="mono-data text-sm text-foreground">{tenant.activePods}</span>
                      <span className="text-xs text-muted-foreground ml-1">pods</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="mono-data text-sm text-foreground">
                        ${tenant.monthlySpend.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          data-testid={`button-view-${tenant.id}`}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              data-testid={`button-actions-${tenant.id}`}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-white/10">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>Edit Quota</DropdownMenuItem>
                            <DropdownMenuItem>View Logs</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-400">Suspend Tenant</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredTenants.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">No tenants found</p>
              <p className="text-sm text-muted-foreground/70">Try adjusting your search or filter</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
