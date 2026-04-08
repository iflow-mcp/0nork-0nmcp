#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

// Test different schema types
server.tool("test1", "Test 1", z.object({}), async () => ({ content: [{ type: "text", text: "OK" }] }));
server.tool("test2", "Test 2", { key: z.string() }, async () => ({ content: [{ type: "text", text: "OK" }] }));
server.tool("test3", "Test 3", undefined, async () => ({ content: [{ type: "text", text: "OK" }] }));
server.tool("test4", "Test 4", null, async () => ({ content: [{ type: "text", text: "OK" }] }));
server.tool("test5", "Test 5", {}, async () => ({ content: [{ type: "text", text: "OK" }] }));
server.tool("test6", "Test 6", z.record(z.unknown()), async () => ({ content: [{ type: "text", text: "OK" }] }));

const transport = new StdioServerTransport();
await server.connect(transport);