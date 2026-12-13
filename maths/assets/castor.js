/* Moteur commun : thème, castor, bulle, confettis, fête, surligneur, flèches, droite numérique */
(function(){
  const base = document.currentScript.src.replace(/castor\.js.*$/,'');
  const POSES = { prof:'castor', fete:'fete', fesses:'fesses', oups:'oups' };
  for(const k in POSES){ POSES[k]=base+POSES[k]+'.webp'; const i=new Image(); i.src=POSES[k]; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Thème clair / sombre ---------- */
  const root=document.documentElement;
  const saved=localStorage.getItem('theme');
  root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  const ICON={
    light:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    dark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>'
  };
  function setTheme(t,ev){
    const apply=()=>{root.dataset.theme=t;localStorage.setItem('theme',t);document.querySelectorAll('.theme').forEach(b=>b.innerHTML=ICON[t]);};
    if(document.startViewTransition && !reduce && ev){
      const x=ev.clientX, y=ev.clientY, r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
      document.startViewTransition(apply).ready.then(()=>{
        root.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:650,easing:'cubic-bezier(.6,.05,.3,1)',pseudoElement:'::view-transition-new(root)'});
      });
    } else apply();
  }
  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('.theme').forEach(b=>{
      b.innerHTML=ICON[root.dataset.theme];
      b.onclick=e=>{
        const t=root.dataset.theme==='dark'?'light':'dark'; setTheme(t,e);
        Castor.tap(t==='dark'?'Mode nuit activé. Mes lunettes sont prêtes. 🌙':'Retour au jour. Ça pique un peu les yeux, non ?');
      };
    });
  });

  /* ---------- Castor ---------- */
  const el=document.createElement('div');
  el.id='castor'; el.className='sticker'; el.setAttribute('role','button'); el.setAttribute('aria-label','Le castor : clique-moi');
  el.innerHTML='<img alt="Le castor prof" src="'+POSES.prof+'">';
  const bubble=document.createElement('div'); bubble.id='bubble'; bubble.className='off'; bubble.setAttribute('aria-live','polite');
  const canvas=document.createElement('canvas'); canvas.id='confetti';
  document.addEventListener('DOMContentLoaded',()=>document.body.append(canvas,el,bubble));
  const img=()=>el.querySelector('img');

  let bubbleTimer, poseTimer;
  function anim(cls,ms){ el.classList.remove('tap','wiggle','jump','sigh'); void el.offsetWidth; el.classList.add(cls); setTimeout(()=>el.classList.remove(cls),ms); }
  function pose(p,ms){ clearTimeout(poseTimer); img().src=POSES[p]||POSES.prof; if(ms) poseTimer=setTimeout(()=>{img().src=POSES.prof;},ms); }
  function say(text,ms=5000){
    clearTimeout(bubbleTimer);
    bubble.innerHTML=text; bubble.classList.remove('off');
    renderMath(bubble);
    if(ms) bubbleTimer=setTimeout(()=>bubble.classList.add('off'),ms);
  }
  const Castor={
    say,pose,
    tap(t){ pose('prof'); anim('tap',700); if(t) say(t); },
    wiggle(t){ pose('fesses',2800); anim('wiggle',2600); if(t) say(t,3500); },
    jump(t){ pose('fete',2000); anim('jump',1800); if(t) say(t,3500); },
    oups(t){ pose('oups',2200); anim('sigh',1400); if(t) say(t,3800); },
    hide(){ el.classList.add('away'); bubble.classList.add('off'); },
    show(){ el.classList.remove('away'); },
    tips:[],
  };
  let lastTip=-1;
  el.addEventListener('click',()=>{
    if(Math.random()<.3){ confetti({mode:'point',x:60,y:innerHeight-90,n:40}); Castor.wiggle('Hé ! On touche pas aux fesses du prof. 😑'); return; }
    const t=Castor.tips; if(!t.length) return Castor.tap('Je suis là si tu bloques.');
    let i; do{ i=Math.floor(Math.random()*t.length);}while(t.length>1&&i===lastTip); lastTip=i;
    Castor.tap(t[i]);
  });
  bubble.addEventListener('click',()=>bubble.classList.add('off'));
  window.Castor=Castor;

  /* ---------- Confettis (fait maison) ----------
     modes : 'cannons' (des deux côtés), 'rain' (du haut), 'point' (depuis x,y) */
  const COLORS=['#ff48a0','#ffd93d','#e3262b','#2f6bff','#1fb85a','#ff8a3d','#151515','#ffffff'];
  const GLYPHS=['ln','e','∞','π','x','√','≤','eˣ','∫','0','1'];
  let parts=[], running=false, ctx;
  function confetti(o={}){
    if(reduce) return;
    const {mode='cannons',n=150,x=innerWidth/2,y=innerHeight/2}=o;
    ctx=canvas.getContext('2d'); const dpr=devicePixelRatio||1;
    if(canvas.width!==innerWidth*dpr){canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    for(let i=0;i<n;i++){
      let p={w:7+Math.random()*8,h:4+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.35,
        c:COLORS[i%COLORS.length],life:0,wob:Math.random()*6,
        shape:['r','r','r','c','s','scrap','g'][Math.floor(Math.random()*7)]};
      if(p.shape==='g'){p.txt=GLYPHS[Math.floor(Math.random()*GLYPHS.length)];p.c=['#ff48a0','#2f6bff','#e3262b','#151515'][i%4];}
      if(p.shape==='scrap'){p.pts=Array.from({length:5},(_,k)=>{const a=k/5*6.28,rr=5+Math.random()*6;return[Math.cos(a)*rr,Math.sin(a)*rr]});p.c=['#fffefa','#ffe9f3','#fff7cc'][i%3];}
      if(mode==='cannons'){const L=i%2===0;Object.assign(p,{x:L?-10:innerWidth+10,y:innerHeight*(.6+Math.random()*.3),vx:(L?1:-1)*(5+Math.random()*9),vy:-(10+Math.random()*10)});}
      else if(mode==='rain'){Object.assign(p,{x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.6,vx:(Math.random()-.5)*2,vy:2+Math.random()*3});}
      else {const a=Math.random()*6.28,s=4+Math.random()*9;Object.assign(p,{x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-6});}
      parts.push(p);
    }
    if(!running){running=true;requestAnimationFrame(frame);}
  }
  function star(c,r){c.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rr=k%2?r*.45:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.fill();}
  function frame(){
    ctx.clearRect(0,0,innerWidth,innerHeight);
    parts=parts.filter(p=>p.y<innerHeight+40&&p.life<600);
    for(const p of parts){
      p.life++; p.vy+=.25; p.vx*=.985; p.vy=Math.min(p.vy,5.5); p.x+=p.vx+Math.sin(p.life/12+p.wob)*.8; p.y+=p.vy; p.r+=p.vr;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.fillStyle=p.c;
      const flip=Math.abs(Math.cos(p.life/8+p.wob));
      if(p.shape==='c'){ctx.beginPath();ctx.arc(0,0,p.w/2.4,0,7);ctx.fill();}
      else if(p.shape==='s'){ctx.scale(1,flip*.6+.4);star(ctx,p.w*.75);}
      else if(p.shape==='scrap'){ctx.scale(1,flip*.7+.3);ctx.beginPath();p.pts.forEach(([a,b],k)=>k?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=.8;ctx.stroke();}
      else if(p.shape==='g'){ctx.font='700 '+(14+p.w)+'px Caveat, cursive';ctx.textAlign='center';ctx.fillText(p.txt,0,0);}
      else ctx.fillRect(-p.w/2,-p.h/2*flip,p.w,p.h*flip);
      ctx.restore();
    }
    if(parts.length) requestAnimationFrame(frame); else {running=false;ctx.clearRect(0,0,innerWidth,innerHeight);}
  }
  window.confetti=confetti;

  /* ---------- La fête : danse des fesses + confettis ---------- */
  window.party=function({title='Validé !',sub='',big=false}={}){
    const d=document.createElement('div'); d.className='party';
    d.innerHTML=`<img class="sticker" src="${POSES.fesses}" alt="Le castor danse"><h2><span class="mark y">${title}</span></h2>${sub?`<p>${sub}</p>`:''}<small>(touche pour fermer)</small>`;
    document.body.append(d); Castor.hide();
    requestAnimationFrame(()=>{ const m=d.querySelector('.mark'); setTimeout(()=>highlight(m),350); });
    confetti({mode:'cannons',n:big?220:150});
    const t1=setTimeout(()=>confetti({mode:'rain',n:big?200:90}),500);
    const t2=setTimeout(()=>confetti({mode:'cannons',n:big?200:110}),1300);
    const t3=big?setTimeout(()=>confetti({mode:'rain',n:180}),2300):0;
    const close=()=>{clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);clearTimeout(auto);d.classList.add('out');setTimeout(()=>d.remove(),400);Castor.show();};
    const auto=setTimeout(close,big?6500:3600);
    d.onclick=close;
  };

  /* ---------- KaTeX ---------- */
  function renderMath(r){
    if(!window.renderMathInElement) return;
    renderMathInElement(r||document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});
  }
  window.renderMath=renderMath;

  /* ---------- Surligneur qui passe ---------- */
  const PEN='<svg class="pen" viewBox="0 0 64 32" aria-hidden="true"><g transform="rotate(-28 32 16)"><rect x="14" y="9" width="40" height="14" rx="4" fill="#ff48a0" stroke="#151515" stroke-width="2"/><rect x="44" y="9" width="12" height="14" rx="3" fill="#2a2a2a" stroke="#151515" stroke-width="2"/><path d="M14 11 L4 14 L4 18 L14 21 Z" fill="#2a2a2a" stroke="#151515" stroke-width="2" stroke-linejoin="round"/><rect x="18" y="12" width="20" height="3" rx="1.5" fill="#fff" opacity=".45"/></g></svg>';
  function highlight(m){
    if(!m||m.classList.contains('on')) return;
    if(!reduce && m.getClientRects().length<=1){ m.insertAdjacentHTML('beforeend',PEN); const p=m.querySelector('.pen'); setTimeout(()=>p&&p.remove(),1000); }
    m.classList.add('on');
  }
  window.highlight=highlight;

  /* ---------- Flèche rouge + entourage + tampon ---------- */
  window.arrowNote=function(label){
    const d=document.createElement('div'); d.className='note-arrow';
    d.innerHTML=`<span>${label}</span><svg viewBox="0 0 74 44"><path d="M4 6 C 18 36, 44 42, 66 30"/><path class="head" d="M52 22 L67 29 L58 42"/></svg>`;
    return d;
  };
  window.circleIt=function(el){
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('class','circle'); s.setAttribute('viewBox','0 0 200 60'); s.setAttribute('preserveAspectRatio','none');
    s.innerHTML='<path d="M30 8 C 80 -2, 170 2, 192 22 C 206 44, 150 58, 96 57 C 40 56, 4 48, 6 30 C 8 14, 40 6, 70 6"/>';
    el.append(s);
  };

  /* ---------- Observateur : surligneurs, soulignés, flèches ---------- */
  document.addEventListener('DOMContentLoaded',()=>{
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting) return; const t=e.target;
      if(t.classList.contains('mark')) setTimeout(()=>highlight(t),150); else t.classList.add('on');
      io.unobserve(t);
    }),{threshold:.9});
    window.observeMarks=r=>(r||document).querySelectorAll('.mark:not(.on),.uline:not(.on),.note-arrow:not(.on)').forEach(m=>io.observe(m));
    observeMarks(document);
  });

  /* ---------- Droite numérique (schématique) ---------- */
  window.numberLine=function(target,{marks,bands,rows}){
    const W=400,rowH=40,top=22,H=top+rows.length*rowH+30,x0=86,x1=W-10;
    const n=marks.length, xs=marks.map((_,i)=>x0+(x1-x0)*(i+1)/(n+1));
    const X=v=>v===-1?x0:v==='inf'?x1:xs[v];
    let s=`<svg class="nl" viewBox="0 0 ${W} ${H}" role="img" aria-label="droite des réels">`;
    marks.forEach((m,i)=>{s+=`<line x1="${xs[i]}" y1="14" x2="${xs[i]}" y2="${H-24}" style="stroke:var(--muted)" stroke-dasharray="3 4" opacity=".5"/>`;
      s+=`<text x="${xs[i]}" y="${H-6}" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">${m.label}</text>`;});
    rows.forEach((r,j)=>{const y=top+j*rowH+12;
      s+=`<text x="0" y="${y+5}" font-size="13" style="fill:var(--muted)">${r}</text>`;
      s+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" style="stroke:var(--line)" stroke-width="2"/>`;});
    bands.forEach(b=>{const y=top+b.row*rowH+12,a=X(b.from),c=X(b.to),col=b.sol?'var(--red)':'currentColor';
      s+=`<line class="band b${b.row+1}" x1="${a}" y1="${y}" x2="${c}" y2="${y}" style="stroke:${col}" stroke-width="7"/>`;
      if(b.sol) s+=`<line class="band b${b.row+1}" x1="${a}" y1="${y}" x2="${c}" y2="${y}" style="stroke:var(--hl)" stroke-width="18"/>`;
      const br=(x,closed,left)=>{ if(x===x0||x===x1) return '';
        const d=(closed?(left?1:-1):(left?-1:1))*6;
        return `<path d="M${x+d} ${y-11} L${x} ${y-11} L${x} ${y+11} L${x+d} ${y+11}" fill="none" style="stroke:${col}" stroke-width="3"/>`;};
      s+=br(a,b.fc,true)+br(c,b.tc,false);
    });
    (typeof target==='string'?document.querySelector(target):target).innerHTML=s+'</svg>';
  };
})();
