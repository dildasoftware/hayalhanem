/**
 * @module lib/demo
 * Demo modunda API'nin yerine geçen küçük tarayıcı içi sunucu.
 * Veriler yalnızca bu tarayıcıda (localStorage) tutulur; gerçek modda hiç çalışmaz.
 */

import {
  type DayPlan,
  computeStreak,
  isIntentionDue,
  MAX_STEPS,
  type Dream,
  type GiftLetter,
  type GiftView,
  type DreamStep,
  type Intention,
  type JournalEntry,
  type Reminder,
  type User,
} from '@hayalhanem/shared';
import { todayIstanbul } from './date';
import { demoAmens, demoHousehold, type DemoHousehold } from './demoHousehold';
import { demoRamadan, type DemoRamadanLetter } from './demoRamadan';

interface DemoDb {
  user: User;
  /** Adım sayıları saklanmaz, okurken hesaplanır */
  dreams: Omit<Dream, 'steps_total' | 'steps_done'>[];
  steps: DreamStep[];
  reminders: Reminder[];
  intentions: Intention[];
  journal: JournalEntry[];
  household: DemoHousehold | null;
  ramadanLetter: DemoRamadanLetter | null;
  ramadanSteps: string[];
  dayPlans: DayPlan[];
  gifts: GiftLetter[];
}

const KEY = 'hayalhanem-demo-v1';
const USER_ID = 'demo-user-id';
const INSPIRATIONS = [
  {
    text: 'Kullarım sana beni sorduğunda, şüphesiz ben çok yakınım. Bana dua ettiğinde dua edenin duasına karşılık veririm.',
    arabic_text:
      'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    source: 'Bakara Suresi, 186',
  },
  {
    text: 'Şüphesiz zorlukla beraber kolaylık vardır.',
    arabic_text: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
    source: 'İnşirah Suresi, 5',
  },
  {
    text: 'Eğer şükrederseniz elbette size nimetimi artırırım.',
    arabic_text: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    source: 'İbrahim Suresi, 7',
  },
];

class DemoError extends Error {}

const uid = () => crypto.randomUUID();
const addMonths = (iso: string, months: number) => {
  const d = new Date(iso);
  if (months === 0) d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

function emptyDb(): DemoDb {
  return {
    user: {
      id: USER_ID,
      email: 'demo@example.com',
      name: 'Demo Kullanıcı',
      avatar_url: null,
      // Tüm aralıklar denenebilsin
      plan: 'flower',
      plan_expires_at: null,
      dream_count: 0,
      timezone: 'Europe/Istanbul',
      email_reminders: true,
      ramadan_reminder: false,
      created_at: new Date().toISOString(),
      updated_at: null,
    },
    dreams: [],
    steps: [],
    reminders: [],
    intentions: [],
    journal: [],
    household: null,
    ramadanLetter: null,
    ramadanSteps: [],
    dayPlans: [],
    gifts: [],
  };
}

let memory: DemoDb | null = null;

function load(): DemoDb {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    // Eski demo kayıtlarında sonradan eklenen alanlar eksik olabilir
    memory = raw ? { ...emptyDb(), ...(JSON.parse(raw) as DemoDb) } : emptyDb();
  } catch {
    memory = emptyDb();
  }
  return memory;
}

function save(db: DemoDb): void {
  memory = db;
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Depolama kapalıysa veriler sekme açık kaldığı sürece bellekte yaşar
  }
}

function paginate<T>(rows: T[], params: URLSearchParams) {
  const page = Number(params.get('page') ?? 1);
  const limit = Number(params.get('limit') ?? 20);
  return {
    data: rows.slice((page - 1) * limit, page * limit),
    total: rows.length,
    page,
    limit,
    totalPages: Math.ceil(rows.length / limit),
  };
}

function find<T extends { id: string }>(rows: T[], id: string, label: string): T {
  const row = rows.find((r) => r.id === id);
  if (!row) throw new DemoError(`${label} bulunamadı.`);
  return row;
}

