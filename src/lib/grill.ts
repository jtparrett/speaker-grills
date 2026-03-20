export interface GrillConfig {
  width: number;
  height: number;
  numRays: number;
  dotsPerRay: number;
  minDotRadius: number;
  maxDotRadius: number;
  innerRadius: number;
  outerRadius: number;
  innerOval: number;
  spiral: number;
  shape: 'oval' | 'rectangle';
}

export interface GrillCircle {
  cx: number;
  cy: number;
  r: number;
}

export function generateGrill(config: GrillConfig): GrillCircle[] {
  const {
    width,
    height,
    numRays,
    dotsPerRay,
    minDotRadius,
    maxDotRadius,
    innerRadius,
    outerRadius,
    innerOval,
    spiral,
    shape,
  } = config;

  const centerX = width / 2;
  const centerY = height / 2;
  const halfW = width / 2;
  const halfH = height / 2;

  const minDim = Math.min(halfW, halfH);
  const circleR = minDim * (innerRadius / 100);
  const ovalRx = halfW * (innerRadius / 100);
  const ovalRy = halfH * (innerRadius / 100);

  // Blend inner zone between circle and oval based on innerOval %
  const blend = innerOval / 100;
  const innerRx = circleR + blend * (ovalRx - circleR);
  const innerRy = circleR + blend * (ovalRy - circleR);

  const outerRx = halfW * (outerRadius / 100);
  const outerRy = halfH * (outerRadius / 100);

  const spiralRad = (spiral * Math.PI) / 180;

  const circles: GrillCircle[] = [];

  for (let ray = 0; ray < numRays; ray++) {
    const baseAngle = (ray / numRays) * Math.PI * 2;

    for (let dot = 0; dot < dotsPerRay; dot++) {
      const t = dotsPerRay <= 1 ? 0.5 : dot / (dotsPerRay - 1);
      const r = minDotRadius + t * (maxDotRadius - minDotRadius);
      const angle = baseAngle + t * spiralRad;

      const ax = innerRx + t * (outerRx - innerRx);
      const ay = innerRy + t * (outerRy - innerRy);

      const cx = centerX + ax * Math.cos(angle);
      const cy = centerY + ay * Math.sin(angle);

      if (!isInBounds(cx, cy, r, centerX, centerY, halfW, halfH, shape)) {
        continue;
      }

      circles.push({ cx, cy, r });
    }
  }

  return circles;
}

function isInBounds(
  cx: number,
  cy: number,
  r: number,
  centerX: number,
  centerY: number,
  halfW: number,
  halfH: number,
  shape: GrillConfig['shape'],
): boolean {
  const dx = cx - centerX;
  const dy = cy - centerY;

  switch (shape) {
    case 'oval': {
      const safeHW = Math.max(halfW - r, 1);
      const safeHH = Math.max(halfH - r, 1);
      return (dx * dx) / (safeHW * safeHW) + (dy * dy) / (safeHH * safeHH) <= 1;
    }
    case 'rectangle': {
      return (
        cx - r >= 0 &&
        cx + r <= centerX * 2 &&
        cy - r >= 0 &&
        cy + r <= centerY * 2
      );
    }
  }
}
