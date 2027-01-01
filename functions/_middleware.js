const SUPABASE_URL = 'https://wgtpxscigblediugqqtq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_WT9OZ9m8kCTErjpsRI5twg_QVrM0T5a';
const ADMIN_COOKIE = 'sonamu_admin_token';
const PROTECTED_PATHS = new Set([
  '/admin',
  '/admin/',
  '/admin-check',
  '/admin-check/',
  '/admin-invest',
  '/admin-invest/',
  '/admin-books',
  '/admin-books/',
  '/read-books',
  '/read-books/',
  '/toma-books',
  '/toma-books/',
  '/contacts',
  '/contacts/',
  '/self-care',
  '/self-care/',
  '/accounts',
  '/accounts/',
  '/ledger',
  '/ledger/',
  '/memories',
  '/memories/',
  '/music',
  '/music/',
  '/travel-checklist',
  '/travel-checklist/',
  '/storage',
  '/storage/',
  '/library',
  '/library/',
  '/family-todo',
  '/family-todo/',
  '/financial-statements',
  '/financial-statements/',
  '/business-pickle',
  '/business-pickle/',
  '/management-dashboard',
  '/management-dashboard/',
  '/hospital',
  '/hospital/',
  '/investment',
  '/investment/',
  '/meeting-notes',
  '/meeting-notes/',
  '/admin-english-textbook',
  '/admin-english-textbook/',
  '/admin-spanish-textbook',
  '/admin-spanish-textbook/',
  '/admin-arabic-textbook',
  '/admin-arabic-textbook/',
  '/admin-russian-textbook',
  '/admin-russian-textbook/',
  '/sonamutown-business-plan-v2.pptx',
  '/sonamutown-prestartup-2027.pptx',
  '/sonamutown-business-plan.pdf',
  '/sonamutown-business-plan.pptx',
  '/sonamutown-india-university-proposal.pdf',
  '/sonamutown-india-university-proposal.pptx',
  '/sonamutown-korean-university-proposal.pptx',
  '/sonamutown-proposal-indian-universities.pdf',
  '/sonamutown-proposal-korean-universities.pdf',
]);

function cookieValue(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) {
      try { return decodeURIComponent(rest.join('=')); } catch { return ''; }
    }
  }
  return '';
}

async function isAdminRequest(request) {
  const token = cookieValue(request, ADMIN_COOKIE);
  if (!token) return false;
  const headers = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };
  try {
    const userResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers });
    if (!userResponse.ok) return false;
    const user = await userResponse.json();
    if (!user || !user.id) return false;
    const profileUrl = `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=is_admin`;
    const profileResponse = await fetch(profileUrl, { headers });
    if (!profileResponse.ok) return false;
    const profiles = await profileResponse.json();
    return Array.isArray(profiles) && profiles[0] && profiles[0].is_admin === true;
  } catch {
    return false;
  }
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'sonamutown-miniapp.pages.dev' || url.hostname.endsWith('.sonamutown-miniapp.pages.dev')) {
    url.hostname = 'sonamutown.com';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }

  if (!PROTECTED_PATHS.has(url.pathname)) return context.next();

  if (!(await isAdminRequest(context.request))) {
    const loginUrl = new URL('/', url.origin);
    loginUrl.searchParams.set('admin-next', url.pathname);
    loginUrl.hash = 'login';
    return new Response(null, {
      status: 302,
      headers: {
        Location: loginUrl.toString(),
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'Set-Cookie': `${ADMIN_COOKIE}=; Path=/; Max-Age=0; Secure; SameSite=Lax`,
      },
    });
  }

  const response = await context.next();
  const protectedResponse = new Response(response.body, response);
  protectedResponse.headers.set('Cache-Control', 'private, no-store');
  protectedResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return protectedResponse;
}
