(() => {
 const form=document.querySelector('[data-website-form]');if(!form)return;
 const status=document.getElementById('form-status');
 const button=form.querySelector('button[type="submit"]');
 let id=crypto.randomUUID(),busy=false;
 form.addEventListener('submit',async event=>{
  // Existing field-specific validation runs first.
  if(event.defaultPrevented)return;
  event.preventDefault();if(busy||!form.reportValidity())return;
  const fd=new FormData(form);fd.set('form-kind',form.dataset.websiteForm);fd.set('submission-id',id);
  if(!fd.get('cf-turnstile-response')){status.textContent='Please complete the security check.';status.focus();return;}
  busy=true;button.disabled=true;const label=button.textContent;button.textContent='Submitting…';status.textContent='';
  try{
   const r=await fetch('/api/forms/submit',{method:'POST',body:fd});
   const data=await r.json();if(!r.ok||!data.ok)throw Error(data.error||'We could not confirm your submission. Please try again.');
   form.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=true);
   status.textContent=data.message||'Thank you. Your submission has been received.';status.focus();button.textContent='Submitted';
  }catch(error){status.textContent=error.message||'Connection interrupted. Please try again, or email team@madiharasheed.com.';status.focus();button.disabled=false;button.textContent=label;window.turnstile?.reset();busy=false;}
 });
})();
