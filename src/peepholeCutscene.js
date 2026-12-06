// ============================================================================
// ROUGE CEBU — "THE PEEPHOLE TO THE CREATION OF ROUGE"
// Zero-Dependency Web Audio Synthesizer + Real-Time Liquid Caustic Metaball Canvas
// + 4.5-Second 4-Act Peephole Cutscene -> Seamless Creation of ROUGE Handoff
// ============================================================================

/**
 * Zero-dependency Web Audio API soundscape synthesizer for the 4.5s cutscene:
 * 1. Door Open (0.0s): Low-pass warm sub-bass drone (55Hz, filter 120Hz -> 260Hz)
 * 2. Liquid Pour & Carbonation Fizz (0.9s): Band-pass filtered pink noise swell
 * 3. Crystal Ice Clink (1.85s): Layered high-Q sine pings (2480Hz & 3720Hz, 180ms decay)
 * 4. Creation Ignition & Settle (2.6s - 3.4s): Muffled club kick (90Hz -> 38Hz) + warm chord swell
 */
class RougeCutsceneAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = true;
    this.activeNodes = [];
    this.schedTimers = [];
  }

  initContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    if (!this.ctx) {
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(this.muted ? 0.0001 : 0.72, now + 0.12);
    }
  }

  rampDownAndStop(durationSec = 0.2) {
    this.schedTimers.forEach((id) => clearTimeout(id));
    this.schedTimers = [];
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    try {
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    } catch {}
    const stopTimer = setTimeout(() => {
      this.activeNodes.forEach((n) => {
        try {
          if (typeof n.stop === "function") n.stop();
        } catch {}
      });
      this.activeNodes = [];
    }, Math.round(durationSec * 1000) + 40);
    this.schedTimers.push(stopTimer);
  }

  playCutsceneScore(soundOn = true) {
    this.rampDownAndStop(0.05);
    this.muted = !soundOn;
    if (!soundOn) return;
    if (!this.initContext()) return;

    const now = this.ctx.currentTime + 0.03;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.linearRampToValueAtTime(0.72, now + 0.14);

    // 1. Door Open (0.0s): 55Hz warm sine + triangle sub-bass drone, LPF 120Hz -> 260Hz
    this._scheduleDrone(now, 3.6);

    // 2. Liquid Pour & Carbonation Fizz (0.9s): Band-pass filtered pink noise swell
    this._scheduleLiquidPour(now + 0.9, 1.35);

    // 3. Crystal Ice Clink (1.85s): Layered high-Q sine pings (2480Hz & 3720Hz, 180ms decay)
    this._scheduleIceClink(now + 1.85);

    // 4. Creation Ignition & Settle (2.6s - 3.4s): Muffled club kick (90Hz -> 38Hz) + warm chord swell
    this._scheduleKickAndChord(now + 2.6);
  }

  _scheduleDrone(start, dur) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(55, start);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(110, start);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(120, start);
    filter.frequency.exponentialRampToValueAtTime(260, start + 1.8);
    filter.frequency.exponentialRampToValueAtTime(140, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.24, start + 0.45);
    gain.gain.setValueAtTime(0.22, start + dur - 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);
    this.activeNodes.push(osc1, osc2);
  }

  _scheduleLiquidPour(start, dur) {
    const sampleRate = this.ctx.sampleRate;
    const len = Math.floor(sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);

    // Paul Kellet pink noise approximation for smooth liquid/effervescence texture
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(900, start);
    bandpass.frequency.exponentialRampToValueAtTime(3400, start + dur * 0.75);
    bandpass.Q.setValueAtTime(1.8, start);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.28, start + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.master);

    src.start(start);
    src.stop(start + dur + 0.05);
    this.activeNodes.push(src);
  }

  _scheduleIceClink(start) {
    const freqs = [
      { f: 2480, amp: 0.14, delay: 0 },
      { f: 3720, amp: 0.09, delay: 0.018 },
      { f: 2620, amp: 0.07, delay: 0.09 }
    ];
    freqs.forEach(({ f, amp, delay }) => {
      const t0 = start + delay;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t0);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(f, t0);
      filter.Q.setValueAtTime(14, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(amp, t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);

      osc.start(t0);
      osc.stop(t0 + 0.22);
      this.activeNodes.push(osc);
    });
  }

  _scheduleKickAndChord(start) {
    // Soft muffled club kick thump (90Hz -> 38Hz)
    const kick = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kick.type = "sine";
    kick.frequency.setValueAtTime(90, start);
    kick.frequency.exponentialRampToValueAtTime(38, start + 0.22);

    kickGain.gain.setValueAtTime(0.0001, start);
    kickGain.gain.linearRampToValueAtTime(0.36, start + 0.012);
    kickGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);

    kick.connect(kickGain);
    kickGain.connect(this.master);
    kick.start(start);
    kick.stop(start + 0.38);
    this.activeNodes.push(kick);

    // Warm harmonic chord swell as ROUGE ignites (D minor 9th velvety chord)
    const chordStart = start + 0.12;
    const chordFreqs = [146.83, 220.0, 261.63, 329.63, 440.0];
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.setValueAtTime(420, chordStart);
    lpf.frequency.exponentialRampToValueAtTime(1450, chordStart + 0.85);
    lpf.frequency.exponentialRampToValueAtTime(360, chordStart + 1.85);
    lpf.connect(this.master);

    chordFreqs.forEach((f) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, chordStart);
      g.gain.setValueAtTime(0.0001, chordStart);
      g.gain.exponentialRampToValueAtTime(0.042, chordStart + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, chordStart + 1.85);

      osc.connect(g);
      g.connect(lpf);
      osc.start(chordStart);
      osc.stop(chordStart + 1.9);
      this.activeNodes.push(osc);
    });
  }
}

