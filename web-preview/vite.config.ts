import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const PROJECT_ROOT = path.resolve(__dirname, '..');
const HMI_DIR = path.join(PROJECT_ROOT, 'app', 'src', 'main', 'assets', 'hmi');
const APP_BASE = (process.env.VITE_BASE || '/').replace(/\/?$/, '/');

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
  const baseTag = `<base href="${APP_BASE}hmi/" />`;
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

      /* Web-preview only: Horizontal Coverflow Card Carousel for Template Selection */
      .pg-vtpl-page {
        padding: 18px 0 14px !important;
      }
      .pg-vtpl-header {
        text-align: center !important;
        padding: 0 24px 6px !important;
      }
      .pg-vtpl-name-wrap {
        display: flex !important;
        justify-content: center !important;
        margin-bottom: 6px !important;
      }
      .pg-vtpl-body {
        position: relative !important;
        cursor: grab !important;
      }
      .pg-vtpl-body.pg-cf-dragging {
        cursor: grabbing !important;
        user-select: none !important;
      }
      /* Keep React's vertical scroller mounted for dot/chip sync, hide it visually */
      .pg-vtpl-scroller {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      .pg-vtpl-stage {
        perspective: 1200px !important;
        transform-style: preserve-3d !important;
        overflow: visible !important;
        padding: 12px 64px 20px !important;
        pointer-events: auto !important;
      }
      .pg-vtpl-card {
        width: clamp(230px, 24vw, 290px) !important;
        height: clamp(320px, 56dvh, 410px) !important;
        border-radius: 24px !important;
        padding: 18px !important;
        transform-style: preserve-3d !important;
        backface-visibility: hidden !important;
        transition: box-shadow 260ms ease, border-color 260ms ease !important;
      }
      .pg-vtpl-card[data-active="true"] {
        border-color: rgba(255, 255, 255, 0.96) !important;
        box-shadow:
          0 28px 56px -14px rgba(76, 29, 149, 0.34),
          0 12px 24px -8px rgba(17, 12, 34, 0.20),
          0 0 0 1.5px rgba(121, 57, 217, 0.45),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.95) !important;
      }
      .pg-vtpl-card:not([data-active="true"]) {
        box-shadow:
          0 18px 36px -12px rgba(46, 16, 101, 0.22),
          0 6px 14px -6px rgba(17, 12, 34, 0.12) !important;
      }
      .pg-vtpl-dot {
        transition: width 220ms ease, background-color 220ms ease, opacity 220ms ease !important;
      }
      .pg-vtpl-dot[data-active="true"] {
        width: 24px !important;
        border-radius: 999px !important;
      }
    }

    /* =====================================================================
       Web-preview only: ALL 6 TEMPLATES — Attached 4-Icon Rail, Separate
       Floating Topbar Pill, 5 Split KPI Boxes & Harmonized Glassmorphism.
       Zero changes to mobile/Android files.
       ===================================================================== */
    @media (min-width: 1024px) {
      /* Shared structural layout for Templates 1–6 */
      .dashboard-shell[data-template] {
        --pgr-active-sidebar-w: 0px !important;
      }

      /* Hide bottom nav on web */
      .dashboard-shell[data-template] .t3m-root {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* Hide duplicate inner topbar on Home */
      .dashboard-shell[data-template] .pgd-topbar {
        display: none !important;
      }

      /* Remove decorative wave line inside Analytics header */
      .dashboard-shell[data-template] .t3a-head-wave {
        display: none !important;
      }

      /* Centered main viewport pushed cleanly below floating pill topbar */
      .dashboard-shell[data-template] .dashboard-page-content {
        padding: 86px 56px 26px 56px !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
      }

      /* Shared attached floating vertical icon-rail capsule (ONLY 4 icons) */
      .dashboard-shell[data-template] .pgr-sidebar {
        position: fixed !important;
        left: max(18px, calc((100vw - min(1240px, 100vw - 112px)) / 2 - 28px)) !important;
        top: calc(50% + 34px) !important;
        bottom: auto !important;
        transform: translateY(-50%) !important;
        width: 58px !important;
        min-width: 58px !important;
        max-width: 58px !important;
        height: auto !important;
        max-height: calc(100dvh - 140px) !important;
        padding: 12px 6px !important;
        border-radius: 999px !important;
        backdrop-filter: blur(26px) saturate(150%) !important;
        -webkit-backdrop-filter: blur(26px) saturate(150%) !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 10px !important;
        z-index: 60 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        scrollbar-width: none;
      }
      .dashboard-shell[data-template] .pgr-sidebar::-webkit-scrollbar {
        display: none;
      }
      .dashboard-shell[data-template] .pgr-sidebar :is(
        .pgr-sidebar-head,
        .pgr-sb-brand,
        .pgr-sb-section-lbl,
        .pgr-sb-item-lbl,
        .pgr-sb-collapse-lbl,
        .pgr-sb-collapse
      ) {
        display: none !important;
      }
      .dashboard-shell[data-template] .pgr-sidebar .pgr-sb-item:not(
        [aria-label*="Home" i],
        [aria-label*="Overview" i],
        [aria-label*="Dashboard" i],
        [aria-label*="Analytics" i],
        [aria-label*="Order" i],
        [aria-label*="Robot" i]
      ) {
        display: none !important;
      }
      .dashboard-shell[data-template] .pgr-sb-item {
        width: 42px !important;
        height: 42px !important;
        min-height: 42px !important;
        padding: 0 !important;
        border-radius: 50% !important;
        background: transparent !important;
        border: 1px solid transparent !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        transition: background-color 180ms ease, transform 160ms ease, box-shadow 180ms ease, border-color 180ms ease, color 180ms ease !important;
      }
      .dashboard-shell[data-template] .pgr-sb-item:hover {
        transform: scale(1.06);
      }
      .dashboard-shell[data-template] .pgr-sb-item-ico {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 22px !important;
        height: 22px !important;
      }
      .dashboard-shell[data-template] .pgr-sb-item-ico svg {
        width: 22px !important;
        height: 22px !important;
        stroke: currentColor !important;
        fill: none !important;
      }

      /* Shared main rounded glass frame & 5 split KPI boxes */
      .dashboard-shell[data-template] :is(.pgd-wrap, .t3d-wrap, .t3a-wrap, .t3o-wrap, .t3r-wrap, .t3p-wrap) {
        max-width: 1240px !important;
        width: 100% !important;
        margin: 0 auto !important;
        padding: 18px 22px 20px 42px !important;
        border-radius: 26px !important;
        backdrop-filter: blur(26px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(26px) saturate(145%) !important;
        gap: 14px !important;
      }
      .dashboard-shell[data-template] .pgd-summary-grid {
        display: grid !important;
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
        gap: 12px !important;
        align-items: stretch !important;
      }
      .dashboard-shell[data-template] .pgd-billing-card,
      .dashboard-shell[data-template] .pgd-kpi-grid {
        display: contents !important;
      }
      .dashboard-shell[data-template] .pgd-vdiv {
        display: none !important;
      }
      .dashboard-shell[data-template] :is(.pgd-bill-col, .pgd-kpi-card) {
        position: relative !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        text-align: center !important;
        gap: 4px !important;
        padding: 16px 12px 14px !important;
        border-radius: 18px !important;
        backdrop-filter: blur(18px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(18px) saturate(145%) !important;
        transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease !important;
      }
      .dashboard-shell[data-template] :is(.pgd-bill-col, .pgd-kpi-card):hover {
        transform: translateY(-2px);
      }

      /* Light templates (1, 2, 4, 6): solid accent border + weighted 2px bottom rim on EVERY box */
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgr-sidebar {
        background: linear-gradient(180deg, rgba(255, 252, 245, 0.90) 0%, rgba(250, 244, 232, 0.84) 100%) !important;
        border: 1px solid var(--tpl-accent, #476B45) !important;
        box-shadow: 0 20px 44px -14px rgba(32, 24, 16, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.94), inset 0 -2px 0 var(--tpl-accent, #476B45) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgr-sb-item {
        color: var(--tpl-ink, #3D382E) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgr-sb-item:hover {
        background: rgba(255, 255, 255, 0.65) !important;
        border-color: var(--tpl-border, rgba(71, 107, 69, 0.25)) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) {
        background: var(--tpl-accent, #476B45) !important;
        color: #FFFFFF !important;
        border-color: rgba(255, 255, 255, 0.72) !important;
        box-shadow: 0 8px 18px -6px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.45) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) svg {
        color: #FFFFFF !important;
        stroke: #FFFFFF !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-wrap, .t3d-wrap, .t3a-wrap, .t3o-wrap, .t3r-wrap, .t3p-wrap) {
        background: linear-gradient(155deg, rgba(255, 252, 245, 0.78) 0%, rgba(250, 244, 232, 0.68) 100%) !important;
        border: 1px solid var(--tpl-accent, #476B45) !important;
        box-shadow: 0 28px 64px -20px rgba(32, 24, 16, 0.20), inset 0 1.5px 0 rgba(255, 255, 255, 0.92), inset 0 -2px 0 var(--tpl-accent, #476B45) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-bill-col, .pgd-kpi-card, .pgd-card:not(.pgd-billing-card), .pgd-featured-card, .t3a-card, .t3a-stat, .t3a-aov, .t3o-card, .t3o-sum-card, .t3r-card, .t3r-sum-card, .t3al-card) {
        background: linear-gradient(180deg, #FFFDFB 0%, #FFF9F2 100%) !important;
        border: 1px solid var(--tpl-accent, #476B45) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), inset 0 -2px 0 var(--tpl-accent, #476B45), 0 12px 26px -14px rgba(32, 24, 16, 0.16) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-bill-ico, .pgd-kpi-ico) {
        width: 36px !important;
        height: 36px !important;
        border-radius: 11px !important;
        background: var(--tpl-accent-soft, rgba(71, 107, 69, 0.14)) !important;
        border: 1px solid var(--tpl-border, rgba(71, 107, 69, 0.26)) !important;
        color: var(--tpl-accent, #476B45) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-kpi-view {
        background: var(--tpl-accent-soft, rgba(71, 107, 69, 0.12)) !important;
        border: 1px solid var(--tpl-border, rgba(71, 107, 69, 0.30)) !important;
        color: var(--tpl-accent, #476B45) !important;
        border-radius: 999px !important;
        padding: 3px 12px !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-take-btn {
        background: var(--tpl-accent, #476B45) !important;
        color: #FFFFFF !important;
        border-radius: 12px !important;
      }
      /* Uniform component palette across light templates (2, 4, 6) */
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-filter-btn, .pgd-table-badge) {
        background: var(--tpl-accent) !important;
        color: #FFFFFF !important;
        border-color: transparent !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-bill-col:first-child .pgd-bill-val {
        color: var(--tpl-accent) !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-progress-row[data-active="true"],
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-progress-row.active {
        background: var(--tpl-accent-soft) !important;
        border: 1px solid var(--tpl-accent) !important;
        border-radius: 14px !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-next-order, .pgd-order-card) {
        background: rgba(255, 253, 248, 0.86) !important;
        border: 1px solid var(--tpl-border) !important;
        border-radius: 16px !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-more-orders-btn {
        background: var(--tpl-accent-soft) !important;
        border: 1px dashed var(--tpl-accent) !important;
        color: var(--tpl-ink) !important;
        border-radius: 12px !important;
      }
      html body .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header) {
        background: linear-gradient(135deg, var(--tpl-accent) 0%, color-mix(in srgb, var(--tpl-accent) 82%, #000000) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.34) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.30), 0 12px 26px -12px rgba(0, 0, 0, 0.24) !important;
        color: #FFFFFF !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header) :is(h1, h2, h3, .pgd-greeting-title, .pgd-greeting-sub, .t3a-title, .t3a-sub, .t3o-title, .t3o-sub, span, p, div, svg) {
        color: #FFFFFF !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header) :is(.pgd-date-pill, .t3a-head-ico-box) {
        background: rgba(255, 255, 255, 0.18) !important;
        border: 1px solid rgba(255, 255, 255, 0.36) !important;
        color: #FFFFFF !important;
      }
      /* Uniform glossy buttons, KPI rings, pills & white Details / accented Control across Templates 2, 4, 6 */
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-kpi-ico-ring, .pgd-bill-ico, .pgd-kpi-ico) {
        background: var(--tpl-accent-soft) !important;
        border: 1px solid var(--tpl-border) !important;
        color: var(--tpl-accent) !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-kpi-pill {
        background: var(--tpl-accent-soft) !important;
        border: 1px solid var(--tpl-accent) !important;
        color: var(--tpl-accent) !important;
        font-weight: 700 !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-flow-bar {
        background: linear-gradient(90deg, var(--tpl-accent-dark, var(--tpl-accent)) 0%, var(--tpl-accent) 100%) !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.pgd-st-mini, .pgd-st-chips > *) {
        background: var(--tpl-accent) !important;
        color: #FFFFFF !important;
      }
      html body .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .pgd-featured-card :is(.pgd-table-badge, .pgd-take-btn),
      html body .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) button.pgd-take-btn {
        background-color: var(--tpl-accent) !important;
        background-image: linear-gradient(125deg, var(--tpl-accent-dark, var(--tpl-accent)) 0%, var(--tpl-accent) 100%) !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(255, 255, 255, 0.30) !important;
        border-radius: 12px !important;
      }
      html body .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) .t3r-card-actions button:first-child {
        background: #FFFFFF !important;
        color: var(--tpl-ink) !important;
        border: 1px solid var(--tpl-accent) !important;
      }
      html body .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.t3r-card-actions button:nth-child(2), .t3r-card-actions button:last-child, .t3r-btn-add, .t3r-wrap .t3a-cta-gold) {
        background-color: var(--tpl-accent) !important;
        background-image: linear-gradient(125deg, var(--tpl-accent-dark, var(--tpl-accent)) 0%, var(--tpl-accent) 100%) !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(255, 255, 255, 0.30) !important;
      }
      html body .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(.t3r-card-actions button:nth-child(2), .t3r-card-actions button:last-child, .t3r-btn-add, .t3r-wrap .t3a-cta-gold) :is(span, svg) {
        color: #FFFFFF !important;
        stroke: #FFFFFF !important;
      }
      /* Search bars, filter selects & bottom boxes share the exact crisp accent border + 2px bottom rim */
      /* Full search box wrapper gets the border; inner input stays borderless for one clean pill */
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .t3o-search-wrap {
        border: 1px solid var(--tpl-accent, #1F5132) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -2px 0 var(--tpl-accent, #1F5132) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .t3o-search-input {
        border: none !important;
        box-shadow: none !important;
        background: transparent !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .t3o-search-wrap:focus-within {
        border-color: var(--tpl-accent, #1F5132) !important;
        box-shadow: 0 0 0 3px var(--tpl-accent-soft), inset 0 -2px 0 var(--tpl-accent, #1F5132) !important;
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(
        input:not(.t3o-search-input),
        select,
        textarea,
        .t3o-filter-select,
        .t3o-status-bar,
        .t3a-seg-wrap,
        .t3a-metric-tabs,
        .pgd-mini-order-row,
        .pgd-more-orders-btn,
        .t3p-id-card,
        .t3p-media-sec
      ) {
        border: 1px solid var(--tpl-accent, #1F5132) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -2px 0 var(--tpl-accent, #1F5132) !important;
      }
      .dashboard-shell:is([data-template="template2"], [data-template="template4"], [data-template="template6"]) :is(input:not(.t3o-search-input), select, textarea):focus {
        border-color: var(--tpl-accent) !important;
        box-shadow: 0 0 0 3px var(--tpl-accent-soft), inset 0 -2px 0 var(--tpl-accent) !important;
      }

      /* Light template palettes */
      .dashboard-shell[data-template="template1"] {
        --tpl-accent: #B82A1E;
        --tpl-accent-dark: #8F1812;
        --tpl-accent-soft: #FDE6DF;
        --tpl-ink: #3D1F1C;
        --tpl-border: rgba(184, 42, 30, 0.28);
        --pgd-st-delivery: #C43222 !important;
        --pgd-st-delivery-soft: #FDE6DF !important;
      }

      /* =====================================================================
         TEMPLATE 1 — Warm Ivory Cream & Rich Tomato-Crimson (Exact Match)
         ===================================================================== */
      /* All Template 1 boxes: crisp solid crimson border + weighted 2px bottom rim */
      .dashboard-shell[data-template="template1"] .pg-t3-floating-topbar {
        background: linear-gradient(180deg, rgba(255, 251, 246, 0.92) 0%, rgba(255, 246, 238, 0.86) 100%) !important;
        border: 1px solid #B82A1E !important;
        box-shadow: 0 14px 32px -14px rgba(120, 32, 22, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.96), inset 0 -2px 0 #B82A1E !important;
      }
      .dashboard-shell[data-template="template1"] .pg-t3-ft-logo {
        background: linear-gradient(145deg, #D94130 0%, #9E1A12 100%) !important;
        color: #FFFFFF !important;
        box-shadow: 0 6px 16px -4px rgba(166, 28, 20, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.38) !important;
      }
      .dashboard-shell[data-template="template1"] .pg-t3-ft-name {
        color: #6B1712 !important;
      }
      .dashboard-shell[data-template="template1"] .pg-t3-ft-sub {
        color: #7D514B !important;
      }
      .dashboard-shell[data-template="template1"] .pg-t3-ft-btn {
        background: #FFF8F3 !important;
        border: 1px solid rgba(184, 42, 30, 0.26) !important;
        color: #5C221C !important;
      }
      .dashboard-shell[data-template="template1"] .pg-t3-ft-badge {
        background: #B82A1E !important;
        color: #FFFFFF !important;
        border-color: #FFF8F3 !important;
      }

      /* Attached ivory 4-icon rail with solid crimson border + glowing Tomato-Red active orb */
      .dashboard-shell[data-template="template1"] .pgr-sidebar {
        background: linear-gradient(180deg, rgba(255, 251, 246, 0.92) 0%, rgba(253, 244, 236, 0.88) 100%) !important;
        border: 1px solid #B82A1E !important;
        box-shadow: 0 18px 40px -14px rgba(120, 32, 22, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -2px 0 #B82A1E !important;
      }
      .dashboard-shell[data-template="template1"] .pgr-sb-item {
        color: #5C221C !important;
      }
      .dashboard-shell[data-template="template1"] .pgr-sb-item:hover {
        background: #FDE6DF !important;
        border-color: rgba(184, 42, 30, 0.28) !important;
      }
      .dashboard-shell[data-template="template1"] .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) {
        background: linear-gradient(145deg, #D94130 0%, #9E1A12 100%) !important;
        color: #FFFFFF !important;
        border-color: rgba(255, 255, 255, 0.65) !important;
        box-shadow: 0 8px 18px -4px rgba(166, 28, 20, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.36) !important;
      }
      .dashboard-shell[data-template="template1"] .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) svg {
        color: #FFFFFF !important;
        stroke: #FFFFFF !important;
      }

      /* Outer warm ivory cream glass frame with matching solid crimson border + 2px bottom rim */
      .dashboard-shell[data-template="template1"] :is(.pgd-wrap, .t3d-wrap, .t3a-wrap, .t3o-wrap, .t3r-wrap, .t3p-wrap) {
        background: linear-gradient(155deg, rgba(255, 250, 244, 0.80) 0%, rgba(253, 242, 232, 0.72) 100%) !important;
        border: 1px solid #B82A1E !important;
        box-shadow: 0 28px 62px -20px rgba(110, 28, 18, 0.20), inset 0 1.5px 0 rgba(255, 255, 255, 0.94), inset 0 -2px 0 #B82A1E !important;
      }

      /* Rich glossy Tomato-Crimson banner headers (Welcome, Analytics, Orders, Robots) */
      .dashboard-shell[data-template="template1"] :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header, .t3r-wrap > .t3a-head) {
        background:
          radial-gradient(ellipse 46% 120% at 38% 0%, rgba(255, 130, 108, 0.42) 0%, transparent 65%),
          linear-gradient(125deg, #8F1812 0%, #C43222 50%, #981A13 100%) !important;
        border: 1px solid rgba(143, 24, 18, 0.35) !important;
        border-radius: 18px !important;
        box-shadow: inset 0 1px 0 rgba(255, 210, 198, 0.42), 0 12px 26px -12px rgba(166, 28, 20, 0.42) !important;
        color: #FFFFFF !important;
      }
      .dashboard-shell[data-template="template1"] :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header) :is(h1, h2, h3, .pgd-greeting-title, .pgd-greeting-sub, .t3a-title, .t3a-sub, .t3o-title, .t3o-sub, span, p, div) {
        color: #FFFFFF !important;
      }
      .dashboard-shell[data-template="template1"] :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header) svg {
        color: #FFFFFF !important;
        stroke: #FFFFFF !important;
      }
      .dashboard-shell[data-template="template1"] :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header) :is(.pgd-date-pill, .t3a-head-ico-box) {
        background: rgba(255, 255, 255, 0.16) !important;
        border: 1px solid rgba(255, 255, 255, 0.36) !important;
        color: #FFFFFF !important;
        border-radius: 999px !important;
      }

      /* 5 crisp ivory KPI boxes with solid crimson border & weighted 2px bottom rim */
      .dashboard-shell[data-template="template1"] :is(.pgd-bill-col, .pgd-kpi-card) {
        background:
          radial-gradient(ellipse 75% 60% at 84% 110%, rgba(226, 98, 78, 0.14) 0%, transparent 72%),
          linear-gradient(180deg, #FFFDFB 0%, #FFF7F1 100%) !important;
        border: 1px solid #B82A1E !important;
        box-shadow: inset 0 1px 0 #FFFFFF, inset 0 -2px 0 #B82A1E, 0 10px 22px -14px rgba(120, 32, 22, 0.18) !important;
      }
      .dashboard-shell[data-template="template1"] :is(.pgd-bill-ico, .pgd-kpi-ico) {
        background: #FDE6DF !important;
        border: 1px solid rgba(184, 42, 30, 0.20) !important;
        color: #B82A1E !important;
        border-radius: 12px !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-bill-col:first-child .pgd-bill-val {
        color: #8F1812 !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-kpi-view {
        background: #FBE2DC !important;
        border: 1px solid rgba(184, 42, 30, 0.36) !important;
        color: #8F1812 !important;
        border-radius: 999px !important;
        font-weight: 700 !important;
      }

      /* Order Progress, Next Order, Order Management, Analytics & Robot Fleet boxes — exact solid crimson border + 2px bottom rim */
      .dashboard-shell[data-template="template1"] :is(.pgd-card:not(.pgd-billing-card), .pgd-featured-card, .t3a-card, .t3a-stat, .t3a-aov, .t3o-card, .t3o-sum-card, .t3r-card, .t3r-sum-card, .t3al-card) {
        background:
          radial-gradient(ellipse 75% 60% at 84% 110%, rgba(226, 98, 78, 0.12) 0%, transparent 72%),
          linear-gradient(180deg, #FFFDFB 0%, #FFF7F1 100%) !important;
        border: 1px solid #B82A1E !important;
        box-shadow: inset 0 1px 0 #FFFFFF, inset 0 -2px 0 #B82A1E, 0 12px 24px -14px rgba(120, 32, 22, 0.16) !important;
      }
      /* Robot Fleet: keep Details button crisp WHITE, make Control button bright glossy Tomato-Crimson */
      html body .dashboard-shell[data-template="template1"] .t3r-card-actions button:first-child {
        background: #FFFFFF !important;
        background-image: none !important;
        color: #6B1712 !important;
        border: 1px solid rgba(184, 42, 30, 0.36) !important;
        box-shadow: inset 0 1px 0 #FFFFFF, 0 4px 10px -4px rgba(120, 32, 22, 0.14) !important;
      }
      html body .dashboard-shell[data-template="template1"] .t3r-card-actions button:first-child :is(span, svg) {
        color: #6B1712 !important;
        stroke: #6B1712 !important;
      }
      html body .dashboard-shell[data-template="template1"] :is(.t3r-card-actions button:nth-child(2), .t3r-card-actions button:last-child, .t3r-btn-add, .t3r-wrap .t3a-cta-gold) {
        background-color: #C43222 !important;
        background-image:
          radial-gradient(ellipse 46% 120% at 38% 0%, rgba(255, 130, 108, 0.42) 0%, transparent 65%),
          linear-gradient(125deg, #8F1812 0%, #C43222 50%, #981A13 100%) !important;
        color: #FFFFFF !important;
        font-weight: 700 !important;
        border: 1px solid rgba(143, 24, 18, 0.35) !important;
        box-shadow: 0 8px 18px -6px rgba(166, 28, 20, 0.42), inset 0 1px 0 rgba(255, 210, 198, 0.38) !important;
      }
      html body .dashboard-shell[data-template="template1"] :is(.t3r-card-actions button:nth-child(2), .t3r-card-actions button:last-child, .t3r-btn-add, .t3r-wrap .t3a-cta-gold) :is(span, svg) {
        color: #FFFFFF !important;
        stroke: #FFFFFF !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-filter-btn {
        background: linear-gradient(145deg, #D94130 0%, #9E1A12 100%) !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(143, 24, 18, 0.32) !important;
        border-radius: 999px !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-progress-row[data-active="true"],
      .dashboard-shell[data-template="template1"] .pgd-progress-row.active {
        background: #FDE6DF !important;
        border: 1px solid rgba(184, 42, 30, 0.48) !important;
        border-radius: 14px !important;
      }
      .dashboard-shell[data-template="template1"] :is(.pgd-next-order, .pgd-order-card) {
        background: #FFFBF7 !important;
        border: 1px solid rgba(184, 42, 30, 0.24) !important;
        border-radius: 16px !important;
        box-shadow: inset 0 1px 0 #FFFFFF, 0 8px 18px -12px rgba(120, 32, 22, 0.16) !important;
      }
      /* Match ALL Order Progress & Next Order accents to the exact bright glossy Welcome Tomato-Crimson */
      .dashboard-shell[data-template="template1"] .pgd-flow-bar {
        background: linear-gradient(90deg, #8F1812 0%, #C43222 55%, #E0533C 100%) !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-st-mini,
      .dashboard-shell[data-template="template1"] .pgd-st-chips > * {
        background: linear-gradient(145deg, #D94130 0%, #9E1A12 100%) !important;
        color: #FFFFFF !important;
        border-color: transparent !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-status-row.pgd-st-delivery-soft,
      .dashboard-shell[data-template="template1"] .pgd-status-row:has(.pgd-st-mini) {
        background: #FDE6DF !important;
        border: 1px solid rgba(196, 50, 34, 0.45) !important;
        border-radius: 14px !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-featured-card {
        background: #FFFBF7 !important;
        border: 1px solid rgba(184, 42, 30, 0.28) !important;
        border-radius: 16px !important;
        box-shadow: inset 0 1px 0 #FFFFFF, inset 0 -1.5px 0 rgba(184, 42, 30, 0.26), 0 8px 18px -12px rgba(120, 32, 22, 0.16) !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-feat-status {
        color: #B82A1E !important;
      }
      html body .dashboard-shell[data-template="template1"] .pgd-featured-card .pgd-table-badge,
      html body .dashboard-shell[data-template="template1"] .pgd-featured-card[data-status] .pgd-table-badge {
        background-color: #C43222 !important;
        background-image:
          radial-gradient(ellipse 65% 110% at 35% 0%, rgba(255, 130, 108, 0.38) 0%, transparent 65%),
          linear-gradient(125deg, #8F1812 0%, #C43222 50%, #981A13 100%) !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(143, 24, 18, 0.32) !important;
        border-radius: 12px !important;
      }
      html body .dashboard-shell[data-template="template1"] .pgd-featured-card .pgd-table-badge :is(.pgd-table-lbl, .pgd-table-num) {
        color: #FFFFFF !important;
      }
      html body .dashboard-shell[data-template="template1"] .pgd-featured-card .pgd-take-btn,
      html body .dashboard-shell[data-template="template1"] .pgd-featured-card[data-status] .pgd-take-btn,
      html body .dashboard-shell[data-template="template1"] button.pgd-take-btn {
        background-color: #C43222 !important;
        background-image:
          radial-gradient(ellipse 46% 120% at 38% 0%, rgba(255, 130, 108, 0.42) 0%, transparent 65%),
          linear-gradient(125deg, #8F1812 0%, #C43222 50%, #981A13 100%) !important;
        color: #FFFFFF !important;
        font-weight: 800 !important;
        border: 1px solid rgba(143, 24, 18, 0.35) !important;
        border-radius: 14px !important;
        box-shadow: 0 10px 22px -8px rgba(166, 28, 20, 0.46), inset 0 1px 0 rgba(255, 210, 198, 0.42) !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-kpi-ico-ring {
        background: #FDE6DF !important;
        border: 1px solid rgba(184, 42, 30, 0.22) !important;
        color: #B82A1E !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-kpi-pill {
        background: #FBE2DC !important;
        border: 1px solid rgba(184, 42, 30, 0.38) !important;
        color: #8F1812 !important;
      }
      .dashboard-shell[data-template="template1"] .pgd-more-orders-btn {
        background: #FDEBE6 !important;
        border: 1px dashed rgba(184, 42, 30, 0.40) !important;
        color: #6B1712 !important;
        border-radius: 12px !important;
      }
      .dashboard-shell[data-template="template2"] {
        --tpl-accent: #1F5132;
        --tpl-accent-dark: #143621;
        --tpl-accent-soft: rgba(31, 81, 50, 0.12);
        --tpl-ink: #1B3324;
        --tpl-border: rgba(31, 81, 50, 0.28);
      }
      .dashboard-shell[data-template="template4"] {
        --tpl-accent: #A72C32;
        --tpl-accent-soft: rgba(167, 44, 50, 0.12);
        --tpl-ink: #34302B;
        --tpl-border: rgba(167, 44, 50, 0.22);
      }
      .dashboard-shell[data-template="template6"] {
        --tpl-accent: #536747;
        --tpl-accent-dark: #536747;
        --tpl-accent-soft: rgba(83, 103, 71, 0.14);
        --tpl-ink: #303A2D;
        --tpl-border: rgba(83, 103, 71, 0.25);
      }
      /* Template 6 ONLY: uniform flat olive #536747 for Welcome, Analytics, Order Management & Robot Fleet headers */
      html body .dashboard-shell[data-template="template6"] :is(.pgd-greeting-row, .t3a-head, .t3o-head, .t3r-wrap > header, .t3r-wrap > .t3a-head) {
        background: #536747 !important;
        background-image: none !important;
        color: #FFFFFF !important;
      }

      /* Template 5: Rustic Wood & Copper (Dark glass) */
      .dashboard-shell[data-template="template5"] > [aria-hidden="true"] {
        opacity: 0.30 !important;
      }
      .dashboard-shell[data-template="template5"] .pgr-sidebar {
        background: radial-gradient(ellipse 90% 45% at 50% 100%, rgba(213, 161, 107, 0.20) 0%, transparent 72%), linear-gradient(180deg, rgba(65, 35, 23, 0.88) 0%, rgba(42, 22, 14, 0.84) 100%) !important;
        border: 1px solid #D5A16B !important;
        box-shadow: 0 24px 52px -12px rgba(0, 0, 0, 0.60), inset 0 1px 0 rgba(244, 229, 209, 0.22), inset 0 -2px 0 #D5A16B !important;
      }
      .dashboard-shell[data-template="template5"] .pgr-sb-item {
        color: #E6CEB2 !important;
      }
      .dashboard-shell[data-template="template5"] .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) {
        background: linear-gradient(145deg, #E8BD88 0%, #A75E35 100%) !important;
        color: #2A140A !important;
        border-color: rgba(244, 229, 209, 0.82) !important;
        box-shadow: 0 0 18px rgba(213, 161, 107, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.65) !important;
      }
      .dashboard-shell[data-template="template5"] .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) svg {
        color: #2A140A !important;
        stroke: #2A140A !important;
      }
      .dashboard-shell[data-template="template5"] :is(.pgd-wrap, .t3d-wrap, .t3a-wrap, .t3o-wrap, .t3r-wrap, .t3p-wrap) {
        background: linear-gradient(155deg, rgba(65, 35, 23, 0.76) 0%, rgba(42, 22, 14, 0.70) 100%) !important;
        border: 1px solid #D5A16B !important;
        box-shadow: 0 34px 74px -22px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(244, 229, 209, 0.20), inset 0 -2px 0 #D5A16B !important;
      }
      .dashboard-shell[data-template="template5"] :is(.pgd-bill-col, .pgd-kpi-card, .pgd-card:not(.pgd-billing-card), .pgd-featured-card, .pgd-greeting-row, .t3a-card, .t3a-stat, .t3a-aov, .t3o-card, .t3o-sum-card, .t3r-card, .t3r-sum-card, .t3al-card) {
        background: radial-gradient(ellipse 78% 58% at 50% 112%, rgba(213, 161, 107, 0.22) 0%, transparent 74%), linear-gradient(180deg, rgba(244, 229, 209, 0.06) 0%, rgba(48, 25, 15, 0.72) 100%) !important;
        border: 1px solid #D5A16B !important;
        box-shadow: inset 0 1px 0 rgba(244, 229, 209, 0.22), inset 0 -2px 0 #D5A16B, 0 14px 32px -12px rgba(0, 0, 0, 0.52) !important;
      }
      html body .dashboard-shell[data-template="template5"] .t3r-card-actions button:first-child {
        background: rgba(244, 229, 209, 0.94) !important;
        color: #30190F !important;
        border: 1px solid #D5A16B !important;
      }
      html body .dashboard-shell[data-template="template5"] :is(.t3r-card-actions button:nth-child(2), .t3r-card-actions button:last-child, .t3r-btn-add, .t3r-wrap .t3a-cta-gold) {
        background-color: #A75E35 !important;
        background-image: linear-gradient(90deg, #E8BD88 0%, #C57C48 55%, #A75E35 100%) !important;
        color: #241208 !important;
        font-weight: 800 !important;
        border: 1px solid rgba(244, 229, 209, 0.55) !important;
      }
      .dashboard-shell[data-template="template5"] :is(.pgd-bill-ico, .pgd-kpi-ico) {
        width: 36px !important;
        height: 36px !important;
        border-radius: 11px !important;
        background: rgba(167, 94, 53, 0.28) !important;
        border: 1px solid rgba(213, 161, 107, 0.40) !important;
        color: #E8BD88 !important;
      }
      .dashboard-shell[data-template="template5"] .pgd-take-btn {
        background: linear-gradient(90deg, #E8BD88 0%, #C57C48 55%, #A75E35 100%) !important;
        color: #241208 !important;
        border-radius: 12px !important;
        font-weight: 800 !important;
      }
      /* Uniform component palette across Template 5 (Rustic Wood & Copper) */
      .dashboard-shell[data-template="template5"] :is(.pgd-filter-btn, .pgd-table-badge) {
        background: linear-gradient(145deg, #E8BD88 0%, #A75E35 100%) !important;
        color: #241208 !important;
        border-color: transparent !important;
      }
      .dashboard-shell[data-template="template5"] .pgd-kpi-view {
        background: rgba(167, 94, 53, 0.24) !important;
        border: 1px solid rgba(213, 161, 107, 0.44) !important;
        color: #F4E5D1 !important;
        border-radius: 999px !important;
        padding: 3px 12px !important;
      }
      .dashboard-shell[data-template="template5"] .pgd-bill-val {
        color: #F4E5D1 !important;
      }
      .dashboard-shell[data-template="template5"] .pgd-progress-row[data-active="true"],
      .dashboard-shell[data-template="template5"] .pgd-progress-row.active {
        background: linear-gradient(90deg, rgba(167, 94, 53, 0.30) 0%, rgba(167, 94, 53, 0.10) 100%) !important;
        border: 1px solid rgba(213, 161, 107, 0.46) !important;
        border-radius: 14px !important;
      }
      .dashboard-shell[data-template="template5"] :is(.pgd-next-order, .pgd-order-card) {
        background: rgba(42, 22, 14, 0.72) !important;
        border: 1px solid rgba(213, 161, 107, 0.28) !important;
        border-radius: 16px !important;
      }
      .dashboard-shell[data-template="template5"] .pgd-more-orders-btn {
        background: rgba(167, 94, 53, 0.14) !important;
        border: 1px dashed rgba(213, 161, 107, 0.42) !important;
        color: #F4E5D1 !important;
        border-radius: 12px !important;
      }
      .dashboard-shell[data-template="template5"] .pg-t3-floating-topbar .pg-t3-ft-logo {
        background: linear-gradient(145deg, #E8BD88 0%, #A75E35 100%) !important;
        color: #241208 !important;
      }
      .dashboard-shell[data-template="template5"] .pg-t3-floating-topbar .pg-t3-ft-badge {
        background: linear-gradient(145deg, #E8BD88 0%, #A75E35 100%) !important;
        color: #241208 !important;
        border-color: #30190F !important;
      }

      /* Floating pill topbar — light variant for Templates 1, 2, 4, 6 */
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) ~ .pg-t3-floating-topbar,
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pg-t3-floating-topbar {
        background: linear-gradient(180deg, rgba(255, 252, 245, 0.86) 0%, rgba(250, 244, 232, 0.78) 100%);
        border: 1px solid var(--tpl-accent, #476B45);
        box-shadow: 0 16px 36px -14px rgba(32, 24, 16, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -2px 0 var(--tpl-accent, #476B45);
      }
      /* Floating pill topbar — matching accent border for Template 5 */
      .dashboard-shell[data-template="template5"] .pg-t3-floating-topbar {
        background: linear-gradient(180deg, rgba(65, 35, 23, 0.86) 0%, rgba(42, 22, 14, 0.80) 100%);
        border: 1px solid rgba(213, 161, 107, 0.48);
        box-shadow: 0 16px 36px -14px rgba(0, 0, 0, 0.54), inset 0 1px 0 rgba(244, 229, 209, 0.22), inset 0 -1.5px 0 rgba(213, 161, 107, 0.56);
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pg-t3-ft-name {
        color: var(--tpl-ink, #3D382E);
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pg-t3-ft-sub {
        color: color-mix(in srgb, var(--tpl-ink, #3D382E) 68%, transparent);
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pg-t3-ft-logo {
        background: var(--tpl-accent, #476B45);
        color: #FFFFFF;
        box-shadow: 0 6px 14px -4px rgba(0, 0, 0, 0.24);
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pg-t3-ft-btn {
        background: rgba(255, 255, 255, 0.65);
        border-color: var(--tpl-border, rgba(71, 107, 69, 0.24));
        color: var(--tpl-ink, #3D382E);
      }
      .dashboard-shell:is([data-template="template1"], [data-template="template2"], [data-template="template4"], [data-template="template6"]) .pg-t3-ft-badge {
        background: var(--tpl-accent, #476B45);
        color: #FFFFFF;
        border-color: #FFFFFF;
      }

      /* Template 3: Obsidian & Champagne-Gold (Exact user reference) */
      .dashboard-shell[data-template="template3"] {
        --theme-primary: #0D151B;
        --theme-secondary: #131E26;
        --theme-accent: #D9A45B;
        --theme-accent-light: #F6D8A0;
        --theme-heading: #F7F3EB;
        --theme-text: #F7F3EB;
        --theme-text-muted: #A9B2B8;
        --theme-surface: rgba(14, 21, 27, 0.72);
        --theme-surface-glass: rgba(12, 18, 24, 0.58);
        --theme-surface-hover: rgba(24, 34, 42, 0.78);
        --theme-border: rgba(226, 192, 132, 0.20);
        --theme-border-strong: rgba(240, 204, 138, 0.42);
        --theme-shadow: 0 26px 64px -18px rgba(0, 0, 0, 0.62);
        --pgd-text: var(--theme-text);
        --pgd-muted: var(--theme-text-muted);
        --pgd-accent: var(--theme-accent);
        --pgd-border: var(--theme-border);
        color: var(--theme-text);
      }

      /* Soften Template 3 overlay veil so golden sweeping waves glow behind the frame */
      .dashboard-shell[data-template="template3"] > [aria-hidden="true"] {
        opacity: 0.28 !important;
      }

      /* Hide bottom nav completely on web */
      .dashboard-shell[data-template="template3"] .t3m-root {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* Persistent separate floating topbar pill ABOVE the main glass frame */
      .pg-t3-floating-topbar {
        position: fixed;
        top: 14px;
        left: 50%;
        transform: translateX(-50%);
        width: min(1240px, calc(100vw - 112px));
        height: 58px;
        padding: 0 18px 0 12px;
        border-radius: 999px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        background:
          linear-gradient(180deg, rgba(22, 30, 38, 0.84) 0%, rgba(12, 18, 24, 0.78) 100%);
        backdrop-filter: blur(26px) saturate(145%);
        -webkit-backdrop-filter: blur(26px) saturate(145%);
        border: 1px solid rgba(235, 198, 134, 0.34);
        box-shadow:
          0 16px 36px -14px rgba(0, 0, 0, 0.56),
          inset 0 1px 0 rgba(255, 255, 255, 0.22),
          inset 0 -1.5px 0 rgba(242, 202, 130, 0.52);
        z-index: 65;
        box-sizing: border-box;
      }
      .pg-t3-ft-brand {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .pg-t3-ft-logo {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(145deg, #F8DDA6 0%, #D9A45B 100%);
        color: #10171D;
        box-shadow:
          0 0 16px rgba(232, 184, 108, 0.44),
          inset 0 1px 0 rgba(255, 255, 255, 0.75);
      }
      .pg-t3-ft-name {
        font-size: 16px;
        font-weight: 800;
        color: #F7F3EB;
        line-height: 1.15;
        white-space: nowrap;
      }
      .pg-t3-ft-sub {
        font-size: 11.5px;
        color: #A9B2B8;
        line-height: 1.15;
        white-space: nowrap;
      }
      .pg-t3-ft-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .pg-t3-ft-btn {
        position: relative;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.06);
        color: #F0ECE4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
        transition: background-color 160ms ease, border-color 160ms ease, transform 140ms ease;
      }
      .pg-t3-ft-btn:hover {
        background: rgba(217, 164, 91, 0.16);
        border-color: rgba(235, 198, 134, 0.42);
        transform: scale(1.05);
      }
      .pg-t3-ft-badge {
        position: absolute;
        top: -3px;
        right: -3px;
        min-width: 17px;
        height: 17px;
        padding: 0 4px;
        border-radius: 999px;
        background: linear-gradient(145deg, #F8DDA6 0%, #D9A45B 100%);
        color: #10171D;
        font-size: 10px;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1.5px solid #0E151B;
      }

      /* Hide duplicate inner topbar on Home now that separate floating pill sits above */
      .dashboard-shell[data-template="template3"] .pgd-topbar {
        display: none !important;
      }

      /* Attached floating vertical icon-rail capsule straddling the left frame border */
      .dashboard-shell[data-template="template3"] .pgr-sidebar {
        position: fixed !important;
        left: max(18px, calc((100vw - min(1240px, 100vw - 112px)) / 2 - 28px)) !important;
        top: calc(50% + 34px) !important;
        bottom: auto !important;
        transform: translateY(-50%) !important;
        width: 58px !important;
        min-width: 58px !important;
        max-width: 58px !important;
        height: auto !important;
        max-height: calc(100dvh - 140px) !important;
        padding: 12px 6px !important;
        border-radius: 999px !important;
        background:
          radial-gradient(ellipse 90% 45% at 50% 100%, rgba(217, 164, 91, 0.18) 0%, transparent 72%),
          linear-gradient(180deg, rgba(22, 30, 38, 0.86) 0%, rgba(12, 18, 24, 0.82) 100%) !important;
        backdrop-filter: blur(26px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(26px) saturate(145%) !important;
        border: 1px solid rgba(235, 198, 134, 0.28) !important;
        box-shadow:
          0 24px 52px -12px rgba(0, 0, 0, 0.65),
          inset 0 1px 0 rgba(255, 255, 255, 0.18),
          inset 0 -1px 0 rgba(217, 164, 91, 0.16) !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 10px !important;
        z-index: 60 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        scrollbar-width: none;
      }
      .dashboard-shell[data-template="template3"] .pgr-sidebar::-webkit-scrollbar {
        display: none;
      }

      /* Hide text labels, logo header & collapse button — ONLY Home, Analytics, Orders, Robots visible */
      .dashboard-shell[data-template="template3"] .pgr-sidebar :is(
        .pgr-sidebar-head,
        .pgr-sb-brand,
        .pgr-sb-section-lbl,
        .pgr-sb-item-lbl,
        .pgr-sb-collapse-lbl,
        .pgr-sb-collapse
      ) {
        display: none !important;
      }

      /* Hide any extra nav items besides Home / Analytics / Orders / Robots */
      .dashboard-shell[data-template="template3"] .pgr-sidebar .pgr-sb-item:not(
        [aria-label*="Home" i],
        [aria-label*="Overview" i],
        [aria-label*="Dashboard" i],
        [aria-label*="Analytics" i],
        [aria-label*="Order" i],
        [aria-label*="Robot" i]
      ) {
        display: none !important;
      }

      .dashboard-shell[data-template="template3"] .pgr-sb-item-ico {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 22px !important;
        height: 22px !important;
      }
      .dashboard-shell[data-template="template3"] .pgr-sb-item-ico svg {
        width: 22px !important;
        height: 22px !important;
        stroke: currentColor !important;
        fill: none !important;
      }

      .dashboard-shell[data-template="template3"] .pgr-sb-item {
        width: 42px !important;
        height: 42px !important;
        min-height: 42px !important;
        padding: 0 !important;
        border-radius: 50% !important;
        background: transparent !important;
        border: 1px solid transparent !important;
        color: #C7CFD4 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        transition: background-color 180ms ease, transform 160ms ease, box-shadow 180ms ease, border-color 180ms ease, color 180ms ease !important;
      }

      .dashboard-shell[data-template="template3"] .pgr-sb-item:hover {
        background: rgba(235, 198, 134, 0.12) !important;
        border-color: rgba(235, 198, 134, 0.28) !important;
        color: #F7F3EB !important;
        transform: scale(1.06);
      }

      .dashboard-shell[data-template="template3"] .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) {
        background: linear-gradient(145deg, #F8DDA6 0%, #D9A45B 100%) !important;
        color: #10171D !important;
        border-color: rgba(255, 245, 224, 0.90) !important;
        border-radius: 50% !important;
        box-shadow:
          0 0 18px rgba(232, 184, 108, 0.50),
          0 6px 14px -4px rgba(0, 0, 0, 0.45),
          inset 0 1.5px 0 rgba(255, 255, 255, 0.85) !important;
      }
      .dashboard-shell[data-template="template3"] .pgr-sb-item:is([data-active="true"], .active, [aria-current="page"]) svg {
        color: #10171D !important;
        stroke: #10171D !important;
      }

      /* Centered main viewport pushed cleanly below the separate floating topbar pill */
      .dashboard-shell[data-template="template3"] .dashboard-page-content {
        padding: 86px 56px 26px 56px !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
      }

      /* Outer glossy smoked obsidian glass frame */
      .dashboard-shell[data-template="template3"] :is(.pgd-wrap, .t3d-wrap, .t3a-wrap, .t3o-wrap, .t3r-wrap, .t3p-wrap) {
        max-width: 1240px !important;
        width: 100% !important;
        margin: 0 auto !important;
        padding: 18px 22px 20px 42px !important;
        border-radius: 26px !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        background:
          linear-gradient(155deg, rgba(16, 23, 30, 0.72) 0%, rgba(10, 16, 22, 0.66) 60%, rgba(14, 20, 26, 0.74) 100%) !important;
        backdrop-filter: blur(28px) saturate(140%) !important;
        -webkit-backdrop-filter: blur(28px) saturate(140%) !important;
        box-shadow:
          0 34px 76px -22px rgba(0, 0, 0, 0.66),
          inset 0 1px 0 rgba(255, 255, 255, 0.22),
          inset 1px 0 0 rgba(255, 255, 255, 0.10),
          inset 0 -1px 0 rgba(217, 164, 91, 0.12) !important;
        gap: 14px !important;
      }

      /* Pill topbar inside the frame */
      .dashboard-shell[data-template="template3"] .pgd-topbar {
        border-radius: 999px !important;
        padding: 10px 18px !important;
        background:
          linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(12, 19, 25, 0.45) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.15) !important;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.16),
          0 8px 20px -12px rgba(0, 0, 0, 0.45) !important;
      }
      .dashboard-shell[data-template="template3"] .pgd-logo-btn {
        background: linear-gradient(145deg, #F8DDA6 0%, #D9A45B 100%) !important;
        color: #10171D !important;
        box-shadow: 0 0 16px rgba(232, 184, 108, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.72) !important;
      }
      .dashboard-shell[data-template="template3"] .pgd-greeting-row {
        border-radius: 18px !important;
        padding: 12px 18px !important;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(12, 19, 25, 0.42) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
      }

      /* Remove decorative golden wave line inside Analytics header */
      .dashboard-shell[data-template="template3"] .t3a-head-wave {
        display: none !important;
      }

      /* Headings */
      .dashboard-shell[data-template="template3"] :is(.pgd-brand-name, .pgd-greeting-title, .pgd-card-title, .t3a-title, .t3o-title, .t3r-title, .t3al-title, .t3p-title) {
        color: var(--theme-heading) !important;
        font-weight: 700 !important;
      }
      .dashboard-shell[data-template="template3"] :is(.pgd-brand-sub, .pgd-greeting-sub, .pgd-bill-meta, .pgd-kpi-label, .t3a-sub, .t3o-sub) {
        color: var(--theme-text-muted) !important;
      }

      /* ---- 5 SEPARATE EQUAL KPI CARDS WITH SIGNATURE WARM GOLD BOTTOM GLOW ---- */
      .dashboard-shell[data-template="template3"] .pgd-summary-grid {
        display: grid !important;
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
        gap: 12px !important;
        align-items: stretch !important;
      }
      .dashboard-shell[data-template="template3"] .pgd-billing-card,
      .dashboard-shell[data-template="template3"] .pgd-kpi-grid {
        display: contents !important;
      }
      .dashboard-shell[data-template="template3"] .pgd-vdiv {
        display: none !important;
      }

      .dashboard-shell[data-template="template3"] :is(.pgd-bill-col, .pgd-kpi-card) {
        position: relative !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        text-align: center !important;
        gap: 4px !important;
        padding: 16px 12px 14px !important;
        border-radius: 18px !important;
        border: 1px solid rgba(235, 198, 134, 0.34) !important;
        background:
          radial-gradient(ellipse 84% 66% at 50% 110%, rgba(232, 178, 96, 0.30) 0%, rgba(196, 148, 76, 0.10) 48%, transparent 78%),
          linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(14, 20, 26, 0.66) 100%) !important;
        backdrop-filter: blur(18px) saturate(140%) !important;
        -webkit-backdrop-filter: blur(18px) saturate(140%) !important;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.22),
          inset 0 -1.5px 0 rgba(242, 202, 130, 0.52),
          0 14px 32px -12px rgba(0, 0, 0, 0.55) !important;
        transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease !important;
      }
      /* Extra warm gold bottom-edge radiance on the first "This week Sales" box */
      .dashboard-shell[data-template="template3"] .pgd-bill-col:first-child {
        border-color: rgba(235, 198, 134, 0.34) !important;
        background:
          radial-gradient(ellipse 84% 66% at 50% 110%, rgba(232, 178, 96, 0.38) 0%, rgba(196, 148, 76, 0.12) 48%, transparent 78%),
          linear-gradient(180deg, rgba(255, 255, 255, 0.065) 0%, rgba(14, 20, 26, 0.66) 100%) !important;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.22),
          inset 0 -1.5px 0 rgba(242, 202, 130, 0.52),
          0 14px 32px -12px rgba(0, 0, 0, 0.55) !important;
      }
      .dashboard-shell[data-template="template3"] :is(.pgd-bill-col, .pgd-kpi-card):hover {
        transform: translateY(-2px);
        border-color: rgba(240, 204, 138, 0.44) !important;
      }

      /* Warm amber-gold rounded-square icon tiles inside KPI cards */
      .dashboard-shell[data-template="template3"] :is(.pgd-bill-ico, .pgd-kpi-ico) {
        width: 36px !important;
        height: 36px !important;
        border-radius: 11px !important;
        background: linear-gradient(145deg, rgba(232, 184, 108, 0.28) 0%, rgba(168, 122, 58, 0.18) 100%) !important;
        border: 1px solid rgba(235, 198, 134, 0.40) !important;
        color: #F6D8A0 !important;
        box-shadow: inset 0 1px 0 rgba(255, 240, 210, 0.30), 0 4px 12px rgba(0, 0, 0, 0.28) !important;
        margin-bottom: 4px !important;
      }
      .dashboard-shell[data-template="template3"] :is(.pgd-bill-val, .pgd-kpi-val) {
        color: #F8F4EC !important;
        font-size: 22px !important;
        font-weight: 800 !important;
        line-height: 1.15 !important;
      }
      .dashboard-shell[data-template="template3"] .pgd-bill-label {
        color: #E8E4DC !important;
        font-weight: 600 !important;
        font-size: 12px !important;
      }
      /* Compact gold-bordered "View >" pill buttons */
      .dashboard-shell[data-template="template3"] .pgd-kpi-view {
        background: rgba(217, 164, 91, 0.12) !important;
        border: 1px solid rgba(232, 188, 118, 0.40) !important;
        color: #F0D29A !important;
        border-radius: 999px !important;
        padding: 3px 12px !important;
        font-size: 11.5px !important;
        font-weight: 600 !important;
      }

      /* Main bottom panels: Order Progress & Next Order (warm bottom gold glow) */
      .dashboard-shell[data-template="template3"] :is(
        .pgd-card:not(.pgd-billing-card),
        .t3a-card,
        .t3a-stat,
        .t3a-aov,
        .t3o-card,
        .t3o-sum-card,
        .t3r-card,
        .t3r-sum-card,
        .t3al-card,
        .t3p-id-card,
        .t3p-media-sec
      ) {
        border-radius: 20px !important;
        background:
          radial-gradient(ellipse 80% 38% at 50% 108%, rgba(217, 164, 91, 0.18) 0%, rgba(217, 164, 91, 0.04) 48%, transparent 78%),
          linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(11, 17, 23, 0.68) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.16),
          inset 0 -1px 0 rgba(226, 184, 112, 0.22),
          0 16px 34px -16px rgba(0, 0, 0, 0.50) !important;
        backdrop-filter: blur(20px) saturate(140%) !important;
        -webkit-backdrop-filter: blur(20px) saturate(140%) !important;
      }

      /* Highlighted active row in Order Progress ("On the Way") */
      .dashboard-shell[data-template="template3"] .pgd-progress-row[data-active="true"],
      .dashboard-shell[data-template="template3"] .pgd-progress-row.active {
        background: linear-gradient(90deg, rgba(217, 164, 91, 0.24) 0%, rgba(168, 122, 58, 0.08) 100%) !important;
        border: 1px solid rgba(235, 198, 134, 0.42) !important;
        border-radius: 14px !important;
      }

      /* Next Order inner card & Table badge */
      .dashboard-shell[data-template="template3"] :is(.pgd-next-order, .pgd-order-card) {
        background: rgba(12, 18, 24, 0.72) !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        border-radius: 16px !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
      }
      .dashboard-shell[data-template="template3"] .pgd-table-badge {
        background: linear-gradient(145deg, #F8DDA6 0%, #D9A45B 100%) !important;
        color: #10171D !important;
        border-radius: 12px !important;
      }

      /* Luminous champagne-gold MARK DONE primary button */
      .dashboard-shell[data-template="template3"] .pgd-take-btn {
        background: linear-gradient(90deg, #F9E0AD 0%, #E7BB70 55%, #D9A458 100%) !important;
        color: #12181D !important;
        font-weight: 800 !important;
        border: 1px solid rgba(255, 244, 218, 0.75) !important;
        border-radius: 12px !important;
        box-shadow:
          0 10px 24px -8px rgba(232, 184, 108, 0.45),
          inset 0 1px 0 rgba(255, 255, 255, 0.72) !important;
      }
      .dashboard-shell[data-template="template3"] .pgd-more-orders-btn {
        background: rgba(217, 164, 91, 0.08) !important;
        border: 1px dashed rgba(226, 188, 120, 0.34) !important;
        color: #EBD8B4 !important;
        border-radius: 12px !important;
      }

      /* Topbar circles & filter pills */
      .dashboard-shell[data-template="template3"] :is(.pgd-top-circle, .pgd-date-pill, .pgd-filter-btn) {
        background: rgba(255, 255, 255, 0.06) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        color: var(--theme-text) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16) !important;
      }
      .dashboard-shell[data-template="template3"] :is(.pgd-top-circle, .pgd-date-pill, .pgd-filter-btn):hover {
        border-color: rgba(235, 198, 134, 0.38) !important;
        background: rgba(217, 164, 91, 0.12) !important;
      }

      /* Forms & tables */
      .dashboard-shell[data-template="template3"] :is(input, select, textarea) {
        background: rgba(12, 18, 24, 0.68) !important;
        border: 1px solid rgba(226, 192, 132, 0.24) !important;
        color: var(--theme-text) !important;
        border-radius: 12px !important;
      }
      .dashboard-shell[data-template="template3"] :is(input, select, textarea):focus {
        border-color: var(--theme-accent-light) !important;
        box-shadow: 0 0 0 3px rgba(217, 164, 91, 0.22) !important;
        outline: none !important;
      }
      .dashboard-shell[data-template="template3"] :is(table, .t3a-table) {
        background: rgba(12, 18, 24, 0.56) !important;
        border-color: var(--theme-border) !important;
        border-radius: 14px !important;
      }
    }
  </style>
  <script id="pengrow-web-coverflow">
    (function () {
      if (window.__PG_WEB_COVERFLOW_INIT__) return;
      window.__PG_WEB_COVERFLOW_INIT__ = true;

      var mq = window.matchMedia('(min-width: 768px) and (min-height: 541px)');
      var activePage = null;
      var cleanupFn = null;

      function shortestDelta(idx, pos, n) {
        var d = idx - pos;
        var half = n / 2;
        while (d > half) d -= n;
        while (d < -half) d += n;
        return d;
      }

      function wrapIndex(i, n) {
        return ((i % n) + n) % n;
      }

      function attach(page) {
        var body = page.querySelector('.pg-vtpl-body');
        var stage = page.querySelector('.pg-vtpl-stage');
        var cards = Array.prototype.slice.call(stage ? stage.querySelectorAll('.pg-vtpl-card') : []);
        var dots = Array.prototype.slice.call(page.querySelectorAll('.pg-vtpl-dot'));
        var n = cards.length;
        if (!body || !stage || n === 0) return null;

        var target = 0;
        var current = 0;
        var raf = 0;
        var hovering = false;
        var dragging = false;
        var moved = false;
        var startX = 0;
        var dragStartTarget = 0;
        var lastWheel = 0;
        var autoplayTimer = 0;

        // Read initial active index from existing dots
        dots.forEach(function (dot, i) {
          if (dot.getAttribute('data-active') === 'true') {
            target = i;
            current = i;
          }
        });

        function syncReactIndex(idx) {
          var wrapped = wrapIndex(Math.round(idx), n);
          if (dots[wrapped] && dots[wrapped].getAttribute('data-active') !== 'true') {
            dots[wrapped].click();
          }
        }

        function render() {
          var activeRounded = wrapIndex(Math.round(current), n);
          var cardW = cards[0] ? cards[0].getBoundingClientRect().width / Math.max(0.5, 1) : 260;
          var spacing = Math.max(175, Math.min(250, (stage.clientWidth || 900) * 0.22));
          if (cardW > 0 && spacing < cardW * 0.62) spacing = cardW * 0.62;

          for (var i = 0; i < n; i++) {
            var el = cards[i];
            var d = shortestDelta(i, current, n);
            var absD = Math.abs(d);
            var tx = d * spacing;
            // Exact Swiper coverflow feel: rotate: 0, stretch: 0, depth: 100, modifier: 2.5
            var tz = -absD * 145;
            var scale = Math.max(0.68, 1 - absD * 0.14);
            var opacity = absD > 2.6 ? 0 : Math.max(0.28, 1 - absD * 0.28);
            var zIndex = Math.round(100 - absD * 10);

            el.style.transform =
              'translate3d(' + tx.toFixed(1) + 'px, 0px, ' + tz.toFixed(1) + 'px) scale(' + scale.toFixed(3) + ')';
            el.style.opacity = opacity.toFixed(3);
            el.style.zIndex = String(zIndex);
            el.style.pointerEvents = absD < 2.2 ? 'auto' : 'none';
            el.setAttribute('data-active', i === activeRounded ? 'true' : 'false');
          }
        }

        function animate() {
          var diff = shortestDelta(target, current, n);
          if (Math.abs(diff) < 0.002 && !dragging) {
            current = wrapIndex(target, n);
            render();
            raf = 0;
            return;
          }
          current = wrapIndex(current + diff * (dragging ? 0.35 : 0.14), n);
          render();
          raf = window.requestAnimationFrame(animate);
        }

        function startAnim() {
          if (!raf) raf = window.requestAnimationFrame(animate);
        }

        function goTo(idx) {
          target = wrapIndex(idx, n);
          syncReactIndex(target);
          startAnim();
        }

        // Keep coverflow synced when user clicks pagination dots directly
        var dotHandlers = dots.map(function (dot, i) {
          var h = function () {
            if (target !== i) {
              target = i;
              startAnim();
            }
          };
          dot.addEventListener('click', h);
          return h;
        });

        // Clicking a side card brings it to center instead of opening immediately
        var cardClickHandlers = cards.map(function (card, i) {
          var h = function (e) {
            if (moved) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }
            var activeIdx = wrapIndex(Math.round(target), n);
            if (i !== activeIdx) {
              e.preventDefault();
              e.stopPropagation();
              goTo(i);
            }
          };
          card.addEventListener('click', h, true);
          return h;
        });

        // Drag / swipe horizontally
        var onPointerDown = function (e) {
          if (e.target.closest('.pg-vtpl-open-btn')) return;
          dragging = true;
          moved = false;
          startX = e.clientX;
          dragStartTarget = target;
          body.classList.add('pg-cf-dragging');
        };
        var onPointerMove = function (e) {
          if (!dragging) return;
          var dx = e.clientX - startX;
          if (Math.abs(dx) > 6) moved = true;
          if (moved) {
            target = wrapIndex(dragStartTarget - dx / 220, n);
            startAnim();
          }
        };
        var onPointerUp = function () {
          if (!dragging) return;
          dragging = false;
          body.classList.remove('pg-cf-dragging');
          if (moved) {
            goTo(Math.round(target));
            window.setTimeout(function () { moved = false; }, 60);
          }
        };

        // Mouse wheel navigation (vertical or horizontal)
        var onWheel = function (e) {
          e.preventDefault();
          e.stopPropagation();
          var now = Date.now();
          if (now - lastWheel < 260) return;
          var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (Math.abs(delta) < 12) return;
          lastWheel = now;
          goTo(target + (delta > 0 ? 1 : -1));
        };

        // Keyboard ArrowLeft / ArrowRight
        var onKeyDown = function (e) {
          if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(target - 1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); goTo(target + 1); }
        };

        var onEnter = function () { hovering = true; };
        var onLeave = function () { hovering = false; };
        var onResize = function () { render(); };
        var scroller = page.querySelector('.pg-vtpl-scroller');
        var onScrollerScroll = function () {
          window.requestAnimationFrame(render);
        };

        body.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
        body.addEventListener('wheel', onWheel, { passive: false, capture: true });
        body.addEventListener('mouseenter', onEnter);
        body.addEventListener('mouseleave', onLeave);
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', onResize);
        if (scroller) scroller.addEventListener('scroll', onScrollerScroll, { passive: true });

        // Gentle autoplay (pauses while hovering or dragging)
        autoplayTimer = window.setInterval(function () {
          if (!hovering && !dragging && document.body.contains(page)) {
            goTo(target + 1);
          }
        }, 2800);

        // Initial render + micro-delay to ensure React's mount transform is overridden
        render();
        var initTimer = window.setTimeout(render, 60);
        var initTimer2 = window.setTimeout(render, 220);

        return function () {
          window.clearInterval(autoplayTimer);
          window.clearTimeout(initTimer);
          window.clearTimeout(initTimer2);
          if (raf) window.cancelAnimationFrame(raf);
          dots.forEach(function (dot, i) { dot.removeEventListener('click', dotHandlers[i]); });
          cards.forEach(function (card, i) { card.removeEventListener('click', cardClickHandlers[i], true); });
          body.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
          body.removeEventListener('wheel', onWheel, { capture: true });
          body.removeEventListener('mouseenter', onEnter);
          body.removeEventListener('mouseleave', onLeave);
          window.removeEventListener('keydown', onKeyDown);
          window.removeEventListener('resize', onResize);
          if (scroller) scroller.removeEventListener('scroll', onScrollerScroll);
          body.classList.remove('pg-cf-dragging');
        };
      }

      function enhanceTemplate3RailIcons() {
        var shell = document.querySelector('.dashboard-shell[data-template]');
        if (!shell) return;
        var icons = {
          home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-5.5a1.5 1.5 0 0 1 3 0V21H18a1 1 0 0 0 1-1V9.5"/></svg>',
          analytics: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 16v-4"/><path d="M12 16V8"/><path d="M17 16v-7"/></svg>',
          orders: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="17" rx="3"/><path d="M9 4V2.8A.8.8 0 0 1 9.8 2h4.4a.8.8 0 0 1 .8.8V4"/><path d="M8.5 11h7"/><path d="M8.5 15h4.5"/></svg>',
          robots: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>'
        };
        var items = shell.querySelectorAll('.pgr-sidebar .pgr-sb-item');
        items.forEach(function (btn) {
          var label = (btn.getAttribute('aria-label') || '').toLowerCase();
          var icoWrap = btn.querySelector('.pgr-sb-item-ico');
          if (!icoWrap) return;
          var key = null;
          if (label.indexOf('home') !== -1 || label.indexOf('overview') !== -1 || label.indexOf('dashboard') !== -1) key = 'home';
          else if (label.indexOf('analytic') !== -1) key = 'analytics';
          else if (label.indexOf('order') !== -1) key = 'orders';
          else if (label.indexOf('robot') !== -1) key = 'robots';
          if (key && icoWrap.getAttribute('data-pg-t3-ico') !== key) {
            icoWrap.innerHTML = icons[key];
            icoWrap.setAttribute('data-pg-t3-ico', key);
          }
        });
      }

      function ensureTemplate3FloatingTopbar() {
        var shell = document.querySelector('.dashboard-shell[data-template]');
        var existing = document.querySelector('.pg-t3-floating-topbar');
        if (!shell || !mq.matches) {
          if (existing) existing.remove();
          return;
        }
        if (existing && existing.parentElement !== shell) {
          shell.appendChild(existing);
        }
        var brandNameEl = shell.querySelector('.pgd-brand-name');
        var brandSubEl = shell.querySelector('.pgd-brand-sub');
        var name = (brandNameEl && brandNameEl.textContent && brandNameEl.textContent.trim()) || 'Pista House';
        var sub = (brandSubEl && brandSubEl.textContent && brandSubEl.textContent.trim()) || 'Taste.Food.Spicy';

        if (!existing) {
          var bar = document.createElement('header');
          bar.className = 'pg-t3-floating-topbar';
          bar.innerHTML =
            '<div class="pg-t3-ft-brand">' +
              '<span class="pg-t3-ft-logo" aria-hidden="true">' +
                '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                  '<path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/>' +
                  '<line x1="6" y1="17" x2="18" y2="17"/>' +
                '</svg>' +
              '</span>' +
              '<div>' +
                '<div class="pg-t3-ft-name"></div>' +
                '<div class="pg-t3-ft-sub"></div>' +
              '</div>' +
            '</div>' +
            '<div class="pg-t3-ft-actions">' +
              '<button type="button" class="pg-t3-ft-btn" data-ft-action="alerts" aria-label="Alerts">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                  '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>' +
                  '<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>' +
                '</svg>' +
                '<span class="pg-t3-ft-badge" data-ft-badge>1</span>' +
              '</button>' +
              '<button type="button" class="pg-t3-ft-btn" data-ft-action="profile" aria-label="Profile">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                  '<circle cx="12" cy="8" r="4"/>' +
                  '<path d="M5 20a7 7 0 0 1 14 0"/>' +
                '</svg>' +
              '</button>' +
            '</div>';

          bar.querySelector('[data-ft-action="alerts"]').addEventListener('click', function () {
            var s = document.querySelector('.dashboard-shell[data-template]');
            if (!s) return;
            var btn = s.querySelector('.t3m-items .t3m-btn[aria-label*="Alert" i]') || s.querySelector('.pgd-topbar button[aria-label*="Alert" i]');
            if (btn) btn.click();
          });
          bar.querySelector('[data-ft-action="profile"]').addEventListener('click', function () {
            var s = document.querySelector('.dashboard-shell[data-template]');
            if (!s) return;
            var btn = s.querySelector('.t3m-items .t3m-btn[aria-label*="Profile" i]') || s.querySelector('.pgd-topbar button[aria-label*="Profile" i]');
            if (btn) btn.click();
          });

          shell.appendChild(bar);
          existing = bar;
        }
        var nameNode = existing.querySelector('.pg-t3-ft-name');
        var subNode = existing.querySelector('.pg-t3-ft-sub');
        if (nameNode && nameNode.textContent !== name) nameNode.textContent = name;
        if (subNode && subNode.textContent !== sub) subNode.textContent = sub;
      }

      function sync() {
        enhanceTemplate3RailIcons();
        ensureTemplate3FloatingTopbar();
        var page = mq.matches ? document.querySelector('.pg-vtpl-page') : null;
        if (page === activePage) return;
        if (cleanupFn) { cleanupFn(); cleanupFn = null; }
        activePage = page;
        if (page) {
          cleanupFn = attach(page);
        }
      }

      var observer = new MutationObserver(sync);
      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      } else {
        document.addEventListener('DOMContentLoaded', function () {
          observer.observe(document.body, { childList: true, subtree: true });
          sync();
        });
      }
      if (mq.addEventListener) mq.addEventListener('change', sync);
      sync();
    })();
  </script>`;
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
      const distHmiDir = path.join(outDir, 'hmi');
      copyDirRecursive(HMI_DIR, distHmiDir);
      // Apply the same <base href="/hmi/">, bridge & web overrides to the built dist/hmi/index.html
      const distHmiIndex = path.join(distHmiDir, 'index.html');
      if (fs.existsSync(distHmiIndex)) {
        const mockRes = {
          statusCode: 200,
          setHeader() {},
          end(content: string) {
            fs.writeFileSync(distHmiIndex, content, 'utf-8');
          },
        } as unknown as ServerResponse;
        serveHmiHtml(mockRes);
      }
      for (const [urlPath, srcFile] of Object.entries(ANDROID_RES_FILES)) {
        if (!fs.existsSync(srcFile)) continue;
        const destFile = path.join(outDir, urlPath.slice(1));
        fs.mkdirSync(path.dirname(destFile), { recursive: true });
        fs.copyFileSync(srcFile, destFile);
      }
      // Rewrite root-absolute /hmi/fonts/ URLs in built CSS when deployed under a subpath (e.g. GitHub Pages)
      if (APP_BASE !== '/') {
        const assetsDir = path.join(outDir, 'assets');
        if (fs.existsSync(assetsDir)) {
          for (const file of fs.readdirSync(assetsDir)) {
            if (!file.endsWith('.css')) continue;
            const p = path.join(assetsDir, file);
            const raw = fs.readFileSync(p, 'utf-8');
            if (raw.includes('/hmi/fonts/')) {
              fs.writeFileSync(p, raw.replaceAll('/hmi/fonts/', `${APP_BASE}hmi/fonts/`), 'utf-8');
            }
          }
        }
      }
    },
  };
}

export default defineConfig({
  base: APP_BASE,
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
