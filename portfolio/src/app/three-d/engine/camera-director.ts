import gsap from 'gsap';
import { Box3, MathUtils, PerspectiveCamera, Sphere, Vector2, Vector3 } from 'three';
import { CameraPreset } from '../../core/models/scene.model';

const DEG = Math.PI / 180;
const MAX_YAW = 25 * DEG;
const MAX_PITCH = 10 * DEG;

/**
 * Owns the camera. The final pose each frame is:
 *   base pose (tweened by GSAP: intro, fly-to, return)
 *   + drag-to-look yaw/pitch (clamped, damped)
 *   + pointer parallax (tiny, damped)
 * plus a horizontal view offset that slides the composition to the right of
 * the hero text, or to the left of the open information panel.
 */
export class CameraDirector {
  private readonly basePosition = new Vector3();
  private readonly baseTarget = new Vector3();
  private readonly heroPosition = new Vector3();
  private readonly heroTarget = new Vector3();

  private yaw = 0;
  private pitch = 0;
  private targetYaw = 0;
  private targetPitch = 0;
  private readonly parallax = new Vector2();
  private readonly parallaxGoal = new Vector2();
  private readonly shift = { value: 0 };

  private width = 1;
  private height = 1;
  private panelOpen = false;
  private tween: gsap.core.Animation | null = null;

  private readonly offset = new Vector3();
  private readonly right = new Vector3();
  private readonly up = new Vector3(0, 1, 0);

