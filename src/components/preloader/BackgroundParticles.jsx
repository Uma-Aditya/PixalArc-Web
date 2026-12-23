import React, { useEffect, useMemo, useRef } from 'react';
import { createSeededRandom } from './utils/pixelSprites';

/**
 * Renders the layered dark charcoal-slate cinematic backdrop, glossy floor
 * horizon, subtle ambient film grain, vignette, and a high-DPI canvas of sparse
 * drifting dust motes and four-point sparkles (zero expensive shadowBlur).
 */
function BackgroundParticles({
  width,
  height,
  floorY,
  timeRef,
  reducedMotion,
  paused = false
}) {
  const canvasRef = useRef(null);

  const particles = useMemo(() => {
    const rng = createSeededRandom(44091);
    const count = width < 600 ? 18 : width < 1024 ? 28 : 44;
    const dust = [];

    for (let i = 0; i < count; i++) {
      dust.push({
        x: rng(),
        y: rng() * 0.88,
        r: 0.7 + rng() * 1.9,
        vx: (rng() - 0.5) * 0.008,
        vy: -0.002 - rng() * 0.007,
        alpha: 0.09 + rng() * 0.24,
        phase: rng() * Math.PI * 2,
        speed: 0.6 + rng() * 1.4,
        warm: rng() > 0.74
      });
    }

    const sparkleCount = width < 600 ? 3 : width < 1024 ? 5 : 7;
    const sparkles = [];
    for (let i = 0; i < sparkleCount; i++) {
      sparkles.push({
        x: 0.08 + rng() * 0.84,
        y: 0.1 + rng() * 0.54,
        size: 3.2 + rng() * 4.4,
        phase: rng() * Math.PI * 2,
        speed: 0.55 + rng() * 0.9,
        peak: 0.24 + rng() * 0.34,
        warm: rng() > 0.42
      });
    }

    return { dust, sparkles };
  }, [width]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width || !height || paused) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const drawSparkle = (cx, cy, radius, alpha, warm) => {
      if (alpha <= 0.01) return;
      // Fast layered soft halo (avoids slow Canvas2D shadowBlur CPU blur)
      ctx.globalAlpha = alpha * 0.26;
      ctx.fillStyle = warm ? '#ffe05a' : '#b4dcf0';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha;
      ctx.fillStyle = warm ? '#fff4b3' : '#d8e6ee';
      const inner = radius * 0.16;
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius);
      ctx.quadraticCurveTo(cx + inner, cy - inner, cx + radius, cy);
      ctx.quadraticCurveTo(cx + inner, cy + inner, cx, cy + radius);
      ctx.quadraticCurveTo(cx - inner, cy + inner, cx - radius, cy);
      ctx.quadraticCurveTo(cx - inner, cy - inner, cx, cy - radius);
      ctx.closePath();
      ctx.fill();
    };

    const renderFrame = () => {
      const t = reducedMotion ? 8.5 : timeRef.current || 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.dust.length; i++) {
        const p = particles.dust[i];
        const px = ((p.x + p.vx * t) % 1 + 1) % 1;
        const py = ((p.y + p.vy * t) % 0.9 + 0.9) % 0.9;
        const twinkle = 0.6 + 0.4 * Math.sin(t * p.speed + p.phase);
        const alpha = p.alpha * twinkle;
        const x = px * width;
        const y = py * height;
        const floorFade = y > floorY ? 0.35 : 1;

        ctx.globalAlpha = alpha * floorFade;
        ctx.fillStyle = p.warm ? '#ffe882' : '#c6d6de';
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const sparklePresence = reducedMotion ? 1 : Math.min(1, Math.max(0.25, t / 1.4));
      for (let i = 0; i < particles.sparkles.length; i++) {
        const s = particles.sparkles[i];
        const wave = Math.max(0, Math.sin(t * s.speed + s.phase));
        const alpha = Math.pow(wave, 3.2) * s.peak * sparklePresence;
        const scale = 0.55 + 0.45 * wave;
        drawSparkle(s.x * width, s.y * height, s.size * scale, alpha, s.warm);
      }

      ctx.globalAlpha = 1;
      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [width, height, floorY, particles, timeRef, reducedMotion, paused]);

  return (
    <div className="bg-root" aria-hidden="true">
      <div className="bg-atmosphere" />
      <div className="bg-grain" />
      <div className="bg-floor" style={{ top: `${floorY}px` }} />
      <div className="bg-horizon-line" style={{ top: `${floorY}px` }} />
      <canvas ref={canvasRef} className="bg-canvas" />
      <div className="bg-vignette" />
    </div>
  );
}

export default React.memo(BackgroundParticles);
