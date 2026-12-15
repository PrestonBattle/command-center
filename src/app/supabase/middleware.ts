import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getUser(), not getSession() — the verification round-trip is what
  // actually refreshes an expiring token. getSession() decodes the cookie
  // locally and trusts it, so it neither verifies nor rotates.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  // startsWith("/auth") covers login, signup, and callback in one check.
  const isAuthRoute = pathname.startsWith('/auth');

  const isDevRoute =
  process.env.NODE_ENV === 'development' && pathname.startsWith('/dev');

  // Legal pages must be readable before signing up. Exact matches only, so
  // nothing nested under them becomes public by accident.
  // Cron routes are called by the host with no user; each one checks its
  // own CRON_SECRET and answers 401 without it. /unsubscribe works from a
  // signed link in an email, so it can't require signing in.
  const isPublicRoute =
    pathname === '/terms' ||
    pathname === '/privacy' ||
    pathname === '/unsubscribe' ||
    pathname.startsWith('/api/cron/');

  // A server action is a POST from a page that's already open. A 307 to the
  // login page can't be followed by the action client, so the form would
  // crash. Let it through: getDataLayer() redirects to login from inside the
  // action, which Next can follow, and no data is read without a user.
  const isServerAction = request.method === 'POST' && request.headers.has('next-action');

  if (!user && !isAuthRoute && !isDevRoute && !isPublicRoute && !isServerAction) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/login';
    return NextResponse.redirect(url);
  }

  // Signed in but sitting on login/signup — send them to the dashboard.
  // /auth/callback is excluded: it has to run its code exchange first.
  if (user && isAuthRoute && !pathname.startsWith('/auth/callback')) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}