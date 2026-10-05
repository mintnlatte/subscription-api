import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import type { SubscriptionState } from '../subscriptions/state';

export interface Subscription {
  id: string;
  userId: string;
  state: SubscriptionState;
  price: number;
  cycle: number;
  nextShipping: string;
  pausedUntil: string | null;
}

const db = new DatabaseSync(process.env.DB_PATH ?? 'subscription.db');
db.exec(readFileSync('src/db/schema.sql', 'utf8'));

const SELECT = `select id, user_id as userId, state, price, cycle,
  next_shipping as nextShipping, paused_until as pausedUntil from subscription`;

export async function load(id: string): Promise<Subscription> {
  const row = db.prepare(`${SELECT} where id = ?`).get(id);
  if (!row) throw new Error(`subscription not found: ${id}`);
  return row as unknown as Subscription;
}

export async function loadByUser(userId: string): Promise<Subscription | undefined> {
  return db.prepare(`${SELECT} where user_id = ?`).get(userId) as unknown as Subscription | undefined;
}

export async function loadByState(state: SubscriptionState): Promise<Subscription[]> {
  return db.prepare(`${SELECT} where state = ?`).all(state) as unknown as Subscription[];
}

export async function save(row: Subscription): Promise<void> {
  db.prepare(`insert into subscription (id, user_id, state, price, cycle, next_shipping, paused_until)
    values (?, ?, ?, ?, ?, ?, ?)
    on conflict (id) do update set state = excluded.state, price = excluded.price, cycle = excluded.cycle,
      next_shipping = excluded.next_shipping, paused_until = excluded.paused_until`)
    .run(row.id, row.userId, row.state, row.price, row.cycle, row.nextShipping, row.pausedUntil);
}

/** 처음 받은 결제 번호면 적어 두고 참을 돌려준다. */
export async function rememberPayment(paymentId: string): Promise<boolean> {
  return db.prepare('insert or ignore into payment_notice (payment_id) values (?)').run(paymentId).changes > 0;
}
