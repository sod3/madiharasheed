(() => {
  const canvas=document.querySelector('#matrix'),ctx=canvas.getContext('2d'),button=document.querySelector('.motion-toggle');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let width,height,drops=[],last=0,frame=0,paused=false;
  function resize(){width=innerWidth;height=innerHeight;canvas.width=width;canvas.height=height;drops=Array.from({length:Math.ceil(width/28)},()=>Math.random()*height/22);}
  function draw(time){
    if(paused||motion.matches||document.hidden){frame=0;return;}
    if(time-last>85){last=time;ctx.fillStyle='rgba(8,4,15,.08)';ctx.fillRect(0,0,width,height);ctx.font='12px monospace';
      drops.forEach((y,i)=>{ctx.fillStyle=i%4===0?'#c189ff':'#6f32a6';ctx.fillText('01+:.<>/|'[Math.floor(Math.random()*9)],i*28,y*22);drops[i]+=0.28;if(y*22>height&&Math.random()>.975)drops[i]=-Math.random()*20;});}
    frame=requestAnimationFrame(draw);
  }
  function sync(){cancelAnimationFrame(frame);frame=0;button.hidden=motion.matches;canvas.hidden=motion.matches;button.textContent=paused?'Resume background':'Pause background';button.setAttribute('aria-pressed',String(paused));if(!paused&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(draw);}
  button.addEventListener('click',()=>{paused=!paused;sync();});motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);addEventListener('resize',resize);resize();sync();
})();
