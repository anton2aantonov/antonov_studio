import { site } from './content.js';
import { career, actors, services, diagnosticSteps, steelStages, steelHypotheses, targetModules, cases, euroclimaFlow, vendorRiskFlow } from './portfolio-data.js';

const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const byId = (id) => document.getElementById(id);
byId('year').textContent = new Date().getFullYear();

byId('career-grid').innerHTML = career.map(([period, company, role, focus]) => `
  <article class="career-item"><span class="career-period">${esc(period)}</span><div><h4>${esc(company)}</h4><p class="career-role">${esc(role)}</p><p>${esc(focus)}</p></div></article>`).join('');
byId('actor-grid').innerHTML = [...actors.slice(0,4).map((actor) => `<span>${esc(actor)}</span>`), '<div class="integration-core">Системная интеграция<br />бизнес-процессов</div>', ...actors.slice(4).map((actor) => `<span>${esc(actor)}</span>`)].join('');
byId('service-grid').innerHTML = services.map(([title, text, tags]) => `
  <article class="service-card"><span class="service-audience">НАПРАВЛЕНИЕ РАБОТЫ</span><h3>${esc(title)}</h3><p class="service-description">${esc(text)}</p><p class="service-tags">${esc(tags)}</p><a class="text-link" href="#contacts">Обсудить задачу</a></article>`).join('');
byId('diagnostic-flow').innerHTML = diagnosticSteps.map((step, i) => `<li><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(step)}</strong></li>`).join('');

const caseLabels = [['problem','Проблема'],['current','Текущий процесс'],['bottleneck','Узкое место'],['proposed','Предлагаемый подход'],['future','Возможный новый процесс'],['effect','Что измерять на пилоте']];
byId('case-grid').innerHTML = cases.map((entry) => `
  <article class="case-card"><span class="case-status">${esc(entry.status)}</span><h3>${esc(entry.title)}</h3><p>${esc(entry.problem)}</p>
  <details><summary>Путь от проблемы к решению</summary><dl>${caseLabels.map(([key,label]) => `<div><dt>${label}</dt><dd>${esc(entry[key])}</dd></div>`).join('')}</dl></details>
  <a class="text-link" href="#${entry.id}-case">Смотреть схему</a></article>`).join('');

const steelFlow = byId('steel-flow');
steelFlow.innerHTML = steelStages.map((stage,i) => `<button type="button" data-stage="${i}" aria-pressed="false"><span>${String(i+1).padStart(2,'0')}</span>${esc(stage)}</button>`).join('');
const stageDetail = byId('steel-stage-detail');
function selectStage(index) {
  steelFlow.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.stage) === index)));
  const matches = steelHypotheses.filter((entry) => entry[1] === index);
  stageDetail.innerHTML = `<strong>${esc(steelStages[index])}</strong>${matches.length
    ? `<ul>${matches.map(([area,,problem,solution]) => `<li><b>${esc(area)}:</b> ${esc(problem)} <span>Возможное решение — ${esc(solution)}</span></li>`).join('')}</ul>`
    : '<p>Для этапа нужно уточнить участников, данные, время выполнения и переход к следующему шагу.</p>'}`;
}
steelFlow.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-stage]');
  if (button) selectStage(Number(button.dataset.stage));
});
selectStage(2);
byId('hypothesis-body').innerHTML = steelHypotheses.map(([area,,problem,solution]) => `<tr><th scope="row">${esc(area)}</th><td>${esc(problem)}</td><td>${esc(solution)}</td></tr>`).join('');
byId('module-groups').innerHTML = targetModules.map(([group,...items]) => `<div class="module-group"><h4>${esc(group)}</h4><ul>${items.map((value) => `<li>${esc(value)}</li>`).join('')}</ul></div>`).join('');
const renderMiniFlow = (id, items) => { byId(id).innerHTML = items.map((value) => `<li>${esc(value)}</li>`).join(''); };
renderMiniFlow('euroclima-flow', euroclimaFlow);
renderMiniFlow('vendorrisk-flow', vendorRiskFlow);

const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = byId('mobile-nav');
function closeMenu() { menuToggle.setAttribute('aria-expanded','false'); menuToggle.setAttribute('aria-label','Открыть меню'); mobileNav.hidden = true; }
menuToggle.addEventListener('click', () => { const open = menuToggle.getAttribute('aria-expanded') !== 'true'; menuToggle.setAttribute('aria-expanded',String(open)); menuToggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню'); mobileNav.hidden = !open; });
mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click',closeMenu));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });

const floating = byId('floating-callback');
const hero = document.querySelector('.hero');
const contacts = byId('contacts');
const updateFloating = () => { floating.hidden = hero.getBoundingClientRect().bottom > 0 || contacts.getBoundingClientRect().top < window.innerHeight; };
window.addEventListener('scroll',updateFloating,{passive:true});
window.addEventListener('resize',updateFloating,{passive:true});
updateFloating();

const form = byId('contact-form');
const error = byId('form-error');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  error.hidden = true;
  if (!form.checkValidity()) {
    form.querySelector(':invalid')?.focus();
    error.textContent = 'Заполните обязательные поля и подтвердите согласие.';
    error.hidden = false;
    return;
  }
  const data = new FormData(form);
  const name = String(data.get('name') ?? '').trim();
  const contact = String(data.get('contact') ?? '').trim();
  const clientType = String(data.get('clientType') ?? '');
  const message = String(data.get('message') ?? '').trim();
  if (!name || !contact || message.length < 15) {
    error.textContent = 'Укажите имя, контакт и описание задачи не короче 15 символов.';
    error.hidden = false;
    return;
  }
  const subject = `Новая задача для Antonov Studio — ${clientType}`;
  const body = `Здравствуйте!\n\nМеня зовут ${name}.\nКонтакт для ответа: ${contact}\nТип клиента: ${clientType}\n\nЗадача:\n${message}\n\nЯ согласен(-на) передать эти данные для ответа на обращение.`;
  window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
