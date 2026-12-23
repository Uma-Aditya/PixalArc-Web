import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './preloader.css';
import BackgroundParticles from './BackgroundParticles';
import PixelCharacter from './PixelCharacter';
import PixelTrail from './PixelTrail';
import ParticleExplosion from './ParticleExplosion';
import BrandLogo from './BrandLogo';
import Reflection from './Reflection';
import {
  clamp01,
  easeInOutCubic,
  easeInOutSine,
  easeOutCubic,
  lerp
} from './utils/pixelSprites';

const TIMELINE_DURATION = 7.0;
const PLAYBACK_SPEED = 1.5;
const ANIMATION_END_TIME = 4.65;
const POST_ANIMATION_DELAY_MS = 500;
const COMPLETE_TIME =
  ANIMATION_END_TIME + (POST_ANIMATION_DELAY_MS / 1000) * PLAYBACK_SPEED;
const WORDMARK_TRACKING_EM = -0.03;

/**
 * Measures the exact rendered width-to-fontSize ratio of "PIXELARC" using the
 * currently loaded font (Montserrat 900 or any system fallback), ensuring zero
 * clipping and pixel-exact horizontal centering on every device and network state.
 */
function measureWordmarkWidthRatio() {
  if (typeof document === 'undefined') return 5.16;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return 5.16;
  const samplePx = 100;
  ctx.font = `900 ${samplePx}px 'Montserrat', 'Arial Black', 'Segoe UI', system-ui, sans-serif`;
  const text = 'PIXELARC';
  const rawWidth = ctx.measureText(text).width;
  const trackingPx = WORDMARK_TRACKING_EM * samplePx * (text.length - 1);
  const ratio = (rawWidth + trackingPx) / samplePx;
  return Number.isFinite(ratio) && ratio > 3.5 ? ratio : 5.16;
}

/**
 * Computes exact lockup geometry for every viewport size (320px portrait phones
 * through 4K ultrawide displays), preserving the reference 16:9 composition
 * proportions without ever clipping or allowing horizontal overflow.
 */
function computeLayout(width, height, widthRatio = 5.16) {
  const isPortrait = height > width * 1.08;
  const sideMarginRatio = width < 480 ? 0.05 : width < 768 ? 0.06 : 0.075;
  const maxWidthByViewport = width * (1 - sideMarginRatio * 2);

  // Maintain exact reference frame 00:07 horizontal proportions:
  // char (0.184) + gap (0.048) + wordmark (0.708) + dotGap (0.018) + dot (0.042) = 1.000
  const maxWidthByHeight = isPortrait ? height * 0.85 : height * 1.52;
  const lockupWidth = Math.max(250, Math.min(maxWidthByViewport, maxWidthByHeight, 1720));

  const charSize = lockupWidth * 0.184;
  const charGap = lockupWidth * 0.048;
  const dotSize = Math.max(8, lockupWidth * 0.041);
  const dotGap = Math.max(4, lockupWidth * 0.018);

  // Fit fontSize cleanly to the measured font width ratio
  const wordmarkTargetWidth = lockupWidth - charSize - charGap - dotGap - dotSize;
  const fontSize = Math.max(16, Math.min(wordmarkTargetWidth / widthRatio, charSize * 0.86));
  const actualWordmarkWidth = fontSize * widthRatio;
  const actualTotalWidth = charSize + charGap + actualWordmarkWidth + dotGap + dotSize;

  // Center the ACTUAL measured lockup dead-center horizontally
  const lockupLeft = (width - actualTotalWidth) / 2;

  // Floor horizon line sits right under the character's bottom edge
  const floorY = isPortrait
    ? Math.round(height * 0.56)
    : Math.round(Math.min(height * 0.652, height * 0.5 + charSize * 0.54));

  const reflectionBlur = Math.max(1.1, Math.min(2.8, width / 680));

  return {
    width,
    height,
    lockupWidth: actualTotalWidth,
    lockupLeft,
    charSize,
    charGap,
    fontSize,
    dotSize,
    dotGap,
    floorY,
    reflectionBlur,
    isPortrait
  };
}

