import React from 'react';

/**
 * Vertically inverted glossy floor reflection strictly aligned to the exact
 * floorY horizon plane, faded smoothly with a CSS mask (no live full-width
 * Gaussian blur filter, so moving characters composite at locked 60/120fps).
 */
export default function Reflection({
  floorY,
  charSize,
  opacity = 0.28,
  zIndex = 2,
  children
}) {
  const floorGap = Math.max(2, Math.round(charSize * 0.025));
  const reflectHeight = Math.max(40, Math.round(charSize * 0.96));

  return (
    <div
      className="reflection-layer"
      style={{
        top: `${floorY + floorGap}px`,
        height: `${reflectHeight}px`,
        opacity,
        contain: 'layout paint style',
        zIndex
      }}
      aria-hidden="true"
    >
      <div
        className="reflection-flip"
        style={{
          position: 'relative',
          width: '100%',
          height: `${charSize}px`,
          transformOrigin: 'center center',
          transform: 'scaleY(-1) translateZ(0)'
        }}
      >
        {children}
      </div>
    </div>
  );
}
