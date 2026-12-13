(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

Castor.tips=[
  'La recette : domaine → isoler → déguiser → enlever.',
  'ln ne mange que du strictement positif. Jamais 0, jamais négatif.',
  '$0=\\ln 1$ et $1=\\ln e$. Le déguisement préféré du castor.',
  '$e^x$ est TOUJOURS positif. Ça débloque plein d\'exos.',
  'ln et exp sont croissantes : le signe ne se retourne jamais.',
  'On ne multiplie jamais par $(x-2)$ dans une inéquation. Tableau de signes !',
];

/* ---------- Onglets ---------- */
function show(view, scroll=true){
  $$('.view').forEach(v=>v.hidden=v.id!==view);
  $$('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.view===view));
  history.replaceState(null,'','#'+view);
  if(scroll) scrollTo({top:0,behavior:'smooth'});
  if(view==='exo'){ Castor.jump('C\'est parti pour l\'exo ! Commence par la a). Réfléchis avant de cliquer 😉'); }
  else { Castor.tap(slides[cur].dataset.say); }
  observeMarks(document);
}
$$('.tab').forEach(t=>t.onclick=()=>show(t.dataset.view));
$$('[data-goto]').forEach(b=>b.onclick=()=>show(b.dataset.goto));

/* ---------- Courbes ln / exp ---------- */
function curves(el){
  const S=34, ox=4*S, oy=5*S, W=11*S, H=9*S;
  const P=(f,a,b)=>{let d='';for(let i=0;i<=200;i++){const x=a+(b-a)*i/200,y=f(x);if(!isFinite(y))continue;
    const Y=Math.max(-1,Math.min(H+1,oy-y*S));d+=(d?'L':'M')+(ox+x*S).toFixed(1)+' '+Y.toFixed(1);}return d;};
  let s=`<svg viewBox="0 0 ${W} ${H}">`;
  for(let i=-4;i<=7;i++) s+=`<line x1="${ox+i*S}" y1="0" x2="${ox+i*S}" y2="${H}" stroke="#f0eee8"/>`;
  for(let j=-4;j<=5;j++) s+=`<line x1="0" y1="${oy-j*S}" x2="${W}" y2="${oy-j*S}" stroke="#f0eee8"/>`;
  s+=`<line x1="0" y1="${oy}" x2="${W}" y2="${oy}" stroke="#141414" stroke-width="1.5"/><line x1="${ox}" y1="0" x2="${ox}" y2="${H}" stroke="#141414" stroke-width="1.5"/>`;
  s+=`<text x="${ox+S-4}" y="${oy+16}" font-size="12">1</text><text x="${ox-12}" y="${oy-S+4}" font-size="12">1</text>`;
  if(el.dataset.curves==='both'){
    s+=`<path d="${P(x=>x,-4,5)}" stroke="#aaa" stroke-dasharray="4 4" fill="none"/>`;
    s+=`<path class="draw" d="${P(Math.exp,-4,1.65)}" stroke="#2457c5" stroke-width="3" fill="none"/>`;
    s+=`<text x="${ox+1.2*S}" y="${oy-4.6*S}" fill="#2457c5" font-weight="700" font-size="15">exp</text>`;
  }
  s+=`<path class="draw" d="${P(Math.log,0.0067,7)}" stroke="#a8551b" stroke-width="3" fill="none"/>`;
  s+=`<text x="${ox+5.3*S}" y="${oy-2.1*S}" fill="#a8551b" font-weight="700" font-size="15">ln</text>`;
  s+=`<circle cx="${ox+S}" cy="${oy}" r="4" fill="#a8551b"/>`;
  s+='</svg>';
  el.innerHTML=s;
  el.querySelectorAll('path.draw').forEach(p=>p.style.setProperty('--len',Math.ceil(p.getTotalLength())||2500));
}
$$('.curve').forEach(curves);

/* ---------- Diaporama ---------- */
const slides=$$('.slide'), dots=$('#dots'); let cur=0;
slides.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Diapo '+(i+1));b.onclick=()=>go(i);dots.append(b);});
function go(i){
  if(i<0||i>=slides.length) return;
  const back=i<cur;
  slides.forEach(s=>s.classList.remove('active','back'));
  const s=slides[i]; void s.offsetWidth; s.classList.add('active'); if(back) s.classList.add('back');
  cur=i;
  $('#prog').style.width=((i+1)/slides.length*100)+'%';
  $('#count').textContent=(i+1)+' / '+slides.length;
  $('#prev').disabled=i===0; $('#next').disabled=i===slides.length-1;
  $$('button',dots).forEach((d,k)=>d.classList.toggle('on',k===i));
  if(!$('#lecon').hidden) Castor.tap(s.dataset.say);
  if(i===slides.length-1) setTimeout(()=>confetti(60),400);
}
$('#prev').onclick=()=>go(cur-1); $('#next').onclick=()=>go(cur+1);
document.addEventListener('keydown',e=>{ if($('#lecon').hidden) return; if(e.key==='ArrowRight') go(cur+1); if(e.key==='ArrowLeft') go(cur-1); });
let sx=null,sy=null; const box=$('#slides');
box.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
box.addEventListener('touchend',e=>{ if(sx===null) return; const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5) go(cur+(dx<0?1:-1)); sx=null; });

/* ---------- Quiz ---------- */
$$('[data-quiz]').forEach(q=>{
  const fb=$('.fb',q);
  $$('.opt',q).forEach(o=>o.onclick=()=>{
    if(q.dataset.done) return;
    if(o.dataset.ok){ o.classList.add('good'); fb.textContent='✓ '+fb.dataset.good; fb.style.color='var(--ok)'; q.dataset.done=1;
      confetti(50); Castor.jump('Bien vu ! 🎉'); }
    else { o.classList.remove('bad'); void o.offsetWidth; o.classList.add('bad'); fb.textContent='✗ '+fb.dataset.bad; fb.style.color='var(--ko)';
      Castor.tap('Presque ! Relis la règle juste au-dessus.'); }
  });
});

/* ---------- Exercice ---------- */
const done=new Set();
function pickQ(k){
  $$('.qpick button').forEach(b=>b.setAttribute('aria-selected',b.dataset.q===k));
  $$('.question').forEach(q=>q.classList.toggle('active',q.id==='q-'+k));
  const q=$('#q-'+k), st=$$('.step',q), shown=st.filter(s=>s.classList.contains('shown')).length;
  if(!shown) Castor.tap('Question '+k+') : clique sur « Étape suivante » quand tu as réfléchi.');
}
$$('.qpick button').forEach(b=>b.onclick=()=>pickQ(b.dataset.q));

$$('.question').forEach(q=>{
  const steps=$$('.step',q), next=$('[data-next]',q), all=$('[data-all]',q), ans=$('.answer',q), k=q.id.slice(2);
  let n=0;
  function reveal(i,quiet){
    steps.forEach(s=>s.classList.remove('current'));
    const s=steps[i]; s.classList.add('shown','current');
    if(!quiet){ Castor.tap(s.dataset.say); setTimeout(()=>s.scrollIntoView({behavior:'smooth',block:'start'}),60); }
    drawNL(s);
  }
  function finish(){
    steps.forEach(s=>s.classList.remove('current'));
    ans.classList.add('shown'); next.disabled=true; all.disabled=true;
    setTimeout(()=>ans.scrollIntoView({behavior:'smooth',block:'center'}),80);
    done.add(k); $(`.qpick button[data-q="${k}"]`).classList.add('done');
    if(done.size===4){ confetti(260); setTimeout(()=>confetti(200),900); Castor.wiggle('LES 4 QUESTIONS ! Tu as fini l\'exo 31. Danse de la victoire 🕺'); }
    else { confetti(); Castor.wiggle('Question '+k+') réglée ! Petite danse du castor 🍑'); }
  }
  next.onclick=()=>{ if(n<steps.length){ reveal(n++); if(n===steps.length) next.textContent='Voir la solution ★'; } else finish(); };
  all.onclick=()=>{ while(n<steps.length) reveal(n++,true); finish(); };

  // testeur
  const t=$('.tester',q);
  if(t){ const inp=$('input',t), res=$('.res',t);
    const run=()=>{ const r=TESTS[t.dataset.test](parse(inp.value)); res.className='res '+(r.ok?'ok':'ko'); res.innerHTML=r.msg;
      if(r.ok) Castor.jump('Oui, ce $x$ est bien solution ✓'); };
    $('button',t).onclick=run; inp.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  }
});

/* droites numériques, dessinées au moment où l'étape apparaît */
const NL={
  'nl-a':{marks:[{label:'−3/4'},{label:'−1/5'},{label:'2'}],rows:['Domaine','≤ 0 ?','Solution'],
    bands:[{row:0,from:-1,to:1},{row:0,from:2,to:'inf'},{row:1,from:0,to:2,fc:true},{row:2,from:0,to:1,fc:true,color:'#a8551b'}]},
  'nl-b':{marks:[{label:'≈−2,93'},{label:'−2'},{label:'0'},{label:'≈0,93'}],rows:['Domaine','x²+2x > e','Solution'],
    bands:[{row:0,from:-1,to:1},{row:0,from:2,to:'inf'},{row:1,from:-1,to:0},{row:1,from:3,to:'inf'},{row:2,from:-1,to:0,color:'#a8551b'},{row:2,from:3,to:'inf',color:'#a8551b'}]},
  'nl-c':{marks:[{label:'ln(2/5) ≈ −0,92'}],rows:['Solution'],bands:[{row:0,from:0,to:'inf',fc:true,color:'#a8551b'}]},
  'nl-d':{marks:[{label:'ln 3 ≈ 1,10'}],rows:['Solution'],bands:[{row:0,from:-1,to:0,color:'#a8551b'}]},
};
function drawNL(step){ $$('[id^="nl-"]',step).forEach(d=>{ if(!d.innerHTML) numberLine(d,NL[d.id]); }); }

/* évaluation sûre de ce qu'elle tape : nombres, fractions, ln, e, sqrt */
function parse(v){
  let s=String(v).trim().toLowerCase().replace(/,/g,'.').replace(/−/g,'-').replace(/√/g,'sqrt').replace(/\s+/g,'');
  if(!s||!/^[0-9+\-*/().elnsqrt^]+$/.test(s)) return NaN;
  s=s.replace(/\^/g,'**').replace(/ln/g,'L').replace(/sqrt/g,'Q').replace(/e/g,'E');
  if(/[a-z]/.test(s)) return NaN;
  s=s.replace(/L/g,'Math.log').replace(/Q/g,'Math.sqrt').replace(/E/g,'Math.E');
  try{ const r=Function('"use strict";return ('+s+')')(); return typeof r==='number'?r:NaN; }catch(e){ return NaN; }
}
const f=x=>(Math.round(x*1000)/1000).toString().replace('.',',');
const bad={ok:false,msg:'Je n\'ai pas compris ce nombre. Exemples : -0,5 · 3/4 · ln(2)'};
const TESTS={
  a(x){ if(isNaN(x)) return bad; if(x===2) return {ok:false,msg:'x = 2 est interdit (division par 0).'};
    const q=(5*x+1)/(x-2); if(q<=0) return {ok:false,msg:`Le quotient vaut ${f(q)} ≤ 0 : ln n'existe pas ici. Hors domaine ✗`};
    const v=Math.log(q); return v<=1e-12?{ok:true,msg:`ln(${f(q)}) ≈ ${f(v)} ≤ 0 ✓ solution`}:{ok:false,msg:`ln(${f(q)}) ≈ ${f(v)} > 0 ✗ pas solution`}; },
  b(x){ if(isNaN(x)) return bad; const u=x*x+2*x; if(u<=0) return {ok:false,msg:`x²+2x = ${f(u)} ≤ 0 : hors domaine ✗`};
    const v=Math.log(u)-1; return v>0?{ok:true,msg:`ln(${f(u)}) − 1 ≈ ${f(v)} > 0 ✓ solution`}:{ok:false,msg:`ln(${f(u)}) − 1 ≈ ${f(v)} ≤ 0 ✗ pas solution`}; },
  c(x){ if(isNaN(x)) return bad; const l=6*Math.exp(x)-1, r=3-4*Math.exp(x);
    return l>=r-1e-12?{ok:true,msg:`${f(l)} ≥ ${f(r)} ✓ solution`}:{ok:false,msg:`${f(l)} < ${f(r)} ✗ pas solution`}; },
  d(x){ if(isNaN(x)) return bad; const v=3*Math.exp(2*x)-9*Math.exp(x);
    return v<0?{ok:true,msg:`3e^{2x} − 9e^x ≈ ${f(v)} < 0 ✓ solution`.replace('^{2x}','²ˣ').replace('^x','ˣ')}:{ok:false,msg:`3e²ˣ − 9eˣ ≈ ${f(v)} ≥ 0 ✗ pas solution`}; },
};

/* ---------- Démarrage ---------- */
window.addEventListener('load',()=>{
  renderMath(document.body);
  go(0);
  show(location.hash==='#exo'?'exo':'lecon',false);
});
})();
