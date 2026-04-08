#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

// Test 1: z.object({})
server.tool("test1", "Test 1", z.object({}), async () => ({ content: [{ type: "text", text: "OK" }] }));

// Test 2: { key: z.string() }
server.tool("test2", "Test 2", { key: z.string() }, async () => ({ content: [{ type: "text", text: "OK" }] }));

// Test 3: undefined
server.tool("test3", "Test 3", undefined, async () => ({ content: [{ type: "text", text: "OK" }] }));

// Test 4: null
server.tool("test4", "Test 4", null, async () => ({ content: [{ type: "text", text: "OK" }] }));

// Test 5: empty object {}
server.tool("test5", "Test 5", {}, async () => ({ content: [{ type: "text", text: "OK" }] }));

// Test 6: z.record(z.unknown())
server.tool("test6", "Test 6", z.record(z.unknown()), async () => ({ content: [{ type: "text", text: "OK" }] }));

// Now simulate MCP protocol
process.stdin.setEncoding('utf8');
let buffer = '';

process.stdin.on('data', (chunk) => {
  buffer += chunk;
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';

  for (const line of lines) {
    if (line.trim()) {
      try {
        const request = JSON.parse(line);
        console.error('Received:', request.method);

        if (request.method === 'initialize') {
          console.log(JSON.stringify({
            jsonrpc: "2.0",
            id: request.id,
            result: {
              protocolVersion: "2024-11-05",
              capabilities: { tools: { listChanged: true } },
              serverInfo: { name: "Test", version: "1.0.0" }
            }
          }));
        } else if (request.method === 'tools/list') {
          console.error('Listing tools...');
          // This should trigger the error
          const tools = server.listTools();
          console.log(JSON.stringify({
            jsonrpc: "2.0",
            id: request.id,
            result: { tools }
          }));
        }
      } catch (e) {
        console.error('Error processing request:', e.message);
      }
    }
  }
});