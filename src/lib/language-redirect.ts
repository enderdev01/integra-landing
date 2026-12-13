import { LANG_COOKIE, alternatePath } from '../i18n/index';

const ENGLISH_FIRST = /^\s*en([-_;,\s].*)?$/i;
const HAS_LANG_COOKIE = new RegExp(`(^|;\\s*)${LANG_COOKIE}=`);
const DETECTED_PATHS = ['/', '/servicios', '/agendar', '/contacto'];

/**
 * Sends browsers whose first language is English to the English page, unless the visitor already chose
 * a language. Crawlers without Accept-Language keep the Spanish page.
 */
export function englishRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (!DETECTED_PATHS.includes(url.pathname)) return null;
  if (!ENGLISH_FIRST.test(request.headers.get('accept-language') ?? '')) return null;
  if (HAS_LANG_COOKIE.test(request.headers.get('cookie') ?? '')) return null;
  return new Response(null, { status: 307, headers: { Location: alternatePath(url.pathname, 'en') + url.search } });
}
