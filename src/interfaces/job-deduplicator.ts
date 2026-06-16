import type { Job } from "../models/job.js";

export interface JobDeduplicator {
  deduplicate(jobs: Job[]): Job[];
}
