import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config/config.js";
import { createMcpServer } from "./app.js";

const config = loadConfig();
const server = createMcpServer(config);
const transport = new StdioServerTransport();

await server.connect(transport);
