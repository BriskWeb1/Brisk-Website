/** Convert a Date object or date string to YYYY-MM-DD string for Drizzle date columns */
export function toDateStr(d: Date | string | null | undefined): string | null | undefined {
  if (d == null) return d as null | undefined;
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return d;
}
