const forms = [...document.querySelectorAll('.course-form form')];
let ready = false, checking = false, botInitialized = false;
const sending = new Set();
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
    for(const form of forms)form.querySelector('[role=status]').textContent='Online registration is currently unavailable. Retry or contact our team using the options below.';
  }finally{checking=false;updateButtons();}
}
for(const form of forms){
  const section=form.closest('.course-form'),status=form.querySelector('[role=status]'),contact=section.querySelector('[data-contact-status]');
  section.querySelector('[data-retry-registration]').addEventListener('click',checkAvailability);
  section.querySelector('[data-copy-email]').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText('team@madiharasheed.com');contact.textContent='Email address copied.';}
    catch{contact.textContent='Please copy this address manually: team@madiharasheed.com';}
  });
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