/**
 * Computes exact deterministic animation state for time `t` (in real seconds).
 *
 * Choreography:
 * 1. 0.00s – 0.32s : Dark atmospheric opening
 * 2. 0.32s – 2.68s : Brisk (1.5x feel) chomp travel from left strictly up to the
 *                    END of PIXELARC (exact yellow-dot position), eating every dot cleanly
 * 3. 2.68s – 3.00s : Smooth cushioned pause at the end of PIXELARC
 * 4. 3.00s – 4.65s : Smooth, slow, luxurious reverse glide back to the left home,
 *                    literally unveiling PIXELARC out of his open mouth with delicate
 *                    drifting square pixel particles, leaving the slashed yellow circle behind
 * 5. 4.30s – 6.25s : Slow silky diagonal specular sheen sweep across "ARC"
 * 6. 6.25s+        : Rock-steady final lockup hold
 */
function sampleAnimation(t, layout) {
  const { width, lockupLeft, lockupWidth, charSize, charGap, dotSize, dotGap } = layout;
  const lockCenterX = lockupLeft + charSize * 0.5;
  const wordmarkLeft = lockupLeft + charSize + charGap;
  const wordmarkTextWidth = lockupWidth - charSize - charGap - dotGap - dotSize;
  const endOfLogoX = lockupLeft + lockupWidth - dotSize * 0.5;

  // Phase 1 -> 2 traveling Pac-Man horizontal position (stops right at the end of PIXELARC!)
  const getTravelCenterX = (time) => {
    const startX = -charSize * 0.72;
    const stopX = endOfLogoX - charSize * 0.14;
    if (time < 0.32) return startX;
    if (time < 2.68) {
      // Crisp 1.5x-paced forward chomp glide easing gently to a stop right at end of PIXELARC
      const p = clamp01((time - 0.32) / 2.36);
      const shaped = p < 0.8 ? p * 1.05 : 0.84 + easeOutCubic((p - 0.8) / 0.2) * 0.16;
      return lerp(startX, stopX, clamp01(shaped));
    }
    if (time < 3.0) {
      return stopX;
    }
    if (time < 4.65) {
      // Slow, smooth, cinematic glide back to the left home position
      const p = easeInOutCubic(clamp01((time - 3.0) / 1.65));
      return lerp(stopX, lockCenterX, p);
    }
    return lockCenterX;
  };

  // Character pose, scale, horizontal position, opacity, fracture
  let charVisible = true;
  let charCenterX = lockCenterX;
  let charScale = 1;
  let charPose = 'lockup';
  let charFracture = 0;
  let charOpacity = 1;
  let glowIntensity = 1;

  if (t < 0.32) {
    charVisible = false;
    charOpacity = 0;
  } else if (t < 2.68) {
    charCenterX = getTravelCenterX(t);
    charOpacity = Math.min(1, (t - 0.32) / 0.22);
    // Crisp brisk arcade chomp cycle matching 1.5x forward pace
    const chompSeq = ['open', 'mid', 'closed', 'mid'];
    const idx = Math.floor(t * 7.2) % chompSeq.length;
    charPose = chompSeq[idx];
    charScale = 0.96;
    glowIntensity = 1.04;
  } else if (t < 3.0) {
    // Gentle cushioned arrival at the exact end of PIXELARC
    charCenterX = getTravelCenterX(t);
    const beat = clamp01((t - 2.68) / 0.32);
    charPose = beat < 0.45 ? 'mid' : 'open';
    charScale = 0.96 + Math.sin(beat * Math.PI) * 0.05;
    glowIntensity = 1.08 + Math.sin(beat * Math.PI) * 0.24;
  } else if (t < 4.65) {
    // Smooth, slow glide leftward revealing PIXELARC right out of his open mouth
    const p = easeInOutCubic(clamp01((t - 3.0) / 1.65));
    charCenterX = getTravelCenterX(t);
    charScale = lerp(0.98, 1.0, p);
    charPose = p < 0.82 ? 'open' : p < 0.93 ? 'mid' : 'lockup';
    charFracture = 0;
    glowIntensity = lerp(1.22, 0.94, p);
  } else {
    // Final rock-steady lockup
    charCenterX = lockCenterX;
    charScale = 1.0;
    charPose = 'lockup';
    charFracture = 0;
    glowIntensity = 0.88 + 0.06 * Math.sin(t * 1.4);
  }

  // Wordmark PIXELARC reveal synchronized right-to-left directly to Pac-Man's open mouth!
  let logoReveal = 0;
  if (t >= 3.0 && t < 4.65) {
    const mouthRightX = charCenterX + charSize * 0.34;
    const revealedWidth = wordmarkLeft + wordmarkTextWidth - mouthRightX;
    logoReveal = clamp01(revealedWidth / Math.max(1, wordmarkTextWidth));
  } else if (t >= 4.65) {
    logoReveal = 1;
  }

  // Slow, silky diagonal glossy specular sheen sweeping across "ARC"
  let sheenProgress = 0.16;
  if (t < 3.6) {
    sheenProgress = 0.14;
  } else if (t < 5.35) {
    const p = easeInOutSine(clamp01((t - 3.6) / 1.75));
    sheenProgress = lerp(0.14, 0.86, p);
  } else if (t < 6.85) {
    const p = easeInOutSine(clamp01((t - 5.35) / 1.5));
    sheenProgress = lerp(0.86, 0.30, p);
  } else {
    sheenProgress = 0.30;
  }

  // Small yellow gaming detail dot remains cleanly where Pac-Man ate the last dot
  // at the end of PIXELARC, slowly sharpening its diagonal dark cut
  let dotProgress = 0;
  if (t >= 2.78 && t < 4.45) {
    dotProgress = easeOutCubic(clamp01((t - 2.78) / 1.67));
  } else if (t >= 4.45) {
    dotProgress = 1;
  }

  // Very gentle warm golden bloom right as Pac-Man reaches the end of PIXELARC and begins revealing
  let flashOpacity = 0;
  if (t >= 2.65 && t <= 3.75) {
    const p = (t - 2.65) / 1.1;
    flashOpacity = Math.sin(clamp01(p) * Math.PI) * 0.34;
  }

  // Ambient yellow glow following the character smoothly throughout
  const ambientOpacity =
    t < 0.25
      ? 0
      : t < 0.8
        ? lerp(0, 0.56, (t - 0.25) / 0.55)
        : t >= 2.68 && t <= 4.65
          ? 0.72
          : 0.62;

  return {
    getTravelCenterX,
    endOfLogoX,
    charVisible,
    charCenterX,
    charScale,
    charPose,
    charFracture,
    charOpacity,
    glowIntensity,
    logoReveal,
    sheenProgress,
    dotProgress,
    flashOpacity,
    ambientOpacity
  };
}

