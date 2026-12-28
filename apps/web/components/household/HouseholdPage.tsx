'use client';

import { useLoad } from '../../hooks/useLoad';
import { getHousehold } from '../../lib/api';
import Notice from '../ui/Notice';
import HouseholdHome from './HouseholdHome';
import HouseholdStart from './HouseholdStart';

export default function HouseholdPage() {
  const home = useLoad(async () => (await getHousehold()).data ?? null);

  if (home.data) return <HouseholdHome home={home.data} reload={home.reload} />;
  if (!home.loading && !home.error) return <HouseholdStart onCreated={home.reload} />;
  return (
    <section className="gece relative min-h-svh bg-gece text-white">
      <div className="sayfa relative pt-32 text-xl">
        {home.error ? (
          <Notice tone="error" onRetry={home.reload}>
            {home.error}
          </Notice>
        ) : (
          'Kapı açılıyor…'
        )}
      </div>
    </section>
  );
}
