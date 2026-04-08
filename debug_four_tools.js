#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

console.error("Test 1: execute tool");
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

console.error("Test 2: list_services tool");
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

console.error("Test 3: get_service tool");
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

console.error("Test 4: run_workflow tool");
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

const transport = new StdioServerTransport();
await server.connect(transport);