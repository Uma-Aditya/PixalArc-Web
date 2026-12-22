import React, { useId } from 'react';
import { COMPILED_SPRITES, GRID_SIZE } from './utils/pixelSprites';

/**
 * Crisp 12x12 retro 8-bit Pac-Man-inspired character rendered as a single
 * merged SVG path with crispEdges so corners stay razor sharp and adjacent
 * pixel blocks never show subpixel seams on any monitor or mobile DPR.
 */
function PixelCharacter({
  size,
  pose = 'lockup',
  fracture = 0,
  glowIntensity = 1,
  showShadow = true,
  isReflection = false
}) {
  const uid = useId();
  const sprite = COMPILED_SPRITES[pose] || COMPILED_SPRITES.lockup;
  const glowPx = Math.max(4, size * 0.085) * glowIntensity;
  const filter = isReflection
    ? undefined
    : `drop-shadow(0 0 ${glowPx.toFixed(1)}px rgba(255, 224, 0, ${(0.34 * glowIntensity).toFixed(2)})) drop-shadow(0 0 ${(glowPx * 2.1).toFixed(1)}px rgba(255, 198, 0, ${(0.14 * glowIntensity).toFixed(2)}))`;

  // Subtle horizontal pixel-row glitch split during the disintegration impact (~4.6–5.1s)
  const sliceShift = fracture * 0.65;

  return (
    <div
      style={{
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        flexShrink: 0,
        filter
      }}
    >
      {showShadow && !isReflection && <div className="character-contact-shadow" />}

      {sliceShift > 0.02 ? (
        <svg
          className="pixel-char-svg"
          width={size}
          height={size}
          viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={`${uid}-top`}>
              <rect x="-2" y="0" width="16" height="4" />
            </clipPath>
            <clipPath id={`${uid}-mid`}>
              <rect x="-2" y="4" width="16" height="4" />
            </clipPath>
            <clipPath id={`${uid}-bot`}>
              <rect x="-2" y="8" width="16" height="4" />
            </clipPath>
          </defs>

          <g clipPath={`url(#${uid}-top)`} transform={`translate(${(-sliceShift * 0.55).toFixed(3)}, 0)`}>
            <path d={sprite.path} fill="#ffe100" />
            {sprite.eye && (
              <rect x={sprite.eye.x} y={sprite.eye.y} width="1" height="1" fill="#0d0f11" />
            )}
          </g>
          <g clipPath={`url(#${uid}-mid)`} transform={`translate(${(sliceShift * 0.4).toFixed(3)}, 0)`}>
            <path d={sprite.path} fill="#ffe100" />
          </g>
          <g clipPath={`url(#${uid}-bot)`} transform={`translate(${(-sliceShift * 0.8).toFixed(3)}, 0)`}>
            <path d={sprite.path} fill="#ffe100" />
          </g>
        </svg>
      ) : (
        <svg
          className="pixel-char-svg"
          width={size}
          height={size}
          viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
          shapeRendering="crispEdges"
          role={isReflection ? undefined : 'img'}
          aria-label={isReflection ? undefined : 'PIXELARC yellow pixel character'}
        >
          <path d={sprite.path} fill="#ffe100" />
          {sprite.eye && (
            <rect
              x={sprite.eye.x}
              y={sprite.eye.y}
              width="1"
              height="1"
              fill={isReflection ? 'rgba(8, 10, 12, 0.92)' : '#0d0f11'}
            />
          )}
        </svg>
      )}
    </div>
  );
}

export default React.memo(PixelCharacter);
