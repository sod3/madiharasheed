// Keep full quotes readable without JavaScript; collapse only after enhancement.
document.querySelectorAll('.quote-card blockquote').forEach((quote, index) => {
  const words = Array.from(quote.childNodes, node => node.textContent).join(' ').trim().split(/\s+/);
  if (words.length <= 35) return;
  const preview = document.createElement('p');
  preview.className = 'organiser-quote-preview';
  preview.textContent = words.slice(0, 35).join(' ') + '…';
  quote.id = `organiser-quote-${index}`;
  quote.hidden = true;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'organiser-quote-toggle';
  button.textContent = 'Read more';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', quote.id);
  quote.before(preview);
  quote.after(button);
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    quote.hidden = !expanded;
    preview.hidden = expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Read less' : 'Read more';
  });
});
