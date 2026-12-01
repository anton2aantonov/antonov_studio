import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [html, styles, script] = await Promise.all([
  readFile(join(root, 'index.html'), 'utf8'),
  readFile(join(root, 'src/styles.css'), 'utf8'),
  readFile(join(root, 'src/main.js'), 'utf8'),
]);
const errors = [];
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const idSet = new Set(ids);
if (ids.length !== idSet.size) errors.push('Повторяющиеся id в HTML.');
for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
  if (!idSet.has(target)) errors.push(`Ссылка #${target} не имеет цели.`);
}
for (const id of ['main', 'services', 'approach', 'about', 'process', 'formats', 'contacts', 'contact-form', 'floating-callback']) {
  if (!idSet.has(id)) errors.push(`Нет обязательного блока: ${id}.`);
}
for (const marker of ['#service-grid', '#roadmap', '#formats-grid', '#floating-callback']) {
  if (!script.includes(marker)) errors.push(`Нет рендера для ${marker}.`);
}
for (const marker of ['prefers-reduced-motion', ':focus-visible', '@media (max-width:640px)']) {
  if (!styles.includes(marker)) errors.push(`Нет стиля ${marker}.`);
}
if (html.includes('id="projects"') || html.includes('04 / ПРАКТИКА')) errors.push('Раздел «Практика» всё ещё присутствует.');
for (const image of ['anton-portrait.webp', 'anton-portrait.jpg']) {
  const size = (await stat(join(root, 'src/assets', image))).size;
  if (size > 500_000) errors.push(`${image} слишком большой: ${size} байт.`);
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('Проверка структуры, ссылок, контента и медиа пройдена.');
