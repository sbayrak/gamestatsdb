const DAY_MS = 24 * 60 * 60 * 1000;

/** "Sale ends today" / "Sale ends in 3 days", or undefined if unknown or over. */
export function saleEndsLabel(
  expiresAtSeconds: number | undefined,
  now: Date,
): string | undefined {
  if (!expiresAtSeconds) return;

  const msLeft = expiresAtSeconds * 1000 - now.getTime();
  if (msLeft <= 0) return;

  const days = Math.floor(msLeft / DAY_MS);
  if (days < 1) return "Sale ends today";
  if (days === 1) return "Sale ends tomorrow";
  return `Sale ends in ${days} days`;
}