/**
 * Real-Time HTML5 Canvas Liquid Caustic Pour & Carbonation Micro-Bubbles
 * Automatically pauses when the hero scrolls out of view (IntersectionObserver).
 */
class RougeLiquidCanvas {
  constructor(canvasEl, heroEl) {
    this.canvas = canvasEl;
    this.hero = heroEl;
    this.ctx = canvasEl ? canvasEl.getContext("2d") : null;
    this.w = 0;
    this.h = 0;
    this.t = 0;
    this.running = false;
    this.visible = true;
    this.rafId = null;
    this.bubbles = [];

    if (!this.ctx) return;
    this.resize = this.resize.bind(this);
    this.frame = this.frame.bind(this);
    this.resize();
    window.addEventListener("resize", this.resize);

    for (let i = 0; i < 34; i++) {
      this.bubbles.push(this._makeBubble(true));
    }

    if (this.hero && "IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          this.visible = entries[0] ? entries[0].isIntersecting : true;
          if (this.visible && this.running && !this.rafId) {
            this.rafId = requestAnimationFrame(this.frame);
          }
        },
        { threshold: 0.02 }
      );
      obs.observe(this.hero);
    }
  }

  _makeBubble(randomY = false) {
    const z = 0.4 + Math.random() * 0.9; // Z-depth factor
    return {
      x: Math.random() * (this.w || window.innerWidth),
      y: randomY ? Math.random() * (this.h || window.innerHeight) : (this.h || window.innerHeight) + Math.random() * 60,
      r: (1.0 + Math.random() * 2.4) * z,
      vy: -(0.35 + Math.random() * 0.85) * z,
      wobble: Math.random() * Math.PI * 2,
      z,
      alpha: 0.12 + Math.random() * 0.28,
      gold: Math.random() > 0.48
    };
  }

  resize() {
    if (!this.canvas) return;
    this.w = this.canvas.width = this.canvas.offsetWidth || window.innerWidth;
    this.h = this.canvas.height = this.canvas.offsetHeight || window.innerHeight;
  }

  start() {
    if (!this.ctx || this.running) return;
    this.running = true;
    if (!this.rafId) this.rafId = requestAnimationFrame(this.frame);
  }

  frame() {
    if (!this.running || !this.visible) {
      this.rafId = null;
      return;
    }

    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    this.t += 0.012;

    ctx.fillStyle = "#0A0909";
    ctx.fillRect(0, 0, w, h);

    // Translucent liquid caustic metaballs (#C81D35, #D49B4B, #D94E28, #2A080D)
    const blobs = [
      {
        x: w * (0.36 + 0.16 * Math.sin(this.t * 0.9)),
        y: h * (0.48 + 0.14 * Math.cos(this.t * 0.75)),
        r: Math.max(w, h) * 0.34,
        c0: "rgba(200, 29, 53, 0.54)",
        c1: "rgba(42, 8, 13, 0.18)"
      },
      {
        x: w * (0.64 + 0.15 * Math.cos(this.t * 0.82)),
        y: h * (0.52 + 0.13 * Math.sin(this.t * 0.68)),
        r: Math.max(w, h) * 0.31,
        c0: "rgba(212, 155, 75, 0.46)",
        c1: "rgba(212, 155, 75, 0.08)"
      },
      {
        x: w * (0.5 + 0.2 * Math.sin(this.t * 1.15 + 1.4)),
        y: h * (0.42 + 0.16 * Math.cos(this.t * 0.92 + 0.8)),
        r: Math.max(w, h) * 0.26,
        c0: "rgba(217, 78, 40, 0.38)",
        c1: "rgba(42, 8, 13, 0.12)"
      },
      {
        x: w * (0.48 + 0.18 * Math.cos(this.t * 0.62 + 2.2)),
        y: h * (0.6 + 0.12 * Math.sin(this.t * 0.85)),
        r: Math.max(w, h) * 0.36,
        c0: "rgba(42, 8, 13, 0.75)",
        c1: "rgba(10, 9, 9, 0)"
      }
    ];

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const b of blobs) {
      const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      grad.addColorStop(0, b.c0);
      grad.addColorStop(0.55, b.c1);
      grad.addColorStop(1, "rgba(10, 9, 9, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle glass-refraction caustic shimmer ribbons
    ctx.strokeStyle = "rgba(244, 240, 232, 0.065)";
    ctx.lineWidth = 1.2;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      const baseY = h * (0.34 + r * 0.16);
      for (let x = 0; x <= w; x += 36) {
        const y = baseY + Math.sin(x * 0.008 + this.t * (1.2 + r * 0.35)) * (16 + r * 6);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 34 drifting effervescence / carbonation micro-bubbles with Z-depth parallax
    for (let i = 0; i < this.bubbles.length; i++) {
      const p = this.bubbles[i];
      p.wobble += 0.03 * p.z;
      p.x += Math.sin(p.wobble) * 0.32 * p.z;
      p.y += p.vy;
      if (p.y < -16) {
        this.bubbles[i] = this._makeBubble(false);
        continue;
      }
      ctx.fillStyle = p.gold
        ? `rgba(212, 155, 75, ${p.alpha})`
        : `rgba(244, 240, 232, ${p.alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    this.rafId = requestAnimationFrame(this.frame);
  }
}

// ============================================================================
// PEEPHOLE CUTSCENE ORCHESTRATOR (OPTION A: INTERACTIVE VIP DOOR + 4.5s 4-ACT)
// ============================================================================
(() => {
  const audioEngine = new RougeCutsceneAudio();
  let liquidCanvas = null;
  let timers = [];
  let pourRaf = null;
  let isPlaying = false;
  let soundEnabled = false;

  const PRELOAD_SRCS = () => {
    const A = window.ROUGE_ASSETS || {};
    return [
      A.CUTSCENE_1 || "./Image_Websites_Assets/pink-champagne.jpg",
      A.CUTSCENE_2 || "./Image_Websites_Assets/club-crowd-energy.jpg",
      A.CUTSCENE_3 || "./Image_Websites_Assets/quadro-whisky.jpg",
      A.CUTSCENE_4 || "./Image_Websites_Assets/cosmopolitan.jpg",
      A.HAND_LEFT_COCKTAIL || "./assets/hand-left-woman-cocktail.png",
      A.HAND_RIGHT_BEER || "./assets/hand-right-man-suit-beer.png"
    ];
  };

  function preloadAllCutsceneAssets() {
    PRELOAD_SRCS().forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    });
  }

  function clearAllTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    if (pourRaf) {
      cancelAnimationFrame(pourRaf);
      pourRaf = null;
    }
  }

  function updateSoundBtnUI() {
    const btn = document.getElementById("peepholeSoundBtn");
    if (!btn) return;
    btn.textContent = soundEnabled ? "SOUND: ON" : "SOUND: OFF";
    btn.classList.toggle("sound-on", soundEnabled);
    btn.setAttribute("aria-pressed", String(soundEnabled));
  }

  function markSessionSeen() {
    try {
      sessionStorage.setItem("rougeIntroSeen", "true");
    } catch {}
  }

  function settleToHero(fastMs = 300) {
    clearAllTimers();
    isPlaying = false;
    audioEngine.rampDownAndStop(0.2);

    const overlay = document.getElementById("peepholeOverlay");
    const liquidBg = document.getElementById("liquidCausticCanvas");

    if (overlay) {
      overlay.style.transitionDuration = `${fastMs}ms`;
      overlay.classList.add("is-dismissed");
      overlay.style.display = "none";
      overlay.style.pointerEvents = "none";
      overlay.setAttribute("aria-hidden", "true");
    }
    if (liquidBg) {
      liquidBg.classList.add("ambient-mode");
    }

    if (typeof window.finishCreationHeroImmediately === "function") {
      window.finishCreationHeroImmediately();
    }
    markSessionSeen();
  }

  function animatePourPercentage(durationMs) {
    const readout = document.getElementById("peepholePourReadout");
    if (!readout) return;
    const start = performance.now();

    function step(now) {
      const p = Math.min(1, (now - start) / durationMs);
      const val = String(Math.round(p * 100)).padStart(2, "0");
      readout.textContent = `POURING ROUGE VAULT ...... ${val}%`;
      if (p < 1) pourRaf = requestAnimationFrame(step);
      else pourRaf = null;
    }
    pourRaf = requestAnimationFrame(step);
  }

  function triggerAct4CreationHandoff() {
    // Act IV (2.6s - 4.5s):
    // 2.6s - 3.5s: Left & right hands glide inward into tension
    // 3.3s - 3.9s: Center spark + ROUGE horizontal clip-path + diagonal light sweep
    // 3.9s - 4.5s: 48px crimson hairline + Cebu description + CTAs + sticky header + unlock scroll
    if (typeof window.startCreationAct4Sequence === "function") {
      window.startCreationAct4Sequence({
        handsAt: 0,      // 2.6s overall
        logoAt: 700,     // 3.3s overall
        uiAt: 1300,      // 3.9s overall
        readyAt: 1900    // 4.5s overall
      });
    }
  }

  function startFourActSequence(withSound) {
    const overlay = document.getElementById("peepholeOverlay");
    const gate = document.getElementById("peepholeGate");
    const aperture = document.getElementById("peepholeAperture");
    const slit = document.getElementById("peepholeSlit");
    const ticker = document.getElementById("peepholeTicker");
    const pourBar = document.getElementById("peepholePourWrap");
    const flashWrap = document.getElementById("peepholeFlashWrap");
    const flashSlides = document.querySelectorAll(".peephole-flash-slide");
    const liquidBg = document.getElementById("liquidCausticCanvas");
    if (!overlay || !aperture) return;

    clearAllTimers();
    isPlaying = true;
    soundEnabled = Boolean(withSound);
    updateSoundBtnUI();
    document.body.classList.add("cutscene-locked");

    if (liquidCanvas) liquidCanvas.start();
    if (liquidBg) liquidBg.classList.remove("ambient-mode");

    // Reset hero cleanly to pre-hand arrival state while Peephole Acts I–III play above it
    if (typeof window.resetCreationHeroForPeephole === "function") {
      window.resetCreationHeroForPeephole();
    }

    // Reset peephole visual layers
    overlay.style.transitionDuration = "";
    overlay.style.display = "";
    overlay.style.pointerEvents = "";
    overlay.classList.remove("is-dismissed", "act-1", "act-2", "act-3", "act-3-snap", "act-4-open");
    overlay.setAttribute("aria-hidden", "false");
    if (gate) gate.classList.add("is-hidden");
    if (flashWrap) flashWrap.classList.remove("is-active");
    flashSlides.forEach((s) => s.classList.remove("active"));

    // Start synthesized Web Audio score
    audioEngine.playCutsceneScore(soundEnabled);

    // ----------------------------------------------------------------------
    // ACT I: THE SPEAKEASY SLIT (0.0s - 0.9s)
    // ----------------------------------------------------------------------
    overlay.classList.add("act-1");
    if (slit) slit.classList.add("draw");
    if (ticker) ticker.textContent = "CEBU // AFTER HOURS — 21:57";

    timers.push(setTimeout(() => { if (ticker) ticker.textContent = "CEBU // AFTER HOURS — 21:58"; }, 220));
    timers.push(setTimeout(() => { if (ticker) ticker.textContent = "CEBU // AFTER HOURS — 21:59"; }, 440));
    timers.push(setTimeout(() => { if (ticker) ticker.textContent = "CEBU // AFTER HOURS — 22:00 • ROUGE DOORS OPEN"; }, 660));

    // ----------------------------------------------------------------------
    // ACT II: THE LIQUID CAUSTIC POUR (0.9s - 2.0s)
    // ----------------------------------------------------------------------
    timers.push(
      setTimeout(() => {
        overlay.classList.add("act-2");
        if (pourBar) pourBar.classList.add("is-visible");
        animatePourPercentage(1050);
      }, 900)
    );

    // ----------------------------------------------------------------------
    // ACT III: THE KINETIC NIGHTLIFE FLASH-CUT (2.0s - 2.6s) — 4 frames @ 120ms + 180ms shutter snap
    // ----------------------------------------------------------------------
    const act3Start = 2000;
    const frameMs = 120;

    timers.push(
      setTimeout(() => {
        overlay.classList.add("act-3");
        if (pourBar) pourBar.classList.remove("is-visible");
        if (flashWrap) flashWrap.classList.add("is-active");
        flashSlides.forEach((s, i) => s.classList.toggle("active", i === 0));
      }, act3Start)
    );

    [1, 2, 3].forEach((idx) => {
      timers.push(
        setTimeout(() => {
          flashSlides.forEach((s, i) => s.classList.toggle("active", i === idx));
        }, act3Start + idx * frameMs)
      );
    });

    // Final 180ms dark-glass shutter snap + 1.5px RGB chromatic split -> blasts aperture open to 0%
    timers.push(
      setTimeout(() => {
        overlay.classList.add("act-3-snap");
      }, act3Start + 4 * frameMs) // 2480ms
    );

    // ----------------------------------------------------------------------
    // ACT IV: THE CREATION OF ROUGE HANDOFF (2.6s - 4.5s) — ZERO HARD CUT
    // ----------------------------------------------------------------------
    timers.push(
      setTimeout(() => {
        overlay.classList.add("act-4-open");
        if (flashWrap) flashWrap.classList.remove("is-active");
        if (liquidBg) liquidBg.classList.add("ambient-mode");
        triggerAct4CreationHandoff();
      }, 2600)
    );

    // Complete & mark session memory at 4.5s
    timers.push(
      setTimeout(() => {
        isPlaying = false;
        overlay.classList.add("is-dismissed");
        overlay.style.display = "none";
        overlay.style.pointerEvents = "none";
        overlay.setAttribute("aria-hidden", "true");
        markSessionSeen();
      }, 4500)
    );
  }

  function openVipDoorGate(forceReplay = false) {
    const overlay = document.getElementById("peepholeOverlay");
    const gate = document.getElementById("peepholeGate");
    const slit = document.getElementById("peepholeSlit");
    const pourBar = document.getElementById("peepholePourWrap");
    const liquidBg = document.getElementById("liquidCausticCanvas");
    if (!overlay || !gate) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion && !forceReplay) {
      settleToHero(400);
      return;
    }

    // Never block returning Google OAuth callbacks behind the VIP Door Gate
    const hasOAuthReturn =
      /[#&](access_token|refresh_token|error)=/i.test(window.location.hash || "") ||
      /[?&](code|error)=/i.test(window.location.search || "");
    if (hasOAuthReturn && !forceReplay) {
      settleToHero(150);
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem("rougeIntroSeen") === "true";
    } catch {}

    if (seen && !forceReplay) {
      // Crisp 0.5s settle on refresh instead of forcing full replay
      settleToHero(500);
      return;
    }

    clearAllTimers();
    isPlaying = true;
    document.body.classList.add("cutscene-locked");
    if (typeof window.resetCreationHeroForPeephole === "function") {
      window.resetCreationHeroForPeephole();
    }

    overlay.style.transitionDuration = "";
    overlay.style.display = "";
    overlay.style.pointerEvents = "";
    overlay.classList.remove("is-dismissed", "act-1", "act-2", "act-3", "act-3-snap", "act-4-open");
    overlay.setAttribute("aria-hidden", "false");
    gate.classList.remove("is-hidden");
    if (slit) slit.classList.remove("draw");
    if (pourBar) pourBar.classList.remove("is-visible");
    if (liquidBg) liquidBg.classList.remove("ambient-mode");

    preloadAllCutsceneAssets();
  }

  function initPeepholeModule() {
    const overlay = document.getElementById("peepholeOverlay");
    const heroEl = document.getElementById("threshold");
    const liquidEl = document.getElementById("liquidCausticCanvas");
    const enterBtn = document.getElementById("peepholeEnterSoundBtn");
    const silentBtn = document.getElementById("peepholeEnterSilentBtn");
    const skipBtn = document.getElementById("peepholeSkipBtn");
    const soundBtn = document.getElementById("peepholeSoundBtn");

    if (!overlay) return;

    liquidCanvas = new RougeLiquidCanvas(liquidEl, heroEl);
    liquidCanvas.start();
    preloadAllCutsceneAssets();

    if (enterBtn) {
      enterBtn.addEventListener("click", () => startFourActSequence(true));
    }
    if (silentBtn) {
      silentBtn.addEventListener("click", () => startFourActSequence(false));
    }
    if (skipBtn) {
      skipBtn.addEventListener("click", () => settleToHero(300));
    }
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
          audioEngine.initContext();
          audioEngine.setMuted(false);
        } else {
          audioEngine.setMuted(true);
        }
        updateSoundBtnUI();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && (isPlaying || !overlay.classList.contains("is-dismissed"))) {
        settleToHero(300);
      }
    });

    // Global replay hook (used by Menu Drawer & Footer [ REPLAY INTRO ])
    window.replayPeepholeIntro = function replayPeepholeIntro(autoStartWithSound = false) {
      if (typeof window.vrToggleMenu === "function") window.vrToggleMenu(false);
      window.scrollTo({ top: 0, behavior: "instant" });
      if (autoStartWithSound) {
        openVipDoorGate(true);
        startFourActSequence(true);
      } else {
        openVipDoorGate(true);
      }
    };

    openVipDoorGate(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPeepholeModule);
  } else {
    initPeepholeModule();
  }
})();
