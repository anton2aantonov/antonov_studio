import { site, services, steps, formats } from './content.js';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

document.querySelectorAll('[data-brand]').forEach((el) => { el.setAttribute('aria-label', site.brand); });
document.querySelector('#year').textContent = new Date().getFullYear();

document.querySelector('#service-grid').innerHTML = services.map((service) => `
  <article class="service-card">
    <div class="service-top"><span class="service-marker">${escapeHtml(service.marker)}</span><span class="service-audience">${escapeHtml(service.audience)}</span></div>
    <h3>${escapeHtml(service.title)}</h3><p class="service-description">${escapeHtml(service.description)}</p>
    <div class="service-items">${service.items.map((item) => `<div><span class="item-glyph" aria-hidden="true">✳</span><div><h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.text)}</p></div></div>`).join('')}</div>
    <a class="text-link" href="#contacts">Обсудить задачу</a>
  </article>`).join('');

document.querySelector('#roadmap').innerHTML = steps.map((step, index) => `
  <article class="step" style="--step-index:${index}"><div class="step-number">${String(index + 1).padStart(2, '0')}</div><div class="step-node" aria-hidden="true"></div><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.short)}</p><button type="button" class="step-toggle" aria-expanded="false" aria-controls="step-detail-${index}">Подробнее <span aria-hidden="true">+</span></button><div class="step-detail" id="step-detail-${index}" hidden>${escapeHtml(step.detail)}</div></article>`).join('');

document.querySelectorAll('.step-toggle').forEach((button) => button.addEventListener('click', () => {
  const detail = document.getElementById(button.getAttribute('aria-controls'));
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  button.querySelector('span').textContent = expanded ? '+' : '−';
  detail.hidden = expanded;
}));

document.querySelector('#formats-grid').innerHTML = formats.map((format, index) => `
  <article class="format-card"><span class="format-index">${String(index + 1).padStart(2, '0')}</span><h3>${escapeHtml(format.title)}</h3><p>${escapeHtml(format.text)}</p><div class="format-footer"><span>${escapeHtml(format.note)}</span><a href="#contacts" aria-label="Обсудить формат: ${escapeHtml(format.title)}">Обсудить</a></div></article>`).join('');

const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
function closeMenu() { menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Открыть меню'); mobileNav.hidden = true; }
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  mobileNav.hidden = !open;
});
mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });

const roadmap = document.querySelector('.roadmap');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { roadmap.classList.add('is-visible'); observer.disconnect(); } });
  }, { threshold: 0.15 });
  observer.observe(roadmap);
} else { roadmap.classList.add('is-visible'); }

const floatingCallback = document.querySelector('#floating-callback');
const hero = document.querySelector('.hero');
const contacts = document.querySelector('#contacts');
let heroVisible = true;
let contactsVisible = false;
const updateFloatingCallback = () => { floatingCallback.hidden = heroVisible || contactsVisible; };
if ('IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    updateFloatingCallback();
  }, { threshold: 0 });
  const contactsObserver = new IntersectionObserver(([entry]) => {
    contactsVisible = entry.isIntersecting;
    updateFloatingCallback();
  }, { threshold: 0 });
  heroObserver.observe(hero);
  contactsObserver.observe(contacts);
} else {
  const onScroll = () => {
    heroVisible = hero.getBoundingClientRect().bottom > 0;
    contactsVisible = contacts.getBoundingClientRect().top < window.innerHeight;
    updateFloatingCallback();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

const form = document.querySelector('#contact-form');
const formError = document.querySelector('#form-error');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  formError.hidden = true;
  if (!form.checkValidity()) {
    const invalid = form.querySelector(':invalid');
    if (invalid) invalid.focus();
    formError.textContent = 'Пожалуйста, заполните обязательные поля и подтвердите согласие.';
    formError.hidden = false;
    return;
  }
  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  const contact = String(data.get('contact')).trim();
  const clientType = String(data.get('clientType'));
  const message = String(data.get('message')).trim();
  if (!name || !contact || message.length < 15) {
    formError.textContent = 'Укажите имя, контакт и описание задачи не короче 15 символов.';
    formError.hidden = false;
    return;
  }
  const subject = `Новая задача для Antonov Studio — ${clientType}`;
  const body = `Здравствуйте!\n\nМеня зовут ${name}.\nКонтакт для ответа: ${contact}\nТип клиента: ${clientType}\n\nЗадача:\n${message}\n\nЯ согласен(-на) передать эти данные для ответа на обращение.`;
  window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
