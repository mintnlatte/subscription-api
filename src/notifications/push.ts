import { template, type Message } from './templates';

export const sendPaymentSoon = (userId: string): Promise<void> => send(userId, 'payment_soon');
export const sendShipped = (userId: string): Promise<void> => send(userId, 'shipped');

async function send(userId: string, message: Message): Promise<void> {
  const res = await fetch(`${process.env.PUSH_URL}/users/${userId}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: template(message) }),
  });
  if (!res.ok) throw new Error(`push ${message} ${userId}: ${res.status}`);
}
