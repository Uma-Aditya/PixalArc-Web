import React, { useEffect, useMemo, useRef } from 'react';
import { clamp01, createSeededRandom, easeOutCubic } from './utils/pixelSprites';

/**
 * Deterministic square-pixel particle choreography:
 * - Subtle outward chomp sparks during brisk forward dot eating (0.45s – 2.65s)
 * - Soft golden burst where Pac-Man stops at the end of PIXELARC (2.68s – 3.70s)
 * - Delicate slow drifting square pixel trail released from his open mouth as
 *   he glides smoothly back left unveiling PIXELARC (3.00s – 5.20s)
 * - Sparse floating embers settling across the final lockup (4.20s – 6.80s)
 */
function ParticleExplosion({
  width,
  height,
  floorY,
  charSize,
  lockupLeft,
  lockupWidth,
  timeRef,
  getCharX,
  reducedMotion
}) {
  const canvasRef = useRef(null);

  const particles = useMemo(() => {
    const rng = createSeededRandom(908172);
    const palette = ['#fff370', '#ffe100', '#ffda00', '#f0c400', '#cca000'];

    // Brisk forward chomp flecks angled cleanly outward so mouth notch stays razor-sharp
    const chomp = [];
    for (let i = 0; i < 16; i++) {
      const sign = i % 2 === 0 ? -1 : 1;
      chomp.push({
        t: 0.55 + (i / 16) * 2.05,
        vy: sign * (0.34 + rng() * 0.44),
        vx: 0.24 + rng() * 0.36,
        size: 0.017 + rng() * 0.02,
        life: 0.22 + rng() * 0.16,
        color: palette[Math.floor(rng() * 3)]
      });
    }

    // Soft glowing golden square burst at the end of PIXELARC when last dot is eaten
    const endBurst = [];
    const burstCount = width < 600 ? 18 : 26;
    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * Math.PI * 2 + (rng() - 0.5) * 0.35;
      const speed = 0.25 + rng() * 0.72;
      endBurst.push({
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.85,
        size: 0.024 + rng() * 0.04,
        delay: rng() * 0.16,
        life: 0.75 + rng() * 0.55,
        color: palette[Math.floor(rng() * 4)]
      });
    }

    // Slow, silky square-pixel wake trailing right out of Pac-Man's open mouth
    // as he glides smoothly leftward unveiling PIXELARC (3.00s -> 4.65s)
    const wake = [];
    const wakeCount = width < 600 ? 28 : width < 1024 ? 40 : 52;
    for (let i = 0; i < wakeCount; i++) {
      const emitTime = 3.0 + (i / wakeCount) * 1.62;
      wake.push({
        t: emitTime,
        oy: (rng() - 0.5) * 0.58,
        vx: 0.06 + rng() * 0.24,
        vy: (rng() - 0.5) * 0.28 - 0.06,
        size: rng() > 0.82 ? 0.048 + rng() * 0.032 : 0.018 + rng() * 0.028,
        life: 0.85 + rng() * 0.75,
        color: palette[Math.floor(rng() * palette.length)],
        glow: rng() > 0.65 ? 1.35 : 0.9
      });
    }

    // Sparse lingering embers gently dissolving into final lockup
    const embers = [];
    const emberCount = width < 600 ? 8 : 14;
    for (let i = 0; i < emberCount; i++) {
      embers.push({
        x: rng() * 0.92,
        y: -0.2 + rng() * 0.48,
        vx: (rng() - 0.45) * 0.032,
        vy: -0.018 - rng() * 0.028,
        size: 0.014 + rng() * 0.022,
        delay: rng() * 0.9,
        life: 1.6 + rng() * 1.2,
        color: palette[Math.floor(rng() * 3)]
      });
    }

    return { chomp, endBurst, wake, embers };
  }, [width]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width || !height || reducedMotion) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const drawSquareWithReflection = (x, y, size, alpha, color, glowScale = 1) => {
      if (alpha <= 0.02 || size < 0.7) return;
      const dx = Math.round(x - size / 2);
      const dy = Math.round(y - size / 2);

      ctx.save();
      ctx.globalAlpha = clamp01(alpha);
      ctx.fillStyle = color;
      ctx.shadowColor = 'rgba(255, 224, 0, 0.72)';
      ctx.shadowBlur = size * 1.45 * glowScale;
      ctx.fillRect(dx, dy, size, size);
      ctx.restore();

      if (y < floorY) {
        const floorGap = Math.max(2, charSize * 0.025);
        const ry = floorY + floorGap + (floorY - y);
        const dist = ry - floorY;
        const rAlpha = alpha * Math.max(0, 0.3 * (1 - dist / (height * 0.36)));
        if (rAlpha > 0.025) {
          ctx.save();
          ctx.globalAlpha = rAlpha;
          ctx.fillStyle = '#e5c100';
          ctx.shadowColor = 'rgba(255, 200, 0, 0.38)';
          ctx.shadowBlur = size * 2.1;
          ctx.fillRect(dx, Math.round(ry - size / 2), size, size);
          ctx.restore();
        }
      }
    };

    const renderFrame = () => {
      const t = timeRef.current || 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const centerY = floorY - charSize * 0.5;
      const endOfLogoX = lockupLeft + lockupWidth - Math.max(8, lockupWidth * 0.041) * 0.5;

      // 1. Outward micro chomp sparks while eating dots up to end of PIXELARC
      if (t >= 0.5 && t <= 2.95) {
        for (let i = 0; i < particles.chomp.length; i++) {
          const p = particles.chomp[i];
          const age = t - p.t;
          if (age <= 0 || age >= p.life) continue;
          const k = age / p.life;
          const ease = easeOutCubic(k);
          const charX = getCharX(p.t);
          if (charX < -charSize * 0.2) continue;
          const x = charX + charSize * 0.32 + p.vx * ease * charSize * 0.4;
          const y = centerY + p.vy * ease * charSize * 0.54;
          const s = Math.max(2, p.size * charSize * (1 - k * 0.52));
          drawSquareWithReflection(x, y, s, (1 - k) * 0.72, p.color, 0.9);
        }
      }

      // 2. Soft golden pixel burst at the exact end of PIXELARC when last dot is eaten
      if (t >= 2.66 && t <= 4.35) {
        for (let i = 0; i < particles.endBurst.length; i++) {
          const p = particles.endBurst[i];
          const age = t - (2.68 + p.delay);
          if (age <= 0 || age >= p.life) continue;
          const k = age / p.life;
          const ease = easeOutCubic(k);
          const x = endOfLogoX + p.vx * ease * charSize * 0.95;
          const y = centerY + p.vy * ease * charSize * 0.95;
          const s = Math.max(2, p.size * charSize * (1 - k * 0.38));
          const fade = Math.min(1, age / 0.08) * (1 - easeOutCubic(k));
          drawSquareWithReflection(x, y, s, fade * 0.88, p.color, 1.2);
        }
      }

      // 3. Silky slow reverse-reveal square pixel trail emerging from Pac-Man's open mouth
      if (t >= 2.98 && t <= 6.25) {
        for (let i = 0; i < particles.wake.length; i++) {
          const p = particles.wake[i];
          const age = t - p.t;
          if (age <= 0 || age >= p.life) continue;
          const k = age / p.life;
          const ease = easeOutCubic(k);
          const emitX = getCharX(p.t) + charSize * 0.28;
          const x = emitX + p.vx * ease * charSize * 1.15;
          const y = centerY + (p.oy + p.vy * ease) * charSize;
          const s = Math.max(2, p.size * charSize * (1 - k * 0.32));
          const fade = Math.min(1, age / 0.1) * (k < 0.35 ? 1 : 1 - easeOutCubic((k - 0.35) / 0.65));
          drawSquareWithReflection(x, y, s, fade * 0.78, p.color, p.glow);
        }
      }

      // 4. Gentle lingering pixel embers settling into final lockup
      if (t >= 4.15 && t <= 7.4) {
        for (let i = 0; i < particles.embers.length; i++) {
          const p = particles.embers[i];
          const age = t - (4.2 + p.delay);
          if (age <= 0 || age >= p.life) continue;
          const k = age / p.life;
          const x = lockupLeft + (p.x + p.vx * age) * lockupWidth;
          const y = centerY + (p.y + p.vy * age) * charSize * 1.4;
          const s = Math.max(2, p.size * charSize);
          const alpha = Math.sin(k * Math.PI) * 0.42;
          drawSquareWithReflection(x, y, s, alpha, p.color, 1.0);
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [width, height, floorY, charSize, lockupLeft, lockupWidth, timeRef, getCharX, particles, reducedMotion]);

  if (reducedMotion) return null;
  return <canvas ref={canvasRef} className="fx-canvas" style={{ zIndex: 6 }} aria-hidden="true" />;
}

export default React.memo(ParticleExplosion);
