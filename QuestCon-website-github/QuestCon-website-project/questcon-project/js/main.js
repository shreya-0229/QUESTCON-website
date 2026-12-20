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
  figure.innerHTML='<div class="char-frame"><img src="'+d.image+'" alt="'+d.character+', your guide for '+d.label+'" loading="eager" fetchpriority="low">'+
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
  /* gate arch across the street */
  var gateMat=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.88});
  [-8.6,8.6].forEach(function(x){
    var pillar=new THREE.Mesh(new THREE.BoxGeometry(.3,11,.3),gateMat);
    pillar.position.set(x,5.5,z+7); scene.add(pillar);
  });
  var beam=new THREE.Mesh(new THREE.BoxGeometry(17.8,.3,.3),gateMat);
  beam.position.set(0,11,z+7); scene.add(beam);
  var beam2=new THREE.Mesh(new THREE.BoxGeometry(17.8,.12,.12),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}));
  beam2.position.set(0,10.3,z+7); scene.add(beam2);
  /* vertical sign on the stop side */
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(3.1,12.4),
    new THREE.MeshBasicMaterial({map:signTex(d),transparent:true,opacity:.94,side:THREE.DoubleSide}));
  sign.position.set(side*11.6,8.6,z+1); sign.rotation.y=side*-0.32; scene.add(sign);
  var frame=new THREE.Mesh(new THREE.BoxGeometry(.24,12.8,.24),gateMat);
  frame.position.set(side*11.6,8.6,z+.6); scene.add(frame);
  var glow=glowSprite(d.color,18,.26); glow.position.set(side*11.6,8.6,z+2.5); scene.add(glow);
  var lamp=new THREE.PointLight(col,1.5,42); lamp.position.set(side*6,7,z+3); scene.add(lamp);
  /* holo ring above gate */
  var ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,.06,10,48),gateMat);
  ring.position.set(0,13.4,z+7); scene.add(ring); blinkers.push(ring);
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

