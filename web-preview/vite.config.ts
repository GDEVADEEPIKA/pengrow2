import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const PROJECT_ROOT = path.resolve(__dirname, '..');
const HMI_DIR = path.join(PROJECT_ROOT, 'app', 'src', 'main', 'assets', 'hmi');

const ANDROID_RES_FILES: Record<string, string> = {
  '/android-res/raw/pengronix.mp4': path.join(
    PROJECT_ROOT,
    'app',
    'src',
    'main',
    'res',
    'raw',
    'pengronix.mp4'
  ),
  '/android-res/drawable/penguin_logo.png': path.join(
    PROJECT_ROOT,
    'app',
    'src',
    'main',
    'res',
    'drawable',
    'penguin_logo.png'
  ),
  '/android-res/drawable-nodpi/penguin_rest.png': path.join(
    PROJECT_ROOT,
    'app',
    'src',
    'main',
    'res',
    'drawable-nodpi',
    'penguin_rest.png'
  ),
  '/android-res/drawable-nodpi/penguin_think.png': path.join(
    PROJECT_ROOT,
    'app',
    'src',
    'main',
    'res',
    'drawable-nodpi',
    'penguin_think.png'
  ),
};

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
};

function getMimeType(filePath: string): string {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream';
}

function sendFileWithRange(req: IncomingMessage, res: ServerResponse, filePath: string): boolean {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return false;
  }

  const stat = fs.statSync(filePath);
  const total = stat.size;
  const contentType = getMimeType(filePath);
  const range = req.headers.range;

  res.setHeader('Content-Type', contentType);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'no-cache');

  if (range) {
    const match = /bytes=(\d+)-(\d*)/.exec(range);
    if (match) {
      const start = parseInt(match[1], 10);
      const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
      if (start >= total || start > end) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${total}`);
        res.end();
        return true;
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', end - start + 1);
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return true;
    }
  }

  res.statusCode = 200;
  res.setHeader('Content-Length', total);
  fs.createReadStream(filePath).pipe(res);
  return true;
}

function serveHmiHtml(res: ServerResponse): void {
  const indexPath = path.join(HMI_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.statusCode = 404;
    res.end('HMI index.html not found in app/src/main/assets/hmi');
    return;
  }
  let html = fs.readFileSync(indexPath, 'utf-8');
  // Ensure relative URLs inside the HMI resolve cleanly even if history.pushState
  // switches the iframe pathname to /dashboard during interactive navigation.
  const baseTag = '<base href="/hmi/" />';
  const mockBridge = `<script>
    (function () {
      window.__PENGROW_WEB_PREVIEW__ = true;
      // Forward Escape key inside the HMI iframe to the host preview shell
      window.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'pengrow:escape' }, window.location.origin);
        }
      });
    })();
  </script>`;
  const webPreviewOverrides = `<style id="pengrow-web-preview-overrides">
    /* Web-preview only: center & fit Restaurant Details, Media & Review sheets on one screen */
    @media (min-width: 768px) and (min-height: 541px) {
      .pg-details-sheet-viewport {
        justify-content: center !important;
        align-items: center !important;
        padding: 16px 24px !important;
      }
      .pg-details-sheet-stack {
        max-width: 520px !important;
        animation: pgWebCenterIn 300ms cubic-bezier(0.22, 1, 0.36, 1) both !important;
      }
      .pg-details-penguin-anchor {
        margin-right: 26px !important;
        margin-bottom: -1px !important;
      }
      .pg-details-penguin-anchor img,
      .pg-details-penguin-anchor svg {
        max-height: 48px !important;
        width: auto !important;
      }
      .pg-details-sheet-card {
        max-width: 520px !important;
        max-height: calc(100dvh - 84px) !important;
        padding: 20px 26px 18px !important;
        border-radius: 28px !important;
        border-bottom: 1.25px solid rgba(255, 255, 255, 0.88) !important;
      }
      .pg-details-sheet-card::after {
        border-radius: 25px !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.45) !important;
      }
      .pg-details-title {
        font-size: 22px !important;
        line-height: 1.2 !important;
      }
      .pg-details-sheet-card > div[style*="margin-bottom"] {
        margin-bottom: 12px !important;
      }
      .pg-details-sheet-card form,
      .pg-details-sheet-card > div[style*="display: grid"] {
        gap: 10px !important;
      }
      .pg-details-label {
        gap: 5px !important;
        font-size: 12.5px !important;
      }
      .pg-details-field {
        min-height: 40px !important;
        padding: 9px 16px !important;
        font-size: 14px !important;
      }
      textarea.pg-details-field {
        min-height: 68px !important;
        height: 68px !important;
        max-height: 92px !important;
      }
      .pg-details-sheet-card div[style*="margin-top"] {
        margin-top: 14px !important;
      }
      .pg-details-continue {
        min-height: 40px !important;
        padding: 0 24px !important;
      }
      .pg-media-card {
        max-height: calc(100dvh - 84px) !important;
      }
      .pg-media-upload {
        padding: 12px 14px !important;
      }
      @keyframes pgWebCenterIn {
        from {
          opacity: 0;
          transform: translateY(18px) scale(0.97);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    }
  </style>`;
  if (!html.includes('<base ')) {
    html = html.replace('<head>', `<head>\n    ${baseTag}\n    ${mockBridge}`);
  }
  if (!html.includes('id="pengrow-web-preview-overrides"')) {
    html = html.replace('</head>', `    ${webPreviewOverrides}\n  </head>`);
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.end(html);
}

function copyDirRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Reuses the existing native Android assets (app/src/main/assets/hmi and
 * app/src/main/res/*) directly without copying or modifying any Android files.
 */
function pengrowAndroidAssetsPlugin(): Plugin {
  const attachMiddleware = (
    middlewares: { use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void }
  ) => {
    middlewares.use((req, res, next) => {
      const rawUrl = req.url ?? '/';
      const cleanPath = decodeURIComponent(rawUrl.split('?')[0]);

      // Direct mapping for Android drawable & raw video assets
      const directFile = ANDROID_RES_FILES[cleanPath];
      if (directFile) {
        if (sendFileWithRange(req, res, directFile)) return;
      }

      // Direct mapping for the bundled Roboworkz HMI app in app/src/main/assets/hmi
      if (cleanPath === '/hmi' || cleanPath === '/hmi/' || cleanPath === '/hmi/index.html') {
        serveHmiHtml(res);
        return;
      }

      // If the HMI iframe calls window.history.pushState({}, '', '/dashboard') and reloads
      // (e.g. "Reset demo data"), keep it inside the HMI bundle.
      if (cleanPath === '/dashboard' && req.headers['sec-fetch-dest'] === 'iframe') {
        serveHmiHtml(res);
        return;
      }

      if (cleanPath.startsWith('/hmi/')) {
        const relPath = cleanPath.slice('/hmi/'.length);
        const target = path.resolve(HMI_DIR, relPath);
        if (target.startsWith(HMI_DIR + path.sep) && sendFileWithRange(req, res, target)) {
          return;
        }
        // Fallback to HMI index.html for SPA routes under /hmi/*
        if (!path.extname(relPath)) {
          serveHmiHtml(res);
          return;
        }
      }

      next();
    });
  };

  return {
    name: 'pengrow-android-assets',
    configureServer(server) {
      attachMiddleware(server.middlewares);
      // Watch native HMI assets so changes auto-reload the preview browser
      server.watcher.add(HMI_DIR);
      server.watcher.on('error', () => {
        // Ignore transient Windows EBUSY locks while binary assets finish writing
      });
      server.watcher.on('change', (file) => {
        if (file.startsWith(HMI_DIR)) {
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(outDir)) return;
      copyDirRecursive(HMI_DIR, path.join(outDir, 'hmi'));
      for (const [urlPath, srcFile] of Object.entries(ANDROID_RES_FILES)) {
        if (!fs.existsSync(srcFile)) continue;
        const destFile = path.join(outDir, urlPath.slice(1));
        fs.mkdirSync(path.dirname(destFile), { recursive: true });
        fs.copyFileSync(srcFile, destFile);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), pengrowAndroidAssetsPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
    server: {
    port: 5173,
    strictPort: true,
    host: true,
    hmr: {
      overlay: true,
    },
    watch: {
      awaitWriteFinish: {
        stabilityThreshold: 200,
        pollInterval: 100,
      },
    },
    fs: {
      allow: [PROJECT_ROOT],
    },
  },
  preview: {
    port: 5173,
    strictPort: true,
  },
});
