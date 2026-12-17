const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav nav');

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});

nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  document.querySelectorAll('.section-head, .problem-copy, .idea-copy, .idea-points, .how-grid, .baseline-copy, .chart, .app-intro, .screens, .difference-list, .team-intro, .team-list, .price-copy, .closing').forEach(element => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}
