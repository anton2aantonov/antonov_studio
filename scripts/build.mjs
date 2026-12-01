import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'dist');
await mkdir(output, { recursive: true });
for (const entry of await readdir(output)) {
  await rm(join(output, entry), { recursive: true, force: true });
}
await cp(join(root, 'index.html'), join(output, 'index.html'));
await cp(join(root, 'src'), join(output, 'src'), { recursive: true });
console.log(`Готово: ${output}`);
