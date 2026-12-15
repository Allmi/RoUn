// 앱 안 사용법 투어. 새 그림 없이, 예시 작업공간의 실제 노드를 차례로 밝힌다.
// 앱 상태는 직접 바꾸지 않는다. 앱이 넘겨 준 setMobileView(편집/미리보기 전환)만 부른다.
import { t } from './i18n.mjs';

const steps = [
  { target: '.preset-list' },
  { target: '[data-node=core]' },
  { target: '[data-node=modules]' },
  { target: '[data-node=setup]' },
  { target: '[data-node=record]' },
  { target: '[data-node=images]' },
  { target: '#preview', mobileView: 'preview' },
];

let active = null;

export const isTouring = () => !!active;

const findTarget = () => document.querySelector(steps[active.index].target);

function place() {
  if (!active) return;
  const { card } = active;
  const target = findTarget();
  const narrow = matchMedia('(max-width: 46rem)').matches;
  card.classList.toggle('docked', narrow);
  if (narrow || !target) {
    card.style.left = '';
    card.style.top = '';
    return;
  }
  const gap = 16;
  const margin = 8;
  const box = target.getBoundingClientRect();
  const width = card.offsetWidth;
  const height = card.offsetHeight;
  const clampTop = y => Math.min(Math.max(margin, y), innerHeight - height - margin);
  let left;
  let top;
  if (box.right + gap + width <= innerWidth - margin) {
    left = box.right + gap;
    top = clampTop(box.top);
  } else if (box.left - gap - width >= margin) {
    left = box.left - gap - width;
    top = clampTop(box.top);
  } else if (box.bottom + gap + height <= innerHeight - margin) {
    left = Math.min(Math.max(margin, box.left), innerWidth - width - margin);
    top = box.bottom + gap;
  } else {
    left = (innerWidth - width) / 2;
    top = innerHeight - height - margin;
  }
  card.style.left = `${Math.round(left)}px`;
  card.style.top = `${Math.round(top)}px`;
}

let frame = 0;
function schedulePlace() {
  if (!active || frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    place();
  });
}

function show(index) {
  const { card, hooks } = active;
  active.index = index;
  for (const old of document.querySelectorAll('[data-tour-active]')) old.removeAttribute('data-tour-active');
  const step = steps[index];
  hooks.setMobileView(step.mobileView ?? 'edit');
  const target = findTarget();
  if (target) {
    target.setAttribute('data-tour-active', '');
    target.scrollIntoView({ block: 'center', inline: 'nearest' });
  }
  card.querySelector('.tour-n').textContent = t('tour.count', { n: index + 1, total: steps.length });
  card.querySelector('#tour-text').textContent = t(`tour.${index + 1}`);
  card.querySelector('[data-tour=prev]').disabled = index === 0;
  card.querySelector('[data-tour=next]').textContent = t(index === steps.length - 1 ? 'tour.finish' : 'tour.next');
  place();
  const focused = document.activeElement;
  if (!card.contains(focused) || focused.disabled) card.querySelector('[data-tour=next]').focus();
}

const next = () => (active.index === steps.length - 1 ? endTour() : show(active.index + 1));
const previous = () => { if (active.index > 0) show(active.index - 1); };

function onKey(event) {
  if (!active) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    endTour();
  } else if (event.key === 'ArrowRight' || (event.key === 'Enter' && !event.target.closest?.('button'))) {
    event.preventDefault();
    next();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    previous();
  } else if (event.key === 'Tab') {
    const items = [...active.card.querySelectorAll('button:not(:disabled)')];
    const focused = document.activeElement;
    if (!items.length) return;
    if (event.shiftKey && (focused === items[0] || focused === active.card)) {
      event.preventDefault();
      items.at(-1).focus();
    } else if (!event.shiftKey && focused === items.at(-1)) {
      event.preventDefault();
      items[0].focus();
    } else if (!active.card.contains(focused)) {
      event.preventDefault();
      items[0].focus();
    }
  }
}

export function startTour(hooks) {
  endTour();
  const scrim = document.createElement('div');
  scrim.className = 'tour-scrim';
  const card = document.createElement('div');
  card.className = 'tour-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-labelledby', 'tour-title');
  card.setAttribute('aria-describedby', 'tour-text');
  card.tabIndex = -1;
  card.innerHTML = `<p id="tour-title" class="tour-count"><span class="visually-hidden">${t('tour.title')} </span><span class="tour-n"></span></p>
    <p id="tour-text" class="tour-text" aria-live="polite"></p>
    <div class="actions tour-actions">
      <button type="button" data-tour="prev">${t('tour.prev')}</button>
      <button type="button" data-tour="next" class="primary"></button>
      <button type="button" data-tour="skip" class="tour-skip">${t('tour.skip')}</button>
    </div>`;
  card.addEventListener('click', event => {
    const control = event.target.closest('[data-tour]');
    if (!control || control.disabled) return;
    if (control.dataset.tour === 'prev') previous();
    else if (control.dataset.tour === 'next') next();
    else endTour();
  });
  document.body.append(scrim, card);
  document.documentElement.classList.add('tour-on');
  document.querySelector('.shell').inert = true;
  active = { index: 0, scrim, card, hooks };
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', schedulePlace);
  window.addEventListener('scroll', schedulePlace, { passive: true });
  show(0);
  card.focus();
}

export function endTour() {
  if (!active) return;
  const { scrim, card, hooks } = active;
  active = null;
  document.removeEventListener('keydown', onKey, true);
  window.removeEventListener('resize', schedulePlace);
  window.removeEventListener('scroll', schedulePlace);
  scrim.remove();
  card.remove();
  for (const old of document.querySelectorAll('[data-tour-active]')) old.removeAttribute('data-tour-active');
  document.documentElement.classList.remove('tour-on');
  document.querySelector('.shell').inert = false;
  hooks.setMobileView('edit');
  hooks.returnFocus?.focus();
}
