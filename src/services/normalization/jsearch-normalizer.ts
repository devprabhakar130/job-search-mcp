import { z } from "zod";
import type { Job } from "../../models/job.js";
import { buildJob } from "./normalizer-utils.js";
import type { ProviderJobNormalizer } from "./provider-job-normalizer.js";

const jsearchJobSchema = z
  .object({
    job_title: z.string().optional(),
    employer_name: z.string().optional(),
    job_city: z.string().nullable().optional(),
    job_state: z.string().nullable().optional(),
    job_country: z.string().nullable().optional(),
    job_is_remote: z.boolean().optional(),
    job_posted_at_datetime_utc: z.string().nullable().optional(),
    job_apply_link: z.string().nullable().optional()
  })
  .passthrough();

export class JSearchNormalizer implements ProviderJobNormalizer {
  public readonly providerName = "jsearch";

  public normalizeOne(rawJob: unknown): Job | undefined {
    const parsed = jsearchJobSchema.safeParse(rawJob);
    if (!parsed.success) {
      return undefined;
    }

    const job = parsed.data;
    return buildJob({
      title: job.job_title,
      company: job.employer_name,
      location: buildLocation(job.job_is_remote, job.job_city, job.job_state, job.job_country),
      postedDate: job.job_posted_at_datetime_utc ?? undefined,
      applyUrl: job.job_apply_link ?? undefined,
      source: this.providerName
    });
  }
}

function buildLocation(
  isRemote: boolean | undefined,
  city?: string | null,
  state?: string | null,
  country?: string | null
): string | undefined {
  if (isRemote === true) {
    return "Remote";
  }

  const parts = [city, state, country].filter(
    (part): part is string => typeof part === "string" && part.trim().length > 0
  );

  return parts.length > 0 ? parts.join(", ") : undefined;
}
