'use strict';

const $ = selector => document.querySelector(selector);
const { services, contact, from, provisional } = window.viluna;
const element = (tag, text) => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};

// Each fan shares one root on the same curved lash line.
function lashes(fan) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 94 60');
  svg.setAttribute('aria-hidden', 'true');
  function stroke(d, width, opacity = 1) {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', d);
    path.setAttribute('stroke-width', width);
    path.setAttribute('opacity', opacity);
    svg.append(path);
  }
  stroke('M4 40Q47 67 90 40', 1.4);
  const step = fan > 1 ? 1.5 : 1;
  for (let i = -3; i <= 3; i += step) {
    const x = 47 + i * 12;
    const y = 53.5 - 13.5 * ((x - 47) / 43) ** 2;
    const length = 42 - Math.abs(i) * 4;
    const n = fan || 1;
    const missing = !fan && (i === -1 || i === 1);
    for (let j = 0; j < n; j++) {
      const spread = (j - (n - 1) / 2) * (n === 2 ? 10 : 7);
      const dx = i * 1.6 + spread;
      const tip = y - length + Math.abs(spread) * .5;
      const d = 'M' + x + ' ' + y + ' Q' + (x + dx * .2 - 3) + ' ' + (y - length * .53) + ' ' + (x + dx + 2) + ' ' + tip;
      stroke(d, n === 1 ? 1.65 : 1.18, missing ? .32 : 1);
    }
    if (missing) stroke('M' + (x - 3) + ' 8h6m-3 -3v6', 1.4);
  }
  return svg;
}

$('.from').textContent = from;
$('#provisional').hidden = !provisional;
// Replace the pre-rendered rows before adding live content from config.js.
$('#cenik').replaceChildren();
$('dl').replaceChildren();
for (const { name, price, note, fan } of services) {
  const row = document.createElement('li');
  const label = document.createElement('div');
  label.append(element('h3', name), element('p', note));
  row.append(lashes(fan), label, element('strong', price));
  $('#cenik').append(row);
}
for (const [label, value] of [['Stylistka', contact.name], ['Místo', contact.address], ['Pracovní doba', contact.hours]]) {
  const row = document.createElement('div');
  row.append(element('dt', label), element('dd', value || 'Doplníme'));
  $('dl').append(row);
}

const booking = 'https://wa.me/' + contact.whatsapp + '?text=' + encodeURIComponent(contact.message);
for (const link of document.querySelectorAll('.reserve')) link.href = booking;

const studio = $('#studio-dialog');
const email = window.viluna.studioEmail;
const address = $('.email');
const copyLabel = $('.copy span');
let resetCopy;
address.textContent = email;
address.href = $('.write').href = 'mailto:' + email;

$('.studio').addEventListener('click', () => studio.showModal());
$('.close').addEventListener('click', () => studio.close());
studio.addEventListener('click', event => {
  if (event.target !== studio) return;
  const {left, top, right, bottom} = studio.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    studio.close();
  }
});
function clearFeedback() {
  clearTimeout(resetCopy);
  copyLabel.textContent = 'Kopírovat e-mail';
}
studio.addEventListener('close', clearFeedback);

// Some file viewers and embedded browsers do not expose the Clipboard API.
function copySelection() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(address);
  selection.removeAllRanges();
  selection.addRange(range);
  const copied = document.execCommand('copy');
  if (copied) selection.removeAllRanges();
  return copied;
}
$('.copy').addEventListener('click', async () => {
  clearFeedback();
  let copied = false;
  try {
    await navigator.clipboard.writeText(email);
    copied = true;
  } catch {
    try { copied = copySelection(); } catch { /* Leave the address selectable. */ }
  }
  if (!studio.open) return;
  copyLabel.textContent = copied ? 'E-mail zkopírován' : 'Zkopírujte adresu ručně';
  resetCopy = setTimeout(clearFeedback, copied ? 2200 : 4000);
});

