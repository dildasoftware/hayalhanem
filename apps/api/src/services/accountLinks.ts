/**
 * @module services/accountLinks
 * E-posta doğrulama ve şifre yenileme bağlantıları.
 *
 * Bağlantıyı Supabase üretir, e-postayı biz göndeririz: Supabase'in yerleşik postası
 * yalnızca proje ekibinin adreslerine, saatte birkaç mail gönderir.
 */

import { supabaseAdmin } from '../middleware/auth';
import { sendConfirmEmail, sendResetEmail } from './mail/mailService';

export type LinkPurpose = 'confirm' | 'reset';

/** Aynı adrese bu süre içinde ikinci bağlantı gitmez */
const COOLDOWN_MS = 60_000;

/**
 * @param next - doğrulamadan sonra açılacak site içi adres (ör. hane daveti)
 */
export async function sendAccountLink(
  user: { email: string; name: string },
  purpose: LinkPurpose,
  next?: string,
): Promise<void> {
  const type = purpose === 'reset' ? 'recovery' : 'magiclink';
  const { data, error } = await supabaseAdmin.auth.admin.generateLink({
    type,
    email: user.email,
  });
  if (error) throw error;
  const params = new URLSearchParams({ kod: data.properties.hashed_token, tur: type });
  if (next) params.set('devam', next);
  // '#' sonrası sunucuya gitmez, kod kayıtlara düşmez
  const path = `/dogrula#${params}`;
  await (purpose === 'reset' ? sendResetEmail(user, path) : sendConfirmEmail(user, path));
}

/**
 * Adres bilinen bir hesaba aitse ve gerekiyorsa bağlantı gönderir. Hesabın olup olmadığını
 * çağırana söylemez.
 */
export async function requestAccountLink(
  email: string,
  purpose: LinkPurpose,
  next?: string,
): Promise<void> {
  const { data: profile, error } = await supabaseAdmin
    .from('users')
    .select('id, email, name')
    .eq('email', email)
    .maybeSingle();
  if (error) throw error;
  if (!profile) return;

  const { data, error: authError } = await supabaseAdmin.auth.admin.getUserById(
    profile.id,
  );
  if (authError) throw authError;
  const { email_confirmed_at: confirmed, recovery_sent_at: last } = data.user;
  if (purpose === 'confirm' && confirmed) return;
  if (last && Date.now() - Date.parse(last) < COOLDOWN_MS) return;
  await sendAccountLink(profile, purpose, next);
}
