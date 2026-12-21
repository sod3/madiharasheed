(() => {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('.madiha-footer [data-footer-year]').forEach(element => {
    element.textContent = year;
  });
})();
