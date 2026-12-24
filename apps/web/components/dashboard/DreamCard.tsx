import Link from 'next/link';
import { DREAM_CATEGORY_LABELS, type Dream } from '@hayalhanem/shared';
import { CATEGORY_ICONS } from '../../lib/constants';
import { formatDate } from '../../lib/date';

/** Listede tek hayal. İçerik bilerek gösterilmez; mühür detay sayfasında açılır. */
export default function DreamCard({ dream }: { dream: Dream }) {
  const fulfilled = dream.status === 'fulfilled';
  return (
    <Link
      href={`/hayal/${dream.id}`}
      className={`group flex h-full flex-col rounded-2xl border p-6 transition-colors ${
        fulfilled
          ? 'border-accent/50 bg-accent/10 hover:border-accent'
          : 'border-white/10 bg-white/5 hover:border-accent/40'
      }`}
    >
      <p className="text-sm text-surface/70">
        <span aria-hidden="true">{CATEGORY_ICONS[dream.category]}</span>{' '}
        {DREAM_CATEGORY_LABELS[dream.category]}
      </p>
      <h3 className="mt-2 mb-6 text-xl font-playfair font-semibold text-surface group-hover:text-accent transition-colors break-words">
        {dream.title}
      </h3>
      <p className="mt-auto text-surface/70">
        {fulfilled && dream.fulfilled_at
          ? `✨ ${formatDate(dream.fulfilled_at)} günü gerçekleşti`
          : dream.next_remind_at
            ? `⏳ ${formatDate(dream.next_remind_at)} günü sana dönecek`
            : `Mühür: ${formatDate(dream.created_at)}`}
      </p>
    </Link>
  );
}
