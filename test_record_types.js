#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

console.error("Test 1: z.record(z.unknown())");
server.tool(
  "test1",
  "Test 1",
  {
    data: z.record(z.unknown()).optional().describe("Test data"),
  },
  async ({ data }) => {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ data }, null, 2),
      }],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);