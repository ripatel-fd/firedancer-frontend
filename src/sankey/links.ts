import type { DefaultLink, DefaultNode, SankeyLinkDatum } from "./types";

function sign(x: number): number {
  return x < 0 ? -1 : 1;
}

/**
 * Generates an SVG path string using Steffen's monotone cubic Hermite
 * interpolation (matching d3-shape's curveMonotoneX when swapXY=false and
 * curveMonotoneY when swapXY=true).
 */
function monotoneLinePath(points: [number, number][], swapXY: boolean): string {
  const parts: string[] = [];

  const moveTo = (x: number, y: number) => {
    parts.push(swapXY ? `M${y},${x}` : `M${x},${y}`);
  };
  const lineTo = (x: number, y: number) => {
    parts.push(swapXY ? `L${y},${x}` : `L${x},${y}`);
  };
  const bezierCurveTo = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x: number,
    y: number,
  ) => {
    parts.push(
      swapXY
        ? `C${y1},${x1},${y2},${x2},${y},${x}`
        : `C${x1},${y1},${x2},${y2},${x},${y}`,
    );
  };

  let x0 = NaN;
  let y0 = NaN;
  let x1 = NaN;
  let y1 = NaN;
  let t0 = NaN;
  let state = 0;

  const slope3 = (x2: number, y2: number) => {
    const h0 = x1 - x0;
    const h1 = x2 - x1;
    const s0 = (y1 - y0) / (h0 || (h1 < 0 ? -0 : 0));
    const s1 = (y2 - y1) / (h1 || (h0 < 0 ? -0 : 0));
    const p = (s0 * h1 + s1 * h0) / (h0 + h1);
    return (
      (sign(s0) + sign(s1)) *
        Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0
    );
  };

  const slope2 = (t: number) => {
    const h = x1 - x0;
    return h ? ((3 * (y1 - y0)) / h - t) / 2 : t;
  };

  const emitSegment = (startSlope: number, endSlope: number) => {
    const dx = (x1 - x0) / 3;
    bezierCurveTo(
      x0 + dx,
      y0 + dx * startSlope,
      x1 - dx,
      y1 - dx * endSlope,
      x1,
      y1,
    );
  };

  for (const raw of points) {
    const x = swapXY ? raw[1] : raw[0];
    const y = swapXY ? raw[0] : raw[1];
    if (x === x1 && y === y1) continue;

    let t1 = NaN;
    switch (state) {
      case 0:
        state = 1;
        moveTo(x, y);
        break;
      case 1:
        state = 2;
        break;
      case 2:
        state = 3;
        t1 = slope3(x, y);
        emitSegment(slope2(t1), t1);
        break;
      default:
        t1 = slope3(x, y);
        emitSegment(t0, t1);
        break;
    }

    x0 = x1;
    x1 = x;
    y0 = y1;
    y1 = y;
    t0 = t1;
  }

  if (state === 2) {
    lineTo(x1, y1);
  } else if (state === 3) {
    emitSegment(t0, slope2(t0));
  }

  return parts.join("") + "Z";
}

export const sankeyLinkHorizontal = <
  N extends DefaultNode,
  L extends DefaultLink,
>() => {
  return (link: SankeyLinkDatum<N, L>, contract: number) => {
    const thickness = Math.max(1, link.thickness - contract * 2);
    const halfThickness = Math.max(1, thickness / 2);
    const linkLength = link.target.x0 - link.source.x1;
    const padLength = linkLength * 0.12;

    const dots: [number, number][] = [
      [link.source.x1, link.pos0 - halfThickness],
      [link.source.x1 + padLength, link.pos0 - halfThickness],
      [link.target.x0 - padLength, link.pos1 - halfThickness],
      [link.target.x0, link.pos1 - halfThickness],
      [link.target.x0, link.pos1 + halfThickness],
      [link.target.x0 - padLength, link.pos1 + halfThickness],
      [link.source.x1 + padLength, link.pos0 + halfThickness],
      [link.source.x1, link.pos0 + halfThickness],
      [link.source.x1, link.pos0 - halfThickness],
    ];

    return monotoneLinePath(dots, false);
  };
};

export const sankeyLinkVertical = <
  N extends DefaultNode,
  L extends DefaultLink,
>() => {
  return (link: SankeyLinkDatum<N, L>, contract: number) => {
    const thickness = Math.max(1, link.thickness - contract * 2);
    const halfThickness = thickness / 2;
    const linkLength = link.target.y0 - link.source.y1;
    const padLength = linkLength * 0.12;

    const dots: [number, number][] = [
      [link.pos0 + halfThickness, link.source.y1],
      [link.pos0 + halfThickness, link.source.y1 + padLength],
      [link.pos1 + halfThickness, link.target.y0 - padLength],
      [link.pos1 + halfThickness, link.target.y0],
      [link.pos1 - halfThickness, link.target.y0],
      [link.pos1 - halfThickness, link.target.y0 - padLength],
      [link.pos0 - halfThickness, link.source.y1 + padLength],
      [link.pos0 - halfThickness, link.source.y1],
      [link.pos0 + halfThickness, link.source.y1],
    ];

    return monotoneLinePath(dots, true);
  };
};
