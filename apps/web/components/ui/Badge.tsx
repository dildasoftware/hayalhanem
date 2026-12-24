import React from 'react';
import type { DreamStatus } from '@hayalhanem/shared';

/** Props for the Badge component */
interface BadgeProps {
  /** Dream status to display */
  status: DreamStatus;
  /** Optional additional CSS classes */
  className?: string;
}

const statusConfig: Record<
  DreamStatus,
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  active: {
    label: 'Aktif',
    bgClass: 'bg-blue-500/15 border-blue-400/30',
    textClass: 'text-blue-300',
    dotClass: 'bg-blue-400',
  },
  fulfilled: {
    label: 'Gerçekleşti',
    bgClass: 'bg-accent/15 border-accent/30',
    textClass: 'text-accent-300',
    dotClass: 'bg-accent',
  },
  abandoned: {
    label: 'Bırakıldı',
    bgClass: 'bg-gray-500/15 border-gray-400/30',
    textClass: 'text-gray-400',
    dotClass: 'bg-gray-400',
  },
};

/**
 * Status badge for dream states (active / fulfilled / abandoned).
 * Displays a colored dot and localized status label.
 * @param props - Badge props including status and optional className
 */
export default function Badge({ status, className = '' }: BadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1 rounded-full
        text-xs font-medium font-crimson border
        ${config.bgClass} ${config.textClass}
        ${className}
      `.trim()}
      role="status"
      aria-label={`Durum: ${config.label}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
}
