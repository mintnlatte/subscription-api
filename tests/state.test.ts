import { expect, it } from 'vitest';
import { canMove } from '../src/subscriptions/state';

it('해지한 구독은 다시 시작하지 않는다', () => {
  expect(canMove('canceled', 'active')).toBe(false);
});
