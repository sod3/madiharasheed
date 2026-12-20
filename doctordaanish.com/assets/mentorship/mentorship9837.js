(() => {
  const form = document.querySelector('#mentorship-form');
  const status = document.querySelector('#form-status');
  document.querySelectorAll('.quote-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const card = button.closest('.m-quote');
      card.querySelector('.quote-full').hidden = expanded;
      card.querySelector('.quote-excerpt').hidden = !expanded;
      button.setAttribute('aria-expanded', String(!expanded));
      button.textContent = expanded ? 'Read full testimonial' : 'Show less';
    });
  });

})();

// Reveal sections once as they approach the viewport, without hiding the hero.
(() => {
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 if (motion.matches || !('IntersectionObserver' in window)) return;
 const observer = new IntersectionObserver(entries => {
   entries.forEach(entry => {
     if (entry.isIntersecting) {
       entry.target.classList.add('is-visible');
       observer.unobserve(entry.target);
     }
   });
 }, {threshold:0, rootMargin:'0px 0px -32px 0px'});
 const sections = document.querySelectorAll('main > section:not(.m-hero)');
 sections.forEach(section => { section.classList.add('m-scroll-reveal'); observer.observe(section); });
 motion.addEventListener('change', () => {
   if (motion.matches) { sections.forEach(section => section.classList.add('is-visible')); observer.disconnect(); }
 });
})();
