import { today } from '../delivery/dates';

export interface ChargeResult {
  ok: boolean;
  code: string;
  paymentId?: string;
}

const TIMEOUT_MS = 10_000;

/** 결제사에 결제를 요청한다. 10초 안에 응답이 없으면 E504 로 본다. */
export const charge = (subscriptionId: string): Promise<ChargeResult> =>
  send(`/charge/${subscriptionId}`, { orderNo: `${subscriptionId}-${today()}` });

export const refund = (subscriptionId: string, amount: number): Promise<ChargeResult> =>
  send(`/refund/${subscriptionId}`, { amount });

/** 보낸 요청과 받은 답을 로그에 한 줄로 남긴다. */
async function send(path: string, body: object): Promise<ChargeResult> {
  try {
    const res = await fetch(`${process.env.GATEWAY_URL}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const result = (await res.json()) as ChargeResult;
    console.log(`POST ${path} ${res.status} ${JSON.stringify(result)}`);
    return result;
  } catch (error) {
    console.error(`POST ${path} ${String(error)}`);
    return { ok: false, code: 'E504' };
  }
}
