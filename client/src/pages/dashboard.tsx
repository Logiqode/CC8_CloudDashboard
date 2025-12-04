import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, Cpu, HardDrive, Network, Server, Zap, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import type { LogEntry, MetricPoint } from "@shared/schema";

function MetricCard({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  data, 
  color,
  secondaryValue,
  secondaryLabel,
}: { 
  title: string; 
  value: string; 
  unit: string; 
  icon: typeof Cpu; 
  data: MetricPoint[];
  color: string;
  secondaryValue?: string;
  secondaryLabel?: string;
}) {
  return (
    <Card className="glass border-white/10 overflow-visible">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg bg-gradient-to-br ${color}`}>
            <Icon className="w-4 h-4 text-white" />
          </div>
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        </div>
        {secondaryValue && (
          <div className="text-right">
            <span className="mono-data text-xs text-muted-foreground">{secondaryLabel}</span>
            <span className="mono-data text-sm text-foreground ml-1">{secondaryValue}</span>
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-baseline gap-1 mb-4">
          <span className="mono-data text-3xl font-bold text-foreground">{value}</span>
          <span className="mono-data text-sm text-muted-foreground">{unit}</span>
        </div>
        <div className="h-20">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color.includes("cyan") ? "#22d3ee" : "#c084fc"} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={color.includes("cyan") ? "#22d3ee" : "#c084fc"} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222 47% 8%)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
                }}
                labelStyle={{ color: "hsl(215 20% 65%)", fontFamily: "monospace", fontSize: "12px" }}
                itemStyle={{ color: "hsl(210 40% 98%)", fontFamily: "monospace" }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, title]}
                labelFormatter={(label) => new Date(label).toLocaleTimeString()}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={color.includes("cyan") ? "#22d3ee" : "#c084fc"}
                strokeWidth={2}
                fill={`url(#gradient-${title})`}
                style={{ filter: `drop-shadow(0 0 8px ${color.includes("cyan") ? "rgba(34,211,238,0.5)" : "rgba(192,132,252,0.5)"})` }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function LiveLogTerminal({ logs }: { logs: LogEntry[] }) {
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  const getLevelClass = (level: LogEntry["level"]) => {
    switch (level) {
      case "info": return "log-info";
      case "warn": return "log-warn";
      case "error": return "log-error";
      case "success": return "log-success";
      default: return "";
    }
  };

  const getLevelIcon = (level: LogEntry["level"]) => {
    switch (level) {
      case "info": return "INFO ";
      case "warn": return "WARN ";
      case "error": return "ERROR";
      case "success": return "OK   ";
      default: return "     ";
    }
  };

  return (
    <Card className="glass border-white/10 overflow-hidden">
      <CardHeader className="flex flex-row items-center gap-2 border-b border-white/5 py-3">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
        </div>
        <CardTitle className="text-sm font-medium text-muted-foreground flex-1">
          Live Cluster Logs
        </CardTitle>
        <div className="flex items-center gap-2">
          <div className="status-dot status-healthy animate-pulse" />
          <span className="mono-data text-xs text-emerald-400">streaming</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div 
          ref={terminalRef}
          className="h-64 overflow-y-auto bg-black/40 p-4 scrollbar-thin scrollbar-thumb-white/10"
          data-testid="log-terminal"
        >
          {logs.map((log) => (
            <div key={log.id} className="terminal-text flex gap-2 py-0.5 hover:bg-white/5 px-1 -mx-1 rounded">
              <span className="log-timestamp whitespace-nowrap">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
              <span className={`${getLevelClass(log.level)} font-semibold`}>
                [{getLevelIcon(log.level)}]
              </span>
              {log.source && (
                <span className="text-purple-400/70 whitespace-nowrap">
                  [{log.source}]
                </span>
              )}
              <span className="text-foreground/90">{log.message}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ClusterHealthCard({ data }: { data?: { status: string; nodes: number; pods: number; uptime: string; requests: string; region: string } }) {
  const nodes = data?.nodes || 12;
  const pods = data?.pods || 847;
  const uptime = data?.uptime || "99.97%";
  const requests = data?.requests || "4.2M";
  const region = data?.region || "us-east-1";
  const status = data?.status || "healthy";

  return (
    <Card className="glass border-white/10 gradient-border overflow-visible">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600">
              <Server className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold">Cluster Health</CardTitle>
              <p className="text-sm text-muted-foreground">{region} production</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`status-dot ${status === "healthy" ? "status-healthy" : status === "warning" ? "status-warning" : "status-critical"}`} />
            <span className={`text-sm font-medium ${status === "healthy" ? "text-emerald-400" : status === "warning" ? "text-amber-400" : "text-red-400"}`}>
              {status === "healthy" ? "All Systems Operational" : status === "warning" ? "Degraded Performance" : "Critical Issues"}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-4 gap-6">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Nodes</p>
            <p className="mono-data text-2xl font-bold text-foreground">{nodes}</p>
            <p className="mono-data text-xs text-emerald-400">+2 this week</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Pods</p>
            <p className="mono-data text-2xl font-bold text-foreground">{pods}</p>
            <p className="mono-data text-xs text-cyan-400">94% utilized</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Uptime</p>
            <p className="mono-data text-2xl font-bold text-foreground">{uptime}</p>
            <p className="mono-data text-xs text-purple-400">30 day avg</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Requests</p>
            <p className="mono-data text-2xl font-bold text-foreground">{requests}</p>
            <p className="mono-data text-xs text-amber-400">/hour peak</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MetricsSkeleton() {
  return (
    <Card className="glass border-white/10">
      <CardHeader className="flex flex-row items-center gap-2 pb-2">
        <Skeleton className="w-10 h-10 rounded-lg" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="pt-0">
        <Skeleton className="h-8 w-20 mb-4" />
        <Skeleton className="h-20 w-full" />
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: metricsData, isLoading: metricsLoading, error: metricsError } = useQuery<{
    cpu: MetricPoint[];
    memory: MetricPoint[];
    network: MetricPoint[];
    pods: number;
    nodes: number;
    uptime: string;
  }>({
    queryKey: ["/api/metrics"],
    refetchInterval: 2000,
  });

  const { data: logsData, isLoading: logsLoading, error: logsError } = useQuery<LogEntry[]>({
    queryKey: ["/api/logs"],
    refetchInterval: 3000,
  });

  const { data: clusterData } = useQuery<{
    status: string;
    nodes: number;
    pods: number;
    uptime: string;
    requests: string;
    region: string;
  }>({
    queryKey: ["/api/cluster/status"],
    refetchInterval: 10000,
  });

  const cpuData = metricsData?.cpu || [];
  const memoryData = metricsData?.memory || [];
  const networkData = metricsData?.network || [];
  const logs = logsData || [];

  const currentCpu = cpuData[cpuData.length - 1]?.value.toFixed(1) || "0";
  const currentMemory = memoryData[memoryData.length - 1]?.value.toFixed(1) || "0";
  const currentNetwork = networkData[networkData.length - 1]?.value.toFixed(1) || "0";

  if (metricsError || logsError) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]" data-testid="dashboard-error">
        <Card className="glass border-white/10 p-8 text-center">
          <div className="text-red-400 mb-4">
            <Server className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">Failed to load metrics</h2>
          <p className="text-sm text-muted-foreground">Please check your connection and try again.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="dashboard-page">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Monitor your cloud infrastructure in real-time</p>
        </div>
        <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-full">
          <Zap className="w-4 h-4 text-cyan-400" />
          <span className="mono-data text-xs text-muted-foreground">Last sync:</span>
          <span className="mono-data text-xs text-cyan-400">{new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      <ClusterHealthCard data={clusterData} />

      {metricsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricsSkeleton />
          <MetricsSkeleton />
          <MetricsSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard
            title="CPU Usage"
            value={currentCpu}
            unit="%"
            icon={Cpu}
            data={cpuData}
            color="from-cyan-500 to-cyan-600"
            secondaryValue={String(clusterData?.nodes || 12)}
            secondaryLabel="cores"
          />
          <MetricCard
            title="Memory"
            value={currentMemory}
            unit="%"
            icon={HardDrive}
            data={memoryData}
            color="from-purple-500 to-purple-600"
            secondaryValue="256GB"
            secondaryLabel="total"
          />
          <MetricCard
            title="Network I/O"
            value={currentNetwork}
            unit="Gbps"
            icon={Network}
            data={networkData}
            color="from-cyan-500 to-purple-500"
            secondaryValue="10Gbps"
            secondaryLabel="max"
          />
        </div>
      )}

      {logsLoading ? (
        <Card className="glass border-white/10">
          <CardHeader className="border-b border-white/5 py-3">
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <LiveLogTerminal logs={logs} />
      )}
    </div>
  );
}
