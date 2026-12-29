const sendReminderEmail = jest.fn();
const sendPush = jest.fn();
jest.mock('../src/services/push', () => ({ sendPush }));
jest.mock('../src/services/mail/mailService', () => ({
  sendReminderEmail,
  quoted: (t: string) => t,
  periodLabel: String,
}));

type Row = { id: string; month_number: number; sent_at: string | null; dreams: any };
let rows: Row[] = [];

/** reminderCron'un kullandığı kadar Supabase sorgu zinciri. */
function table(name: string) {
  let patch: any = null;
  let range: [number, number] | null = null;
  const q: any = new Proxy(
    {},
    {
      get(_t, prop: string) {
        if (prop === 'update') return (p: any) => ((patch = p), q);
        if (prop === 'range') return (a: number, b: number) => ((range = [a, b]), q);
        if (prop === 'eq')
          return (_c: string, id: string) => {
            if (name === 'reminders' && patch)
              rows.find((r) => r.id === id)!.sent_at = patch.sent_at;
            return q;
          };
        if (prop === 'then') {
          const data = range
            ? rows.filter((r) => !r.sent_at).slice(range[0], range[1] + 1)
            : null;
          return (ok: any) => ok({ data, error: null });
        }
        return () => q;
      },
    },
  );
  return q;
}
jest.mock('../src/middleware/auth', () => ({
  supabaseAdmin: { from: (n: string) => table(n) },
}));

import { processReminders } from '../src/services/cron/reminderCron';

const make = (id: string, status = 'active'): Row => ({
  id,
  month_number: 1,
  sent_at: null,
  dreams: {
    id: `d-${id}`,
    title: 't',
    created_at: '2026-01-01',
    status,
    users: { email: `${id}@x.com`, name: id, email_reminders: true },
  },
});

beforeEach(() => {
  sendReminderEmail.mockReset().mockResolvedValue(undefined);
  sendPush.mockReset().mockResolvedValue(undefined);
});

test('gönderilemeyen hatırlatma "gönderildi" işaretlenmez, diğerleri gider', async () => {
  rows = [make('a'), make('b'), make('c')];
  sendReminderEmail.mockRejectedValueOnce(new Error('Resend kapalı'));
  await processReminders();
  expect(rows.map((r) => !!r.sent_at)).toEqual([false, true, true]);

  await processReminders();
  expect(rows.every((r) => r.sent_at)).toBe(true);
  // Yeniden deneme bildirimi çoğaltmaz
  expect(sendPush).toHaveBeenCalledTimes(3);
});

test('200 kayıtlık partiyi aşan kuyruk aynı gün biter, kimse iki kez mail almaz', async () => {
  rows = Array.from({ length: 450 }, (_, i) => make(`r${i}`));
  sendReminderEmail.mockRejectedValueOnce(new Error('x'));
  await processReminders();
  expect(rows.filter((r) => !r.sent_at)).toHaveLength(1);
  expect(sendReminderEmail).toHaveBeenCalledTimes(450);
});

test('gerçekleşmiş veya silinmiş hayal için mail gitmez', async () => {
  rows = [make('a', 'fulfilled'), make('b', 'abandoned')];
  await processReminders();
  expect(sendReminderEmail).not.toHaveBeenCalled();
});

test('e-postayı kapatan kullanıcıya mail gitmez, bildirim gider', async () => {
  rows = [make('a')];
  rows[0].dreams.users.email_reminders = false;
  await processReminders();
  expect(sendReminderEmail).not.toHaveBeenCalled();
  expect(sendPush).toHaveBeenCalledTimes(1);
});
