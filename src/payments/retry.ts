import { charge, type ChargeResult } from './gateway';
import { holdSubscription } from '../subscriptions/service';
import { sendPaymentHeld } from '../notifications/sms';

/** 다시 시도할 간격(분). 마지막 값은 11월 결제 지연 뒤에 늘렸다. */
export const RETRY_DELAYS_MIN = [1, 5, 30];

const RETRYABLE = new Set(['E500', 'E504']);

/** 결제를 시도하고, 일시 오류면 정한 간격으로 다시 시도한다. */
export async function chargeWithRetry(subscriptionId: string): Promise<ChargeResult> {
  let result = await charge(subscriptionId);
  for (const delay of RETRY_DELAYS_MIN) {
    if (result.ok || !RETRYABLE.has(result.code)) return result;
    await waitMinutes(delay);
    result = await charge(subscriptionId);
  }
  if (!result.ok) {
    await holdSubscription(subscriptionId);
    await sendPaymentHeld(subscriptionId);
  }
  return result;
}

function waitMinutes(minutes: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, minutes * 60_000));
}
