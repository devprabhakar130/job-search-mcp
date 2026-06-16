import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { JobAggregator } from "../services/job-aggregator.js";
import { searchJobsInputSchema, searchJobsResponseSchema } from "./search-jobs-schemas.js";

export function registerSearchJobsTool(server: McpServer, aggregator: JobAggregator): void {
  server.registerTool(
    "search_jobs",
    {
      title: "Search Jobs",
      description: "Fetch, normalize, deduplicate, filter, rank, and return the top job results.",
      inputSchema: searchJobsInputSchema.shape
    },
    async (input) => {
      const parsedInput = searchJobsInputSchema.parse(input);
      const result = await aggregator.search(parsedInput.query, parsedInput.location);
      const parsedResult = searchJobsResponseSchema.parse(result);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(parsedResult)
          }
        ]
      };
    }
  );
}
