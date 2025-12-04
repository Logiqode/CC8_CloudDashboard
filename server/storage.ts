import { type User, type InsertUser, type Tenant, type InsertTenant, type Deployment, type InsertDeployment, type LogEntry, type MetricPoint } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTenants(): Promise<Tenant[]>;
  getTenant(id: string): Promise<Tenant | undefined>;
  createTenant(tenant: InsertTenant): Promise<Tenant>;
  updateTenant(id: string, data: Partial<Tenant>): Promise<Tenant | undefined>;
  
  getDeployments(): Promise<Deployment[]>;
  getDeployment(id: string): Promise<Deployment | undefined>;
  createDeployment(deployment: InsertDeployment): Promise<Deployment>;
  updateDeployment(id: string, data: Partial<Deployment>): Promise<Deployment | undefined>;
  
  getMetrics(): Promise<{ cpu: MetricPoint[]; memory: MetricPoint[]; network: MetricPoint[] }>;
  getLogs(): Promise<LogEntry[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tenants: Map<string, Tenant>;
  private deployments: Map<string, Deployment>;
  private logs: LogEntry[];
  private metricsHistory: { cpu: MetricPoint[]; memory: MetricPoint[]; network: MetricPoint[] };

  constructor() {
    this.users = new Map();
    this.tenants = new Map();
    this.deployments = new Map();
    this.logs = [];
    this.metricsHistory = { cpu: [], memory: [], network: [] };
    
    this.initializeMockData();
  }

  private initializeMockData() {
    const mockTenants: Tenant[] = [
      { id: "t1", name: "Acme Corporation", email: "admin@acme.com", quotaUsed: 78, quotaLimit: 100, activePods: 24, monthlySpend: 1247.50, status: "healthy", avatar: null },
      { id: "t2", name: "TechStart Inc", email: "ops@techstart.io", quotaUsed: 45, quotaLimit: 100, activePods: 12, monthlySpend: 567.25, status: "healthy", avatar: null },
      { id: "t3", name: "DataFlow Systems", email: "cloud@dataflow.dev", quotaUsed: 92, quotaLimit: 100, activePods: 38, monthlySpend: 2890.00, status: "warning", avatar: null },
      { id: "t4", name: "CloudNine Labs", email: "infra@cloudnine.co", quotaUsed: 34, quotaLimit: 100, activePods: 8, monthlySpend: 234.75, status: "healthy", avatar: null },
      { id: "t5", name: "Quantum Services", email: "admin@quantum.services", quotaUsed: 99, quotaLimit: 100, activePods: 67, monthlySpend: 4521.00, status: "critical", avatar: null },
      { id: "t6", name: "NeoTech Solutions", email: "platform@neotech.io", quotaUsed: 56, quotaLimit: 100, activePods: 19, monthlySpend: 892.30, status: "healthy", avatar: null },
      { id: "t7", name: "ByteForge Ltd", email: "devops@byteforge.com", quotaUsed: 71, quotaLimit: 100, activePods: 28, monthlySpend: 1567.80, status: "healthy", avatar: null },
      { id: "t8", name: "Stellar Computing", email: "cloud@stellar.dev", quotaUsed: 88, quotaLimit: 100, activePods: 45, monthlySpend: 3245.50, status: "warning", avatar: null },
    ];
    
    mockTenants.forEach(t => this.tenants.set(t.id, t));
    
    this.generateMetrics();
    this.generateLogs();
  }

  private generateMetrics() {
    const now = Date.now();
    const generatePoints = (baseValue: number, variance: number): MetricPoint[] => {
      return Array.from({ length: 20 }, (_, i) => ({
        timestamp: new Date(now - (20 - i - 1) * 5000).toISOString(),
        value: Math.max(0, Math.min(100, baseValue + (Math.random() - 0.5) * variance)),
      }));
    };
    
    this.metricsHistory = {
      cpu: generatePoints(65, 30),
      memory: generatePoints(72, 20),
      network: generatePoints(45, 40),
    };
  }

  private generateLogs() {
    const messages = [
      { level: "info" as const, message: "Pod nginx-deployment-7d8f4b5c9-xkz2p started successfully", source: "kubelet" },
      { level: "success" as const, message: "Deployment rollout completed: api-gateway", source: "deployment-controller" },
      { level: "warn" as const, message: "High memory usage detected on node worker-03", source: "metrics-server" },
      { level: "info" as const, message: "Scaling replica set: frontend-rs to 5 pods", source: "hpa-controller" },
      { level: "error" as const, message: "Failed health check: database-primary (timeout after 30s)", source: "health-checker" },
      { level: "info" as const, message: "Certificate renewed: *.nexuscloud.io (expires: 2025-03-04)", source: "cert-manager" },
      { level: "success" as const, message: "Ingress rule applied: /api/* -> backend-service:8080", source: "ingress-controller" },
      { level: "info" as const, message: "Node worker-07 joined cluster successfully", source: "node-controller" },
      { level: "warn" as const, message: "Rate limit threshold reached: 10000 req/min on api-gateway", source: "rate-limiter" },
      { level: "info" as const, message: "Backup completed: etcd-snapshot-2024120412 (256MB)", source: "backup-service" },
    ];
    
    this.logs = messages.map((msg, i) => ({
      id: `log-${i}`,
      timestamp: new Date(Date.now() - i * 3000).toISOString(),
      ...msg,
    }));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getTenants(): Promise<Tenant[]> {
    return Array.from(this.tenants.values());
  }

  async getTenant(id: string): Promise<Tenant | undefined> {
    return this.tenants.get(id);
  }

  async createTenant(tenant: InsertTenant): Promise<Tenant> {
    const id = randomUUID();
    const newTenant: Tenant = { ...tenant, id };
    this.tenants.set(id, newTenant);
    return newTenant;
  }

  async updateTenant(id: string, data: Partial<Tenant>): Promise<Tenant | undefined> {
    const tenant = this.tenants.get(id);
    if (!tenant) return undefined;
    const updated = { ...tenant, ...data };
    this.tenants.set(id, updated);
    return updated;
  }

  async getDeployments(): Promise<Deployment[]> {
    return Array.from(this.deployments.values());
  }

  async getDeployment(id: string): Promise<Deployment | undefined> {
    return this.deployments.get(id);
  }

  async createDeployment(deployment: InsertDeployment): Promise<Deployment> {
    const id = randomUUID();
    const newDeployment: Deployment = { ...deployment, id };
    this.deployments.set(id, newDeployment);
    return newDeployment;
  }

  async updateDeployment(id: string, data: Partial<Deployment>): Promise<Deployment | undefined> {
    const deployment = this.deployments.get(id);
    if (!deployment) return undefined;
    const updated = { ...deployment, ...data };
    this.deployments.set(id, updated);
    return updated;
  }

  async getMetrics(): Promise<{ cpu: MetricPoint[]; memory: MetricPoint[]; network: MetricPoint[] }> {
    const addNewPoint = (data: MetricPoint[]): MetricPoint[] => {
      const lastValue = data[data.length - 1]?.value || 50;
      const newPoint: MetricPoint = {
        timestamp: new Date().toISOString(),
        value: Math.max(0, Math.min(100, lastValue + (Math.random() - 0.5) * 15)),
      };
      return [...data.slice(1), newPoint];
    };

    this.metricsHistory = {
      cpu: addNewPoint(this.metricsHistory.cpu),
      memory: addNewPoint(this.metricsHistory.memory),
      network: addNewPoint(this.metricsHistory.network),
    };

    return this.metricsHistory;
  }

  async getLogs(): Promise<LogEntry[]> {
    const messages = [
      { level: "info" as const, message: "Pod nginx-deployment-7d8f4b5c9-xkz2p started successfully", source: "kubelet" },
      { level: "success" as const, message: "Deployment rollout completed: api-gateway", source: "deployment-controller" },
      { level: "warn" as const, message: "High memory usage detected on node worker-03", source: "metrics-server" },
      { level: "info" as const, message: "Scaling replica set: frontend-rs to 5 pods", source: "hpa-controller" },
      { level: "error" as const, message: "Failed health check: database-primary (timeout after 30s)", source: "health-checker" },
    ];
    
    const randomMsg = messages[Math.floor(Math.random() * messages.length)];
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...randomMsg,
    };
    
    this.logs = [...this.logs.slice(-15), newLog];
    return this.logs;
  }
}

export const storage = new MemStorage();
