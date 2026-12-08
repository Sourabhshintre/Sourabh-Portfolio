import gsap from 'gsap';
import {
  AgXToneMapping,
  Box3,
  Color,
  Fog,
  Material,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { InteractiveObjectId } from '../../core/models/scene.model';
import { PlaceholderAvatar } from '../avatar/placeholder-avatar';
import { createMaterials } from '../world/materials';
import { StudioLighting } from '../world/lighting';
import { BokehParticles } from '../world/particles';
import { BuiltProps, buildProps } from '../world/props';
import { buildStudio } from '../world/workstation';
import { CameraDirector } from './camera-director';
import { disposeObject } from './dispose';
import { InteractionManager } from './interaction-manager';
import { MAX_PARTICLES, QUALITY } from './quality';
import { AvatarController, EngineOptions, RenderTier, ScreenAnchor } from './types';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * The 3D developer workstation. Framework-free: Angular creates it, feeds it
 * state through the public methods, and listens through EngineOptions.callbacks.
 *
 * Lifecycle: new → init() → (setRunning / setTier / focus / resize …) → dispose()
 */
export class SceneEngine {
  private readonly scene = new Scene();
  // A moderate lens from ~4.6 m away keeps the whole desk compact and cinematic.
  private readonly camera = new PerspectiveCamera(30, 1, 0.05, 40);
  private renderer: WebGLRenderer | null = null;
  private director!: CameraDirector;
  private interaction: InteractionManager | null = null;
  private lighting!: StudioLighting;
  private particles!: BokehParticles;
  private built!: BuiltProps;
  private avatar: AvatarController | null = null;
  private wallGlow: MeshBasicMaterial | null = null;
  private environment: Texture | null = null;

  private tier: RenderTier;
  private reducedMotion: boolean;
  private initialised = false;
  private disposed = false;
  private wantRunning = true;
  private running = false;
  private ready = false;
  private focusedId: InteractiveObjectId | null = null;
  private intro: gsap.core.Timeline | null = null;

  private last = 0;
  private elapsed = 0;
  private width = 1;
  private height = 1;

  private readonly anchors: ScreenAnchor[] = [];
  private readonly anchorPoints = new Map<InteractiveObjectId, Vector3>();
  private readonly focusBoxes = new Map<InteractiveObjectId, Box3>();
  private readonly projected = new Vector3();
  private frameListener: ((anchors: readonly ScreenAnchor[]) => void) | null = null;
  private readonly fps = { frames: 0, time: 0, strikes: 0 };
  private readonly lookTargets = { primary: new Vector3(0, 1.08, -0.25), secondary: new Vector3(0.7, 1.16, -0.16) };

  private readonly onContextLost = (event: Event) => {
    event.preventDefault();
    this.options.callbacks.onFatalError(new Error('WebGL context lost'));
  };

  constructor(private readonly options: EngineOptions) {
    this.tier = options.tier;
    this.reducedMotion = options.reducedMotion;
  }

  /** Builds the scene, loads the avatar and starts the intro. Throws if WebGL can't start. */
  async init(): Promise<{ placeholderAvatar: boolean }> {
    const { callbacks, canvas } = this.options;
    callbacks.onPhase('loading');
    callbacks.onProgress(0.05);
    const quality = QUALITY[this.tier];

    const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.maxPixelRatio));
    renderer.toneMapping = AgXToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.shadowMap.enabled = quality.shadows;
    renderer.shadowMap.type = PCFShadowMap;
    canvas.addEventListener('webglcontextlost', this.onContextLost);

    this.scene.background = new Color(0x04060b);
    this.scene.fog = new Fog(0x04060b, 5.2, 12);
    this.setEnvironment(quality.environment);

    this.director = new CameraDirector(this.camera, this.options.heroCamera, this.reducedMotion);
    this.director.jumpTo(this.options.introCamera);

    const materials = createMaterials();
    this.lighting = new StudioLighting(this.scene, quality);
    const studio = buildStudio(materials);
    this.scene.add(studio);
    this.wallGlow = ((studio.getObjectByName('wall-glow') as Mesh | undefined)?.material as MeshBasicMaterial) ?? null;

    this.built = buildProps({ materials, lighting: this.lighting, content: this.options.content });
    for (const prop of this.built.props) this.scene.add(prop.root);
    this.measureProps();

    this.particles = new BokehParticles(MAX_PARTICLES, quality.particles, renderer.getPixelRatio(), this.reducedMotion);
    this.scene.add(this.particles.points);
    callbacks.onProgress(0.3);

    this.avatar = await this.loadAvatar();
    if (this.disposed) return { placeholderAvatar: true };
    this.scene.add(this.avatar.root);

    // Canvas textures need the web fonts; don't wait forever for them.
    await Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(1500)]);
    if (this.disposed) return { placeholderAvatar: true };
    this.built.screens.redrawAll();

    this.interaction = new InteractionManager(canvas, this.camera, this.built.props, this.director, {
      onHover: (id) => callbacks.onHover(id),
      onSelect: (id) => callbacks.onSelect(id),
      onFirstInput: () => this.skipIntro(),
    });

    this.applyBoot({ screens: 0, side: 0, room: 0, lamp: 0, particles: 0 });
    this.resize(canvas.clientWidth, canvas.clientHeight);
    this.director.update(0);
    await renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return { placeholderAvatar: true };

    callbacks.onProgress(1);
    this.initialised = true;
    this.setRunning(this.wantRunning);
    this.playIntro();
    return { placeholderAvatar: this.avatar.isPlaceholder };
  }

  /** Pause/resume rendering (off-screen hero, hidden tab). */
  setRunning(on: boolean): void {
    this.wantRunning = on;
    if (!this.initialised || !this.renderer || this.disposed) return;
    if (on && !this.running) {
      this.last = 0;
      this.renderer.setAnimationLoop(this.tick);
    } else if (!on && this.running) {
      this.renderer.setAnimationLoop(null);
    }
    this.running = on;
  }

  setTier(tier: RenderTier): void {
    if (tier === this.tier || !this.renderer) return;
    const before = QUALITY[this.tier];
    const quality = QUALITY[tier];
    this.tier = tier;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.maxPixelRatio));
    this.particles.setPixelRatio(this.renderer.getPixelRatio());
    this.particles.setCount(quality.particles);
    this.lighting.applyQuality(quality);
    this.setEnvironment(quality.environment);
    if (before.shadows !== quality.shadows) {
      this.renderer.shadowMap.enabled = quality.shadows;
      // Materials compile shadow code in or out, so they must recompile.
      this.scene.traverse((o) => {
        const material = (o as Mesh).material as Material | Material[] | undefined;
        (Array.isArray(material) ? material : material ? [material] : []).forEach((m) => (m.needsUpdate = true));
      });
    }
    this.resize(this.width, this.height);
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    this.director?.setReducedMotion(reduced);
    this.particles?.setReducedMotion(reduced);
  }

  /** Fly to an object (panel opened) or back to the hero framing (null). */
  focus(id: InteractiveObjectId | null): void {
    if (id === this.focusedId) return;
    this.focusedId = id;
    if (!this.ready) return;
    const box = id ? this.focusBoxes.get(id) : undefined;
    void (box ? this.director.focusOn(box) : this.director.returnToHero());
  }

  setPanelOpen(open: boolean): void {
    this.director?.setPanelOpen(open);
  }

  /** Keyboard focus on a hotspot highlights the object as if hovered. */
  setExternalHover(id: InteractiveObjectId | null): void {
    this.interaction?.setExternalHover(id);
  }

  resize(width: number, height: number): void {
    if (!this.renderer || width <= 0 || height <= 0) return;
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    this.director.setViewport(width, height);
  }

  /** Called every rendered frame with hotspot screen positions (CSS px, canvas space). */
  onFrame(listener: (anchors: readonly ScreenAnchor[]) => void): void {
    this.frameListener = listener;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.renderer?.setAnimationLoop(null);
    this.intro?.kill();
    this.director?.dispose();
    this.interaction?.dispose();
    if (this.avatar) {
      this.scene.remove(this.avatar.root);
      this.avatar.dispose();
    }
    disposeObject(this.scene);
    this.environment?.dispose();
    this.options.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    }
    this.frameListener = null;
  }

  // ── internals ─────────────────────────────────────────────

  private readonly tick = (time: number) => {
    if (!this.renderer) return;
    if (!this.last) this.last = time;
    const dt = Math.min(0.05, (time - this.last) / 1000);
    this.last = time;
    this.elapsed += dt;

    const { code, terminal } = this.built.screens;
    code.update(dt);
    terminal.update(dt);
    for (const prop of this.built.props) prop.update(dt, this.elapsed);
    this.avatar?.update(dt, this.elapsed, {
      typing: code.typing,
      cameraPosition: this.camera.position,
      lookTargets: this.lookTargets,
    });
    this.particles.update(dt, this.elapsed);
    this.interaction?.update();
    this.director.update(dt);
    this.renderer.render(this.scene, this.camera);
    this.emitAnchors();
    this.watchFrameRate(dt);
  };

  private async loadAvatar(): Promise<AvatarController> {
    const config = this.options.avatar;
    if (!config.modelUrl) return new PlaceholderAvatar(config);
    try {
      // The GLTF loader + meshopt decoder are only downloaded when a model is configured.
      const { GltfAvatar } = await import('../avatar/gltf-avatar');
      return await GltfAvatar.load(config, (f) => this.options.callbacks.onProgress(0.3 + 0.6 * f));
    } catch (error) {
      this.options.callbacks.onAvatarFallback(error);
      return new PlaceholderAvatar(config);
    }
  }

  private setEnvironment(on: boolean): void {
    if (!this.renderer) return;
    if (on && !this.environment) {
      const pmrem = new PMREMGenerator(this.renderer);
      const room = new RoomEnvironment();
      this.environment = pmrem.fromScene(room, 0.04).texture;
      room.dispose();
      pmrem.dispose();
    }
    this.scene.environment = on ? this.environment : null;
    this.scene.environmentIntensity = 0.22;
  }

  /** Focus boxes = union of each prop's hit areas; hotspot = just above its first hit area. */
  private measureProps(): void {
    this.scene.updateMatrixWorld(true);
    for (const prop of this.built.props) {
      const box = new Box3();
      prop.hitAreas.forEach((h) => box.expandByObject(h));
      this.focusBoxes.set(prop.id, box);

      const config = this.options.objects.find((o) => o.id === prop.id);
      const first = new Box3().setFromObject(prop.hitAreas[0]);
      const anchor = config?.anchor
        ? new Vector3(...config.anchor)
        : new Vector3((first.min.x + first.max.x) / 2, first.max.y + 0.04, (first.min.z + first.max.z) / 2);
      this.anchorPoints.set(prop.id, anchor);
      this.anchors.push({ id: prop.id, x: 0, y: 0, visible: false });
    }
  }

  private emitAnchors(): void {
    if (!this.frameListener) return;
    for (const anchor of this.anchors) {
      this.projected.copy(this.anchorPoints.get(anchor.id)!).project(this.camera);
      anchor.x = ((this.projected.x + 1) / 2) * this.width;
      anchor.y = ((1 - this.projected.y) / 2) * this.height;
      anchor.visible =
        this.projected.z < 1 && anchor.x > 8 && anchor.x < this.width - 8 && anchor.y > 8 && anchor.y < this.height - 8;
    }
    this.frameListener(this.anchors);
  }

  /** "Screens boot" intro, synchronised with the camera dolly. */
  private playIntro(): void {
    this.options.callbacks.onPhase('intro');
    const state = { screens: 0, side: 0, room: 0, lamp: 0, particles: 0 };

    if (this.reducedMotion) {
      this.applyBoot({ screens: 1, side: 1, room: 1, lamp: 1, particles: 1 });
      void this.director.playIntro(this.options.introCamera, 0);
      this.finishIntro();
      return;
    }

    const quick = this.options.quickIntro;
    const timeline = gsap.timeline({ onUpdate: () => this.applyBoot(state) });
    timeline
      .to(state, { particles: 1, duration: 1.4, ease: 'power2.out' }, 0.1)
      // Centre screen flickers on: on, dip, on, dip, hold.
      .to(state, { screens: 1, duration: 0.07 }, 0.25)
      .to(state, { screens: 0.12, duration: 0.06 })
      .to(state, { screens: 0.9, duration: 0.08 })
      .to(state, { screens: 0.45, duration: 0.05 })
      .to(state, { screens: 1, duration: 0.3, ease: 'power2.out' })
      .to(state, { side: 1, duration: 0.4, ease: 'power2.out' }, 0.62)
      .to(state, { room: 1, duration: 0.7, ease: 'power1.inOut' }, 0.8)
      .to(state, { lamp: 1, duration: 0.9, ease: 'power2.inOut' }, 1.1);
    if (quick) timeline.timeScale(2.5);
    this.intro = timeline;

    const dolly = this.director.playIntro(this.options.introCamera, quick ? 1.1 : 2.4);
    const boot = new Promise<void>((resolve) => timeline.eventCallback('onComplete', () => resolve()));
    void Promise.all([dolly, boot]).then(() => {
      if (!this.disposed) this.finishIntro();
    });
  }

  private applyBoot(s: { screens: number; side: number; room: number; lamp: number; particles: number }): void {
    const [main, secondary, ambient] = this.built.bootOrder;
    main.forEach((surface) => surface.setPower(s.screens));
    secondary.forEach((surface) => surface.setPower(s.side));
    ambient.forEach((surface) => surface.setPower(s.room));
    this.lighting.setScreenPower(s.screens * 0.7 + s.side * 0.3);
    this.lighting.setLampPower(s.lamp);
    this.particles.setOpacity(s.particles);
    if (this.wallGlow) this.wallGlow.opacity = 0.5 * s.room;
  }

  private skipIntro(): void {
    if (this.ready) return;
    this.intro?.timeScale(8);
    this.director.hurry();
  }

  private finishIntro(): void {
    this.ready = true;
    this.intro = null;
    this.interaction?.setEnabled(true);
    this.options.callbacks.onPhase('ready');
    if (this.focusedId) {
      const box = this.focusBoxes.get(this.focusedId);
      if (box) void this.director.focusOn(box);
    }
  }

  /** Two consecutive 3-second windows under 30 fps → ask the host to lower the tier. */
  private watchFrameRate(dt: number): void {
    if (!this.ready || document.visibilityState !== 'visible') return;
    this.fps.frames++;
    this.fps.time += dt;
    if (this.fps.time < 3) return;
    const fps = this.fps.frames / this.fps.time;
    this.fps.frames = 0;
    this.fps.time = 0;
    this.fps.strikes = fps < 30 ? this.fps.strikes + 1 : 0;
    if (this.fps.strikes >= 2) {
      this.fps.strikes = 0;
      this.options.callbacks.onPerformanceDrop();
    }
  }
}
