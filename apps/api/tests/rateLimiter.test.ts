import type { Request, Response } from 'express';
import { createRateLimiter } from '../src/middleware/rateLimiter';

function hit(limiter: ReturnType<typeof createRateLimiter>, ip = '1.1.1.1'): number {
  let status = 200;
  const res = {
    set: () => res,
    status: (code: number) => ((status = code), res),
    json: () => res,
  } as unknown as Response;
  limiter({ ip, socket: {} } as unknown as Request, res, () => undefined);
  return status;
}

test('genel istekler giriş denemesi olarak sayılmaz', () => {
  const api = createRateLimiter({ max: 100 });
  const auth = createRateLimiter({ max: 10 });
  for (let i = 0; i < 50; i++) hit(api);
  expect(hit(auth)).toBe(200);
});

test('limit aşılınca 429 döner, başka IP etkilenmez', () => {
  const auth = createRateLimiter({ max: 2 });
  expect([hit(auth), hit(auth), hit(auth)]).toEqual([200, 200, 429]);
  expect(hit(auth, '2.2.2.2')).toBe(200);
});
