const PHP_RATE = 56;

export function toPHP(usdAmount: number): number {
  return Math.round((Number(usdAmount) || 0) * PHP_RATE);
}

export function formatPHP(usdAmount: number): string {
  const php = toPHP(usdAmount);
  return `₱${php.toLocaleString('en-PH')}`;
}
