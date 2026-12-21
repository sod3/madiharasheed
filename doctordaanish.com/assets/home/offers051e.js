(() => {
  'use strict';
  const root = document.querySelector('.offers-carousel');
  if (!root) return;
  const offers = JSON.parse(document.querySelector('#offers-data').textContent);
  const scene = root.querySelector('.offers-scene');
  const tiles = root.querySelector('.offers-tiles');
  const detail = root.querySelector('.offers-detail');
  const summary = detail.querySelector('.offers-summary');
  const growthPanel = root.querySelector('.personal-growth-course');
  const growthIndex = offers.findIndex(offer => offer.url === '#personal-growth-course');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, busy = false, timer, gesture, suppressClick = false;
  const buttons = offers.map((offer, i) => {
    const isWaitlist = offer.url === 'personalbrandingmasterclass/index.html';
    const button = document.createElement(isWaitlist ? 'a' : 'button');
    if (isWaitlist) button.href = offer.url;
    else button.type = 'button';
    button.className = 'offer-tile';
    button.setAttribute('aria-label', `${isWaitlist ? 'Register interest in' : 'Select'} ${offer.title}`);
    const img = document.createElement('img');
    img.src = offer.image; img.alt = ''; img.draggable = false;
    const title = document.createElement('h3'); title.textContent = offer.title;
    button.append(img, title);
    button.addEventListener('click', event => {
      if (suppressClick) { event.preventDefault(); return; }
      if (!isWaitlist) select(i);
    });
    tiles.append(button); return button;
  });
  function layout() {
    const radius = Math.min(340, scene.clientWidth * .66);
    buttons.forEach((button, i) => {
      let offset = (i - index + offers.length) % offers.length;
      if (offset > offers.length / 2) offset -= offers.length;
      const active = offset === 0, visible = Math.abs(offset) <= 1;
      button.style.transform = `translate3d(${offset * radius}px,${active ? 0 : -8}px,${active ? 0 : -160}px) rotateY(${-offset * 18}deg) scale(${active ? 1 : .78})`;
      button.style.opacity = active ? 1 : visible ? .38 : 0;
      button.style.zIndex = active ? 3 : 1;
      button.style.pointerEvents = visible ? 'auto' : 'none';
      button.tabIndex = visible ? 0 : -1;
      button.setAttribute('aria-hidden', String(!visible));
      if (button.tagName === 'BUTTON') button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('selected', active);
    });
  }
  function update() {
    const offer = offers[index], link = root.querySelector('.offers-cta');
    const status = root.querySelector('.offers-status');
    const isGrowth = index === growthIndex;
    summary.hidden = isGrowth;
    growthPanel.hidden = !isGrowth;
    status.hidden = !offer.status;
    status.textContent = offer.status || '';
    root.querySelector('.offers-description').textContent = offer.description;
    link.textContent = offer.cta; link.setAttribute('href', offer.url);
    if (offer.url.startsWith('index.html')) { link.target = '_blank'; link.rel = 'noopener'; }
    else { link.removeAttribute('target'); link.removeAttribute('rel'); }
    root.querySelector('.offers-position').textContent = `${index + 1} / ${offers.length}`;
    detail.classList.remove('changing');
    growthPanel.classList.remove('changing');
    if (!motion.matches) {
      void detail.offsetWidth;
      detail.classList.add('changing');
      if (isGrowth) growthPanel.classList.add('changing');
    }
  }
  function select(next, force = false) {
    if (busy && !force) return;
    next = (next + offers.length) % offers.length;
    if (next === index) return;
    index = next; busy = !motion.matches; layout(); update();
    clearTimeout(timer); timer = setTimeout(() => busy = false, motion.matches ? 0 : 600);
  }
  root.addEventListener('activate-personal-growth', () => {
    if (growthIndex !== -1) select(growthIndex, true);
  });
  root.querySelector('.offers-prev').addEventListener('click', () => select(index - 1));
  root.querySelector('.offers-next').addEventListener('click', () => select(index + 1));
  scene.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault(); select(e.key === 'Home' ? 0 : e.key === 'End' ? offers.length - 1 : index + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  scene.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.offers-arrow')) return;
    gesture = { id:e.pointerId, x:e.clientX, y:e.clientY, used:false, vertical:false }; suppressClick = false;
  });
  scene.addEventListener('pointermove', e => {
    if (!gesture || gesture.id !== e.pointerId || gesture.used || gesture.vertical) return;
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { gesture.vertical = true; return; }
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      gesture.used = true; suppressClick = true; select(index + (dx < 0 ? 1 : -1));
    }
  });
  function end() { gesture = null; setTimeout(() => suppressClick = false, 100); }
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  new ResizeObserver(layout).observe(scene);
  motion.addEventListener('change', () => { clearTimeout(timer); busy = false; });
  layout(); update();
})();
