import type { Job } from "../../models/job.js";
import { toIsoDate } from "../../utils/date-utils.js";
import { hasText } from "../../utils/string-utils.js";
import { canonicalUrl } from "../../utils/url-utils.js";

export interface JobInput {
  title: string | undefined;
  company: string | undefined;
  location: string | undefined;
  postedDate: string | number | Date | undefined;
  applyUrl: string | undefined;
  source: string;
}

export function buildJob(input: JobInput): Job | undefined {
  const postedDate = input.postedDate === undefined ? undefined : toIsoDate(input.postedDate);
  const applyUrl = input.applyUrl === undefined ? undefined : canonicalUrl(input.applyUrl);

  if (
    input.title === undefined ||
    input.company === undefined ||
    input.location === undefined ||
    postedDate === undefined ||
    applyUrl === undefined
  ) {
    return undefined;
  }

  const title = input.title.trim();
  const company = input.company.trim();
  const location = input.location.trim();

  if (!hasText(title) || !hasText(company) || !hasText(location)) {
    return undefined;
  }

  return {
    title,
    company,
    location,
    posted_date: postedDate,
    apply_url: applyUrl,
    source: input.source
  };
}
