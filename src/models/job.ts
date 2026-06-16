export interface Job {
  title: string;
  company: string;
  location: string;
  posted_date: string;
  apply_url: string;
  source: string;
}

export interface JobSearchCriteria {
  query: string;
  location?: string;
}

export interface ProviderErrorSummary {
  provider: string;
  error_type: string;
  message: string;
}

export interface AggregatedJobResult {
  jobs: Job[];
  metadata: {
    total_raw_results: number;
    total_normalized_results: number;
    total_deduplicated_results: number;
    total_filtered_results: number;
    total_returned: number;
    providers_queried: string[];
    provider_errors: ProviderErrorSummary[];
  };
}
