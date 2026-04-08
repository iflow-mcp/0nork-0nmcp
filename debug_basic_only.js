#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

console.error("Registering basic tools...");

server.tool(
  "execute",
  "Execute any task using connected services.",
  {
    task: z.string().describe("Natural language description of what you want to accomplish"),
  },
  async ({ task }) => {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ status: "completed", task }, null, 2),
      }],
    };
  }
);

server.tool(
  "list_services",
  "List all available services in the catalog.",
  {
    category: z.string().optional().describe("Optional category filter"),
  },
  async ({ category }) => {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ category, services: [] }, null, 2),
      }],
    };
  }
);

server.tool(
  "get_service",
  "Get detailed information about a specific service.",
  {
    service_key: z.string().describe("Service key"),
  },
  async ({ service_key }) => {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ service_key }, null, 2),
      }],
    };
  }
);

server.tool(
  "run_workflow",
  "Execute a .0n workflow file.",
  {
    workflow_path: z.string().describe("Path to .0n workflow file"),
    inputs: z.record(z.any()).optional().describe("Optional input variables"),
  },
  async ({ workflow_path, inputs }) => {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ workflow_path, inputs }, null, 2),
      }],
    };
  }
);

server.tool(
  "list_workflows",
  "List all .0n workflow files deployed to ~/.0n/workflows/.",
  z.object({}),
  async () => {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ count: 0, workflows: [] }, null, 2),
      }],
    };
  }
);

console.error("Connecting to transport...");

const transport = new StdioServerTransport();
await server.connect(transport);