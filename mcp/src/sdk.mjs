// Keep SDK resolution inside this package. The app builds without installing MCP dependencies.
export { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
export { createMcpHandler } from "agents/mcp/server";
export { z } from "zod";
