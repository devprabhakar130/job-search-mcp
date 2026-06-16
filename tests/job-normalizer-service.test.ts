import { describe, expect, it } from "vitest";
import { JobNormalizerService } from "../src/services/job-normalizer-service.js";
import { AdzunaNormalizer } from "../src/services/normalization/adzuna-normalizer.js";
import { createTestLogger } from "./test-helpers.js";

describe("JobNormalizerService", () => {
  it("normalizes Adzuna jobs", () => {
    const service = new JobNormalizerService([new AdzunaNormalizer()], createTestLogger());
    const jobs = service.normalize("adzuna", [
      {
        title: "TypeScript Engineer",
        company: { display_name: "Example Inc" },
        location: { display_name: "Remote" },
        created: new Date().toISOString(),
        redirect_url: "https://example.com/apply?utm_source=test"
      }
    ]);

    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.source).toBe("adzuna");
    expect(jobs[0]?.apply_url).toBe("https://example.com/apply");
  });
});
