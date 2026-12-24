/* ---------- Theme ---------- */
const themeButton = document.querySelector('.theme-btn');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

let savedTheme = 'light';
try { savedTheme = localStorage.getItem('esh.theme') || 'light'; } catch { /* storage blocked */ }
applyTheme(savedTheme);

themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('esh.theme', next); } catch { /* storage blocked */ }
});

/* ---------- Mobile menu ---------- */
const menuButton = document.querySelector('.menu-btn');
menuButton.addEventListener('click', () => {
  const open = document.getElementById('nav').classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

const params = new URLSearchParams(location.search);

/* ---------- Services: search and filter ---------- */
const search = document.getElementById('search');
if (search) {
  const cards = document.querySelectorAll('#services li');
  const filters = document.querySelectorAll('[data-filter]');
  let group = 'all';

  const update = () => {
    const words = search.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach(card => {
      const match = (group === 'all' || card.dataset.group === group) && card.dataset.name.includes(words);
      card.hidden = !match;
      if (match) shown++;
    });
    document.getElementById('count').textContent =
      shown ? `${shown} ${shown === 1 ? 'service' : 'services'} found` : 'No services match your search.';
  };

  search.value = params.get('q') || '';
  search.addEventListener('input', update);
  filters.forEach(button => button.addEventListener('click', () => {
    group = button.dataset.filter;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    update();
  }));
  update();
}

/* ---------- About: screenshot viewer ---------- */
const viewer = document.querySelector('.viewer');
if (viewer) {
  document.querySelectorAll('.shot').forEach(shot => shot.addEventListener('click', () => {
    const image = viewer.querySelector('img');
    image.src = shot.dataset.full;
    image.alt = shot.querySelector('img').alt;
    viewer.showModal();
  }));
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
}

/* ---------- Contact: form check ---------- */
const form = document.getElementById('contact-form');
if (form) {
  const service = document.getElementById('service');
  const wanted = params.get('service');
  if ([...service.options].some(option => option.value === wanted)) service.value = wanted;

  const rules = {
    name: value => value.length >= 2 ? '' : 'Please enter your name.',
    contact: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || /^\+?[\d\s-]{9,15}$/.test(value)
      ? '' : 'Enter a valid email or phone number.',
    service: value => value ? '' : 'Please choose a service.',
    message: value => value.length >= 10 ? '' : 'Write at least 10 characters.',
  };

  const check = id => {
    const field = document.getElementById(id);
    const error = rules[id](field.value.trim());
    field.setAttribute('aria-invalid', String(Boolean(error)));
    document.getElementById(id + '-error').textContent = error;
    return !error;
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = Object.keys(rules).filter(id => !check(id));
    const success = document.getElementById('success');
    success.textContent = '';
    if (invalid.length) return document.getElementById(invalid[0]).focus();
    success.textContent = 'Your request looks complete. This is a demo, so nothing was sent.';
    form.reset();
  });

  Object.keys(rules).forEach(id => document.getElementById(id).addEventListener('input', event => {
    if (event.target.getAttribute('aria-invalid') === 'true') check(id);
  }));
}
