import { describe, expect, it } from "vitest";
import { JobRankerService } from "../src/services/job-ranker-service.js";
import { createJob } from "./test-helpers.js";

describe("JobRankerService", () => {
  it("ranks title query matches above weak matches", () => {
    const service = new JobRankerService();
    const ranked = service.rank(
      [
        createJob({ title: "Backend Engineer", apply_url: "https://example.com/jobs/1" }),
        createJob({ title: "TypeScript Engineer", apply_url: "https://example.com/jobs/2" })
      ],
      "typescript engineer"
    );

    expect(ranked[0]?.title).toBe("TypeScript Engineer");
  });
});
