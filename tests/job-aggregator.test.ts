import { describe, expect, it } from "vitest";
import type { JobDeduplicator } from "../src/interfaces/job-deduplicator.js";
import type { JobFilter } from "../src/interfaces/job-filter.js";
import type { JobNormalizer } from "../src/interfaces/job-normalizer.js";
import type { JobRanker } from "../src/interfaces/job-ranker.js";
import type { Job, JobSearchCriteria } from "../src/models/job.js";
import { JobAggregator } from "../src/services/job-aggregator.js";
import { createJob, createTestLogger, TestJobProvider } from "./test-helpers.js";

class PassThroughNormalizer implements JobNormalizer {
  public normalize(_providerName: string, rawJobs: unknown[]): Job[] {
    return rawJobs.filter(isJob);
  }
}

class PassThroughDeduplicator implements JobDeduplicator {
  public deduplicate(jobs: Job[]): Job[] {
    return jobs;
  }
}

class PassThroughFilter implements JobFilter {
  public filter(jobs: Job[], _criteria: JobSearchCriteria): Job[] {
    return jobs;
  }
}

class PassThroughRanker implements JobRanker {
  public rank(jobs: Job[]): Job[] {
    return jobs;
  }
}

describe("JobAggregator", () => {
  it("returns partial results when a provider fails", async () => {
    const successJob = createJob();
    const aggregator = new JobAggregator(
      [
        new TestJobProvider("success", Promise.resolve([successJob])),
        new TestJobProvider("failure", Promise.reject(new Error("boom")))
      ],
      new PassThroughNormalizer(),
      new PassThroughDeduplicator(),
      new PassThroughFilter(),
      new PassThroughRanker(),
      20,
      createTestLogger()
    );

    const result = await aggregator.search("typescript");

    expect(result.jobs).toHaveLength(1);
    expect(result.metadata.provider_errors).toHaveLength(1);
    expect(result.metadata.total_raw_results).toBe(1);
  });

  it("limits returned jobs", async () => {
    const rawJobs = Array.from({ length: 25 }, (_, index) =>
      createJob({ apply_url: `https://example.com/jobs/${index}` })
    );
    const aggregator = new JobAggregator(
      [new TestJobProvider("success", Promise.resolve(rawJobs))],
      new PassThroughNormalizer(),
      new PassThroughDeduplicator(),
      new PassThroughFilter(),
      new PassThroughRanker(),
      20,
      createTestLogger()
    );

    const result = await aggregator.search("typescript");

    expect(result.jobs).toHaveLength(20);
    expect(result.metadata.total_returned).toBe(20);
  });
});

function isJob(value: unknown): value is Job {
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    "company" in value &&
    "location" in value &&
    "posted_date" in value &&
    "apply_url" in value &&
    "source" in value
  );
}
