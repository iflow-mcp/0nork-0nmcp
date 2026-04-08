#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

console.error("Test 1: Using JSON string instead of record");
server.tool(
  "test1",
  "Test 1",
  {
    data: z.string().optional().describe("JSON string of data"),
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