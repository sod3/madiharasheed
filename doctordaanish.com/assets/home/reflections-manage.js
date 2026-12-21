(() => {
  const title = document.getElementById('reflections-manage-title');
  const copy = document.getElementById('reflections-manage-copy');
  const actionButton = document.getElementById('reflections-manage-action');
  const status = document.getElementById('reflections-manage-status');
  let action = '';
  let token = null;

  function showStatus(message, state = '') {
    status.textContent = message;
    status.dataset.state = state;
  }

  function prepareLink() {
    const parameters = new URLSearchParams(location.hash.slice(1));
    action = parameters.has('confirm') ? 'confirm' : parameters.has('unsubscribe') ? 'unsubscribe' : '';
    token = parameters.get(action);
    actionButton.hidden = true;
    actionButton.disabled = false;
    copy.hidden = false;
    showStatus('');

    if (!action || parameters.size !== 1 || !/^[A-Za-z0-9_-]{43}$/.test(token || '')) {
      title.textContent = 'Reflections';
      copy.textContent = 'Please open the private confirmation or unsubscribe link in your Reflections email.';
      return;
    }

    const confirming = action === 'confirm';
    title.textContent = confirming ? 'Confirm your subscription' : 'Unsubscribe from Reflections';
    copy.textContent = confirming ? 'Confirm that you want to receive Reflections by email.' : 'Confirm that you no longer wish to receive Reflections.';
    actionButton.textContent = confirming ? 'Confirm subscription' : 'Unsubscribe';
    actionButton.hidden = false;
  }

  prepareLink();
  window.addEventListener('hashchange', prepareLink);

  actionButton.addEventListener('click', async () => {
    if (actionButton.disabled) return;
    const requestedAction = action;
    const requestedToken = token;
    const confirming = requestedAction === 'confirm';
    const label = confirming ? 'Confirm subscription' : 'Unsubscribe';
    const isCurrentLink = () => action === requestedAction && token === requestedToken;
    actionButton.disabled = true;
    actionButton.textContent = confirming ? 'Confirming…' : 'Unsubscribing…';
    showStatus('');
    try {
      const response = await fetch('/api/newsletter/', {
        method: 'POST', cache: 'no-store', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: requestedAction, token: requestedToken }), signal: AbortSignal.timeout(65000)
      });
      const result = await response.json();
      if (!isCurrentLink()) return;
      if (response.ok && result?.status === (confirming ? 'subscribed' : 'unsubscribed')) {
        showStatus(confirming ? 'Thank you for subscribing to Reflections!' : 'You have been unsubscribed from Reflections.');
        title.textContent = 'Reflections';
        copy.hidden = true;
        actionButton.hidden = true;
        history.replaceState(null, '', location.pathname);
      } else {
        showStatus(typeof result?.error === 'string' ? result.error : 'We could not complete your request. Please try again.', 'error');
      }
    } catch {
      if (isCurrentLink()) showStatus('We could not confirm your request. Please try again.', 'error');
    } finally {
      if (isCurrentLink()) {
        actionButton.disabled = false;
        actionButton.textContent = label;
        status.focus();
      }
    }
  });
})();
