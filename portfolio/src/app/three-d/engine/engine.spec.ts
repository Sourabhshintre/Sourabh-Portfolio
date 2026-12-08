import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Texture, Vector3 } from 'three';
import { HERO_CAMERA } from '../../core/config/interactive-objects.config';
import { lookAngles } from '../avatar/look-scheduler';
import { CameraDirector } from './camera-director';
import { disposeObject } from './dispose';
import { QUALITY } from './quality';

describe('CameraDirector framing', () => {
  const heroDistance = new Vector3(...HERO_CAMERA.position).distanceTo(new Vector3(...HERO_CAMERA.target));

  it('shifts the composition right of the hero copy on wide screens', () => {
    const camera = new PerspectiveCamera(30, 1, 0.05, 40);
    const director = new CameraDirector(camera, HERO_CAMERA, true);
    director.setViewport(1440, 900);
    director.update(0);
    expect(camera.view?.enabled).toBe(true);
    // A negative offset moves the rendered content to the right.
    expect(camera.view!.offsetX).toBeLessThan(0);
  });

  it('centres the desk and pulls the camera back on portrait phones', () => {
    const camera = new PerspectiveCamera(30, 1, 0.05, 40);
    const director = new CameraDirector(camera, HERO_CAMERA, true);
    director.setViewport(375, 812);
    director.update(0);
    expect(camera.view?.enabled ?? false).toBe(false);
    expect(camera.position.distanceTo(new Vector3(...HERO_CAMERA.target))).toBeGreaterThan(heroDistance * 1.5);
  });

  it('keeps drag-to-look within its limits', () => {
    const camera = new PerspectiveCamera(30, 1, 0.05, 40);
    const director = new CameraDirector(camera, HERO_CAMERA, true);
    director.setViewport(1440, 900);
    director.update(0);
    const before = camera.position.clone();
    director.drag(100_000, 0); // absurdly far
    for (let i = 0; i < 120; i++) director.update(1 / 60);
    const target = new Vector3(...HERO_CAMERA.target);
    const angle = before.clone().sub(target).setY(0).angleTo(camera.position.clone().sub(target).setY(0));
    expect(angle).toBeLessThanOrEqual((25 * Math.PI) / 180 + 1e-3);
  });
});

describe('Avatar head glances', () => {
  it('measures yaw toward +X and pitch upward', () => {
    const head = new Vector3(0, 1.2, 0);
    expect(lookAngles(head, new Vector3(0, 1.2, 1)).yaw).toBeCloseTo(0);
    expect(lookAngles(head, new Vector3(1, 1.2, 1)).yaw).toBeCloseTo(Math.PI / 4);
    expect(lookAngles(head, new Vector3(0, 2.2, 1)).pitch).toBeCloseTo(Math.PI / 4);
  });
});

describe('Quality tiers', () => {
  it('never get more expensive as the tier drops', () => {
    const order = [QUALITY.high, QUALITY.medium, QUALITY.low];
    for (let i = 1; i < order.length; i++) {
      expect(order[i].particles).toBeLessThan(order[i - 1].particles);
      expect(order[i].maxPixelRatio).toBeLessThanOrEqual(order[i - 1].maxPixelRatio);
      expect(order[i].shadowMapSize).toBeLessThanOrEqual(order[i - 1].shadowMapSize);
    }
    expect(QUALITY.low.shadows).toBe(false);
  });
});

describe('disposeObject', () => {
  it('releases geometries, materials and textures exactly once', () => {
    const texture = new Texture();
    const material = new MeshStandardMaterial({ map: texture });
    const geometry = new BoxGeometry();
    const root = new Group();
    root.add(new Mesh(geometry, material), new Mesh(geometry, material)); // shared on purpose

    const spies = [vi.spyOn(geometry, 'dispose'), vi.spyOn(material, 'dispose'), vi.spyOn(texture, 'dispose')];
    disposeObject(root);
    spies.forEach((spy) => expect(spy).toHaveBeenCalledTimes(1));
  });
});
