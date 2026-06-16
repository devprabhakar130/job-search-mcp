import type { AppConfig } from "../config/config.js";
import type { JobProvider } from "../interfaces/job-provider.js";
import { AdzunaProvider } from "./adzuna/adzuna-provider.js";
import { JSearchProvider } from "./jsearch/jsearch-provider.js";

export function createProviders(config: AppConfig): JobProvider[] {
  const providers: JobProvider[] = [];

  if (config.providers.adzuna.enabled) {
    providers.push(new AdzunaProvider(config));
  }

  if (config.providers.jsearch.enabled) {
    providers.push(new JSearchProvider(config));
  }

  return providers;
}
