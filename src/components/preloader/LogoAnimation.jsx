import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './preloader.css';
import BackgroundParticles from './BackgroundParticles';
import PixelTrail from './PixelTrail';
import ParticleExplosion from './ParticleExplosion';
import Reflection from './Reflection';
import {
  COMPILED_SPRITES,
  GRID_SIZE,
  clamp01,
  easeInOutCubic,
  easeInOutSine,
  easeOutCubic,
  lerp
} from './utils/pixelSprites';

const TIMELINE_DURATION = 7.0;
const PLAYBACK_SPEED = 1.5;
const ANIMATION_END_TIME = 4.65;
const POST_ANIMATION_DELAY_MS = 450;
const COMPLETE_TIME =
  ANIMATION_END_TIME + (POST_ANIMATION_DELAY_MS / 1000) * PLAYBACK_SPEED;
const WORDMARK_TRACKING_EM = -0.03;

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

function computeLayout(width, height, widthRatio = 5.16) {
  const isPortrait = height > width * 1.08;
  const sideMarginRatio = width < 480 ? 0.05 : width < 768 ? 0.06 : 0.075;
  const maxWidthByViewport = width * (1 - sideMarginRatio * 2);
  const maxWidthByHeight = isPortrait ? height * 0.85 : height * 1.52;
  const lockupWidth = Math.max(250, Math.min(maxWidthByViewport, maxWidthByHeight, 1720));

  const charSize = lockupWidth * 0.184;
  const charGap = lockupWidth * 0.048;
  const dotSize = Math.max(8, lockupWidth * 0.041);
  const dotGap = Math.max(4, lockupWidth * 0.018);

  const wordmarkTargetWidth = lockupWidth - charSize - charGap - dotGap - dotSize;
  const fontSize = Math.max(16, Math.min(wordmarkTargetWidth / widthRatio, charSize * 0.86));
  const actualWordmarkWidth = fontSize * widthRatio;
  const actualTotalWidth = charSize + charGap + actualWordmarkWidth + dotGap + dotSize;
  const lockupLeft = (width - actualTotalWidth) / 2;

  const floorY = isPortrait
    ? Math.round(height * 0.56)
    : Math.round(Math.min(height * 0.652, height * 0.5 + charSize * 0.54));

  const reflectionBlur = Math.max(1.1, Math.min(2.6, width / 720));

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

function sampleAnimation(t, layout) {
  const { lockupLeft, lockupWidth, charSize, charGap, dotSize, dotGap } = layout;
  const lockCenterX = lockupLeft + charSize * 0.5;
  const wordmarkLeft = lockupLeft + charSize + charGap;
  const wordmarkTextWidth = lockupWidth - charSize - charGap - dotGap - dotSize;
  const endOfLogoX = lockupLeft + lockupWidth - dotSize * 0.5;

  const getTravelCenterX = (time) => {
    const startX = -charSize * 0.72;
    const stopX = endOfLogoX - charSize * 0.14;
    if (time < 0.32) return startX;
    if (time < 2.68) {
      const p = clamp01((time - 0.32) / 2.36);
      const shaped = p < 0.8 ? p * 1.05 : 0.84 + easeOutCubic((p - 0.8) / 0.2) * 0.16;
      return lerp(startX, stopX, clamp01(shaped));
    }
    if (time < 3.0) return stopX;
    if (time < 4.65) {
      const p = easeInOutCubic(clamp01((time - 3.0) / 1.65));
      return lerp(stopX, lockCenterX, p);
    }
    return lockCenterX;
  };

  let charVisible = true;
  let charCenterX = lockCenterX;
  let charScale = 1;
  let charPose = 'lockup';
  let charOpacity = 1;

  if (t < 0.32) {
    charVisible = false;
    charOpacity = 0;
  } else if (t < 2.68) {
    charCenterX = getTravelCenterX(t);
    charOpacity = Math.min(1, (t - 0.32) / 0.22);
    const chompSeq = ['open', 'mid', 'closed', 'mid'];
    charPose = chompSeq[Math.floor(t * 7.2) % chompSeq.length];
    charScale = 0.96;
  } else if (t < 3.0) {
    charCenterX = getTravelCenterX(t);
    const beat = clamp01((t - 2.68) / 0.32);
    charPose = beat < 0.45 ? 'mid' : 'open';
    charScale = 0.96 + Math.sin(beat * Math.PI) * 0.05;
  } else if (t < 4.65) {
    const p = easeInOutCubic(clamp01((t - 3.0) / 1.65));
    charCenterX = getTravelCenterX(t);
    charScale = lerp(0.98, 1.0, p);
    charPose = p < 0.82 ? 'open' : p < 0.93 ? 'mid' : 'lockup';
  } else {
    charCenterX = lockCenterX;
    charScale = 1.0;
    charPose = 'lockup';
  }

  let logoReveal = 0;
  if (t >= 3.0 && t < 4.65) {
    const mouthRightX = charCenterX + charSize * 0.34;
    const revealedWidth = wordmarkLeft + wordmarkTextWidth - mouthRightX;
    logoReveal = clamp01(revealedWidth / Math.max(1, wordmarkTextWidth));
  } else if (t >= 4.65) {
    logoReveal = 1;
  }

  let sheenProgress = 0.16;
  if (t < 3.6) {
    sheenProgress = 0.14;
  } else if (t < 5.35) {
    sheenProgress = lerp(0.14, 0.86, easeInOutSine(clamp01((t - 3.6) / 1.75)));
  } else if (t < 6.85) {
    sheenProgress = lerp(0.86, 0.3, easeInOutSine(clamp01((t - 5.35) / 1.5)));
  } else {
    sheenProgress = 0.3;
  }

  let dotProgress = 0;
  if (t >= 2.78 && t < 4.45) {
    dotProgress = easeOutCubic(clamp01((t - 2.78) / 1.67));
  } else if (t >= 4.45) {
    dotProgress = 1;
  }

  let flashOpacity = 0;
  if (t >= 2.65 && t <= 3.75) {
    flashOpacity = Math.sin(clamp01((t - 2.65) / 1.1) * Math.PI) * 0.34;
  }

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
    charVisible,
    charCenterX,
    charScale,
    charPose,
    charOpacity,
    logoReveal,
    sheenProgress,
    dotProgress,
    flashOpacity,
    ambientOpacity
  };
}

