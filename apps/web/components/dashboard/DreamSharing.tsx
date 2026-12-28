'use client';

import { useState } from 'react';
import Link from 'next/link';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import { getHousehold, shareDream } from '../../lib/api';
import { joinNames } from '../../lib/names';
import Button from '../ui/Button';
import Notice from '../ui/Notice';

/** Hayali hane bahçesine dikme ve âmin diyenler. */
export default function DreamSharing({
  dreamId,
  householdId,
  amens,
  onChange,
}: {
  dreamId: string;
  householdId: string | null;
  amens: string[];
  onChange: () => Promise<void>;
}) {
  const home = useLoad(async () => (await getHousehold()).data ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    setSaving(true);
    setError(null);
    try {
      await shareDream(dreamId, !householdId);
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (home.loading && !home.data) return null;
  return (
    <section aria-labelledby="sharing-heading">
      <h2 id="sharing-heading" className="text-ara">
        Hane halkın
      </h2>
      {amens.length > 0 && (
        <p className="mt-3 text-xl font-bold text-cini">{joinNames(amens)} âmin dedi.</p>
      )}
      {home.error ? (
        <Notice tone="error" onRetry={home.reload}>
          {home.error}
        </Notice>
      ) : !home.data ? (
        <p className="mt-3 text-xl">
          Sevdiklerin bu hayale âmin desin ister misin?{' '}
          <Link href="/hane" className="bag">
            Haneni kur
          </Link>
        </p>
      ) : (
        <>
          <p className="mt-3 max-w-xl text-xl">
            {householdId
              ? `Bu ağaç ${home.data.name} bahçesinde de büyüyor. Mektubunu ve adımlarını yalnızca sen görüyorsun.`
              : `Paylaşırsan ${home.data.name} bu hayalin yalnızca adını ve ağacını görür. Mektubun ve adımların sende kalır.`}
          </p>
          <Button
            variant={householdId ? 'ghost' : 'secondary'}
            onClick={toggle}
            loading={saving}
            className={`mt-5 ${householdId ? '-ml-6 underline underline-offset-4' : ''}`}
          >
            {householdId ? 'Paylaşmayı bırak' : 'Hanenle paylaş'}
          </Button>
        </>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </section>
  );
}
