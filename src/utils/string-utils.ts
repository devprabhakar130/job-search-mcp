export function normalizeText(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, " ");
}

export function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export function queryTerms(query: string): string[] {
  return normalizeText(query)
    .split(" ")
    .filter((term) => term.length > 1);
}
