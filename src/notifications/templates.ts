const TEXT = {
  payment_soon: '내일 다음 배송분을 결제합니다.',
  payment_held: '결제가 되지 않아 구독을 잠시 멈췄습니다. 카드를 확인해 주세요.',
  resume_soon: '3일 뒤 구독을 다시 시작합니다.',
  shipped: '원두가 출발했습니다. 내일 도착합니다.',
};

export type Message = keyof typeof TEXT;

export const template = (key: Message): string => TEXT[key];
