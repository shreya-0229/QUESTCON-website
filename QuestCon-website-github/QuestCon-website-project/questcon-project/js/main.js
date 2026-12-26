(function(){
"use strict";
function init(){
var errBox=document.getElementById('err');
window.addEventListener('error',function(e){ errBox.style.display='block'; errBox.textContent='Renderer note: '+(e.message||'error'); });

/* ============================================================
   CINEMATIC SCROLL ENGINE
   720vh scrub. prog 0.00-0.34 hero letters dissolve, descent begins
   prog 0.16-0.80 mist banks + David moment, nearest layer exits
   prog 0.50-0.85 full fog wipe
   prog 0.70-1.00 arrival: framed cards rise in a row, Lucy beside
   then the normal sections scroll over the pinned scene.
   ============================================================ */
var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
var cityBg=document.getElementById('citybg'), canvas=document.getElementById('city'),
    hero=document.getElementById('hero'), bar=document.getElementById('bar'),
    lucy=document.getElementById('lucyGuide'), fog=document.getElementById('fogWipe'),
    grade=document.getElementById('sceneGrade'), cardsWrap=document.getElementById('sceneCards'),
    cityFg=document.getElementById('cityFg'),
    cue=document.getElementById('scrollCue'),
    david=document.getElementById('davidGuide'), groundGlow=document.getElementById('groundGlow'),
    mistEls=Array.prototype.slice.call(document.querySelectorAll('#mistLayer .mist')),
    towerSlices=Array.prototype.slice.call(document.querySelectorAll('.tslice')),
    towerWalls=Array.prototype.slice.call(document.querySelectorAll('.twall')),
    towerBurst=document.getElementById('towerBurst'),
    heroTitle=hero.querySelector('h1'),
    titleLetters=Array.prototype.slice.call(hero.querySelectorAll('.tl')),
    heroFurn=Array.prototype.slice.call(hero.querySelectorAll('.hero-owasp,.hero-date,.cta,.hero-sponsors')),
    spacerEl=document.getElementById('spacer');
var cardEls=Array.prototype.slice.call(cardsWrap.querySelectorAll('.sc-card'));
var scHead=cardsWrap.querySelector('.sc-head'), scFoot=cardsWrap.querySelector('.sc-foot');

function clamp01(x){ return Math.min(1,Math.max(0,x)); }
function fade(a,b,x){ var t=clamp01((x-a)/(b-a)); return t*t*(3-2*t); }
var cachedEntryMax=0,cachedSceneMax=1,cachedSpacerH=0;
function refreshSceneCache(){
  cachedEntryMax=(window.__QuestConEntry&&window.__QuestConEntry.getEntryMax)?window.__QuestConEntry.getEntryMax():0;
  cachedSpacerH=spacerEl.offsetHeight;
  cachedSceneMax=Math.max(1,cachedSpacerH-window.innerHeight);
}
function entryMax(){ return cachedEntryMax; }
function sceneMax(){ return cachedSceneMax; }
function docTop(el){ return el.getBoundingClientRect().top+window.scrollY; }

var targetProg=0, shownProg=0, pointerX=0, pointerY=0, smoothX=0, smoothY=0;
var sceneP=0, fogAmt=0; /* shared with the canvas layer (rain/embers/streaks) */
if(finePointer && !reducedMotion){
  window.addEventListener('pointermove',function(e){
    pointerX=(e.clientX/window.innerWidth)*2-1;
    pointerY=(e.clientY/window.innerHeight)*2-1;
    if(typeof ensureAnimate==='function') ensureAnimate();
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){ pointerX=0; pointerY=0; });
}

/* ---------- rain + glow particles (nearest layer) ---------- */
var ctx=canvas.getContext('2d'), W=0, H=0, drops=[], motes=[], streaks=[], drones=[];
function sizeCanvas(){
  var dpr=1;
  W=window.innerWidth; H=window.innerHeight;
  canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  var n=reducedMotion?0:Math.min(30,Math.round(W/46));
  drops=[]; for(var i=0;i<n;i++) drops.push({x:Math.random()*W,y:Math.random()*H,l:10+Math.random()*22,s:520+Math.random()*620,o:.12+Math.random()*.3});
  var m=reducedMotion?0:(W<=900?9:14), cols=['0,229,255','255,42,109','252,238,10','0,255,179','255,122,0'];
  motes=[]; for(var j=0;j<m;j++) motes.push({x:Math.random()*W,y:Math.random()*H,r:.8+Math.random()*2.1,s:9+Math.random()*26,c:cols[j%5],ph:Math.random()*6.28});
  streaks=[]; drones=[];
}
function drawRain(dt,t,velocity){
  ctx.clearRect(0,0,W,H);
  if(reducedMotion) return;
  /* rain + embers intensify through the fog wipe (fogAmt 0..1) */
  var boost=(1+Math.min(1.1,Math.abs(velocity)*1.3))*(1+0.5*fogAmt);
  var rainA=1+0.9*fogAmt, rainL=1+0.45*fogAmt;
  ctx.lineWidth=1; ctx.lineCap='round';
  for(var i=0;i<drops.length;i++){ var d=drops[i];
    d.y+=d.s*boost*dt; d.x+=d.s*.16*boost*dt;
    if(d.y>H+30){ d.y=-30; d.x=Math.random()*W; }
    if(d.x>W+30) d.x=-20;
    ctx.strokeStyle='rgba(159,216,255,'+Math.min(.68,d.o*rainA)+')';
    ctx.beginPath(); ctx.moveTo(d.x,d.y); ctx.lineTo(d.x-d.l*rainL*.16,d.y-d.l*rainL); ctx.stroke();
  }
  /* rising neon embers, faster + brighter near the wipe */
  var emberBoost=1+1.7*fogAmt;
  for(var j=0;j<motes.length;j++){ var mo=motes[j];
    mo.y-=mo.s*emberBoost*dt; mo.x+=Math.sin(t*.7+mo.ph)*12*dt;
    if(mo.y<-8){ mo.y=H+8; mo.x=Math.random()*W; }
    var tw=.35+.65*Math.abs(Math.sin(t*1.3+mo.ph));
    ctx.fillStyle='rgba('+mo.c+','+Math.min(.9,(.42+.5*fogAmt)*tw)+')';
    ctx.beginPath(); ctx.arc(mo.x,mo.y,mo.r*(1+.35*fogAmt*tw),0,6.283); ctx.fill();
  }
}

/* ---------- navigation (tabs, rails, section buttons) ---------- */
var tabEls=Array.prototype.slice.call(document.querySelectorAll('nav.tabs a.tab'));
var sectionIds=['about','domains','event','prizes','sponsors','faq','contact'];
function setTab(id){ tabEls.forEach(function(a){ a.classList.toggle('on',a.getAttribute('data-tab')===id); }); }
var cachedTops=null, cachedHeaderH=0;
function refreshTops(){
  cachedHeaderH=document.querySelector('header').offsetHeight;
  cachedTops=sectionIds.map(function(id){ var el=document.getElementById(id);
    return el?docTop(el):Infinity; });
}
function updateTab(){
  var y=window.scrollY;
  var inScene=y<cachedEntryMax+cachedSpacerH-window.innerHeight*0.55;
  document.body.classList.toggle('in-sections',!inScene);
  if(inScene){ setTab('world'); return; }
  if(!cachedTops) refreshTops();
  var current='about';
  sectionIds.forEach(function(id,i){
    if(cachedTops[i]-cachedHeaderH-90<=y) current=id; });
  setTab(current);
}
function scrollSmart(top){
  var far=Math.abs(top-window.scrollY)>window.innerHeight*3;
  window.scrollTo({top:top,behavior:(reducedMotion||far)?'auto':'smooth'});
}
function bypassIntro(fn){
  if(window.__QuestConEntry&&window.__QuestConEntry.bypassAndRun) window.__QuestConEntry.bypassAndRun(fn);
  else if(typeof fn==='function') fn();
}
function goPhase(p){ scrollSmart(entryMax()+sceneMax()*p); }
function goSection(id){
  var el=document.getElementById(id); if(!el) return;
  scrollSmart(docTop(el)-document.querySelector('header').offsetHeight+1);
  setTab(id);
}
document.getElementById('homeLink').addEventListener('click',function(e){
  e.preventDefault(); bypassIntro(function(){ goPhase(0); setTab('world'); });
});
var tabsNav=document.getElementById('tabs'), menuBtn=document.getElementById('menuBtn');
function closeMenu(){ tabsNav.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); menuBtn.setAttribute('aria-label','Open menu'); }
menuBtn.addEventListener('click',function(){
  var open=tabsNav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open?'true':'false');
  menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu');
});
tabEls.forEach(function(a){
  a.addEventListener('click',function(e){
    e.preventDefault(); closeMenu();
    var id=a.getAttribute('data-tab');
    bypassIntro(function(){ if(id==='world'){ goPhase(0); setTab('world'); } else goSection(id); });
  });
});
document.querySelectorAll('[data-section]').forEach(function(b){
  b.addEventListener('click',function(){ bypassIntro(function(){ goSection(b.getAttribute('data-section')); }); });
});
document.querySelectorAll('[data-phase]').forEach(function(b){
  b.addEventListener('click',function(){ bypassIntro(function(){ goPhase(parseFloat(b.getAttribute('data-phase'))||0); }); });
});
/* Register (top nav + hero) scrolls to the Wake Up, Edgerunner arrival
   cards, where the offline (Unstop) / online (CTF7) choices live. */
document.querySelectorAll('[data-register-cards]').forEach(function(a){
  a.addEventListener('click',function(e){
    e.preventDefault(); closeMenu();
    bypassIntro(function(){
      setTab('world');
      window.scrollTo({top:entryMax()+sceneMax(),behavior:reducedMotion?'auto':'smooth'});
    });
  });
});

var scrollDirty=true;
function readScroll(){
  targetProg=clamp01((window.scrollY-entryMax())/sceneMax());
  updateTab();
}
window.addEventListener('scroll',function(){
  scrollDirty=true; ensureAnimate();
},{passive:true});
var resizeTimer2=0;
window.addEventListener('resize',function(){
  window.clearTimeout(resizeTimer2);
  resizeTimer2=window.setTimeout(function(){
    cachedTops=null; refreshSceneCache(); sizeCanvas(); scrollDirty=true; ensureAnimate();
  },120);
},{passive:true});
document.addEventListener('visibilitychange',function(){
  if(!document.hidden){ scrollDirty=true; ensureAnimate(); }
});

/* ---------- per-frame scene composition ---------- */
var lastPhase='';
function applyScene(p){
  var mobile=window.innerWidth<=900;
  /* --- ORBIT then THROUGH: camera swings around the tower
         (0.10-0.52), dives through its base (0.52-0.74), then
         emerges and settles for the arrival cards --- */
  var orbit=fade(0.10,0.52,p);
  var through=fade(0.52,0.74,p);
  var arriveP=fade(0.74,0.94,p); /* pull back so the city frames the cards */
  var zoomP=orbit;
  var scale=(mobile?1.0:1.02)+(mobile?0.2:0.3)*orbit+(mobile?0.5:0.72)*through-(mobile?0.52:0.77)*arriveP;
  /* city counter-pans right as the tower turns left; the dive
     re-centres on the tower base/arch, arrival settles back */
  var originKey=Math.round(30+5*through-3*arriveP)+'% '+Math.round(44+24*through-16*arriveP)+'%';
  if(originKey!==applyScene._origin){ applyScene._origin=originKey; cityBg.style.transformOrigin=originKey; }
  cityBg.style.transform='perspective(1400px) rotateY('+(-4.5*orbit*(1-through)).toFixed(3)+'deg) scale('+scale.toFixed(4)+') translate('+
    ((mobile?1.2:2.0)*orbit-2.6*through+0.4*arriveP-smoothX*0.55).toFixed(3)+'%,'+(-1.2*orbit-2.2*through+1.6*arriveP-smoothY*0.35).toFixed(3)+'%)';
  /* --- tower slices: hinged flanks fold/open = the tower rotating.
         Light sweeps across the facade (left dims, right brightens).
         Through the dive they split and rush past the frame edges. --- */
  var sliceIn=fade(0.08,0.2,p);
  var sliceO=sliceIn*(1-fade(0.68,0.78,p));
  var sliceCfg=[
    {tx:-3.2, ttx:-30, ry:36, try_:30, sc:0.16, tsc:1.05, br:-0.38},
    {tx:0.6,  ttx:-3,  ry:13, try_:8,  sc:0.2,  tsc:1.9,  br:0.1},
    {tx:5.2,  ttx:32,  ry:-27,try_:-36,sc:0.16, tsc:1.05, br:0.26}
  ];
  towerSlices.forEach(function(el,i){
    var c=sliceCfg[i];
    var amp=mobile?0.72:1;
    el.style.opacity=sliceO.toFixed(3);
    el.style.visibility=sliceO>0.001?'visible':'hidden';
    el.style.transform='translateX('+((c.tx*orbit+c.ttx*through)*amp-smoothX*0.4).toFixed(2)+'vw) '+
      'translateY('+(2.5*through-1*orbit).toFixed(2)+'vh) '+
      'rotateY('+((c.ry*orbit+c.try_*through)*amp).toFixed(2)+'deg) '+
      'scale('+(1+c.sc*orbit+c.tsc*through-0.55*arriveP).toFixed(3)+')';
  });
  /* --- tower walls rush past both edges + light burst at the base --- */
  var wallO=fade(0.54,0.65,p)*(1-fade(0.7,0.8,p));
  towerWalls.forEach(function(el,i){
    var dir=i===0?-1:1;
    el.style.opacity=(wallO*0.96).toFixed(3);
    el.style.visibility=wallO>0.001?'visible':'hidden';
    el.style.transform='translateX('+(dir*(4+30*through)).toFixed(2)+'vw) scale('+(1+0.85*through).toFixed(3)+') rotateY('+(dir*-18*through).toFixed(2)+'deg)';
  });
  var burst=fade(0.6,0.7,p)*(1-fade(0.73,0.86,p));
  towerBurst.style.opacity=burst.toFixed(3);
  towerBurst.style.transform='scale('+(0.75+0.65*through).toFixed(3)+')';
  /* rooftop ledge slides opposite the orbit, exits in the dive,
     returns as city lights/reflection at arrival */
  var fgP=fade(0,0.52,p);
  var fgBack=fade(0.8,0.97,p);
  cityFg.style.transform='scale('+(1.04+0.42*fgP+0.5*through-0.8*fgBack).toFixed(4)+') translate('+
    (-3.5*orbit*(1-through)-smoothX*1.2).toFixed(3)+'%,'+(6*fgP*(1-fgBack)+9*through*(1-fgBack)-smoothY*0.7).toFixed(3)+'%)';
  cityFg.style.opacity=Math.min(1,(mobile?0.55:0.9)*(1-fade(0.4,0.6,p))+0.85*fgBack).toFixed(3);
  /* colour grade: magenta dusk -> violet fog -> cooler arrival */
  var wipe=fade(0.64,0.74,p)*(1-fade(0.76,0.88,p));
  var settled=fade(0.74,0.94,p);
  /* colour shift rides the grade overlay (opacity only) — a filter on
     the full-screen city image repainted the whole frame every tick */
  grade.style.opacity=(0.16*settled+0.8*wipe).toFixed(3);
  /* --- hero choreography: furniture fades first, then the title
         letters blur, spread and lift away one by one --- */
  var furnO=1-fade(0.045,0.16,p);
  heroFurn.forEach(function(el){ el.style.opacity=furnO.toFixed(3); });
  var titleP=fade(0.06,0.3,p);
  titleLetters.forEach(function(el,i){
    var lp=fade(0.06+i*0.016,0.2+i*0.016,p);
    el.style.opacity=(1-lp).toFixed(3);
    el.style.transform='translate('+((i-4)*lp*7).toFixed(1)+'px,'+(-46*lp).toFixed(1)+'px) scale('+(1+0.16*lp).toFixed(3)+')';
  });
  heroTitle.style.transform='scale('+(1+0.1*titleP).toFixed(4)+')';
  var heroO=1-fade(0.24,0.34,p);
  hero.style.opacity=heroO.toFixed(3);
  hero.style.visibility=heroO>0.001?'visible':'hidden';
  hero.style.transform='translateY('+(-30*fade(0.06,0.34,p)).toFixed(1)+'px)';
  var heroInert=p>0.1; if(hero.inert!==heroInert) hero.inert=heroInert;
  cue.style.opacity=(1-fade(0.02,0.07,p)).toFixed(3);
  cue.style.visibility=p<0.09?'visible':'hidden';
  /* --- low mist banks drift across at three depths --- */
  var mistCfg=[[0.14,0.46,-1],[0.34,0.62,1],[0.52,0.8,-1]];
  mistEls.forEach(function(el,i){
    var c=mistCfg[i];
    var a=fade(c[0],c[0]+0.12,p)*(1-fade(c[1]-0.12,c[1],p));
    var lt=clamp01((p-c[0])/(c[1]-c[0]));
    el.style.opacity=a.toFixed(3);
    el.style.transform='translateX('+(c[2]*(lt-0.5)*22).toFixed(2)+'vw) translateY('+((0.5-lt)*6).toFixed(2)+'vh)';
  });
  /* --- Lucy: anchored foreground, counter-parallax, grounded.
         Through arrival she steps back to the right edge, smaller,
         beside the card row. --- */
  var lucyP=fade(0.76,0.92,p);
  var lucyVis=1-fade(0.54,0.65,p)*(1-fade(0.76,0.88,p)); /* fades in the dive, returns at arrival */
  lucy.style.transform='translateX('+((mobile?0.8:2.4)*lucyP+1.3*orbit+2.6*through*(1-lucyP)-0.7*zoomP+smoothX*0.55).toFixed(2)+'rem) '+
    'translateY('+(smoothY*0.28+1.6*lucyP).toFixed(2)+'rem) scale('+(1+0.05*zoomP-0.2*lucyP).toFixed(3)+')';
  lucy.style.transformOrigin='50% 100%';
  lucy.style.opacity=((1-(mobile?0.55:0.22)*lucyP)*lucyVis).toFixed(3);
  lucy.style.visibility=lucyVis>0.001?'visible':'hidden';
  /* --- David: one brief moment on the left, inside the fog --- */
  var davidA=0; /* retired: tower + Lucy hold the composition */
  david.style.opacity=(davidA*0.95).toFixed(3);
  david.style.visibility=davidA>0.001?'visible':'hidden';
  david.style.transform='translateX('+(((1-fade(0.42,0.58,p))*-2.6)+fade(0.6,0.72,p)*-2-smoothX*0.45).toFixed(2)+
    'rem) translateY('+(smoothY*0.25).toFixed(2)+'rem) scale('+(0.97+0.03*fade(0.42,0.58,p)).toFixed(3)+')';
  david.style.transformOrigin='50% 100%';
  /* --- fog wipe: rises, fully covers, clears into arrival --- */
  var fogIn=fade(0.64,0.74,p), fogOut=fade(0.76,0.88,p);
  var fogO=Math.min(fogIn,1-fogOut);
  fog.style.opacity=fogO.toFixed(3);
  fog.style.visibility=fogO>0.001?'visible':'hidden';
  fog.style.transform='translateY('+((1-fade(0.64,0.88,p))*46-6).toFixed(1)+'%) scale('+(1+0.22*fade(0.64,0.88,p)).toFixed(3)+')';
  sceneP=p; fogAmt=fogO;
  groundGlow.style.opacity=Math.min(1,0.25+0.75*fade(0.2,0.92,p)).toFixed(3);
  /* --- arrival: head, then framed cards rise in a row --- */
  var wrapO=fade(0.78,0.86,p);
  cardsWrap.style.opacity=wrapO.toFixed(3);
  cardsWrap.style.visibility=wrapO>0.001?'visible':'hidden';
  cardsWrap.style.pointerEvents=p>0.92?'auto':'none';
  var cardsInert=p<0.92; if(cardsWrap.inert!==cardsInert) cardsWrap.inert=cardsInert;
  var headO=fade(0.8,0.89,p);
  scHead.style.opacity=headO.toFixed(3);
  scHead.style.transform='translateY('+((1-headO)*30).toFixed(1)+'px)';
  cardEls.forEach(function(card,i){
    var o=fade(0.82+i*0.025,0.9+i*0.025,p);
    card.style.opacity=o.toFixed(3);
    card.style.transform='translateY('+((1-o)*64).toFixed(1)+'px) rotate('+((1-o)*(i%2?1.4:-1.4)).toFixed(2)+'deg)';
  });
  var footO=fade(0.94,0.995,p);
  scFoot.style.opacity=footO.toFixed(3);
  scFoot.style.transform='translateY('+((1-footO)*18).toFixed(1)+'px)';
  bar.style.transform='scaleX('+p.toFixed(4)+')';
}

refreshSceneCache(); sizeCanvas(); readScroll(); scrollDirty=false;
shownProg=targetProg; applyScene(shownProg);
var lastT=performance.now(), lastProg=shownProg, lastApplied=shownProg;
var animateRunning=false,lastRainT=0;
function ensureAnimate(){
  if(!animateRunning){ animateRunning=true; lastT=performance.now();
    requestAnimationFrame(animate); }
}
function animate(now){
  try{
    var dt=Math.min((now-lastT)/1000,0.05); lastT=now;
    if(scrollDirty){ scrollDirty=false; readScroll(); }
    if(reducedMotion) shownProg=targetProg;
    else shownProg+=(targetProg-shownProg)*(1-Math.exp(-6.5*dt));
    if(Math.abs(targetProg-shownProg)<0.0004) shownProg=targetProg;
    var velocity=dt>0?(shownProg-lastProg)/dt:0; lastProg=shownProg;
    var pointerMoving=false;
    if(finePointer && !reducedMotion && !document.body.classList.contains('ce-intro-active') && !document.body.classList.contains('in-sections')){
      var ease=Math.min(1,dt*4);
      smoothX+=(pointerX-smoothX)*ease; smoothY+=(pointerY-smoothY)*ease;
      pointerMoving=Math.abs(pointerX-smoothX)>0.001||Math.abs(pointerY-smoothY)>0.001;
    }
    var covered=document.body.classList.contains('in-sections');
    var introCover=document.body.classList.contains('ce-intro-active');
    if(!covered&&!introCover&&(Math.abs(shownProg-lastApplied)>0.00005||pointerMoving)){
      applyScene(shownProg); lastApplied=shownProg;
    }
    var rainOn=!covered&&!introCover&&!document.hidden;
    canvas.style.opacity=rainOn?'1':'0';
    if(rainOn&&now-lastRainT>=33){ drawRain(Math.min((now-lastRainT)/1000,0.05),now/1000,velocity); lastRainT=now; }
    /* park once settled under the intro or inside the sections;
       the passive scroll listener wakes the loop again */
    if((covered||introCover)&&shownProg===targetProg&&!scrollDirty){ animateRunning=false; return; }
  }catch(e){ errBox.style.display='block'; errBox.textContent='Renderer note: '+e.message; }
  requestAnimationFrame(animate);
}
ensureAnimate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0);});else setTimeout(init,0);
})();
