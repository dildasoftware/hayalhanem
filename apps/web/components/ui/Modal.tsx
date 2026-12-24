'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Tarayıcının kendi <dialog>'u: odak hapsi, Escape ve arka plan kilidi hazır gelir. */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="modal-baslik"
      className="w-[min(34rem,calc(100vw-2rem))] rounded-lg bg-kagit p-0 text-murekkep backdrop:bg-gece/70"
    >
      <div className="p-6 md:p-8">
        <h2 id="modal-baslik" className="mb-4 text-ara">
          {title}
        </h2>
        {isOpen && children}
      </div>
    </dialog>
  );
}
