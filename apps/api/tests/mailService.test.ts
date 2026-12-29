import { PREP_WEEKS } from '@hayalhanem/shared';
const send = jest.fn();
jest.mock('resend', () => ({ Resend: jest.fn(() => ({ emails: { send } })) }));

import * as mail from '../src/services/mail/mailService';

const user = { email: 'a@example.com', name: 'Ayşe <b>' };
const dream = { id: 'd1', title: 'Gizli $& hayalim', sealedAt: '2026-01-10T09:00:00Z' };

beforeEach(() => send.mockReset().mockResolvedValue({ data: { id: '1' }, error: null }));

const cases: [string, () => Promise<void>][] = [
  ['karşılama', () => mail.sendWelcomeEmail(user, dream, '2026-02-10T09:00:00Z')],
  ['1 ay', () => mail.sendReminderEmail(user, dream, 1)],
  ['3 ay', () => mail.sendReminderEmail(user, dream, 3)],
  ['6 ay', () => mail.sendReminderEmail(user, dream, 6)],
  ['12 ay', () => mail.sendReminderEmail(user, dream, 12)],
  ['gerçekleşti', () => mail.sendFulfilledEmail(user, dream, '2026-06-10T09:00:00Z')],
];

test.each(cases)('%s: alanlar dolu, hayalin adı konuda', async (_name, run) => {
  await run();
  const { subject, html } = send.mock.calls[0][0];
  expect(html).not.toMatch(/\{\{|\}\}/);
  expect(html).toContain('Gizli $&amp; hayalim');
  expect(html).toContain('Ayşe &lt;b&gt;');
  expect(subject).toContain('“Gizli $& hayalim”');
  const preheader = html.slice(
    html.indexOf('<!-- Preheader -->'),
    html.indexOf('<table'),
  );
  expect(preheader).not.toContain('hayalim');
});

test('uzun ya da çok satırlı ad konuda kısalır', async () => {
  const title = 'Annemle birlikte\numreye gidip dönüşte bütün mahalleye sofra kurmak';
  await mail.sendWelcomeEmail(user, { ...dream, title }, '2026-02-10T09:00:00Z');
  expect(send.mock.calls[0][0].subject).toBe(
    '“Annemle birlikte umreye gidip dönüşte bütün…” hayalin mühürlendi ✨',
  );
});

test('haftalık ve yenileme şablonları da eksiksiz dolar', async () => {
  await mail.sendWeeklyEmail(
    user,
    { text: 't', source: 's' },
    { total: 1, fulfilled: 0, ongoing: 1, waiting: 0 },
  );
  await mail.sendRenewalEmail(user, { plan: 'oak', end_date: '2027-01-01T00:00:00Z' });
  await mail.sendPrepEmail(user, PREP_WEEKS[0], 'k');
  await mail.sendPlanEmail(user, 'Nafile oruç', 'k');
  for (const [payload] of send.mock.calls) expect(payload.html).not.toMatch(/\{\{/);
  expect(send.mock.calls[1][0].html).toContain('Meşe');
});

test('Resend hata dönerse sessizce geçilmez', async () => {
  send.mockResolvedValue({
    data: null,
    error: { name: 'rate_limit_exceeded', message: 'yavaş' },
  });
  await expect(mail.sendReminderEmail(user, dream, 1)).rejects.toThrow('yavaş');
});

test('hesap ve akşam mailleri: bağlantı tam adres, kod # sonrasında', async () => {
  const path = '/dogrula#kod=abc&tur=recovery';
  await mail.sendConfirmEmail(user, path);
  await mail.sendResetEmail(user, path);
  await mail.sendLanternEmail(user, { number: 3, question: 'Soru?' }, 'k');
  for (const [payload] of send.mock.calls) expect(payload.html).not.toMatch(/\{\{/);
  expect(send.mock.calls[1][0].html).toContain(
    'http://localhost:3000/dogrula#kod=abc&amp;tur=recovery',
  );
  expect(send.mock.calls[2][0].subject).toBe('3. akşam: Soru?');
});

test('sevdiğine mektup: hitap konuda, WhatsApp bağlantısı mektuba gider', async () => {
  await mail.sendGiftDueEmail(user, { toName: 'Canım <annem>', code: 'abc' }, 'k');
  await mail.sendGiftOpenedEmail(user, 'Canım annem', 'k');
  const [due, opened] = send.mock.calls.map(([payload]) => payload);
  expect(due.html).toContain('Canım &lt;annem&gt;');
  expect(due.html).toContain(encodeURIComponent('http://localhost:3000/m/abc'));
  expect(due.html + opened.html).not.toMatch(/\{\{/);
  expect(opened.subject).toBe('“Canım annem” için yazdığın mektup açıldı 💌');
});
