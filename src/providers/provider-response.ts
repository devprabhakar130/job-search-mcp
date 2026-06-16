export function extractArrayProperty(payload: unknown, key: string): unknown[] {
  if (typeof payload !== "object" || payload === null || !(key in payload)) {
    return [];
  }

  const value = (payload as Record<string, unknown>)[key];
  return Array.isArray(value) ? value : [];
}
