(() => {
  'use strict';
  const about = document.querySelector('#about');
  document.querySelector('.about-open').addEventListener('click',()=>about.showModal());
  about.addEventListener('click',e=>{
    if(e.target!==about)return;
    const rect=about.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)about.close();
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches)return;
  if('IntersectionObserver' in window){
    const once = new IntersectionObserver(records=>records.forEach(record=>{
      if(!record.isIntersecting)return;
      record.target.classList.add('in');
      once.unobserve(record.target);
    }), {threshold:.065});
    const targets=document.querySelectorAll('.section>.eyebrow,.section>h2,.scene,.process-intro>*,.faq>div,.contact-copy,#anfrage');
    targets.forEach(el=>{
      if(el.classList.contains('scene')&&innerWidth>760){
        el.style.setProperty('--delay',Array.from(el.parentElement.children).indexOf(el)*95+'ms');
      }
      el.classList.add('rising');
      once.observe(el);
    });
  }

  // Sample the painted letter shapes once per layout. Each spark keeps its
  // original coordinates when the scroll direction changes.
  const stage=document.querySelector('.stage'), hero=document.querySelector('#start');
  const dust=document.createElement('canvas');
  dust.id='dust';
  dust.setAttribute('aria-hidden','true');
  stage.append(dust);
  const c=dust.getContext('2d');
  if(!c)return;
  let points=[],length=0,w=0,h=0,raf=0,painted=false;
  function sample(){
    w=stage.clientWidth;h=stage.clientHeight;length=hero.offsetHeight-h;
    if(!w||!h||length<=0)return;
    const dpr=Math.min(devicePixelRatio||1,1.35);
    dust.width=Math.round(w*dpr);dust.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    const mask=document.createElement('canvas');
    const ink=mask.getContext('2d',{willReadFrequently:true});
    const words=stage.querySelectorAll('h1 span,h1 em');
    const headline=stage.querySelector('h1'),intro=stage.querySelector('.intro');
    points=[];
    let seed=5942;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    for(const word of words){
      const size=parseFloat(getComputedStyle(word).fontSize);
      const left=intro.offsetLeft+headline.offsetLeft+word.offsetLeft;
      const top=intro.offsetTop+headline.offsetTop+word.offsetTop;
      mask.width=word.offsetWidth+10;mask.height=Math.ceil(size*1.2);
      ink.font='800 '+size+'px Barlow, sans-serif';
      ink.letterSpacing=getComputedStyle(word).letterSpacing;
      ink.fillText(word.textContent.toUpperCase(),0,size);
      const px=ink.getImageData(0,0,mask.width,mask.height).data;
      const step=Math.max(2.4,size/31);
      for(let y=1;y<mask.height;y+=step){
        for(let x=1;x<mask.width;x+=step){
          if(px[(Math.floor(y)*mask.width+Math.floor(x))*4+3]<120 || random()<.45)continue;
          points.push({x:left+x,y:top+y-size*.165,vx:(random()-.21)*w*.36,vy:(.16+random()*.43)*h,
            phase:random()*7,r:.7+random()*1.7,start:random()*.16+.17*x/mask.width,hot:random()});
        }
      }
    }
    draw();
  }
  function draw(){
    raf=0;
    const p=(scrollY/length-.013)/.175;
    if(!Number.isFinite(p)||p<=0||p>=1||reduced.matches){
      if(painted)c.clearRect(0,0,w,h);
      painted=false;
      return;
    }
    if(!points.length)return;
    c.clearRect(0,0,w,h);painted=true;
    for(const pt of points){
      let t=(p-pt.start)/(1-pt.start);
      if(t<0||t>1)continue;
      c.globalAlpha=Math.min(1,t*5.2)*(1-t)**1.5;
      c.fillStyle=pt.hot>.78?'#fff0c1':pt.hot>.4?'#ff8b38':'#ff4216';
      const x=pt.x+pt.vx*t*t+Math.sin(pt.phase+t*7)*t*19;
      const y=pt.y-pt.vy*t*t+Math.cos(pt.phase+t*6)*t*26;
      c.fillRect(x,y,pt.r,pt.r*(1+t*1.2));
    }
    c.globalAlpha=1;
  }
  const schedule=()=>{if(!raf&&(painted||scrollY<length*.21))raf=requestAnimationFrame(draw)};
  document.fonts?.ready.then(sample);
  window.addEventListener('scroll',schedule,{passive:true});
  if('ResizeObserver' in window)new ResizeObserver(sample).observe(stage);
  else window.addEventListener('resize',sample);
  reduced.addEventListener('change',draw);
})();