/**
 * Pure GPU-composited, zero-React-re-render 60/120fps preloader animation.
 * React renders the DOM once; every frame mutates refs directly with
 * translate3d / scale / opacity / clip-path so there is zero reconciliation lag.
 */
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
  const [runId, setRunId] = useState(0);

  // Direct DOM refs (zero React re-renders during playback!)
  const glowRef = useRef(null);
  const flashRef = useRef(null);
  const fgCharWrapRef = useRef(null);
  const reflCharWrapRef = useRef(null);
  const fgPathRef = useRef(null);
  const fgEyeRef = useRef(null);
  const reflPathRef = useRef(null);
  const reflEyeRef = useRef(null);
  const fgLogoWrapRef = useRef(null);
  const reflLogoWrapRef = useRef(null);
  const fgLogoTextRef = useRef(null);
  const reflLogoTextRef = useRef(null);
  const fgArcRef = useRef(null);
  const reflArcRef = useRef(null);
  const fgDotRef = useRef(null);
  const reflDotRef = useRef(null);
  const fgSlitRef = useRef(null);
  const reflSlitRef = useRef(null);
  const lastPoseRef = useRef('');

  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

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

  const getCharX = useCallback(
    (t) => sampleAnimation(t, layout).getTravelCenterX(t),
    [layout]
  );

  // Imperative 60/120fps frame writer (bypasses React reconciliation completely)
  const applyFrame = useCallback(
    (t) => {
      const anim = sampleAnimation(t, layout);
      const charLeft = anim.charCenterX - layout.charSize * 0.5;
      const charTransform = `translate3d(${charLeft.toFixed(2)}px, 0, 0) scale(${anim.charScale.toFixed(4)})`;
      const charOpacity = anim.charVisible ? anim.charOpacity.toFixed(3) : '0';

      if (fgCharWrapRef.current) {
        fgCharWrapRef.current.style.transform = charTransform;
        fgCharWrapRef.current.style.opacity = charOpacity;
      }
      if (reflCharWrapRef.current) {
        reflCharWrapRef.current.style.transform = charTransform;
        reflCharWrapRef.current.style.opacity = charOpacity;
      }

      if (anim.charPose !== lastPoseRef.current) {
        lastPoseRef.current = anim.charPose;
        const sprite = COMPILED_SPRITES[anim.charPose] || COMPILED_SPRITES.lockup;
        if (fgPathRef.current) fgPathRef.current.setAttribute('d', sprite.path);
        if (reflPathRef.current) reflPathRef.current.setAttribute('d', sprite.path);
        const eyeDisplay = sprite.eye ? '' : 'none';
        if (fgEyeRef.current) {
          fgEyeRef.current.style.display = eyeDisplay;
          if (sprite.eye) {
            fgEyeRef.current.setAttribute('x', sprite.eye.x);
            fgEyeRef.current.setAttribute('y', sprite.eye.y);
          }
        }
        if (reflEyeRef.current) {
          reflEyeRef.current.style.display = eyeDisplay;
          if (sprite.eye) {
            reflEyeRef.current.setAttribute('x', sprite.eye.x);
            reflEyeRef.current.setAttribute('y', sprite.eye.y);
          }
        }
      }

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${anim.charCenterX.toFixed(1)}px, ${(layout.floorY - layout.charSize * 0.45).toFixed(1)}px, 0) translate(-50%, -50%)`;
        glowRef.current.style.opacity = anim.ambientOpacity.toFixed(3);
      }

      if (flashRef.current) {
        flashRef.current.style.opacity = anim.flashOpacity.toFixed(3);
      }

      const showLogo = anim.logoReveal > 0.002;
      const logoOpacity = showLogo ? '1' : '0';
      const hiddenPct = Math.max(0, (1 - anim.logoReveal) * 100);
      const clipPath =
        anim.logoReveal >= 0.999 ? 'none' : `inset(-18% 0% -18% ${hiddenPct.toFixed(2)}%)`;

      if (fgLogoWrapRef.current) fgLogoWrapRef.current.style.opacity = logoOpacity;
      if (reflLogoWrapRef.current) reflLogoWrapRef.current.style.opacity = logoOpacity;
      if (fgLogoTextRef.current) fgLogoTextRef.current.style.clipPath = clipPath;
      if (reflLogoTextRef.current) reflLogoTextRef.current.style.clipPath = clipPath;

      if (fgArcRef.current) {
        const bgPos = (100 - anim.sheenProgress * 100).toFixed(1) + '% 0%';
        fgArcRef.current.style.backgroundPosition = bgPos;
        if (reflArcRef.current) reflArcRef.current.style.backgroundPosition = bgPos;
      }

      const dotOpacity = Math.max(0, Math.min(1, anim.dotProgress * 1.4)).toFixed(3);
      const dotOffsetX = (1 - anim.dotProgress) * layout.dotSize * 0.35;
      const dotScale = 0.72 + 0.28 * anim.dotProgress;
      const dotTransform = `translate3d(${dotOffsetX.toFixed(2)}px, 0, 0) scale(${dotScale.toFixed(3)})`;
      const slitOpacity = Math.max(0, Math.min(1, (anim.dotProgress - 0.28) / 0.65)).toFixed(3);

      if (fgDotRef.current) {
        fgDotRef.current.style.opacity = dotOpacity;
        fgDotRef.current.style.transform = dotTransform;
      }
      if (reflDotRef.current) {
        reflDotRef.current.style.opacity = dotOpacity;
        reflDotRef.current.style.transform = dotTransform;
      }
      if (fgSlitRef.current) fgSlitRef.current.setAttribute('opacity', slitOpacity);
      if (reflSlitRef.current) reflSlitRef.current.setAttribute('opacity', slitOpacity);
    },
    [layout]
  );

  // Native 60/120fps requestAnimationFrame loop with zero React state updates
  useEffect(() => {
    lastPoseRef.current = '';
    if (paused) return undefined;

    if (reducedMotion) {
      timeRef.current = TIMELINE_DURATION;
      applyFrame(TIMELINE_DURATION);
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return undefined;
    }

    startRef.current = performance.now();
    timeRef.current = 0;
    completedRef.current = false;
    applyFrame(0);

    const params = new URLSearchParams(window.location.search);
    const frozenParam = params.get('t');
    if (frozenParam !== null && !Number.isNaN(Number(frozenParam))) {
      const t = Math.max(0, Number(frozenParam));
      timeRef.current = t;
      applyFrame(t);
      return undefined;
    }

    let rafId = 0;
    const frame = (now) => {
      const elapsed = ((now - startRef.current) / 1000) * PLAYBACK_SPEED;
      timeRef.current = elapsed;
      applyFrame(elapsed);
      if (elapsed >= COMPLETE_TIME && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
        return;
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, runId, paused, applyFrame]);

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

  const wordmarkLeft = layout.lockupLeft + layout.charSize + layout.charGap;
  const wordmarkTopOffset = layout.charSize * 0.018;
  const initialSprite = COMPILED_SPRITES.lockup;

  const renderSceneContent = (isReflection) => (
    <div style={{ position: 'relative', width: '100%', height: `${layout.charSize}px` }}>
      <div
        ref={isReflection ? reflCharWrapRef : fgCharWrapRef}
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: `${layout.charSize}px`,
          height: `${layout.charSize}px`,
          transformOrigin: 'center bottom',
          opacity: 0,
          willChange: 'transform, opacity',
          backfaceVisibility: 'hidden'
        }}
      >
        <div
          style={{
            position: 'relative',
            width: `${layout.charSize}px`,
            height: `${layout.charSize}px`
          }}
        >
          {!isReflection && <div className="char-gpu-halo" aria-hidden="true" />}
          {!isReflection && <div className="character-contact-shadow" />}
          <svg
            className="pixel-char-svg"
            width={layout.charSize}
            height={layout.charSize}
            viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
            shapeRendering="crispEdges"
            role={isReflection ? undefined : 'img'}
            aria-label={isReflection ? undefined : 'PIXELARC yellow pixel character'}
          >
            <path ref={isReflection ? reflPathRef : fgPathRef} d={initialSprite.path} fill="#ffe100" />
            <rect
              ref={isReflection ? reflEyeRef : fgEyeRef}
              x={initialSprite.eye?.x ?? 6}
              y={initialSprite.eye?.y ?? 2}
              width="1"
              height="1"
              fill={isReflection ? 'rgba(8, 10, 12, 0.92)' : '#0d0f11'}
            />
          </svg>
        </div>
      </div>

      <div
        ref={isReflection ? reflLogoWrapRef : fgLogoWrapRef}
        style={{
          position: 'absolute',
          left: `${wordmarkLeft.toFixed(2)}px`,
          top: `${wordmarkTopOffset.toFixed(2)}px`,
          height: `${layout.charSize}px`,
          display: 'flex',
          alignItems: 'center',
          opacity: 0,
          willChange: 'opacity'
        }}
      >
        <div
          className="wordmark-wrap"
          style={{ gap: `${layout.dotGap}px` }}
          aria-label={isReflection ? undefined : 'PIXELARC'}
        >
          <span
            ref={isReflection ? reflLogoTextRef : fgLogoTextRef}
            className="wordmark-text"
            style={{ fontSize: `${layout.fontSize}px` }}
          >
            <span
              className="wordmark-pixel"
              style={isReflection ? { textShadow: 'none' } : undefined}
            >
              PIXEL
            </span>
            <span
              ref={isReflection ? reflArcRef : fgArcRef}
              className="wordmark-arc"
            >
              ARC
            </span>
          </span>

          <span
            ref={isReflection ? reflDotRef : fgDotRef}
            data-preloader-dot={!isReflection ? 'true' : undefined}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              alignSelf: 'flex-end',
              marginBottom: `${Math.round(layout.fontSize * 0.04)}px`,
              width: `${layout.dotSize}px`,
              height: `${layout.dotSize}px`,
              flexShrink: 0,
              opacity: 0,
              willChange: 'transform, opacity'
            }}
            aria-hidden="true"
          >
            <svg
              className="arc-dot-svg"
              width={layout.dotSize}
              height={layout.dotSize}
              viewBox="0 0 100 100"
              style={{ filter: isReflection ? 'none' : undefined }}
            >
              <defs>
                <linearGradient
                  id={isReflection ? 'arcDotReflGrad' : 'arcDotGrad'}
                  x1="18%"
                  y1="12%"
                  x2="85%"
                  y2="88%"
                >
                  <stop offset="0%" stopColor="#fff058" />
                  <stop offset="55%" stopColor="#ffe100" />
                  <stop offset="100%" stopColor="#e2be00" />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r="46"
                fill={`url(#${isReflection ? 'arcDotReflGrad' : 'arcDotGrad'})`}
              />
              <rect
                ref={isReflection ? reflSlitRef : fgSlitRef}
                x="-6"
                y="43"
                width="112"
                height="14"
                rx="2"
                fill={isReflection ? 'rgba(9, 11, 13, 0.92)' : '#121618'}
                opacity="0"
                transform="rotate(36 50 50)"
              />
            </svg>
          </span>
        </div>
      </div>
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
        paused={paused}
      />

      <div
        ref={glowRef}
        className="ambient-yellow-glow"
        style={{
          left: 0,
          top: 0,
          width: `${Math.round(layout.charSize * 2.5)}px`,
          height: `${Math.round(layout.charSize * 2.5)}px`,
          opacity: 0
        }}
        aria-hidden="true"
      />

      <div
        ref={flashRef}
        className="impact-flash"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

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
        paused={paused}
      />

      <Reflection
        floorY={layout.floorY}
        charSize={layout.charSize}
        blurPx={layout.reflectionBlur}
        opacity={0.44}
        zIndex={2}
      >
        {renderSceneContent(true)}
      </Reflection>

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
        paused={paused}
      />
    </main>
  );
}
