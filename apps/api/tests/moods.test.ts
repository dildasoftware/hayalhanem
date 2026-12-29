import fs from 'fs';
import path from 'path';
import { MOODS } from '@hayalhanem/shared';

const seed = fs.readFileSync(
  path.join(__dirname, '../../../packages/database/seed.sql'),
  'utf8',
);
const sql = (s: string) => `'${s.replace(/'/g, "''")}'`;

test('hâllerdeki her söz seed.sql içindeki denetlenmiş kayıtla birebir aynı', () => {
  const rows = seed.split('gen_random_uuid()').slice(1);
  for (const mood of MOODS) {
    expect(mood.passages).toHaveLength(3);
    for (const { text, arabic, source } of mood.passages) {
      const row = rows.find((r) => r.includes(sql(text)) && r.includes(sql(source)));
      expect(row).toBeDefined();
      expect(row).toMatch(/true\)/);
      if (arabic) expect(row).toContain(sql(arabic));
    }
  }
});
