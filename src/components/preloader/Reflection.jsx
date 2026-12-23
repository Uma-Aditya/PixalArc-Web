import React from 'react';

/**
 * Vertically inverted glossy floor reflection strictly aligned to the exact
 * floorY horizon plane, faded smoothly into the dark floor with subtle blur.
 */
export default function Reflection({
  floorY,
  charSize,
  blurPx,
  opacity = 0.44,
  zIndex = 2,
  children
}) {
  const floorGap = Math.max(2, Math.round(charSize * 0.025));
  const reflectHeight = Math.max(40, Math.round(charSize * 1.08));

  return (
    <div
      className="reflection-layer"
      style={{
        top: `${floorY + floorGap}px`,
        height: `${reflectHeight}px`,
        opacity,
        filter: `blur(${blurPx.toFixed(1)}px) saturate(0.92)`,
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
          transform: 'scaleY(-1)'
        }}
      >
        {children}
      </div>
    </div>
  );
}
