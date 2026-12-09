import { defineConfig, mergeConfig } from 'vite';
import { resolve } from 'node:path';
import base from '../variables/vite.config.mjs';

export default defineConfig(context => {
  const config = base(context);
  config.resolve.alias.unshift({
    find: '@/api/backups',
    replacement: resolve(import.meta.dirname, 'backups.ts')
  });
  return mergeConfig(config, {
    cacheDir: resolve(import.meta.dirname, '../../test-results/backups-cache'),
    server: { port: 8106 }
  });
});
