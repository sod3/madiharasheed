const form=document.getElementById('mentorship-form');
const registrationSection=document.getElementById('mentorship-registration');
const registrationTrigger=document.querySelector('[data-mentorship-trigger]');
if(registrationTrigger&&registrationSection){
 registrationTrigger.addEventListener('click',e=>{
  e.preventDefault();
  registrationSection.hidden=false;
  registrationSection.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  const heading=registrationSection.querySelector('#registration-title');
  if(heading)heading.focus({preventScroll:true});
 });
}
const prices={'1':1500,'3':4500,'6':7000,'9':10000,'12':12000};
const button=form.querySelector('button'), status=form.querySelector('[role=status]');
const select=form.elements.sessions, file=form.elements.payment;
function fee(){document.getElementById('mentorship-fee').textContent=Object.hasOwn(prices,select.value)?'Rs. '+prices[select.value].toLocaleString('en-PK'):'Select a package';}
select.addEventListener('change',fee);fee();
function readImage(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Unable to read screenshot.'));reader.readAsDataURL(blob);});}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(button.disabled||!form.reportValidity())return;
 const image=file.files[0];if(!image||!['image/png','image/jpeg'].includes(image.type)||image.size>2*1024*1024){status.textContent='Choose a PNG or JPEG screenshot up to 2 MB.';return;}
 button.disabled=true;status.textContent='Sending…';
 try{const payload=Object.fromEntries(new FormData(form));delete payload.payment;payload.screenshot=await readImage(image);const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(45000)});const data=await response.json();if(!response.ok||!data.success)throw Error(data.error||'Unable to submit registration.');form.reset();fee();status.textContent='Your registration has been sent. Our team will verify your payment and contact you.';}
 catch(error){status.textContent=error.name==='TimeoutError'||error.message==='Failed to fetch'?'Unable to confirm submission. Contact our team before retrying.':error.message;}finally{button.disabled=false;}
});
try{const {initBotId}=await import('/assets/speaking/botid-client.js');initBotId({protect:[{path:'/api/mentorship-registration',method:'POST',advancedOptions:{checkLevel:'basic'}}]});const response=await fetch('/api/mentorship-registration',{cache:'no-store'});if(!response.ok||!(await response.json()).ready)throw Error();button.disabled=false;status.textContent='';}catch{status.textContent='Online registration is unavailable. Please contact our team directly.';}
