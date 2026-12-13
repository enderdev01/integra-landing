import server from '@astrojs/cloudflare/entrypoints/server';
import { englishRedirect } from './lib/language-redirect';

export default {
  fetch: (...args: Parameters<typeof server.fetch>) => englishRedirect(args[0]) ?? server.fetch(...args),
};
