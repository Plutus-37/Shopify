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
        Castor.tap(t==='dark'?'Mode nuit. Mes lunettes sont prêtes. 🌙':'Retour au jour. Ça pique un peu les yeux, non ?');
      };
    });
  });

  /* ---------- Progression (sauvegardée sur le téléphone) ---------- */
  const STORE='liham-v1';
  const state=Object.assign({flags:{},equip:{},clicks:0,quiz:{}},JSON.parse(localStorage.getItem(STORE)||'{}'));
  const save=()=>localStorage.setItem(STORE,JSON.stringify(state));

  /* ---------- Garde-robe : vêtements dessinés dans le style de Monsieur Liham ---------- */
  const K='stroke="#151515" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const ITEMS=[
    {id:'noeud',name:'Nœud papillon',slot:'neck',vb:[100,56],w:1,oy:.5,unlock:'ln-lecon',how:'Finir la leçon du chapitre 1',
     svg:`<path d="M50 28 L8 6 Q1 28 8 50 Z" fill="#e3262b" ${K}/><path d="M50 28 L92 6 Q99 28 92 50 Z" fill="#e3262b" ${K}/><circle cx="22" cy="20" r="4" fill="#fff"/><circle cx="20" cy="38" r="4" fill="#fff"/><circle cx="78" cy="20" r="4" fill="#fff"/><circle cx="80" cy="38" r="4" fill="#fff"/><rect x="39" y="16" width="22" height="24" rx="6" fill="#b51c20" ${K}/>`},
    {id:'casquette',name:'Casquette de rappeur',slot:'head',vb:[170,90],w:1.15,oy:.86,unlock:'ln-exo',how:'Finir l\'exo 31',
     svg:`<path d="M112 70 Q150 62 166 76 Q140 86 108 80 Z" fill="#1d4fd8" ${K}/><path d="M22 78 Q20 14 80 10 Q138 12 136 78 Z" fill="#2f6bff" ${K}/><path d="M80 10 L80 78" stroke="#151515" stroke-width="3" opacity=".5"/><circle cx="80" cy="12" r="6" fill="#2f6bff" ${K}/><text x="56" y="62" font-family="Arial Black,Impact,sans-serif" font-size="30" font-weight="900" fill="#ffe600" stroke="#151515" stroke-width="2">ln</text>`},
    {id:'lunettes',name:'Lunettes de star',slot:'face',vb:[170,60],w:1.08,oy:.5,unlock:'ln-quiz',how:'Réussir 5 quiz du premier coup',
     svg:`<path d="M6 16 L2 10 M164 16 L168 10" ${K}/><path d="M8 12 H76 Q78 50 44 52 Q8 52 8 12 Z" fill="#111" ${K}/><path d="M94 12 H162 Q162 52 126 52 Q92 50 94 12 Z" fill="#111" ${K}/><path d="M76 18 Q85 10 94 18" fill="none" ${K}/><path d="M20 20 L34 20 M106 20 L120 20" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`},
    {id:'calecon',name:'Caleçon à cœurs',slot:'hips',vb:[160,92],w:1,oy:.35,unlock:'secret',how:'Secret… (il n\'aime pas trop qu\'on le touche)',
     svg:`<path d="M10 10 H150 L146 82 Q118 90 94 82 L80 50 L66 82 Q42 90 14 82 Z" fill="#fff" ${K}/><rect x="8" y="6" width="144" height="16" rx="5" fill="#e3262b" ${K}/>${[[34,44],[66,36],[106,40],[128,62],[30,68],[96,64]].map(([x,y])=>`<path d="M${x} ${y+6} l-8 -8 a5 5 0 0 1 8 -6 a5 5 0 0 1 8 6 Z" fill="#ff48a0" stroke="#151515" stroke-width="2"/>`).join('')}`},
    {id:'toque',name:'Toque de diplômé',slot:'head',vb:[170,100],w:1.15,oy:.8,unlock:'ch2',how:'Finir le chapitre 2',
     svg:`<path d="M40 50 L40 80 Q85 98 130 80 L130 50" fill="#2a2a2a" ${K}/><path d="M85 8 L164 36 L85 64 L6 36 Z" fill="#333" ${K}/><path d="M85 36 L140 46 L142 74" fill="none" stroke="#ffd93d" stroke-width="5"/><circle cx="142" cy="78" r="7" fill="#ffd93d" ${K}/>`},
    {id:'echarpe',name:'Écharpe rayée',slot:'neck',vb:[140,110],w:1.35,oy:.3,unlock:'ch3',how:'Finir le chapitre 3',
     svg:`<path d="M88 40 L110 104 L84 108 L70 46 Z" fill="#e3262b" ${K}/><path d="M8 18 Q70 50 132 18 L132 40 Q70 74 8 40 Z" fill="#e3262b" ${K}/><path d="M30 30 L30 50 M54 38 L54 58 M86 38 L86 58 M110 30 L110 50 M80 70 L102 66 M84 86 L106 82" stroke="#fff" stroke-width="6"/>`},
    {id:'couronne',name:'Couronne du Barrage',slot:'head',vb:[150,90],w:.95,oy:.9,unlock:'ch5',how:'Finir 5 chapitres',
     svg:`<path d="M10 82 L14 24 L44 52 L75 8 L106 52 L136 24 L140 82 Z" fill="#ffcf1a" ${K}/><circle cx="75" cy="60" r="9" fill="#e3262b" ${K}/><circle cx="38" cy="66" r="6" fill="#2f6bff" ${K}/><circle cx="112" cy="66" r="6" fill="#1fb85a" ${K}/>`},
  ];
  // points d'accroche par pose (en % de l'image) : x, y, largeur, rotation
  const ANCH={
    prof:  {dim:[520,478],head:[50,10,44,-3],face:[50,26,40,0],neck:[47,61,22,0],hips:[48,82,44,0]},
    fete:  {dim:[477,520],head:[52,11,44,0],face:[52,28,40,0],neck:[52,62,22,0],hips:[52,84,44,0]},
    fesses:{dim:[477,520],head:[60,9,40,8],face:[63,23,34,6],neck:[57,44,26,8],hips:[52,75,50,0]},
    oups:  {dim:[501,520],head:[59,9,42,0],face:[62,23,38,0],neck:[59,57,22,0],hips:[57,87,44,0]},
  };
  const isUnlocked=it=>!!state.flags[it.unlock];
  function clothesHTML(pose){
    const A=ANCH[pose]||ANCH.prof, [W,H]=A.dim; let s='';
    for(const slot of ['hips','neck','face','head']){
      const it=ITEMS.find(i=>i.id===state.equip[slot]&&isUnlocked(i)); if(!it||!A[slot]) continue;
      const [x,y,w,rot]=A[slot], ww=w*it.w, hh=ww*it.vb[1]/it.vb[0]*W/H;
      s+=`<svg class="cloth" viewBox="0 0 ${it.vb[0]} ${it.vb[1]}" style="left:${x-ww/2}%;top:${y-hh*it.oy}%;width:${ww}%;height:${hh}%;transform:rotate(${rot}deg)">${it.svg}</svg>`;
    }
    return s;
  }
  function lihamHTML(pose,alt){
    const A=ANCH[pose]||ANCH.prof;
    return `<div class="liham" data-pose="${pose}" style="aspect-ratio:${A.dim[0]}/${A.dim[1]}"><img src="${POSES[pose]}" alt="${alt||'Monsieur Liham'}">${clothesHTML(pose)}</div>`;
  }
  function redress(){ document.querySelectorAll('.liham').forEach(l=>{ const p=l.dataset.pose; l.querySelectorAll('.cloth').forEach(c=>c.remove()); l.insertAdjacentHTML('beforeend',clothesHTML(p)); }); }

  /* déblocages */
  function unlock(flag){
    if(state.flags[flag]) return; state.flags[flag]=true; save();
    const news=ITEMS.filter(i=>i.unlock===flag);
    news.forEach((it,k)=>setTimeout(()=>toast(it),k*900+300));
    document.dispatchEvent(new CustomEvent('liham:progress'));
  }
  function toast(it){
    const t=document.createElement('div'); t.className='toast sheet';
    t.innerHTML=`<svg viewBox="0 0 ${it.vb[0]} ${it.vb[1]}">${it.svg}</svg><div><b class="yt sm">Débloqué !</b><br>${it.name}</div><button class="btn small">Habiller</button>`;
    document.body.append(t); requestAnimationFrame(()=>t.classList.add('in'));
    confetti({mode:'point',x:innerWidth/2,y:70,n:60});
    const close=()=>{t.classList.remove('in');setTimeout(()=>t.remove(),500);};
    t.querySelector('button').onclick=()=>{close();openWardrobe(it.id);};
    setTimeout(close,6000);
  }

  /* fenêtre garde-robe */
  function openWardrobe(focus){
    const d=document.createElement('div'); d.className='wardrobe';
    const n=ITEMS.filter(isUnlocked).length;
    d.innerHTML=`<div class="wr-box sheet tape" role="dialog" aria-label="Garde-robe">
      <button class="wr-x" aria-label="Fermer">✕</button>
      <h2><span class="yt">La garde-robe</span></h2>
      <p class="muted" style="margin:0 0 6px">${n} / ${ITEMS.length} vêtements. Touche un vêtement pour l'enfiler (ou l'enlever).</p>
      <div class="wr-stage">${lihamHTML('prof')}</div>
      <div class="wr-grid">${ITEMS.map(it=>{const u=isUnlocked(it),on=state.equip[it.slot]===it.id;
        return `<button class="wr-item ${u?'':'locked'} ${on?'on':''} ${focus===it.id?'focus':''}" data-id="${it.id}" ${u?'':'aria-disabled="true"'}>
          <svg viewBox="0 0 ${it.vb[0]} ${it.vb[1]}">${it.svg}</svg><span>${u?it.name:'🔒 '+it.how}</span></button>`}).join('')}</div>
      <div style="text-align:center;margin-top:10px"><button class="btn ghost small wr-undress">Tout enlever</button></div></div>`;
    document.body.append(d);
    const stage=d.querySelector('.wr-stage .liham');
    const close=()=>{d.classList.add('out');setTimeout(()=>d.remove(),300);};
    d.querySelector('.wr-x').onclick=close; d.onclick=e=>{if(e.target===d)close();};
    d.querySelectorAll('.wr-item').forEach(b=>b.onclick=()=>{
      const it=ITEMS.find(i=>i.id===b.dataset.id);
      if(!isUnlocked(it)){ b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
      state.equip[it.slot]=state.equip[it.slot]===it.id?null:it.id; save();
      d.querySelectorAll('.wr-item').forEach(x=>{const i2=ITEMS.find(i=>i.id===x.dataset.id);x.classList.toggle('on',state.equip[i2.slot]===i2.id);});
      redress(); stage.classList.remove('pop'); void stage.offsetWidth; stage.classList.add('pop');
    });
    d.querySelector('.wr-undress').onclick=()=>{state.equip={};save();d.querySelectorAll('.wr-item').forEach(x=>x.classList.remove('on'));redress();};
  }

  /* ---------- Le lore de Monsieur Liham ---------- */
  const LORE=[
    {t:'Le renvoi',need:null,txt:'Monsieur Liham, castor, 47 ans. Ancien prof à l\'Académie Royale des Castors. Renvoyé le jour où il a écrit $\\ln(-1)$ au tableau devant le Grand Conseil. Depuis, il donne des cours particuliers pour se racheter. Il dit qu\'il s\'en fiche. Il ment.'},
    {t:'La lettre',need:'ln-exo',txt:'Une lettre est arrivée à l\'Académie : « Une élève a résolu 4 inéquations avec des ln sans pleurer. » Le Grand Conseil fronce les sourcils. Monsieur Liham ressort son nœud papillon du placard. Juste au cas où.'},
    {t:'Le rival',need:'ch2',txt:''},
    {t:'Le Grand Barrage',need:'ch3',txt:''},
  ];

  window.Liham={state,save,unlock,ITEMS,LORE,lihamHTML,redress,openWardrobe,isUnlocked,
    flag:f=>!!state.flags[f],
    quizFirstTry(id,ok){ if(id in state.quiz) return; state.quiz[id]=ok; save(); if(Object.values(state.quiz).filter(Boolean).length>=5) unlock('ln-quiz'); }};
  document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.wr-open').forEach(b=>b.onclick=()=>openWardrobe()));

  /* ---------- Monsieur Liham (flottant) ---------- */
  const el=document.createElement('div');
  el.id='castor'; el.className='sticker'; el.setAttribute('role','button'); el.setAttribute('aria-label','Monsieur Liham : clique-moi');
  el.innerHTML=lihamHTML('prof');
  const bubble=document.createElement('div'); bubble.id='bubble'; bubble.className='off'; bubble.setAttribute('aria-live','polite');
  const canvas=document.createElement('canvas'); canvas.id='confetti';
  document.addEventListener('DOMContentLoaded',()=>document.body.append(canvas,el,bubble));
  function setPose(p){ el.innerHTML=lihamHTML(p); }

  let bubbleTimer, poseTimer;
  function anim(cls,ms){ el.classList.remove('tap','wiggle','jump','sigh'); void el.offsetWidth; el.classList.add(cls); setTimeout(()=>el.classList.remove(cls),ms); }
  function pose(p,ms){ clearTimeout(poseTimer); if(el.firstChild.dataset.pose!==p) setPose(p); if(ms) poseTimer=setTimeout(()=>setPose('prof'),ms); }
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
    state.clicks++; save();
    if(state.clicks===7){ confetti({mode:'point',x:60,y:innerHeight-90,n:60}); Castor.wiggle('Bon. Tu as gagné. Mais tu le dis à personne. 😑'); unlock('secret'); return; }
    if(Math.random()<.3){ confetti({mode:'point',x:60,y:innerHeight-90,n:40}); Castor.wiggle('Hé. On touche pas aux fesses du prof. 😑'); return; }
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
    d.innerHTML=`<div class="party-liham sticker">${lihamHTML('fesses','Monsieur Liham danse')}</div><h2><span class="mark y">${title}</span></h2>${sub?`<p>${sub}</p>`:''}<small>(touche pour fermer)</small>`;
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
  const _PEN='<svg class="pen" viewBox="0 0 64 32" aria-hidden="true"><g transform="rotate(-28 32 16)"><rect x="14" y="9" width="40" height="14" rx="4" fill="#ff48a0" stroke="#151515" stroke-width="2"/><rect x="44" y="9" width="12" height="14" rx="3" fill="#2a2a2a" stroke="#151515" stroke-width="2"/><path d="M14 11 L4 14 L4 18 L14 21 Z" fill="#2a2a2a" stroke="#151515" stroke-width="2" stroke-linejoin="round"/><rect x="18" y="12" width="20" height="3" rx="1.5" fill="#fff" opacity=".45"/></g></svg>';
  function highlight(m){
    if(!m||m.classList.contains('on')) return;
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
    window.observeMarks=r=>(r||document).querySelectorAll('.mark:not(.on),.uline:not(.on),.note-arrow:not(.on),.bigarrow:not(.on),.projo:not(.on),.yt:not(.on)').forEach(m=>io.observe(m));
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
