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

// Test only execute tool
try {
  server.tool(
    "execute",
    "Execute any task using connected services.",
    {
      task: z.string().describe("Natural language description of what you want to accomplish"),
    },
    async ({ task }) => {
      const result = await orchestrator.execute(task);
      if (result.success) {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              status: "completed",
              result: result.data,
            }, null, 2),
          }],
        };
      } else {
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              status: "failed",
              error: result.error,
            }, null, 2),
          }],
        };
      }
    }
  );
  console.error("✓ execute tool registered");
} catch (e) {
  console.error("✗ execute tool failed:", e.message);
  console.error(e.stack);
}

const transport = new StdioServerTransport();
await server.connect(transport);