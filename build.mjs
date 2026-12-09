// Builds dist/index.html from src/index.html with the inline CSS and JS minified.
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { transform } from 'esbuild';

let html = await readFile('src/index.html', 'utf8');

const swap = async (re, loader, opts = {}) => {
  const m = html.match(re);
  if (!m) throw new Error(`build: no ${loader} block found`);
  const { code } = await transform(m[2], { loader, minify: true, ...opts });
  html = html.replace(m[0], m[1] + code.trim() + m[3]);
};
await swap(/(<style>)([\s\S]*?)(<\/style>)/, 'css');
await swap(/(<script type="module">)([\s\S]*?)(<\/script>)/, 'js', { format: 'esm', target: 'es2020' });

await mkdir('dist', { recursive: true });
await cp('src/img', 'dist/img', { recursive: true });
await writeFile('dist/index.html', html.replace(/\n\s*\n/g, '\n'));
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
