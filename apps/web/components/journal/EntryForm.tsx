'use client';

import { useState } from 'react';
import { errorMessage } from '../../hooks/useLoad';
import Button from '../ui/Button';
import { Textarea } from '../ui/Input';
import Notice from '../ui/Notice';

/** Günlük metni yazma / düzenleme alanı. onSave hata fırlatırsa metin kaybolmaz. */
export default function EntryForm({
  label,
  initial = '',
  submitLabel = 'Günlüğe ekle',
  maxLength = 10000,
  rows,
  onSave,
  onCancel,
}: {
  label: string;
  initial?: string;
  submitLabel?: string;
  maxLength?: number;
  rows?: number;
  onSave: (content: string) => Promise<void>;
  onCancel?: () => void;
}) {
  const [content, setContent] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave(content.trim());
      setContent('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <Notice tone="error">{error}</Notice>}
      <Textarea
        label={label}
        value={content}
        maxLength={maxLength}
        rows={rows}
        onChange={(e) => setContent(e.target.value)}
      />
      <div className="flex gap-3">
        <Button
          type="submit"
          variant="primary"
          size="sm"
          loading={saving}
          disabled={!content.trim()}
        >
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Vazgeç
          </Button>
        )}
      </div>
    </form>
  );
}
