(() => {
  const form = document.getElementById('speaking-inquiry-form');
  const duration = document.getElementById('speaking-duration');
  const durationValue = document.getElementById('duration-value');
  const submitBtn = document.getElementById('submit-btn');
  const status = document.getElementById('form-status');
  const contact = document.getElementById('form-contact');
  const availability = document.getElementById('form-availability');

  const unavailable = 'Online submission is currently unavailable.';
  const unknownResult = 'We could not confirm your submission. Please try again or email team@madiharasheed.com directly.';
  let backendReady = false;
  let sending = false;

  function updateDuration() {
    const text = `${duration.value} minutes`;
    durationValue.textContent = text;
    duration.setAttribute('aria-valuetext', text);
  }

  duration.addEventListener('input', updateDuration);
  updateDuration();

  function updateButton() {
    submitBtn.disabled = !backendReady || sending;
    submitBtn.setAttribute('aria-disabled', String(submitBtn.disabled));
    submitBtn.textContent = sending ? 'Sending…' : 'Submit Invitation';
  }

  function setAvailability(message) {
    availability.hidden = !message;
    availability.textContent = message ? `${message} ` : '';
    contact.classList.toggle('form-setup-notice', Boolean(message));
  }

  function setStatus(message, state = '') {
    status.textContent = message;
    status.dataset.state = state;
  }

  async function requestJson(options, timeout) {
    const controller = new AbortController();
    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error('Request timed out'));
      }, timeout);
    });
    const request = async () => {
      const response = await fetch(form.action, {
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal,
        ...options
      });
      return { response, data: await response.json() };
    };
    try {
      return await Promise.race([request(), deadline]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function prepareForm() {
    setAvailability('Checking online submission availability…');
    try {
      const { response, data } = await requestJson({}, 25000);
      if (!response.ok || data?.ready !== true) throw new Error('Unavailable');

      const { initBotId } = await import('/assets/speaking/botid-client.js');
      initBotId({ protect: [{
        path: new URL(form.action).pathname,
        method: 'POST',
        advancedOptions: { checkLevel: 'basic' }
      }] });
      backendReady = true;
      setAvailability('');
    } catch {
      backendReady = false;
      setAvailability(unavailable);
    }
    updateButton();
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    if (!backendReady) {
      setStatus('Online submission is currently unavailable. Please email team@madiharasheed.com directly.', 'error');
      status.focus();
      return;
    }
    if (!form.reportValidity()) return;

    const payload = Object.fromEntries(new FormData(form));
    sending = true;
    updateButton();
    setStatus('');

    try {
      const { response, data } = await requestJson({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 65000);

      if (response.ok && data?.success === true) {
        form.reset();
        updateDuration();
        setStatus('Thank you for your speaking invitation. Your inquiry has been sent to our team. We’ll review your event details and get in touch about availability and next steps.', 'success');
      } else {
        setStatus(typeof data?.error === 'string' ? data.error : unknownResult, 'error');
        if (response.status === 503) {
          backendReady = false;
          setAvailability(unavailable);
        }
      }
    } catch {
      setStatus(unknownResult, 'error');
    } finally {
      sending = false;
      updateButton();
      status.focus();
    }
  });

  updateButton();
  prepareForm();
})();
