import { template, type Message } from './templates';

export const sendPaymentHeld = (id: string): Promise<void> => send(id, 'payment_held');
export const sendResumeSoon = (id: string): Promise<void> => send(id, 'resume_soon');
export const sendShippedText = (id: string): Promise<void> => send(id, 'shipped');

async function send(id: string, message: Message): Promise<void> {
  const res = await fetch(`${process.env.SMS_URL}/send`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, text: template(message) }),
  });
  if (!res.ok) throw new Error(`sms ${message} ${id}: ${res.status}`);
}
