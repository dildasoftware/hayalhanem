import type { ReactNode } from 'react';

const styles = {
  error: 'bg-red-500/10 border-red-500/30 text-red-300',
  success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
  info: 'bg-accent/10 border-accent/30 text-accent-200',
};

/** Satır içi bilgi / hata / başarı kutusu. */
export default function Notice({
  tone = 'info',
  children,
  onRetry,
}: {
  tone?: keyof typeof styles;
  children: ReactNode;
  onRetry?: () => void;
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${styles[tone]}`}
    >
      <div>{children}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="underline underline-offset-4 hover:no-underline"
        >
          Tekrar dene
        </button>
      )}
    </div>
  );
}
