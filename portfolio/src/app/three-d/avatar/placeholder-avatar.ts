import {
  BoxGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { AvatarConfig } from '../../core/models/scene.model';
import { disposeObject } from '../engine/dispose';
import { AvatarController, AvatarFrameContext } from '../engine/types';
import { alignRod } from '../world/geometry';
import { LookScheduler, clamp, lookAngles } from './look-scheduler';

/**
 * A deliberately abstract stand-in figure (no face, a cyan visor band) so
 * nobody mistakes it for a likeness. It shows the full behaviour set (seated
 * typing synced to the code editor, breathing, head glances) until the real
 * rigged GLB replaces it via avatar.config.ts.
 *
 * Built in the avatar's local space: +Z is forward (toward the desk).
 */
export class PlaceholderAvatar implements AvatarController {
  readonly root = new Group();
  readonly isPlaceholder = true;

  private readonly torso: Mesh;
  private readonly headPivot = new Group();
  private readonly look = new LookScheduler();
  private readonly scratch = new Vector3();
  private readonly localTarget = new Vector3();

  private readonly arms: {
    readonly elbow: Vector3;
    readonly rest: Vector3;
    readonly hand: Vector3;
    readonly forearm: Mesh;
    readonly handMesh: Mesh;
    readonly phase: number;
  }[] = [];

  private typingWeight = 0;
  private yaw = 0;
  private pitch = 0;

  constructor(config: AvatarConfig) {
    const body = new MeshStandardMaterial({ color: 0x232b3d, roughness: 0.45, metalness: 0.25 });
    const joint = new MeshStandardMaterial({ color: 0x2f3a52, roughness: 0.4, metalness: 0.3 });
    const visor = new MeshBasicMaterial({ color: new Color(0x3fd8f2).multiplyScalar(0.85), toneMapped: false });
    const limb = new CylinderGeometry(0.042, 0.038, 1, 14);
    const jointGeometry = new SphereGeometry(0.048, 16, 12);

    const add = (mesh: Mesh) => {
      mesh.castShadow = true;
      this.root.add(mesh);
      return mesh;
    };

    // Pelvis + torso
    const pelvis = add(new Mesh(new SphereGeometry(0.15, 20, 14), body));
    pelvis.scale.set(1.1, 0.7, 0.9);
    pelvis.position.set(0, 0.52, 0.04);
    this.torso = add(new Mesh(new CapsuleGeometry(0.15, 0.26, 8, 18), body));
    this.torso.scale.set(1.08, 1, 0.72);
    this.torso.position.set(0, 0.78, 0.05);
    this.torso.rotation.x = 0.1;

    // Neck + head
    const neck = add(new Mesh(new CylinderGeometry(0.045, 0.05, 0.09, 14), joint));
    neck.position.set(0, 1.07, 0.07);
    this.headPivot.position.set(0, 1.1, 0.075);
    const head = new Mesh(new SphereGeometry(0.1, 28, 20), body);
    head.scale.set(0.92, 1.12, 1);
    head.position.y = 0.11;
    head.castShadow = true;
    const band = new Mesh(new BoxGeometry(0.13, 0.016, 0.03), visor);
    band.position.set(0, 0.125, 0.082);
    this.headPivot.add(head, band);
    this.root.add(this.headPivot);

    // Legs (static, seated)
    for (const side of [1, -1]) {
      const hip = new Vector3(0.09 * side, 0.5, 0.05);
      const knee = new Vector3(0.11 * side, 0.49, 0.45);
      const ankle = new Vector3(0.11 * side, 0.07, 0.5);
      alignRod(add(new Mesh(limb, body)), hip, knee, this.scratch);
      alignRod(add(new Mesh(limb, body)), knee, ankle, this.scratch);
      add(new Mesh(jointGeometry, joint)).position.copy(knee);
      const foot = add(new Mesh(new BoxGeometry(0.085, 0.05, 0.17), joint));
      foot.position.set(ankle.x, 0.03, ankle.z + 0.05);
    }

    // Arms: shoulder → elbow fixed, forearm re-aligned every frame as the hands type.
    for (const side of [1, -1]) {
      const shoulder = new Vector3(0.19 * side, 1.0, 0.05);
      const elbow = new Vector3(0.24 * side, 0.83, 0.22);
      const rest = new Vector3(0.1 * side, 0.787, 0.47);
      add(new Mesh(jointGeometry, joint)).position.copy(shoulder);
      alignRod(add(new Mesh(limb, body)), shoulder, elbow, this.scratch);
      add(new Mesh(jointGeometry, joint)).position.copy(elbow);
      const forearm = add(new Mesh(limb, body));
      const handMesh = add(new Mesh(new SphereGeometry(0.038, 14, 10), joint));
      handMesh.scale.set(1, 0.55, 1.35);
      this.arms.push({ elbow, rest, hand: rest.clone(), forearm, handMesh, phase: side > 0 ? 0 : 1.7 });
    }

    this.root.position.set(...config.position);
    this.root.rotation.y = config.rotationY;
    this.root.scale.setScalar(config.scale);
    this.update(0, 0, {
      typing: false,
      cameraPosition: new Vector3(0, 1.2, 2),
      lookTargets: { primary: new Vector3(0, 1.08, -0.25), secondary: new Vector3(0.7, 1.16, -0.16) },
    });
  }

  update(dt: number, elapsed: number, ctx: AvatarFrameContext): void {
    this.typingWeight += ((ctx.typing ? 1 : 0) - this.typingWeight) * (1 - Math.exp(-dt * 8));
    const w = this.typingWeight;

    // Breathing + a slow sway
    this.torso.scale.y = 1 + Math.sin(elapsed * 1.7) * 0.012;
    this.torso.rotation.z = Math.sin(elapsed * 0.45) * 0.012;

    for (const arm of this.arms) {
      const t = elapsed + arm.phase;
      arm.hand.set(
        arm.rest.x + Math.sin(t * 5.3) * 0.008 * w,
        arm.rest.y + (Math.max(0, Math.sin(t * 17)) * 0.009 + Math.max(0, Math.sin(t * 11.3)) * 0.004) * w - 0.004 * (1 - w),
        arm.rest.z + Math.sin(t * 3.1) * 0.006 * w,
      );
      alignRod(arm.forearm, arm.elbow, arm.hand, this.scratch);
      arm.handMesh.position.copy(arm.hand);
    }

    // Head: glance toward the scheduled target (limited range, smoothed).
    const target = this.look.update(dt, ctx);
    this.root.updateMatrixWorld();
    this.root.worldToLocal(this.localTarget.copy(target));
    const angles = lookAngles(this.headPivot.position, this.localTarget);
    const k = 1 - Math.exp(-dt * 5);
    this.yaw += (clamp(angles.yaw, -0.85, 0.85) - this.yaw) * k;
    this.pitch += (clamp(angles.pitch, -0.35, 0.3) - this.pitch) * k;
    this.headPivot.rotation.set(-this.pitch, this.yaw, 0, 'YXZ');
  }

  dispose(): void {
    disposeObject(this.root);
  }
}
