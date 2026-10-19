/** 해지하는 때에 따라 돌려줄 금액을 계산한다. */
export function refundAmount(price: number, daysBeforeShipping: number): number {
  if (daysBeforeShipping >= 2) return price;
  if (daysBeforeShipping === 1) return Math.round(price * 0.5);
  return 0;
}
