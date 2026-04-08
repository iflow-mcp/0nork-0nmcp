#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

// Test different schema types
console.error("Testing different schema types...");

// Test 1: z.object({})
try {
  server.tool("test1", "Test 1", z.object({}), async () => ({ content: [{ type: "text", text: "OK" }] }));
  console.error("✓ z.object({}) works");
} catch (e) {
  console.error("✗ z.object({}) failed:", e.message);
}

// Test 2: { key: z.string() }
try {
  server.tool("test2", "Test 2", { key: z.string() }, async () => ({ content: [{ type: "text", text: "OK" }] }));
  console.error("✓ { key: z.string() } works");
} catch (e) {
  console.error("✗ { key: z.string() } failed:", e.message);
}

// Test 3: undefined (should fail)
try {
  server.tool("test3", "Test 3", undefined, async () => ({ content: [{ type: "text", text: "OK" }] }));
  console.error("✓ undefined works");
} catch (e) {
  console.error("✗ undefined failed:", e.message);
}

// Test 4: null (should fail)
try {
  server.tool("test4", "Test 4", null, async () => ({ content: [{ type: "text", text: "OK" }] }));
  console.error("✓ null works");
} catch (e) {
  console.error("✗ null failed:", e.message);
}

// Test 5: empty object {} (should fail)
try {
  server.tool("test5", "Test 5", {}, async () => ({ content: [{ type: "text", text: "OK" }] }));
  console.error("✓ {} works");
} catch (e) {
  console.error("✗ {} failed:", e.message);
}

console.error("All tests completed");