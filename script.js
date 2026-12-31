/* ==========================================================================
   Happy New Year 2027 — Minimal Romantic Celebration for Sanju
   Pure Vanilla JS: Canvas Stars, Golden Fireworks, Corner Party Poppers,
   Streamers, Confetti, Floating Romantic Pop-ups & Soft Celesta Music.
   ========================================================================== */

(() => {
  "use strict";

  const GOLD_PALETTE = [
    "#FFD700",
    "#FFE566",
    "#FFF2B2",
    "#F5C842",
    "#FFFFFF",
    "#E6B422",
  ];

  const CONFETTI_PALETTE = [
    "#FFD700",
    "#F4D06F",
    "#FFF3C4",
    "#FFFFFF",
    "#C9961A",
  ];

  const ROMANTIC_POPUPS = [
    "❤️ Happy 2027 Sanju!",
    "✨ Always Yours",
    "🥂 Cheers to Us!",
    "💛 My Happiness",
    "🌟 My Whole World",
    "🎉 Pop! Love You!",
  ];

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("celebration-canvas");
  const ctx = canvas.getContext("2d");

  const introScreen = document.getElementById("intro-screen");
  const celebrationScreen = document.getElementById("celebration-screen");
  const enterPartyBtn = document.getElementById("enter-party-btn");

  const popupLayer = document.getElementById("popup-layer");
  const celebrationFlash = document.getElementById("celebration-flash");
  const heroYear = document.getElementById("main-heading");
  const bgMusic = document.getElementById("bg-music");

  let currentScreen = "intro";
  let isTransitioning = false;

  // --------------------------------------------------------------------------
  // Helpers & Timers
  // --------------------------------------------------------------------------
  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const activeTimers = new Set();
  function scheduleTask(fn, delay) {
    const id = window.setTimeout(() => {
      activeTimers.delete(id);
      fn();
    }, delay);
    activeTimers.add(id);
    return id;
  }

  function clearScheduledTasks() {
    activeTimers.forEach((id) => window.clearTimeout(id));
    activeTimers.clear();
  }

  // --------------------------------------------------------------------------
  // Floating Romantic Party Pop-ups
  // --------------------------------------------------------------------------
  function clearPartyPopups() {
    popupLayer.textContent = "";
  }

  function spawnPartyPopups(count = 5) {
    if (prefersReducedMotion()) return;

    const isNarrow = viewportW < 640;
    const spots = isNarrow
      ? [
          { x: 26, y: 15 },
          { x: 74, y: 15 },
          { x: 24, y: 84 },
          { x: 76, y: 84 },
          { x: 50, y: 11 },
        ]
      : [
          { x: 15, y: 24 },
          { x: 85, y: 24 },
          { x: 13, y: 56 },
          { x: 87, y: 56 },
          { x: 22, y: 80 },
          { x: 78, y: 80 },
        ];

    const shuffledSpots = spots.slice().sort(() => Math.random() - 0.5);
    const shuffledLabels = ROMANTIC_POPUPS.slice().sort(() => Math.random() - 0.5);
    const total = Math.min(count, shuffledSpots.length);

    for (let i = 0; i < total; i += 1) {
      const spot = shuffledSpots[i];
      const label = shuffledLabels[i % shuffledLabels.length];
      scheduleTask(() => {
        if (currentScreen !== "celebration") return;

        const chip = document.createElement("div");
        chip.className = "party-popup";
        chip.textContent = label;
        chip.style.left = `${Math.max(14, Math.min(86, spot.x + rand(-2.5, 2.5)))}%`;
        chip.style.top = `${Math.max(10, Math.min(88, spot.y + rand(-2.5, 2.5)))}%`;
        chip.style.setProperty("--pop-tilt", `${rand(-8, 8).toFixed(1)}deg`);
        chip.style.setProperty("--pop-duration", `${rand(2.8, 3.6).toFixed(2)}s`);

        popupLayer.appendChild(chip);
        chip.addEventListener("animationend", () => chip.remove());
      }, i * 160);
    }
  }

  // --------------------------------------------------------------------------
  // Canvas Celebration Engine (Stars, Rockets, Fireworks, Poppers & Confetti)
  // --------------------------------------------------------------------------
  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;
  let dpr = 1;

  const stars = [];
  const rockets = [];
  const particles = [];
  const confetti = [];
  const streamers = [];
  const shockwaves = [];

  let rafId = null;
  let lastFrameTime = 0;
  let autoFireworkTimer = null;
  let autoConfettiTimer = null;

  const MAX_PARTICLES = 900;
  const MAX_CONFETTI = 240;
  const MAX_STREAMERS = 40;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;

    canvas.width = Math.floor(viewportW * dpr);
    canvas.height = Math.floor(viewportH * dpr);
    canvas.style.width = `${viewportW}px`;
    canvas.style.height = `${viewportH}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
  }

  function initStars() {
    stars.length = 0;
    const count = Math.min(125, Math.max(46, Math.floor((viewportW * viewportH) / 11500)));

    for (let i = 0; i < count; i += 1) {
      const isGold = Math.random() < 0.45;
      stars.push({
        x: Math.random() * viewportW,
        y: Math.random() * viewportH,
        r: rand(0.6, 1.9),
        baseAlpha: rand(0.24, 0.78),
        twinkleSpeed: rand(0.9, 2.7),
        phase: rand(0, Math.PI * 2),
        color: isGold ? "#FFD700" : "#FFFFFF",
        glow: Math.random() < 0.22,
      });
    }
  }

  function firePartyPopper(originX, originY, dirAngleRad, power = 1) {
    if (prefersReducedMotion()) return;

    shockwaves.push({
      x: originX,
      y: originY,
      radius: 8,
      maxRadius: 110 * power,
      alpha: 0.7,
      color: "#FFD700",
    });

    const confettiCount = Math.floor(40 * power);
    for (let i = 0; i < confettiCount; i += 1) {
      if (confetti.length >= MAX_CONFETTI) confetti.shift();
      const angle = dirAngleRad + rand(-0.46, 0.46);
      const speed = rand(400, 860) * power;
      const isRibbon = Math.random() < 0.42;

      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: isRibbon ? rand(4.5, 7) : rand(6, 11),
        h: isRibbon ? rand(14, 22) : rand(6, 9),
        color: pick(CONFETTI_PALETTE),
        rotation: rand(0, Math.PI * 2),
        spin: rand(-9, 9),
        swayPhase: rand(0, Math.PI * 2),
        swaySpeed: rand(2.2, 4.4),
        flipPhase: rand(0, Math.PI * 2),
        flipSpeed: rand(5, 10),
        alpha: rand(0.84, 1),
        drag: 0.962,
        gravity: 510,
      });
    }

    const streamerCount = Math.floor(9 * power);
    for (let i = 0; i < streamerCount; i += 1) {
      if (streamers.length >= MAX_STREAMERS) streamers.shift();
      const angle = dirAngleRad + rand(-0.36, 0.36);
      const speed = rand(380, 740) * power;
      streamers.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: rand(38, 64),
        width: rand(2.2, 3.5),
        color: pick(GOLD_PALETTE),
        wavePhase: rand(0, Math.PI * 2),
        waveSpeed: rand(7, 12),
        life: rand(2.1, 3.3),
      });
    }

    for (let i = 0; i < 20; i += 1) {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      const angle = dirAngleRad + rand(-0.5, 0.5);
      const speed = rand(210, 540) * power;
      particles.push({
        x: originX,
        y: originY,
        px: originX,
        py: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: rand(0.65, 1.3),
        maxLife: 1.3,
        size: rand(1.8, 3.0),
        color: pick(GOLD_PALETTE),
        gravity: 220,
        drag: 0.955,
        flicker: true,
      });
    }
  }

  function fireTwinPoppers(power = 1) {
    firePartyPopper(24, viewportH - 18, -Math.PI * 0.32, power);
    firePartyPopper(viewportW - 24, viewportH - 18, -Math.PI * 0.68, power);
  }

  function launchRocket(targetX, targetY, scale = 1) {
    if (prefersReducedMotion()) return;

    const startX = targetX != null ? targetX + rand(-40, 40) : rand(viewportW * 0.14, viewportW * 0.86);
    const tx = targetX != null ? targetX : startX + rand(-35, 35);
    const ty = targetY != null ? targetY : rand(viewportH * 0.12, viewportH * 0.44);

    const dist = Math.hypot(tx - startX, ty - (viewportH + 12));
    const speed = rand(520, 680);
    const duration = Math.max(0.45, Math.min(1.05, dist / speed));

    rockets.push({
      x: startX,
      y: viewportH + 12,
      vx: (tx - startX) / duration,
      vy: (ty - (viewportH + 12)) / duration,
      targetY: ty,
      scale,
      trail: [],
    });
  }

  function createFireworkBurst(x, y, scale = 1) {
    const styles = ["chrysanthemum", "willow", "double", "ring"];
    const style = pick(styles);
    const primaryColor = pick(GOLD_PALETTE);
    const secondaryColor = pick(GOLD_PALETTE);

    shockwaves.push({
      x,
      y,
      radius: 4,
      maxRadius: rand(65, 110) * scale,
      alpha: 0.54,
      color: primaryColor,
    });

    const spawnParticle = (angle, speed, color, life, size, gravity, drag) => {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      particles.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size,
        color,
        gravity,
        drag,
        flicker: Math.random() < 0.35,
      });
    };

    if (style === "ring") {
      const count = Math.floor(rand(36, 48) * scale);
      const baseSpeed = rand(175, 235) * scale;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.04, 0.04);
        spawnParticle(angle, baseSpeed + rand(-12, 12), i % 2 === 0 ? primaryColor : "#FFFFFF", rand(1.1, 1.7), rand(1.8, 2.8), 95, 0.965);
      }
      for (let i = 0; i < 14; i += 1) {
        spawnParticle(rand(0, Math.PI * 2), rand(35, 95) * scale, "#FFF2B2", rand(0.7, 1.2), rand(1.5, 2.2), 70, 0.95);
      }
    } else if (style === "willow") {
      const count = Math.floor(rand(46, 64) * scale);
      for (let i = 0; i < count; i += 1) {
        spawnParticle(rand(0, Math.PI * 2), rand(70, 205) * scale, Math.random() < 0.7 ? "#FFD700" : "#FFF2B2", rand(1.8, 2.6), rand(1.6, 2.6), 155, 0.958);
      }
    } else if (style === "double") {
      const outerCount = Math.floor(rand(42, 54) * scale);
      const innerCount = Math.floor(rand(20, 28) * scale);
      for (let i = 0; i < outerCount; i += 1) {
        const angle = (Math.PI * 2 * i) / outerCount + rand(-0.05, 0.05);
        spawnParticle(angle, rand(165, 245) * scale, primaryColor, rand(1.2, 1.9), rand(1.8, 2.8), 115, 0.964);
      }
      for (let i = 0; i < innerCount; i += 1) {
        const angle = (Math.PI * 2 * i) / innerCount + rand(-0.08, 0.08);
        spawnParticle(angle, rand(75, 130) * scale, secondaryColor, rand(0.9, 1.4), rand(1.6, 2.4), 90, 0.96);
      }
    } else {
      const count = Math.floor(rand(50, 70) * scale);
      for (let i = 0; i < count; i += 1) {
        spawnParticle(rand(0, Math.PI * 2), rand(65, 250) * scale, Math.random() < 0.75 ? primaryColor : pick(GOLD_PALETTE), rand(1.15, 1.9), rand(1.6, 2.9), 118, 0.963);
      }
    }
  }

  function spawnConfetti(count = 20) {
    if (prefersReducedMotion()) return;
    for (let i = 0; i < count; i += 1) {
      if (confetti.length >= MAX_CONFETTI) confetti.shift();
      const isRibbon = Math.random() < 0.44;
      confetti.push({
        x: rand(0, viewportW),
        y: rand(-110, -10),
        vx: rand(-36, 36),
        vy: rand(72, 160),
        w: isRibbon ? rand(4, 6) : rand(6, 10),
        h: isRibbon ? rand(12, 18) : rand(5, 8),
        color: pick(CONFETTI_PALETTE),
        rotation: rand(0, Math.PI * 2),
        spin: rand(-5, 5),
        swayPhase: rand(0, Math.PI * 2),
        swaySpeed: rand(1.8, 3.8),
        flipPhase: rand(0, Math.PI * 2),
        flipSpeed: rand(3.5, 7.5),
        alpha: rand(0.72, 0.98),
        drag: 0.996,
        gravity: 26,
      });
    }
  }

  function renderStaticSky() {
    ctx.clearRect(0, 0, viewportW, viewportH);
    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      ctx.globalAlpha = s.baseAlpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function animate(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastFrameTime) / 1000);
    lastFrameTime = timestamp;

    ctx.clearRect(0, 0, viewportW, viewportH);
    const timeSec = timestamp * 0.001;

    // 1. Twinkling Stars
    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      const twinkle = 0.5 + 0.5 * Math.sin(timeSec * s.twinkleSpeed + s.phase);
      const alpha = s.baseAlpha * (0.4 + 0.6 * twinkle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.glow && twinkle > 0.78) {
        ctx.globalAlpha = alpha * 0.35;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
      const w = shockwaves[i];
      w.radius += (w.maxRadius - w.radius) * Math.min(1, dt * 7);
      w.alpha -= dt * 1.15;
      if (w.alpha <= 0.01) {
        shockwaves.splice(i, 1);
        continue;
      }
      const grad = ctx.createRadialGradient(w.x, w.y, w.radius * 0.3, w.x, w.y, w.radius);
      grad.addColorStop(0, "rgba(255, 215, 0, 0)");
      grad.addColorStop(0.75, w.color);
      grad.addColorStop(1, "rgba(255, 215, 0, 0)");
      ctx.globalAlpha = w.alpha * 0.24;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Rockets
    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      if (r.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let t = 1; t < r.trail.length; t += 1) {
          ctx.lineTo(r.trail[t].x, r.trail[t].y);
        }
        ctx.strokeStyle = "#FFE566";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#FFF6CC";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
      ctx.fill();

      if (r.y <= r.targetY) {
        createFireworkBurst(r.x, r.y, r.scale);
        rockets.splice(i, 1);
      }
    }

    // 4. Firework & Popper Sparks
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.px = p.x;
      p.py = p.y;
      const dragFactor = Math.pow(p.drag, dt * 60);
      p.vx *= dragFactor;
      p.vy *= dragFactor;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const ratio = p.life / p.maxLife;
      const flicker = p.flicker && Math.random() < 0.25 ? 0.35 : 1;
      const alpha = Math.max(0, ratio * flicker);

      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * Math.max(0.45, ratio);
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      ctx.globalAlpha = alpha;
      ctx.fillStyle = ratio > 0.5 ? "#FFFFFF" : p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.62 * Math.max(0.4, ratio), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Curly Streamers
    for (let i = streamers.length - 1; i >= 0; i -= 1) {
      const st = streamers[i];
      const dragFactor = Math.pow(0.96, dt * 60);
      st.vx *= dragFactor;
      st.vy *= dragFactor;
      st.vy += 290 * dt;
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.wavePhase += st.waveSpeed * dt;
      st.life -= dt;

      if (st.life <= 0 || st.y > viewportH + 80) {
        streamers.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.min(1, st.life / 0.8) * 0.9;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.width;
      ctx.lineCap = "round";

      ctx.beginPath();
      const segs = 6;
      const angle = Math.atan2(st.vy, st.vx);
      for (let k = 0; k <= segs; k += 1) {
        const t = k / segs;
        const dist = t * st.length;
        const wave = Math.sin(st.wavePhase + t * 5.2) * 5.5;
        const sx = st.x - Math.cos(angle) * dist + Math.cos(angle + Math.PI / 2) * wave;
        const sy = st.y - Math.sin(angle) * dist + Math.sin(angle + Math.PI / 2) * wave;
        if (k === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 6. Confetti
    for (let i = confetti.length - 1; i >= 0; i -= 1) {
      const c = confetti[i];
      const dragFactor = Math.pow(c.drag, dt * 60);
      c.vx *= dragFactor;
      c.vy = c.vy * dragFactor + c.gravity * dt;
      if (c.vy > 185) c.vy = 185;

      c.swayPhase += c.swaySpeed * dt;
      c.flipPhase += c.flipSpeed * dt;
      c.rotation += c.spin * dt;
      c.x += (c.vx + Math.sin(c.swayPhase) * 28) * dt;
      c.y += c.vy * dt;

      if (c.y > viewportH + 40) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation);
      const flipScale = Math.cos(c.flipPhase);
      ctx.scale(1, Math.abs(flipScale) < 0.14 ? 0.14 : flipScale);
      ctx.globalAlpha = c.alpha * (0.65 + 0.35 * Math.abs(flipScale));
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(animate);
  }

  function startAnimationLoop() {
    if (prefersReducedMotion()) {
      stopAnimationLoop();
      renderStaticSky();
      return;
    }
    if (rafId == null) {
      lastFrameTime = 0;
      rafId = window.requestAnimationFrame(animate);
    }
    if (currentScreen === "celebration") {
      startAmbientCelebration();
    }
  }

  function stopAnimationLoop() {
    if (rafId != null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    stopAmbientCelebration();
  }

  function startAmbientCelebration() {
    stopAmbientCelebration();
    if (prefersReducedMotion() || currentScreen !== "celebration") return;

    autoFireworkTimer = window.setInterval(() => {
      if (document.hidden || currentScreen !== "celebration") return;
      launchRocket(null, null, rand(0.82, 1.15));
    }, 2600);

    autoConfettiTimer = window.setInterval(() => {
      if (document.hidden || currentScreen !== "celebration") return;
      if (confetti.length < 48) {
        spawnConfetti(Math.floor(rand(5, 10)));
      }
    }, 1700);
  }

  function stopAmbientCelebration() {
    if (autoFireworkTimer) {
      window.clearInterval(autoFireworkTimer);
      autoFireworkTimer = null;
    }
    if (autoConfettiTimer) {
      window.clearInterval(autoConfettiTimer);
      autoConfettiTimer = null;
    }
  }

  function triggerGrandBurst() {
    celebrationFlash.classList.remove("is-active");
    heroYear.classList.remove("is-glowing");
    void celebrationFlash.offsetWidth;
    celebrationFlash.classList.add("is-active");
    heroYear.classList.add("is-glowing");

    if (prefersReducedMotion()) return;

    fireTwinPoppers(1.08);
    spawnPartyPopups(5);

    const cx = viewportW * 0.5;
    createFireworkBurst(cx - Math.min(240, viewportW * 0.28), viewportH * 0.24, 1.18);
    createFireworkBurst(cx + Math.min(240, viewportW * 0.28), viewportH * 0.22, 1.18);
    spawnConfetti(42);

    scheduleTask(() => {
      if (!document.hidden && currentScreen === "celebration") {
        fireTwinPoppers(0.85);
      }
    }, 550);

    for (let i = 0; i < 4; i += 1) {
      scheduleTask(() => {
        if (!document.hidden && currentScreen === "celebration") {
          launchRocket(rand(viewportW * 0.14, viewportW * 0.86), rand(viewportH * 0.12, viewportH * 0.36), rand(1.0, 1.28));
        }
      }, i * 320 + 200);
    }
  }

  // --------------------------------------------------------------------------
  // Background Music Controller (ed_sheeran_perfect.mp3 — continuous loop)
  // Smooth fade-in on open, autoplay-safe, never shows any button clutter.
  // --------------------------------------------------------------------------
  const TARGET_VOLUME = 0.78;
  let fadeRafId = null;

  function cancelVolumeFade() {
    if (fadeRafId != null) {
      window.cancelAnimationFrame(fadeRafId);
      fadeRafId = null;
    }
  }

  function fadeVolumeTo(target, durationMs = 1000) {
    if (!bgMusic) return;
    cancelVolumeFade();
    const startVol = bgMusic.volume;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      bgMusic.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
      if (t < 1) {
        fadeRafId = window.requestAnimationFrame(step);
      } else {
        fadeRafId = null;
      }
    }

    fadeRafId = window.requestAnimationFrame(step);
  }

  async function startBackgroundMusic() {
    if (!bgMusic) return;
    bgMusic.loop = true;

    if (bgMusic.paused) {
      bgMusic.volume = 0.02;
      try {
        await bgMusic.play();
      } catch {
        return;
      }
    }

    fadeVolumeTo(TARGET_VOLUME, 1000);
  }

  // --------------------------------------------------------------------------
  // Screen Transition (Screen 1 -> Screen 2)
  // --------------------------------------------------------------------------
  function openCelebrationScreen() {
    if (isTransitioning || currentScreen === "celebration") return;
    isTransitioning = true;

    if (!prefersReducedMotion()) {
      fireTwinPoppers(0.95);
    }

    // Start looping ed_sheeran_perfect.mp3 smoothly inside the click gesture
    startBackgroundMusic();

    introScreen.classList.add("is-leaving");
    introScreen.classList.remove("is-active");

    scheduleTask(() => {
      introScreen.hidden = true;
      introScreen.setAttribute("aria-hidden", "true");
      introScreen.classList.remove("is-leaving");

      currentScreen = "celebration";
      document.body.classList.add("is-celebrating");
      celebrationScreen.hidden = false;
      celebrationScreen.setAttribute("aria-hidden", "false");
      void celebrationScreen.offsetWidth;
      celebrationScreen.classList.add("is-active");

      isTransitioning = false;
      startAmbientCelebration();
      triggerGrandBurst();
    }, prefersReducedMotion() ? 20 : 380);
  }

  // --------------------------------------------------------------------------
  // Events & Init
  // --------------------------------------------------------------------------
  function setupEvents() {
    window.addEventListener("resize", () => {
      resizeCanvas();
      if (prefersReducedMotion()) renderStaticSky();
    });

    enterPartyBtn.addEventListener("click", openCelebrationScreen);

    // Retry playback seamlessly on any touch/click if browser blocked autoplay
    document.addEventListener("click", () => {
      if (currentScreen === "celebration" && bgMusic && bgMusic.paused) {
        startBackgroundMusic();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAnimationLoop();
      else startAnimationLoop();
    });

    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", () => {
        if (prefersReducedMotion()) {
          stopAnimationLoop();
          rockets.length = 0;
          particles.length = 0;
          confetti.length = 0;
          streamers.length = 0;
          shockwaves.length = 0;
          clearPartyPopups();
          renderStaticSky();
        } else {
          startAnimationLoop();
        }
      });
    }

    window.addEventListener("beforeunload", () => {
      cancelVolumeFade();
      stopAnimationLoop();
      clearScheduledTasks();
      if (bgMusic) bgMusic.pause();
    });
  }

  function init() {
    resizeCanvas();
    setupEvents();
    startAnimationLoop();
  }

  init();
})();
