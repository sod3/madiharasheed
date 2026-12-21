(() => {
  const course = document.getElementById('personal-growth-course');
  const nav = document.querySelector('body > nav');
  if (!course || !nav) return;

  const menu = nav.querySelector('.nav-links');
  const toggle = nav.querySelector('.nav-toggle');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hash = '#personal-growth-course';

  function updateOffset() {
    course.style.setProperty('--course-header-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
  }

  updateOffset();
  new ResizeObserver(updateOffset).observe(nav);

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#personal-growth-course"], a[href="/#personal-growth-course"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    menu.classList.remove('mobile-open');
    toggle.setAttribute('aria-expanded', 'false');
    updateOffset();

    if (location.hash !== hash) history.pushState(null, '', hash);
    course.focus({ preventScroll: true });
    course.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
  });

  if (location.hash === hash) {
    requestAnimationFrame(() => {
      updateOffset();
      course.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  }
})();
