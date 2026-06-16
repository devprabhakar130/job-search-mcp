export function toIsoDate(value: string | number | Date): string | undefined {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }
  return date.toISOString().slice(0, 10);
}

export function ageInDays(isoDate: string, now: Date = new Date()): number | undefined {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }
  const diffMs = now.getTime() - date.getTime();
  return Math.floor(diffMs / 86_400_000);
}

export function isValidIsoDate(value: string): boolean {
  return toIsoDate(value) === value;
}
