import { randomUUID } from 'node:crypto';
import { load, save, type Subscription } from '../db/client';
import { addDays, daysUntil, today } from '../delivery/dates';
import { refund } from '../payments/gateway';
import { refundAmount } from '../payments/refund';
import { CYCLES } from './cycle';
import { canMove, Rejected } from './state';

/** 원두마다 한 번 배송하는 가격. 구독은 10% 낮춘다. */
const PRICES: Record<string, number> = { house: 16_000, spring: 18_000, decaf: 17_000 };
const FIRST_SHIPPING_DAYS = 2;

/** 구독을 신청받는다. 첫 결제가 끝나면 이용 중이 된다. */
export async function subscribe(userId: string, beanId: string, cycle: number): Promise<Subscription> {
  if (!PRICES[beanId] || !CYCLES.includes(cycle)) throw new Rejected('invalid_choice');
  const sub: Subscription = {
    id: `sub_${randomUUID().slice(0, 8)}`,
    userId,
    state: 'requested',
    price: Math.round(PRICES[beanId] * 0.9),
    cycle,
    nextShipping: addDays(today(), FIRST_SHIPPING_DAYS),
    pausedUntil: null,
  };
  await save(sub);
  return sub;
}

/** 결제가 확인된 구독을 이용 중으로 바꾼다. */
export async function activate(id: string): Promise<void> {
  const sub = await load(id);
  if (!canMove(sub.state, 'active')) return;
  const nextShipping = daysUntil(sub.nextShipping) < 0 ? addDays(today(), FIRST_SHIPPING_DAYS) : sub.nextShipping;
  await save({ ...sub, state: 'active', pausedUntil: null, nextShipping });
}

/** 결제가 모두 실패한 구독을 보류한다. */
export async function holdSubscription(id: string): Promise<void> {
  const sub = await load(id);
  if (!canMove(sub.state, 'held')) return;
  await save({ ...sub, state: 'held' });
}

/** 구독을 해지하고, 해지하는 때에 맞는 금액을 돌려준다. */
export async function cancel(sub: Subscription): Promise<{ refunded: number }> {
  if (!canMove(sub.state, 'canceled')) throw new Rejected('not_active');
  const refunded = refundAmount(sub.price, daysUntil(sub.nextShipping));
  if (refunded > 0 && !(await refund(sub.id, refunded)).ok) throw new Rejected('refund_failed');
  await save({ ...sub, state: 'canceled' });
  return { refunded };
}

export { changeCycle } from './cycle';
export { pause, resume } from './pause';
