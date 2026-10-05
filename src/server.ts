import { createServer } from 'node:http';
import { runDaily } from './delivery/orders';
import { routes } from './routes';

const port = Number(process.env.PORT ?? 3000);
const DAILY_HOUR = 9;
const MINUTE_MS = 60_000;

createServer((req, res) => routes(req, res)).listen(port);

let lastRun = '';

/** 1분마다 시각을 보고, 오전 9시가 되면 그날 할 일을 한 번 시작한다. */
setInterval(() => {
  const now = new Date();
  if (now.getHours() !== DAILY_HOUR || lastRun === now.toDateString()) return;
  lastRun = now.toDateString();
  runDaily(now).catch(console.error);
}, MINUTE_MS);
