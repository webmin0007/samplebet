// GX spec section 4: INR, scale 2 (100 paise = 1 rupee). Integer AmountMinor is authoritative.
// Our existing wallet RPCs take decimal rupees. Convert at the boundary.

export const GX_CURRENCY = 'INR';
export const GX_SCALE = 2;

export function minorToDecimal(minor: number): number {
  return minor / 100;
}

export function decimalToMinor(decimal: number): number {
  return Math.round(decimal * 100);
}

/** 4-decimal string form per spec 4.1 (e.g., "100.0000"). */
export function formatAmount4(minor: number): string {
  const rupees = minor / 100;
  return rupees.toFixed(4);
}

/** Pull AmountMinor out of a GX payload, preferring the integer. */
export function readAmountMinor(obj: Record<string, unknown>): number | null {
  if (typeof obj.AmountMinor === 'number' && Number.isFinite(obj.AmountMinor)) {
    return Math.round(obj.AmountMinor);
  }
  if (typeof obj.Amount === 'string') {
    const n = Number(obj.Amount);
    if (Number.isFinite(n)) return Math.round(n * 100);
  }
  if (typeof obj.Amount === 'number' && Number.isFinite(obj.Amount)) {
    return Math.round(obj.Amount * 100);
  }
  return null;
}

/** Pull BalanceMinor from a wallet RPC result. Our RPCs return decimal rupees. */
export function balanceFieldsFromRupees(rupees: number): {
  Balance: string;
  BalanceMinor: number;
  BalanceScale: number;
} {
  const minor = decimalToMinor(rupees);
  return { Balance: formatAmount4(minor), BalanceMinor: minor, BalanceScale: GX_SCALE };
}
