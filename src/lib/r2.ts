import { env } from 'cloudflare:workers';

// The bucket stays private: only /api/admin/images, behind the password, reads or writes it.
export const r2Get = (file: string) => env.PHOTOS.get(`img/${file}`);
export const r2Put = (file: string, body: ArrayBuffer) =>
  env.PHOTOS.put(`img/${file}`, body, { httpMetadata: { contentType: 'image/webp' } });
export const r2Delete = (file: string) => env.PHOTOS.delete(`img/${file}`);

/** Files currently overridden in the bucket, with their last upload time. */
export const r2List = async (): Promise<{ file: string; modified: string }[]> => {
  const { objects } = await env.PHOTOS.list({ prefix: 'img/' });
  return objects.map(({ key, uploaded }) => ({ file: key.slice('img/'.length), modified: uploaded.toISOString() }));
};
