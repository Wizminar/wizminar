/* WIZMINAR — Issue #1 */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- speech bubble: click to make Wiz say something else ---------- */
  const bubble = document.querySelector('.bubble--hero');
  if (bubble) {
    const lines = ["yo. i'm wiz.", "cybersec @ IITK.", "the code's on github."];
    let i = 0;
    const text = bubble.querySelector('p');
    bubble.setAttribute('role', 'button');
    bubble.setAttribute('tabindex', '0');
    bubble.setAttribute('aria-label', 'Make Wiz say something else');
    const next = () => {
      i = (i + 1) % lines.length;
      text.textContent = lines[i];
      if (reduceMotion) return;
      bubble.style.animation = 'none';
      void bubble.offsetWidth;                     // restart the fade
      bubble.style.animation = 'bubbleIn .25s var(--ease-out) both';
    };
    bubble.addEventListener('click', next);
    bubble.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
    });
  }

  /* ---------- custom cursor ---------- */
  const cursor = document.querySelector('.cursor');
  if (cursor && finePointer) {
    root.classList.add('has-cursor');
    let x = -100, y = -100;
    window.addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      cursor.style.transform = `translate(${x}px, ${y}px)`;
    }, { passive: true });
    document.addEventListener('pointerover', e => {
      cursor.classList.toggle('is-hover', !!e.target.closest('a, button, [role="button"]'));
    });
    document.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('pointerenter', () => { cursor.style.opacity = ''; });
  }

  /* ---------- nav: mark the section you're reading ---------- */
  const navLinks = [...document.querySelectorAll('.nav nav a[href^="#"]')];
  // the splash (#top) has no link, so reaching it clears the highlight
  const sections = ['#top', ...navLinks.map(a => a.getAttribute('href'))]
    .map(sel => document.querySelector(sel)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a => {
          if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- sections ease in the first time they scroll into view ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const items = [...document.querySelectorAll('main section:not(.splash) h2, .term, .stage, .origin__text > :not(h2), .frame, .socials li')]
      .filter(el => el.getBoundingClientRect().top > innerHeight);
    const show = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        show.unobserve(e.target);
        e.target.animate([{ opacity: 0, translate: '0 22px' }, { opacity: 1, translate: '0 0' }],
          { duration: 900, delay: i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
        e.target.classList.remove('is-waiting');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => { el.classList.add('is-waiting'); show.observe(el); });
  }

  /* ---------- year ---------- */
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
