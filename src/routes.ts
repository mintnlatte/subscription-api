import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadByUser, type Subscription } from './db/client';
import { receiveWebhook } from './payments/webhook';
import { cancel, changeCycle, pause, resume, subscribe } from './subscriptions/service';
import { Rejected } from './subscriptions/state';

type Body = Record<string, unknown>;

/** 주소와 처리 함수를 잇는다. */
const ACTIONS: Record<string, (sub: Subscription, body: Body) => Promise<unknown>> = {
  'GET /subscriptions/me': async (sub) => sub,
  'POST /subscriptions/pause': (sub, body) => pause(sub, Number(body.weeks)),
  'POST /subscriptions/resume': (sub) => resume(sub),
  'POST /subscriptions/cycle': (sub, body) => changeCycle(sub, Number(body.cycle)),
  'POST /subscriptions/cancel': (sub) => cancel(sub),
};

/** 로그인은 앞단에서 확인하고, 누구의 요청인지 x-user-id 로 받는다. */
export async function routes(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const name = `${req.method} ${new URL(req.url ?? '/', 'http://localhost').pathname}`;
  const userId = String(req.headers['x-user-id'] ?? '');
  try {
    const body = await readJson(req);
    if (name === 'POST /payments/webhook') {
      if (req.headers['x-gateway-token'] !== process.env.GATEWAY_TOKEN) return reply(res, 401, { code: 'bad_token' });
      return reply(res, 200, await receiveWebhook(body as never));
    }
    if (!userId) return reply(res, 401, { code: 'login_required' });
    if (name === 'POST /subscriptions') return reply(res, 201, await subscribe(userId, String(body.beanId), Number(body.cycle)));
    const action = ACTIONS[name];
    const sub = await loadByUser(userId);
    if (!action || !sub) return reply(res, 404, { code: 'not_found' });
    return reply(res, 200, await action(sub, body));
  } catch (error) {
    if (error instanceof Rejected) return reply(res, 409, { code: error.code });
    console.error(name, error);
    return reply(res, 500, { code: 'unknown' });
  }
}

function reply(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<Body> {
  let text = '';
  for await (const part of req) text += part;
  return text ? (JSON.parse(text) as Body) : {};
}
