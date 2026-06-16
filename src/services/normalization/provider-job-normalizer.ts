import type { Job } from "../../models/job.js";

export interface ProviderJobNormalizer {
  readonly providerName: string;
  normalizeOne(rawJob: unknown): Job | undefined;
}
