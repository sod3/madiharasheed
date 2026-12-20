(function(){
 document.querySelectorAll('form[data-waitlist]').forEach(function(form){
  var busy=false,button=form.querySelector('button[type="submit"]'),label=button.textContent;
  var status=form.querySelector('[role="status"]');
  form.addEventListener('submit',async function(event){
   event.preventDefault();if(busy)return;
   if(!form.reportValidity())return;
   var data=new FormData(form);status.hidden=false;status.textContent='';
   if(!data.get('cf-turnstile-response')){status.textContent='Please complete the security check.';return;}
   busy=true;button.disabled=true;button.textContent='Registering…';
   try{
    var response=await fetch(form.action,{method:'POST',body:data,signal:AbortSignal.timeout(20000)});
    var result=await response.json();
    if(!response.ok||!result.ok)throw Error(result.error||'Please try again.');
    if(form.id==='regForm'){
     document.getElementById('heroContent').hidden=true;document.getElementById('thanksWrap').hidden=false;
    }else{status.textContent=result.message;button.textContent='Registered';}
   }catch(error){status.textContent=error.name==='TimeoutError'?'Connection interrupted. Please try again.':error.message||'Please try again.';button.disabled=false;button.textContent=label;busy=false;
    var widget=form.querySelector('.cf-turnstile iframe');if(widget&&window.turnstile)window.turnstile.reset(widget.id.replace('cf-chl-widget-',''));
   }
  });
 });
}());
