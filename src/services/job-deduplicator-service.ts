import type { JobDeduplicator } from "../interfaces/job-deduplicator.js";
import type { Job } from "../models/job.js";
import { ageInDays } from "../utils/date-utils.js";
import { normalizeText } from "../utils/string-utils.js";
import { canonicalUrl } from "../utils/url-utils.js";

export class JobDeduplicatorService implements JobDeduplicator {
  public deduplicate(jobs: Job[]): Job[] {
    const byKey = new Map<string, Job>();

    for (const job of jobs) {
      const key = buildDedupeKey(job);
      const existing = byKey.get(key);

      if (existing === undefined || isFresher(job, existing)) {
        byKey.set(key, job);
      }
    }

    return Array.from(byKey.values());
  }
}

function buildDedupeKey(job: Job): string {
  const url = canonicalUrl(job.apply_url);
  if (url !== undefined) {
    return `url:${url}`;
  }

  return `text:${normalizeText(job.title)}|${normalizeText(job.company)}|${normalizeText(job.location)}`;
}

function isFresher(candidate: Job, current: Job): boolean {
  const candidateAge = ageInDays(candidate.posted_date);
  const currentAge = ageInDays(current.posted_date);

  if (candidateAge === undefined) {
    return false;
  }

  if (currentAge === undefined) {
    return true;
  }

  return candidateAge < currentAge;
}
