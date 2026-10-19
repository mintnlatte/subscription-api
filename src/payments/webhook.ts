import { rememberPayment } from '../db/client';
import { activate } from '../subscriptions/service';

export interface Notice {
  paymentId: string;
  subscriptionId: string;
  ok: boolean;
}

/** 같은 결제 번호의 알림은 한 번만 처리한다. */
export async function receiveWebhook({ paymentId, subscriptionId, ok }: Notice): Promise<{ handled: boolean }> {
  if (!(await rememberPayment(paymentId))) return { handled: false };
  if (ok) await activate(subscriptionId);
  return { handled: true };
}
