(function () {
  "use strict";

  var EVENT_START_ISO = "2027-01-23T10:00:00+05:30";

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function initCityEntry() {
    var stageEl = document.getElementById("city-entry-stage");
    var entrySpacerEl = document.getElementById("entry-spacer");
    if (!stageEl || !entrySpacerEl || typeof window.THREE === "undefined") {
      document.body.classList.remove("ce-intro-active");
      window.__QuestConEntry = {
        getEntryMax: function () { return 0; },
        isStageOpaque: function () { return false; },
        bypassAndRun: function (fn) { if (typeof fn === "function") fn(); }
      };
      return;
    }

    var THREE = window.THREE;
    var canvasEl = stageEl.querySelector(".ce-canvas");
    var backdropEl = stageEl.querySelector(".ce-backdrop");
    var ch1El = stageEl.querySelector(".ce-ch1");
    var cdEl = stageEl.querySelector(".ce-countdown");
    var skipBtnEl = stageEl.querySelector(".ce-skip-btn");

    var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var reducedMotion = reducedMotionQuery.matches;
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", function (e) {
        reducedMotion = e.matches;
      });
    }

    var isMobile = window.innerWidth < 768;
    var state = {
      rawP: 0,
      smoothedP: 0,
      stageOpacity: 1,
      backdropOpacity: 1,
      bypassed: false,
      mouseX: 0,
      mouseY: 0
    };

    function getEntryMax() {
      return entrySpacerEl ? entrySpacerEl.offsetHeight : 0;
    }

    function checkHashBypass() {
      var h = (window.location.hash || "").replace("#", "").toLowerCase();
      return ["about", "domains", "event", "prizes", "sponsors", "faq", "contact"].indexOf(h) !== -1;
    }

    function clearRevealFilters() {
      document.body.classList.remove("ce-revealing");
      document.body.style.removeProperty("--ce-bg-blur");
      document.body.style.removeProperty("--ce-bg-bright");
      document.body.style.removeProperty("--ce-bg-sat");
    }

    if (checkHashBypass()) {
      state.bypassed = true;
      document.body.classList.remove("ce-intro-active");
      clearRevealFilters();
      stageEl.classList.add("ce-hidden");
      state.stageOpacity = 0;
      state.backdropOpacity = 0;
    }

    /* ---------- Live Countdown Timer ---------- */
    function renderCountdown() {
      if (!cdEl) return;
      var diff = new Date(EVENT_START_ISO).getTime() - Date.now();
      if (diff <= 0) {
        cdEl.innerHTML =
          '<div class="ce-cd-live"><span class="ce-cd-dot"></span><span>GRID LIVE // COMPETITION ACTIVE</span></div>';
        return;
      }
      var days = Math.floor(diff / 86400000);
      var hrs = Math.floor((diff / 3600000) % 24);
      var mins = Math.floor((diff / 60000) % 60);
      var secs = Math.floor((diff / 1000) % 60);
      var units = [
        { label: "DAYS", val: String(days).padStart(2, "0") },
        { label: "HRS", val: String(hrs).padStart(2, "0") },
        { label: "MIN", val: String(mins).padStart(2, "0") },
        { label: "SEC", val: String(secs).padStart(2, "0") }
      ];
      cdEl.innerHTML = units
        .map(function (u) {
          return (
            '<div class="ce-cd-box"><span class="ce-cd-val">' +
            u.val +
            '</span><span class="ce-cd-lbl">' +
            u.label +
            "</span></div>"
          );
        })
        .join("");
    }
    renderCountdown();
    var countdownTimer = window.setInterval(renderCountdown, 1000);

    /* ---------- Procedural Three.js r186 Night City Entry Corridor ---------- */
    var disposableGeos = [];
    var disposableMats = [];
    var disposableTexs = [];

    function trackGeo(g) { disposableGeos.push(g); return g; }
    function trackMat(m) { disposableMats.push(m); return m; }
    function trackTex(t) { disposableTexs.push(t); return t; }

    function createFacadeTexture() {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 512;
      var ctx = c.getContext("2d");

      // Dark teal-slate architectural base adapted to Night City
      ctx.fillStyle = "#080d1a";
      ctx.fillRect(0, 0, 256, 512);

      ctx.fillStyle = "#0c1624";
      for (var rx = 0; rx < 256; rx += 32) {
        ctx.fillRect(rx, 0, 6, 512);
      }

      for (var y = 8; y < 512; y += 16) {
        ctx.fillStyle = "#122038";
        ctx.fillRect(0, y, 256, 2);

        for (var x = 10; x < 246; x += 24) {
          var r = Math.random();
          if (r > 0.62) {
            ctx.fillStyle =
              r > 0.91
                ? "#fcee0a"
                : r > 0.80
                  ? "#00e5ff"
                  : r > 0.72
                    ? "#ff2a6d"
                    : "#ffb347";
            ctx.fillRect(x, y + 4, 14, 7);
          } else if (r > 0.46) {
            ctx.fillStyle = r > 0.54 ? "rgba(255, 179, 71, 0.24)" : "rgba(0, 229, 255, 0.2)";
            ctx.fillRect(x, y + 4, 14, 7);
          }
        }
      }

      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 3);
      tex.colorSpace = THREE.SRGBColorSpace;
      return trackTex(tex);
    }

    function createNeonSignTexture(label, sublabel, primary, secondary) {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");

      ctx.clearRect(0, 0, 512, 192);
      ctx.fillStyle = "rgba(5, 6, 15, 0.94)";
      ctx.fillRect(8, 8, 496, 176);

      ctx.strokeStyle = primary;
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, 492, 172);

      ctx.fillStyle = secondary;
      ctx.fillRect(10, 10, 30, 6);
      ctx.fillRect(472, 176, 30, 6);

      ctx.fillStyle = "rgba(255,255,255,0.035)";
      for (var y = 14; y < 180; y += 6) {
        ctx.fillRect(12, y, 488, 2);
      }

      ctx.textAlign = "center";
      ctx.fillStyle = primary;
      ctx.shadowColor = primary;
      ctx.shadowBlur = 14;
      ctx.font = '900 36px "Orbitron", sans-serif';
      ctx.fillText(label, 256, 96);

      ctx.shadowBlur = 6;
      ctx.fillStyle = "#eef2ff";
      ctx.font = '600 19px "Share Tech Mono", monospace';
      ctx.fillText(sublabel, 256, 142);

      var tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return trackTex(tex);
    }

    function createCircuitFloorTexture() {
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      var ctx = c.getContext("2d");

      // Sidewalk / architectural pavement across full width (|x| = 10.8..44)
      ctx.fillStyle = "#121b2e";
      ctx.fillRect(0, 0, 1024, 512);

      ctx.strokeStyle = "rgba(165, 200, 245, 0.13)";
      ctx.lineWidth = 1.5;
      for (var sx = 0; sx <= 1024; sx += 48) {
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, 512);
        ctx.stroke();
      }
      for (var sy = 0; sy <= 512; sy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(1024, sy);
        ctx.stroke();
      }

      // Subtle darker outer edge taper so lateral edges melt naturally into atmospheric fog
      var leftTaper = ctx.createLinearGradient(0, 0, 140, 0);
      leftTaper.addColorStop(0, "rgba(5, 6, 15, 0.72)");
      leftTaper.addColorStop(1, "rgba(5, 6, 15, 0)");
      ctx.fillStyle = leftTaper;
      ctx.fillRect(0, 0, 140, 512);

      var rightTaper = ctx.createLinearGradient(884, 0, 1024, 0);
      rightTaper.addColorStop(0, "rgba(5, 6, 15, 0)");
      rightTaper.addColorStop(1, "rgba(5, 6, 15, 0.72)");
      ctx.fillStyle = rightTaper;
      ctx.fillRect(884, 0, 140, 512);

      // Center roadway asphalt (|x| <= 10.8 -> u in [0.377, 0.623], px 386..638)
      ctx.fillStyle = "#070b17";
      ctx.fillRect(386, 0, 252, 512);

      ctx.strokeStyle = "rgba(0, 229, 255, 0.16)";
      ctx.lineWidth = 1.25;
      for (var rx = 386; rx <= 638; rx += 36) {
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx, 512);
        ctx.stroke();
      }
      for (var ry = 0; ry <= 512; ry += 64) {
        ctx.beginPath();
        ctx.moveTo(386, ry);
        ctx.lineTo(638, ry);
        ctx.stroke();
      }

      // Center guide strips & subtle lane dividers
      ctx.fillStyle = "rgba(0, 229, 255, 0.45)";
      ctx.fillRect(507, 0, 3, 512);
      ctx.fillStyle = "rgba(252, 238, 10, 0.38)";
      ctx.fillRect(514, 0, 3, 512);

      ctx.fillStyle = "rgba(255, 42, 109, 0.3)";
      ctx.fillRect(422, 0, 2, 512);
      ctx.fillRect(600, 0, 2, 512);

      // Flush curb borders separating roadway from flanking sidewalks
      ctx.fillStyle = "#182640";
      ctx.fillRect(379, 0, 9, 512);
      ctx.fillRect(636, 0, 9, 512);
      ctx.fillStyle = "rgba(0, 229, 255, 0.55)";
      ctx.fillRect(386, 0, 2, 512);
      ctx.fillStyle = "rgba(255, 42, 109, 0.52)";
      ctx.fillRect(636, 0, 2, 512);

      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 24);
      tex.colorSpace = THREE.SRGBColorSpace;
      return trackTex(tex);
    }

    function createContactShadowTexture() {
      var c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      var ctx = c.getContext("2d");
      var grad = ctx.createRadialGradient(64, 64, 14, 64, 64, 64);
      grad.addColorStop(0.0, "rgba(2, 3, 8, 0.85)");
      grad.addColorStop(0.55, "rgba(2, 3, 8, 0.52)");
      grad.addColorStop(1.0, "rgba(2, 3, 8, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      var tex = new THREE.CanvasTexture(c);
      return trackTex(tex);
    }

    function createRoadAlphaMap() {
      var c = document.createElement("canvas");
      c.width = 64;
      c.height = 256;
      var ctx = c.getContext("2d");
      // Solid beneath every tower (z >= -32) and long 26-unit soft horizon dissolve (z = -32..-58)
      var grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, "#000000");
      grad.addColorStop(0.11, "#525252");
      grad.addColorStop(0.24, "#ffffff");
      grad.addColorStop(1.0, "#ffffff");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 256);
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return trackTex(tex);
    }

    function createHorizonGlowTexture() {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      var grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
      grad.addColorStop(0.0, "rgba(255, 42, 109, 0.34)");
      grad.addColorStop(0.42, "rgba(52, 18, 56, 0.28)");
      grad.addColorStop(0.75, "rgba(18, 8, 28, 0.12)");
      grad.addColorStop(1.0, "rgba(5, 6, 15, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      var tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return trackTex(tex);
    }

    function createParticleGlowTexture() {
      var c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      var ctx = c.getContext("2d");
      var grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,0.7)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      return trackTex(new THREE.CanvasTexture(c));
    }

    var renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: !isMobile,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    var scene = new THREE.Scene();
    var fog = new THREE.FogExp2(0x090614, 0.017);
    scene.fog = fog;
    var fogStart = new THREE.Color(0x090614);
    var fogPlum = new THREE.Color(0x341238);

    var camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 260);
    camera.position.set(0, 5.4, 34);

    // Night City adapted lighting (matching original WorldCanvas rig)
    scene.add(new THREE.HemisphereLight(0x8a7bff, 0x162238, 0.86));
    var dirCyan = new THREE.DirectionalLight(0xbfd4ff, 1.35);
    dirCyan.position.set(12, 24, 18);
    scene.add(dirCyan);
    var dirMag = new THREE.DirectionalLight(0xff2a6d, 0.95);
    dirMag.position.set(-14, 16, -10);
    scene.add(dirMag);

    var keyLight = new THREE.PointLight(0x00e5ff, 3.2, 58);
    keyLight.position.set(0, 8, 12);
    scene.add(keyLight);
    var accentLight = new THREE.PointLight(0xff2a6d, 2.4, 48);
    accentLight.position.set(-6, 5, -12);
    scene.add(accentLight);

    var cityGroup = new THREE.Group();
    scene.add(cityGroup);

    var facadeTex = createFacadeTexture();
    var floorTex = createCircuitFloorTexture();
    var contactShadowTex = createContactShadowTexture();
    var roadAlphaTex = createRoadAlphaMap();

    // Unified wet-slate cyber roadway + sidewalks at y=-2 extending underneath all building tiers (|x| <= 44, z = -58..50)
    var roadGeo = trackGeo(new THREE.PlaneGeometry(88, 108));
    var roadMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        emissiveMap: floorTex,
        alphaMap: roadAlphaTex,
        color: 0xffffff,
        transparent: true,
        opacity: 1,
        roughness: 0.42,
        metalness: 0.22,
        emissive: new THREE.Color(0x283a5c),
        emissiveIntensity: 0.62
      })
    );
    var roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, -2, -4);
    cityGroup.add(roadMesh);

    // Subtle low-profile street curbs separating roadway from sidewalk pavement (flush height 0.07)
    var curbGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.07, 86));
    var curbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x111a2e,
        roughness: 0.45,
        metalness: 0.65
      })
    );
    [-10.8, 10.8].forEach(function (cx) {
      var curb = new THREE.Mesh(curbGeo, curbMat);
      curb.position.set(cx, -1.965, -1);
      cityGroup.add(curb);
    });

    // Feathered center guide rails (flat planes using roadAlphaTex so rails taper out seamlessly)
    var railGeo = trackGeo(new THREE.PlaneGeometry(0.07, 73));
    var leftRailMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        alphaMap: roadAlphaTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      })
    );
    var leftRail = new THREE.Mesh(railGeo, leftRailMat);
    leftRail.rotation.x = -Math.PI / 2;
    leftRail.position.set(-1.4, -1.94, 2);
    cityGroup.add(leftRail);

    var rightRailMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xff2a6d,
        alphaMap: roadAlphaTex,
        transparent: true,
        opacity: 0.5,
        depthWrite: false
      })
    );
    var rightRail = new THREE.Mesh(railGeo, rightRailMat);
    rightRail.rotation.x = -Math.PI / 2;
    rightRail.position.set(1.4, -1.94, 2);
    cityGroup.add(rightRail);

    // Soft plum-magenta horizon mist at the far end of the corridor bridging into Night City
    var horizonGlowMat = trackMat(
      new THREE.SpriteMaterial({
        map: createHorizonGlowTexture(),
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      })
    );
    var horizonMist = new THREE.Sprite(horizonGlowMat);
    horizonMist.position.set(0, 6.5, -35);
    horizonMist.scale.set(54, 30, 1);
    cityGroup.add(horizonMist);

    // Traveling data pulse bar on boulevard
    var pulseMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfcee0a,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending
      })
    );
    var pulseMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.03, 1.8)), pulseMat);
    pulseMesh.position.set(0, -1.92, 0);
    cityGroup.add(pulseMesh);

    // Instanced City Megatowers (exact original CyberCity.jsx count, spacing, and dimensions)
    var TOWER_COUNT = 56;
    var boxUnitGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
    var towersMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: facadeTex,
        emissiveMap: facadeTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.72,
        roughness: 0.35,
        metalness: 0.78
      })
    );
    var towersMesh = new THREE.InstancedMesh(boxUnitGeo, towersMat, TOWER_COUNT);
    towersMesh.frustumCulled = false;
    cityGroup.add(towersMesh);

    var stripsMat = trackMat(
      new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.76 })
    );
    var stripsMesh = new THREE.InstancedMesh(boxUnitGeo, stripsMat, TOWER_COUNT);
    stripsMesh.frustumCulled = false;
    cityGroup.add(stripsMesh);

    var shadowUnitGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
    var shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      })
    );
    var shadowsMesh = new THREE.InstancedMesh(shadowUnitGeo, shadowMat, TOWER_COUNT);
    shadowsMesh.frustumCulled = false;
    cityGroup.add(shadowsMesh);

    var stripPalette = [0x00e5ff, 0xfcee0a, 0xff2a6d];
    var dummy = new THREE.Object3D();
    var tempColor = new THREE.Color();

    for (var i = 0; i < TOWER_COUNT; i++) {
      var side = i % 2 === 0 ? -1 : 1;
      var row = Math.floor(i / 2);
      var tz = 34 - row * 2.5;
      var tier = i % 3;
      var tx = side * (13.5 + tier * 5.8 + ((i * 7) % 5) * 0.9);
      var th = 18 + ((i * 13) % 28) + tier * 6;
      var tw = 4.2 + ((i * 5) % 4) * 0.85;
      var td = 4.5 + ((i * 3) % 4) * 0.75;
      var ty = th / 2 - 2;

      dummy.position.set(tx, ty, tz);
      dummy.scale.set(tw, th, td);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      towersMesh.setMatrixAt(i, dummy.matrix);

      var innerEdgeX = tx - side * (tw * 0.5 + 0.08);
      dummy.position.set(innerEdgeX, ty + 0.5, tz + td * 0.35);
      dummy.scale.set(0.16, th * 0.88, 0.16);
      dummy.updateMatrix();
      stripsMesh.setMatrixAt(i, dummy.matrix);
      tempColor.setHex(stripPalette[i % 3]);
      stripsMesh.setColorAt(i, tempColor);

      // Flush ground-level contact shadow decal anchoring tower footprint onto the sidewalk
      dummy.position.set(tx, -1.994, tz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(tw * 1.32, td * 1.32, 1);
      dummy.updateMatrix();
      shadowsMesh.setMatrixAt(i, dummy.matrix);
    }
    towersMesh.instanceMatrix.needsUpdate = true;
    stripsMesh.instanceMatrix.needsUpdate = true;
    shadowsMesh.instanceMatrix.needsUpdate = true;
    if (stripsMesh.instanceColor) stripsMesh.instanceColor.needsUpdate = true;

    // 3 Elevated Cyber Skybridges (exact original z = 12, -8, -28)
    var bridgeBodyGeo = trackGeo(new THREE.BoxGeometry(26, 1.1, 2.2));
    var bridgeBodyMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0c1324, metalness: 0.88, roughness: 0.28 })
    );
    var bridgeStripGeo = trackGeo(new THREE.BoxGeometry(24, 0.08, 0.25));
    [12, -8, -28].forEach(function (zPos, idx) {
      var bg = new THREE.Group();
      bg.position.set(0, 15.5 + idx * 1.4, zPos);
      bg.add(new THREE.Mesh(bridgeBodyGeo, bridgeBodyMat));
      var strip = new THREE.Mesh(
        bridgeStripGeo,
        trackMat(
          new THREE.MeshBasicMaterial({
            color: idx === 0 ? 0x00e5ff : idx === 1 ? 0xfcee0a : 0xff2a6d,
            transparent: true,
            opacity: 0.78
          })
        )
      );
      strip.position.set(0, -0.58, 0);
      bg.add(strip);
      cityGroup.add(bg);
    });

    // 3 Holographic Architectural Billboards (desktop positions preserved; responsive framing on portrait)
    var signMeshes = [];
    [
      {
        tex: createNeonSignTexture("CTF7 // UPLINK", "24H GLOBAL COMPETITION", "#fcee0a", "#00e5ff"),
        pos: [8.8, 12.2, 4],
        rotY: -0.32,
        w: 5.2,
        h: 1.95
      },
      {
        tex: createNeonSignTexture("OWASP // PCCoE", "SECTOR 01 : NIGHT CITY", "#00e5ff", "#ff2a6d"),
        pos: [-8.8, 10.2, -14],
        rotY: 0.32,
        w: 5.0,
        h: 1.85
      },
      {
        tex: createNeonSignTexture("9 DOMAINS // LIVE", "INITIATE BREACH PROTOCOL", "#ff2a6d", "#fcee0a"),
        pos: [8.8, 10.6, -24],
        rotY: -0.32,
        w: 5.0,
        h: 1.85
      }
    ].forEach(function (s) {
      var sign = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(s.w, s.h)),
        trackMat(
          new THREE.MeshBasicMaterial({
            map: s.tex,
            transparent: true,
            opacity: 0.92,
            side: THREE.DoubleSide,
            toneMapped: false
          })
        )
      );
      sign.position.set(s.pos[0], s.pos[1], s.pos[2]);
      sign.rotation.y = s.rotY;
      cityGroup.add(sign);
      signMeshes.push({ mesh: sign, pos: s.pos });
    });

    // Instanced Flying Cyber Traffic (exact original 14 streaks)
    var TRAFFIC_COUNT = 14;
    var trafficMat = trackMat(
      new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.72 })
    );
    var trafficMesh = new THREE.InstancedMesh(boxUnitGeo, trafficMat, TRAFFIC_COUNT);
    trafficMesh.frustumCulled = false;
    var trafficData = [];
    for (var ti = 0; ti < TRAFFIC_COUNT; ti++) {
      var tSide = ti % 2 === 0 ? -1 : 1;
      var tColor = ti % 3 === 0 ? 0x00e5ff : ti % 3 === 1 ? 0xfcee0a : 0xff2a6d;
      trafficData.push({
        x: tSide * (4.5 + Math.random() * 6.5),
        y: 12.5 + Math.random() * 9,
        z: 34 - Math.random() * 72,
        speed: (7 + Math.random() * 10) * (ti % 3 === 0 ? -1 : 1),
        len: 1.4 + Math.random() * 1.6
      });
      tempColor.setHex(tColor);
      trafficMesh.setColorAt(ti, tempColor);
    }
    if (trafficMesh.instanceColor) trafficMesh.instanceColor.needsUpdate = true;
    cityGroup.add(trafficMesh);

    // Ambient Particles
    var PARTICLE_COUNT = isMobile ? 110 : 220;
    var pPositions = new Float32Array(PARTICLE_COUNT * 3);
    var pColors = new Float32Array(PARTICLE_COUNT * 3);
    var pSpeeds = new Float32Array(PARTICLE_COUNT);
    var pPalette = [
      new THREE.Color(0x00e5ff),
      new THREE.Color(0xff2a6d),
      new THREE.Color(0xfcee0a),
      new THREE.Color(0x9fd8ff)
    ];

    for (var pi = 0; pi < PARTICLE_COUNT; pi++) {
      pPositions[pi * 3] = (Math.random() - 0.5) * 58;
      pPositions[pi * 3 + 1] = Math.random() * 32 - 3;
      pPositions[pi * 3 + 2] = 42 - Math.random() * 115;
      var pc = pPalette[pi % pPalette.length];
      pColors[pi * 3] = pc.r;
      pColors[pi * 3 + 1] = pc.g;
      pColors[pi * 3 + 2] = pc.b;
      pSpeeds[pi] = 0.35 + Math.random() * 1.1;
    }

    var particlesGeo = trackGeo(new THREE.BufferGeometry());
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

    var particlesMat = trackMat(
      new THREE.PointsMaterial({
        map: createParticleGlowTexture(),
        size: 0.26,
        vertexColors: true,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      })
    );
    var particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    particlesMesh.frustumCulled = false;
    scene.add(particlesMesh);

    /* ---------- Camera Spline Path (Starts at Exact Entrance, Aligns Vanishing Point with Night City) ---------- */
    var camCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 5.4, 34),
        new THREE.Vector3(0.18, 3.8, 14),
        new THREE.Vector3(0, 3.1, -8)
      ],
      false,
      "catmullrom",
      0.45
    );
    var targetCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 3.4, -8),
        new THREE.Vector3(0, 4.1, -22),
        new THREE.Vector3(0, 4.5, -38)
      ],
      false,
      "catmullrom",
      0.45
    );

    var currentCamPos = new THREE.Vector3(0, 5.4, 34);
    var currentTarget = new THREE.Vector3(0, 3.4, -8);
    var desiredPos = new THREE.Vector3();
    var desiredTarget = new THREE.Vector3();
    var camSmoothedP = 0;

    /* ---------- Event Listeners & Rail Controls ---------- */
    function updateRawProgress() {
      var eMax = getEntryMax();
      if (eMax <= 0) {
        state.rawP = 1;
        return;
      }
      state.rawP = clamp(window.scrollY / eMax, 0, 1);
      if (state.rawP < 0.85 && state.bypassed && window.scrollY < eMax * 0.85) {
        state.bypassed = false;
      }
    }

    window.addEventListener("scroll", updateRawProgress, { passive: true });
    window.addEventListener(
      "mousemove",
      function (e) {
        state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        state.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
      },
      { passive: true }
    );

    function resize() {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var aspect = w / Math.max(1, h);
      isMobile = w < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      if (aspect < 1.2) {
        var targetHalfTan = 0.48;
        var vFovRad = 2 * Math.atan(targetHalfTan / Math.max(0.42, aspect));
        camera.fov = clamp(THREE.MathUtils.radToDeg(vFovRad), 56, 84);
      } else {
        camera.fov = 56;
      }
      camera.updateProjectionMatrix();

      var xScale = aspect < 1 ? clamp(aspect / 0.95, 0.66, 1) : 1;
      var sScale = aspect < 1 ? clamp(aspect / 0.95, 0.76, 1) : 1;
      var yLift = aspect < 1 ? (1 - xScale) * 3.4 : 0;
      for (var si = 0; si < signMeshes.length; si++) {
        var item = signMeshes[si];
        item.mesh.position.set(item.pos[0] * xScale, item.pos[1] + yLift, item.pos[2]);
        item.mesh.scale.set(sScale, sScale, 1);
      }

      updateRawProgress();
    }
    window.addEventListener("resize", resize);
    resize();

    // Sync initial frame camera & progress immediately so buildings render on frame 1
    state.smoothedP = state.rawP;
    camSmoothedP = state.rawP;
    camCurve.getPointAt(clamp(camSmoothedP, 0, 1), currentCamPos);
    targetCurve.getPointAt(clamp(camSmoothedP, 0, 1), currentTarget);
    camera.position.copy(currentCamPos);
    camera.lookAt(currentTarget);
    renderer.render(scene, camera);

    if (skipBtnEl) {
      skipBtnEl.addEventListener("click", function () {
        var eMax = getEntryMax();
        window.scrollTo({ top: eMax, behavior: reducedMotion ? "auto" : "smooth" });
      });
    }

    /* ---------- Main Animation Loop ---------- */
    var clock = new THREE.Clock();
    var rafId = 0;

    function tick() {
      rafId = window.requestAnimationFrame(tick);

      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;
      var rawP = state.rawP;

      if (reducedMotion || Math.abs(rawP - state.smoothedP) > 0.25) {
        state.smoothedP = rawP;
      } else {
        state.smoothedP += (rawP - state.smoothedP) * (1 - Math.exp(-10 * dt));
      }
      var p = state.smoothedP;

      // 1. Reveal Night City as QUESTCON fades (0.06 -> 0.44) so it is clearly visible the instant QUESTCON hits opacity 0 (p = 0.32)
      var backdropReveal = state.bypassed ? 1 : smoothstep(0.06, 0.44, p);
      var midReveal = state.bypassed ? 1 : smoothstep(0.10, 0.52, p);
      var edgeReveal = state.bypassed ? 1 : smoothstep(0.24, 0.78, p);
      var backdropOpacity = 1 - smoothstep(0.24, 0.68, p);
      state.backdropOpacity = 1 - backdropReveal;

      if (backdropEl) {
        backdropEl.style.opacity = backdropOpacity.toFixed(3);
        backdropEl.style.setProperty("--ce-center-veil", (1 - backdropReveal).toFixed(3));
        backdropEl.style.setProperty("--ce-mid-veil", (1 - midReveal).toFixed(3));
        backdropEl.style.setProperty("--ce-edge-veil", (1 - edgeReveal).toFixed(3));
        backdropEl.style.setProperty("--ce-hole-w", (44 + backdropReveal * 72).toFixed(1) + "%");
        backdropEl.style.setProperty("--ce-hole-h", (36 + backdropReveal * 80).toFixed(1) + "%");
      }

      // 2. Smooth crossfade of the 3D entry layer across the remaining travel (0.28 -> 0.96)
      var handoffFade = state.bypassed ? 1 : smoothstep(0.28, 0.96, p);
      var stageOpacity = 1 - handoffFade;
      if (rawP >= 0.99 && p >= 0.96) stageOpacity = 0;
      state.stageOpacity = stageOpacity;

      var introActive = !state.bypassed && stageOpacity > 0.12;
      document.body.classList.toggle("ce-intro-active", introActive);

      if (stageOpacity <= 0.004) {
        clearRevealFilters();
        stageEl.classList.add("ce-hidden");
        stageEl.style.opacity = "0";
        return;
      }

      // Apply depth-based blur -> sharp & brightness ramp on #citybg/#city as corridor opens
      if (backdropReveal > 0.005) {
        var sharpen = smoothstep(0.10, 0.78, p);
        var blurPx = reducedMotion ? 0 : (1 - sharpen) * 6;
        var bright = 0.72 + sharpen * 0.28;
        var sat = 0.94 + sharpen * 0.06;
        document.body.classList.add("ce-revealing");
        document.body.style.setProperty("--ce-bg-blur", blurPx.toFixed(2) + "px");
        document.body.style.setProperty("--ce-bg-bright", bright.toFixed(3));
        document.body.style.setProperty("--ce-bg-sat", sat.toFixed(3));
      } else {
        clearRevealFilters();
      }

      stageEl.classList.remove("ce-hidden");
      stageEl.style.opacity = stageOpacity.toFixed(3);

      // Chapter 01 Hero Scroll-Up + Fade Out (0.02 -> 0.32)
      if (ch1El) {
        var ch1Exit = smoothstep(0.02, 0.32, p);
        var ch1Y = reducedMotion ? 0 : -ch1Exit * 125;
        ch1El.style.opacity = (1 - ch1Exit).toFixed(3);
        ch1El.style.transform = "translate3d(0, " + ch1Y.toFixed(1) + "px, 0)";
      }

      // Keep ground street & sidewalks anchored under towers; clear mist by p=0.34 so Night City is unobscured at p=0.32
      var mistFade = 1 - smoothstep(0.08, 0.34, p);
      var laneFade = 1 - smoothstep(0.30, 0.80, p);
      roadMat.opacity = 1;
      roadMat.depthWrite = true;
      leftRailMat.opacity = 0.55 * laneFade;
      rightRailMat.opacity = 0.5 * laneFade;
      pulseMat.opacity = 0.45 * laneFade;
      horizonGlowMat.opacity = 0.72 * mistFade;

      // 3D Cyber City + Particles + Camera Rig
      camSmoothedP = reducedMotion
        ? p
        : THREE.MathUtils.damp(camSmoothedP, p, 5.5, dt);
      var u = clamp(camSmoothedP, 0, 1);
      camCurve.getPointAt(u, desiredPos);
      targetCurve.getPointAt(u, desiredTarget);

      if (!reducedMotion) {
        desiredPos.x += state.mouseX * 0.65 + Math.sin(t * 0.45) * 0.14;
        desiredPos.y += state.mouseY * 0.35 + Math.cos(t * 0.6) * 0.09;
      }

      var lerpPos = reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
      var lerpTgt = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
      currentCamPos.lerp(desiredPos, lerpPos);
      currentTarget.lerp(desiredTarget, lerpTgt);
      camera.position.copy(currentCamPos);
      camera.lookAt(currentTarget);

      keyLight.position.z = 16 - u * 42;
      keyLight.position.x = Math.sin(t * 0.5) * 6;
      accentLight.position.z = -12 - u * 28;
      accentLight.intensity = 2.4 + Math.sin(t * 1.4) * 0.35;
      fog.color.copy(fogStart).lerp(fogPlum, clamp(u * 1.15, 0, 1));
      fog.density = 0.017 - backdropReveal * 0.011;

      if (!reducedMotion) {
        for (var k = 0; k < TRAFFIC_COUNT; k++) {
          var tr = trafficData[k];
          tr.z += tr.speed * dt;
          if (tr.z > 36) tr.z = -34;
          if (tr.z < -34) tr.z = 36;
          dummy.position.set(tr.x, tr.y, tr.z);
          dummy.scale.set(0.045, 0.045, tr.len);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          trafficMesh.setMatrixAt(k, dummy.matrix);
        }
        trafficMesh.instanceMatrix.needsUpdate = true;

        pulseMesh.position.z = ((t * 14) % 66) - 34;
        floorTex.offset.y -= dt * 0.35;

        var posAttr = particlesGeo.attributes.position;
        var arr = posAttr.array;
        for (var q = 0; q < PARTICLE_COUNT; q++) {
          var idx3 = q * 3;
          arr[idx3 + 1] += Math.sin(t * 0.6 + q) * 0.004;
          arr[idx3 + 2] += dt * pSpeeds[q] * 1.8;
          if (arr[idx3 + 2] > 44) arr[idx3 + 2] = -75;
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }

    tick();

    function cleanup() {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(countdownTimer);
      disposableGeos.forEach(function (g) { g.dispose(); });
      disposableMats.forEach(function (m) { m.dispose(); });
      disposableTexs.forEach(function (tx) { tx.dispose(); });
      renderer.dispose();
    }
    window.addEventListener("pagehide", cleanup);

    window.__QuestConEntry = {
      getEntryMax: getEntryMax,
      isStageOpaque: function () {
        return !state.bypassed && state.stageOpacity >= 0.99 && state.backdropOpacity >= 0.99;
      },
      bypassAndRun: function (fn) {
        state.bypassed = true;
        state.stageOpacity = 0;
        state.backdropOpacity = 0;
        document.body.classList.remove("ce-intro-active");
        clearRevealFilters();
        stageEl.classList.add("ce-hidden");
        stageEl.style.opacity = "0";
        if (typeof fn === "function") fn();
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCityEntry);
  } else {
    initCityEntry();
  }
})();
