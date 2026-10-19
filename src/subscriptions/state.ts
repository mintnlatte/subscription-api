export type SubscriptionState = 'requested' | 'active' | 'paused' | 'held' | 'canceled';

const NEXT: Record<SubscriptionState, SubscriptionState[]> = {
  requested: ['active', 'canceled'],
  active: ['paused', 'held', 'canceled'],
  paused: ['active', 'canceled'],
  held: ['active', 'canceled'],
  canceled: [],
};

export const canMove = (from: SubscriptionState, to: SubscriptionState): boolean => NEXT[from].includes(to);

/** 받아들일 수 없는 요청. 앱이 code 에 맞는 문구를 보인다. */
export class Rejected extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}
