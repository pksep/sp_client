import { join, extname, dirname } from "path";

const PORT = Number(process.env.PORT) || 3000;

/**
 * Определяем директорию, где лежит бинарник/скрипт.
 * В скомпилированном бинарнике import.meta.dir указывает на temp,
 * поэтому используем dirname от реального пути исполняемого файла.
 */
const EXEC_DIR = dirname(process.execPath);
const BUILD_DIR = join(EXEC_DIR, "build");

/**
 * MIME-типы для корректной отдачи статики
 */
const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

/**
 * Определяем Content-Type по расширению файла
 */
function getMimeType(filePath: string): string {
  const ext = extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}

console.log(`📂 Serving files from: ${BUILD_DIR}`);

Bun.serve({
  port: PORT,

  async fetch(req) {
    const url = new URL(req.url);
    let pathname = decodeURIComponent(url.pathname);

    // Для корня отдаём index.html
    if (pathname === "/") {
      pathname = "/index.html";
    }

    const filePath = join(BUILD_DIR, pathname);

    // Безопасность: не допускаем выход за пределы BUILD_DIR
    if (!filePath.startsWith(BUILD_DIR)) {
      return new Response("Forbidden", { status: 403 });
    }

    const file = Bun.file(filePath);

    if (await file.exists()) {
      return new Response(file, {
        headers: {
          "Content-Type": getMimeType(filePath),
          "Cache-Control": pathname.startsWith("/assets/")
            ? "public, max-age=31536000, immutable"
            : "no-cache",
        },
      });
    }

    // SPA fallback — для Vue Router (history mode)
    const indexFile = Bun.file(join(BUILD_DIR, "index.html"));
    if (await indexFile.exists()) {
      return new Response(indexFile, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-cache",
        },
      });
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`🚀 Smart Press запущен: http://localhost:${PORT}`);
