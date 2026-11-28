/** Format base-unit token amounts for display. */
export function formatToken(
  baseUnits: number,
  decimals: number,
  maxFraction = 4,
): string {
  const value = baseUnits / 10 ** decimals;
  return value.toLocaleString(undefined, {
    maximumFractionDigits: maxFraction,
  });
}

export function shortAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 1) return address;
  return `${address.slice(0, chars)}…${address.slice(-chars)}`;
}
