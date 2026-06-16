import { describe, expect, it } from "vitest";
import { JobDeduplicatorService } from "../src/services/job-deduplicator-service.js";
import { createJob } from "./test-helpers.js";

describe("JobDeduplicatorService", () => {
  it("deduplicates by canonical apply URL", () => {
    const service = new JobDeduplicatorService();
    const jobs = service.deduplicate([
      createJob({ apply_url: "https://example.com/jobs/1?utm_source=x" }),
      createJob({ apply_url: "https://example.com/jobs/1", title: "Duplicate" })
    ]);

    expect(jobs).toHaveLength(1);
  });

  it("deduplicates by title, company, and location when URL is not canonicalizable", () => {
    const service = new JobDeduplicatorService();
    const jobs = service.deduplicate([
      createJob({ apply_url: "not-a-url" }),
      createJob({ apply_url: "also-not-a-url", title: " senior  typescript engineer " })
    ]);

    expect(jobs).toHaveLength(1);
  });
});
