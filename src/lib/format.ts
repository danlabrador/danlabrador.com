import { format, parseISO } from "date-fns";

export function formatDate(iso: string) {
  try {
    return format(parseISO(iso), "MMM d, yyyy");
  } catch {
    return iso;
  }
}

export function formatMonthYear(iso: string) {
  try {
    return format(parseISO(iso), "MMM yyyy");
  } catch {
    return iso;
  }
}

/** "2025 – 2027", "2024" when both fall in one year, "2024 – Present" when ongoing. */
export function formatYears(start?: string, end?: string) {
  const from = start?.slice(0, 4);
  const to = end?.slice(0, 4);
  if (from && !to) return `${from} – Present`;
  return [...new Set([from, to].filter(Boolean))].join(" – ");
}
