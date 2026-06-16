import { z } from "zod";

export const searchJobsInputSchema = z.object({
  query: z.string().trim().min(1).max(200),
  location: z.string().trim().min(1).max(120).optional()
});

export const jobSchema = z.object({
  title: z.string(),
  company: z.string(),
  location: z.string(),
  posted_date: z.string(),
  apply_url: z.string().url(),
  source: z.string()
});

export const searchJobsResponseSchema = z.object({
  jobs: z.array(jobSchema),
  metadata: z.object({
    total_raw_results: z.number().int().nonnegative(),
    total_normalized_results: z.number().int().nonnegative(),
    total_deduplicated_results: z.number().int().nonnegative(),
    total_filtered_results: z.number().int().nonnegative(),
    total_returned: z.number().int().nonnegative(),
    providers_queried: z.array(z.string()),
    provider_errors: z.array(
      z.object({
        provider: z.string(),
        error_type: z.string(),
        message: z.string()
      })
    )
  })
});

export type SearchJobsInput = z.infer<typeof searchJobsInputSchema>;
