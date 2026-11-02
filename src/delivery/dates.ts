const DAY_MS = 86_400_000;

/** 2026-12-30 모양의 오늘 날짜. */
export const today = (now = new Date()): string => now.toLocaleDateString('sv-SE');

/** 오늘부터 그날까지 남은 날. 지났으면 음수다. */
export const daysUntil = (date: string, now = new Date()): number =>
  (Date.parse(date) - Date.parse(today(now))) / DAY_MS;

export const addDays = (date: string, days: number): string =>
  new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
