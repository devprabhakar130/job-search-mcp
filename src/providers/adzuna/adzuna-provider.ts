import type { AppConfig } from "../../config/config.js";
import type { JobProvider } from "../../interfaces/job-provider.js";
import { fetchJson } from "../http.js";
import { extractArrayProperty } from "../provider-response.js";

export class AdzunaProvider implements JobProvider {
  public readonly name = "adzuna";

  public constructor(private readonly config: AppConfig) {}

  public async searchJobs(query: string, location?: string): Promise<unknown[]> {
    const adzuna = this.config.providers.adzuna;
    const url = new URL(`https://api.adzuna.com/v1/api/jobs/${adzuna.country}/search/1`);
    url.searchParams.set("app_id", adzuna.appId);
    url.searchParams.set("app_key", adzuna.appKey);
    url.searchParams.set("what", query);
    url.searchParams.set("results_per_page", String(this.config.maxResultsPerProvider));

    if (location !== undefined && location.trim().length > 0) {
      url.searchParams.set("where", location);
    }

    const payload = await fetchJson(this.name, url, this.config.providerTimeoutMs);
    return extractArrayProperty(payload, "results");
  }
}
