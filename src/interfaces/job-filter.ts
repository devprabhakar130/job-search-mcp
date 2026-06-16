import type { Job, JobSearchCriteria } from "../models/job.js";

export interface JobFilter {
  filter(jobs: Job[], criteria: JobSearchCriteria): Job[];
}
