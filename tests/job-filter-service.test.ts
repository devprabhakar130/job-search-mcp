import { describe, expect, it } from "vitest";
import { JobFilterService } from "../src/services/job-filter-service.js";
import { createJob } from "./test-helpers.js";

describe("JobFilterService", () => {
  it("removes invalid jobs", () => {
    const service = new JobFilterService(45);
    const result = service.filter([createJob(), createJob({ apply_url: "invalid" })], {
      query: "typescript"
    });

    expect(result).toHaveLength(1);
  });

  it("filters by requested location", () => {
    const service = new JobFilterService(45);
    const result = service.filter(
      [createJob({ location: "Remote" }), createJob({ location: "New York, NY" })],
      { query: "typescript", location: "remote" }
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.location).toBe("Remote");
  });
});
