// One-file copy for private testing without a local server. It must never be
// written to dist (the public deployment directory) or committed to Git.
import { build } from 'vite';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const result = await build({
  logLevel: 'warn',
  build: {
    write: false,
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  define: { 'import.meta.env.VITE_AI_API_URL': JSON.stringify('') },
});
const entries = result.output.filter((o) => o.type === 'chunk');
const css = result.output.find((o) => o.fileName.endsWith('.css'))?.source;
if (entries.length !== 1 || !css) throw new Error('Expected one JavaScript bundle and one stylesheet');
let code = entries[0].code;
const photos = [
  'couple-frame-pixel.png',
  ...(await readdir('public/photos')).filter((name) => name.endsWith('.png')).map((n) => 'photos/' + n),
];
for (const name of photos) {
  if (!code.includes('./' + name)) continue;
  const bytes = await readFile(resolve('public', name));
  code = code.replaceAll('./' + name, 'data:image/png;base64,' + bytes.toString('base64'));
}
const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
<meta name="theme-color" content="#F4EAD5" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src data:; connect-src 'none'">
<title>복쮸의 뱃속 하우스 · 기기용 미리보기</title>
<style>${css}</style>
</head>
<body><div id="root"></div>
<script type="module">${code.replace(/<\/script/gi, '<\\/script')}</script>
</body></html>`;
const directory = resolve('local-preview');
await mkdir(directory, { recursive: true });
const file = resolve(directory, 'bokjjyu-mobile.html');
await writeFile(file, html);
console.log('Local-only HTML written to', file);
