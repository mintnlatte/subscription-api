import { beforeEach, expect, it, vi } from 'vitest';
import { save } from '../src/db/client';
import { chargeWithRetry } from '../src/payments/retry';

vi.mock('../src/db/client', () => ({ load: async (id: string) => ({ id, state: 'active' }), save: vi.fn() }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(save).mockClear();
});

/** 결제사가 늘 이 코드로 거절하게 한다. 부른 주소를 돌려준다. */
function refuse(code: string) {
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    calls.push(url);
    return Response.json({ ok: false, code });
  });
  return calls;
}

it('세 번까지 다시 시도하고, 모두 실패하면 보류한다', async () => {
  const calls = refuse('E504');
  const result = chargeWithRetry('sub_1');
  await vi.runAllTimersAsync();
  expect((await result).ok).toBe(false);
  expect(calls.filter((url) => url.includes('/charge/'))).toHaveLength(4);
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ state: 'held' }));
});

it('한도 초과는 다시 시도하지 않는다', async () => {
  const calls = refuse('E402');
  expect((await chargeWithRetry('sub_1')).code).toBe('E402');
  expect(calls).toHaveLength(1);
});
