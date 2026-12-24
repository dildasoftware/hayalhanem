/**
 * seed.sql içindeki "verified" ayet ve hadislerin Arapça metnini açık veri kümeleriyle
 * karşılaştırır. Yeni söz ekledikten sonra çalıştır: npm run verify-sources -w packages/database
 *
 * Neyi garanti eder: Arapça metin o ayette ya da bir hadis kitabında gerçekten geçiyor.
 * Neyi etmez: Türkçe mealin isabeti, hadisin sıhhat derecesi ve bab numarası. Onlara ehli bakmalı.
 */
import { readFileSync } from 'node:fs';

const QURAN = 'https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions';
const HADITH = 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions';
const BOOKS = {
  buhari: 'bukhari',
  muslim: 'muslim',
  'ebu davud': 'abudawud',
  tirmizi: 'tirmidhi',
  'ibn mace': 'ibnmajah',
  nesai: 'nasai',
};
const SURAHS = (
  'fatiha bakara aliimran nisa maide enam araf enfal tevbe yunus hud yusuf rad ibrahim hicr nahl ' +
  'isra kehf meryem taha enbiya hac muminun nur furkan suara neml kasas ankebut rum lokman secde ' +
  'ahzab sebe fatir yasin saffat sad zumer mumin fussilet sura zuhruf duhan casiye ahkaf muhammed ' +
  'fetih hucurat kaf zariyat tur necm kamer rahman vakia hadid mucadele hasr mumtehine saf cuma ' +
  'munafikun tegabun talak tahrim mulk kalem hakka mearic nuh cin muzzemmil muddessir kiyame insan ' +
  'murselat nebe naziat abese tekvir infitar mutaffifin insikak buruc tarik ala gasiye fecr beled ' +
  'sems leyl duha insirah tin alak kadir beyyine zilzal adiyat karia tekasur asr humeze fil kureys ' +
  'maun kevser kafirun nasr tebbet ihlas felak nas'
).split(' ');

const latin = (s) =>
  s
    .replace(/\(.*?\)/g, '')
    .toLocaleLowerCase('tr')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[^a-z ]/g, '');
const arabic = (s) =>
  s
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replaceAll('ى', 'ي')
    .replaceAll('ؤ', 'و')
    .replaceAll('ئ', 'ي')
    .replaceAll('ة', 'ه')
    .replace(/[^ا-ي]/g, '')
    .replaceAll('ـ', '');
const grams = (s, n = 7) =>
  new Set(
    Array.from({ length: Math.max(0, s.length - n + 1) }, (_, i) => s.slice(i, i + n)),
  );
const overlap = (a, b) => [...a].filter((g) => b.has(g)).length / (a.size || 1);

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

const sql = readFileSync(new URL('../seed.sql', import.meta.url), 'utf8');
const ROW =
  /\(gen_random_uuid\(\),\s*'((?:[^']|'')*)',\s*(NULL|'(?:[^']|'')*'),\s*'((?:[^']|'')*)',\s*'(\w+)',\s*'\w+',\s*(true|false)\)/g;
const rows = [...sql.matchAll(ROW)].map(([, text, ar, source, type, verified]) => ({
  text: text.replaceAll("''", "'"),
  ar: ar === 'NULL' ? '' : arabic(ar),
  source: source.replaceAll("''", "'"),
  type,
  verified: verified === 'true',
}));
const checked = rows.filter((r) => r.verified);
if (!checked.length) throw new Error('seed.sql okunamadı');

const quran = new Map(
  (await get(`${QURAN}/ara-quransimple.min.json`)).quran.map((v) => [
    `${v.chapter}:${v.verse}`,
    arabic(v.text),
  ]),
);
const hadiths = new Map();
for (const book of Object.values(BOOKS)) {
  const { hadiths: list } = await get(`${HADITH}/ara-${book}.min.json`);
  hadiths.set(
    book,
    list.map((h) => ({ no: h.hadithnumber, grams: grams(arabic(h.text)) })),
  );
}

const problems = [];
for (const row of checked) {
  if (row.type === 'quran') {
    const m = /^(.+?) Suresi, (\d+)(?:-(\d+))?/.exec(row.source);
    const surah = m ? SURAHS.indexOf(latin(m[1]).replaceAll(' ', '')) + 1 : 0;
    let verse = '';
    for (let v = Number(m?.[2]); v <= Number(m?.[3] ?? m?.[2]); v++)
      verse += quran.get(`${surah}:${v}`) ?? '';
    if (!row.ar || !verse || overlap(grams(row.ar), grams(verse)) < 0.95)
      problems.push(`${row.source}: Arapça metin ayetle uyuşmuyor`);
    continue;
  }
  const books = Object.keys(BOOKS).filter((b) => latin(row.source).includes(b));
  const mine = grams(row.ar);
  const best = Math.max(
    0,
    ...books.flatMap((b) => hadiths.get(BOOKS[b]).map((h) => overlap(mine, h.grams))),
  );
  if (best < 0.7)
    problems.push(
      `${row.source}: metin kitapta bulunamadı (benzerlik ${best.toFixed(2)})`,
    );
}

console.log(
  `${checked.length} kayıt denetlendi, ${rows.length - checked.length} kayıt gizli (doğrulanmamış).`,
);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Hepsi kaynağıyla uyuşuyor.');
