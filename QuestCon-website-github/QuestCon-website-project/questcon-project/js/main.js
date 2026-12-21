(function(){
"use strict";
function init(){
var errBox=document.getElementById('err');
window.addEventListener('error',function(e){ errBox.style.display='block'; errBox.textContent='Renderer note: '+(e.message||'error'); });

/* walk stops: event details, not domains (domains live in their own
   section below). One side character card, other side the written detail. */
var DETAILS=[
 {label:"The Gig",title:"QUESTCON '27",sub:"Hybrid CTF",color:"#00e5ff",character:"David Martinez",image:"assets/images/characters/david-martinez-cutout.webp",focus:"center 25%",sign:"QUESTCON",line:"Night City's flag hunt, run by OWASP PCCoE.",facts:["OWASP PCCoE","Online + Offline"]},
 {label:"Dates",title:"23\u201324 JAN",sub:"January 2027",color:"#ff2a6d",character:"Lucy",image:"assets/images/characters/lucy-cutout.webp",focus:"center 24%",sign:"DATES",line:"Two days. One city. Every flag counts.",facts:["23 Jan 2027","24 Jan 2027"]},
 {label:"Time",title:"24 HOURS",sub:"10 AM \u2192 10 AM IST",color:"#fcee0a",character:"Kiwi",image:"assets/images/characters/kiwi-cutout.webp",focus:"center 22%",sign:"24HRS",line:"The clock starts 23 Jan, 10 AM IST \u2014 and doesn't stop.",facts:["Starts 23 Jan \u00b7 10 AM","Ends 24 Jan \u00b7 10 AM"]},
 {label:"Registration",title:"FREE ENTRY",sub:"Registration open now",color:"#7c4dff",character:"Maine",image:"assets/images/characters/maine-cutout.webp",focus:"center 25%",sign:"REGISTER",line:"Grab your spot on CTF7 before the gate closes.",facts:["Closes 22 Jan 2027","questcon.ctf7.com"]},
 {label:"Team Size",title:"TEAMS 1\u20135",sub:"Solo runners welcome",color:"#00ffb3",character:"Dorio",image:"assets/images/characters/dorio-cutout.webp",focus:"center 25%",sign:"TEAMS",line:"Run solo or bring your whole crew \u2014 up to five.",facts:["Solo OK","Crew of 5 max"]},
 {label:"Mode",title:"ONLINE +<br>OFFLINE",sub:"Hybrid CTF",color:"#ff7a00",character:"Falco",image:"assets/images/characters/falco-cutout.webp",focus:"center 30%",sign:"HYBRID",line:"Jack in from anywhere, or show up in person.",facts:["Play from anywhere","Or on-site"]},
 {label:"Prizes",title:"\u20b915,000",sub:"Online prize pool",color:"#ff4dd8",character:"Pilar",image:"assets/images/characters/pilar-cutout.webp",focus:"center 28%",sign:"PRIZES",line:"\u20b920,000 offline prize pool (tentative).",facts:["Online pool \u20b915,000","Offline pool \u20b920,000 tentative"]},
 {label:"Who Can Join",title:"BEGINNERS<br>WELCOME",sub:"9 domains to explore",color:"#4dc3ff",character:"Rebecca",image:"assets/images/characters/rebecca-cutout.webp",focus:"center 25%",sign:"WELCOME",line:"First CTF? Perfect. Pick a district below and start.",facts:["9 domains","Domains below \u2193"]}
];
var STOPS=DETAILS.length+2; // hero + detail stops + finale

/* ---------- build cards + rail ---------- */
var cardsEl=document.getElementById('cards'), charactersEl=document.getElementById('characters'),
    railEl=document.getElementById('rail'), cardEls=[], characterEls=[], railEls=[];
DETAILS.forEach(function(d,i){
  var figure=document.createElement('figure');
  figure.className='character'+(i%2===1?' flip':'');
  figure.style.setProperty('--accent',d.color);
  figure.style.setProperty('--focus',d.focus);
  figure.setAttribute('aria-label',d.character+' presents '+d.label);
  figure.style.display='none';
  figure.innerHTML='<div class="char-frame">'+
    '<img class="char-ghost ghost-back" src="'+d.image+'" alt="" aria-hidden="true" loading="eager" fetchpriority="low">'+
    '<img class="char-ghost ghost-rim" src="'+d.image+'" alt="" aria-hidden="true" loading="eager" fetchpriority="low">'+
    '<img src="'+d.image+'" alt="'+d.character+', your guide for '+d.label+'" loading="eager" fetchpriority="low">'+
    '<div class="char-shade"></div><div class="char-index">0'+(i+1)+' / 0'+DETAILS.length+'</div>'+
    '<div class="char-name">'+d.character.split(' ')[0]+'</div>'+
    '<div class="char-ep">EP.0'+(i+1)+'</div></div>'+
    '<figcaption class="char-info"><div class="char-kicker">Stop 0'+(i+1)+' // '+d.label+'</div>'+
    '<h2>'+d.title+'</h2><div class="char-district">'+d.sub+'</div>'+
    '<blockquote>&ldquo;'+d.line+'&rdquo;</blockquote>'+
    '<div class="char-facts">'+d.facts.map(function(f){return '<span>'+f+'</span>';}).join('')+'</div>'+
    '<div class="row"><a class="btn btn-yellow" href="https://questcon.ctf7.com/" target="_blank" rel="noopener">Register →</a>'+
    '<button class="next-link" type="button" data-next="'+(i+2)+'" aria-label="Next stop">Next ↓</button></div></figcaption>'+
    '<div class="char-base"></div>';
  charactersEl.appendChild(figure); characterEls.push(figure);
  var b=document.createElement('button'); b.type='button';
  b.setAttribute('aria-label','Go to '+d.label);
  b.innerHTML='0'+(i+1)+'<span class="lbl">'+d.label+'</span>';
  b.addEventListener('click',function(){ goTo(i+1); });
  railEl.appendChild(b); railEls.push(b);
});

/* ---------- three.js Night City ---------- */
var canvas=document.getElementById('city');
var cityBg=document.getElementById('citybg');
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:false,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
renderer.setClearColor(0x000000,0); /* transparent: detailed anime street shows through */
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
var scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x341238,0.004);
var camera=new THREE.PerspectiveCamera(62,1,0.1,600);

scene.add(new THREE.HemisphereLight(0x8a7bff,0x0a0a18,0.85));
var moon=new THREE.DirectionalLight(0xbfd4ff,0.9); moon.position.set(-30,60,20); scene.add(moon);
var streetGlow=new THREE.PointLight(0xff2a6d,1.4,90); streetGlow.position.set(0,10,-40); scene.add(streetGlow);

function canvasTex(w,h,draw){
  var c=document.createElement('canvas'); c.width=w; c.height=h;
  draw(c.getContext('2d'),w,h);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t;
}
var blinkers=[]; /* low-poly towers removed: the detailed anime street is the environment; 3D keeps gates, rain, traffic, portal */

/* ---------- stop gates + vertical neon signs ---------- */
function signTex(d){
  return canvasTex(192,768,function(g,w,h){
    g.fillStyle='rgba(4,5,16,.92)'; g.fillRect(0,0,w,h);
    g.strokeStyle=d.color; g.lineWidth=7; g.strokeRect(12,12,w-24,h-24);
    g.fillStyle=d.color; g.textAlign='center';
    
    g.font='900 68px Orbitron, sans-serif';
    var label=d.sign;
    var step=Math.min(78,(h-170)/label.length);
    for(var i=0;i<label.length;i++) g.fillText(label[i],w/2,112+i*step);
    g.font='28px "Share Tech Mono", monospace'; g.fillStyle='#ffffff';
    g.fillText('QUESTCON',w/2,h-46);
  });
}
function glowSprite(color,scale,opacity){
  var t=canvasTex(128,128,function(g){
    var gr=g.createRadialGradient(64,64,2,64,64,64);
    gr.addColorStop(0,'rgba(255,255,255,.9)'); gr.addColorStop(.35,color); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,128,128);
  });
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:opacity,depthWrite:false}));
  s.scale.set(scale,scale,1); return s;
}
var DISTRICT_Z=function(i){ return -14-i*30; };
DETAILS.forEach(function(d,i){
  var z=DISTRICT_Z(i), side=i%2===0?-1:1, col=new THREE.Color(d.color);
  /* gate arch across the street, set well down-street (z-9) so at a stop it
     reads as a distant neon arch behind the character instead of a huge
     thin frame slicing across the cut-out and info panel; scrolling to the
     next stop walks you through it */
  var gateMat=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5});
  [-9.4,9.4].forEach(function(x){
    var pillar=new THREE.Mesh(new THREE.BoxGeometry(.18,11,.18),gateMat);
    pillar.position.set(x,5.5,z-9); scene.add(pillar);
  });
  var beam=new THREE.Mesh(new THREE.BoxGeometry(19,.18,.18),gateMat);
  beam.position.set(0,11,z-9); scene.add(beam);
  var beam2=new THREE.Mesh(new THREE.BoxGeometry(19,.08,.08),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.45}));
  beam2.position.set(0,10.35,z-9); scene.add(beam2);
  /* vertical sign on the stop side */
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(3.1,12.4),
    new THREE.MeshBasicMaterial({map:signTex(d),transparent:true,opacity:.88,side:THREE.DoubleSide}));
  sign.position.set(side*12.4,8.6,z-2); sign.rotation.y=side*-0.32; scene.add(sign);
  var frame=new THREE.Mesh(new THREE.BoxGeometry(.18,12.8,.18),gateMat);
  frame.position.set(side*12.4,8.6,z-2.4); scene.add(frame);
  var glow=glowSprite(d.color,13,.18); glow.position.set(side*12.4,8.6,z-.5); scene.add(glow);
  var lamp=new THREE.PointLight(col,1.5,42); lamp.position.set(side*6,7,z+3); scene.add(lamp);
  /* holo ring above gate */
  var ring=new THREE.Mesh(new THREE.TorusGeometry(1.6,.05,10,48),gateMat);
  ring.position.set(0,12.6,z-9); scene.add(ring); blinkers.push(ring);
});

