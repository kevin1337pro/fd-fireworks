/* Every point along a trail is a function of show time. This lets the user
   scrub backwards without re-simulating frames or waiting on a video seek. */
(() => {
  const TAU = Math.PI*2;
  const clamp = n => Math.max(0,Math.min(1,n));
  function random(seed) {
    return () => {seed = Math.imul(1664525, seed) + 1013904223 | 0;return (seed>>>0)/4294967296};
  }
  const palettes = [
    ['255,86,20', '255,150,44', '255,231,151'],
    ['255,142,48','255,206,125','255,246,209'],
    ['224,64,229','255,110,193','255,219,251'],
    ['61,126,255','115,188,255','217,248,255'],
    ['253,37,42','254,93,42','255,201,146'],
    ['10,229,173','79,255,214','212,255,251'],
    ['152,187,238','223,237,255','255,255,255']
  ];
  function sprite(rgb, soft) {
    const im = document.createElement('canvas'), s = soft ? 128 : 48;
    im.width = im.height = s;
    const c=im.getContext('2d'),g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
    for(const [p,a] of (soft ? [[0,1],[.2,.65],[.55,.18],[1,0]] : [[0,1],[.09,1],[.20,.54],[.38,.22],[.63,.045],[1,0]])){
      g.addColorStop(p,'rgba('+((p<.1&&!soft)?'255,253,214':rgb)+','+a+')');
    }
    c.fillStyle=g;c.fillRect(0,0,s,s);return im;
  }
  const colors = palettes.map(([dark,mid,tip])=>({
    base:'rgb('+dark+')', color:'rgb('+mid+')', white:'rgb('+tip+')',
    star:sprite(dark,false), point:sprite(tip,false), glow:sprite(dark,true)
  }));
  function shell(time,x,y,r,color,type='peony',lead=.8,seed=1) {
    const rand=random(seed*23573+451), stars=[], will=type==='willow', palm=type==='palm', ring=type==='ring';
    const count=Math.floor((palm?72:ring?130:will?170:200)*Math.min(1.3, .46+r*1.72));
    const duration=will?3.5:palm?2.45:ring?1.95:2.55;
    const wobble=rand()*TAU;
    for(let i=0;i<count;i++){
      const core=i%7===0;
      const a=i*2.39996323+rand()*.07+wobble;
      const z=rand()*2-1;
      const spread=ring?1:Math.sqrt(1-z*z);
      const v=(core?(.25+rand()*.25):(ring?.97+rand()*.03:spread*(.79+rand()*.27)))*(1+z*.10);
      let dx=Math.cos(a)*v,dy=Math.sin(a)*v;
      if(palm){
        const angle=(i%10)*TAU/10+rand()*.052+wobble;
        dx=Math.cos(angle)*(.73+.28*rand());dy=Math.sin(angle)*(.73+.28*rand());
      }
      stars.push({dx,dy,depth:1+.16*z,drift:(rand()-.36)*.034,life:duration*(.55+rand()*.53)*(core?.7:1),
        power:.48+rand()*.52,phase:rand()*8,scale:.51+rand()*.93,core,white:rand()<.16,swirl:rand()-.5});
    }
    const tail=will?.99:palm?.67:ring?.19:.39;
    const weight=will?.36:palm?.245:.195;
    return {time,x,y,r,color,type,lead,stars,will,palm,ring,tail,weight,life:duration*1.09,
      launchX:x+(rand()-.5)*.11,wiggle:(rand()-.5)*.035,phase:rand()*12};
  }
  // Seconds, horizontal and vertical centre, radius, palette, pattern, rise time.
  const cues=[
    [1.32,.42,.33,.32,1,'willow',1.18],
    [1.82,.70,.46,.20,0,'palm',.93],
    [2.12,.24,.52,.18,0,'palm',.89],
    [2.86,.59,.32,.38,1,'willow',1.04],
    [3.8,.33,.47,.25,1,'peony',.8],
    [4.23,.75,.49,.18,2,'ring',.91],
    [4.56,.54,.24,.30,2,'peony',1.03],
    [5.14,.20,.37,.22,3,'peony',.94],
    [5.31,.8,.41,.26,3,'peony',.91],
    [5.94,.39,.46,.21,2,'ring',.78],
    [6.43,.57,.33,.35,3,'peony',.98],
    [6.97,.27,.39,.24,1,'palm',.9],
    [7.28,.73,.32,.31,1,'palm',.79],
    [7.8,.49,.3,.34,4,'peony',.88],
    [8.44,.15,.55,.16,0,'palm',.82],
    [8.53,.85,.55,.16,0,'palm',.78],
    [8.72,.29,.45,.22,0,'peony',.8],
    [8.83,.71,.45,.22,0,'peony',.87],
    [9.18,.5,.28,.37,1,'willow',1.04],
    [9.81,.16,.28,.22,1,'willow',.74],
    [9.91,.84,.28,.22,1,'willow',.76],
    [10.26,.36,.44,.28,0,'willow',.79],
    [10.34,.64,.44,.28,0,'willow',.8],
    [10.87,.5,.24,.42,1,'willow',1],
    [11.09,.24,.54,.16,1,'palm',.7],
    [11.16,.76,.54,.16,1,'palm',.7]
  ];
  const show=cues.map((a,i)=>shell(...a,i+1));

  // Sample the outline by arc length. Equal angular steps would leave dark
  // gaps along the sides and a bright knot at the cleft of the heart.
  const heart = [];
  let heartLength=0;
  for(let i=0;i<=256;i++){
    const a=TAU*i/256, x=Math.sin(a)**3;
    const y=(-13*Math.cos(a)+5*Math.cos(a*2)+2*Math.cos(a*3)+Math.cos(a*4)-2)/16;
    if(i)heartLength+=Math.hypot(x-heart[i-1].x,y-heart[i-1].y);
    heart.push({x,y,length:heartLength});
  }
  function studioShell(time,x,y,r,color,type,lead,seed){
    const s=shell(time,x,y,r,color,type,lead,seed);
    const rand=random(seed*32479+521);
    if(type==='peony'){
      s.tail=.51;
    }else if(s.palm){
      // Separate plumes launch upwards, then fall in broad parallel arcs.
      s.tail=1.06;
      s.weight=.53;
      for(let i=0;i<s.stars.length;i++){
        const a=s.stars[i], angle=(i%9-4)*.37+.07*(rand()-.5);
        const speed=.84+rand()*.21;
        a.dx=Math.sin(angle)*speed;
        a.dy=-Math.cos(angle)*speed;
        a.depth=.84+rand()*.22;
      }
    }else if(type==='heart'||type==='spiral'||s.ring){
      s.outline=true;
      s.spin=type==='spiral';
      s.weight=.105;
      s.tail=s.spin?.16:.099;
      s.life=2.36;
      const count=s.stars.length;
      let k=1;
      for(let i=0;i<count;i++){
        const a=s.stars[i], u=(i+rand()*.56)/count;
        const radius=.975+rand()*.05;
        if(type==='heart'){
          const d=u*heartLength;
          while(heart[k].length<d) k++;
          const p=heart[k-1], q=heart[k], f=(d-p.length)/(q.length-p.length);
          a.dx=(p.x+f*(q.x-p.x))*radius;
          a.dy=(p.y+f*(q.y-p.y))*radius;
        }else{
          const arm=s.spin?Math.sqrt(u):1;
          const angle=s.spin?i%3*TAU/3-3.85*arm+s.phase:u*TAU;
          a.dx=Math.cos(angle)*arm*radius;
          a.dy=Math.sin(angle)*arm*radius;
        }
        if(s.spin)a.power*=.76+.15*u;
        a.core=false;
        a.life=s.life*(.73+.27*rand());
        a.depth=.95+rand()*.10;
        a.drift*=.48;
      }
    }
    return s;
  }
  const randomDot=random(5843);
  const cinders=Array.from({length:138},()=>({
    x:randomDot(), y:randomDot(), r:randomDot()**3, a:randomDot(),phase:randomDot()*TAU,v:.012+randomDot()*.046
  }));
  const shimmer=Array.from({length:152},()=>[randomDot(),randomDot(),randomDot(),randomDot()]);
  const ripples=Array.from({length:74},()=>[randomDot()-.5,randomDot(),randomDot(),randomDot()]);
  const air = t=>1-Math.exp(-1.97*t);
  const drop = (t,g)=>g*t*t/(1+.43*t);
  const water=.887;
  window.createSky = function(canvas) {
    const ctx=canvas.getContext('2d');
    let W=1,H=1,unit=1,waterY,small,last=0,live=[],idx=483,photo=[],timeline=show;
    function setCues(list){
      timeline=list.map(([t,x,y,r,color,type,lead,seed],i)=>
        studioShell(t,x,y,r,color,type,lead,seed??i+1));
      live=[];
      last=0;
    }
    const resize=()=>{
      W=canvas.clientWidth;H=canvas.clientHeight;
      small=W<720;
      const density=Math.min(window.devicePixelRatio || 1, small?2:1.55,Math.sqrt(3050000/(W*H)));
      canvas.width=Math.round(W*density);canvas.height=Math.round(H*density);
      ctx.setTransform(density,0,0,density,0,0);
      ctx.lineCap='round';ctx.lineJoin='round';
      unit=Math.min(H,W*1.22);
      waterY=H*water+(water-.72)*Math.max(0,W/(1672/941)-H);
      const port=small && W<=600 && W<=H;
      const ht=H*(port?.74:1),fw=Math.max(W,ht*1672/941),fh=fw*941/1672;
      photo=[[.786,.369,.315],[.490,.587,.113],[.532,.686,.1],[.825,.624,.09],[.58,.71,.075]]
        .map(([x,y,r])=>[x*fw+(W-fw)*(port?.88:W<=H?.80:.67),y*fh+(ht-fh)*.72,r*fh]);
    };
    function light(im,x,y,r,alpha,ry=r){
      if(alpha<.005 || r<.25) return;
      ctx.globalAlpha=Math.min(1,alpha);
      ctx.drawImage(im,x-r,y-ry,r*2,ry*2);
    }
    function ambient(clock,amount) {
      for(let i=0;i<cinders.length;i++){
        const d=cinders[i];
        let fy=(d.y+clock*d.v)%1;
        const x=(d.x+.015*Math.sin(clock*.83+d.phase)+fy*(.05+d.a*.06))*W;
        const y=(1-fy)*H;
        const alpha=amount*Math.min(1,fy*15,(1-fy)*10)*(.4+.6*Math.sin(clock*1.8+d.phase)**2);
        light(colors[0].star,x,y,(1.9+d.r*5)*Math.min(1.4,unit/700+.28),alpha*(d.a+.22));
        if(d.r>.8)light(colors[0].glow,x,y,16,alpha*.15);
      }
    }
    function glints(clock,amount){
      for(const [x,y,r] of photo){
        light(colors[0].glow,x,y,r*.54,amount*(.12+.05*Math.sin(clock*3+x)));
        light(colors[1].star,x,y,r*.11,amount*(.66+.23*Math.sin(clock*4+y)));
      }
      for(let i=0;i<shimmer.length;i++){
        const [angle,spd,dist,offset]=shimmer[i], cycle=(clock*(.19+.23*spd)+offset)%1;
        const [x,y,r]=photo[i%4===0 ? (1+i%3) : 0];
        const radius=r*(.55+dist*.75)*air(cycle*1.7);
        light(colors[1].point,x+radius*Math.cos(angle*TAU),y+radius*Math.sin(angle*TAU)+cycle*cycle*r*.44,
          1.8+spd*3.5,amount*Math.sin(Math.PI*cycle)*(.34+.68*Math.sin(clock*5+offset*12)**2));
      }
    }
    function reflection(x,r,c,alpha,t){
      if(waterY>=H) return;
      const dy=H-waterY;
      light(c.glow,x,waterY+dy*.31,r,alpha*(timeline===show?.15:.31),dy*.89);
      ctx.fillStyle=c.color;
      for(const [u,v,k,f] of ripples){
        const a=alpha*(1-v*.7)*(1-Math.abs(u)*1.76)*(.55+.4*Math.sin(f*12+t*3));
        ctx.globalAlpha=clamp(a*.68);
        ctx.fillRect(x+u*r*(.4+v)+4*Math.sin(t*2+12*k),waterY+dy*v,(.01+.1*f)*r,.4+k*1.6);
      }
    }
    function rise(s,t,x,y){
      const p=clamp((t+s.lead)/s.lead), sx=W*s.launchX, d=waterY-y, w=s.wiggle*W;
      const dx=x-sx, py=q=>waterY-d*(1.46*q-.46*q*q), px=q=>sx+dx*q+w*Math.sin(q*Math.PI);
      const c=colors[1], fade=clamp(1-t/.43);
      for(let j=0;j<52;j++){
        const q=p-j*.009;
        if(q<=0) break;
        const k=1-j/52;
        const offset=Math.sin(j*23+s.phase)*j*.13;
        const cy=py(q)+Math.min(.4,Math.max(0,t))*j;
        light(c.star,px(q)+offset,cy,1.5+3*k,fade*k*.9);
      }
      ctx.strokeStyle=c.white;
      for(let i=0;i<10;i++){
        const q=p-.018*i;
        if(q<0)break;
        ctx.globalAlpha=(1-i*.1)*fade;
        ctx.lineWidth=(1.1-.08*i)*Math.max(.85,unit/700);
        const j=Math.max(0,q-.019);
        ctx.beginPath();ctx.moveTo(px(q),py(q));ctx.lineTo(px(j),py(j));ctx.stroke();
      }
      light(c.glow,px(p),py(p),24,fade*.33);
      light(c.point,px(p),py(p),10,fade);
      light(colors[0].glow,sx,waterY,unit*.1,fade*(1-p)*.67);
    }
    function drawShell(s,t,clock,alpha=1){
      if(t< -s.lead || t>s.life) return;
      const studio=timeline!==show;
      // Leave space for the top tools on a short stage. On a tall phone,
      // scale the display to the width so the flanking shells remain visible.
      // Manually placed shots must always land at the pointer position.
      const arranged=studio && s.start===undefined;
      const inset=arranged?Math.min(46,Math.max(0,(420-H)*.255)):0;
      const x=s.x*W, y=inset+s.y*(H-inset);
      const r=s.r*(arranged?Math.min(H-inset,W*.87):unit),c=colors[s.color];
      if(t<.43)rise(s,t,x,y);
      if(t<0)return;
      const bloom=clamp(1-t/s.life), burst=Math.exp(-8*t);
      const expand=air(t), {weight,tail}=s;
      light(c.glow,x,y+r*.24*t,r*(1.52+.25*t),(.18*bloom+.50*burst)*alpha);
      light(c.glow,x,y,r*(.28+expand*.68),(.48*bloom*bloom+.29*burst)*alpha);
      light(c.point,x,y,r*(.15+.51*burst),(.5*bloom+.5*burst)*alpha);
      if(studio){
        light(c.glow,x,y+r*.25,r*2.15,bloom*.10*alpha);
        light(c.glow,x,waterY-r*.08,r*.97,(bloom*.095+burst*.1)*alpha,r*.32);
      }
      reflection(x,r*.92,c,(bloom*.6+burst*.26)*alpha,clock);
      if(t<.014)return;
      const grav=drop(t,weight);
      const skip=small && s.r<.29 && !s.palm && !s.outline ? 2:1;
      const size=studio?Math.min(1.34,.5+unit/1370):Math.min(1.4,unit/775);
      // Each spiral arm turns as it expands. Rotate the trail too so its
      // curved streaks stay tangent to the pinwheel in either seek direction.
      const cos=s.spin?Math.cos(1.6*t):1, sin=s.spin?Math.sin(1.6*t):0;
      for(let i=0;i<s.stars.length;i+=skip){
        const a=s.stars[i];
        if(t>a.life)continue;
        const m=clamp((a.life-t)*1.6),strength=alpha*a.power*m;
        const ax=r*(a.dx*cos-a.dy*sin),ay=r*(a.dy*cos+a.dx*sin),g=r*a.depth;
        const hx=x+ax*expand+r*t*a.drift, hy=y+ay*expand+g*grav;
        if(hx<-r*.3||hx>W+r*.3||hy<-r*.25||hy>waterY)continue;
        const sparkle=(.55+.45*Math.sin(6.7*clock+a.phase*14.23+t*5.3)**2);
        const start=Math.max(0,t-tail*(.5+.52*a.scale)),mid=(start+t)*.5;
        const E=air(start),M=air(mid);
        let tx=x+ax*E+r*start*a.drift, ty=y+ay*E+g*drop(start,weight);
        let mx=x+ax*M+r*mid*a.drift, my=y+ay*M+g*drop(mid,weight);
        if(s.spin){
          const angle=(start-t)*1.6;
          const u=Math.cos(angle)-1,v=Math.sin(angle),p=Math.cos(angle/2)-1,q=Math.sin(angle/2);
          tx+=(ax*u-ay*v)*E;ty+=(ay*u+ax*v)*E;
          mx+=(ax*p-ay*q)*M;my+=(ay*p+ax*q)*M;
        }
        const cx=2*mx-(tx+hx)*.5,cy=2*my-(ty+hy)*.5;
        const line=Math.max(studio?.57:.48,size*a.scale);
        // Wide halo and fine incandescent path share the same ballistic curve.
        ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo(cx,cy,hx,hy);
        if(i%3===0 || s.outline){
          ctx.strokeStyle=c.base;ctx.globalAlpha=strength*(studio?.24:.14);ctx.lineWidth=line*3.4;ctx.stroke();
        }
        ctx.strokeStyle=a.white||a.core?c.white:c.color;
        ctx.globalAlpha=strength*(.22+.61*sparkle)*(1-.32*expand);
        ctx.lineWidth=line*.87;ctx.stroke();
        if(s.will||s.palm||i%3===0){
          const n=s.will?(small?4:6):3;
          for(let j=1;j<=n;j++){
            const l=(j+.26*Math.sin(j*33+a.phase*7.6))/n,k=1-l;
            const px=tx*l*l+2*cx*k*l+hx*k*k+a.swirl*l*4,py=ty*l*l+2*cy*k*l+hy*k*k+l*l*6*a.swirl;
            const blink=.17+.83*Math.sin(clock*5+j*3.31+a.phase*13)**2;
            light(a.white?c.point:c.star,px,py,(1.6+1.9*k)*line,strength*(1-.68*l)*blink);
          }
        }
        const radius=((studio?5.25:3.8)+1.8*sparkle)*line;
        if(studio && i%5===0)light(c.glow,hx,hy,radius*2,strength*.19*sparkle);
        light(a.core||a.white?c.point:c.star,hx,hy,radius,strength*(.47+.7*sparkle));
        if(a.power>.62){
          ctx.fillStyle=c.white;ctx.globalAlpha=strength*sparkle;
          ctx.fillRect(hx-line*.55,hy-line*.55,line*1.1,line*1.1);
        }
      }
    }
    function shoot(x,y,now,color,type,silent=false){
      if(live.length>7 || (live.length && now-live.at(-1).start<.12))return;
      idx++;
      const make=timeline===show?shell:studioShell;
      const s=make(now+.52,clamp(x),Math.min(.76,Math.max(.09,y)),.22+Math.random()*.11,color ?? [1,0,2,1,3][idx%5],
        type ?? ['willow','peony','ring','palm'][idx%4],.52,idx);
      s.start=now; s.heard=silent; live.push(s);
      if(!silent)window.pyroSound.launch(x*2-1);
    }
    function paint(time,clock,cover,muted,rest=false){
      ctx.clearRect(0,0,W,H);
      ctx.globalCompositeOperation='lighter';
      if(!rest){
        if(cover>.04)glints(clock,cover);
        ambient(clock,.26+cover*.61);
      }
      if(time>.001 || timeline!==show) {
        for(const s of timeline) {
          if(!muted && time>last && time-last<.51){
            const launch=s.time-s.lead;
            if((last<launch||(timeline!==show && last===0)) && time>=launch)window.pyroSound.launch(s.x*2-1);
            if(last<s.time && time>=s.time)window.pyroSound.burst(s.x*2-1,Math.min(1,s.r*2.7));
          }
          drawShell(s,time-s.time,timeline===show?clock:time);
        }
      }
      last=time;
      if(live.length) {
        live=live.filter(s=>clock<s.time+s.life);
        for(const s of live){
          if(!s.heard&&clock>=s.time){s.heard=true;window.pyroSound.burst(s.x*2-1,.83)}
          drawShell(s,clock-s.time,clock);
        }
      }
      ctx.globalAlpha=1;
      return live.length>0;
    }
    resize(); return {resize,paint,shoot,setCues,reset(){live=[]}};
  };
})();
