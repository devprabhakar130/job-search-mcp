import type { JobFilter } from "../interfaces/job-filter.js";
import type { Job, JobSearchCriteria } from "../models/job.js";
import { ageInDays, isValidIsoDate } from "../utils/date-utils.js";
import { hasText, normalizeText } from "../utils/string-utils.js";
import { isValidHttpUrl } from "../utils/url-utils.js";

export class JobFilterService implements JobFilter {
  public constructor(private readonly staleJobMaxAgeDays: number) {}

  public filter(jobs: Job[], criteria: JobSearchCriteria): Job[] {
    return jobs.filter((job) => this.isValid(job) && this.matchesCriteria(job, criteria));
  }

  private isValid(job: Job): boolean {
    const age = ageInDays(job.posted_date);
    return (
      hasText(job.title) &&
      hasText(job.company) &&
      hasText(job.location) &&
      hasText(job.source) &&
      isValidIsoDate(job.posted_date) &&
      isValidHttpUrl(job.apply_url) &&
      age !== undefined &&
      age >= 0 &&
      age <= this.staleJobMaxAgeDays
    );
  }

  private matchesCriteria(job: Job, criteria: JobSearchCriteria): boolean {
    if (criteria.location === undefined || criteria.location.trim().length === 0) {
      return true;
    }

    const requested = normalizeText(criteria.location);
    if (requested === "remote") {
      return normalizeText(job.location).includes("remote");
    }

    return normalizeText(job.location).includes(requested);
  }
}
