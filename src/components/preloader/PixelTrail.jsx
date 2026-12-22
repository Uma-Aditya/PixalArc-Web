import React, { useEffect, useRef } from 'react';
import { clamp01, easeOutCubic } from './utils/pixelSprites';

/**
 * Computes evenly spaced horizontal yellow square dot positions running from
 * the left edge strictly up to the END of PIXELARC (the exact x-coordinate
 * where the yellow slashed circle dot locks in).
 */
export function getTrailDots(width, charSize, lockupLeft, lockupWidth, endDotSize) {
  const dotSize = Math.max(4, Math.min(18, Math.round(charSize * 0.088)));
  const endX = lockupLeft + lockupWidth - endDotSize * 0.5;
  const targetSpacing = Math.max(
    dotSize * 3.1,
    width / (width < 480 ? 11.5 : width < 900 ? 14.5 : 17.5)
  );
  // Fit an exact integer number of evenly spaced steps ending precisely at endX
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

/**
 * High-DPI canvas rendering the evenly spaced horizontal yellow square dot
 * trail ending cleanly at the end of PIXELARC, plus its synchronized glossy
 * floor reflection.
 */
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
  reducedMotion
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width || !height || reducedMotion) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const renderFrame = () => {
      const t = timeRef.current || 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Trail is active while Pac-Man chomps briskly up to the end of PIXELARC
      if (t >= 0.25 && t <= 2.95) {
        const { dotSize, spacing, xs, endX } = getTrailDots(
          width,
          charSize,
          lockupLeft,
          lockupWidth,
          endDotSize
        );
        const lineY = floorY - charSize * 0.49;
        const floorGap = Math.max(2, charSize * 0.025);
        const mirrorY = floorY + floorGap + (floorY - lineY);

        const charCenterX = getCharX(t);
        const mouthX = charCenterX + charSize * 0.18;

        // Smooth left-to-right materialize sweep ahead of Pac-Man (0.25s -> 1.15s)
        const revealProgress = easeOutCubic(clamp01((t - 0.25) / 0.9));
        const revealFrontX = startLerp(lockupLeft * 0.25, endX + spacing * 0.6, revealProgress);

        // Final dot glows softly just before it is eaten into the reveal bloom
        const endFade = t < 2.66 ? 1 : 1 - easeOutCubic(clamp01((t - 2.66) / 0.24));

        for (let i = 0; i < xs.length; i++) {
          const x = xs[i];
          if (x > revealFrontX) continue;

          // Every dot behind Pac-Man's mouth is cleanly eaten (zero clutter!)
          if (x < mouthX) continue;

          // Soft scaling lead-in during opening materialize sweep
          const edgeTail = clamp01((revealFrontX - x) / (spacing * 3.8));
          let sizeFactor = t < 1.15 ? 0.25 + 0.75 * edgeTail : 1;
          let alpha = t < 1.15 ? 0.3 + 0.7 * edgeTail : 1;

          // Smooth bite shrink right as the dot enters the open mouth
          const distFromMouth = x - mouthX;
          if (distFromMouth < charSize * 0.16) {
            const biteT = clamp01(distFromMouth / (charSize * 0.16));
            sizeFactor *= 0.45 + 0.55 * biteT;
            alpha *= biteT;
          }

          // Slightly highlight the final dot sitting at the end of PIXELARC
          const isFinalDot = i === xs.length - 1;
          const finalDotBoost = isFinalDot ? 1.18 : 1;
          const finalSize = dotSize * sizeFactor * finalDotBoost;
          const finalAlpha = clamp01(alpha * endFade);
          if (finalAlpha <= 0.02 || finalSize <= 0.6) continue;

          const drawX = Math.round(x - finalSize / 2);
          const drawY = Math.round(lineY - finalSize / 2);

          ctx.save();
          ctx.globalAlpha = finalAlpha;
          ctx.shadowColor = 'rgba(255, 224, 0, 0.75)';
          ctx.shadowBlur = finalSize * (isFinalDot ? 2.1 : 1.55);
          ctx.fillStyle = isFinalDot ? '#fff05c' : '#ffe100';
          ctx.fillRect(drawX, drawY, finalSize, finalSize);
          ctx.restore();

          // Glossy floor reflection synchronized to the horizon plane
          const distToFloor = mirrorY - floorY;
          const reflAlpha = finalAlpha * Math.max(0.06, 0.34 - (distToFloor / height) * 0.75);
          if (reflAlpha > 0.02) {
            ctx.save();
            ctx.globalAlpha = reflAlpha;
            ctx.shadowColor = 'rgba(255, 200, 0, 0.45)';
            ctx.shadowBlur = finalSize * 2.6;
            ctx.fillStyle = '#e5c100';
            ctx.fillRect(drawX, Math.round(mirrorY - finalSize / 2), finalSize, finalSize);
            ctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [width, height, floorY, charSize, lockupLeft, lockupWidth, endDotSize, timeRef, getCharX, reducedMotion]);

  if (reducedMotion) return null;
  return <canvas ref={canvasRef} className="fx-canvas" style={{ zIndex: 3 }} aria-hidden="true" />;
}

function startLerp(a, b, t) {
  return a + (b - a) * t;
}

export default React.memo(PixelTrail);
