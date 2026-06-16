import type { Job } from "../models/job.js";

export interface JobRanker {
  rank(jobs: Job[], query: string): Job[];
}
