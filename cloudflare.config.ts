import { bindings, defineConfig, defineWorker } from 'cf/config';

export default defineConfig({
  worker: defineWorker({
    name: 'integra-landing',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-13',
    assets: {
      htmlHandling: 'drop-trailing-slash',
      notFoundHandling: 'none',
      // Only these pages need the Worker before the static file: it redirects English browsers
      runWorkerFirst: ['/', '/servicios', '/agendar', '/contacto'],
    },
    env: {
      ASSETS: bindings.assets(),
      // Private bucket with the photos uploaded through /admin
      PHOTOS: bindings.r2({ name: 'integra-gsp' }),
    },
    observability: { enabled: true },
  }),
});