/* ---------- portal finale ---------- */
var PORTAL_Z=DISTRICT_Z(DETAILS.length-1)-46;
(function(){
  var ringMat=new THREE.MeshBasicMaterial({color:0xfcee0a});
  [11,8.6].forEach(function(r,i){
    var ring=new THREE.Mesh(new THREE.TorusGeometry(r,.32-i*.1,12,72),
      new THREE.MeshBasicMaterial({color:i?0xff2a6d:0xfcee0a}));
    ring.position.set(0,12,PORTAL_Z); scene.add(ring); blinkers.push(ring);
  });
  var discTex=canvasTex(512,512,function(g){
    var gr=g.createRadialGradient(256,256,10,256,256,256);
    gr.addColorStop(0,'rgba(255,255,255,.98)'); gr.addColorStop(.3,'rgba(0,229,255,.75)');
    gr.addColorStop(.65,'rgba(255,42,109,.5)'); gr.addColorStop(1,'rgba(20,0,60,0)');
    g.fillStyle=gr; g.fillRect(0,0,512,512);
  });
  var disc=new THREE.Mesh(new THREE.CircleGeometry(10.6,48),
    new THREE.MeshBasicMaterial({map:discTex,transparent:true,depthWrite:false}));
  disc.position.set(0,12,PORTAL_Z-.5); scene.add(disc);
  var glow=glowSprite('rgba(252,238,10,.8)',64,.5); glow.position.set(0,12,PORTAL_Z+3); scene.add(glow);
  var lamp=new THREE.PointLight(0xfcee0a,2.2,90); lamp.position.set(0,12,PORTAL_Z+14); scene.add(lamp);
  [-13,13].forEach(function(x){
    var p=new THREE.Mesh(new THREE.BoxGeometry(1.2,24,1.2),ringMat);
    p.position.set(x,12,PORTAL_Z+2); scene.add(p);
  });
})();

