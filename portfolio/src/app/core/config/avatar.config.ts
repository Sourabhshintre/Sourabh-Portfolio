import { AvatarConfig } from '../models/scene.model';

/**
 * ─────────────────────────────────────────────────────────────
 *  Avatar swap point.
 *
 *  While `modelUrl` is null the scene shows a clearly-labelled neutral
 *  placeholder figure. When your rigged GLB is ready:
 *    1. Put it at public/assets/models/avatar.glb
 *    2. Set modelUrl: 'assets/models/avatar.glb'
 *    3. Match `clips` to the animation names inside the file and
 *       `bones` to its skeleton (Mixamo exports name them e.g.
 *       "mixamorigHead"; Avaturn uses "Head").
 *  No code changes needed. Full workflow: docs/phase-1-creative-direction.md §6
 * ─────────────────────────────────────────────────────────────
 */
export const AVATAR_CONFIG: AvatarConfig = {
  modelUrl: null,
  scale: 1,
  // Seated on the chair, facing the desk (−Z).
  position: [0, 0, 0.62],
  rotationY: Math.PI,
  clips: { idle: 'idle', typing: 'typing', look: 'look' },
  bones: { head: 'Head', neck: 'Neck' },
};
