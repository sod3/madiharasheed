const duration = document.getElementById('speaking-duration');
const durationValue = document.getElementById('duration-value');
function updateDuration() {
  const text = `${duration.value} minutes`;
  durationValue.textContent = text;
  duration.setAttribute('aria-valuetext', text);
}
duration.addEventListener('input', updateDuration);
updateDuration();
