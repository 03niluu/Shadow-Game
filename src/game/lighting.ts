import { Rect, Vec2 } from './types';

export interface BeamSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  source: 'emitter' | 'lantern';
  color: string;
}

export interface MirrorRuntime {
  id: string;
  x: number;
  y: number;
  angleDeg: number;
  rotatable: boolean;
  presetAngles?: number[];
  presetIndex: number;
  hitThisFrame: boolean;
}

export interface ReceptorRuntime {
  id: string;
  x: number;
  y: number;
  targetGateId: string;
  chargeNeeded: number;
  latches: boolean;
  charge: number;
  latched: boolean;
  litThisFrame: boolean;
}

/**
 * Ray-AABB intersection returning smallest positive t, or null.
 */
export function rayIntersectRect(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  r: Rect,
  maxDist: number
): number | null {
  let tmin = 0;
  let tmax = maxDist;

  if (Math.abs(dx) < 1e-6) {
    if (ox < r.x || ox > r.x + r.w) return null;
  } else {
    const invD = 1 / dx;
    let t1 = (r.x - ox) * invD;
    let t2 = (r.x + r.w - ox) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  if (Math.abs(dy) < 1e-6) {
    if (oy < r.y || oy > r.y + r.h) return null;
  } else {
    const invD = 1 / dy;
    let t1 = (r.y - oy) * invD;
    let t2 = (r.y + r.h - oy) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  return tmin > 0.5 ? tmin : null;
}

/**
 * Ray-Circle intersection returning smallest positive t, or null.
 */
export function rayIntersectCircle(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  cx: number,
  cy: number,
  radius: number,
  maxDist: number
): number | null {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - radius * radius;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrtD = Math.sqrt(disc);
  const t1 = (-b - sqrtD) / 2;
  if (t1 > 2 && t1 <= maxDist) return t1;
  return null;
}

/**
 * Point-to-segment distance for checking whether a beam hits an enemy or brazier.
 */
export function distPointToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * vx + (py - y1) * vy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * vx;
  const projY = y1 + t * vy;
  return Math.hypot(px - projX, py - projY);
}

/**
 * Cast a single light beam with up to maxBounces mirror reflections.
 */
export function traceLightBeam(
  start: Vec2,
  angleRad: number,
  maxDist: number,
  source: 'emitter' | 'lantern',
  color: string,
  solidRects: Rect[],
  mirrors: MirrorRuntime[],
  receptors: ReceptorRuntime[],
  maxBounces = 4
): BeamSegment[] {
  const segments: BeamSegment[] = [];
  let ox = start.x;
  let oy = start.y;
  let dx = Math.cos(angleRad);
  let dy = Math.sin(angleRad);
  let remaining = maxDist;
  let lastMirrorId: string | null = null;

  for (let bounce = 0; bounce <= maxBounces && remaining > 8; bounce++) {
    let bestT = remaining;
    let hitType: 'none' | 'wall' | 'mirror' | 'receptor' = 'none';
    let hitMirror: MirrorRuntime | null = null;
    let hitReceptor: ReceptorRuntime | null = null;

    // 1. Check solid walls & closed gates
    for (let i = 0; i < solidRects.length; i++) {
      const t = rayIntersectRect(ox, oy, dx, dy, solidRects[i], bestT);
      if (t !== null && t < bestT) {
        bestT = t;
        hitType = 'wall';
      }
    }

    // 2. Check mirrors
    for (let i = 0; i < mirrors.length; i++) {
      const m = mirrors[i];
      if (m.id === lastMirrorId) continue;
      const t = rayIntersectCircle(ox, oy, dx, dy, m.x, m.y, 24, bestT);
      if (t !== null && t < bestT) {
        bestT = t;
        hitType = 'mirror';
        hitMirror = m;
        hitReceptor = null;
      }
    }

    // 3. Check solar receptors
    for (let i = 0; i < receptors.length; i++) {
      const rec = receptors[i];
      const t = rayIntersectCircle(ox, oy, dx, dy, rec.x, rec.y, 24, bestT);
      if (t !== null && t < bestT) {
        bestT = t;
        hitType = 'receptor';
        hitReceptor = rec;
        hitMirror = null;
      }
    }

    const endX = ox + dx * bestT;
    const endY = oy + dy * bestT;
    segments.push({ x1: ox, y1: oy, x2: endX, y2: endY, source, color });

    if (hitType === 'receptor' && hitReceptor) {
      hitReceptor.litThisFrame = true;
      break;
    }

    if (hitType === 'mirror' && hitMirror) {
      hitMirror.hitThisFrame = true;
      lastMirrorId = hitMirror.id;
      // Reflect across mirror surface normal defined by angleDeg
      const nRad = (hitMirror.angleDeg * Math.PI) / 180;
      const nx = Math.cos(nRad);
      const ny = Math.sin(nRad);
      const dot = dx * nx + dy * ny;
      // Only reflect if hitting from either side using double-sided silvered crystal mirror
      const rx = dx - 2 * dot * nx;
      const ry = dy - 2 * dot * ny;
      const rLen = Math.hypot(rx, ry) || 1;
      ox = hitMirror.x;
      oy = hitMirror.y;
      dx = rx / rLen;
      dy = ry / rLen;
      remaining = Math.max(0, remaining - bestT + 260);
    } else {
      break;
    }
  }

  return segments;
}
