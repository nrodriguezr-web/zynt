/** 45000 -> "$ 45.000". Done by hand so every phone shows the same thing. */
export function formatMoney(amount: number): string {
  const digits = String(Math.abs(Math.round(amount))).replace(/\B(?=(\d{3})+$)/g, '.');
  return `${amount < 0 ? '−' : ''}$ ${digits}`;
}
