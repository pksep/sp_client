import { defineConfig, mergeConfig } from 'vite';
import { resolve } from 'node:path';
import base from '../../vite.config.mjs';

export default defineConfig(context => {
  const config = base(context);
  config.server.proxy = undefined;
  config.resolve.alias.unshift({
    find: '@/utils/api/server-api',
    replacement: resolve(import.meta.dirname, 'server-api.ts')
  });
  config.plugins.push({
    name: 'variables-fixture-no-equipment',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (/^\/(?:api|socket\.io)(?:\/|\?)/.test(request.url)) {
          response.statusCode = 403;
          return response.end('Equipment access is prohibited');
        }
        next();
      });
    }
  });
  return mergeConfig(config, {
    cacheDir: resolve(
      import.meta.dirname,
      '../../test-results/variables-cache'
    ),
    server: {
      host: '127.0.0.1',
      port: 8098,
      strictPort: true,
      proxy: undefined
    }
  });
});
