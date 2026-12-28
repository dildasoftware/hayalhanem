'use client';

import { useState } from 'react';
import { MAX_HOUSEHOLD } from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { createHousehold } from '../../lib/api';
import { isDemoMode } from '../../lib/supabase';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import Doorstep from './Doorstep';

export default function HouseholdStart({
  onCreated,
}: {
  onCreated: () => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createHousehold(name.trim());
      await onCreated();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Doorstep title="Haneni kur, sevdiklerini çağır">
      <p>
        Paylaştığınız hayaller ortak bir bahçede büyür. Birbirinizin hayaline âmin der,
        seçtiğiniz gün hep birlikte açılacak bir mektup yazarsınız.
      </p>
      <p>
        Hanedekiler yalnızca senin paylaştığın hayallerin adını ve ağacını görür. Bir
        hanede en fazla {MAX_HOUSEHOLD} kişi olabilir.
      </p>
      <form onSubmit={create} className="space-y-4">
        <label htmlFor="hane-adi" className="block font-bold">
          Hanenin adı
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            id="hane-adi"
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
            placeholder="Yılmaz hanesi"
            className="min-w-0 flex-1 basis-56 rounded-md border-2 border-white/50 bg-gece/60 px-4 py-3 placeholder:text-white/60 focus:border-safran focus:outline-none"
          />
          <Button type="submit" loading={saving} disabled={name.trim().length < 2}>
            Haneyi kur
          </Button>
        </div>
      </form>
      {error && <Notice tone="error">{error}</Notice>}
      {isDemoMode && (
        <p className="text-lg text-white/80">
          Demoda haneye iki örnek kişi eklenir, böylece her şeyi deneyebilirsin.
        </p>
      )}
      <p className="text-lg">
        Birinin hanesine mi katılacaksın? Sana gönderdiği davet bağlantısını aç.
      </p>
    </Doorstep>
  );
}
