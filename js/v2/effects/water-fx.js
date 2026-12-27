// Mathscape 2.0 — Efek Air Kursor & Riak Air Saat Klik di Seluruh Antarmuka
export function initWaterEffects() {
  const canvas = document.createElement('canvas');
  canvas.id = 'water-fx-canvas';
  canvas.className = 'water-fx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy: () => canvas.remove() };

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let lastMoveTime = 0;
  let lastX = -100;
  let lastY = -100;
  let disposed = false;

  const trail = [];   // jejak lembut saat kursor bergerak
  const ripples = []; // riak air mengembang saat klik

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.5 : 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isReduced() {
    return (
      document.documentElement.classList.contains('reduced-motion') ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }

  function isDark() {
    return document.documentElement.dataset.theme === 'dark';
  }

  function schedule() {
    if (!rafId && !disposed) {
      rafId = requestAnimationFrame(render);
    }
  }

  function onPointerMove(e) {
    if (isReduced() || e.pointerType === 'touch') return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const dist = Math.hypot(dx, dy);
    if (dist < 42 || now - lastMoveTime < 110) return;

    lastX = e.clientX;
    lastY = e.clientY;
    lastMoveTime = now;

    trail.push({
      x: e.clientX,
      y: e.clientY,
      r: 3 + Math.min(3, dist * 0.04),
      maxR: 15 + Math.min(10, dist * 0.14),
      alpha: 0.2,
      life: 0,
      maxLife: 0.42
    });
    if (trail.length > 8) trail.shift();
    schedule();
  }

  function onPointerDown(e) {
    const reduced = isReduced();
    // Riak air utama (lembut, cincin tunggal/ganda ringan)
    ripples.push({
      x: e.clientX,
      y: e.clientY,
      r: 4,
      maxR: reduced ? 32 : 58,
      alpha: 0.56,
      life: 0,
      maxLife: reduced ? 0.24 : 0.52,
      lineW: 2.1,
      delay: 0
    });
    if (!reduced) {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        r: 2,
        maxR: 38,
        alpha: 0.36,
        life: 0,
        maxLife: 0.4,
        lineW: 1.3,
        delay: 0.08
      });
      // Percikan titik air halus di sekeliling titik klik
      for (let i = 0; i < 4; i++) {
        const ang = (Math.PI * 2 * i) / 4 + Math.random() * 0.45;
        const speed = 34 + Math.random() * 24;
        trail.push({
          x: e.clientX + Math.cos(ang) * 5,
          y: e.clientY + Math.sin(ang) * 5,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          r: 2.4,
          maxR: 8,
          alpha: 0.42,
          life: 0,
          maxLife: 0.34,
          droplet: true
        });
      }
    }
    if (ripples.length > 16) ripples.splice(0, ripples.length - 16);
    schedule();
  }

  let prevTs = performance.now();
  function render(ts) {
    rafId = 0;
    if (disposed) return;
    const dt = Math.min(0.05, Math.max(0.008, (ts - prevTs) / 1000));
    prevTs = ts;

    ctx.clearRect(0, 0, width, height);
    const dark = isDark();
    const ringRgb = dark ? '56, 189, 248' : '14, 165, 233';
    const sheenRgb = dark ? '186, 230, 253' : '37, 99, 235';

    // Jejak air kursor
    for (let i = trail.length - 1; i >= 0; i--) {
      const p = trail[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        trail.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      const ease = 1 - Math.pow(1 - t, 3);
      if (p.droplet) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.92;
        p.vy *= 0.92;
        const a = p.alpha * (1 - t);
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.r * (1 - t * 0.6)), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${sheenRgb}, ${a.toFixed(3)})`;
        ctx.fill();
      } else {
        const curR = p.r + (p.maxR - p.r) * ease;
        const a = p.alpha * (1 - t);
        const grad = ctx.createRadialGradient(p.x, p.y, curR * 0.25, p.x, p.y, curR);
        grad.addColorStop(0, `rgba(${sheenRgb}, ${(a * 0.22).toFixed(3)})`);
        grad.addColorStop(0.7, `rgba(${ringRgb}, ${(a * 0.34).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${ringRgb}, 0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, curR, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, curR * 0.92, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ringRgb}, ${(a * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    }

    // Riak air klik (cincin ganda)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if (rp.delay > 0) {
        rp.delay -= dt;
        continue;
      }
      rp.life += dt;
      if (rp.life >= rp.maxLife) {
        ripples.splice(i, 1);
        continue;
      }
      const t = rp.life / rp.maxLife;
      const ease = 1 - Math.pow(1 - t, 3);
      const curR = rp.r + (rp.maxR - rp.r) * ease;
      const a = rp.alpha * (1 - t);

      const g = ctx.createRadialGradient(rp.x, rp.y, curR * 0.55, rp.x, rp.y, curR);
      g.addColorStop(0, `rgba(${sheenRgb}, 0)`);
      g.addColorStop(0.85, `rgba(${ringRgb}, ${(a * 0.26).toFixed(3)})`);
      g.addColorStop(1, `rgba(${sheenRgb}, 0)`);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, curR, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(rp.x, rp.y, curR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ringRgb}, ${a.toFixed(3)})`;
      ctx.lineWidth = Math.max(0.8, rp.lineW * (1 - t * 0.65));
      ctx.stroke();
    }

    if (trail.length > 0 || ripples.length > 0) {
      schedule();
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });

  return {
    destroy: () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      canvas.remove();
    }
  };
}
