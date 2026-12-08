import { QualityTier } from '../models/scene.model';

/** Everything the quality decision depends on, so it can be unit-tested as a pure function. */
export interface DeviceProfile {
  readonly webgl: boolean;
  readonly liteMode: boolean;
  readonly saveData: boolean;
  readonly coarsePointer: boolean;
  readonly viewportWidth: number;
  readonly hardwareConcurrency: number;
  /** GB, from navigator.deviceMemory (Chromium only); null when unknown. */
  readonly deviceMemory: number | null;
  /** The visitor tapped "View 3D workspace" on a phone. */
  readonly phoneOptIn: boolean;
}

/**
 * high: desktop with headroom · medium: tablets / modest laptops ·
 * low: phones that opted in · static: no WebGL, Lite mode, Save-Data, or phones by default.
 */
export function resolveQualityTier(d: DeviceProfile): QualityTier {
  if (!d.webgl || d.liteMode || d.saveData) return 'static';

  if (d.viewportWidth < 768) {
    const enoughMemory = d.deviceMemory === null || d.deviceMemory >= 4;
    return d.phoneOptIn && enoughMemory ? 'low' : 'static';
  }

  const modest =
    d.coarsePointer ||
    d.viewportWidth < 1024 ||
    d.hardwareConcurrency <= 4 ||
    (d.deviceMemory !== null && d.deviceMemory < 8);

  return modest ? 'medium' : 'high';
}

/** One step down, used when the runtime FPS monitor sees sustained drops. */
export function lowerTier(tier: QualityTier): QualityTier {
  switch (tier) {
    case 'high':
      return 'medium';
    case 'medium':
      return 'low';
    default:
      return 'static';
  }
}
