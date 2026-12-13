/* Moteur commun : castor, bulle, confettis, droite numérique, maths */
(function(){
  const base = document.currentScript.src.replace(/castor\.js.*$/,'');
  const POSES = { prof: base+'castor.webp', fete: base+'fete.webp', fesses: base+'fesses.webp' };
  Object.values(POSES).forEach(s=>{const i=new Image();i.src=s;});

  /* ---------- Castor ---------- */
  const el = document.createElement('div');
  el.id='castor'; el.setAttribute('role','button'); el.setAttribute('aria-label','Castor : clique-moi');
  el.innerHTML='<img alt="Le castor prof" src="'+POSES.prof+'">';
  const bubble = document.createElement('div'); bubble.id='bubble'; bubble.className='off'; bubble.setAttribute('aria-live','polite');
  const canvas = document.createElement('canvas'); canvas.id='confetti';
  document.addEventListener('DOMContentLoaded',()=>{document.body.append(canvas,el,bubble);});
  const img = ()=>el.querySelector('img');

  let bubbleTimer, poseTimer;
  function anim(cls,ms){ el.classList.remove('tap','wiggle','jump'); void el.offsetWidth; el.classList.add(cls); setTimeout(()=>el.classList.remove(cls),ms); }
  function pose(p,ms){ clearTimeout(poseTimer); img().src=POSES[p]||POSES.prof; if(ms) poseTimer=setTimeout(()=>{img().src=POSES.prof;},ms); }
  function say(text,ms=5200){
    clearTimeout(bubbleTimer);
    bubble.innerHTML=text; bubble.classList.remove('off');
    if(window.renderMathInElement) renderMath(bubble);
    if(ms) bubbleTimer=setTimeout(()=>bubble.classList.add('off'),ms);
  }
  const Castor = {
    say, pose,
    tap(text){ pose('prof'); anim('tap',700); if(text) say(text); },
    wiggle(text){ pose('fesses',2600); anim('wiggle',2300); if(text) say(text,3500); },
    jump(text){ pose('fete',2000); anim('jump',1800); if(text) say(text,3500); },
    celebrate(text){ confetti(); this.wiggle(text); },
    tips: [],
  };
  let lastTip=-1;
  el.addEventListener('click',()=>{
    if(Math.random()<.35){ Castor.wiggle('Hé ! On touche pas aux fesses du prof. 😤'); return; }
    const t=Castor.tips; if(!t.length) return Castor.tap('Je suis là si tu bloques !');
    let i; do{ i=Math.floor(Math.random()*t.length);}while(t.length>1&&i===lastTip); lastTip=i;
    Castor.tap(t[i]);
  });
  bubble.addEventListener('click',()=>bubble.classList.add('off'));
  window.Castor = Castor;

  /* ---------- Confettis (fait maison) ---------- */
  function confetti(n=140){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx=canvas.getContext('2d'), dpr=window.devicePixelRatio||1;
    canvas.width=innerWidth*dpr; canvas.height=innerHeight*dpr; ctx.scale(dpr,dpr);
    const colors=['#141414','#a8551b','#ffd23f','#2457c5','#e4572e','#1b7a36','#f7a8c4'];
    const P=[];
    for(let i=0;i<n;i++){
      const fromLeft=i%2===0;
      P.push({x:fromLeft?-10:innerWidth+10,y:innerHeight*.75,
        vx:(fromLeft?1:-1)*(4+Math.random()*7),vy:-(9+Math.random()*9),
        w:6+Math.random()*7,h:4+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.4,
        c:colors[i%colors.length],shape:Math.random()<.25?'c':'r'});
    }
    const t0=performance.now();
    (function frame(t){
      ctx.clearRect(0,0,innerWidth,innerHeight);
      let alive=false;
      for(const p of P){
        p.vy+=.28; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr;
        if(p.y<innerHeight+20) alive=true;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.fillStyle=p.c;
        if(p.shape==='c'){ctx.beginPath();ctx.arc(0,0,p.w/2.4,0,7);ctx.fill();}
        else ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));
        ctx.restore();
      }
      if(alive && t-t0<6000) requestAnimationFrame(frame); else ctx.clearRect(0,0,innerWidth,innerHeight);
    })(t0);
  }
  window.confetti=confetti;

  /* ---------- KaTeX ---------- */
  function renderMath(root){
    if(!window.renderMathInElement) return;
    renderMathInElement(root||document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});
  }
  window.renderMath=renderMath;

  /* ---------- Droite numérique (schématique) ----------
     marks: [{label:'-1/5'}...] dans l'ordre ; bands: [{row, from, to, fc, tc, color, label}]
     from/to = index de repère, ou -1 (−∞) / 'inf' (+∞). fc/tc = crochet fermé ? */
  window.numberLine=function(target,{marks,bands,rows}){
    const W=400, rowH=40, top=22, H=top+rows.length*rowH+30, x0=86, x1=W-10;
    const n=marks.length, xs=marks.map((_,i)=>x0+(x1-x0)*(i+1)/(n+1));
    const X=v=>v===-1?x0:v==='inf'?x1:xs[v];
    let s=`<svg class="nl" viewBox="0 0 ${W} ${H}" role="img" aria-label="droite des réels">`;
    marks.forEach((m,i)=>{s+=`<line x1="${xs[i]}" y1="14" x2="${xs[i]}" y2="${H-24}" stroke="#ccc" stroke-dasharray="3 4"/>`;
      s+=`<text x="${xs[i]}" y="${H-6}" text-anchor="middle" font-size="14" font-weight="700">${m.label}</text>`;});
    rows.forEach((r,j)=>{const y=top+j*rowH+12;
      s+=`<text x="0" y="${y+5}" font-size="13" fill="#555">${r}</text>`;
      s+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#ddd" stroke-width="2"/>`;});
    bands.forEach((b,k)=>{const y=top+b.row*rowH+12, a=X(b.from), c=X(b.to), col=b.color||'#141414';
      s+=`<line class="band b${b.row+1}" x1="${a}" y1="${y}" x2="${c}" y2="${y}" stroke="${col}" stroke-width="7" stroke-linecap="butt"/>`;
      const br=(x,closed,left)=>{ if(x===x0||x===x1) return '';
        const d=(closed?(left?1:-1):(left?-1:1))*6;
        return `<path d="M${x+d} ${y-11} L${x} ${y-11} L${x} ${y+11} L${x+d} ${y+11}" fill="none" stroke="${col}" stroke-width="3"/>`;};
      s+=br(a,b.fc,true)+br(c,b.tc,false);
    });
    s+='</svg>';
    (typeof target==='string'?document.querySelector(target):target).innerHTML=s;
  };

  /* ---------- Surligneur au scroll ---------- */
  document.addEventListener('DOMContentLoaded',()=>{
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);}}),{threshold:.8});
    document.querySelectorAll('.mark').forEach(m=>io.observe(m));
    window.observeMarks=root=>root.querySelectorAll('.mark:not(.on)').forEach(m=>io.observe(m));
  });
})();
