(() => {
  'use strict';
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const stage=$('.stage'), hero=$('#start'), intro=$('.intro'), image=$('.cover'), shade=$('.shade'), back=$('.backdrop');
  const bar=$('#header'),menu=$('.menu'),nav=all('nav a'),sections=nav.map(a=>$(a.hash));
  const controls=$('.transport'),toggle=$('.control-play'),step=$('.scroll-start'),seek=$('#seek'),timer=$('.timer'),act=$('.act'),hint=$('.sky-hint');
  const entries=all('.scene'),steps=$('.steps'),items=all('.steps li');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sky=createSky($('#sky'));
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
  function smooth(a,b,n){const p=clamp((n-a)/(b-a));return p*p*(3-2*p)}
  const seconds=12;
  let length=0, height=0, active=false,playing=false,progress=0,base=0,startTime=0;
  let tick=0,lastPaint=-200,dirty=true,paintNeeded=true,ownShot=false,inView=true,playingIcon='',jumping=false;
  const stamp=()=>performance.now()*.001;
  function wake(){
    if(!tick && !document.hidden)tick=requestAnimationFrame(frame);
  }
  function size(){
    height=stage.offsetHeight;
    length=Math.max(0,hero.offsetHeight-height);
    sky.resize();dirty=paintNeeded=true;wake();
  }
  function menuOpen(isOpen){
    menu.setAttribute('aria-expanded',isOpen);
    menu.setAttribute('aria-label',isOpen?'Menü schließen':'Menü öffnen');
    bar.classList.toggle('expanded',isOpen);
  }
  menu.addEventListener('click',()=>menuOpen(!bar.classList.contains('expanded')));
  document.addEventListener('click',e=>{if(!bar.contains(e.target))menuOpen(false)});
  function ui(){
    const visible=playing||progress>.042||document.activeElement===seek;
    if(active!==visible){
      active=visible;controls.hidden=!active;step.hidden=active;
      stage.classList.toggle('active',active);
    }
    const showIntro=progress<.13 && !playing;
    if(intro.inert===showIntro)intro.inert=!showIntro;
    if(!visible){playingIcon='';return}
    const icon=playing?'pause':progress>=.999?'again':'play';
    if(icon!==playingIcon){
      toggle.querySelector('use').setAttribute('href','#'+icon);
      toggle.setAttribute('aria-label',playing?'Show pausieren':icon==='again'?'Show wiederholen':'Show fortsetzen');playingIcon=icon;
    }
    const s=progress*seconds;
    const label=s<3.96?'Goldregen':s<7.7?'Farbenspiel':'Finale';
    if(act.textContent!==label)act.textContent=label;
    const time='0:'+String(Math.floor(s+.001)).padStart(2,'0');
    if(timer.textContent!==time)timer.textContent=time;
    const value=Math.round(s*100);
    if(+seek.value!==value)seek.value=value;
    seek.setAttribute('aria-valuetext',time+' von 0:12');
    seek.style.setProperty('--seek',(100*progress)+'%');
  }
  function seekTo(p){
    progress=clamp(p);
    if(length)scrollTo(0,Math.round(progress*length));
    dirty=paintNeeded=true;wake();
  }
  function pause(){
    if(!playing)return;
    playing=false;
    ui();dirty=paintNeeded=true;wake();
  }
  function play(fromStart=false){
    if(playing){pause();return}
    if(fromStart||progress>=.999)seekTo(0);
    jumping=false;
    base=progress;startTime=stamp();playing=true;ui();wake();
  }
  const run=()=>{play(true);toggle.focus({preventScroll:true})};
  $('.start-show').addEventListener('click',run);
  step.addEventListener('click',run);
  toggle.addEventListener('click',()=>play());
  seek.addEventListener('input',()=>{
    jumping=false;
    const chosen=seek.valueAsNumber/(seconds*100);
    pause();seek.value=String(Math.round(chosen*seconds*100));seekTo(chosen);
  });
  seek.addEventListener('blur',()=>{dirty=true;wake()});
  const sound=$('.sound');
  async function toggleSound(){
    const enabled=sound.getAttribute('aria-pressed')==='true';
    const buttons=all('.sound,.studio-sound');
    let on=false;
    if(enabled)pyroSound.disable();
    else {
      buttons.forEach(b=>b.disabled=true);
      on=await pyroSound.enable();
      buttons.forEach(b=>b.disabled=false);
    }
    const label=on?'Ton ausschalten':enabled?'Ton einschalten':'Ton nicht verfügbar. Erneut versuchen';
    for (const button of buttons) {
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-label',label);
      button.title=label;
    }
    $('.sound-label').textContent=on?'Ton an':enabled?'Ton aus':'Kein Ton';
  }
  sound.addEventListener('click',toggleSound);
  $('#studio').addEventListener('click',e=>{
    if(e.target.closest('.studio-sound'))toggleSound();
  });
  let x0=0,y0=0;
  stage.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
  stage.addEventListener('click',e=>{
    if(e.target.closest('button,a,input,.controls')||Math.hypot(x0-e.clientX,y0-e.clientY)>14)return;
    const b=stage.getBoundingClientRect();
    sky.shoot((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,stamp());
    ownShot=true;hint.classList.remove('visible');paintNeeded=true;wake();
  });
  function takeControl(){jumping=false;pause()}
  window.addEventListener('wheel',takeControl,{passive:true});
  window.addEventListener('touchmove',takeControl,{passive:true});
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(e.target.closest('form'))return;
      if(bar.classList.contains('expanded')){menuOpen(false);menu.focus();return}
      if(playing)pause();
      else if(active&&inView){seekTo(0);$('.start-show').focus({preventScroll:true})}
      return;
    }
    if(e.target.closest('form,button,a,input'))return;
    if(e.code==='Space'&&inView&&active){e.preventDefault();play();return}
    if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))takeControl();
  });
  window.addEventListener('scroll',()=>{dirty=true;wake()},{passive:true});
  window.addEventListener('resize',size,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();cancelAnimationFrame(tick);tick=0}
    else{dirty=true;wake()}
  });
  reduced.addEventListener('change',()=>{pause();progress=0;size()});
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a || e.ctrlKey || e.metaKey || e.shiftKey)return;
    const el=$(a.hash); if(!el)return;
    e.preventDefault();menuOpen(false);pause();
    if(a.dataset.type){
      $('#event').value=a.dataset.type;
      $('#event').dispatchEvent(new Event('input',{bubbles:true}));
    }
    jumping=true;
    if(a.hash==='#start'){progress=0;ownShot=false;sky.reset()}
    const y=el.getBoundingClientRect().top+scrollY-(a.hash==='#anfrage'?99:a.hash==='#start'?0:68);
    scrollTo({top:Math.max(0,y),behavior:reduced.matches || Math.abs(y-scrollY)>1.65*height?'instant':'smooth'});
    if(a.classList.contains('skip')){
      el.tabIndex=-1;el.focus({preventScroll:true});
    }
    if(a.hash==='#anfrage' && !a.dataset.type && el.getBoundingClientRect().top<innerHeight)$('#event').focus({preventScroll:true});
    if(location.hash!==a.hash){try{history.replaceState(null,'',a.hash)}catch{}}
    dirty=paintNeeded=true;wake();
  });
  function updatePage(){
    const y=Math.max(0,window.scrollY);
    inView=y<length+height;
    if(!playing && length>0)progress=clamp(y/length);
    else if(!length && y>height*.82 && !playing)progress=0;
    bar.classList.toggle('solid',y>length+height*.69);
    let current=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<height*.39)current=i});
    if(y+innerHeight>=document.documentElement.scrollHeight-4)current=nav.length-1;
    nav.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    if(!inView) {
      sky.reset();ownShot=false;
    }
    if(y>length){
      for(const scene of entries){
        const b=scene.getBoundingClientRect();
        if(b.top<height && b.bottom>0){
          scene.querySelector('img').style.transform='translate3d(0,'+ (reduced.matches?0:((height*.5-b.top-b.height*.5)/(height+b.height))*10)+'%,0)';
        }
      }
      const top=steps.getBoundingClientRect().top;
      const light=reduced.matches?Infinity:height*.61-top;
      const last=items[items.length-1].offsetTop;
      steps.style.setProperty('--fill',clamp(light,0,last)+'px');
      items.forEach(item=>item.classList.toggle('passed',item.offsetTop<=light));
    }
    const prev=active;ui();
    if(prev&&!active && document.activeElement===toggle && inView)$('.start-show').focus({preventScroll:true});
  }
  function frame(ms) {
    tick=0;const now=ms*.001;
    if(playing){
      progress=clamp(base+(now-startTime)/seconds);
      if(length)scrollTo(0,Math.round(progress*length));
      if(progress>=1)playing=false;
      dirty=true;
    }
    if(dirty){updatePage();dirty=false;paintNeeded=true}
    if(!inView)return;
    if(!paintNeeded && ms-lastPaint < (active?32:40)){wake();return}
    const cover=1-smooth(.012,.19,progress);
    const lift=smooth(.008,.137,progress);
    const motion=reduced.matches?0:1;
    const zoom=1+motion*(.032*Math.sin(progress*Math.PI)+.009*(1-Math.cos(now*.35)));
    back.style.transform='scale('+zoom+')';
    image.style.opacity=cover;
    shade.style.opacity=cover;
    intro.style.opacity=1-lift;
    intro.style.transform='translate3d(0,'+(-lift*height*.115*motion)+'px,0) scale('+(1+.056*lift*motion)+')';
    hint.classList.toggle('visible',!ownShot && progress>.18 && (progress<.44 || progress>.975));
    const still=reduced.matches && !playing;
    const live=sky.paint(progress*seconds,now,cover,jumping,still);
    if(playing||!still||live)wake();
    lastPaint=ms;paintNeeded=false;
  }
  size();
  entries.forEach(scene=>{
    const button=scene.querySelector('button');
    button.addEventListener('click',()=>{
      const open=scene.classList.toggle('open');
      button.setAttribute('aria-expanded',open);
      scene.querySelector('.detail').inert=!open;
    });
  });
  const form=$('#anfrage');
  const today=new Date();
  $('#when').min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  form.addEventListener('input',()=>{$('#copybox').hidden=true;$('.copy-status').textContent=''});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const kind=$('#event').value,date=$('#when').value,place=$('#place').value.trim(),idea=$('#dream').value.trim();
    const day=date?date.split('-').reverse().join('.'):'noch offen';
    const title='Anfrage für eine Show – '+kind+(date?' am '+day:'');
    const message=['Hallo FD Fireworks,','','ich möchte eine Show für folgende Veranstaltung anfragen.','',
      'Anlass: '+kind,'Termin: '+day,'Ort: '+(place||'noch offen'),'Gästezahl: '+($('#guests').value||'noch offen'),'Gewünschter Zeitpunkt: '+$('#moment').value,'',idea,'',
      'Welche Möglichkeiten gibt es und mit welchen Kosten können wir rechnen?','','Viele Grüße'].join('\r\n').replace(/(\r\n){3,}/g,'\r\n\r\n');
    $('#draft').value=message;$('#copybox').hidden=false;
    location.href='mailto:info@fd-fireworks.de?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(message);
  });
  $('.copy').addEventListener('click',async()=>{
    const draft=$('#draft');
    try{await navigator.clipboard.writeText(draft.value);$('.copy-status').textContent='Kopiert.'}
    catch{draft.focus();draft.select();$('.copy-status').textContent='Text markiert. Du kannst ihn jetzt kopieren.'}
  });
})();
