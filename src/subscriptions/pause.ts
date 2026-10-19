import { loadByState, save, type Subscription } from '../db/client';
import { addDays, daysUntil, today } from '../delivery/dates';
import { sendResumeSoon } from '../notifications/sms';
import { canMove, Rejected } from './state';

/** 최대 8주까지 쉴 수 있다. */
export const MAX_PAUSE_WEEKS = 8;
const NOTICE_DAYS = 3;

export async function pause(sub: Subscription, weeks: number): Promise<Subscription> {
  if (!(weeks >= 1 && weeks <= MAX_PAUSE_WEEKS)) throw new Rejected('invalid_weeks');
  if (!canMove(sub.state, 'paused')) throw new Rejected('not_active');
  const paused: Subscription = {
    ...sub,
    state: 'paused',
    pausedUntil: addDays(today(), weeks * 7),
    nextShipping: addDays(sub.nextShipping, weeks * 7),
  };
  await save(paused);
  return paused;
}

export async function resume(sub: Subscription): Promise<Subscription> {
  if (sub.state !== 'paused') throw new Rejected('not_paused');
  const active: Subscription = { ...sub, state: 'active', pausedUntil: null };
  await save(active);
  return active;
}

/** 쉬는 기간이 끝난 구독을 다시 시작하고, 끝나기 3일 전에 문자로 알린다. */
export async function resumeExpired(now: Date): Promise<void> {
  for (const sub of await loadByState('paused')) {
    const left = daysUntil(sub.pausedUntil ?? today(now), now);
    if (left <= 0) await resume(sub);
    if (left === NOTICE_DAYS) await sendResumeSoon(sub.id);
  }
}
