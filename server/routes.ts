import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTenantSchema, insertDeploymentSchema, supportedLanguages, unsupportedLanguages } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/tenants", async (req, res) => {
    const tenants = await storage.getTenants();
    res.json(tenants);
  });

  app.get("/api/tenants/:id", async (req, res) => {
    const tenant = await storage.getTenant(req.params.id);
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }
    res.json(tenant);
  });

  app.post("/api/tenants", async (req, res) => {
    try {
      const data = insertTenantSchema.parse(req.body);
      const tenant = await storage.createTenant(data);
      res.status(201).json(tenant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid tenant data", errors: error.errors });
      }
      throw error;
    }
  });

  app.patch("/api/tenants/:id", async (req, res) => {
    const tenant = await storage.updateTenant(req.params.id, req.body);
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found" });
    }
    res.json(tenant);
  });

  app.get("/api/deployments", async (req, res) => {
    const deployments = await storage.getDeployments();
    res.json(deployments);
  });

  app.post("/api/deployments", async (req, res) => {
    try {
      const data = insertDeploymentSchema.parse(req.body);
      const deployment = await storage.createDeployment(data);
      res.status(201).json(deployment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid deployment data", errors: error.errors });
      }
      throw error;
    }
  });

  app.post("/api/deployments/scan", async (req, res) => {
    const { gitUrl } = req.body;
    
    if (!gitUrl) {
      return res.status(400).json({ message: "Git URL is required" });
    }

    await new Promise(resolve => setTimeout(resolve, 2000));

    const lowerUrl = gitUrl.toLowerCase();
    let detectedLanguage = supportedLanguages[Math.floor(Math.random() * supportedLanguages.length)];
    let supported = true;

    if (lowerUrl.includes("php") || lowerUrl.includes("laravel") || lowerUrl.includes("wordpress")) {
      detectedLanguage = "PHP 8.2";
      supported = false;
    } else if (lowerUrl.includes("python") || lowerUrl.includes("django") || lowerUrl.includes("flask")) {
      detectedLanguage = "Python 3.11";
    } else if (lowerUrl.includes("node") || lowerUrl.includes("express") || lowerUrl.includes("next")) {
      detectedLanguage = "Node.js 20";
    } else if (lowerUrl.includes("go") || lowerUrl.includes("golang")) {
      detectedLanguage = "Go 1.21";
    } else if (lowerUrl.includes("rust")) {
      detectedLanguage = "Rust 1.75";
    } else if (lowerUrl.includes("docker")) {
      detectedLanguage = "Dockerfile";
    } else if (lowerUrl.includes("perl")) {
      detectedLanguage = "Perl 5.38";
      supported = false;
    }

    const commitHash = Math.random().toString(36).substring(2, 9);

    res.json({
      gitUrl,
      detectedLanguage,
      supported,
      commitHash,
      branch: "main",
    });
  });

  app.get("/api/metrics", async (req, res) => {
    const metrics = await storage.getMetrics();
    res.json({
      ...metrics,
      pods: 847,
      nodes: 12,
      uptime: "99.97%",
    });
  });

  app.get("/api/logs", async (req, res) => {
    const logs = await storage.getLogs();
    res.json(logs);
  });

  app.get("/api/cluster/status", async (req, res) => {
    res.json({
      status: "healthy",
      nodes: 12,
      pods: 847,
      uptime: "99.97%",
      requests: "4.2M",
      region: "us-east-1",
    });
  });

  return httpServer;
}
