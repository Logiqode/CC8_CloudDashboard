import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const tenants = pgTable("tenants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  quotaUsed: integer("quota_used").notNull().default(0),
  quotaLimit: integer("quota_limit").notNull().default(100),
  activePods: integer("active_pods").notNull().default(0),
  monthlySpend: real("monthly_spend").notNull().default(0),
  status: text("status").notNull().default("healthy"),
  avatar: text("avatar"),
});

export const insertTenantSchema = createInsertSchema(tenants).omit({ id: true });
export type InsertTenant = z.infer<typeof insertTenantSchema>;
export type Tenant = typeof tenants.$inferSelect;

export const deployments = pgTable("deployments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gitUrl: text("git_url").notNull(),
  detectedLanguage: text("detected_language"),
  status: text("status").notNull().default("pending"),
  commitHash: text("commit_hash"),
  branch: text("branch").default("main"),
  error: text("error"),
});

export const insertDeploymentSchema = createInsertSchema(deployments).omit({ id: true });
export type InsertDeployment = z.infer<typeof insertDeploymentSchema>;
export type Deployment = typeof deployments.$inferSelect;

export const supportedLanguages = [
  "Python 3.9",
  "Python 3.10", 
  "Python 3.11",
  "Node.js 18",
  "Node.js 20",
  "Go 1.21",
  "Rust 1.75",
  "Dockerfile",
  "Java 17",
  "Ruby 3.2",
] as const;

export const unsupportedLanguages = [
  "PHP",
  "Perl",
  "COBOL",
  "Fortran",
] as const;

export type LogLevel = "info" | "warn" | "error" | "success";

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
  source?: string;
}

export interface MetricPoint {
  timestamp: string;
  value: number;
}

export interface ClusterMetrics {
  cpu: MetricPoint[];
  memory: MetricPoint[];
  network: MetricPoint[];
  pods: number;
  nodes: number;
  uptime: string;
}

export type WizardStep = "input" | "scanning" | "detected" | "error" | "deploying" | "complete";
