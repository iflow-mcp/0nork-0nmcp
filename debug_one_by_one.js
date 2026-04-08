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

const transport = new StdioServerTransport();
await server.connect(transport);