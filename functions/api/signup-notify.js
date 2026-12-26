// Pages does not support send_email bindings, so proxy to the
// sonamutown-signup-notify Worker, which validates the new member's
// Supabase session and sends the admin email.
export async function onRequest(context) {
  const { request } = context;
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
  const headers = { Origin: 'https://sonamutown.com' };
  const authorization = request.headers.get('Authorization');
  if (authorization) headers.Authorization = authorization;
  try {
    const upstream = await fetch('https://sonamutown-signup-notify.sonamutown.workers.dev/', { method: 'POST', headers });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'notify_unavailable' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
}
