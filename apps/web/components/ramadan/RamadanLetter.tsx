'use client';

import { useState } from 'react';
import type { Ramadan, RamadanBook } from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { deleteRamadanLetter, saveRamadanLetter } from '../../lib/api';
import { formatDate } from '../../lib/date';
import Envelope from '../dashboard/Envelope';
import EntryForm from '../journal/EntryForm';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';

/** Kendine yazılan, bayram sabahı açılan mektup. */
export default function RamadanLetter({
  ramadan,
  letter,
  onChange,
}: {
  ramadan: Ramadan;
  letter: RamadanBook['letter'];
  onChange: () => Promise<void>;
}) {
  const [rewriting, setRewriting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const open = ramadan.stage === 'after';
  if (open && !letter) return null;

  const remove = async () => {
    setError(null);
    try {
      await deleteRamadanLetter();
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    }
    setConfirm(false);
  };

  return (
    <section aria-labelledby="letter-heading" className="max-w-3xl">
      <h2 id="letter-heading" className="text-baslik">
        {open ? 'Bayram mektubun' : 'Bayram sabahındaki sana'}
      </h2>
      {error && <Notice tone="error">{error}</Notice>}
      {letter && !rewriting ? (
        <>
          <Envelope
            key={String(open)}
            sealed
            locked={!open}
            note={
              open
                ? `${formatDate(letter.written_at)} günü yazdın. Mührünü kır.`
                : `Mühürlendi. ${formatDate(ramadan.bayram)}, bayram sabahı açılacak.`
            }
          >
            <p className="satirli whitespace-pre-wrap break-words text-xl md:text-2xl">
              {letter.content}
            </p>
          </Envelope>
          {!open && (
            <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 text-xl">
              <button className="bag" onClick={() => setRewriting(true)}>
                Baştan yaz
              </button>
              <button
                className="text-lal underline underline-offset-4"
                onClick={() => setConfirm(true)}
              >
                Mektubu sil
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="mb-6 mt-3 text-xl">
            Bu Ramazan’dan ne umuyorsun, bayramda kendine ne söylemek istersin? Mektup{' '}
            {formatDate(ramadan.bayram)} sabahına kadar mühürlü kalır, sen de okuyamazsın.
          </p>
          <EntryForm
            label="Mektubun"
            rows={8}
            draftKey="bayram-mektubu"
            submitLabel="Mühürle"
            onCancel={rewriting ? () => setRewriting(false) : undefined}
            onSave={async (content) => {
              await saveRamadanLetter(content);
              setRewriting(false);
              await onChange();
            }}
          />
          {rewriting && (
            <p className="mt-4 text-xl">
              Mühürlediğinde önceki mektubun yerine bu geçer.
            </p>
          )}
        </>
      )}

      <Modal isOpen={confirm} onClose={() => setConfirm(false)} title="Mektubu sil">
        <p className="mb-6 text-xl">Mektubun silinir. Bunu geri alamazsın.</p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Vazgeç
          </Button>
          <Button onClick={remove}>Mektubu sil</Button>
        </div>
      </Modal>
    </section>
  );
}