/** fetchApi ile aynı sözleşme: endpoint + fetch seçenekleri → API yanıtı. */
export async function demoApi(
  endpoint: string,
  options: RequestInit = {},
): Promise<unknown> {
  await new Promise((r) => setTimeout(r, 150));

  const [path, query = ''] = endpoint.split('?');
  const params = new URLSearchParams(query);
  const body = options.body ? JSON.parse(options.body as string) : {};
  const [, resource, id, action, stepId] = path.split('/');
  const route = `${options.method ?? 'GET'} ${resource}`;
  const db = load();
  const today = todayIstanbul();
  const now = new Date().toISOString();
  const ok = (data?: unknown) => {
    save(db);
    return { success: true, data };
  };

  const counted = (d: DemoDb['dreams'][number]): Dream => {
    const steps = db.steps.filter((s) => s.dream_id === d.id);
    return {
      ...d,
      household_id: d.household_id ?? null,
      steps_total: steps.length,
      steps_done: steps.filter((s) => s.done_at).length,
    };
  };
  if (resource === 'household') {
    return ok(
      demoHousehold(
        db,
        db.dreams.map(counted),
        (dreamId, householdId) => {
          find(db.dreams, dreamId, 'Hayal').household_id = householdId;
        },
        {
          method: options.method ?? 'GET',
          path: path.split('/').slice(2),
          body,
          today,
        },
        (message) => {
          throw new DemoError(message);
        },
      ),
    );
  }
  if (resource === 'gifts' && id === 'open') {
    const gift = db.gifts.find((g) => g.code === action);
    if (!gift) throw new DemoError('Bu mektup bulunamadı. Gönderen geri almış olabilir.');
    const open = gift.opens_on <= today;
    if (options.method === 'POST' && open) gift.opened_at ??= now;
    return ok({
      to_name: gift.to_name,
      from_name: gift.from_name,
      opens_on: gift.opens_on,
      content: open ? gift.content : null,
      // Denerken alıcının gördüğü sayfa görünsün
      is_mine: false,
    } satisfies GiftView);
  }
  if (resource === 'ramadan') {
    return ok(
      demoRamadan(
        db,
        {
          method: options.method ?? 'GET',
          path: path.split('/').slice(2),
          body,
          today,
          now,
        },
        (date, content) => ({
          id: uid(),
          user_id: USER_ID,
          intention_id: null,
          lantern: true,
          entry_date: date,
          content,
          created_at: now,
          updated_at: null,
        }),
        (message) => {
          throw new DemoError(message);
        },
      ),
    );
  }
  if (resource === 'dreams' && action === 'steps') {
    if (find(db.dreams, id, 'Hayal').status !== 'active')
      throw new DemoError('Bu hayalin adımları artık değiştirilemez.');
    if (options.method === 'POST') {
      if (db.steps.filter((s) => s.dream_id === id).length >= MAX_STEPS)
        throw new DemoError(`Bir hayalin en fazla ${MAX_STEPS} adımı olabilir.`);
      const step = {
        id: uid(),
        dream_id: id,
        title: body.title,
        done_at: null,
        created_at: now,
      };
      db.steps.push(step);
      return ok(step);
    }
    const step = find(db.steps, stepId, 'Adım');
    if (options.method === 'DELETE') {
      db.steps = db.steps.filter((s) => s !== step);
      return ok();
    }
    if (body.title) step.title = body.title;
    if (body.done !== undefined) step.done_at = body.done ? (step.done_at ?? now) : null;
    return ok(step);
  }

  switch (route) {
    case 'GET dreams': {
      if (id === 'stats') {
        const count = (s: string) => db.dreams.filter((d) => d.status === s).length;
        const upcoming = db.dreams
          .filter(
            (d) => d.status === 'active' && d.next_remind_at && d.next_remind_at > now,
          )
          .map((d) => d.next_remind_at!)
          .sort();
        return ok({
          totalDreams: db.dreams.length,
          activeDreams: count('active'),
          fulfilledDreams: count('fulfilled'),
          abandonedDreams: count('abandoned'),
          fulfilledRate: db.dreams.length
            ? Math.round((count('fulfilled') / db.dreams.length) * 100)
            : 0,
          nextReminder: upcoming[0] ?? null,
          streakDays: 0,
        });
      }
      if (id) {
        const dream = find(db.dreams, id, 'Hayal');
        return ok({
          ...counted(dream),
          reminders: db.reminders.filter((r) => r.dream_id === id),
          steps: db.steps.filter((s) => s.dream_id === id),
          amens: demoAmens(db.household, dream),
        });
      }
      const status = params.get('status');
      return {
        success: true,
        ...paginate(
          db.dreams.filter((d) => !status || d.status === status).map(counted),
          params,
        ),
      };
    }
    case 'POST dreams': {
      const intervals: number[] = [...body.remind_intervals].sort((a, b) => a - b);
      const dates = intervals.map((m) => addMonths(now, m));
      const dream: DemoDb['dreams'][number] = {
        id: uid(),
        user_id: USER_ID,
        title: body.title,
        content: body.content,
        category: body.category,
        remind_intervals: intervals,
        remind_at: dates,
        next_remind_at: dates[0],
        reminded_count: 0,
        status: 'active',
        fulfilled_at: null,
        is_private: true,
        household_id: null,
        tags: [],
        created_at: now,
      };
      db.dreams.unshift(dream);
      db.reminders.push(
        ...intervals.map((m, i) => ({
          id: uid(),
          dream_id: dream.id,
          user_id: USER_ID,
          scheduled_at: dates[i],
          sent_at: null,
          month_number: m,
          response: null,
          responded_at: null,
          note: null,
          created_at: now,
        })),
      );
      return ok(counted(dream));
    }
    case 'PUT dreams': {
      if (action !== 'fulfill') break;
      const dream = find(db.dreams, id, 'Hayal');
      if (dream.status !== 'active')
        throw new DemoError('Bu hayale artık yanıt verilemez.');
      if (body.response === 'yes') {
        dream.status = 'fulfilled';
        dream.fulfilled_at = now;
      }
      const pending = db.reminders.find((r) => r.dream_id === id && !r.response);
      if (pending)
        Object.assign(pending, {
          response: body.response,
          responded_at: now,
          note: body.note ?? null,
        });
      return ok(counted(dream));
    }
    case 'DELETE dreams':
      find(db.dreams, id, 'Hayal').status = 'abandoned';
      db.reminders = db.reminders.filter((r) => r.dream_id !== id || r.sent_at);
      return ok();

    case 'GET gifts':
      return ok(db.gifts);
    case 'POST gifts': {
      const gift: GiftLetter = {
        ...body,
        id: uid(),
        code: uid(),
        opened_at: null,
        created_at: now,
      };
      db.gifts.unshift(gift);
      return ok(gift);
    }
    case 'DELETE gifts':
      find(db.gifts, id, 'Mektup');
      db.gifts = db.gifts.filter((g) => g.id !== id);
      return ok();

    case 'GET intentions':
      return ok(
        db.intentions.map((i) => {
          const dates = new Set(
            db.journal.filter((e) => e.intention_id === i.id).map((e) => e.entry_date),
          );
          return {
            ...i,
            due_today: i.is_active && isIntentionDue(i, today),
            done_today: dates.has(today),
            streak: computeStreak(i, dates, today),
          };
        }),
      );
    case 'POST intentions': {
      const intention: Intention = {
        note: null,
        weekday: null,
        month_day: null,
        email_prompt: true,
        ...body,
        id: uid(),
        user_id: USER_ID,
        is_active: true,
        created_at: now,
      };
      db.intentions.push(intention);
      return ok(intention);
    }
    case 'PATCH intentions':
      return ok(Object.assign(find(db.intentions, id, 'Niyet'), body));
    case 'DELETE intentions':
      db.intentions = db.intentions.filter((i) => i.id !== id);
      db.journal.forEach((e) => {
        if (e.intention_id === id) e.intention_id = null;
      });
      return ok();

    case 'GET journal': {
      const rows = [...db.journal]
        .sort(
          (a, b) =>
            b.entry_date.localeCompare(a.entry_date) ||
            b.created_at.localeCompare(a.created_at),
        )
        .map((e) => {
          const intention = db.intentions.find((i) => i.id === e.intention_id);
          return { ...e, intention: intention ? { title: intention.title } : null };
        });
      return { success: true, ...paginate(rows, params) };
    }
    case 'POST journal': {
      const date = body.entry_date ?? today;
      if (
        body.intention_id &&
        db.journal.some(
          (e) => e.intention_id === body.intention_id && e.entry_date === date,
        )
      ) {
        throw new DemoError(
          'Bu niyet için o güne zaten yazdın. Mevcut yazını düzenleyebilirsin.',
        );
      }
      const entry: JournalEntry = {
        id: uid(),
        user_id: USER_ID,
        intention_id: body.intention_id ?? null,
        entry_date: date,
        content: body.content,
        created_at: now,
        updated_at: null,
      };
      db.journal.push(entry);
      return ok(entry);
    }
    case 'PUT journal':
      return ok(
        Object.assign(find(db.journal, id, 'Yazı'), {
          content: body.content,
          updated_at: now,
        }),
      );
    case 'DELETE journal':
      db.journal = db.journal.filter((e) => e.id !== id);
      return ok();

    case 'GET inspirations': {
      const index =
        id === 'random'
          ? Math.floor(Math.random() * INSPIRATIONS.length)
          : Number(today.slice(-2)) % INSPIRATIONS.length;
      const inspiration = {
        id: String(index),
        source_type: 'quran',
        ...INSPIRATIONS[index],
      };
      return ok(
        id === 'random'
          ? inspiration
          : { id: today, date: today, inspiration_id: inspiration.id, inspiration },
      );
    }

    case 'GET auth':
      if (id === 'me') return ok(db.user);
      if (id === 'export') return ok({ exported_at: now, ...db });
      break;
    case 'PUT auth':
      return ok(Object.assign(db.user, body));
    case 'DELETE auth':
      save(emptyDb());
      return { success: true };
  }
  throw new DemoError('Bu işlem demo modunda kullanılamıyor.');
}
