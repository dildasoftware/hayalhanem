import type { ReactNode } from 'react';

const styles = {
  error: 'border-lal bg-lal/10 text-lal-koyu',
  success: 'border-cini bg-cini/10 text-cini',
  info: 'border-safran bg-safran/20 text-murekkep',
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
      className={`flex flex-wrap items-center justify-between gap-3 border-l-4 px-4 py-3 text-xl ${styles[tone]}`}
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
