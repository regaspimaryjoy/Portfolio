const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Smooth scrolling ---------- */
$$('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
  event.preventDefault();
  $(link.getAttribute('href'))?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  setMenu(false);
}));

/* ---------- Mobile menu ---------- */
const header = $('header');
const menuButton = $('[aria-label="Menu"]');
const menuPanel = header.querySelector('nav + div');
const menuIcon = menuButton.innerHTML;
let menuOpen = false;

function setMenu(open) {
  menuOpen = open;
  menuButton.setAttribute('aria-expanded', open);
  menuButton.innerHTML = open ? '✕' : menuIcon;
  menuPanel.classList.toggle('invisible', !open);
  menuPanel.classList.toggle('grid-rows-[0fr]', !open);
  menuPanel.classList.toggle('grid-rows-[1fr]', open);
  onScroll();
}
menuButton.addEventListener('click', () => setMenu(!menuOpen));

/* ---------- Navigation background, active link, photo parallax ---------- */
const sectionIds = [...new Set($$('.navlink').map((a) => a.getAttribute('href').slice(1)))];
const photo = $('[data-parallax]');

function onScroll() {
  const solid = scrollY > 30 || menuOpen;
  ['bg-brand/95', 'backdrop-blur-xl', 'shadow-lg'].forEach((c) => header.classList.toggle(c, solid));

  let current = 'home';
  sectionIds.forEach((id) => {
    if (document.getElementById(id).getBoundingClientRect().top < innerHeight * 0.35) current = id;
  });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
  $$('.navlink').forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + current));

  if (!reducedMotion && scrollY < 900) photo.style.transform = `translateY(-${Math.min(scrollY * 0.03, 24)}px)`;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Reveal on scroll ---------- */
if (!reducedMotion) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.animate(
      [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }],
      { duration: 800, delay: Number(entry.target.dataset.reveal), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' },
    );
    observer.unobserve(entry.target);
  }), { threshold: 0.08 });
  $$('[data-reveal]').filter((el) => el.getBoundingClientRect().top >= innerHeight).forEach((el) => observer.observe(el));
}

/* ---------- Cursor glow (desktop only) ---------- */
const glow = $('.cursor-glow');
if (!reducedMotion && matchMedia('(pointer: fine)').matches) {
  addEventListener('pointermove', (e) => {
    glow.style.opacity = 1;
    glow.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`;
  });
}

/* ---------- Project filters ---------- */
$$('[data-filter]').forEach((button) => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  $$('[data-filter]').forEach((b) => {
    b.classList.toggle('is-on', b === button);
    b.setAttribute('aria-pressed', b === button);
  });
  $$('[data-cat]').forEach((card) => { card.hidden = category !== 'all' && card.dataset.cat !== category; });
}));

/* ---------- Image viewer ---------- */
const box = $('#lightbox');
const boxImage = $('#lb-img');
let item;
let index = 0;

function showSlide(next) {
  const total = item.slides.length;
  index = (next + total) % total;
  boxImage.src = `images/${item.slides[index]}.webp`;
  boxImage.alt = `${item.title} ${index + 1}`;
  boxImage.classList.remove('zoom');
  $('#lb-sub').textContent = total > 1 ? `${item.sub} · ${index + 1} of ${total}` : item.sub;
}

$$('[data-box]').forEach((card) => card.addEventListener('click', () => {
  const { title, sub, url, slides } = card.dataset;
  item = { title, sub, slides: slides.split(',') };
  $('#lb-title').textContent = title;
  $('#lb-link').hidden = !url;
  if (url) $('#lb-link').href = url;
  $('#lb-prev').hidden = $('#lb-next').hidden = item.slides.length < 2;
  showSlide(0);
  box.showModal();
  document.body.style.overflow = 'hidden';
}));

$('#lb-close').addEventListener('click', () => box.close());
$('#lb-prev').addEventListener('click', () => showSlide(index - 1));
$('#lb-next').addEventListener('click', () => showSlide(index + 1));
boxImage.addEventListener('click', () => boxImage.classList.toggle('zoom'));
box.addEventListener('close', () => { document.body.style.overflow = ''; });
box.addEventListener('keydown', (e) => {
  if (item.slides.length < 2) return;
  if (e.key === 'ArrowRight') showSlide(index + 1);
  if (e.key === 'ArrowLeft') showSlide(index - 1);
});

/* ---------- Copy buttons ---------- */
$$('[data-copy]').forEach((button) => button.addEventListener('click', () => {
  const icon = button.innerHTML;
  navigator.clipboard?.writeText(button.dataset.copy).then(() => {
    button.textContent = '✓';
    setTimeout(() => { button.innerHTML = icon; }, 1500);
  }).catch(() => {});
}));
