import Link from 'next/link';
import {
  daysBetween,
  DREAM_CATEGORY_LABELS,
  TREE_STAGE_LABELS,
  treeStage,
  type Dream,
} from '@hayalhanem/shared';
import { formatDate } from '../../lib/date';

function when(dream: Dream, today: string): string {
  if (dream.fulfilled_at) return `${formatDate(dream.fulfilled_at)} günü gerçekleşti`;
  if (!dream.next_remind_at) return 'Yanıtını bekliyor';
  const days = daysBetween(today, dream.next_remind_at.slice(0, 10));
  return days <= 0 ? 'Bugün dönüyor' : `${days} gün sonra dönecek`;
}

/** Defter satırı. İçerik bilerek gösterilmez; mühür detay sayfasında açılır. */
export default function DreamRow({ dream, today }: { dream: Dream; today: string }) {
  return (
    <Link
      href={`/hayal/${dream.id}`}
      className="group flex flex-col gap-1 border-b-2 border-murekkep/15 py-5 transition-colors hover:border-murekkep md:flex-row md:items-baseline md:justify-between md:gap-8"
    >
      <h3 className="min-w-0 break-words text-ara group-hover:text-lal">{dream.title}</h3>
      <p className="shrink-0 text-murekkep/80">
        {TREE_STAGE_LABELS[treeStage(dream.steps_done, dream.status === 'fulfilled')]}
        {dream.steps_total > 0 && `, ${dream.steps_done}/${dream.steps_total} adım`}
        {`, ${DREAM_CATEGORY_LABELS[dream.category]}, ${when(dream, today)}`}
      </p>
    </Link>
  );
}
