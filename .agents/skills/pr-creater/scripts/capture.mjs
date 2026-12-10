#!/usr/bin/env node
// ビルド済みの静的サイト（dist）を一時サーバーで配信し、指定した要素のスクショを撮る。
// ブラウザはインストール済みの Google Chrome（channel: "chrome"）を使う。
//
// 使い方:
//   node capture.mjs --dir <distディレクトリ> --out <出力PNG> [--path /] [--selector "#Top"]
//                    [--width 1280] [--height 800] [--full-page]
//
//   --selector を省略するとビューポート全体、--full-page を付けるとページ全体を撮る。
//   セレクタに一致する要素が無ければエラーで終了する（黙って全体を撮らない）。

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';

const { values: args } = parseArgs({
  options: {
    dir: { type: 'string' },
    out: { type: 'string' },
    path: { type: 'string', default: '/' },
    selector: { type: 'string' },
    width: { type: 'string', default: '1280' },
    height: { type: 'string', default: '800' },
    'full-page': { type: 'boolean', default: false },
  },
});

if (!args.dir || !args.out) {
  console.error('usage: node capture.mjs --dir <dist> --out <file.png> [--path /] [--selector CSS] [--width 1280] [--height 800] [--full-page]');
  process.exit(2);
}

const root = resolve(args.dir);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.xml': 'application/xml', '.txt': 'text/plain',
};

// Astro の静的出力（/foo → /foo/index.html）と SPA（見つからなければ /index.html）の両方に対応する。
async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const candidates = [join(root, clean), join(root, clean, 'index.html'), join(root, `${clean}.html`), join(root, 'index.html')];
  for (const file of candidates) {
    if (!file.startsWith(root)) continue;
    try {
      if ((await stat(file)).isFile()) return file;
    } catch { /* 次の候補へ */ }
  }
  return null;
}

const server = createServer(async (req, res) => {
  const file = await resolveFile(req.url ?? '/');
  if (!file) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(await readFile(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const { port } = server.address();

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({
    viewport: { width: Number(args.width), height: Number(args.height) },
    deviceScaleFactor: 1,
  });
  await page.goto(`http://127.0.0.1:${port}${args.path}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // スクロール連動アニメーションや遅延読み込みを落ち着かせる
  await page.waitForTimeout(800);

  if (args.selector) {
    const el = page.locator(args.selector).first();
    if ((await el.count()) === 0) throw new Error(`selector not found: ${args.selector}`);
    await el.scrollIntoViewIfNeeded();
    await el.screenshot({ path: args.out });
  } else {
    await page.screenshot({ path: args.out, fullPage: args['full-page'] });
  }
  console.log(args.out);
} finally {
  await browser.close();
  server.close();
}
