import { SectionId } from './portfolio.model';

/** Rendering quality, decided per device and lowered at runtime if FPS drops. */
export type QualityTier = 'high' | 'medium' | 'low' | 'static';

/** Lifecycle of the 3D scene as seen by the UI. */
export type ScenePhase = 'idle' | 'loading' | 'intro' | 'ready' | 'focused';

export type WebglStatus = 'unknown' | 'supported' | 'unsupported' | 'failed';

export type Vec3 = readonly [x: number, y: number, z: number];

export interface CameraPreset {
  readonly position: Vec3;
  readonly target: Vec3;
}

export type InteractiveObjectId =
  | 'laptop'
  | 'monitors'
  | 'folders'
  | 'board'
  | 'bookshelf'
  | 'trophy'
  | 'resume'
  | 'phone';

interface InteractiveObjectBase {
  readonly id: InteractiveObjectId;
  /** Tooltip title, e.g. "Projects". */
  readonly label: string;
  /** Tooltip second line, e.g. "Click to open". */
  readonly hint: string;
  /**
   * Optional overrides. By default the engine frames the camera on the
   * object's bounding box and pins the hotspot just above it.
   */
  readonly camera?: CameraPreset;
  readonly anchor?: Vec3;
}

export interface PanelObject extends InteractiveObjectBase {
  readonly action: 'panel';
  readonly sectionId: SectionId;
}

export interface DownloadObject extends InteractiveObjectBase {
  readonly action: 'download';
}

export type InteractiveObjectConfig = PanelObject | DownloadObject;

/** Everything needed to swap the avatar GLB without touching code. */
export interface AvatarConfig {
  /** Path under /public, or null to use the built-in placeholder figure. */
  readonly modelUrl: string | null;
  readonly scale: number;
  readonly position: Vec3;
  /** Radians around Y. */
  readonly rotationY: number;
  /** Map our behaviour names to the clip names inside the GLB. */
  readonly clips: { readonly idle: string; readonly typing: string; readonly look?: string };
  /** Bone names used for procedural head movement. */
  readonly bones: { readonly head: string; readonly neck?: string };
}
