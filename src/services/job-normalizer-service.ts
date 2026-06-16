import type { Logger } from "pino";
import type { JobNormalizer } from "../interfaces/job-normalizer.js";
import type { Job } from "../models/job.js";
import type { ProviderJobNormalizer } from "./normalization/provider-job-normalizer.js";

export class JobNormalizerService implements JobNormalizer {
  private readonly normalizers: ReadonlyMap<string, ProviderJobNormalizer>;

  public constructor(
    normalizers: ProviderJobNormalizer[],
    private readonly logger: Logger
  ) {
    this.normalizers = new Map(normalizers.map((normalizer) => [normalizer.providerName, normalizer]));
  }

  public normalize(providerName: string, rawJobs: unknown[]): Job[] {
    const normalizer = this.normalizers.get(providerName);
    if (normalizer === undefined) {
      this.logger.warn({ provider: providerName }, "job_search.normalizer.missing");
      return [];
    }

    const jobs: Job[] = [];
    let dropped = 0;

    for (const rawJob of rawJobs) {
      const normalized = normalizer.normalizeOne(rawJob);
      if (normalized === undefined) {
        dropped += 1;
      } else {
        jobs.push(normalized);
      }
    }

    this.logger.info(
      { provider: providerName, rawCount: rawJobs.length, normalizedCount: jobs.length, dropped },
      "job_search.normalization.completed"
    );

    return jobs;
  }
}
