import { AnimationAction, AnimationMixer, LoadingManager, LoopOnce, Mesh, Object3D, SkinnedMesh, Vector3 } from 'three';
import { GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { AvatarConfig } from '../../core/models/scene.model';
import { disposeObject } from '../engine/dispose';
import { AvatarController, AvatarFrameContext } from '../engine/types';
import { LookScheduler, clamp, lookAngles } from './look-scheduler';

/**
 * The personalised avatar: a rigged GLB with `idle`, `typing` and optional
 * `look` clips (names mapped in avatar.config.ts). Clips run through an
 * AnimationMixer; a procedural head glance is layered on top each frame.
 *
 * Supports meshopt-compressed files (`gltf-transform optimize --compress meshopt`).
 */
export class GltfAvatar implements AvatarController {
  readonly isPlaceholder = false;
  readonly root: Object3D;

  private readonly mixer: AnimationMixer;
  private readonly typing: AnimationAction | null;
  private readonly idle: AnimationAction | null;
  private readonly lookClip: AnimationAction | null;
  private readonly head: Object3D | null;
  private readonly look = new LookScheduler();
  private readonly headLocal = new Vector3();
  private readonly targetLocal = new Vector3();

  private state: 'typing' | 'idle' = 'typing';
  private quietFor = 0;
  private nextLookClip = 18;
  private yaw = 0;
  private pitch = 0;

  /** Loads the GLB, reporting real byte progress (0 → 1) when the server sends Content-Length. */
  static async load(config: AvatarConfig, onProgress: (fraction: number) => void): Promise<GltfAvatar> {
    if (!config.modelUrl) throw new Error('No avatar modelUrl configured');
    const loader = new GLTFLoader(new LoadingManager());
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(config.modelUrl, (event) => {
      if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total);
    });
    return new GltfAvatar(gltf, config);
  }

  private constructor(gltf: GLTF, config: AvatarConfig) {
    this.root = gltf.scene;
    this.root.position.set(...config.position);
    this.root.rotation.y = config.rotationY;
    this.root.scale.setScalar(config.scale);
    this.root.traverse((o) => {
      if ((o as Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
      // Skinned meshes animate outside their bind-pose bounds; don't let them pop out.
      if ((o as SkinnedMesh).isSkinnedMesh) o.frustumCulled = false;
    });

    this.mixer = new AnimationMixer(this.root);
    const clip = (name: string | undefined) => {
      if (!name) return null;
      const found = gltf.animations.find((a) => a.name === name);
      if (!found) console.warn(`[avatar] clip "${name}" not found. Available: ${gltf.animations.map((a) => a.name).join(', ')}`);
      return found ? this.mixer.clipAction(found) : null;
    };
    this.typing = clip(config.clips.typing) ?? (gltf.animations[0] ? this.mixer.clipAction(gltf.animations[0]) : null);
    this.idle = clip(config.clips.idle);
    this.lookClip = clip(config.clips.look);
    this.lookClip?.setLoop(LoopOnce, 1);

    this.head = this.root.getObjectByName(config.bones.head) ?? null;
    if (!this.head) console.warn(`[avatar] head bone "${config.bones.head}" not found; head glances disabled.`);

    this.typing?.play();
  }

  update(dt: number, _elapsed: number, ctx: AvatarFrameContext): void {
    // Typing ↔ idle follows the code editor, with a little hysteresis.
    this.quietFor = ctx.typing ? 0 : this.quietFor + dt;
    if (this.state === 'typing' && this.quietFor > 1.4 && this.idle) this.crossFade('idle');
    if (this.state === 'idle' && ctx.typing) this.crossFade('typing');

    // Occasional one-shot "look around" clip, if the model has one.
    this.nextLookClip -= dt;
    if (this.lookClip && this.nextLookClip <= 0) {
      this.lookClip.reset().setEffectiveWeight(0.8).fadeIn(0.4).play();
      this.nextLookClip = 20 + Math.random() * 15;
    }

    this.mixer.update(dt);

    // Procedural glance layered over the clip pose (bone pose is rewritten by the mixer each frame).
    if (this.head) {
      const target = this.look.update(dt, ctx);
      this.root.updateMatrixWorld();
      this.head.getWorldPosition(this.headLocal);
      this.root.worldToLocal(this.headLocal);
      this.root.worldToLocal(this.targetLocal.copy(target));
      const angles = lookAngles(this.headLocal, this.targetLocal);
      const k = 1 - Math.exp(-dt * 4);
      this.yaw += (clamp(angles.yaw, -0.7, 0.7) * 0.6 - this.yaw) * k;
      this.pitch += (clamp(angles.pitch, -0.3, 0.25) * 0.5 - this.pitch) * k;
      this.head.rotateY(this.yaw);
      this.head.rotateX(-this.pitch);
    }
  }

  dispose(): void {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.root);
    disposeObject(this.root);
  }

  private crossFade(to: 'typing' | 'idle'): void {
    const from = to === 'typing' ? this.idle : this.typing;
    const next = to === 'typing' ? this.typing : this.idle;
    if (!next) return;
    next.reset().setEffectiveWeight(1).play();
    if (from) from.crossFadeTo(next, 0.6, false);
    this.state = to;
  }
}
