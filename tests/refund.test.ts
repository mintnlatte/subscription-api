import { expect, it } from 'vitest';
import { refundAmount } from '../src/payments/refund';

it('출고 하루 전에는 절반을 돌려준다', () => {
  expect(refundAmount(20000, 1)).toBe(10000);
});

it('출고 당일에는 돌려주지 않는다', () => {
  expect(refundAmount(20000, 0)).toBe(0);
});
