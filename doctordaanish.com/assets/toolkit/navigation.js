const toggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('.nav-links');
toggle.setAttribute('aria-expanded','false');
toggle.addEventListener('click', () => { const open = menu.classList.toggle('mobile-open'); toggle.setAttribute('aria-expanded',String(open)); });
function closeDropdowns() { document.querySelectorAll('.nav-item').forEach(item => { item.classList.remove('open'); item.querySelector('button').setAttribute('aria-expanded','false'); }); }
document.querySelectorAll('.nav-trigger').forEach(button => button.addEventListener('click', event => { event.stopPropagation(); const item = button.closest('.nav-item'); const wasOpen = item.classList.contains('open'); closeDropdowns(); if (!wasOpen) { item.classList.add('open'); button.setAttribute('aria-expanded','true'); } }));
document.addEventListener('click',closeDropdowns);
document.addEventListener('keydown',event => { if(event.key==='Escape') { closeDropdowns(); menu.classList.remove('mobile-open'); toggle.setAttribute('aria-expanded','false'); } });