/* ---------- rain + flying traffic ---------- */
var RAIN=900, rainPos=new Float32Array(RAIN*3);
for(var ri=0;ri<RAIN;ri++){ rainPos[ri*3]=(Math.random()-.5)*70; rainPos[ri*3+1]=Math.random()*42; rainPos[ri*3+2]=50-Math.random()*380; }
var rainGeo=new THREE.BufferGeometry(); rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
var rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0x9fd8ff,size:.16,transparent:true,opacity:.65}));
scene.add(rain);
var vehicles=[];
for(var vi=0;vi<14;vi++){
  var v=new THREE.Group();
  var body=new THREE.Mesh(new THREE.BoxGeometry(3.4,.5,1.1),
    new THREE.MeshStandardMaterial({color:0x39406e,roughness:.3,metalness:.8,emissive:0x1a2044}));
  var light=new THREE.Mesh(new THREE.BoxGeometry(3.5,.16,.3),
    new THREE.MeshBasicMaterial({color:vi%3===0?0xff2a6d:(vi%3===1?0x00e5ff:0xfcee0a)}));
  light.position.y=-.2; v.add(body); v.add(light);
  v.position.set((Math.random()-.5)*90,17+Math.random()*16,40-Math.random()*340);
  v.userData.speed=(Math.random()<.5?-1:1)*(14+Math.random()*18);
  scene.add(v); vehicles.push(v);
}

