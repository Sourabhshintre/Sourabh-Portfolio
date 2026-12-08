import { Object3D, PerspectiveCamera, Raycaster, Vector2 } from 'three';
import { InteractiveObjectId } from '../../core/models/scene.model';
import { CameraDirector } from './camera-director';
import { InteractiveProp } from './types';

const CLICK_SLOP_PX = 6;

/**
 * Pointer handling for the canvas:
 * - hover: one raycast per frame at most, only after the pointer moved
 * - click/tap: a press that didn't travel more than a few pixels
 * - drag: look around (horizontal drags only on touch, so vertical swipes still scroll)
 * - parallax: window-wide pointer position
 */
export class InteractionManager {
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2();
  private readonly hitToProp = new Map<Object3D, InteractiveProp>();
  private readonly hitAreas: Object3D[] = [];

  private enabled = false;
  private pointerInside = false;
  private needsRaycast = false;
  private hovered: InteractiveProp | null = null;
  private externalHover: InteractiveProp | null = null;
  private press: { x: number; y: number; lastX: number; lastY: number; id: number; touch: boolean; moved: boolean } | null = null;

  private readonly listeners: [EventTarget, string, EventListener][] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: PerspectiveCamera,
    private readonly props: readonly InteractiveProp[],
    private readonly director: CameraDirector,
    private readonly callbacks: {
      onHover(id: InteractiveObjectId | null): void;
      onSelect(id: InteractiveObjectId): void;
      onFirstInput(): void;
    },
  ) {
    this.raycaster.layers.set(1);
    for (const prop of props) {
      for (const hit of prop.hitAreas) {
        this.hitToProp.set(hit, prop);
        this.hitAreas.push(hit);
      }
    }

    this.on(canvas, 'pointermove', (e) => this.onPointerMove(e as PointerEvent));
    this.on(canvas, 'pointerdown', (e) => this.onPointerDown(e as PointerEvent));
    this.on(canvas, 'pointerup', (e) => this.onPointerUp(e as PointerEvent));
    this.on(canvas, 'pointercancel', () => (this.press = null));
    this.on(canvas, 'pointerleave', () => {
      this.pointerInside = false;
      this.setHovered(null);
    });
    this.on(window, 'pointermove', (e) => {
      const p = e as PointerEvent;
      if (p.pointerType !== 'mouse') return;
      this.director.setPointer((p.clientX / window.innerWidth) * 2 - 1, (p.clientY / window.innerHeight) * 2 - 1);
    });
    for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
      this.on(window, type, () => this.callbacks.onFirstInput(), { once: true, passive: true });
    }
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.setHovered(null);
  }

  /** Highlight from outside the canvas (keyboard focus on a hotspot button). */
  setExternalHover(id: InteractiveObjectId | null): void {
    const prop = id ? (this.props.find((p) => p.id === id) ?? null) : null;
    if (prop === this.externalHover) return;
    this.externalHover?.setHovered(prop === this.hovered && prop !== null);
    this.externalHover = prop;
    prop?.setHovered(true);
  }

  update(): void {
    if (!this.enabled || !this.needsRaycast || !this.pointerInside || this.press?.moved) return;
    this.needsRaycast = false;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.hitAreas, false)[0];
    this.setHovered(hit ? (this.hitToProp.get(hit.object) ?? null) : null);
  }

  dispose(): void {
    for (const [target, type, fn] of this.listeners) target.removeEventListener(type, fn);
    this.listeners.length = 0;
  }

  private on(target: EventTarget, type: string, fn: EventListener, options?: AddEventListenerOptions): void {
    target.addEventListener(type, fn, options);
    this.listeners.push([target, type, fn]);
  }

  private updatePointer(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.pointerInside = true;
    this.needsRaycast = true;
  }

  private onPointerMove(e: PointerEvent): void {
    this.updatePointer(e);
    const press = this.press;
    if (!press || press.id !== e.pointerId) return;
    const dx = e.clientX - press.lastX;
    const dy = e.clientY - press.lastY;
    press.lastX = e.clientX;
    press.lastY = e.clientY;
    if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) > CLICK_SLOP_PX) {
      press.moved = true;
      this.setHovered(null);
    }
    if (press.moved && this.enabled) this.director.drag(dx, press.touch ? 0 : dy);
  }

  private onPointerDown(e: PointerEvent): void {
    if (e.button !== 0) return;
    this.updatePointer(e);
    this.press = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, id: e.pointerId, touch: e.pointerType !== 'mouse', moved: false };
    if (e.pointerType === 'mouse') this.canvas.setPointerCapture(e.pointerId);
  }

  private onPointerUp(e: PointerEvent): void {
    const press = this.press;
    this.press = null;
    if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
    if (!press || press.moved || !this.enabled) return;

    // Taps have no hover phase, so raycast right now.
    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.hitAreas, false)[0];
    const prop = hit ? this.hitToProp.get(hit.object) : undefined;
    if (prop) this.callbacks.onSelect(prop.id);
  }

  private setHovered(prop: InteractiveProp | null): void {
    if (prop === this.hovered) return;
    if (this.hovered && this.hovered !== this.externalHover) this.hovered.setHovered(false);
    this.hovered = prop;
    prop?.setHovered(true);
    this.canvas.style.cursor = prop ? 'pointer' : '';
    if (prop) this.canvas.dataset['cursor'] = 'Open';
    else delete this.canvas.dataset['cursor'];
    this.callbacks.onHover(prop?.id ?? null);
  }
}
