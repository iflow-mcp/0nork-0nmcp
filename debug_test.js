#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

// Test 1: Simple tool with zod schema
try {
  server.tool(
    "test_tool_1",
    "Test tool 1",
    {
      param1: z.string().describe("Test parameter"),
    },
    async ({ param1 }) => {
      return {
        content: [{ type: "text", text: `Hello ${param1}` }],
      };
    }
  );
  console.error("✓ Test tool 1 registered");
} catch (e) {
  console.error("✗ Test tool 1 failed:", e.message);
}

// Test 2: Tool with empty zod object
try {
  server.tool(
    "test_tool_2",
    "Test tool 2",
    z.object({}),
    async () => {
      return {
        content: [{ type: "text", text: "Hello" }],
      };
    }
  );
  console.error("✓ Test tool 2 registered");
} catch (e) {
  console.error("✗ Test tool 2 failed:", e.message);
}

// Test 3: Try to import and register a real tool
try {
  const { registerVaultTools } = await import("./vault/index.js");
  registerVaultTools(server, z);
  console.error("✓ Vault tools registered");
} catch (e) {
  console.error("✗ Vault tools failed:", e.message);
  console.error(e.stack);
}

const transport = new StdioServerTransport();
await server.connect(transport);