var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- camera path (scroll = walking) ---------- */
var KEYS=[{p:[0,6.5,44],l:[0,9,-60]}];
DETAILS.forEach(function(d,i){
  var side=i%2===0?-1:1;
  KEYS.push({p:[side*-2.6,3.4,DISTRICT_Z(i)+24],l:[side*6.5,7.5,DISTRICT_Z(i)-4]});
});
KEYS.push({p:[0,5,PORTAL_Z+42],l:[0,12,PORTAL_Z]});
function smooth(t){ return t*t*(3-2*t); }
function placeCamera(prog,time){
  var f=prog*(STOPS-1), idx=Math.min(Math.floor(f),STOPS-2), t=smooth(f-idx);
  var a=KEYS[idx], b=KEYS[idx+1];
  var px=a.p[0]+(b.p[0]-a.p[0])*t, py=a.p[1]+(b.p[1]-a.p[1])*t, pz=a.p[2]+(b.p[2]-a.p[2])*t;
  var lx=a.l[0]+(b.l[0]-a.l[0])*t, ly=a.l[1]+(b.l[1]-a.l[1])*t, lz=a.l[2]+(b.l[2]-a.l[2])*t;
  var bob=reducedMotion?0:Math.sin(time*2.1)*0.09; /* walking head-bob */
  camera.position.set(px,py+bob,pz);
  camera.lookAt(lx,ly,lz);
  streetGlow.position.set(px,9,pz-26);
}

/* ---------- scroll state + UI ---------- */
var hero=document.getElementById('hero'), socials=document.getElementById('socials'),
    finale=document.getElementById('finale'), bar=document.getElementById('bar'),
    hudNow=document.getElementById('hudNow'), hudCount=document.getElementById('hudCount');
var targetProg=0, shownProg=0, activeStop=-1;
var spacerEl=document.getElementById('spacer');
/* 3D cut-out parallax: desktop fine-pointer only. Phones keep the CSS float
   + ground shadow with vars at 0, so nothing jitters while scrolling. */
