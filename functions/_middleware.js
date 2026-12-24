export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'sonamutown-miniapp.pages.dev' || url.hostname.endsWith('.sonamutown-miniapp.pages.dev')) {
    url.hostname = 'sonamutown.com';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
