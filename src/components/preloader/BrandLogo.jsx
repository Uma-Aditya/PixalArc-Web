import React from 'react';

/**
 * Exact PIXELARC wordmark:
 * - "PIXEL" in pure crisp white
 * - "ARC" in vivid crimson red with animated diagonal glossy specular sheen
 * - Small yellow circular gaming detail beside the bottom-right of "C" with
 *   the exact diagonal dark slit visible in reference frames 00:06–00:09.
 */
export default function BrandLogo({
  fontSize,
  dotSize,
  dotGap,
  revealProgress = 1,
  revealFrom = 'left',
  sheenProgress = 0.35,
  dotProgress = 1,
  isReflection = false
}) {
  // Smooth diagonal glossy sheen position across "ARC"
  // At settle (reference 00:06–00:09), A and upper-left R carry a crisp
  // coral-red highlight while bottom-right R and C stay deeper ruby-crimson.
  const sheenPos = sheenProgress;
  const arcGradient = `linear-gradient(118deg,
    #f6455d ${Math.max(0, sheenPos * 100 - 28).toFixed(1)}%,
    #ff6e82 ${(sheenPos * 100 - 8).toFixed(1)}%,
    #d81b38 ${(sheenPos * 100 + 18).toFixed(1)}%,
    #b8122b ${Math.min(100, sheenPos * 100 + 52).toFixed(1)}%
  )`;

  // Reveal wipe supports both left->right and right->left (emerging from Pac-Man's open mouth!)
  const hiddenPct = Math.max(0, (1 - revealProgress) * 100);
  const clipPath =
    revealProgress >= 0.999
      ? 'none'
      : revealFrom === 'right'
        ? `inset(-18% 0% -18% ${hiddenPct.toFixed(2)}%)`
        : `inset(-18% ${hiddenPct.toFixed(2)}% -18% 0%)`;
  const slideX =
    revealFrom === 'right' ? 0 : (1 - revealProgress) * (-fontSize * 0.16);

  // Small yellow circular detail glides gently in beside C and locks its slit angle
  const dotOpacity = Math.max(0, Math.min(1, dotProgress * 1.4));
  const dotOffsetX = (1 - dotProgress) * dotSize * 0.35;
  const dotScale = 0.72 + 0.28 * dotProgress;
  // Early frames show a solid yellow dot that smoothly reveals the diagonal cut as it settles
  const slitOpacity = Math.max(0, Math.min(1, (dotProgress - 0.28) / 0.65));

  return (
    <div
      className="wordmark-wrap"
      style={{
        gap: `${dotGap}px`,
        transform: slideX !== 0 ? `translate3d(${slideX.toFixed(2)}px, 0, 0)` : undefined,
        opacity: revealProgress > 0.005 ? 1 : 0
      }}
      aria-label={isReflection ? undefined : 'PIXELARC'}
    >
      <span
        className="wordmark-text"
        style={{
          fontSize: `${fontSize}px`,
          clipPath
        }}
      >
        <span
          className="wordmark-pixel"
          style={isReflection ? { textShadow: 'none' } : undefined}
        >
          PIXEL
        </span>
        <span
          className="wordmark-arc"
          style={{
            backgroundImage: arcGradient,
            filter: isReflection ? 'none' : undefined
          }}
        >
          ARC
        </span>
      </span>

      <span
        data-preloader-dot={!isReflection ? 'true' : undefined}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          alignSelf: 'flex-end',
          marginBottom: `${Math.round(fontSize * 0.04)}px`,
          width: `${dotSize}px`,
          height: `${dotSize}px`,
          flexShrink: 0,
          opacity: dotOpacity,
          transform: `translate3d(${dotOffsetX.toFixed(2)}px, 0, 0) scale(${dotScale.toFixed(3)})`
        }}
        aria-hidden="true"
      >
        <svg
          className="arc-dot-svg"
          width={dotSize}
          height={dotSize}
          viewBox="0 0 100 100"
          style={{
            filter: isReflection ? 'none' : undefined
          }}
        >
          <defs>
            <linearGradient id={isReflection ? 'arcDotReflGrad' : 'arcDotGrad'} x1="18%" y1="12%" x2="85%" y2="88%">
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
            x="-6"
            y="43"
            width="112"
            height="14"
            rx="2"
            fill={isReflection ? 'rgba(9, 11, 13, 0.92)' : '#121618'}
            opacity={slitOpacity}
            transform="rotate(36 50 50)"
          />
        </svg>
      </span>
    </div>
  );
}
