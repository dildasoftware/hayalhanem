import http from 'http';
import type { AddressInfo } from 'net';

test('kullanıcı girişi yönetici istemcisinin kimliğini değiştirmez', async () => {
  const restAuth: string[] = [];
  const server = http.createServer((req, res) => {
    req.resume();
    if (req.url!.startsWith('/rest')) restAuth.push(req.headers.authorization!);
    res.setHeader('content-type', 'application/json');
    res.end(
      req.url!.startsWith('/auth/v1/token')
        ? JSON.stringify({
            access_token: 'USER_JWT',
            refresh_token: 'r',
            token_type: 'bearer',
            expires_in: 3600,
            user: { id: 'u1', aud: 'authenticated' },
          })
        : '[]',
    );
  });
  await new Promise<void>((r) => server.listen(0, r));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.SUPABASE_URL = url;
  process.env.NEXT_PUBLIC_SUPABASE_URL = url;

  const { supabaseAdmin, createAuthClient } = await import('../src/middleware/auth');
  const login = await createAuthClient().auth.signInWithPassword({
    email: 'a@a.com',
    password: 'x',
  });
  expect(login.data.session?.access_token).toBe('USER_JWT');

  await supabaseAdmin.from('reminders').select('id');
  expect(restAuth).toEqual(['Bearer service-role-test-key']);
  server.close();
});
