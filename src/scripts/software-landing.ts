import { animateSoftwareStars } from './software-stars';

const root = document.getElementById('software-landing');
if (root) {
  animateSoftwareStars(root);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    root.querySelectorAll('[data-reveal]').forEach(element => revealObserver.observe(element));
    root.classList.add('is-enhanced');
  }

  const menuButton = root.querySelector<HTMLButtonElement>('.sw-menu-toggle');
  const nav = root.querySelector<HTMLElement>('#sw-navigation');
  const closeMenu = () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('is-open');
  };
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('is-open', open);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });

  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const stepNumber = root.querySelector<HTMLElement>('#sw-step-number');
  const stepProgress = root.querySelector<HTMLElement>('#sw-step-progress');
  const pageProgress = root.querySelector<HTMLElement>('.sw-progress');
  const statement = root.querySelector<HTMLElement>('.sw-statement');
  const statementWords = Array.from(root.querySelectorAll<HTMLElement>('.sw-statement-word'));
  let litWordCount = -1;
  let framePending = false;
  let currentStep = -1;
  const updateScroll = () => {
    framePending = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (pageProgress) pageProgress.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0})`;
    if (statement && statementWords.length) {
      const bounds = statement.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * .25 - bounds.top) / Math.max(1, bounds.height - window.innerHeight * .75)));
      const nextCount = reducedMotion.matches ? statementWords.length : Math.max(2, Math.ceil(progress * statementWords.length));
      if (nextCount !== litWordCount) {
        litWordCount = nextCount;
        statementWords.forEach((word, index) => word.classList.toggle('is-lit', index < nextCount));
      }
    }
    const targetY = window.innerHeight * 0.48;
    let closest = 0;
    let distance = Infinity;
    steps.forEach((step, index) => {
      const bounds = step.getBoundingClientRect();
      const nextDistance = Math.abs(bounds.top + bounds.height / 2 - targetY);
      if (nextDistance < distance) { distance = nextDistance; closest = index; }
    });
    if (currentStep !== closest) {
      currentStep = closest;
      steps.forEach((step, index) => step.classList.toggle('is-active', index === closest));
      if (stepNumber) stepNumber.textContent = String(closest + 1).padStart(2, '0');
      if (stepProgress) stepProgress.style.width = `${((closest + 1) / steps.length) * 100}%`;
    }
  };
  const scheduleScroll = () => {
    if (!framePending) { framePending = true; requestAnimationFrame(updateScroll); }
  };
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  updateScroll();

  // Keep one answer open, including browsers without support for details[name].
  root.querySelectorAll<HTMLDetailsElement>('.sw-faq details').forEach(details => {
    details.addEventListener('toggle', () => {
      if (details.open) root.querySelectorAll<HTMLDetailsElement>('.sw-faq details').forEach(other => {
        if (other !== details) other.open = false;
      });
    });
  });
}
export {};
