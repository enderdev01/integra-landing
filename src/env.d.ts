interface ImportMetaEnv {
  readonly SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module 'cloudflare:workers' {
  interface PhotoBucket {
    get(key: string): Promise<{ body: ReadableStream } | null>;
    put(key: string, value: ArrayBuffer, options: { httpMetadata: { contentType: string } }): Promise<unknown>;
    delete(key: string): Promise<void>;
    list(options: { prefix: string }): Promise<{ objects: { key: string; uploaded: Date }[] }>;
  }
  export const env: { PHOTOS: PhotoBucket };
}