/* ---------- fly-in entry: rush through a neon corridor into Night City ---------- */
var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var entryEl=document.getElementById('entry'), skipEl=document.getElementById('skipEntry');
var entry={active:false,elapsed:0,last:0,graceUntil:0,dur:3400,group:null,mats:[],glitched:false,parts:null};
var entryPlayedOnce=false;
function knownSectionHash(){
  var known={about:1,crew:1,domains:1,event:1,prizes:1,sponsors:1,faq:1};
  return !!known[(location.hash||'').slice(1)];
}
function entryWanted(){
  /* play on every fresh open; only a deliberate Skip or a deep link to a
     real section suppresses it (a restored scroll position or an unknown
     hash from the embedding shell must not) */
  return !window.__entrySkipped && !knownSectionHash();
}
function buildCorridor(){
  var portrait=window.innerWidth<window.innerHeight;
  var halfW=portrait?5.4:11, frameTop=portrait?11.6:13.2, frameH=portrait?11.8:13.4;
  var group=new THREE.Group(), mats=[];
  var palette=[0x00e5ff,0xff2a6d,0x7c4dff,0xfcee0a];
  var frameMats=palette.map(function(c){
    var m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,fog:false});
    mats.push(m); return m;
  });
  /* gate frames rushing past on both sides: thick bars, long corridor,
     each one grows huge and whips past the screen edges as we fly through */
  var horiz=new THREE.BoxGeometry(halfW*2,.38,.38), vert=new THREE.BoxGeometry(.38,frameH,.38);
  for(var i=0;i<16;i++){
    var z=148-i*6.8, mat=frameMats[i%4];
    var top=new THREE.Mesh(horiz,mat); top.position.set(0,frameTop,z); group.add(top);
    var bot=new THREE.Mesh(horiz,mat); bot.position.set(0,frameTop-frameH,z); group.add(bot);
    [-halfW,halfW].forEach(function(x){
      var side=new THREE.Mesh(vert,mat); side.position.set(x,frameTop-frameH/2,z); group.add(side);
    });
  }
  /* runway light strips on the floor */
  [[-halfW*.55,0x00e5ff],[halfW*.55,0xff2a6d]].forEach(function(s){
    var m=new THREE.MeshBasicMaterial({color:s[1],transparent:true,opacity:0,fog:false}); mats.push(m);
    var strip=new THREE.Mesh(new THREE.BoxGeometry(.2,.06,112),m);
    strip.position.set(s[0],.02,97); group.add(strip);
  });
  /* pixel-light walls */
  var N=1100, pos=new Float32Array(N*3), col=new Float32Array(N*3), cTmp=new THREE.Color();
  for(var j=0;j<N;j++){
    pos[j*3]=(j%2===0?-1:1)*(halfW+(Math.random()-.5)*2.2);
    pos[j*3+1]=Math.random()*14.5-0.4;
    pos[j*3+2]=44+Math.random()*110;
    cTmp.setHex(palette[Math.floor(Math.random()*4)]);
    col[j*3]=cTmp.r; col[j*3+1]=cTmp.g; col[j*3+2]=cTmp.b;
  }
  var pGeo=new THREE.BufferGeometry();
  pGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  pGeo.setAttribute('color',new THREE.BufferAttribute(col,3));
  var dotTex=canvasTex(64,64,function(g){
    var gr=g.createRadialGradient(32,32,2,32,32,32);
    gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.4,'rgba(255,255,255,.85)');
    gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr; g.fillRect(0,0,64,64);
  });
  var pMat=new THREE.PointsMaterial({size:.58,map:dotTex,vertexColors:true,transparent:true,
    opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  mats.push(pMat); group.add(new THREE.Points(pGeo,pMat));
  /* speed streaks */
  var S=190, sPos=new Float32Array(S*6), sCol=new Float32Array(S*6);
  for(var k=0;k<S;k++){
    var ang=Math.random()*Math.PI*2, rad=3.2+Math.random()*(halfW-2.2);
    var x=Math.cos(ang)*rad, y=6.4+Math.sin(ang)*rad*.72, z2=44+Math.random()*110;
    sPos[k*6]=x; sPos[k*6+1]=y; sPos[k*6+2]=z2;
    sPos[k*6+3]=x; sPos[k*6+4]=y; sPos[k*6+5]=z2+5.5;
    cTmp.setHex(palette[Math.floor(Math.random()*4)]);
    sCol[k*6]=cTmp.r; sCol[k*6+1]=cTmp.g; sCol[k*6+2]=cTmp.b;
    sCol[k*6+3]=cTmp.r; sCol[k*6+4]=cTmp.g; sCol[k*6+5]=cTmp.b;
  }
  var sGeo=new THREE.BufferGeometry();
  sGeo.setAttribute('position',new THREE.BufferAttribute(sPos,3));
  sGeo.setAttribute('color',new THREE.BufferAttribute(sCol,3));
  var sMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0,
    depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  mats.push(sMat); group.add(new THREE.LineSegments(sGeo,sMat));
  return {group:group,mats:mats};
}
function clamp01(v){ return Math.min(1,Math.max(0,v)); }
function seg(p,a,b){ return clamp01((p-a)/(b-a)); }
function onEntryPointer(){
  /* ignore the tap/click that opened the page if it leaks through */
  if(performance.now()<entry.graceUntil) return;
  finishEntry();
}
function onEntryKey(e){ if(e.key==='Escape') finishEntry(); }
function startEntry(){
  if(entry.active || window.__entrySkipped) return;
  if(window.__entrySafety){ clearTimeout(window.__entrySafety); window.__entrySafety=null; }
  window.scrollTo(0,0); targetProg=0; shownProg=0;
  var heroEl=document.getElementById('hero');
  entry.parts={
    presents:heroEl.querySelector('.presents'), title:heroEl.querySelector('h1'),
    sub:heroEl.querySelector('.sub'), tag:heroEl.querySelector('.tag'),
    cta:heroEl.querySelector('.cta'), sponsors:heroEl.querySelector('.hero-sponsors')
  };
  var built=buildCorridor();
  entry.group=built.group; entry.mats=built.mats;
  scene.add(entry.group);
  entry.active=true; entryPlayedOnce=true;
  entry.elapsed=0; entry.last=0; entry.glitched=false;
  entry.graceUntil=performance.now()+700;
  document.documentElement.classList.remove('entry-pending');
  document.body.classList.add('entrying');
  entryEl.style.display='block'; entryEl.style.transition='none'; entryEl.style.opacity='1';
  skipEl.style.display='block';
  /* far-away start frame immediately, so a replay never flashes the hero */
  cityBg.style.transform='scale(0.34) translate(0%,0%)';
  cityBg.style.filter='brightness(0.5)';
  entry.parts.presents.style.opacity='0';
  entry.parts.title.style.opacity='0';
  entry.parts.sub.style.opacity='0';
  entry.parts.tag.style.opacity='0';
  entry.parts.cta.style.opacity='0';
  entry.parts.cta.style.pointerEvents='none';
  if(entry.parts.sponsors) entry.parts.sponsors.style.opacity='0';
  /* only a deliberate tap on the overlay, the Skip button, or Escape ends
     it early; scroll is locked (body.entrying) instead of skipping, so
     scroll momentum from opening the page can't kill the zoom */
  entryEl.addEventListener('pointerdown',onEntryPointer);
  skipEl.addEventListener('click',skipEntry);
  window.addEventListener('keydown',onEntryKey);
}
function finishEntry(){
  if(!entry.active) return;
  entry.active=false; entry.last=0;
  document.body.classList.remove('entrying');
  document.documentElement.classList.remove('entry-pending');
  entryEl.removeEventListener('pointerdown',onEntryPointer);
  skipEl.removeEventListener('click',skipEntry);
  window.removeEventListener('keydown',onEntryKey);
  skipEl.style.display='none';
  entryEl.style.transition='opacity .3s ease';
  entryEl.style.opacity='0';
  setTimeout(function(){ entryEl.style.display='none'; },320);
  if(entry.group){
    scene.remove(entry.group);
    entry.group.traverse(function(o){
      if(o.geometry) o.geometry.dispose();
      if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); }
    });
    entry.group=null; entry.mats=[];
  }
  if(entry.parts){
    Object.keys(entry.parts).forEach(function(k){
      entry.parts[k].style.opacity=''; entry.parts[k].style.transform='';
      entry.parts[k].style.pointerEvents=''; entry.parts[k].style.filter='';
    });
    entry.parts.title.classList.remove('glitching');
  }
  cityBg.style.filter='';
  camera.fov=(window.innerWidth<window.innerHeight)?74:62;
  camera.updateProjectionMatrix();
}
function skipEntry(){
  if(performance.now()<entry.graceUntil) return;
  finishEntry();
}
/* drives the zoom: camera flies 152 -> 44 through the corridor while the
   city background grows from far away (scale .34) to full screen (1.08),
   FOV warps wide mid-rush, and the title grows from tiny to hero size.
   Returns true while running. */
