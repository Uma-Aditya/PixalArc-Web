import React, { useEffect, useRef } from 'react';
import { clamp01, easeOutCubic } from './utils/pixelSprites';

export function getTrailDots(width, charSize, lockupLeft, lockupWidth, endDotSize) {
  const dotSize = Math.max(4, Math.min(18, Math.round(charSize * 0.088)));
  const endX = lockupLeft + lockupWidth - endDotSize * 0.5;
  const targetSpacing = Math.max(
    dotSize * 3.1,
    width / (width < 480 ? 11.5 : width < 900 ? 14.5 : 17.5)
  );
  const startMinX = Math.max(dotSize * 2, lockupLeft * 0.35);
  const span = Math.max(targetSpacing * 3, endX - startMinX);
  const steps = Math.max(6, Math.round(span / targetSpacing));
  const spacing = span / steps;

  const xs = [];
  for (let i = 0; i <= steps; i++) {
    xs.push(endX - (steps - i) * spacing);
  }
  return { dotSize, spacing, xs, endX };
}

function PixelTrail({
  width,
  height,
  floorY,
  charSize,
  lockupLeft,
  lockupWidth,
  dotSize: endDotSize,
  timeRef,
  getCharX,
  reducedMotion,
  paused = false
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width || !height || reducedMotion || paused) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let clearedAfterEnd = false;

    const geometry = getTrailDots(width, charSize, lockupLeft, lockupWidth, endDotSize);
    const { dotSize, spacing, xs, endX } = geometry;
    const lineY = floorY - charSize * 0.49;
    const floorGap = Math.max(2, charSize * 0.025);
    const mirrorY = floorY + floorGap + (floorY - lineY);

    const renderFrame = () => {
      const t = timeRef.current || 0;
      if (t > 2.95) {
        if (!clearedAfterEnd) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);
          clearedAfterEnd = true;
        }
        return; // Stop looping once trail finishes!
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (t >= 0.25) {
        const charCenterX = getCharX(t);
        const mouthX = charCenterX + charSize * 0.18;
        const revealProgress = easeOutCubic(clamp01((t - 0.25) / 0.9));
        const revealFrontX =
          lockupLeft * 0.25 + (endX + spacing * 0.6 - lockupLeft * 0.25) * revealProgress;
        const endFade = t < 2.66 ? 1 : 1 - easeOutCubic(clamp01((t - 2.66) / 0.24));

        for (let i = 0; i < xs.length; i++) {
          const x = xs[i];
          if (x > revealFrontX || x < mouthX) continue;

          const edgeTail = clamp01((revealFrontX - x) / (spacing * 3.8));
          let sizeFactor = t < 1.15 ? 0.25 + 0.75 * edgeTail : 1;
          let alpha = t < 1.15 ? 0.3 + 0.7 * edgeTail : 1;

          const distFromMouth = x - mouthX;
          if (distFromMouth < charSize * 0.16) {
            const biteT = clamp01(distFromMouth / (charSize * 0.16));
            sizeFactor *= 0.45 + 0.55 * biteT;
            alpha *= biteT;
          }

          const isFinalDot = i === xs.length - 1;
          const finalSize = dotSize * sizeFactor * (isFinalDot ? 1.18 : 1);
          const finalAlpha = clamp01(alpha * endFade);
          if (finalAlpha <= 0.02 || finalSize <= 0.6) continue;

          const drawX = Math.round(x - finalSize / 2);
          const drawY = Math.round(lineY - finalSize / 2);
          const haloPad = Math.round(finalSize * (isFinalDot ? 0.75 : 0.5));

          // Fast fake-glow halo (no expensive shadowBlur)
          ctx.globalAlpha = finalAlpha * (isFinalDot ? 0.24 : 0.17);
          ctx.fillStyle = '#ffe000';
          ctx.fillRect(
            drawX - haloPad,
            drawY - haloPad,
            finalSize + haloPad * 2,
            finalSize + haloPad * 2
          );

          ctx.globalAlpha = finalAlpha;
          ctx.fillStyle = isFinalDot ? '#fff05c' : '#ffe100';
          ctx.fillRect(drawX, drawY, finalSize, finalSize);

          // Glossy floor reflection
          const distToFloor = mirrorY - floorY;
          const reflAlpha = finalAlpha * Math.max(0.06, 0.34 - (distToFloor / height) * 0.75);
          if (reflAlpha > 0.02) {
            const rDrawY = Math.round(mirrorY - finalSize / 2);
            const rPad = Math.round(finalSize * 0.9);
            ctx.globalAlpha = reflAlpha * 0.35;
            ctx.fillStyle = '#e5c100';
            ctx.fillRect(drawX - rPad, rDrawY - rPad, finalSize + rPad * 2, finalSize + rPad * 2);
            ctx.globalAlpha = reflAlpha;
            ctx.fillRect(drawX, rDrawY, finalSize, finalSize);
          }
        }
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [
    width,
    height,
    floorY,
    charSize,
    lockupLeft,
    lockupWidth,
    endDotSize,
    timeRef,
    getCharX,
    reducedMotion,
    paused
  ]);

  if (reducedMotion) return null;
  return <canvas ref={canvasRef} className="fx-canvas" style={{ zIndex: 3 }} aria-hidden="true" />;
}

export default React.memo(PixelTrail);