var finePointer=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
var pointerX=0, pointerY=0, smoothX=0, smoothY=0;
if(finePointer && !reducedMotion){
  window.addEventListener('pointermove',function(e){
    pointerX=(e.clientX/window.innerWidth)*2-1;
    pointerY=(e.clientY/window.innerHeight)*2-1;
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){
    pointerX=0; pointerY=0;
  });
}
function entryMax(){ return (window.__QuestConEntry&&window.__QuestConEntry.getEntryMax)?window.__QuestConEntry.getEntryMax():0; }
function walkMax(){ return Math.max(1,spacerEl.offsetHeight-window.innerHeight); }
var tabEls=Array.prototype.slice.call(document.querySelectorAll('nav.tabs a.tab'));
var sectionIds=['about','domains','event','prizes','sponsors','faq','contact'];
function setTab(id){
  tabEls.forEach(function(a){ a.classList.toggle('on',a.getAttribute('data-tab')===id); });
}
function docTop(el){ return el.getBoundingClientRect().top+window.scrollY; }
function updateTab(){
  var y=window.scrollY, headerH=document.querySelector('header').offsetHeight;
  if(y<entryMax()+spacerEl.offsetHeight-window.innerHeight*0.55){ setTab('world'); return; }
  var current='about';
  sectionIds.forEach(function(id){
    var el=document.getElementById(id);
    if(el&&docTop(el)-headerH-90<=y) current=id;
  });
  setTab(current);
}
function readScroll(){
  targetProg=Math.min(1,Math.max(0,(window.scrollY-entryMax())/walkMax()));
  updateTab();
}
function scrollSmart(top){
  var far=Math.abs(top-window.scrollY)>window.innerHeight*3;
  window.scrollTo({top:top,behavior:(reducedMotion||far)?'auto':'smooth'});
}
function goTo(stop){ scrollSmart(entryMax()+walkMax()*(stop/(STOPS-1))); }
function bypassIntro(fn){
  if(window.__QuestConEntry&&window.__QuestConEntry.bypassAndRun){ window.__QuestConEntry.bypassAndRun(fn); }
  else if(typeof fn==='function'){ fn(); }
}
function goSection(id){
  var el=document.getElementById(id); if(!el) return;
  var headerH=document.querySelector('header').offsetHeight;
  scrollSmart(docTop(el)-headerH+1);
  setTab(id);
}
window.goTo=goTo;
function setActive(stop){
  if(stop===activeStop) return; activeStop=stop;
  hero.style.opacity=stop===0?'1':'0'; hero.style.pointerEvents=stop===0?'':'none';
  socials.classList.toggle('on',stop===0||stop===STOPS-1);
  finale.style.display=stop===STOPS-1?'flex':'none';
  finale.classList.toggle('on',stop===STOPS-1);
  cardEls.forEach(function(c,i){
    if(stop===i+1){ c.style.display=''; requestAnimationFrame(function(){ c.classList.add('on'); }); }
    else { c.classList.remove('on'); c.style.display='none'; }
  });
  characterEls.forEach(function(character,i){
    if(stop===i+1){ character.style.display=''; requestAnimationFrame(function(){ character.classList.add('on'); }); }
    else { character.classList.remove('on'); character.style.display='none'; }
  });
  railEls.forEach(function(b,i){ b.classList.toggle('on',stop===i+1); });
  if(stop===0){ hudNow.textContent='Night City'; hudCount.textContent='Scroll ↓'; }
  else if(stop===STOPS-1){ hudNow.textContent='The Portal'; hudCount.textContent='0'+DETAILS.length+' / 0'+DETAILS.length; }
  else { hudNow.textContent=DETAILS[stop-1].label; hudCount.textContent='0'+stop+' / 0'+DETAILS.length; }
}
document.getElementById('walkBtn').addEventListener('click',function(){ goTo(1); });
document.getElementById('againBtn').addEventListener('click',function(){ goTo(0); });
document.getElementById('homeLink').addEventListener('click',function(e){ e.preventDefault(); goTo(0); });
document.getElementById('prevBtn').addEventListener('click',function(){ goTo(Math.max(0,activeStop-1)); });
document.getElementById('nextBtn').addEventListener('click',function(){ goTo(Math.min(STOPS-1,activeStop+1)); });
document.querySelectorAll('[data-goto]').forEach(function(a){
  a.addEventListener('click',function(e){ e.preventDefault(); goTo(parseInt(a.getAttribute('data-goto'),10)); });
});
document.querySelectorAll('[data-next]').forEach(function(b){
  b.addEventListener('click',function(){ goTo(parseInt(b.getAttribute('data-next'),10)); });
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
    bypassIntro(function(){
      if(id==='world'){ goTo(0); setTab('world'); } else goSection(id);
    });
  });
});
document.querySelectorAll('[data-section]').forEach(function(b){
  b.addEventListener('click',function(){ bypassIntro(function(){ goSection(b.getAttribute('data-section')); }); });
});
window.addEventListener('scroll',readScroll,{passive:true});

