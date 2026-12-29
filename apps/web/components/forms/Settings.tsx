'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import {
  deleteAccount,
  exportMyData,
  getCurrentUser,
  updateProfile,
} from '../../lib/api';
import { clearDrafts } from '../../lib/draft';
import { turnOffPush } from '../../lib/push';
import { isSimpleView, setSimpleView } from '../../lib/simpleView';
import { supabase } from '../../lib/supabase';
import InstallApp from '../pwa/InstallApp';
import PushToggle from '../pwa/PushToggle';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';

type Message = { tone: 'success' | 'error'; text: string };

export default function Settings() {
  const {
    data: user,
    error,
    reload,
  } = useLoad(async () => (await getCurrentUser()).data!);
  const [name, setName] = useState('');
  const [emails, setEmails] = useState(true);
  const [evenings, setEvenings] = useState(false);
  const [simple, setSimple] = useState(false);
  useEffect(() => setSimple(isSimpleView()), []);
  const [busy, setBusy] = useState<'save' | 'export' | 'delete' | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmails(user.email_reminders);
    setEvenings(user.ramadan_reminder);
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('save');
    try {
      await updateProfile({
        name: name.trim(),
        email_reminders: emails,
        ramadan_reminder: evenings,
      });
      setMessage({ tone: 'success', text: 'Ayarların kaydedildi.' });
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  };

  const download = async () => {
    setBusy('export');
    try {
      const { data } = await exportMyData();
      const href = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      );
      const link = document.createElement('a');
      link.href = href;
      link.download = 'hayalhanem-verilerim.json';
      link.click();
      URL.revokeObjectURL(href);
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  };

  const remove = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('delete');
    setDeleteError(null);
    try {
      await deleteAccount(password);
      await turnOffPush().catch(() => undefined);
      clearDrafts();
      await supabase.auth.signOut();
      window.location.href = '/';
    } catch (err) {
      setDeleteError(errorMessage(err));
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-14 px-5 pb-24 pt-32">
      <h1 className="text-baslik">Ayarlar</h1>
      {error && (
        <Notice tone="error" onRetry={reload}>
          {error}
        </Notice>
      )}
      {message && <Notice tone={message.tone}>{message.text}</Notice>}

      {user && (
        <>
          <form onSubmit={save} className="space-y-6">
            <Input
              label="Adın"
              value={name}
              minLength={2}
              maxLength={100}
              onChange={(e) => setName(e.target.value)}
              required
              hint={`E-posta: ${user.email}`}
            />
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 shrink-0 accent-[#C21F3A]"
                checked={emails}
                onChange={(e) => setEmails(e.target.checked)}
              />
              <span>
                Hatırlatmalar e-postayla da gelsin
                <span className="block text-murekkep/80">
                  Kapatırsan mektupların burada seni bekler.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 shrink-0 accent-[#C21F3A]"
                checked={evenings}
                onChange={(e) => setEvenings(e.target.checked)}
              />
              <span>
                Ramazan’ı hatırlat
                <span className="block text-murekkep/80">
                  Ramazan’a kadar haftada bir hazırlık adımların, Ramazan’da her akşam
                  kandilin. O akşam yazdıysan gelmez.
                </span>
              </span>
            </label>
            <Button type="submit" variant="primary" loading={busy === 'save'}>
              Kaydet
            </Button>
            <p>
              <Link href="/sifremi-unuttum" className="bag">
                Şifremi değiştir
              </Link>
            </p>
          </form>

          <section className="space-y-4 border-t border-murekkep/20 pt-8">
            <h2 className="text-ara">Görünüm</h2>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 shrink-0 accent-[#C21F3A]"
                checked={simple}
                onChange={(e) => {
                  setSimple(e.target.checked);
                  setSimpleView(e.target.checked);
                }}
              />
              <span>
                Sade görünüm
                <span className="block text-murekkep/80">
                  Hareketli dünya yerine resmi görünür. Telefonun yavaşlıyor ya da
                  ısınıyorsa aç. Yalnızca bu cihaz için geçerli.
                </span>
              </span>
            </label>
          </section>

          <PushToggle full />
          <InstallApp />

          <section className="space-y-4 border-t border-murekkep/20 pt-8">
            <h2 className="text-ara">Verilerin sana ait</h2>
            <p className="text-murekkep/80">
              Hayallerini, niyetlerini ve günlüğünü tek dosya olarak indirebilirsin.
            </p>
            <Button variant="secondary" onClick={download} loading={busy === 'export'}>
              Verilerimi indir
            </Button>
          </section>

          <section className="space-y-4 border-t border-murekkep/20 pt-8">
            <h2 className="text-ara">Hesabı sil</h2>
            <p className="text-murekkep/80">
              Hesabın ve yazdığın her şey kalıcı olarak silinir. Önce verilerini indirmeni
              öneririz.
            </p>
            <button
              onClick={() => setDeleting(true)}
              className="rounded-md border-2 border-lal px-6 py-3 text-xl font-bold text-lal hover:bg-lal/10"
            >
              Hesabımı sil
            </button>
          </section>
        </>
      )}

      <Modal
        isOpen={deleting}
        onClose={() => setDeleting(false)}
        title="Hesabı kalıcı olarak sil"
      >
        <form onSubmit={remove} className="space-y-5">
          <p className="text-murekkep/80">
            Bu işlem geri alınamaz. Onaylamak için şifreni gir.
          </p>
          {deleteError && <Notice tone="error">{deleteError}</Notice>}
          <Input
            label="Şifren"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setDeleting(false)}>
              Vazgeç
            </Button>
            <Button type="submit" variant="secondary" loading={busy === 'delete'}>
              Hesabımı sil
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
