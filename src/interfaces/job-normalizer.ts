import type { Job } from "../models/job.js";

export interface JobNormalizer {
  normalize(providerName: string, rawJobs: unknown[]): Job[];
}
