import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

// The UI kit embeds PDF.js as a multi-megabyte data URL. Emit the same
// module as a local asset so the viewer loads it only when a PDF is opened.
const pdfWorkerAsset = {
  name: 'smart-press-pdf-worker',
  apply: 'build',
  enforce: 'pre',
  /** @returns {string | null} */
  transform(code, id) {
    if (!id.replaceAll('\\', '/').endsWith('/@pksep/yui/dist/sep-yui.mjs')) return null;

    const worker = /"data:text\/javascript;base64,([A-Za-z0-9+/=]+)"/g;

    return code.replace(worker, (original, encoded) => {
      const source = Buffer.from(encoded, 'base64');
      if (!source.includes('pdfjsWorker') || !source.includes('WorkerMessageHandler')) return original;

      const ref = this.emitFile({ type: 'asset', name: 'pdf.worker.js', source });

      return 'import.meta.ROLLUP_FILE_URL_' + ref;
    });
  }
};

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
      pdfWorkerAsset,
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