function resize(){
  var w=window.innerWidth,h=window.innerHeight;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=w<h?74:62;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize',function(){ resize(); readScroll(); });
resize(); readScroll(); setActive(0);
var clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  try{
    var dt=Math.min(clock.getDelta(),0.05), t=clock.elapsedTime;
    shownProg+=(targetProg-shownProg)*Math.min(1,dt*4.5); /* buttery camera lag */
    if(Math.abs(targetProg-shownProg)<0.0004) shownProg=targetProg;
    placeCamera(shownProg,t);
    /* anime street parallax: slow zoom toward the vanishing point + gentle
       side-pan per stop, so scrolling feels like walking down the road */
    var bf=shownProg*(STOPS-1), bidx=Math.min(Math.floor(bf),STOPS-2), bt=smooth(bf-bidx);
    var panStops=[0,-1.1,1.1,-1.1,1.1,-1.1,1.1,-1.1,1.1,0];
    var panX=panStops[bidx]+(panStops[bidx+1]-panStops[bidx])*bt;
    var zoom=reducedMotion?1.08:(1.08+shownProg*0.38);
    cityBg.style.transform='scale('+zoom.toFixed(4)+') translate('+(reducedMotion?0:panX).toFixed(3)+'%,'+(-shownProg*1.1).toFixed(3)+'%)';
    bar.style.width=(shownProg*100)+'%';
    setActive(Math.round(shownProg*(STOPS-1)));
    /* feed the active cut-out its 3D parallax: smoothed pointer position,
       scroll lean (tilt/slide while travelling between stops) and depth
       (slightly smaller until the stop settles). Desktop only. */
    if(finePointer && !reducedMotion){
      var ease=Math.min(1,dt*5);
      smoothX+=(pointerX-smoothX)*ease; smoothY+=(pointerY-smoothY)*ease;
      var stopFloat=shownProg*(STOPS-1), activeIdx=Math.round(stopFloat)-1;
      var activeChar=characterEls[activeIdx];
      if(activeChar){
        var lean=Math.max(-.5,Math.min(.5,stopFloat-(activeIdx+1)));
        activeChar.style.setProperty('--mx',smoothX.toFixed(3));
        activeChar.style.setProperty('--my',smoothY.toFixed(3));
        activeChar.style.setProperty('--lean',lean.toFixed(3));
        activeChar.style.setProperty('--depth',Math.min(1,Math.abs(lean)*2).toFixed(3));
      }
    }
    if(!reducedMotion){
      var rp=rainGeo.attributes.position.array;
      for(var i=0;i<RAIN;i++){ rp[i*3+1]-=dt*26; rp[i*3]+=dt*3; if(rp[i*3+1]<0) rp[i*3+1]=42; }
      rainGeo.attributes.position.needsUpdate=true;
      vehicles.forEach(function(v){ v.position.x+=v.userData.speed*dt;
        if(v.position.x>70)v.position.x=-70; if(v.position.x<-70)v.position.x=70; });
      blinkers.forEach(function(b,i){
        if(b.isSprite) b.material.opacity=0.35+0.6*Math.abs(Math.sin(t*1.6+i));
        else b.rotation.z+=dt*0.35;
      });
    }
    if(window.__QuestConEntry&&window.__QuestConEntry.isStageOpaque&&window.__QuestConEntry.isStageOpaque()) return;
    renderer.render(scene,camera);
  }catch(e){ errBox.style.display='block'; errBox.textContent='Renderer note: '+e.message; }
}
animate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0);});else setTimeout(init,0);
})();
