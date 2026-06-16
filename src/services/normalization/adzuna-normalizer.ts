import { z } from "zod";
import type { Job } from "../../models/job.js";
import { buildJob } from "./normalizer-utils.js";
import type { ProviderJobNormalizer } from "./provider-job-normalizer.js";

const adzunaJobSchema = z
  .object({
    title: z.string().optional(),
    company: z.object({ display_name: z.string().optional() }).optional(),
    location: z.object({ display_name: z.string().optional() }).optional(),
    created: z.string().optional(),
    redirect_url: z.string().optional()
  })
  .passthrough();

export class AdzunaNormalizer implements ProviderJobNormalizer {
  public readonly providerName = "adzuna";

  public normalizeOne(rawJob: unknown): Job | undefined {
    const parsed = adzunaJobSchema.safeParse(rawJob);
    if (!parsed.success) {
      return undefined;
    }

    const job = parsed.data;
    return buildJob({
      title: job.title,
      company: job.company?.display_name,
      location: job.location?.display_name,
      postedDate: job.created,
      applyUrl: job.redirect_url,
      source: this.providerName
    });
  }
}
