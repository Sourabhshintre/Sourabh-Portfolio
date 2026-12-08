import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial } from 'three';
import { Updatable } from '../engine/types';

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMotion;
  uniform float uPixelRatio;
  uniform float uSize;
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * uMotion;
    // Slow upward drift with wrap-around, plus a gentle wander.
    p.y = mod(p.y + t * (0.015 + aPhase * 0.025), 2.6) + 0.1;
    p.x += sin(t * 0.3 + aPhase * 6.2831) * 0.06;
    p.z += cos(t * 0.23 + aPhase * 6.2831) * 0.06;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio / -mv.z;
    vColor = aColor;
    vAlpha = 0.25 + 0.75 * fract(aPhase * 13.7);
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.0, d);
    // A faint brighter rim gives the out-of-focus "bokeh" look.
    float ring = smoothstep(0.5, 0.43, d) * smoothstep(0.3, 0.43, d) * 0.3;
    float a = (disc * 0.5 + ring) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * 0.7);
    #include <colorspace_fragment>
  }
`;

/** Soft, out-of-focus dust motes drifting through the monitor light (GPU only). */
export class BokehParticles implements Updatable {
  readonly points: Points;
  private readonly material: ShaderMaterial;
  private readonly geometry = new BufferGeometry();

  constructor(maxCount: number, count: number, pixelRatio: number, reducedMotion: boolean) {
    const positions = new Float32Array(maxCount * 3);
    const scales = new Float32Array(maxCount);
    const phases = new Float32Array(maxCount);
    const colors = new Float32Array(maxCount * 3);
    const palette = [new Color(0x3fd8f2), new Color(0x3d7bff), new Color(0x5b91ff), new Color(0x8a6cff)];

    for (let i = 0; i < maxCount; i++) {
      positions[i * 3] = -1.3 + Math.random() * 3.0;
      positions[i * 3 + 1] = Math.random() * 2.6;
      positions[i * 3 + 2] = -0.5 + Math.random() * 2.8;
      scales[i] = 0.35 + Math.random() ** 2 * 1.9;
      phases[i] = Math.random();
      // Mostly cyan/blue; violet is rare.
      const c = palette[Math.random() < 0.08 ? 3 : Math.floor(Math.random() * 3)];
      colors.set([c.r, c.g, c.b], i * 3);
    }

    this.geometry.setAttribute('position', new BufferAttribute(positions, 3));
    this.geometry.setAttribute('aScale', new BufferAttribute(scales, 1));
    this.geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));
    this.geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
    this.geometry.setDrawRange(0, count);

    this.material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMotion: { value: reducedMotion ? 0 : 1 },
        uPixelRatio: { value: pixelRatio },
        uSize: { value: 28 },
      },
    });

    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  setCount(count: number): void {
    this.geometry.setDrawRange(0, count);
  }

  setPixelRatio(ratio: number): void {
    this.material.uniforms['uPixelRatio'].value = ratio;
  }

  setReducedMotion(reduced: boolean): void {
    this.material.uniforms['uMotion'].value = reduced ? 0 : 1;
  }

  /** 0 → 1 fade used by the intro. */
  setOpacity(opacity: number): void {
    this.points.visible = opacity > 0.01;
    this.material.uniforms['uSize'].value = 28 * opacity;
  }

  update(_dt: number, elapsed: number): void {
    this.material.uniforms['uTime'].value = elapsed;
  }
}
