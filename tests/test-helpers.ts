import pino from "pino";
import type { JobProvider } from "../src/interfaces/job-provider.js";
import type { Job } from "../src/models/job.js";

export function createTestLogger() {
  return pino({ enabled: false });
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior TypeScript Engineer",
    company: "Example Inc",
    location: "Remote",
    posted_date: todayIsoDate(),
    apply_url: "https://example.com/jobs/1",
    source: "test",
    ...overrides
  };
}

export class TestJobProvider implements JobProvider {
  public constructor(
    public readonly name: string,
    private readonly result: Promise<unknown[]>
  ) {}

  public searchJobs(): Promise<unknown[]> {
    return this.result;
  }
}
