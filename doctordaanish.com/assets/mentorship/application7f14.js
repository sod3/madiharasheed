(() => {
 const form=document.querySelector('#mentorship-form');
 function toggle(group,show) {
  group.hidden=!show;
  group.querySelectorAll('input,select').forEach(el=>{el.disabled=!show;el.required=show;});
 }
 form.querySelectorAll('[name="applying-for"]').forEach(el=>el.addEventListener('change',()=>toggle(document.querySelector('#on-behalf'),form.elements['applying-for'].value==='someone-else')));
 form.elements.education.addEventListener('change',()=>toggle(document.querySelector('#education-extra'),form.elements.education.value==='Other'));
 const support=[...form.querySelectorAll('[name="support"]')];
 function validateSupport(){support[0].setCustomValidity(support.some(el=>el.checked)?'':'Please select at least one area of support.');}
 support.forEach(el=>el.addEventListener('change',validateSupport));
 form.addEventListener('submit',event=>{
  validateSupport();
  if(!form.reportValidity()) { event.preventDefault(); return; }
  // Shared submission handler performs the secure API request after validation.

 });
})();