function driveEntry(now){
  if(!entry.active) return false;
  /* clock accumulates only visible frame time, capped per frame: if the
     page loads hidden or the panel is still opening, the zoom waits
     instead of playing out unseen and landing on the hero */
  if(!entry.last) entry.last=now;
  var dt=Math.min(now-entry.last,250); entry.last=now;
  if(document.hidden) return true;
  entry.elapsed+=dt;
  var p=clamp01(entry.elapsed/entry.dur);
  var rush=1-Math.pow(1-p,2); /* fast zoom, gentle settle into the hero */
  var baseFov=(window.innerWidth<window.innerHeight)?74:62;
  /* telephoto-tight at the far start, warp-wide at peak speed, normal at rest */
  var bell=Math.max(0,Math.sin(Math.PI*Math.min(1,p*1.02)));
  camera.fov=baseFov-6*(1-seg(p,0,.25))+28*Math.pow(bell,1.5)*seg(p,.05,.3);
  camera.updateProjectionMatrix();
  camera.position.set(Math.sin(p*Math.PI*2)*0.8*(1-p),7.4-rush*0.9,152-rush*108);
  camera.lookAt(0,9,-60);
  camera.rotation.z+=Math.sin(p*Math.PI*3)*0.035*(1-p); /* slight flight roll */
  streetGlow.position.set(0,9,camera.position.z-26);
  var fade=seg(p,0,.06)*(1-seg(p,.82,.97));
  entry.mats.forEach(function(m){ m.opacity=fade*.95; });
  entryEl.style.opacity=String(1-seg(p,.18,.78));
  /* the zoom itself: geometric growth, like approaching a real place */
  var zoom=0.34*Math.pow(1.08/0.34,rush);
  cityBg.style.transform='scale('+zoom.toFixed(4)+') translate(0%,0%)';
  cityBg.style.filter='brightness('+(0.5+0.5*rush).toFixed(3)+')';
  var parts=entry.parts;
  var tp=seg(p,.42,.82), te=1-Math.pow(1-tp,3);
  var ts=0.15*Math.pow(1/0.15,te)+0.05*Math.sin(tp*Math.PI)*tp; /* tiny -> full, slight overshoot */
  parts.title.style.opacity=String(seg(p,.42,.58));
  parts.title.style.transform='rotate(-2deg) scale('+ts.toFixed(4)+')';
  parts.title.style.filter='blur('+((1-te)*7).toFixed(2)+'px)';
  if(p>.8&&!entry.glitched){ entry.glitched=true; parts.title.classList.add('glitching'); }
  parts.presents.style.opacity=String(seg(p,.62,.8));
  parts.sub.style.opacity=String(seg(p,.72,.88));
  parts.sub.style.transform='translateY('+((1-seg(p,.72,.88))*16).toFixed(1)+'px)';
  parts.tag.style.opacity=String(seg(p,.8,.93));
  parts.tag.style.transform='translateY('+((1-seg(p,.8,.93))*14).toFixed(1)+'px)';
  parts.cta.style.opacity=String(seg(p,.87,1));
  parts.cta.style.transform='translateY('+((1-seg(p,.87,1))*12).toFixed(1)+'px)';
  if(parts.sponsors){
    parts.sponsors.style.opacity=String(seg(p,.9,1));
    parts.sponsors.style.transform='translateY('+((1-seg(p,.9,1))*12).toFixed(1)+'px)';
  }
  if(p>=1) finishEntry();
  return true;
}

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
var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var hero=document.getElementById('hero'), socials=document.getElementById('socials'),
    finale=document.getElementById('finale'), bar=document.getElementById('bar'),
    hudNow=document.getElementById('hudNow'), hudCount=document.getElementById('hudCount');
