'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addDays, HOLY_DAYS, type HouseholdLetter } from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { createLetter } from '../../lib/api';
import { formatDate, todayIstanbul } from '../../lib/date';
import { joinNames } from '../../lib/names';
import WaxSeal from '../scene/WaxSeal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';

/** Ailelerin bir araya geldiği günler */
const GATHERINGS = ['Ramazan Bayramı', 'Kurban Bayramı'];

export default function Letters({ letters }: { letters: HouseholdLetter[] }) {
  const [writing, setWriting] = useState(false);
  // Sıradaki mektuplar önce, açılmışlar yeniden eskiye
  const ordered = [
    ...letters.filter((l) => !l.is_open),
    ...letters.filter((l) => l.is_open).reverse(),
  ];
  return (
    <section aria-labelledby="letters-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 id="letters-heading" className="text-baslik">
          Birlikte yazılan mektuplar
        </h2>
        <Button variant="secondary" onClick={() => setWriting(true)}>
          Yeni mektup başlat
        </Button>
      </div>
      <p className="max-w-xl text-xl">
        Herkes kendi sayfasını yazar. Seçtiğiniz gün gelene kadar kimse ötekinin sayfasını
        okuyamaz.
      </p>
      <ul className="mt-6">
        {ordered.map((l) => (
          <li key={l.id}>
            <Link
              href={`/hane/mektup/${l.id}`}
              className="group flex items-center gap-5 border-b-2 border-murekkep/15 py-5 transition-colors hover:border-murekkep"
            >
              <WaxSeal broken={l.is_open} className="h-14 w-14 shrink-0" />
              <div className="min-w-0">
                <h3 className="break-words text-ara group-hover:text-lal">{l.title}</h3>
                <p className="text-murekkep/80">
                  {l.is_open
                    ? `${formatDate(l.opens_on)} günü açıldı`
                    : `${formatDate(l.opens_on)} günü açılacak`}
                  {l.writers.length > 0
                    ? `. ${joinNames(l.writers)} yazdı`
                    : '. Henüz kimse yazmadı'}
                  {!l.is_open && !l.i_wrote && l.writers.length > 0 && ', seni bekliyor'}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Modal
        isOpen={writing}
        onClose={() => setWriting(false)}
        title="Yeni mektup başlat"
      >
        <NewLetter />
      </Modal>
    </section>
  );
}

function NewLetter() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [today, setToday] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setToday(todayIstanbul()), []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { data } = await createLetter(title.trim(), date);
      router.push(`/hane/mektup/${data!.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <Input
        label="Mektubun adı"
        value={title}
        maxLength={120}
        placeholder="Bayram sofrasına mektup"
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <div>
        <Input
          label="Hangi gün açılsın?"
          type="date"
          value={date}
          min={today ? addDays(today, 1) : undefined}
          max={today ? addDays(today, 3650) : undefined}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        <div className="mt-3 flex flex-wrap gap-3">
          {today &&
            HOLY_DAYS.filter((d) => d.date > today && GATHERINGS.includes(d.name)).map(
              (d) => (
                <button
                  key={d.date}
                  type="button"
                  aria-pressed={date === d.date}
                  onClick={() => setDate(d.date)}
                  className="rounded-md border-2 border-murekkep/25 px-4 py-1.5 aria-pressed:border-murekkep aria-pressed:bg-murekkep aria-pressed:text-white"
                >
                  {d.name} {d.date.slice(0, 4)}
                </button>
              ),
            )}
        </div>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" loading={saving} disabled={!title.trim() || !date}>
        Mektubu başlat
      </Button>
    </form>
  );
}
