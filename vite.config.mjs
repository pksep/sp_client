import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import { createRequire } from 'node:module';

const { healthBuildGuard } = createRequire(import.meta.url)(
  './scripts/health-build-guard.cjs'
);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useDevProxy = env.VITE_USE_DEV_PROXY === 'true';
  const proxyTarget = env.VITE_PATH_TO_SERVER?.replace(/\/+$/, '');

  return {
    build: {
      outDir: 'build'
    },
    server: {
      port: 8080,
      proxy:
        useDevProxy && proxyTarget
          ? {
              '/api': {
                target: proxyTarget,
                changeOrigin: true,
                secure: false,
                cookieDomainRewrite: 'localhost'
              },
              '/socket.io': {
                target: proxyTarget,
                changeOrigin: true,
                secure: false,
                ws: true,
                cookieDomainRewrite: 'localhost'
              }
            }
          : undefined
    },
    plugins: [
      healthBuildGuard(process.cwd()),
      vue({
        template: {
          compilerOptions: {
            isCustomElement: tag => tag.startsWith('chat-')
          }
        }
      })
    ],
    resolve: {
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
      alias: [
        {
          find: '@',
          replacement: resolve(__dirname, './src')
        }
      ]
    }
  };
});
