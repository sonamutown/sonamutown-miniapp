const SUPABASE_URL = 'https://wgtpxscigblediugqqtq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_WT9OZ9m8kCTErjpsRI5twg_QVrM0T5a';
const ADMIN_DESTINATION = 'sonamu@muse.ai'; // Verified destination behind sonamu@sonamutown.com.
const SENDER = 'sonamu@sonamutown.com';
const MAX_SIGNUP_AGE_MS = 20 * 60 * 1000;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function clean(value, maxLength) {
  return String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLength);
}

function isRecent(value) {
  const time = Date.parse(value || '');
  if (!Number.isFinite(time)) return false;
  const age = Date.now() - time;
  return age >= -5 * 60 * 1000 && age <= MAX_SIGNUP_AGE_MS;
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);

  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      const originUrl = new URL(origin);
      const requestUrl = new URL(request.url);
      if (originUrl.origin !== requestUrl.origin) return json({ ok: false, error: 'invalid_origin' }, 403);
    } catch {
      return json({ ok: false, error: 'invalid_origin' }, 403);
    }
  }

  const authorization = request.headers.get('Authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token || token.length > 4096) return json({ ok: false, error: 'unauthorized' }, 401);
  if (!env.SIGNUP_EMAIL || typeof env.SIGNUP_EMAIL.send !== 'function') {
    return json({ ok: false, error: 'email_not_configured' }, 503);
  }

  const headers = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };

  let user;
  try {
    const userResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers });
    if (!userResponse.ok) return json({ ok: false, error: 'unauthorized' }, 401);
    user = await userResponse.json();
  } catch {
    return json({ ok: false, error: 'auth_check_failed' }, 502);
  }

  if (!user || !user.id || !user.email || !isRecent(user.created_at)) {
    return json({ ok: true, notified: false, reason: 'not_a_recent_signup' });
  }

  let profile;
  try {
    const profileUrl = `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=nickname,country,created_at,is_admin`;
    const profileResponse = await fetch(profileUrl, { headers });
    if (!profileResponse.ok) return json({ ok: false, error: 'profile_check_failed' }, 502);
    const profiles = await profileResponse.json();
    profile = Array.isArray(profiles) ? profiles[0] : null;
  } catch {
    return json({ ok: false, error: 'profile_check_failed' }, 502);
  }

  if (!profile || profile.is_admin === true || (profile.created_at && !isRecent(profile.created_at))) {
    return json({ ok: true, notified: false, reason: 'profile_not_eligible' });
  }

  const claimRequest = new Request(`https://sonamutown.com/__signup-notify-claim/${encodeURIComponent(user.id)}`);
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache) {
    if (await cache.match(claimRequest)) {
      return json({ ok: true, notified: false, reason: 'already_notified' });
    }
    await cache.put(claimRequest, new Response('claimed', {
      headers: { 'Cache-Control': 'public, max-age=86400' },
    }));
  }

  const nickname = clean(profile.nickname || user.user_metadata?.nickname || 'Guest', 80);
  const country = clean(profile.country || user.user_metadata?.country || '-', 80);
  const email = clean(user.email, 254);
  const signedUpAt = new Date(user.created_at).toISOString();
  const subject = `[SonamuTown] 새 회원 가입: ${nickname}`;
  const text = [
    '소나무타운에 새 회원이 가입했습니다.',
    '',
    `닉네임: ${nickname}`,
    `이메일: ${email}`,
    `국가: ${country}`,
    `가입 시각(UTC): ${signedUpAt}`,
    '',
    '관리자 회원 목록: https://sonamutown.com/#admin',
    '',
    '이 알림은 sonamu@sonamutown.com 관리자 알림으로 발송됐습니다.',
  ].join('\n');

  try {
    await env.SIGNUP_EMAIL.send({
      to: ADMIN_DESTINATION,
      from: SENDER,
      subject,
      text,
    });
  } catch {
    if (cache) await cache.delete(claimRequest);
    return json({ ok: false, error: 'email_send_failed' }, 502);
  }

  return json({ ok: true, notified: true });
}
