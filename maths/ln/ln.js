(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

Castor.tips=[
  'La recette : domaine → isoler → déguiser → enlever.',
  'ln ne mange que du strictement positif. Jamais 0, jamais négatif.',
  '$0=\\ln 1$ et $1=\\ln e$. Mon déguisement préféré.',
  'Chaque partie finie débloque un vêtement pour moi. Je dis ça, je dis rien.',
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
  if(view==='exo'){ Castor.jump('C\'est parti pour l\'exo. Commence par la a). Réfléchis avant de cliquer.'); }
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
  for(let i=-4;i<=7;i++) s+=`<line x1="${ox+i*S}" y1="0" x2="${ox+i*S}" y2="${H}" style="stroke:var(--line)" opacity=".6"/>`;
  for(let j=-4;j<=5;j++) s+=`<line x1="0" y1="${oy-j*S}" x2="${W}" y2="${oy-j*S}" style="stroke:var(--line)" opacity=".6"/>`;
  s+=`<line x1="0" y1="${oy}" x2="${W}" y2="${oy}" style="stroke:var(--ink)" stroke-width="1.5"/><line x1="${ox}" y1="0" x2="${ox}" y2="${H}" style="stroke:var(--ink)" stroke-width="1.5"/>`;
  s+=`<text x="${ox+S-4}" y="${oy+16}" font-size="12" fill="currentColor">1</text><text x="${ox-12}" y="${oy-S+4}" font-size="12" fill="currentColor">1</text>`;
  if(el.dataset.curves==='both'){
    s+=`<path d="${P(x=>x,-4,5)}" stroke="#aaa" stroke-dasharray="4 4" fill="none"/>`;
    s+=`<path class="draw" d="${P(Math.exp,-4,1.65)}" style="stroke:var(--blue)" stroke-width="3.5" fill="none"/>`;
    s+=`<text x="${ox+1.2*S}" y="${oy-4.6*S}" style="fill:var(--blue)" font-weight="700" font-size="15">exp</text>`;
  }
  s+=`<path class="draw" d="${P(Math.log,0.0067,7)}" style="stroke:var(--red)" stroke-width="3.5" fill="none"/>`;
  s+=`<text x="${ox+5.3*S}" y="${oy-2.1*S}" style="fill:var(--red)" font-weight="700" font-size="15">ln</text>`;
  s+=`<circle cx="${ox+S}" cy="${oy}" r="4" style="fill:var(--red)"/>`;
  s+='</svg>';
  el.innerHTML=s;
  el.querySelectorAll('path.draw').forEach(p=>p.style.setProperty('--len',Math.ceil(p.getTotalLength())||2500));
}
$$('.curve').forEach(curves);

/* ---------- Diaporama ---------- */
const slides=$$('.slide'), dots=$('#dots'); let cur=0;
slides.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Diapo '+(i+1));b.onclick=()=>go(i);dots.append(b);});
function crumpleOut(sl){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r=sl.getBoundingClientRect(); if(!r.width) return;
  const c=sl.cloneNode(true); c.classList.remove('back'); c.classList.add('crumple'); c.removeAttribute('id');
  Object.assign(c.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:Math.min(r.height,innerHeight*1.2)+'px',display:'block'});
  document.body.append(c); setTimeout(()=>c.remove(),1050);
}
function go(i){
  if(i<0||i>=slides.length) return;
  const back=i<cur;
  if(!back && i!==cur && slides[cur].classList.contains('active')) crumpleOut(slides[cur]);
  slides.forEach(s=>s.classList.remove('active','back'));
  const s=slides[i]; void s.offsetWidth; s.classList.add('active'); if(back) s.classList.add('back');
  cur=i;
  $('#prog').style.width=((i+1)/slides.length*100)+'%';
  $('#count').textContent=(i+1)+' / '+slides.length;
  $('#prev').disabled=i===0; $('#next').disabled=i===slides.length-1;
  $$('button',dots).forEach((d,k)=>d.classList.toggle('on',k===i));
  if(!$('#lecon').hidden) Castor.tap(s.dataset.say);
  setTimeout(()=>$$('.yt',s).forEach(y=>y.classList.add('on')),250);
  setTimeout(()=>$$('.projo,.bigarrow',s).forEach((y,k)=>setTimeout(()=>y.classList.add('on'),k*350)),700);
  setTimeout(()=>$$('.mark:not(.on)',s).forEach((m,k)=>setTimeout(()=>highlight(m),k*450)),1400);
  observeMarks(s);
  if(i===slides.length-1){ setTimeout(()=>confetti({mode:'rain',n:90}),500); setTimeout(()=>Liham.unlock('ln-lecon'),1200); }
}
$('#prev').onclick=()=>go(cur-1); $('#next').onclick=()=>go(cur+1);
document.addEventListener('keydown',e=>{ if($('#lecon').hidden) return; if(e.key==='ArrowRight') go(cur+1); if(e.key==='ArrowLeft') go(cur-1); });
let sx=null,sy=null; const box=$('#slides');
box.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
box.addEventListener('touchend',e=>{ if(sx===null) return; const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5) go(cur+(dx<0?1:-1)); sx=null; });

