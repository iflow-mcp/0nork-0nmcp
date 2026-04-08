#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ConnectionManager } from "./connections.js";
import { Orchestrator } from "./orchestrator.js";
import { WorkflowRunner } from "./workflow.js";
import { CapabilityProxy } from "./capability-proxy.js";
import { SERVICE_CATALOG } from "./catalog.js";
import { unsealedCache } from "./vault/cache.js";

const connections = new ConnectionManager();
connections._vaultCache = unsealedCache;
const proxy = new CapabilityProxy(connections, SERVICE_CATALOG);
const orchestrator = new Orchestrator(connections, proxy);
const workflowRunner = new WorkflowRunner(connections, proxy);

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

// Test registerAllTools
try {
  const { registerAllTools } = await import("./tools.js");
  registerAllTools(server, connections, orchestrator, workflowRunner, proxy);
  console.error("✓ registerAllTools succeeded");
} catch (e) {
  console.error("✗ registerAllTools failed:", e.message);
  console.error(e.stack);
}

// Test registerCrmTools
try {
  const { registerCrmTools } = await import("./crm/index.js");
  registerCrmTools(server, z, proxy);
  console.error("✓ registerCrmTools succeeded");
} catch (e) {
  console.error("✗ registerCrmTools failed:", e.message);
  console.error(e.stack);
}

const transport = new StdioServerTransport();
await server.connect(transport);