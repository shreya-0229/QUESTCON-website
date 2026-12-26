(function () {
  "use strict";
  /* Train-ride start page + scroll journey. Transform/opacity only,
     rAF parks when settled, offsets cached. (The old Three.js corridor
     rendered beneath the opaque train art and was never visible.) */
  var EVENT_START_ISO = "2027-01-23T09:00:00+05:30";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smoothstep(a, b, x) {
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function initCityEntry() {
    var stageEl = document.getElementById("city-entry-stage");
    var entrySpacerEl = document.getElementById("entry-spacer");
    if (!stageEl || !entrySpacerEl) {
      document.documentElement.classList.remove("ce-loading");
      document.body.classList.add("ce-loaded");
      document.body.classList.remove("ce-intro-active");
      if (stageEl) stageEl.classList.add("ce-hidden");
      window.__QuestConEntry = {
        getEntryMax: function () { return 0; },
        isStageOpaque: function () { return false; },
        bypassAndRun: function (fn) { if (typeof fn === "function") fn(); }
      };
      return;
    }
    var backdropEl = stageEl.querySelector(".ce-backdrop");
    var ch1El = stageEl.querySelector(".ce-ch1");
    var cdEl = stageEl.querySelector(".ce-countdown");
    var skipBtnEl = stageEl.querySelector(".ce-skip-btn");
    var loadFillEl = stageEl.querySelector(".ce-load-fill");
    var loadPctEl = stageEl.querySelector(".ce-load-pct");
    var loadLabelEl = stageEl.querySelector(".ce-load-label");
    var loadTrackEl = stageEl.querySelector(".ce-load-track");
    var enterBtnEl = stageEl.querySelector(".ce-enter-btn");
    var trainArtEl = stageEl.querySelector(".ce-train-art");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var entryMaxCache = entrySpacerEl.offsetHeight;
    var state = { rawP: 0, smoothedP: 0, stageOpacity: 1, backdropOpacity: 1, bypassed: false };
    function getEntryMax() { return entryMaxCache; }

    var hash = (window.location.hash || "").replace("#", "").toLowerCase();
    if (["about","domains","event","prizes","sponsors","faq","contact"].indexOf(hash) !== -1) {
      state.bypassed = true;
      document.documentElement.classList.remove("ce-loading");
      document.body.classList.add("ce-loaded");
      document.body.classList.remove("ce-intro-active");
      stageEl.classList.add("ce-hidden");
      state.stageOpacity = 0; state.backdropOpacity = 0;
    }

    /* Countdown: boxes built once, only the digits update, and only
       while the start page is actually on screen. */
    var cdVals = null;
    function renderCountdown() {
      if (!cdEl || document.hidden || stageEl.classList.contains("ce-hidden")) return;
      var diff = new Date(EVENT_START_ISO).getTime() - Date.now();
      if (diff <= 0) {
        cdEl.innerHTML = '<div class="ce-cd-live"><span class="ce-cd-dot"></span><span>GRID LIVE // COMPETITION ACTIVE</span></div>';
        cdVals = null; return;
      }
      if (!cdVals) {
        cdEl.innerHTML = ["DAYS","HRS","MIN","SEC"].map(function (l) {
          return '<div class="ce-cd-box"><span class="ce-cd-val">--</span><span class="ce-cd-lbl">' + l + "</span></div>";
        }).join("");
        cdVals = cdEl.querySelectorAll(".ce-cd-val");
      }
      var vals = [Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24,
                  Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
      for (var i = 0; i < 4; i++) {
        var txt = String(vals[i]).padStart(2, "0");
        if (cdVals[i].textContent !== txt) cdVals[i].textContent = txt;
      }
    }
    renderCountdown();
    var countdownTimer = window.setInterval(renderCountdown, 1000);

    /* Loading bar: scaleX transform, label touched only on change. */
    var loadDone = false, loadRaf = 0, lastShown = -1;
    function renderLoad(pct) {
      var shown = Math.round(clamp(pct, 0, 100));
      if (loadFillEl) loadFillEl.style.transform = "scaleX(" + (shown / 100) + ")";
      if (shown !== lastShown) {
        lastShown = shown;
        if (loadPctEl) loadPctEl.textContent = shown + "%";
        if (loadTrackEl) loadTrackEl.setAttribute("aria-valuenow", String(shown));
      }
    }
    function finishLoading() {
      if (loadDone) return;
      loadDone = true;
      if (loadRaf) window.cancelAnimationFrame(loadRaf);
      if (window.__ceLoadFallback) window.clearTimeout(window.__ceLoadFallback);
      renderLoad(100);
      if (loadLabelEl) loadLabelEl.textContent = "Ready // Scroll to enter";
      document.documentElement.classList.remove("ce-loading");
      document.body.classList.add("ce-loaded");
      if (enterBtnEl) enterBtnEl.disabled = false;
    }
    (function startLoading() {
      if (state.bypassed) { finishLoading(); return; }
      document.documentElement.classList.add("ce-loading");
      var duration = reducedMotion ? 350 : 2000;
      var started = performance.now();
      var artReady = !trainArtEl || (trainArtEl.complete && trainArtEl.naturalWidth > 0);
      if (trainArtEl && !artReady) {
        trainArtEl.addEventListener("load", function () { artReady = true; }, { once: true });
        trainArtEl.addEventListener("error", function () { artReady = true; }, { once: true });
      }
      function frame(now) {
        var elapsed = now - started;
        var t = clamp(elapsed / duration, 0, 1);
        var pct = t * t * (3 - 2 * t) * 100;
        if (!artReady && elapsed < 3500) pct = Math.min(pct, 92);
        if (elapsed >= 3500) pct = 100;
        renderLoad(pct);
        if (pct >= 100) { finishLoading(); return; }
        loadRaf = window.requestAnimationFrame(frame);
      }
      loadRaf = window.requestAnimationFrame(frame);
    })();

    function updateRawProgress() {
      state.rawP = entryMaxCache > 0 ? clamp(window.scrollY / entryMaxCache, 0, 1) : 1;
      if (state.bypassed && state.rawP < 0.85) state.bypassed = false;
    }
    updateRawProgress();
    state.smoothedP = state.rawP;

    var rafId = 0, tickRunning = false, lastT = 0, lastBackdrop = -1;
    function wake() {
      if (!tickRunning) { tickRunning = true; lastT = performance.now(); rafId = window.requestAnimationFrame(tick); }
    }
    function tick(now) {
      var dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
      var rawP = state.rawP;
      if (reducedMotion || Math.abs(rawP - state.smoothedP) > 0.35) state.smoothedP = rawP;
      else state.smoothedP += (rawP - state.smoothedP) * (1 - Math.exp(-9 * dt));
      if (Math.abs(rawP - state.smoothedP) < 0.0004) state.smoothedP = rawP;
      var p = state.smoothedP;

      var journeyP = clamp((p - 0.08) / 0.84, 0, 1);
      stageEl.style.setProperty("--ce-p", p.toFixed(4));
      stageEl.style.setProperty("--j-p", journeyP.toFixed(4));
      stageEl.style.setProperty("--j-on", (state.bypassed ? 0 : smoothstep(0.05, 0.17, p)).toFixed(4));
      stageEl.style.setProperty("--j-door", (smoothstep(0.68, 0.90, journeyP) * 0.92).toFixed(4));
      stageEl.style.setProperty("--j-light", smoothstep(0.82, 1, journeyP).toFixed(4));

      var backdropOpacity = state.bypassed ? 0 : 1 - smoothstep(0.14, 0.30, p);
      state.backdropOpacity = backdropOpacity;
      if (backdropEl && Math.abs(backdropOpacity - lastBackdrop) > 0.002) {
        lastBackdrop = backdropOpacity;
        backdropEl.style.opacity = backdropOpacity.toFixed(3);
        backdropEl.style.visibility = backdropOpacity > 0.002 ? "visible" : "hidden";
      }

      var stageOpacity = state.bypassed ? 0 : 1 - smoothstep(0.88, 0.995, p);
      if (rawP >= 0.99 && p >= 0.96) stageOpacity = 0;
      state.stageOpacity = stageOpacity;
      document.body.classList.toggle("ce-intro-active", !state.bypassed && stageOpacity > 0.12);

      if (stageOpacity <= 0.004) {
        stageEl.classList.add("ce-hidden");
        stageEl.style.opacity = "0";
        tickRunning = false; /* parked until the visitor scrolls back up */
        return;
      }
      stageEl.classList.remove("ce-hidden");
      stageEl.style.opacity = stageOpacity.toFixed(3);

      if (ch1El) {
        var exit = smoothstep(0.03, 0.17, p);
        ch1El.style.opacity = (1 - exit).toFixed(3);
        ch1El.style.transform = "translate3d(0," + (reducedMotion ? 0 : -exit * 95).toFixed(1) + "px,0)";
        ch1El.style.visibility = exit >= 0.999 ? "hidden" : "visible";
      }

      if (state.smoothedP === rawP) { tickRunning = false; return; } /* settled: park */
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("scroll", function () {
      updateRawProgress();
      if (window.scrollY < entryMaxCache * 1.02) wake();
    }, { passive: true });
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        entryMaxCache = entrySpacerEl.offsetHeight;
        updateRawProgress(); wake();
      }, 120);
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { renderCountdown(); wake(); }
    });

    function enterNightCity() {
      finishLoading();
      window.scrollTo({ top: entryMaxCache, behavior: reducedMotion ? "auto" : "smooth" });
    }
    if (skipBtnEl) skipBtnEl.addEventListener("click", enterNightCity);
    if (enterBtnEl) enterBtnEl.addEventListener("click", enterNightCity);

    wake();
    window.addEventListener("pagehide", function () {
      if (loadRaf) window.cancelAnimationFrame(loadRaf);
      window.cancelAnimationFrame(rafId);
      window.clearInterval(countdownTimer);
    });

    window.__QuestConEntry = {
      getEntryMax: getEntryMax,
      isStageOpaque: function () {
        return !state.bypassed && state.stageOpacity >= 0.99 && state.backdropOpacity >= 0.99;
      },
      bypassAndRun: function (fn) {
        finishLoading();
        state.bypassed = true;
        state.stageOpacity = 0; state.backdropOpacity = 0;
        document.body.classList.remove("ce-intro-active");
        stageEl.classList.add("ce-hidden");
        stageEl.style.opacity = "0";
        if (typeof fn === "function") fn();
      }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCityEntry);
  else initCityEntry();
})();
