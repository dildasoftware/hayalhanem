/**
 * @module lib/demoHousehold
 * Demo modunda hane halkı. Tek tarayıcıda başka kimse olmadığı için hane kurulunca iki
 * örnek kişi eklenir; adlarında "(örnek)" yazar.
 */

import {
  addDays,
  INVITE_DAYS,
  isLetterOpen,
  readablePages,
  type Household,
  type HouseholdLetter,
  type HouseholdMember,
  type SharedDream,
} from '@hayalhanem/shared';

const ME = 'demo-user-id';
const SAMPLES = ['Zeynep (örnek)', 'Yusuf (örnek)'];

interface Page {
  user_id: string;
  name: string;
  content: string;
}
interface Letter {
  id: string;
  title: string;
  opens_on: string;
  mine: boolean;
  pages: Page[];
}

export interface DemoHousehold {
  id: string;
  name: string;
  invite: Household['invite'];
  members: HouseholdMember[];
  /** Örnek kişilerin paylaştığı hayaller; kullanıcınınkiler hayal listesinden gelir */
  dreams: SharedDream[];
  letters: Letter[];
}

interface MyDream {
  id: string;
  title: string;
  household_id: string | null;
  steps_done: number;
  status: string;
  created_at: string;
}

const uid = () => crypto.randomUUID();
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

function open(name: string, today: string): DemoHousehold {
  const sample = (
    i: number,
    title: string,
    steps_done: number,
    fulfilled: boolean,
    amens: string[],
  ): SharedDream => ({
    id: uid(),
    title,
    owner_name: SAMPLES[i],
    is_mine: false,
    steps_done,
    fulfilled,
    created_at: daysAgo(90 - steps_done),
    amens,
    my_amen: false,
  });
  return {
    id: uid(),
    name,
    invite: null,
    members: [
      {
        id: ME,
        name: 'Demo Kullanıcı',
        joined_at: daysAgo(100),
        is_owner: true,
        is_me: true,
      },
      ...SAMPLES.map((n, i) => ({
        id: `ornek-${i}`,
        name: n,
        joined_at: daysAgo(99 - i),
        is_owner: false,
        is_me: false,
      })),
    ],
    dreams: [
      sample(0, 'Mahalleye kütüphane açmak', 5, false, [SAMPLES[1]]),
      sample(1, 'Ney üflemeyi öğrenmek', 2, false, []),
      sample(0, 'Dedemin bahçesini canlandırmak', 7, true, [SAMPLES[1]]),
    ],
    letters: [
      {
        id: uid(),
        title: 'Geçen yazdan bugüne',
        opens_on: addDays(today, -1),
        mine: false,
        pages: [
          {
            user_id: 'ornek-0',
            name: SAMPLES[0],
            content:
              'Bu satırları balkonda, çay demlenirken yazıyorum. Umarım okuduğumuz gün yine aynı sofradayızdır.',
          },
          {
            user_id: 'ornek-1',
            name: SAMPLES[1],
            content:
              'O gün geldiğinde ney çalabiliyor olacağım. Yazdım, artık kaçış yok.',
          },
        ],
      },
    ],
  };
}

