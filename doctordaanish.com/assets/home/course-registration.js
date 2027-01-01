const forms = [...document.querySelectorAll('.course-form form')];
const sections = [...document.querySelectorAll('.course-form')];
const registerLinks = [...document.querySelectorAll('[data-register-target]')];
let ready = false, checking = false, botInitialized = false;
const sending = new Set();

function showRegistrationSection(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  for (const section of sections) {
    section.hidden = section !== target;
  }
  target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const heading = target.querySelector('h2');
  if (heading) heading.focus({ preventScroll: true });
}

for (const link of registerLinks) {
  link.addEventListener('click', e => {
    e.preventDefault();
    const targetId = link.dataset.registerTarget;
    if (window.location.hash !== `#${targetId}`) {
      history.replaceState(null, '', `#${targetId}`);
    }
    showRegistrationSection(targetId);
  });
}

function revealFromHash() {
  const hashId = window.location.hash.replace(/^#/, '');
  if (!hashId) return;
  const target = sections.find(section => section.id === hashId);
  if (target) showRegistrationSection(target.id);
}

window.addEventListener('hashchange', revealFromHash);
revealFromHash();

function syncBusinessDetails(form) {
  const group = form.querySelector('#business-details-group');
  if (!group) return;
  const textarea = group.querySelector('textarea[name="businessDetails"]');
  const selected = form.querySelector('input[name="hasSmallBusiness"]:checked');
  const show = Boolean(selected && selected.value === 'Yes');
  group.hidden = !show;
  if (textarea) {
    textarea.disabled = !show;
    if (!show) textarea.value = '';
  }
}

for (const form of forms) {
  const businessRadios = form.querySelectorAll('input[name="hasSmallBusiness"]');
  for (const radio of businessRadios) {
    radio.addEventListener('change', () => syncBusinessDetails(form));
  }
  form.addEventListener('reset', () => {
    requestAnimationFrame(() => syncBusinessDetails(form));
  });
  syncBusinessDetails(form);
}

function updateButtons(){for(const form of forms)form.querySelector('[type=submit]').disabled=!ready||sending.has(form);}
async function checkAvailability(){
  if(checking)return;
  checking=true;ready=false;updateButtons();
  for(const form of forms)form.querySelector('[role=status]').textContent='Checking online registration availability…';
  try {
    if(!botInitialized){
      const {initBotId}=await import('/assets/speaking/botid-client.js');
      initBotId({protect:[{path:'/api/course-registration/',method:'POST',advancedOptions:{checkLevel:'basic'}},{path:'/api/course-registration',method:'POST',advancedOptions:{checkLevel:'basic'}}]});
      botInitialized=true;
    }
    const response=await fetch(forms[0].action,{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(30000)});
    if(!response.ok||!(await response.json()).ready)throw Error('Unavailable');
    ready=true;
    for(const form of forms)form.querySelector('[role=status]').textContent='';
  }catch{
    for(const form of forms)form.querySelector('[role=status]').textContent='Online registration is currently unavailable. Please refresh this page or contact our team by email.';
  }finally{checking=false;updateButtons();}
}
for(const form of forms){
  const status=form.querySelector('[role=status]');
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!ready||sending.has(form)||!form.reportValidity())return;
    sending.add(form);updateButtons();status.textContent='Sending…';
    try{
      const response=await fetch(form.action,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(45000)});
      const data=await response.json();
      if(!response.ok||!data.success)throw Error(data.error||'Unable to send registration.');
      form.reset();status.textContent='Your request has been sent. Our team will contact you about next steps.';
    }catch(error){status.textContent=error.message==='Failed to fetch'?'Unable to confirm registration. Please contact our team.':error.message;}
    finally{sending.delete(form);updateButtons();}
  });
}
if(forms.length)checkAvailability();
