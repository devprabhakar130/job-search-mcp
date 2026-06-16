import type { AppConfig } from "../../config/config.js";
import type { JobProvider } from "../../interfaces/job-provider.js";
import { fetchJson } from "../http.js";
import { extractArrayProperty } from "../provider-response.js";

export class JSearchProvider implements JobProvider {
  public readonly name = "jsearch";

  public constructor(private readonly config: AppConfig) {}

  public async searchJobs(query: string, location?: string): Promise<unknown[]> {
    const url = new URL("https://jsearch.p.rapidapi.com/search");
    url.searchParams.set("query", buildQuery(query, location));
    url.searchParams.set("page", "1");
    url.searchParams.set("num_pages", "1");
    url.searchParams.set("date_posted", "month");

    const payload = await fetchJson(this.name, url, this.config.providerTimeoutMs, {
      "X-RapidAPI-Key": this.config.providers.jsearch.apiKey,
      "X-RapidAPI-Host": "jsearch.p.rapidapi.com"
    });

    return extractArrayProperty(payload, "data").slice(0, this.config.maxResultsPerProvider);
  }
}

function buildQuery(query: string, location?: string): string {
  return location === undefined || location.trim().length === 0 ? query : `${query} in ${location}`;
}
