/**
 * The search text from a ?q= parameter. A repeated parameter (?q=a&q=b) reaches the page as an
 * array; the first value is used. Trimmed and capped at 100 characters.
 */
export function searchQuery(value: string | string[] | undefined): string {
  return ((Array.isArray(value) ? value[0] : value) ?? "").trim().slice(0, 100);
}
