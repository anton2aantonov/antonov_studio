import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { career, cases, diagnosticSteps, steelHypotheses, steelStages } from '../src/portfolio-data.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [html, styles, additions, script, data, content] = await Promise.all([
  'index.html', 'src/styles.css', 'src/portfolio.css', 'src/main.js', 'src/portfolio-data.js', 'src/content.js',
].map((file) => readFile(join(root, file), 'utf8')));
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const idSet = new Set(ids);
check(ids.length === idSet.size, 'Повторяющиеся id в HTML.');
for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) check(idSet.has(target), `Ссылка #${target} не имеет цели.`);
for (const id of ['main','expert','problems','services','diagnosis','cases','steel-case','euroclima-case','vendorrisk-case','process','contacts','contact-form','floating-callback']) check(idSet.has(id), `Нет секции ${id}.`);
for (const id of ['career-grid','actor-grid','service-grid','diagnostic-flow','case-grid','steel-flow','hypothesis-body','module-groups']) check(script.includes(`'${id}'`), `Нет рендера ${id}.`);
check(!idSet.has('solutions') && !html.includes('#solutions') && !html.includes('pilot-grid') && !script.includes('solution-filters'), 'Удалённый банк решений всё ещё виден или подключён.');
check(html.includes('container hero-heading') && html.includes('class="hero-line"') && additions.includes('.hero-line{display:block}'), 'Заголовок первого экрана не растянут на ширину секции.');
check(html.includes('class="expert-path"') && html.indexOf('class="expert-capability"') < html.indexOf('id="career-grid"'), 'Блок «Как я работаю» должен быть под заголовком профессионального пути.');
check(html.includes('ЭКСПЕРТИЗА</p>') && !html.includes('ЭКСПЕРТИЗА / ОСНОВАТЕЛЬ') && !html.includes('Я — Антон Антонов.'), 'Подпись и вступление раздела экспертизы не обновлены.');
check(additions.includes('.integration-map{display:grid;grid-template-columns:1fr') && additions.includes('.product-path{display:grid;grid-template-columns:1fr'), 'Интеграция или продуктовый подход не используют полную ширину.');
check(html.includes('src/portfolio.css') && html.includes('src/main.js'), 'Новые стили или скрипт не подключены.');
check(/name="description"/.test(html) && /цифровизац/i.test(html), 'SEO-описание не обновлено.');
check(/Самарский государственный/.test(html) && /Губкина/.test(html) && /Skillbox/.test(html), 'Блок образования неполон.');
check(career.length >= 5 && ['Air Liquide','НИПИГАЗ','MON Group'].every((name) => career.some((row) => row[1].includes(name))), 'Карьерная хронология неполна.');
check(diagnosticSteps.length === 10, 'Диагностика должна показывать десять шагов.');
check(steelStages.length >= 15 && steelHypotheses.length >= 13, 'Модель процесса или карта гипотез неполна.');
check(cases.length === 3 && cases.some((entry) => entry.id === 'vendorrisk'), 'Нужны три кейса с точными статусами.');
const forbidden = /сибсталь|акатосфера|бесплатная комплексная диагностика/i;
check(forbidden.test('СИБСТАЛЬ'), 'Негативный контроль проверки публичных названий не сработал.');
check(!forbidden.test([html,script,data,content].join('\n')), 'Публичный исходный код содержит название клиента, старого работодателя или лишнее обещание.');
check(!/внедрённое решение|подтверждённый product-market fit/i.test([html,data].join('\n')), 'Необоснованное заявление о внедрении или спросе.');
check(script.includes('mailto:') && html.includes('Форма не') === false && html.includes('Сайт не отправляет'), 'Контактная форма должна честно описывать работу через почтовое приложение.');
check(additions.includes('@media(max-width:640px)') && styles.includes(':focus-visible') && styles.includes('prefers-reduced-motion'), 'Нет адаптивности, фокуса или учёта уменьшения анимации.');
for (const file of ['src/main.js','src/portfolio-data.js']) {
  try { execFileSync(process.execPath, ['--check', join(root,file)], { stdio:'pipe' }); }
  catch { errors.push(`Синтаксическая ошибка в ${file}.`); }
}
for (const image of ['anton-portrait.webp','anton-portrait.jpg']) {
  const size = (await stat(join(root,'src/assets',image))).size;
  check(size <= 500_000, `${image} слишком большой: ${size} байт.`);
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('Проверка структуры, ссылок, контента и медиа пройдена.');
