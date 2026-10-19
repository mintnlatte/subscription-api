import { save, type Subscription } from '../db/client';
import { daysUntil } from '../delivery/dates';
import { Rejected } from './state';

/** 배송 주기(주). 다음 출고 2일 전까지 바꿀 수 있다. */
export const CYCLES = [1, 2, 4];
const CHANGE_LIMIT_DAYS = 2;

export async function changeCycle(sub: Subscription, cycle: number): Promise<Subscription> {
  if (!CYCLES.includes(cycle)) throw new Rejected('invalid_cycle');
  if (daysUntil(sub.nextShipping) < CHANGE_LIMIT_DAYS) throw new Rejected('too_late');
  const changed = { ...sub, cycle };
  await save(changed);
  return changed;
}
