#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { registerRedditTools } from "./reddit.js";

// Mock connections object
const mockConnections = {
  getCredentials: (service) => null
};

const server = new McpServer({
  name: "Test",
  version: "1.0.0",
});

console.error("Registering Reddit tools with mock connections...");

try {
  registerRedditTools(server, z, mockConnections);
  console.error("✓ Reddit tools registered successfully");
} catch (e) {
  console.error("✗ Reddit tools registration failed:", e.message);
  console.error(e.stack);
}

const transport = new StdioServerTransport();
await server.connect(transport);