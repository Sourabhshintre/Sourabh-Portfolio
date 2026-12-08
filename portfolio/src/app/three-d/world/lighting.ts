import {
  DirectionalLight,
  HemisphereLight,
  Object3D,
  PointLight,
  RectAreaLight,
  Scene,
  SpotLight,
} from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { QualitySettings } from '../engine/quality';

/**
 * "Lit by the code": the monitors are the key light (cool area lights), a desk
 * lamp gives shape and the only real-time shadow, a violet rim separates the
 * silhouette from the dark, and a faint hemisphere keeps blacks from crushing.
 */
export class StudioLighting {
  private static uniformsReady = false;

  readonly monitor = new RectAreaLight(0x6fa8ff, 0, 0.85, 0.36);
  readonly side = new RectAreaLight(0x63d3ff, 0, 0.34, 0.6);
  readonly lamp = new SpotLight(0xffdcb4, 0, 2.4, 0.78, 0.9, 1.4);
  readonly rim = new DirectionalLight(0x8a6cff, 0);
  readonly fill = new PointLight(0x5b91ff, 0, 7, 2);
  readonly hemi = new HemisphereLight(0x22355e, 0x030407, 0.32);

  private screenPower = 0;
  private lampPower = 0;
  private hoverBoost = 0;

  constructor(scene: Scene, quality: QualitySettings) {
    if (!StudioLighting.uniformsReady) {
      RectAreaLightUniformsLib.init();
      StudioLighting.uniformsReady = true;
    }

    this.monitor.position.set(0, 1.08, -0.232);
    this.monitor.lookAt(0, 1.0, 0.9);
    // Matches the vertical monitor (centre 0.7, 1.16, -0.16, yawed -0.55 rad).
    this.side.position.set(0.69, 1.16, -0.145);
    this.side.lookAt(0.17, 1.16, 0.705);

    this.lamp.position.set(-0.6, 1.13, -0.12);
    const lampTarget = new Object3D();
    lampTarget.position.set(-0.16, 0.74, 0.14);
    this.lamp.target = lampTarget;
    this.lamp.shadow.camera.near = 0.05;
    this.lamp.shadow.camera.far = 3;
    this.lamp.shadow.bias = -0.0004;
    this.lamp.shadow.normalBias = 0.02;
    this.lamp.shadow.radius = 4;

    this.rim.position.set(-1.1, 2.7, -1.6);
    this.fill.position.set(1.7, 1.8, 1.5);

    scene.add(this.monitor, this.side, this.lamp, lampTarget, this.rim, this.fill, this.hemi);
    this.applyQuality(quality);
  }

  applyQuality(quality: QualitySettings): void {
    this.lamp.castShadow = quality.shadows;
    if (this.lamp.shadow.mapSize.x !== quality.shadowMapSize) {
      this.lamp.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
      this.lamp.shadow.map?.dispose();
      this.lamp.shadow.map = null;
    }
  }

  /** 0 → 1, driven by the intro ("screens boot"). */
  setScreenPower(power: number): void {
    this.screenPower = power;
    this.refresh();
  }

  setLampPower(power: number): void {
    this.lampPower = power;
    this.refresh();
  }

  /** Brighter screens while the monitors are hovered. */
  setScreenHover(amount: number): void {
    this.hoverBoost = amount;
    this.refresh();
  }

  private refresh(): void {
    const screens = this.screenPower * (1 + this.hoverBoost * 0.35);
    this.monitor.intensity = 7 * screens;
    this.side.intensity = 4.5 * screens;
    this.lamp.intensity = 2.6 * this.lampPower;
    // Rim and fill come up with the room.
    const room = Math.max(this.screenPower, this.lampPower);
    this.rim.intensity = 0.9 * room;
    this.fill.intensity = 2.2 * room;
  }
}
