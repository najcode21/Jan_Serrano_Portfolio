const $ = (s) => document.querySelector(s);
const FALLBACK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="100%" height="100%" fill="#151515"/><text x="50%" y="50%" fill="#c2bba6" font-family="sans-serif" font-size="24" text-anchor="middle">Image coming soon</text></svg>');

// Small helper: build an element with properties and children.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k in el) el[k] = v; else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== ''));
  return el;
}
const img = (src, alt) => h('img', { src, alt, loading: 'lazy', onerror() { this.onerror = null; this.src = FALLBACK; } });
const chips = (items) => h('ul', { className: 'chips' }, items.map((t) => h('li', {}, t)));

// Hero helpers: orange surname, and an initials image if the photo is missing.
function splitName(name) {
  const parts = name.split(' ');
  const last = parts.pop();
  return parts.length ? [parts.join(' ') + ' ', h('span', { className: 'accent' }, last)] : [name];
}
function initialsImage(name) {
  const w = name.split(' ').filter(Boolean);
  const text = (w[0][0] + w[w.length - 1][0]).toUpperCase();
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#151515"/><text x="50%" y="54%" fill="#FF5A1F" font-family="sans-serif" font-size="150" font-weight="800" text-anchor="middle" dominant-baseline="middle">' + text + '</text></svg>');
}

// Wraps any phrase listed in a project's "highlights" array so CSS can color it.
function highlight(text, phrases = []) {
  if (!phrases.length) return text;
  const esc = phrases.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return text.split(new RegExp('(' + esc.join('|') + ')')).map((part) => (phrases.includes(part) ? h('span', { className: 'hl' }, part) : part));
}

async function loadPortfolio() {
  const status = $('#status');
  try {
    const response = await fetch('data/portfolio.json');
    if (!response.ok) throw new Error('Server answered ' + response.status);
    const data = await response.json();
    render(data);
    status.hidden = true;
    $('#app').hidden = false;
    initFilters();
    initUI();
  } catch (err) {
    status.className = 'status error';
    status.setAttribute('role', 'alert');
    status.textContent = 'Could not load portfolio data (' + err.message + '). Check that data/portfolio.json exists and is valid JSON, then refresh.';
  }
}

function render({ personalInfo: p, socialLinks, skills, education, projects }) {
  document.title = p.fullName + ' | Portfolio';
  $('#brand').textContent = p.fullName;

  $('#home').replaceChildren(
    h('div', {},
      h('p', { className: 'role' }, p.title),
      h('h1', { id: 'heroName' }, splitName(p.fullName)),
      h('p', { className: 'tagline' }, p.tagline),
      h('a', { className: 'btn', href: p.ctaLink }, p.ctaText)),
    h('div', { className: 'portrait' }, h('img', { src: p.profileImage, alt: p.profileImageAlt, onerror() { this.onerror = null; this.src = initialsImage(p.fullName); } })));

  $('#aboutBody').replaceChildren(
    h('div', {}, p.about.map((t) => h('p', {}, t))),
    h('div', {},
      h('h3', {}, 'Interests'), chips(p.interests),
      h('h3', {}, 'Goals'), h('ul', { className: 'plain' }, p.goals.map((g) => h('li', {}, g)))));

  // Numbers come from the JSON, so they stay honest when the data changes.
  const toolCount = new Set(skills.flatMap((s) => s.items)).size;
  $('#stats').replaceChildren(...[[projects.length, 'Projects built'], [toolCount, 'Skills and tools'], [skills.length, 'Skill areas']].map(([n, l]) =>
    h('div', { className: 'stat' }, h('strong', { 'data-count': n }, String(n)), h('span', {}, l))));

  $('#skillsList').replaceChildren(...skills.map((s) =>
    h('article', { className: 'card' }, h('h3', {}, s.category), chips(s.items))));

  $('#projectList').replaceChildren(...projects.map((pr) =>
    h('article', { className: 'card ink', 'data-tech': pr.technologies.join('|') },
      img(pr.image, pr.imageAlt),
      h('h3', {}, pr.title),
      h('p', {}, highlight(pr.description, pr.highlights)),
      chips(pr.technologies),
      (pr.link || pr.demo) ? h('div', { className: 'actions' },
        pr.link ? h('a', { className: 'pbtn', href: pr.link, target: '_blank', rel: 'noopener' }, 'View project') : null,
        pr.demo ? h('a', { className: 'pbtn ghost', href: pr.demo, target: '_blank', rel: 'noopener' }, 'Demo') : null) : null)));

  $('#eduList').replaceChildren(...education.map((e) =>
    h('article', { className: 'card' },
      h('h3', {}, e.institution), h('p', {}, e.program + ' (' + e.years + ')'), h('p', {}, e.description))));

  $('#contactBody').replaceChildren(
    h('a', { className: 'btn', href: 'mailto:' + p.email }, p.email),
    h('ul', {}, socialLinks.map((l) => h('li', {}, h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.name)))));

  $('#footer').textContent = '\u00A9 ' + new Date().getFullYear() + ' ' + p.fullName + '. All rights reserved.';
}

// Feature 1: project filter built from whatever technologies exist in the JSON.
function initFilters() {
  const techs = [...new Set([...document.querySelectorAll('#projectList .card')].flatMap((c) => c.dataset.tech.split('|')))].sort();
  const box = $('#filters');
  const apply = (tech) => {
    box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tech === tech)));
    document.querySelectorAll('#projectList .card').forEach((c) => { c.hidden = tech !== 'All' && !c.dataset.tech.split('|').includes(tech); });
  };
  ['All', ...techs].forEach((t) => box.append(h('button', { type: 'button', 'data-tech': t, onclick: () => apply(t) }, t)));
  apply('All');
}

function initUI() {
  // Feature 2: dark/light theme, remembered between visits.
  const root = document.documentElement, themeBtn = $('#themeBtn');
  const setTheme = (t) => {
    root.dataset.theme = t;
    themeBtn.textContent = t === 'dark' ? 'Light' : 'Dark';
    themeBtn.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' mode');
    try { localStorage.setItem('theme', t); } catch (e) { /* storage blocked */ }
  };
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
  setTheme(saved || 'light');
  themeBtn.onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');

  // Feature 3: mobile menu.
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  menuBtn.onclick = () => menuBtn.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); } });

  // Feature 4: back-to-top button.
  const top = $('#toTop');
  addEventListener('scroll', () => { top.hidden = scrollY < 500; }, { passive: true });
  top.onclick = () => scrollTo({ top: 0 });

  // Feature 5: highlight the nav link of the section in view.
  const links = [...nav.querySelectorAll('a')];
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id)); });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => obs.observe(s));

  // Feature 6: scroll progress bar.
  const bar = $('#progress');
  addEventListener('scroll', () => { bar.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%'; }, { passive: true });

  // Feature 7: fade-in on scroll and number count-up (off when reduced motion is set).
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    io.unobserve(en.target);
    const num = en.target.querySelector('[data-count]');
    if (num) countUp(num);
  }), { threshold: 0.15 });
  document.querySelectorAll('.card, .stat, main section > h2').forEach((t) => { t.classList.add('reveal'); io.observe(t); });
}

function countUp(el) {
  const end = Number(el.dataset.count);
  let n = 0;
  el.textContent = '0';
  const timer = setInterval(() => { n += 1; el.textContent = String(n); if (n >= end) clearInterval(timer); }, 90);
}

loadPortfolio();
