export const CURRENCY_CODE = "BDT" as const;
export const STRIPE_CURRENCY = "bdt" as const;
export const CURRENCY_SYMBOL = "৳" as const;
export const MIN_STRIPE_BDT = 100;

/**
 * Formats a Taka amount for UI display, e.g. 1500 -> "৳1,500".
 */
export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${CURRENCY_SYMBOL}${safe.toLocaleString("en-US")}`;
}

/**
 * Converts a BDT Taka amount to Stripe's smallest currency unit (poisha).
 * Example: 1500 BDT -> 150000
 */
export function toStripeBdtAmount(totalAmount: number): number {
  return Math.round(totalAmount * 100);
}