export default function LogoAnimation({ onComplete, paused = false }) {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720
  }));

  const [widthRatio, setWidthRatio] = useState(() => measureWordmarkWidthRatio());

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Re-measure wordmark once webfont finishes loading so centering stays pixel-exact
  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) return undefined;
    let active = true;
    document.fonts.ready.then(() => {
      if (active) setWidthRatio(measureWordmarkWidthRatio());
    });
    return () => {
      active = false;
    };
  }, []);

  const timeRef = useRef(0);
  const startRef = useRef(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [, setTick] = useState(0);
  const [runId, setRunId] = useState(0);

  // Responsive viewport measurement
  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const layout = useMemo(
    () => computeLayout(viewport.width, viewport.height, widthRatio),
    [viewport.width, viewport.height, widthRatio]
  );

  // Deterministic timeline loop (holds cleanly at final logo frame; pauses immediately on exit)
  useEffect(() => {
    if (paused) {
      return undefined;
    }
    if (reducedMotion) {
      timeRef.current = TIMELINE_DURATION;
      setTick((n) => n + 1);
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return undefined;
    }

    startRef.current = performance.now();
    timeRef.current = 0;
    completedRef.current = false;
    let rafId = 0;
    let lastTick = 0;

    // Optional URL ?t= parameter useful for frame-by-frame visual QA
    const params = new URLSearchParams(window.location.search);
    const frozenParam = params.get('t');
    if (frozenParam !== null && !Number.isNaN(Number(frozenParam))) {
      timeRef.current = Math.max(0, Number(frozenParam));
      setTick((n) => n + 1);
      return undefined;
    }

    const frame = (now) => {
      const elapsed = ((now - startRef.current) / 1000) * PLAYBACK_SPEED;
      timeRef.current = elapsed;
      if (elapsed >= COMPLETE_TIME && !completedRef.current) {
        completedRef.current = true;
        setTick((n) => n + 1);
        onCompleteRef.current?.();
        return;
      }
      // Throttle React reconciliation to ~30fps to cut main-thread INP pressure
      if (now - lastTick >= 32) {
        lastTick = now;
        setTick((n) => n + 1);
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, runId, paused]);

  const replay = useCallback(() => {
    if (reducedMotion) return;
    setRunId((n) => n + 1);
  }, [reducedMotion]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        replay();
      }
    },
    [replay]
  );

  const currentTime = reducedMotion ? TIMELINE_DURATION : timeRef.current;
  const anim = sampleAnimation(currentTime, layout);

  const charLeft = anim.charCenterX - layout.charSize * 0.5;
  const wordmarkLeft = layout.lockupLeft + layout.charSize + layout.charGap;
  const wordmarkTopOffset = layout.charSize * 0.018;

  const getCharX = useCallback(
    (t) => sampleAnimation(t, layout).getTravelCenterX(t),
    [layout]
  );

  // Shared lockup renderer used identically by foreground AND vertically flipped reflection
  const renderSceneContent = (isReflection) => (
    <div style={{ position: 'relative', width: '100%', height: `${layout.charSize}px` }}>
      {anim.charVisible && (
        <div
          style={{
            position: 'absolute',
            left: `${charLeft.toFixed(2)}px`,
            bottom: 0,
            width: `${layout.charSize}px`,
            height: `${layout.charSize}px`,
            transformOrigin: 'center bottom',
            transform: `scale(${anim.charScale.toFixed(4)})`,
            opacity: anim.charOpacity,
            willChange: 'transform, left, opacity'
          }}
        >
          <PixelCharacter
            size={layout.charSize}
            pose={anim.charPose}
            fracture={isReflection ? 0 : anim.charFracture}
            glowIntensity={anim.glowIntensity}
            isReflection={isReflection}
            showShadow={!isReflection}
          />
        </div>
      )}

      {anim.logoReveal > 0.002 && (
        <div
          style={{
            position: 'absolute',
            left: `${wordmarkLeft.toFixed(2)}px`,
            top: `${wordmarkTopOffset.toFixed(2)}px`,
            height: `${layout.charSize}px`,
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <BrandLogo
            fontSize={layout.fontSize}
            dotSize={layout.dotSize}
            dotGap={layout.dotGap}
            revealProgress={anim.logoReveal}
            revealFrom="right"
            sheenProgress={anim.sheenProgress}
            dotProgress={anim.dotProgress}
            isReflection={isReflection}
          />
        </div>
      )}
    </div>
  );

  return (
    <main
      className="stage"
      onClick={replay}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="PIXELARC cinematic logo animation. Click or press Space to replay."
    >
      <BackgroundParticles
        width={layout.width}
        height={layout.height}
        floorY={layout.floorY}
        timeRef={timeRef}
        reducedMotion={reducedMotion}
      />

      {/* Ambient warm yellow halo following active character */}
      <div
        className="ambient-yellow-glow"
        style={{
          left: `${anim.charCenterX.toFixed(1)}px`,
          top: `${(layout.floorY - layout.charSize * 0.45).toFixed(1)}px`,
          width: `${Math.round(layout.charSize * 2.5)}px`,
          height: `${Math.round(layout.charSize * 2.5)}px`,
          opacity: anim.ambientOpacity
        }}
        aria-hidden="true"
      />

      {/* Subtle warm impact bloom during Stage 3 transition */}
      {anim.flashOpacity > 0.005 && (
        <div
          className="impact-flash"
          style={{ opacity: anim.flashOpacity }}
          aria-hidden="true"
        />
      )}

      {/* Horizontal yellow square dotted trail up to end of PIXELARC + floor reflection */}
      <PixelTrail
        width={layout.width}
        height={layout.height}
        floorY={layout.floorY}
        charSize={layout.charSize}
        lockupLeft={layout.lockupLeft}
        lockupWidth={layout.lockupWidth}
        dotSize={layout.dotSize}
        timeRef={timeRef}
        getCharX={getCharX}
        reducedMotion={reducedMotion}
      />

      {/* Mirrored floor reflection synchronized exactly to the floor horizon plane */}
      <Reflection
        floorY={layout.floorY}
        charSize={layout.charSize}
        blurPx={layout.reflectionBlur}
        opacity={0.44}
        zIndex={2}
      >
        {renderSceneContent(true)}
      </Reflection>

      {/* Main foreground character + PIXELARC logo lockup */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${(layout.floorY - layout.charSize).toFixed(2)}px`,
          height: `${layout.charSize}px`,
          pointerEvents: 'none',
          zIndex: 5
        }}
      >
        {renderSceneContent(false)}
      </div>

      {/* Square pixel disintegration particle explosion + chomp flecks */}
      <ParticleExplosion
        width={layout.width}
        height={layout.height}
        floorY={layout.floorY}
        charSize={layout.charSize}
        lockupLeft={layout.lockupLeft}
        lockupWidth={layout.lockupWidth}
        timeRef={timeRef}
        getCharX={getCharX}
        reducedMotion={reducedMotion}
      />
    </main>
  );
}
