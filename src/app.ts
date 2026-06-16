import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { AppConfig } from "./config/config.js";
import { createLogger } from "./logging/logger.js";
import { registerSearchJobsTool } from "./mcp/search-jobs-tool.js";
import { createProviders } from "./providers/provider-factory.js";
import { JobAggregator } from "./services/job-aggregator.js";
import { JobDeduplicatorService } from "./services/job-deduplicator-service.js";
import { JobFilterService } from "./services/job-filter-service.js";
import { JobNormalizerService } from "./services/job-normalizer-service.js";
import { JobRankerService } from "./services/job-ranker-service.js";
import { AdzunaNormalizer } from "./services/normalization/adzuna-normalizer.js";
import { JSearchNormalizer } from "./services/normalization/jsearch-normalizer.js";

export function createMcpServer(config: AppConfig): McpServer {
  const logger = createLogger(config.logLevel);
  const providers = createProviders(config);
  const normalizer = new JobNormalizerService([new AdzunaNormalizer(), new JSearchNormalizer()], logger);
  const deduplicator = new JobDeduplicatorService();
  const filter = new JobFilterService(config.staleJobMaxAgeDays);
  const ranker = new JobRankerService();
  const aggregator = new JobAggregator(
    providers,
    normalizer,
    deduplicator,
    filter,
    ranker,
    config.maxReturnedJobs,
    logger
  );

  const server = new McpServer({
    name: "job-search-mcp",
    version: "1.0.0"
  });

  registerSearchJobsTool(server, aggregator);
  return server;
}