/** /household uçlarının demo karşılığı; hata metinlerini `fail` fırlatır. */
export function demoHousehold(
  db: { household: DemoHousehold | null },
  mine: MyDream[],
  setShared: (dreamId: string, householdId: string | null) => void,
  request: {
    method: string;
    path: string[];
    body: Record<string, unknown>;
    today: string;
  },
  fail: (message: string) => never,
): unknown {
  const { method, path, body, today } = request;
  const [what, id, action] = path;
  const at =
    `${method} ${[what, action ?? (what === 'letters' && id ? ':id' : '')].filter(Boolean).join('/')}`.trim();

  if (at === 'GET invite')
    return { name: 'Örnek hane', owner_name: SAMPLES[0], member_count: 2 };
  if (at === 'POST' || at === 'POST join') {
    if (db.household) fail('Zaten bir hanedesin. Önce ondan ayrılman gerekir.');
    db.household = open((body.name as string) ?? 'Örnek hane', today);
    return undefined;
  }
  const h = db.household;
  if (at === 'GET' && !h) return null;
  if (!h) return fail('Henüz bir hanede değilsin.');

  const view = (l: Letter): HouseholdLetter => ({
    id: l.id,
    title: l.title,
    opens_on: l.opens_on,
    is_open: isLetterOpen(l.opens_on, today),
    writers: l.pages.map((p) => p.name),
    i_wrote: l.pages.some((p) => p.user_id === ME),
    can_delete: l.mine && l.pages.every((p) => p.user_id === ME),
  });
  const letter = (): Letter =>
    h.letters.find((l) => l.id === id) ?? fail('Mektup bulunamadı.');

  switch (at) {
    case 'GET':
      return {
        id: h.id,
        name: h.name,
        is_owner: true,
        invite: h.invite,
        members: h.members,
        dreams: [
          ...mine
            .filter((d) => d.household_id && d.status !== 'abandoned')
            .map((d) => ({
              id: d.id,
              title: d.title,
              owner_name: h.members[0].name,
              is_mine: true,
              steps_done: d.steps_done,
              fulfilled: d.status === 'fulfilled',
              created_at: d.created_at,
              amens: demoAmens(h, d),
              my_amen: false,
            })),
          ...h.dreams,
        ],
        letters: [...h.letters]
          .sort((a, b) => a.opens_on.localeCompare(b.opens_on))
          .map(view),
      } satisfies Household;
    case 'PATCH':
      h.name = body.name as string;
      return undefined;
    case 'POST invite':
      h.invite = {
        code: 'demo',
        expires_at: new Date(Date.now() + INVITE_DAYS * 86_400_000).toISOString(),
      };
      return h.invite;
    case 'DELETE invite':
      h.invite = null;
      return undefined;
    case 'DELETE members':
      if (id === ME) {
        mine.forEach((d) => setShared(d.id, null));
        db.household = null;
        return undefined;
      }
      {
        const gone = h.members.find((m) => m.id === id) ?? fail('Üye bulunamadı.');
        h.members = h.members.filter((m) => m !== gone);
        h.dreams = h.dreams.filter((d) => d.owner_name !== gone.name);
        h.invite = null;
      }
      return undefined;
    case 'PUT dreams/share':
      setShared(id, body.shared ? h.id : null);
      return undefined;
    case 'POST dreams/amen': {
      const dream = h.dreams.find((d) => d.id === id) ?? fail('Hayal bulunamadı.');
      if (!dream.my_amen) dream.amens.push(h.members[0].name);
      dream.my_amen = true;
      return undefined;
    }
    case 'POST letters': {
      if ((body.opens_on as string) <= today) fail('Mektup en erken yarın açılabilir.');
      const created: Letter = {
        id: uid(),
        title: body.title as string,
        opens_on: body.opens_on as string,
        mine: true,
        pages: [],
      };
      h.letters.push(created);
      return { id: created.id };
    }
    case 'GET letters/:id': {
      const l = letter();
      const shown = view(l);
      return {
        ...shown,
        pages: readablePages(l.pages, ME, shown.is_open).map((p) => ({
          name: p.name,
          content: p.content,
          is_mine: p.user_id === ME,
        })),
      };
    }
    case 'DELETE letters/:id':
      h.letters = h.letters.filter((l) => l !== letter());
      return undefined;
    case 'PUT letters/page': {
      const l = letter();
      if (isLetterOpen(l.opens_on, today))
        fail('Bu mektup açıldı, artık sayfa eklenemez.');
      const page = l.pages.find((p) => p.user_id === ME);
      if (page) page.content = body.content as string;
      else
        l.pages.push({
          user_id: ME,
          name: h.members[0].name,
          content: body.content as string,
        });
      return undefined;
    }
    case 'DELETE letters/page': {
      const l = letter();
      l.pages = l.pages.filter((p) => p.user_id !== ME);
      return undefined;
    }
  }
  return fail('Bu işlem demo modunda kullanılamıyor.');
}

/** Paylaşılan hayale örnek kişilerden ilki âmin demiş görünür */
export function demoAmens(
  household: DemoHousehold | null,
  dream: { household_id: string | null },
): string[] {
  const first = household?.members.find((m) => !m.is_me);
  return dream.household_id && first ? [first.name] : [];
}
