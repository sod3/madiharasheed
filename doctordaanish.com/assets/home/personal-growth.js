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

  function activateCourse(behavior, focus = false) {
    course.dispatchEvent(new Event('activate-personal-growth'));
    updateOffset();
    if (focus) course.focus({ preventScroll: true });
    course.scrollIntoView({ behavior, block: 'start' });
  }

  document.addEventListener('click', event => {
    const link = event.target instanceof Element && event.target.closest('a[href="#personal-growth-course"], a[href="/#personal-growth-course"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    menu.classList.remove('mobile-open');
    toggle.setAttribute('aria-expanded', 'false');

    if (location.hash !== hash) history.pushState(null, '', hash);
    activateCourse(motion.matches ? 'instant' : 'smooth', true);
  });

  window.addEventListener('hashchange', () => {
    if (location.hash === hash) activateCourse(motion.matches ? 'instant' : 'smooth');
  });

  if (location.hash === hash) {
    requestAnimationFrame(() => activateCourse('instant'));
  }
})();