  constructor(
    private readonly camera: PerspectiveCamera,
    private readonly hero: CameraPreset,
    private reducedMotion: boolean,
  ) {
    this.computeHero();
    this.basePosition.copy(this.heroPosition);
    this.baseTarget.copy(this.heroTarget);
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) this.parallaxGoal.set(0, 0);
  }

  setViewport(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.camera.aspect = this.width / this.height;
    const wasAtHero = this.basePosition.distanceTo(this.heroPosition) < 1e-3;
    this.computeHero();
    if (wasAtHero && !this.tween) {
      this.basePosition.copy(this.heroPosition);
      this.baseTarget.copy(this.heroTarget);
    }
    this.shift.value = this.desiredShift();
  }

  /** Wide layouts push the desk right of the hero copy; narrow layouts centre it. */
  private get isWide(): boolean {
    return this.width >= 900 && this.camera.aspect > 1.15;
  }

  private desiredShift(): number {
    if (!this.isWide) return 0;
    return this.panelOpen ? 0.16 : -0.18;
  }

  /** Portrait screens need the camera further back to fit the desk. */
  private computeHero(): void {
    this.heroTarget.fromArray(this.hero.target);
    this.heroPosition.fromArray(this.hero.position);
    const fit = MathUtils.clamp(1.25 / this.camera.aspect, 1, 1.85);
    this.heroPosition.sub(this.heroTarget).multiplyScalar(fit).add(this.heroTarget);
  }

  jumpTo(preset: CameraPreset): void {
    this.tween?.kill();
    this.tween = null;
    this.basePosition.fromArray(preset.position);
    this.baseTarget.fromArray(preset.target);
  }

  /** Cinematic dolly from `from` to the hero framing. Resolves when it lands. */
  playIntro(from: CameraPreset, duration: number): Promise<void> {
    if (this.reducedMotion || duration <= 0) {
      this.jumpTo({ position: this.heroPosition.toArray(), target: this.heroTarget.toArray() });
      return Promise.resolve();
    }
    this.jumpTo(from);
    return this.flyTo(this.heroPosition, this.heroTarget, duration, 'expo.inOut');
  }

  /** Frames an object's bounding box from the hero side of the room. */
  focusOn(box: Box3): Promise<void> {
    const sphere = box.getBoundingSphere(new Sphere());
    const halfFov = (this.camera.fov * DEG) / 2;
    const fitHeight = sphere.radius / Math.sin(halfFov);
    const fitWidth = sphere.radius / Math.sin(Math.atan(Math.tan(halfFov) * this.camera.aspect));
    // Leave room for the panel on wide screens, and some breathing space everywhere.
    const distance = Math.max(0.55, Math.max(fitHeight, fitWidth) * (this.isWide ? 1.45 : 1.3));

    const direction = new Vector3().subVectors(this.heroPosition, sphere.center);
    direction.y = Math.max(direction.y, 0.15);
    direction.normalize();
    // Lean slightly toward "straight on" for flat things on the wall.
    direction.lerp(new Vector3(0.35, 0.25, 1).normalize(), 0.35).normalize();

    const position = sphere.center.clone().addScaledVector(direction, distance);
    return this.flyTo(position, sphere.center, this.reducedMotion ? 0 : 1.1, 'expo.inOut');
  }

  returnToHero(): Promise<void> {
    this.targetYaw = 0;
    this.targetPitch = 0;
    return this.flyTo(this.heroPosition, this.heroTarget, this.reducedMotion ? 0 : 1.1, 'expo.inOut');
  }

  setPanelOpen(open: boolean): void {
    this.panelOpen = open;
    gsap.to(this.shift, {
      value: this.desiredShift(),
      duration: this.reducedMotion ? 0 : 0.9,
      ease: 'power3.out',
      overwrite: true,
    });
  }

  /** Drag-to-look, in CSS pixels. */
  drag(dx: number, dy: number): void {
    this.targetYaw = MathUtils.clamp(this.targetYaw - dx * 0.0035, -MAX_YAW, MAX_YAW);
    this.targetPitch = MathUtils.clamp(this.targetPitch + dy * 0.0025, -MAX_PITCH, MAX_PITCH);
  }

  /** Pointer position in −1…1 for parallax. */
  setPointer(nx: number, ny: number): void {
    if (this.reducedMotion) return;
    this.parallaxGoal.set(nx, ny);
  }

  /** Speeds up whatever tween is running (used to skip the intro). */
  hurry(): void {
    this.tween?.timeScale(6);
  }

  update(dt: number): void {
    const k = 1 - Math.exp(-dt * 6);
    this.yaw += (this.targetYaw - this.yaw) * k;
    this.pitch += (this.targetPitch - this.pitch) * k;
    this.parallax.lerp(this.parallaxGoal, 1 - Math.exp(-dt * 3));

    // Orbit the base offset by yaw (around world up) and pitch (around camera right).
    this.offset.subVectors(this.basePosition, this.baseTarget);
    this.offset.applyAxisAngle(this.up, this.yaw);
    this.right.crossVectors(this.offset, this.up).normalize();
    this.offset.applyAxisAngle(this.right, this.pitch);

    this.camera.position.copy(this.baseTarget).add(this.offset);
    this.camera.position.addScaledVector(this.right, -this.parallax.x * 0.07);
    this.camera.position.y += this.parallax.y * 0.04;
    this.camera.lookAt(this.baseTarget);

    if (Math.abs(this.shift.value) > 1e-4) {
      this.camera.setViewOffset(this.width, this.height, this.shift.value * this.width, 0, this.width, this.height);
    } else {
      this.camera.clearViewOffset();
    }
    this.camera.updateProjectionMatrix();
  }

  dispose(): void {
    this.tween?.kill();
    gsap.killTweensOf(this.shift);
  }

  private flyTo(position: Vector3, target: Vector3, duration: number, ease: string): Promise<void> {
    this.tween?.kill();
    this.targetYaw = 0;
    this.targetPitch = 0;
    if (duration <= 0) {
      this.basePosition.copy(position);
      this.baseTarget.copy(target);
      this.tween = null;
      return Promise.resolve();
    }
    const fromPosition = this.basePosition.clone();
    const fromTarget = this.baseTarget.clone();
    const toPosition = position.clone();
    const toTarget = target.clone();
    const progress = { t: 0 };
    return new Promise((resolve) => {
      this.tween = gsap.to(progress, {
        t: 1,
        duration,
        ease,
        onUpdate: () => {
          this.basePosition.lerpVectors(fromPosition, toPosition, progress.t);
          this.baseTarget.lerpVectors(fromTarget, toTarget, progress.t);
        },
        onComplete: () => {
          this.tween = null;
          resolve();
        },
        onInterrupt: () => resolve(),
      });
    });
  }
}