/* ---------- Quiz ---------- */
$$('[data-quiz]').forEach((q,qi)=>{
  const fb=$('.fb',q), id='ln-q'+qi;
  $('.cheat',q).onclick=()=>{ if(q.dataset.done) return; q.dataset.done=1; Liham.quizFirstTry(id,false);
    $('.opt[data-ok]',q).classList.add('good'); fb.textContent='→ '+fb.dataset.good; fb.style.color='var(--blue)';
    Castor.tap('Pas grave. Lis bien la réponse, ça compte aussi.'); };
  $$('.opt',q).forEach(o=>o.onclick=()=>{
    if(q.dataset.done) return;
    Liham.quizFirstTry(id,!!o.dataset.ok);
    if(o.dataset.ok){ o.classList.add('good'); fb.textContent='✓ '+fb.dataset.good; fb.style.color='var(--ok)'; q.dataset.done=1;
      const r=o.getBoundingClientRect(); confetti({mode:'point',x:r.left+r.width/2,y:r.top,n:60}); Castor.jump('Bien vu. 🎉'); }
    else { o.classList.remove('bad'); void o.offsetWidth; o.classList.add('bad'); fb.textContent='✗ '+fb.dataset.bad; fb.style.color='var(--ko)';
      Castor.oups('Non… Relis la règle juste au-dessus. 🤦'); }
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
    drawNL(s); setTimeout(()=>observeMarks(s),400);
  }
  function finish(){
    steps.forEach(s=>s.classList.remove('current'));
    if(!ans.dataset.decorated){
      ans.dataset.decorated=1;
      ans.before(arrowNote('la réponse !'));
      circleIt($('.sol',ans));
      ans.insertAdjacentHTML('beforeend','<span class="stamp">VALIDÉ</span>');
    }
    ans.classList.add('shown'); next.disabled=true; all.disabled=true;
    setTimeout(()=>{ans.scrollIntoView({behavior:'smooth',block:'center'}); observeMarks(q);},80);
    const first=!done.has(k);
    done.add(k); $(`.qpick button[data-q="${k}"]`).classList.add('done');
    if(!first) return;
    if(done.size===4){ setTimeout(()=>party({title:'Exo 31 terminé !',sub:'Les 4 questions. Monsieur Liham est fier (il le montre pas).',big:true}),900); setTimeout(()=>Liham.unlock('ln-exo'),7600); }
    else setTimeout(()=>party({title:'Question '+k+') validée',sub:'Plus que '+(4-done.size)+' !'}),900);
  }
  next.onclick=()=>{ if(n<steps.length){ reveal(n++); if(n===steps.length) next.textContent='Voir la solution ★'; } else finish(); };
  all.onclick=()=>{ while(n<steps.length) reveal(n++,true); finish(); };

  // testeur
  const t=$('.tester',q);
  if(t){ const inp=$('input',t), res=$('.res',t);
    $('.sign',t).onclick=()=>{ const v=inp.value.trim(); inp.value=v.startsWith('-')||v.startsWith('−')?v.slice(1):'-'+v; inp.focus(); };
    $('.cheat',t).onclick=()=>{ const ex=EX[t.dataset.test]; inp.value=ex[Math.floor(Math.random()*ex.length)]; run(); };
    const run=()=>{ const r=TESTS[t.dataset.test](parse(inp.value)); res.className='res '+(r.ok?'ok':'ko'); res.innerHTML=r.msg;
      if(r.ok){ Castor.jump('Oui, ce $x$ est bien solution ✓'); const b=$('.run',t).getBoundingClientRect(); confetti({mode:'point',x:b.left+b.width/2,y:b.top,n:40}); }
      else Castor.oups('Pas solution. Normal si tu testais un piège 😉'); };
    $('.run',t).onclick=run; inp.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  }
});

/* droites numériques, dessinées au moment où l'étape apparaît */
const NL={
  'nl-a':{marks:[{label:'−3/4'},{label:'−1/5'},{label:'2'}],rows:['Domaine','≤ 0 ?','Solution'],
    bands:[{row:0,from:-1,to:1},{row:0,from:2,to:'inf'},{row:1,from:0,to:2,fc:true},{row:2,from:0,to:1,fc:true,sol:true}]},
  'nl-b':{marks:[{label:'≈−2,93'},{label:'−2'},{label:'0'},{label:'≈0,93'}],rows:['Domaine','x²+2x > e','Solution'],
    bands:[{row:0,from:-1,to:1},{row:0,from:2,to:'inf'},{row:1,from:-1,to:0},{row:1,from:3,to:'inf'},{row:2,from:-1,to:0,sol:true},{row:2,from:3,to:'inf',sol:true}]},
  'nl-c':{marks:[{label:'ln(2/5) ≈ −0,92'}],rows:['Solution'],bands:[{row:0,from:0,to:'inf',fc:true,sol:true}]},
  'nl-d':{marks:[{label:'ln 3 ≈ 1,10'}],rows:['Solution'],bands:[{row:0,from:-1,to:0,sol:true}]},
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
const EX={a:['-0,5','-0,7','-0,3','-0,75'],b:['2','-4','1','-3,5'],c:['0','1','-0,5','3'],d:['0','1','-2','-0,5']};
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
