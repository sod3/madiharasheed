(() => {
  const section = document.getElementById('newsletter');
  const form = document.getElementById('reflections-form');
  if (!section || !form) return;

  const nav = document.querySelector('body > nav');
  const menu = nav.querySelector('.nav-links');
  const toggle = nav.querySelector('.nav-toggle');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hash = '#newsletter';
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('reflections-status');
  const email = form.querySelector('input[name="email"]');
  const consent = form.querySelector('input[name="consent"]');
  const unavailable = 'Online subscriptions are temporarily unavailable. Please use the email request link below or reload to try again.';
  let ready = false;
  let sending = false;

  function updateOffset() {
    section.style.setProperty('--reflections-header-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
  }

  updateOffset();
  new ResizeObserver(updateOffset).observe(nav);

  document.addEventListener('click', event => {
    const link = event.target instanceof Element && event.target.closest('a[href="#newsletter"], a[href="/articles/#newsletter"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    menu.classList.remove('mobile-open');
    toggle.setAttribute('aria-expanded', 'false');
    updateOffset();
    if (location.hash !== hash) history.pushState(null, '', hash);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
  });

  if (location.hash === hash) requestAnimationFrame(() => {
    updateOffset();
    section.scrollIntoView({ behavior: 'instant', block: 'start' });
  });

  function setStatus(message, state = '') {
    status.textContent = message;
    status.dataset.state = state;
  }

  function updateButton() {
    button.disabled = !ready || sending;
    button.setAttribute('aria-disabled', String(button.disabled));
    button.textContent = sending ? 'Subscribing…' : 'Subscribe to Newsletter';
  }

  async function request(options, timeout) {
    const controller = new AbortController();
    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new Error('Request timed out')); }, timeout);
    });
    const fetchResponse = async () => {
      const response = await fetch(form.action, { cache: 'no-store', credentials: 'same-origin', signal: controller.signal, ...options });
      return { response, data: await response.json() };
    };
    try { return await Promise.race([fetchResponse(), deadline]); }
    finally { clearTimeout(timer); }
  }

  async function prepare() {
    setStatus('Checking subscription availability…');
    try {
      const { response, data } = await request({}, 25000);
      if (!response.ok || data?.ready !== true) throw new Error('Unavailable');
      const { initBotId } = await import('/assets/speaking/botid-client.js');
      initBotId({ protect: [{ path: new URL(form.action).pathname, method: 'POST', advancedOptions: { checkLevel: 'basic' } }] });
      ready = true;
      setStatus('');
    } catch {
      setStatus(unavailable, 'error');
    }
    updateButton();
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !ready || !form.reportValidity()) return;
    sending = true;
    updateButton();
    setStatus('Sending your confirmation email…');
    try {
      const { response, data } = await request({
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'subscribe', email: email.value.trim(), consent: consent.checked, honeypot: form.elements.honeypot.value })
      }, 65000);
      if (response.ok && data?.status === 'confirmation_required') {
        form.reset();
        setStatus('Please check your email for a confirmation link. If you are already subscribed, no further action is needed.');
      } else {
        setStatus(typeof data?.error === 'string' ? data.error : 'We could not process your request. Please try again.', 'error');
      }
    } catch {
      setStatus('We could not confirm the request. Please check your connection and try again.', 'error');
    } finally {
      sending = false;
      updateButton();
      status.focus();
    }
  });

  updateButton();
  prepare();
})();
