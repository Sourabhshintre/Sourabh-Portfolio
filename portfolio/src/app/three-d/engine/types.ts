import type { Object3D, Vector3 } from 'three';
import type {
  AvatarConfig,
  CameraPreset,
  InteractiveObjectConfig,
  InteractiveObjectId,
  QualityTier,
} from '../../core/models/scene.model';

/** The tiers that actually render 3D ("static" means: show the 2D hero instead). */
export type RenderTier = Exclude<QualityTier, 'static'>;

/** How the engine reports back to Angular. Kept as plain callbacks so the engine has no Angular imports. */
export interface EngineCallbacks {
  onProgress(progress: number): void;
  onPhase(phase: 'loading' | 'intro' | 'ready'): void;
  onHover(id: InteractiveObjectId | null): void;
  onSelect(id: InteractiveObjectId): void;
  /** Sustained low FPS: the host should step the quality tier down. */
  onPerformanceDrop(): void;
  /** Avatar GLB failed and the placeholder was used instead. */
  onAvatarFallback(error: unknown): void;
  /** WebGL context lost or rendering impossible: the host should show the 2D hero. */
  onFatalError(error: unknown): void;
}

/** Text drawn onto the in-scene screens, passed in so the engine stays data-driven. */
export interface SceneContent {
  readonly name: string;
  readonly initials: string;
  readonly role: string;
  readonly company: string;
  readonly experience: readonly { readonly role: string; readonly company: string; readonly period: string }[];
  readonly certifications: readonly { readonly title: string; readonly issuer: string }[];
}

export interface EngineOptions {
  readonly canvas: HTMLCanvasElement;
  readonly tier: RenderTier;
  readonly reducedMotion: boolean;
  /** Shorter intro for visitors who have already seen it this session. */
  readonly quickIntro: boolean;
  readonly avatar: AvatarConfig;
  readonly objects: readonly InteractiveObjectConfig[];
  readonly heroCamera: CameraPreset;
  readonly introCamera: CameraPreset;
  readonly content: SceneContent;
  readonly callbacks: EngineCallbacks;
}

/** A hotspot position in CSS pixels relative to the canvas. */
export interface ScreenAnchor {
  readonly id: InteractiveObjectId;
  x: number;
  y: number;
  visible: boolean;
}

/** Anything that animates every frame. */
export interface Updatable {
  update(dt: number, elapsed: number): void;
}

/** A clickable object in the workstation. */
export interface InteractiveProp extends Updatable {
  readonly id: InteractiveObjectId;
  readonly root: Object3D;
  /** Invisible boxes on layer 1 used for raycasting. */
  readonly hitAreas: readonly Object3D[];
  setHovered(hovered: boolean): void;
}

/** What the avatar needs to know each frame. */
export interface AvatarFrameContext {
  /** The code editor is actively typing. */
  readonly typing: boolean;
  readonly cameraPosition: Vector3;
  /** Points of interest the head can glance at. */
  readonly lookTargets: { readonly primary: Vector3; readonly secondary: Vector3 };
}

export interface AvatarController {
  readonly root: Object3D;
  /** True for the built-in stand-in figure. */
  readonly isPlaceholder: boolean;
  update(dt: number, elapsed: number, context: AvatarFrameContext): void;
  dispose(): void;
}
