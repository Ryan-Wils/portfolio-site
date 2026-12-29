// Adds a strict, hash-based script policy to every prerendered page. Angular writes a few small
// inline scripts for hydration, so each page allows exactly the ones it contains and nothing else.
// The rest of the policy is the same for every page and is sent as a header. See netlify.toml.
import { createHash } from 'node:crypto';
import { glob, readFile, rm, writeFile } from 'node:fs/promises';

const OUTPUT = 'dist/rw-website/browser';
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g;
const DATA_BLOCK = /type="(?:application|text)\/(?!javascript)[^"]*"/;

// The page is always prerendered, so nothing needs Angular's empty client-side one.
await rm(`${OUTPUT}/index.csr.html`, { force: true });

let pages = 0;
for await (const file of glob(`${OUTPUT}/**/*.html`)) {
  const html = await readFile(file, 'utf8');
  const hashes = [...html.matchAll(INLINE_SCRIPT)]
    .filter(([, attributes]) => !DATA_BLOCK.test(attributes))
    .map(([, , code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  const policy = ["script-src 'self'", ...new Set(hashes)].join(' ');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;

  if (!/<meta charset="utf-8"\s*\/?>/i.test(html)) throw new Error(`No charset tag in ${file}`);
  await writeFile(
    file,
    html.replace(/<meta charset="utf-8"\s*\/?>/i, (charset) => charset + meta),
  );
  pages++;
}

if (pages === 0) throw new Error(`No pages found in ${OUTPUT}`);
console.log(`Added a script policy to ${pages} page(s).`);
