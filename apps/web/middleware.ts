import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Oturum gerektiren sayfaları korur ve süresi dolan oturumu tazeler.
 * Veri güvenliği buna dayanmaz; API her istekte token'ı ayrıca doğrular.
 */
export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // lib/supabase.ts'deki isDemoMode ile aynı koşul
  if (!url || !key || url.includes('placeholder') || key.includes('placeholder')) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies: { name: string; value: string; options: CookieOptions }[]) => {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookies.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) return response;

  const login = new URL('/giris', request.url);
  login.searchParams.set('devam', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    '/dashboard',
    '/hayal-yaz',
    '/hayal/:path*',
    '/hane/:path*',
    '/gunluk',
    '/nasilsin',
    '/ramazan',
    '/ayarlar',
  ],
};
