import { loadByState, save, type Subscription } from '../db/client';
import { sendPaymentSoon, sendShipped } from '../notifications/push';
import { sendShippedText } from '../notifications/sms';
import { chargeWithRetry } from '../payments/retry';
import { resumeExpired } from '../subscriptions/pause';
import { activate } from '../subscriptions/service';
import { addDays, daysUntil, today } from './dates';

/** 이 시각이 지나면 그날 출고에 넣지 않는다. */
export const CUTOFF_HOUR = 14;

/** 오늘 출고할 구독을 모은다. */
export const dueToday = (subs: Subscription[], now: Date): Subscription[] =>
  now.getHours() < CUTOFF_HOUR ? subs.filter((sub) => sub.nextShipping === today(now)) : [];

/** 오늘 나갈 원두를 보내고, 다음 배송분과 보류한 구독을 결제한다. */
export async function runDaily(now: Date): Promise<void> {
  await resumeExpired(now);
  const active = await loadByState('active');
  const due = dueToday(active, now);
  await each(due, ship);
  await each(active.filter((sub) => daysUntil(sub.nextShipping, now) === 1), (sub) => sendPaymentSoon(sub.userId));
  await each([...due, ...(await loadByState('held'))], chargeNext);
}

async function ship(sub: Subscription): Promise<void> {
  const res = await fetch(`${process.env.CARRIER_URL}/shipments/${sub.id}`, { method: 'POST' });
  if (!res.ok) throw new Error(`shipment ${sub.id}: ${res.status}`);
  await save({ ...sub, nextShipping: addDays(sub.nextShipping, sub.cycle * 7) });
  await sendShipped(sub.userId);
  await sendShippedText(sub.id);
}

async function chargeNext(sub: Subscription): Promise<void> {
  const result = await chargeWithRetry(sub.id);
  if (result.ok) await activate(sub.id);
}

/** 하나가 실패해도 나머지는 이어서 한다. */
async function each<T>(items: T[], work: (item: T) => Promise<void>): Promise<void> {
  for (const done of await Promise.allSettled(items.map(work))) {
    if (done.status === 'rejected') console.error(done.reason);
  }
}
