export interface JobProvider {
  readonly name: string;

  searchJobs(query: string, location?: string): Promise<unknown[]>;
}
