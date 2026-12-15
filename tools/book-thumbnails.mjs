import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Run locally when a cover changes. Vercel builds use the checked-in thumbnails.
const directory = fileURLToPath(new URL('../src/assets/meditations/', import.meta.url));
const output = join(directory, 'thumbs');
mkdirSync(output, { recursive: true });
const ids = process.argv.slice(2);
const covers = readdirSync(directory).filter(name => name.endsWith('-cover.webp'));
for (const id of ids) {
  if (!covers.includes(id + '-cover.webp')) throw new Error('Unknown book: ' + id);
}
for (const name of covers) {
  const id = name.slice(0, -'-cover.webp'.length);
  if (ids.length && !ids.includes(id)) continue;
  const file = join(output, id + '-thumb.webp');
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', join(directory, name),
    '-frames:v', '1', '-vf', 'scale=288:-2:flags=lanczos', '-c:v', 'libwebp',
    '-quality', '82', '-compression_level', '6', file
  ]);
  console.log(id, statSync(file).size);
}
