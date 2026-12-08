import { Vector3 } from 'three';
import { AvatarFrameContext } from '../engine/types';

type LookMode = 'primary' | 'secondary' | 'camera';

/**
 * Decides where the avatar is looking: mostly the main monitor, now and then
 * the side monitor, and occasionally the viewer (the first glance comes right
 * after the intro, like a hello). The target moves smoothly between points.
 */
export class LookScheduler {
  readonly target = new Vector3(0, 1.08, -0.25);
  private mode: LookMode = 'primary';
  private timer = 2.4;
  private greeted = false;

  update(dt: number, ctx: AvatarFrameContext): Vector3 {
    this.timer -= dt;
    if (this.timer <= 0) {
      if (this.mode !== 'primary') {
        this.mode = 'primary';
        this.timer = 5 + Math.random() * 6;
      } else if (!this.greeted) {
        this.mode = 'camera';
        this.timer = 1.9;
        this.greeted = true;
      } else {
        this.mode = Math.random() < 0.3 ? 'camera' : 'secondary';
        this.timer = this.mode === 'camera' ? 1.7 : 1.3 + Math.random() * 1.2;
      }
    }

    const goal =
      this.mode === 'camera'
        ? ctx.cameraPosition
        : this.mode === 'secondary'
          ? ctx.lookTargets.secondary
          : ctx.lookTargets.primary;
    this.target.lerp(goal, 1 - Math.exp(-dt * 4));
    return this.target;
  }
}

/** Yaw/pitch (radians) from a head position to a target, both in the avatar's local space (+Z forward). */
export function lookAngles(from: Vector3, to: Vector3): { yaw: number; pitch: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  return {
    yaw: Math.atan2(dx, dz),
    pitch: Math.atan2(dy, Math.hypot(dx, dz)),
  };
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
