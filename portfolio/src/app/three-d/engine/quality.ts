import { RenderTier } from './types';

export interface QualitySettings {
  /** Cap on devicePixelRatio. */
  readonly maxPixelRatio: number;
  readonly shadows: boolean;
  readonly shadowMapSize: number;
  readonly particles: number;
  /** Image-based lighting for metals and glossy surfaces. */
  readonly environment: boolean;
}

export const QUALITY: Readonly<Record<RenderTier, QualitySettings>> = {
  high: { maxPixelRatio: 2, shadows: true, shadowMapSize: 2048, particles: 360, environment: true },
  medium: { maxPixelRatio: 1.5, shadows: true, shadowMapSize: 1024, particles: 150, environment: true },
  low: { maxPixelRatio: 1, shadows: false, shadowMapSize: 512, particles: 60, environment: false },
};

/** Upper bound used when allocating particle buffers (the draw range shrinks per tier). */
export const MAX_PARTICLES = QUALITY.high.particles;
