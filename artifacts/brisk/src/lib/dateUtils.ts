/**
 * Safe date formatters.
 *
 * Problem: `new Date("2024-01-15")` is parsed as UTC midnight.
 * In negative-UTC-offset timezones (.toLocaleDateString()) shows Jan 14 — off by one.
 * Fix: for date-only strings (no "T"), parse at noon local time so any timezone offset
 * keeps us on the correct calendar date.
 */

export function fmtDate(d: string | null | undefined): string {
  if (!d) return '—';
  const date = new Date(d.includes('T') ? d : `${d}T12:00:00`);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function fmtDateTime(d: string | null | undefined): string {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/** Convert an ISO datetime or date string back to the "YYYY-MM-DD" value
 *  needed by <input type="date"> without timezone shift. */
export function toDateInputValue(d: string | null | undefined): string {
  if (!d) return '';
  // If already a plain date string, return as-is
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const date = new Date(d);
  if (isNaN(date.getTime())) return '';
  // Use UTC date parts to avoid off-by-one when the stored value is UTC midnight
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
