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

console.error("Step 1: Registering basic tools...");

// Register basic tools from tools.js
server.tool(
  "execute",
  `Execute any task using connected services. The AI orchestrator automatically:
1. Parses your intent from natural language
2. Finds the best services to use
3. Creates an execution plan
4. Executes all necessary API calls
5. Returns results`,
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

server.tool(
  "list_services",
  "List all available services in the catalog with their capabilities and endpoints.",
  {
    category: z.string().optional().describe("Optional category filter (e.g., 'crm', 'communication', 'ai')"),
  },
  async ({ category }) => {
    const services = listServices(category);
    return {
      content: [{
        type: "text",
        text: JSON.stringify(services, null, 2),
      }],
    };
  }
);

server.tool(
  "get_service",
  "Get detailed information about a specific service including its endpoints and auth requirements.",
  {
    service_key: z.string().describe("Service key (e.g., 'stripe', 'slack', 'github')"),
  },
  async ({ service_key }) => {
    const service = getService(service_key);
    if (!service) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({ error: `Service '${service_key}' not found in catalog` }, null, 2),
        }],
      };
    }
    return {
      content: [{
        type: "text",
        text: JSON.stringify(service, null, 2),
      }],
    };
  }
);

server.tool(
  "run_workflow",
  "Execute a .0n workflow file. Workflows are declarative YAML/JSON files that define multi-step automation tasks.",
  {
    workflow_path: z.string().describe("Path to .0n workflow file"),
    inputs: z.record(z.any()).optional().describe("Optional input variables for the workflow"),
  },
  async ({ workflow_path, inputs }) => {
    const result = await workflowRunner.run(workflow_path, inputs || {});
    return {
      content: [{
        type: "text",
        text: JSON.stringify(result, null, 2),
      }],
    };
  }
);

server.tool(
  "list_workflows",
  "List all .0n workflow files deployed to ~/.0n/workflows/.",
  z.object({}),
  async () => {
    try {
      const workflows = workflowRunner.listWorkflows();
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            count: workflows.length,
            workflows,
          }, null, 2),
        }],
      };
    } catch (err) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({ error: err.message }, null, 2),
        }],
      };
    }
  }
);

console.error("Step 2: Registering Reddit tools...");

// Register Reddit tools
const { registerRedditTools } = await import("./reddit.js");
registerRedditTools(server, z, connections);

console.error("Step 3: Connecting to transport...");

const transport = new StdioServerTransport();
await server.connect(transport);