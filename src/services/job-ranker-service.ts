import type { JobRanker } from "../interfaces/job-ranker.js";
import type { Job } from "../models/job.js";
import { ageInDays } from "../utils/date-utils.js";
import { normalizeText, queryTerms } from "../utils/string-utils.js";

interface ScoredJob {
  job: Job;
  score: number;
}

export class JobRankerService implements JobRanker {
  public rank(jobs: Job[], query: string): Job[] {
    return jobs
      .map((job) => ({ job, score: this.score(job, query) }))
      .sort((left, right) => right.score - left.score || left.job.title.localeCompare(right.job.title))
      .map((scored) => scored.job);
  }

  private score(job: Job, query: string): number {
    return this.scoreQueryRelevance(job, query) * 0.7 + this.scoreFreshness(job.posted_date) * 0.3;
  }

  private scoreQueryRelevance(job: Job, query: string): number {
    const normalizedQuery = normalizeText(query);
    const terms = queryTerms(query);
    const title = normalizeText(job.title);
    const company = normalizeText(job.company);
    const location = normalizeText(job.location);

    let score = 0;

    if (title.includes(normalizedQuery)) {
      score += 0.6;
    }

    if (terms.length > 0) {
      const titleMatches = countMatches(title, terms) / terms.length;
      const companyMatches = countMatches(company, terms) / terms.length;
      const locationMatches = countMatches(location, terms) / terms.length;
      score += titleMatches * 0.3;
      score += companyMatches * 0.07;
      score += locationMatches * 0.03;
    }

    return Math.min(score, 1);
  }

  private scoreFreshness(postedDate: string): number {
    const age = ageInDays(postedDate);
    if (age === undefined || age < 0) {
      return 0;
    }

    if (age <= 1) {
      return 1;
    }
    if (age <= 3) {
      return 0.85;
    }
    if (age <= 7) {
      return 0.65;
    }
    if (age <= 30) {
      return 0.35;
    }
    return 0.1;
  }
}

function countMatches(text: string, terms: string[]): number {
  return terms.filter((term) => text.includes(term)).length;
}