const menu = $('.menu');
const nav = $('nav');
function toggleMenu(open) {
  nav.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
}
menu.addEventListener('click', () => toggleMenu(nav.hidden));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !nav.hidden) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && e.target !== menu) toggleMenu(false);
});

// Native scroll owns the timeline. Only compositor properties change per frame.
const limited = matchMedia('(prefers-reduced-motion: reduce)');
const scene = $('.scene');
const hero = $('.hero');
const chapters = [...document.querySelectorAll('.chapter')];
const spiral = $('.pupil img');
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
let frame = 0;
function paint() {
  frame = 0;
  const offset = Math.max(0, window.scrollY);
  const height = hero.offsetHeight;
  const progress = offset / height;
  const reduced = limited.matches;
  const reveal = chapters.map(section => ease((innerHeight - section.getBoundingClientRect().top) / (innerHeight * .42)));
  const depth = ease(progress / .74);
  scene.style.setProperty('--depth', depth);
  scene.style.setProperty('--dark', .72 * ease(progress / .68));
  scene.style.setProperty('--zoom', reduced ? 1 : 1 + .045 * depth);
  spiral.style.animationPlayState = document.hidden ? 'paused' : 'running';
  hero.style.opacity = 1 - ease(progress / .4);
  hero.style.transform = reduced ? 'none' : 'translateY(' + Math.min(offset, height) * .76 + 'px)';
  hero.inert = progress >= .4;
  chapters.forEach((section, i) => {
    section.style.opacity = reduced ? 1 : reveal[i];
  });
}
function requestPaint() {
  if (!frame) frame = requestAnimationFrame(paint);
}
window.addEventListener('scroll', requestPaint, { passive: true });
window.addEventListener('resize', requestPaint);
document.addEventListener('visibilitychange', requestPaint);
limited.addEventListener('change', requestPaint);
paint();

// A single eyelid sprite above the rotating pupil. Each tile contains only
// the moving lid, its lashes and shadow. The open pose reveals the original.
const lids = $('.lids img');
const blinkTiming = { close: 100, hold: 40, open: 150 };
function blinkFrames({ close, hold, open }) {
  const duration = close + hold + open;
  const frames = [];
  function pose(step, time) {
    const tile = Math.max(0, step - 1);
    const x = -(tile % 4) * 25;
    const y = -Math.floor(tile / 4) * 100 / 3;
    frames.push({
      offset: time / duration,
      opacity: step ? 1 : 0,
      transform: 'translate3d(' + x + '%, ' + y + '%, 0)',
      easing: 'steps(1, end)'
    });
  }
  for (let i = 0; i <= 12; i++) pose(i, i * close / 12);
  for (let i = 1; i <= 12; i++) pose(12 - i, close + hold + (i - 1) * open / 11);
  return { frames, duration };
}
const blink = blinkFrames(blinkTiming);
let activeBlink;
let nextBlink;
let loaded = false;

function scheduleBlink(first) {
  const delay = first ? 5000 + Math.random() * 2000 : 8000 + Math.random() * 4000;
  nextBlink = setTimeout(() => {
    if (limited.matches || document.hidden) return;
    if (loaded) activeBlink = lids.animate(blink.frames, blink.duration);
    scheduleBlink(false);
  }, delay);
}
function syncMotion() {
  clearTimeout(nextBlink);
  activeBlink?.cancel();
  if (limited.matches || document.hidden || !lids.animate) return;
  if (!lids.hasAttribute('src')) {
    lids.src = lids.dataset.src;
    lids.decode().then(() => { loaded = true; }).catch(() => {
      // Keep the original open eye if the optional sprite is unavailable.
      lids.removeAttribute('src');
    });
  }
  scheduleBlink(true);
}
limited.addEventListener('change', syncMotion);
document.addEventListener('visibilitychange', syncMotion);
syncMotion();
