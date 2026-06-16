import type { Logger } from "pino";
import { AppError } from "../errors/app-error.js";
import type { JobDeduplicator } from "../interfaces/job-deduplicator.js";
import type { JobFilter } from "../interfaces/job-filter.js";
import type { JobNormalizer } from "../interfaces/job-normalizer.js";
import type { JobProvider } from "../interfaces/job-provider.js";
import type { JobRanker } from "../interfaces/job-ranker.js";
import type { AggregatedJobResult, ProviderErrorSummary } from "../models/job.js";

interface ProviderSuccess {
  provider: string;
  jobs: unknown[];
}

export class JobAggregator {
  public constructor(
    private readonly providers: JobProvider[],
    private readonly normalizer: JobNormalizer,
    private readonly deduplicator: JobDeduplicator,
    private readonly filter: JobFilter,
    private readonly ranker: JobRanker,
    private readonly maxReturnedJobs: number,
    private readonly logger: Logger
  ) {}

  public async search(query: string, location?: string): Promise<AggregatedJobResult> {
    const settled = await Promise.allSettled(
      this.providers.map(async (provider): Promise<ProviderSuccess> => {
        const jobs = await provider.searchJobs(query, location);
        return { provider: provider.name, jobs };
      })
    );

    const successes: ProviderSuccess[] = [];
    const providerErrors: ProviderErrorSummary[] = [];

    for (const result of settled) {
      if (result.status === "fulfilled") {
        successes.push(result.value);
      } else {
        providerErrors.push(toProviderErrorSummary(result.reason));
      }
    }

    const rawCount = successes.reduce(
      (sum, success) => sum + success.jobs.length,
      0
    );

    const normalized = successes.flatMap((success) =>
      this.normalizer.normalize(success.provider, success.jobs)
    );

    const deduplicated = this.deduplicator.deduplicate(normalized);
    const criteria = location === undefined ? { query } : { query, location };
    const filtered = this.filter.filter(deduplicated, criteria);
    const ranked = this.ranker.rank(filtered, query);
    const jobs = ranked.slice(0, this.maxReturnedJobs);

    return {
      jobs,
      metadata: {
        total_raw_results: rawCount,
        total_normalized_results: normalized.length,
        total_deduplicated_results: deduplicated.length,
        total_filtered_results: filtered.length,
        total_returned: jobs.length,
        providers_queried: this.providers.map(
          (provider) => provider.name
        ),
        provider_errors: providerErrors
      }
    };
  }
}

function toProviderErrorSummary(reason: unknown): ProviderErrorSummary {
  if (reason instanceof AppError) {
    const provider =
      "provider" in reason && typeof reason.provider === "string"
        ? reason.provider
        : "unknown";

    return {
      provider,
      error_type: reason.code,
      message: reason.message
    };
  }

  if (reason instanceof Error) {
    return {
      provider: "unknown",
      error_type: reason.name,
      message: reason.message
    };
  }

  return {
    provider: "unknown",
    error_type: "UNKNOWN_ERROR",
    message: "Unknown provider failure"
  };
}