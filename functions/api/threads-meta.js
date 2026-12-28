// Fetch public Open Graph metadata for a Threads link so the books
// registration form can auto-fill title/note. Threads may block some
// requests; the client falls back gracefully when ok is false.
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

function decodeEntities(s) {
  return (s || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(parseInt(n, 10)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

function metaContent(html, key) {
  const patterns = [
    new RegExp('<meta[^>]+(?:property|name)=["\']' + key + '["\'][^>]+content=["\']([^"\']*)["\']', 'i'),
    new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']' + key + '["\']', 'i'),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m) return decodeEntities(m[1]);
  }
  return '';
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const target = url.searchParams.get('url') || '';
  let parsed;
  try { parsed = new URL(target); } catch { return json({ ok: false, error: 'bad_url' }, 400); }
  if (!/(^|\.)threads\.(com|net)$/.test(parsed.hostname)) {
    return json({ ok: false, error: 'not_threads' }, 400);
  }
  try {
    const upstream = await fetch(parsed.toString(), {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SonamuTownBot/1.0; +https://sonamutown.com/books/)',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'ko,en;q=0.8',
      },
    });
    if (!upstream.ok) return json({ ok: false, error: 'upstream_' + upstream.status });
    const html = (await upstream.text()).slice(0, 600000);
    const ogTitle = metaContent(html, 'og:title') || metaContent(html, 'twitter:title');
    const description = metaContent(html, 'og:description') || metaContent(html, 'description') || metaContent(html, 'twitter:description');
    const titleTag = decodeEntities((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '');
    const finalUrl = upstream.url || parsed.toString();
    const handleMatch = finalUrl.match(/threads\.(?:com|net)\/@([^/?#]+)/) || ogTitle.match(/@([\w.]+)/);
    return json({
      ok: Boolean(ogTitle || description || titleTag),
      title: ogTitle || titleTag,
      note: description,
      author: handleMatch ? '@' + handleMatch[1] : '',
      finalUrl,
    });
  } catch {
    return json({ ok: false, error: 'fetch_failed' });
  }
}