var targetProg=0, shownProg=0, activeStop=-1;
var spacerEl=document.getElementById('spacer');
function walkMax(){ return Math.max(1,spacerEl.offsetHeight-window.innerHeight); }
var tabEls=Array.prototype.slice.call(document.querySelectorAll('nav.tabs a.tab'));
var sectionIds=['about','crew','domains','event','prizes','sponsors','faq'];
function setTab(id){
  tabEls.forEach(function(a){ a.classList.toggle('on',a.getAttribute('data-tab')===id); });
}
function docTop(el){ return el.getBoundingClientRect().top+window.scrollY; }
function updateTab(){
  var y=window.scrollY, headerH=document.querySelector('header').offsetHeight;
  if(y<spacerEl.offsetHeight-window.innerHeight*0.55){ setTab('world'); return; }
  var current='about';
  sectionIds.forEach(function(id){
    var el=document.getElementById(id);
    if(el&&docTop(el)-headerH-90<=y) current=id;
  });
  setTab(current);
}
function readScroll(){
  targetProg=Math.min(1,Math.max(0,window.scrollY/walkMax()));
  updateTab();
}
function scrollSmart(top){
  var far=Math.abs(top-window.scrollY)>window.innerHeight*3;
  window.scrollTo({top:top,behavior:(reducedMotion||far)?'auto':'smooth'});
}
function goTo(stop){ scrollSmart(walkMax()*(stop/(STOPS-1))); }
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
    if(id==='world'){ goTo(0); setTab('world'); } else goSection(id);
  });
});
document.querySelectorAll('[data-section]').forEach(function(b){
  b.addEventListener('click',function(){ goSection(b.getAttribute('data-section')); });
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
/* start now if visible; if the page was loaded hidden (preloaded panel),
   wait until it is actually shown so the zoom is seen from frame one.
   Returning to the page at the hero after being away replays the entry,
   which covers shells that keep the page alive when the panel closes. */
var hiddenAt=0;
document.addEventListener('visibilitychange',function(){
  if(document.hidden){ hiddenAt=performance.now(); return; }
  var away=hiddenAt?performance.now()-hiddenAt:0; hiddenAt=0;
  if(entry.active){ entry.last=0; return; }
  if(!entryPlayedOnce){ if(entryWanted()) startEntry(); return; }
  if(away>2000 && entryWanted() && window.scrollY<window.innerHeight*0.6) startEntry();
});
window.addEventListener('pageshow',function(e){
  if(e.persisted && !entry.active && entryWanted() &&
     window.scrollY<window.innerHeight*0.6) startEntry();
});
if(entryWanted()){
  if(!document.hidden) startEntry();
  /* else: entry-pending holds the far-away start frame until visible */
} else document.documentElement.classList.remove('entry-pending');

var clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  try{
    var dt=Math.min(clock.getDelta(),0.05), t=clock.elapsedTime;
    shownProg+=(targetProg-shownProg)*Math.min(1,dt*4.5); /* buttery camera lag */
    if(Math.abs(targetProg-shownProg)<0.0004) shownProg=targetProg;
    var entering=driveEntry(performance.now());
    if(!entering){
      placeCamera(shownProg,t);
      /* anime street parallax: slow zoom toward the vanishing point + gentle
         side-pan per stop, so scrolling feels like walking down the road */
      var bf=shownProg*(STOPS-1), bidx=Math.min(Math.floor(bf),STOPS-2), bt=smooth(bf-bidx);
      var panStops=[0,-1.1,1.1,-1.1,1.1,-1.1,1.1,-1.1,1.1,0];
      var panX=panStops[bidx]+(panStops[bidx+1]-panStops[bidx])*bt;
      var zoom=reducedMotion?1.08:(1.08+shownProg*0.38);
      cityBg.style.transform='scale('+zoom.toFixed(4)+') translate('+(reducedMotion?0:panX).toFixed(3)+'%,'+(-shownProg*1.1).toFixed(3)+'%)';
    }
    bar.style.width=(shownProg*100)+'%';
    setActive(Math.round(shownProg*(STOPS-1)));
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
    renderer.render(scene,camera);
  }catch(e){ errBox.style.display='block'; errBox.textContent='Renderer note: '+e.message; }
}
animate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0);});else setTimeout(init,0);
})();
