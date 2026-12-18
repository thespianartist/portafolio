const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const navLinks = [...document.querySelectorAll('.nav-link')];
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
navLinks.forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
const observed = ['intro','experience','knowledge','about'].map(id => document.getElementById(id));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const current = `#${entry.target.id}`;
    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === current));
  });
}, {rootMargin:'-25% 0px -65% 0px'});
observed.forEach(section => observer.observe(section));
